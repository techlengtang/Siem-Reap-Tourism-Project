"""Quality report for the crawled corpus.   python check_corpus.py --data data
Prints problems you should fix BEFORE indexing / evaluation (and that you can show your lecturer)."""
import argparse, hashlib, json, re, statistics
from collections import Counter, defaultdict
from pathlib import Path

ap = argparse.ArgumentParser(); ap.add_argument("--data", default="data"); a = ap.parse_args()
docs = [json.loads(l) for l in open(Path(a.data) / "documents.jsonl", encoding="utf-8") if l.strip()]
norm = lambda s: re.sub(r"[^a-z0-9 ]+", " ", s.lower())
per = Counter(x for d in docs for x in [d["destination_id"]] + d.get("also_destinations", []))
wc = [d["word_count"] if "word_count" in d else len(d["text"].split()) for d in docs]

print(f"Documents: {len(docs)}   Destinations with >=1 doc: {len(per)}   with >=3 docs: {sum(v >= 3 for v in per.values())}")
print(f"Words per document: min {min(wc)}  median {int(statistics.median(wc))}  max {max(wc)}   total {sum(wc):,}")
print(f"Trusted (gov/UNESCO/heritage) documents: {sum(bool(d.get('trusted')) for d in docs)} of {len(docs)}")
print("Top publishers:", ", ".join(f"{k} ({v})" for k, v in Counter(d['publisher'] for d in docs).most_common(8)))

issues = []
seen, first = {}, {}
for d in docs:
    h = hashlib.sha1(norm(d["text"]).encode()).hexdigest(); f = norm(d["text"])[:200]
    if h in seen: issues.append(f"EXACT DUPLICATE: {d['doc_id']} == {seen[h]}")
    seen[h] = d["doc_id"]
    if f in first and first[f] != d["doc_id"] and d["destination_id"] != next((x['destination_id'] for x in docs if x['doc_id'] == first[f]), None):
        issues.append(f"Same opening text under different destinations: {d['doc_id']} & {first[f]}")
    first[f] = d["doc_id"]
    n = len(d["text"].split())
    if n < 80: issues.append(f"VERY SHORT ({n} words): {d['doc_id']} {d['destination_name']} <- {d['source_url']}")
    if n > 4000: issues.append(f"VERY LONG ({n} words, probably a whole site/report): {d['doc_id']} <- {d['source_url']}")
    letters = [c for c in d["text"] if c.isalpha()]
    if letters and sum(not c.isascii() for c in letters) / len(letters) > 0.03: issues.append(f"NON-ENGLISH TEXT: {d['doc_id']} <- {d['source_url']}")
    if d.get("match_mode") == "dedicated" and d.get("mentions", 1) < 2: issues.append(f"WEAK RELEVANCE (name mentioned {d.get('mentions')}x): {d['doc_id']} <- {d['source_url']}")
    m = re.search(r"(cookie|subscribe|all rights reserved|log in)", d["text"], re.I)
    if m:
        a0 = max(0, m.start() - 60); ctx = d["text"][a0:m.end() + 60].replace("\n", " ")
        issues.append(f"BOILERPLATE '{m.group(0)}' in {d['doc_id']}: ...{ctx}...")
short = [k for k, v in per.items() if v < 3]
print(f"\nDestinations still below 3 documents: {len(short)}")
print("\n".join(f"  {k}" for k in sorted(short)[:60]) if short else "  none")
print(f"\nPossible problems: {len(issues)}")
for i in issues[:60]: print("  -", i)
if len(issues) > 60: print(f"  ... and {len(issues) - 60} more")
