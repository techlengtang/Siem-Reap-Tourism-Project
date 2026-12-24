"""Evaluate question answering.
   python evaluate_qa.py --data data_clean --questions qa_questions.json [--llm]
For every question with a gold answer (regex) it reports:
   correct    - the gold answer appears in the answer text
   supported  - the gold answer appears in a source the answer CITES (the claim can be checked)
   retrieved  - the gold answer appears anywhere in the retrieved passages (retrieval quality)
For questions without a gold answer ("unanswerable") it reports whether the system correctly refused."""
import argparse, csv, json, re
from ir.engine import SearchEngine
from ir.qa import QAEngine

ap = argparse.ArgumentParser()
ap.add_argument("--data", default="data_clean"); ap.add_argument("--questions", default="qa_questions.json")
ap.add_argument("--llm", action="store_true", help="use the local LLM (Ollama) instead of the extractive answer")
ap.add_argument("--out", default="")
a = ap.parse_args()
qa = QAEngine(SearchEngine(a.data))
qs = json.load(open(a.questions, encoding="utf-8")); rows = []
for q in qs:
    r = qa.answer(q["question"], "llm" if a.llm else "extractive")
    row = {"id": q["id"], "question": q["question"], "mode": r["mode"], "confidence": r["confidence"], "answered": r["answered"],
           "answer": r["answer"].replace("\n", " ")}
    if q.get("gold"):
        g = re.compile(q["gold"], re.I)
        cited = [int(x) for x in re.findall(r"\[(\d+)\]", r["answer"])]
        row.update(correct=bool(g.search(r["answer"])),
                   supported=any(0 < c <= len(r["sources"]) and g.search(r["sources"][c - 1]["text"]) for c in cited),
                   retrieved=any(g.search(s["text"]) for s in r["sources"]))
    rows.append(row)
gold = [r for r in rows if "correct" in r]; none = [r for r in rows if "correct" not in r]
if gold:
    n = len(gold); f = lambda k: sum(r[k] for r in gold)
    print(f"{n} answerable questions: correct {f('correct')}/{n} ({f('correct')/n:.0%}) | supported by a cited source {f('supported')}/{n} | gold in retrieved passages {f('retrieved')}/{n}")
    for r in gold:
        if not r["correct"]: print(f"  MISS {r['id']} [{r['confidence']}] {r['question']} -> {r['answer'][:170]}")
if none:
    ref = sum(not r["answered"] for r in none)
    print(f"{len(none)} unanswerable questions: correctly refused {ref}/{len(none)}")
    for r in none: print(f"  {'refused' if not r['answered'] else 'ANSWERED (wrong)'} {r['id']} {r['question']} -> {r['answer'][:150]}")
if a.out:
    with open(a.out, "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=sorted({k for r in rows for k in r})); w.writeheader(); w.writerows(rows)
