"""Question answering on top of the search engine.

Level 1 (always available, no model, instant): EXTRACTIVE answer
   1. find which destination the question is about ("Who built Angkor Wat?" -> Angkor Wat)
   2. retrieve the best passages of that destination (BM25, entity words removed from the scoring)
   3. pick the sentence that best answers the question type (who / when / how much / how long / where ...)
   4. return it with a numbered citation and the source link
Level 2 (optional): a small LOCAL language model (Ollama) rewrites the answer from the same passages.
   If the model is not running or fails, the extractive answer is returned instead.
"""
import json
import re
import urllib.request

from . import ranking
from .preprocess import analyze, normalize

GENERIC_TAIL = re.compile(r"\b(temple|temples|museum|national park|gate|park|centre|center|market|shrine|village|lake|"
                          r"garden|gardens|waterfall|sanctuary|pagoda|carvings|reliefs|sculptures|bridge|memorial|and|of|the)\b$")
TOO_GENERIC = {"the", "temple", "museum", "angkor", "siem reap", "rock", "war", "ancient", "community", "wildlife",
               "royal", "heritage", "night market", "old", "wat", "garden", "park", "road", "gate", "pass"}
RULER = re.compile(r"\b([A-Z][a-z]+varman(?: (?:I{1,3}|IV|V|VI{1,3}|VII|VIII|IX|X))?|Aki Ra|King [A-Z][a-z]+|Emperor [A-Z][a-z]+)\b")
BUILD = re.compile(r"\b(built|constructed|founded|commissioned|erected|created|consecrated|started|completed|"
                   r"dedicated|established|began)\b", re.I)
YEAR = re.compile(r"\b([89]\d{2}|1[0-4]\d{2})\b|\b\d{1,2}(st|nd|rd|th)[- ]century|\b(ninth|tenth|eleventh|twelfth|thirteenth) century", re.I)
MONEY = re.compile(r"(US\s?\$|\$|USD|dollars?|riel)\s?\d*|\d+\s?(USD|dollars?)", re.I)
TIME = re.compile(r"\b\d{1,2}[:.]\d{2}\b|\b[ap]\.?m\.?\b|\bsunrise\b|\bsunset\b", re.I)
DURATION = re.compile(r"\b(days?|hours?|weeks?|month|valid|validity)\b", re.I)
PLACE = re.compile(r"\b(km|kilomet|located|north|south|east|west|near|miles?|away|outside|inside)\w*\b", re.I)


def question_type(q):
    q = q.lower().strip()
    if re.search(r"\bhow much\b|\bprice\b|\bcost\b|\bfee\b|\bhow expensive\b", q): return "price"
    if re.search(r"\bhow long\b|\bhow many (days|hours)\b|\bvalid\b|\bvalidity\b", q): return "duration"
    if re.search(r"\bopening hours\b|\bwhat time\b|\bwhen (does|do|is) .*(open|close)\b|\bopen\b", q): return "time"
    if re.search(r"^when\b|\bwhat year\b|\bwhich century\b|\bhow old\b", q): return "when"
    if re.search(r"^who\b|\bwhich king\b|\bwhich ruler\b|\bbuilt by\b|\bfounded by\b|\bwho (built|founded|started|created)", q): return "who"
    if re.search(r"^where\b|\blocated\b|\bhow far\b", q): return "where"
    if re.search(r"known for|famous for|famed for|what makes .* special|what is .* (known|famous)", q): return "known"
    return "other"


class QAEngine:
    def __init__(self, engine, llm_model="qwen2.5:1.5b", llm_url="http://localhost:11434", llm_timeout=240):
        self.e = engine
        self.llm_model, self.llm_url, self.llm_timeout = llm_model, llm_url, llm_timeout
        self.names = self._destination_names()

    # ---------- which destination is the question about? ----------
    def _destination_names(self):
        names = {}
        for doc in self.e.docs.values():
            names[doc["destination_id"]] = doc["destination_name"]
            for did, nm in zip(doc.get("also_destinations", []), doc.get("also_destination_names", [])):
                names[did] = nm
        self.dest_name = names
        out = {}
        for did, name in names.items():
            vs = set()
            for part in [name] + re.findall(r"\(([^)]*)\)", name) + [re.sub(r"\([^)]*\)", "", name)] + name.split(","):
                p = normalize(part); p = re.sub(r"[^a-z0-9 ]+", " ", p); p = re.sub(r"\s+", " ", p).strip()
                if p.startswith("prasat "): vs.add(p[7:])
                cur = p
                for _ in range(3):
                    vs.add(cur)
                    nxt = re.sub(r"\s+", " ", GENERIC_TAIL.sub("", cur)).strip()
                    if nxt == cur or len(nxt) < 4: break
                    cur = nxt
            out[did] = {v for v in vs if len(v) >= 4 and v not in TOO_GENERIC}
        owner = {}
        for did, vs in out.items():
            for v in vs: owner.setdefault(v, set()).add(did)
        for did, name in names.items():                       # short forms: first 2 and 3 words of the name
            w = re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]+", " ", normalize(name))).strip().split()
            if w and w[0] == "prasat": w = w[1:]
            for k in (2, 3):
                v = " ".join(w[:k])
                if len(w) > k and len(v) >= 8 and v not in TOO_GENERIC and v not in owner:
                    out[did].add(v)
        return out

    def detect_destinations(self, question):
        qn = " " + re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]+", " ", normalize(question))) + " "
        best, hits = 0, {}
        for did, vs in self.names.items():
            for v in vs:
                if f" {v} " in qn and len(v) >= best:
                    best = max(best, len(v)); hits[did] = max(hits.get(did, 0), len(v))
        keep = {d for d, l in hits.items() if l == best}
        phrase = next((v for d in keep for v in self.names[d] if len(v) == best and f" {v} " in qn), "") if keep else ""
        return keep, phrase

    # ---------- retrieval of passages ----------
    def retrieve(self, question, n=5):
        dests, phrase = self.detect_destinations(question)
        if dests:
            docs = [d for d in self.e.docs if dests & set(self.e._dest_ids(d))]
        else:
            docs = [d for d, _ in self.e.rank(question, "bm25")[:10]]
        cand = set().union(*(self.e.psg_of_doc[d] for d in docs)) if docs else set()
        ent = set(analyze(phrase)) if phrase else set()
        qtok = [t for t in analyze(question) if t not in ent] or analyze(question)
        scores = dict(ranking.bm25(self.e.psg_index, qtok, candidates=cand))
        ranked = sorted(cand, key=lambda p: (-scores.get(p, 0.0), p))
        out, per_doc = [], {}
        for p in ranked:
            did = self.e.psg[p]["doc_id"]
            if per_doc.get(did, 0) >= 2 or scores.get(p, 0.0) <= 0:
                continue
            per_doc[did] = per_doc.get(did, 0) + 1
            out.append(p)
            if len(out) == n: break
        return out, scores, qtok, dests, phrase

    # ---------- sentence extraction ----------
    @staticmethod
    def sentences(text):
        parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9“\"'])|\n+", text)
        return [s.strip() for s in parts if 5 <= len(s.split()) <= 90]

    def _bonus(self, qtype, s):
        if qtype == "who":
            b = (2.0 if BUILD.search(s) else 0) + (2.5 if RULER.search(s) else 0)
            return b + (1.0 if re.search(r"\b(by|under)\b", s) and RULER.search(s) else 0)
        if qtype == "when": return 3.0 if YEAR.search(s) else 0
        if qtype == "price": return 3.5 if MONEY.search(s) else 0
        if qtype == "duration": return (1.5 if DURATION.search(s) else 0) + (1.5 if re.search(r"\d", s) else 0)
        if qtype == "time": return 3.0 if TIME.search(s) else 0
        if qtype == "where": return 2.5 if PLACE.search(s) else 0
        if qtype == "known":
            return (3.0 if re.search(r"\b(known|famous|famed|renowned|celebrated|notable|best known)\b", s, re.I) else 0) + \
                   (1.0 if re.search(r"\b(is|was) (a|an|the)\b|\bfeatur|\bhome to\b|\bcarved\b|\bsymbol\b|\bmemorial\b", s, re.I) else 0)
        return 0.0

    def extract(self, question, passages, scores, qtok):
        qtype, idf = question_type(question), {t: self.e.psg_index.idf_bm25(t) for t in set(qtok)}
        total = sum(idf.values()) or 1.0
        pmax = max([scores.get(p, 0.0) for p in passages] or [1.0]) or 1.0
        cands = []
        for rank, pid in enumerate(passages, 1):
            sents = self.sentences(self.e.psg[pid]["text"])
            for pos, sent in enumerate(sents):
                if sent.rstrip().endswith("?"):                  # FAQ headings repeat the question but do not answer it
                    continue
                toks = set(analyze(sent))
                overlap = sum(w for t, w in idf.items() if t in toks)
                bonus = self._bonus(qtype, sent)
                score = overlap + bonus + 0.5 * scores.get(pid, 0.0) / pmax - 0.05 * pos
                cands.append({"score": score, "coverage": overlap / total, "bonus": bonus, "sentence": sent,
                              "prev": sents[pos - 1] if pos > 0 else "", "passage_id": pid})
        cands.sort(key=lambda c: -c["score"])
        return cands, qtype

    # ---------- public API ----------
    def answer(self, question, mode="extractive", n=5):
        passages, scores, qtok, dests, phrase = self.retrieve(question, n)
        sources = []
        for i, pid in enumerate(passages, 1):
            ps, doc = self.e.psg[pid], self.e.docs[self.e.psg[pid]["doc_id"]]
            sources.append({"n": i, "passage_id": pid, "doc_id": doc["doc_id"], "destination_name": doc["destination_name"],
                            "title": doc["title"], "publisher": doc["publisher"], "source_url": doc["source_url"],
                            "trusted": doc.get("trusted", False), "text": ps["text"]})
        res = {"question": question, "mode": "extractive", "answered": False, "answer": "", "confidence": "low",
               "question_type": question_type(question), "destination_detected": [{"destination_id": d, "destination_name": self.dest_name.get(d, d)} for d in sorted(dests)],
               "sources": sources}
        ix, N = self.e.psg_index, max(1, self.e.psg_index.N)
        unknown = sorted(t for t in set(qtok) if ix.df(t) == 0)
        if unknown:                                           # the sources never mention part of the question
            res["answer"] = ("I could not find this in the collected sources: they never mention "
                             + ", ".join(f"'{t}'" for t in unknown) + ".")
            res["confidence"] = "none"; res["sources"] = []
            return res
        if not passages:
            res["answer"] = "I could not find anything in the collected sources that answers this question."
            return res
        cands, qtype = self.extract(question, passages, scores, qtok)
        best = cands[0]
        rare = [t for t in set(qtok) if 0 < ix.df(t) <= 0.02 * N]       # specific words of the question (e.g. 'pizza')
        if rare:                                              # the answer passage must contain most of them
            in_psg = set(analyze(self.e.psg[best["passage_id"]]["text"]))
            if sum(t in in_psg for t in rare) / len(rare) < 0.6:
                res["answer"] = ("I could not find a direct answer in the collected sources. "
                                 "The most related passages are listed below.")
                res["confidence"] = "none"
                return res
        src_of = {s["passage_id"]: s["n"] for s in sources}
        needs_type = qtype != "other"
        if best["score"] >= 3.0 and (best["bonus"] > 0 or not needs_type) and best["coverage"] >= 0.25:
            res["confidence"] = "high" if (best["bonus"] > 0 or best["coverage"] >= 0.6) and best["score"] >= 4.5 else "medium"
        elif best["score"] >= 2.0 and best["coverage"] >= 0.25:
            res["confidence"] = "medium" if not needs_type or best["bonus"] > 0 else "low"
        lead = best["sentence"]
        already = {"who": RULER, "when": YEAR, "price": MONEY, "time": TIME}.get(qtype)
        if best["prev"] and not (already and already.search(lead)) and re.match(r"^(He|She|It|They|This|These|His|Her|Its|The (temple|museum|site|monument|structure|complex|king|village|market))\b", lead):
            lead = best["prev"] + " " + lead                      # resolve 'He started...' by adding the sentence before it
        parts = [f'{lead} [{src_of[best["passage_id"]]}]']
        words = set(analyze(best["sentence"]))
        for c in cands[1:6]:                                   # add one more sentence from a different document if it is equally good
            if c["score"] >= 0.8 * best["score"] and self.e.psg[c["passage_id"]]["doc_id"] != self.e.psg[best["passage_id"]]["doc_id"]:
                w2 = set(analyze(c["sentence"]))
                if len(words & w2) / max(1, len(words | w2)) < 0.5:
                    parts.append(f'{c["sentence"]} [{src_of[c["passage_id"]]}]'); break
        if res["confidence"] == "low":
            res["answer"] = ("I could not find a direct answer in the collected sources. The closest passage says: "
                             + parts[0])
        else:
            res["answered"] = True
            res["answer"] = " ".join(parts)
        res["best_sentence_score"] = round(best["score"], 2)
        if mode == "llm" and res["answered"]:
            try:
                res["answer"], res["mode"] = self._llm(question, sources), "llm"
            except Exception as ex:                            # model not installed / not running / too slow
                res["mode"] = f"extractive (LLM unavailable: {type(ex).__name__})"
        return res

    # ---------- optional local LLM (Ollama) ----------
    def _llm(self, question, sources):
        ctx = "\n\n".join(f'[{s["n"]}] ({s["destination_name"]}) {s["text"][:900]}' for s in sources[:4])
        prompt = ("You are a careful assistant for tourists in Siem Reap, Cambodia. Answer the question using ONLY the "
                  "numbered passages below. If the passages do not contain the answer, say you could not find it. "
                  "Answer in at most 3 short sentences and cite the passage numbers like [1].\n\n"
                  f"{ctx}\n\nQuestion: {question}\nAnswer:")
        body = json.dumps({"model": self.llm_model, "prompt": prompt, "stream": False,
                           "options": {"temperature": 0.1, "num_predict": 160, "num_ctx": 2560}}).encode()
        req = urllib.request.Request(self.llm_url + "/api/generate", data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=self.llm_timeout) as r:
            text = json.loads(r.read())["response"].strip()
        if not text:
            raise ValueError("empty answer")
        if not re.search(r"\[\d+\]", text):                    # force at least one citation so the answer stays checkable
            text += " [1]"
        return text
