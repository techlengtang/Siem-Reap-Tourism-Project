# Siem Reap Tourism IR System - run instructions

## Pipeline (matches the proposal and the course project criteria)
| Step | File | Output |
|---|---|---|
| 1 Collect + clean (responsible crawling, dedup, source metadata) | `crawler.py`, `discover.py` | `data/documents.jsonl`, `data/passages.jsonl`, `data/crawl_report.csv`, `data/coverage.csv` |
| 2 Check data quality | `check_corpus.py` | printed report |
| 3 Preprocess + inverted index | `ir/preprocess.py`, `ir/index.py` | built in memory at start-up |
| 4 Boolean / TF-IDF + cosine / BM25 | `ir/boolean_search.py`, `ir/ranking.py`, `ir/engine.py` | ranked results with source links + evidence passage |
| 5 Evaluation | `evaluate.py`, `queries.json` | `data/eval_summary.csv`, `data/eval_per_query.csv` |
| 6 Backend for the website | `api.py` (FastAPI) | JSON API below |

## Install and run
    pip install -r requirements.txt
    python crawler.py --xlsx destination_sources.xlsx --extra-urls extra_urls.csv,candidate_urls_clean.csv
    python check_corpus.py
    uvicorn api:app --reload --port 8000        # interactive docs: http://localhost:8000/docs

## Evaluation
    python evaluate.py pool --depth 15          # -> data/judging_pool.csv   (fill the 'rel' column: 0/1/2/3)
    # save the judged file as data/qrels.csv (columns qid,doc_id,rel)
    python evaluate.py run --k 10               # P, R, F1, MAP, NDCG for tfidf / bm25 / boolean

## API contract (for the Vue frontend)
| Endpoint | Purpose |
|---|---|
| `GET /search?q=...&method=bm25\|tfidf\|boolean&k=10&destination_id=DEST001` | ranked documents |
| `GET /search?q=...&group=destination&k=10` | one card per destination (best first), each with up to 3 source documents |
| `GET /compare?q=...&k=10` | same query through all three methods |
| `GET /documents/{doc_id}` | full document + its passages |
| `GET /destinations` | destinations with document counts |
| `GET /destinations/{id}/documents` | documents of one destination |
| `GET /ask?q=Who built Angkor Wat?&mode=extractive\|llm` | question answering: a cited answer sentence + numbered sources |
| `GET /health` | corpus statistics |

Each search result: `rank, doc_id, score, destination_id, destination_name, title, publisher, source_url, trusted, passage_id, snippet`.
Response wrapper: `query, method, total_matches, k, took_ms, results`.
Errors: HTTP 400 with a readable message (bad Boolean syntax / unknown method). Boolean syntax: `AND OR NOT ( )`, adjacent words = AND.
Destination details (coordinates, images, descriptions) are NOT served here - they come from your destination database.

## Final data and website settings
    python clean_corpus.py --src data_final --dst data_clean     # removes photo credits, bibliography lines, French text, GPS fragments
    $env:IR_DATA_DIR="data_clean"; uvicorn api:app --port 8000   # PowerShell; use the cleaned corpus for the website

Document IDs never change when cleaning, so `qrels.csv` stays valid (re-running the evaluation on `data_clean` changes BM25 NDCG@10 from 0.732 to 0.731).

| Setting (environment variable) | Default | Meaning |
|---|---|---|
| `IR_DATA_DIR` | `data` | folder with documents.jsonl / passages.jsonl |
| `IR_TRUST_BOOST` | `1.2` | small score bonus for official/heritage pages (website only; `evaluate.py` always uses 1.0 = pure methods) |
| `IR_NAME_BOOST` | `3` | title + destination name counted 3x in the index |
| `IR_BIGRAMS` | `0` | `1` = also index word pairs (tested: no gain) |

## Evaluating fairly
`python evaluate.py run --data data_clean --qrels data_clean/qrels.csv --k 10` is the main result.
Add `--condensed` to ignore unjudged documents: use it when comparing a NEW setting against the judged pool, because unjudged documents would otherwise count as "not relevant".

## Question answering (`/ask`)
`python evaluate_qa.py --data data_clean --questions qa_questions.json` (also `qa_heldout.json`, `qa_unanswerable.json`).

* **extractive (default, instant, no model):** finds the destination named in the question, takes its best passages, and returns the sentence that fits the question type (who / when / how much / how long / where / known for) with a citation `[n]` and the source link. It refuses when the sources never mention part of the question.
* **llm (optional):** a small local model rewrites the answer from the same passages. Needs [Ollama](https://ollama.com): `ollama pull qwen2.5:1.5b` (about 1 GB). Set `IR_LLM_MODEL` to use another model (`qwen2.5:0.5b` is faster, `llama3.2:1b` is an alternative). If Ollama is not running, the API silently returns the extractive answer and says so in the `mode` field.
  Expect tens of seconds per answer on a CPU-only 8 GB machine; close other programs first. This path was tested with a mock server only - measure real speed and quality on your own machine before the demo.

Results (extractive, cleaned corpus): 19/20 development questions correct; 16/17 on a held-out set written after tuning and run once (94%), 16/17 of those answers are backed by the cited source; 9 of 12 impossible questions correctly refused (75%).
Known limits: factoid questions only; it cannot summarise or combine facts; it repeats whatever the sources say (including mistakes); it can still answer an out-of-scope question when the corpus contains related words ("Great Wall of China", "population of Siem Reap").