"""Evaluation: Precision, Recall, F1, MAP, NDCG for Boolean / TF-IDF / BM25 on the same test queries.

  1) python evaluate.py pool                 -> data/judging_pool.csv  (fill the empty 'rel' column: 0 / 1 / 2 / 3)
  2) save the judged file as data/qrels.csv  (columns: qid,doc_id,rel)
  3) python evaluate.py run --k 10           -> results table + data/eval_summary.csv, data/eval_per_query.csv

queries.json = [{"qid":"Q1","query":"Who built Angkor Wat?","boolean":"angkor AND wat AND built","type":"factoid"}, ...]
rel: 0 = not relevant, 1 = partly relevant, 2 = relevant, 3 = perfect answer.  rel >= 1 counts as relevant for P/R/F1/MAP."""
import argparse
import csv
import json
import math
from collections import defaultdict
from pathlib import Path

from ir.engine import SearchEngine


def precision_recall_f1(ranked, rels, k):
    top = ranked[:k]
    hits = sum(1 for d in top if rels.get(d, 0) >= 1)
    total_rel = sum(1 for r in rels.values() if r >= 1)
    p = hits / len(top) if top else 0.0
    r = hits / total_rel if total_rel else 0.0
    return p, r, (2 * p * r / (p + r) if p + r else 0.0)


def average_precision(ranked, rels, depth=100):
    total_rel = sum(1 for r in rels.values() if r >= 1)
    if not total_rel:
        return 0.0
    hits, s = 0, 0.0
    for i, d in enumerate(ranked[:depth], 1):
        if rels.get(d, 0) >= 1:
            hits += 1
            s += hits / i
    return s / total_rel


def ndcg(ranked, rels, k):
    gain = lambda r: 2 ** r - 1
    dcg = sum(gain(rels.get(d, 0)) / math.log2(i + 1) for i, d in enumerate(ranked[:k], 1))
    ideal = sorted(rels.values(), reverse=True)[:k]
    idcg = sum(gain(r) / math.log2(i + 1) for i, r in enumerate(ideal, 1))
    return dcg / idcg if idcg else 0.0


def load_queries(path):
    return json.load(open(path, encoding="utf-8"))


def load_qrels(path):
    q = defaultdict(dict)
    with open(path, encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if str(row.get("rel", "")).strip() != "":
                q[row["qid"]][row["doc_id"]] = int(float(row["rel"]))
    return q


def make_pool(engine, queries, depth, out, members=4):
    """Pooling: the union of the top-`depth` documents from every method, for every query.
    Each query is assigned to one team member who judges ALL its pooled documents (consistent labels per query)."""
    rows, seen = [], set()
    for qi, q in enumerate(queries):
        labeler = f"Member {qi % members + 1}"
        for method, text in (("tfidf", q["query"]), ("bm25", q["query"]), ("boolean", q.get("boolean"))):
            if not text:
                continue
            for d, _ in engine.rank(text, method)[:depth]:
                if (q["qid"], d) in seen:
                    continue
                seen.add((q["qid"], d))
                doc = engine.docs[d]
                rows.append({"labeler": labeler, "qid": q["qid"], "query": q["query"], "doc_id": d,
                             "destination": doc["destination_name"], "title": doc["title"],
                             "best_passage": engine.best_passage(d, q["query"])[:450].replace("\n", " "),
                             "source_url": doc["source_url"], "rel": ""})
    rows.sort(key=lambda r: (r["labeler"], r["qid"], r["destination"]))
    with open(out, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)
    per = {}
    for r in rows:
        per[r["labeler"]] = per.get(r["labeler"], 0) + 1
    print(f"Wrote {len(rows)} (query, document) pairs to {out}.  Rows per member: {per}")
    print("Fill the 'rel' column:  0 = not relevant | 1 = partly relevant | 2 = relevant | 3 = perfect answer.")
    print("Then save the file as qrels.csv (keep the columns qid, doc_id, rel).")


def run_eval(engine, queries, qrels, k, out_dir, condensed=False):
    per_query, summary = [], defaultdict(lambda: defaultdict(list))
    for q in queries:
        rels = qrels.get(q["qid"])
        if not rels:
            continue
        runs = {"tfidf": [d for d, _ in engine.rank(q["query"], "tfidf")],
                "bm25": [d for d, _ in engine.rank(q["query"], "bm25")]}
        if q.get("boolean"):
            runs["boolean"] = [d for d, _ in engine.rank(q["boolean"], "boolean")]
        if condensed:     # remove documents nobody judged, so unjudged results are not counted as 'not relevant'
            runs = {m: [d for d in r if d in rels] for m, r in runs.items()}
        for m, ranked in runs.items():
            kk = k if m != "boolean" else max(len(ranked), 1)      # Boolean returns a SET -> judge the whole set
            label = m if m != "boolean" else "boolean(set)"
            p, r, f = precision_recall_f1(ranked, rels, kk)
            row = {"qid": q["qid"], "method": label, "P": p, "R": r, "F1": f,
                   "AP": average_precision(ranked, rels), f"NDCG@{k}": ndcg(ranked, rels, k), "retrieved": len(ranked)}
            per_query.append(row)
            for key in ("P", "R", "F1", "AP", f"NDCG@{k}"):
                summary[label][key].append(row[key])
    rows = []
    for m, vals in summary.items():
        rows.append({"method": m, "queries": len(vals["P"]), f"P@{k}": sum(vals["P"]) / len(vals["P"]),
                     f"R@{k}": sum(vals["R"]) / len(vals["R"]), f"F1@{k}": sum(vals["F1"]) / len(vals["F1"]),
                     "MAP": sum(vals["AP"]) / len(vals["AP"]), f"NDCG@{k}": sum(vals[f"NDCG@{k}"]) / len(vals[f"NDCG@{k}"])})
    out_dir = Path(out_dir)
    for name, data in (("eval_summary.csv", rows), ("eval_per_query.csv", per_query)):
        if data:
            with open(out_dir / name, "w", newline="", encoding="utf-8") as f:
                w = csv.DictWriter(f, fieldnames=list(data[0].keys())); w.writeheader(); w.writerows(data)
    hdr = list(rows[0].keys()) if rows else []
    print("\n" + " | ".join(f"{h:>12}" for h in hdr))
    for r in rows:
        print(" | ".join(f"{(v if isinstance(v, str) else round(v, 3)):>12}" for v in r.values()))
    return rows


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["pool", "run"])
    ap.add_argument("--data", default="data")
    ap.add_argument("--queries", default="queries.json")
    ap.add_argument("--qrels", default="data/qrels.csv")
    ap.add_argument("--depth", type=int, default=15, help="pool depth per method")
    ap.add_argument("--k", type=int, default=10)
    ap.add_argument("--condensed", action="store_true", help="ignore unjudged documents (fairer when comparing new settings)")
    a = ap.parse_args()
    eng, qs = SearchEngine(a.data), load_queries(a.queries)
    if a.cmd == "pool":
        make_pool(eng, qs, a.depth, Path(a.data) / "judging_pool.csv")
    else:
        run_eval(eng, qs, load_qrels(a.qrels), a.k, a.data, a.condensed)