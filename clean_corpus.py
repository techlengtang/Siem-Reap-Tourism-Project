"""Clean the FROZEN corpus without changing any document ID (so qrels.csv stays valid).
   python clean_corpus.py --src data_final --dst data_clean
Removes: image/photo credits, GPS/coordinate blocks, bibliography entries, French sentences, bare URLs, weather credits.
Then re-cuts passages from the cleaned text.  Prints exactly what was removed."""
import argparse, json, re
from pathlib import Path
from crawler import to_passages

ap = argparse.ArgumentParser(); ap.add_argument("--src", default="data_final"); ap.add_argument("--dst", default="data_clean")
a = ap.parse_args()
src, dst = Path(a.src), Path(a.dst); dst.mkdir(exist_ok=True)
docs = [json.loads(l) for l in open(src / "documents.jsonl", encoding="utf-8") if l.strip()]

FR = set("de la le les des du et en un une dans pour par sur au aux est sont que qui avec ce cette ses son leur ou où mais plus tome inscriptions corpus pp".split())
EN = set("the of and to in is a for that with as on by are this it from at or an be was which his its their".split())
JUNK = {
 "image credit": re.compile(r"(commons\.wikimedia|wikimedia commons|\bCC BY|\bPhoto:|photo by\b|\bAuthor:|\bSource: https?://|image credit|©|Open-Meteo)", re.I),
 "bibliography": re.compile(r"(Bulletin de l|\bTome \d|\bpp\. ?\d|\bvol\. ?\d|\b(Paris|Bangkok|London|Oxford|Cambridge|Phnom Penh): [A-Z]|Corpus existant|ISBN|doi\.org|^[A-Z][a-zé]+, [A-Z]\.(, [A-Z]\.)*,? ?\(?(1[89]|20)\d\d)"),
}
URL = re.compile(r"https?://\S+")
GPS_FRAGMENT = re.compile(r"GPS:?\s*\|?\s*-?\d{1,3}\.\d+,\s*-?\d{1,3}\.\d+\s*\|?|\b1[0-4]\.\d{3,},\s*10[2-6]\.\d{3,}", re.I)
DOUBLE_PIPE = re.compile(r"(\s*\|\s*){2,}")


def is_french(s):
    t = re.findall(r"[a-zA-Zéèêàçùôîï']+", s.lower())
    return len(t) >= 5 and sum(x in FR for x in t) >= 3 and sum(x in FR for x in t) > sum(x in EN for x in t)


removed, examples, changed, kept_orig = {}, {}, 0, []
out_docs, out_psg = [], []
for d in docs:
    paras_out = []
    for par in d["text"].split("\n\n"):
        keep = []
        for sent in re.split(r"(?<=[.!?])\s+|\n", par):
            if not sent.strip():
                continue
            if GPS_FRAGMENT.search(sent):
                removed["GPS fragment (removed, sentence kept)"] = removed.get("GPS fragment (removed, sentence kept)", 0) + 1
                sent = DOUBLE_PIPE.sub(" ", GPS_FRAGMENT.sub(" ", sent)).strip()
            why = next((k for k, p in JUNK.items() if p.search(sent)), None) or ("French text" if is_french(sent) else None)
            if why is None and URL.search(sent):
                sent = URL.sub("", sent).strip()
                if len(sent.split()) < 4: why = "bare URL"
            if why:
                removed[why] = removed.get(why, 0) + 1
                examples.setdefault(why, []).append(sent[:100]) if len(examples.get(why, [])) < 2 else None
            else:
                keep.append(sent)
        if keep: paras_out.append(" ".join(keep))
    new = "\n\n".join(paras_out)
    if len(new.split()) < 20 <= len(d["text"].split()):          # never empty a document
        new = d["text"]; kept_orig.append(d["doc_id"])
    if new != d["text"]: changed += 1
    nd = {**d, "text": new, "word_count": len(new.split())}
    out_docs.append(nd)
    for k, p in enumerate(to_passages([x for x in new.split("\n\n") if x.strip()]), 1):
        out_psg.append({"passage_id": f"{d['doc_id']}-P{k}", "doc_id": d["doc_id"], "destination_id": d["destination_id"],
                        "source_url": d["source_url"], "text": p})

for name, rows in (("documents.jsonl", out_docs), ("passages.jsonl", out_psg)):
    with open(dst / name, "w", encoding="utf-8") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
for extra in ("coverage.csv", "crawl_report.csv", "qrels.csv"):
    if (src / extra).exists(): (dst / extra).write_bytes((src / extra).read_bytes())
w0 = sum(len(d["text"].split()) for d in docs); w1 = sum(d["word_count"] for d in out_docs)
print(f"{len(docs)} documents (IDs unchanged) | {changed} changed | words {w0:,} -> {w1:,} ({100 * (w0 - w1) / w0:.1f}% removed)")
print("removed sentences by type:", removed)
for k, v in examples.items(): print(f"  {k}: e.g. {v[0]}")
if kept_orig: print("left untouched because cleaning would empty them:", kept_orig)
print(f"passages: {len(out_psg)} -> written to {dst}")