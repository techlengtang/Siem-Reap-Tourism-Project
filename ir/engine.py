"""SearchEngine: loads the crawled corpus, builds the indexes, and answers queries with
Boolean / TF-IDF(cosine) / BM25.  Results carry the source link and the best-matching passage."""
import json
import time
from collections import defaultdict
from pathlib import Path

from . import ranking
from .boolean_search import BooleanSearcher, BooleanSyntaxError  # noqa: F401  (re-exported)
from .index import InvertedIndex
from .preprocess import analyze

METHODS = ("boolean", "tfidf", "bm25")


def terms(text, bigrams=True):
    """Index/query terms for the ranked methods: stemmed words PLUS adjacent word pairs ('angkor_wat').
    Pairs let the phrase 'Angkor Wat' count as one strong term instead of two very common words."""
    toks = analyze(text)
    return toks + [f"{a}_{b}" for a, b in zip(toks, toks[1:])] if bigrams else toks


def read_jsonl(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


class SearchEngine:
    def __init__(self, data_dir="data", bigrams=False, name_boost=3, trust_boost=1.0):
        d = Path(data_dir)
        self.bigrams = bigrams
        self.name_boost = name_boost
        self.trust_boost = trust_boost      # >1 gives official/heritage pages a small score bonus (website setting)
        self.docs = {r["doc_id"]: r for r in read_jsonl(d / "documents.jsonl")}
        passages = read_jsonl(d / "passages.jsonl")
        self.psg = {p["passage_id"]: p for p in passages}
        self.psg_of_doc = defaultdict(set)
        for p in passages:
            self.psg_of_doc[p["doc_id"]].add(p["passage_id"])

        # document-level index (title and destination name added so short name queries work)
        self.doc_index = InvertedIndex()
        for doc in self.docs.values():
            head = f'{doc["title"]} {doc["destination_name"]} ' * name_boost      # title + destination name repeated = field weight
            self.doc_index.add(doc["doc_id"], terms(head + doc["text"], bigrams))
        self.doc_index.finalize()
        # passage-level index, used to pick the evidence snippet shown under each result
        self.psg_index = InvertedIndex()
        for p in passages:
            self.psg_index.add(p["passage_id"], terms(p["text"], bigrams))
        self.psg_index.finalize()
        self.boolean = BooleanSearcher(self.doc_index)

    # ------------------------------------------------------------------
    def rank(self, query, method="bm25"):
        """Full ranking as [(doc_id, score)], plus the number of matches."""
        method = method.lower()
        if method == "boolean":
            matches, pos = self.boolean.search(query)
            scored = dict(ranking.bm25(self.doc_index, pos, candidates=set(matches)))   # order matches by BM25
            ranked = sorted(((d, scored.get(d, 0.0)) for d in matches), key=lambda x: (-x[1], x[0]))
        elif method == "tfidf":
            ranked = ranking.tfidf_cosine(self.doc_index, terms(query, self.bigrams))
        elif method == "bm25":
            ranked = ranking.bm25(self.doc_index, terms(query, self.bigrams))
        else:
            raise ValueError(f"Unknown method '{method}'. Use one of {METHODS}")
        if self.trust_boost != 1.0 and method != "boolean":
            ranked = sorted(((d, sc * (self.trust_boost if self.docs[d].get("trusted") else 1.0)) for d, sc in ranked),
                            key=lambda x: (-x[1], x[0]))
        return ranked

    def search(self, query, method="bm25", k=10, destination_id=None):
        t0 = time.perf_counter()
        ranked = self.rank(query, method)
        if destination_id:
            ranked = [(d, s) for d, s in ranked if destination_id in self._dest_ids(d)]
        total = len(ranked)
        top = ranked[:k]
        q_tokens = terms(query, self.bigrams) if method != "boolean" else self.boolean.search(query)[1]
        # best passage per result document
        cand = set().union(*(self.psg_of_doc[d] for d, _ in top)) if top else set()
        pscores = dict(ranking.bm25(self.psg_index, q_tokens, candidates=cand)) if q_tokens else {}
        results = []
        for i, (d, s) in enumerate(top, 1):
            doc = self.docs[d]
            best = max(self.psg_of_doc[d], key=lambda p: (pscores.get(p, 0.0), p), default=None)
            snippet = self.psg[best]["text"] if best else doc["text"]
            results.append({
                "rank": i, "doc_id": d, "score": round(float(s), 4),
                "destination_id": doc["destination_id"], "destination_name": doc["destination_name"],
                "title": doc["title"], "publisher": doc["publisher"], "source_url": doc["source_url"],
                "trusted": doc.get("trusted", False), "passage_id": best,
                "snippet": snippet if len(snippet) < 500 else snippet[:497] + "...",
            })
        return {"query": query, "method": method, "total_matches": total, "k": k,
                "took_ms": round((time.perf_counter() - t0) * 1000, 2), "results": results}

    def search_grouped(self, query, method="bm25", max_groups=10, per_group=3, destination_id=None):
        """One card per destination (best-scoring destination first), each with up to `per_group` source documents.
        Better for a destination website than a flat list where one temple fills half the page."""
        flat = self.search(query, method, max(40, 4 * max_groups), destination_id)
        groups = {}
        for r in flat["results"]:
            g = groups.setdefault(r["destination_id"], {"destination_id": r["destination_id"],
                                  "destination_name": r["destination_name"], "best_score": r["score"],
                                  "matching_documents": 0, "documents": []})
            g["matching_documents"] += 1
            if len(g["documents"]) < per_group:
                g["documents"].append(r)
        return {"query": query, "method": method, "total_matches": flat["total_matches"],
                "took_ms": flat["took_ms"], "groups": list(groups.values())[:max_groups]}

    def best_passage(self, doc_id, query):
        """The passage of one document that matches the query best (used for judging and for snippets)."""
        cand = self.psg_of_doc.get(doc_id)
        if not cand:
            return self.docs[doc_id]["text"][:400]
        q = terms(query, self.bigrams)
        scores = dict(ranking.bm25(self.psg_index, q, candidates=cand)) if q else {}
        best = max(cand, key=lambda x: (scores.get(x, 0.0), x))
        return self.psg[best]["text"]

    def _dest_ids(self, doc_id):
        doc = self.docs[doc_id]
        return [doc["destination_id"]] + list(doc.get("also_destinations", []))

    def get_document(self, doc_id):
        doc = self.docs.get(doc_id)
        if not doc:
            return None
        return {**doc, "passages": [self.psg[p] for p in sorted(self.psg_of_doc[doc_id])]}

    def destinations(self):
        out = {}
        for doc in self.docs.values():
            ids = self._dest_ids(doc["doc_id"])
            names = [doc["destination_name"]] + list(doc.get("also_destination_names", []))
            for i, did in enumerate(ids):                              # primary destination + linked ones
                nm = names[i] if i < len(names) else did
                e = out.setdefault(did, {"destination_id": did, "destination_name": nm, "doc_count": 0})
                e["doc_count"] += 1
        return sorted(out.values(), key=lambda x: x["destination_id"])

    def stats(self):
        return {"documents": len(self.docs), "passages": len(self.psg), "vocabulary": self.doc_index.vocabulary_size, "bigrams": self.bigrams, "name_boost": self.name_boost, "trust_boost": self.trust_boost,
                "destinations": len(self.destinations()), "avg_doc_length": round(self.doc_index.avgdl, 1)}