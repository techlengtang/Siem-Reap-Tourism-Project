"""Compare YOUR labels (review_sample.csv, column your_rel) with the AI-drafted labels in qrels.csv.
   python check_agreement.py --sample review_sample.csv --qrels data_final/qrels.csv
Prints % agreement and Cohen's kappa, and writes disagreements.csv so you can decide the final label for each."""
import argparse
import pandas as pd

ap = argparse.ArgumentParser()
ap.add_argument("--sample", default="review_sample.csv")
ap.add_argument("--qrels", default="data_final/qrels.csv")
a = ap.parse_args()

mine = pd.read_csv(a.sample, encoding="utf-8-sig")
mine = mine[mine["your_rel"].notna() & (mine["your_rel"].astype(str).str.strip() != "")].copy()
mine["your_rel"] = mine["your_rel"].astype(float).astype(int)
ai = pd.read_csv(a.qrels, encoding="utf-8-sig")[["qid", "doc_id", "rel"]].rename(columns={"rel": "ai_rel"})
m = mine.merge(ai, on=["qid", "doc_id"], how="inner")
print(f"Compared {len(m)} rows you labelled.")


def kappa(x, y, weights=None, levels=(0, 1, 2, 3)):
    n = len(x); k = len(levels)
    obs = [[0.0] * k for _ in range(k)]
    for i, j in zip(x, y):
        obs[levels.index(i)][levels.index(j)] += 1
    rx = [sum(r) for r in obs]; cy = [sum(obs[i][j] for i in range(k)) for j in range(k)]
    w = lambda i, j: (0 if i == j else 1) if weights is None else abs(i - j) / (k - 1)
    num = sum(w(i, j) * obs[i][j] / n for i in range(k) for j in range(k))
    den = sum(w(i, j) * rx[i] * cy[j] / n ** 2 for i in range(k) for j in range(k))
    return 1 - num / den if den else float("nan")


exact = (m.your_rel == m.ai_rel).mean()
within1 = ((m.your_rel - m.ai_rel).abs() <= 1).mean()
binary = ((m.your_rel >= 1) == (m.ai_rel >= 1)).mean()
print(f"Exact agreement (0-3):          {exact:.0%}")
print(f"Within one grade:               {within1:.0%}")
print(f"Relevant vs not (rel>=1):       {binary:.0%}")
print(f"Cohen's kappa (4 grades):       {kappa(m.your_rel.tolist(), m.ai_rel.tolist()):.2f}")
print(f"Weighted kappa (linear):        {kappa(m.your_rel.tolist(), m.ai_rel.tolist(), 'linear'):.2f}")
print("(kappa guide: 0.6-0.8 = substantial agreement, above 0.8 = almost perfect)")
d = m[m.your_rel != m.ai_rel][["qid", "doc_id", "query", "title", "best_passage", "ai_rel", "your_rel"]].copy()
d["final_rel"] = ""
d.to_csv("disagreements.csv", index=False, encoding="utf-8-sig")
print(f"\n{len(d)} disagreements written to disagreements.csv - fill 'final_rel' for each, then update qrels.csv by hand.")
