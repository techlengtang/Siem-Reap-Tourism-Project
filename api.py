"""FastAPI backend.  Run:   uvicorn api:app --reload --port 8000     then open http://localhost:8000/docs
Data folder defaults to ./data (documents.jsonl + passages.jsonl from crawler.py); override with IR_DATA_DIR."""
import os
from functools import lru_cache

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from ir.engine import METHODS, BooleanSyntaxError, SearchEngine
from ir.qa import QAEngine

app = FastAPI(title="Siem Reap Tourism IR API", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@lru_cache(maxsize=1)
def engine() -> SearchEngine:
    return SearchEngine(os.environ.get("IR_DATA_DIR", "data"), bigrams=os.environ.get("IR_BIGRAMS", "0") == "1",
                        name_boost=int(os.environ.get("IR_NAME_BOOST", "3")),
                        trust_boost=float(os.environ.get("IR_TRUST_BOOST", "1.2")))


@lru_cache(maxsize=1)
def qa_engine() -> QAEngine:
    return QAEngine(engine(), llm_model=os.environ.get("IR_LLM_MODEL", "qwen2.5:1.5b"),
                    llm_url=os.environ.get("IR_LLM_URL", "http://localhost:11434"))


@app.get("/health")
def health():
    return {"status": "ok", **engine().stats()}


@app.get("/search")
def search(q: str = Query(..., min_length=1, description="Free text, or a Boolean query when method=boolean"),
           method: str = Query("bm25", description="bm25 | tfidf | boolean"),
           k: int = Query(10, ge=1, le=100, description="number of documents (or destination cards when group=destination)"),
           destination_id: str | None = None,
           group: str | None = Query(None, description="'destination' = one card per destination with its best sources")):
    if method.lower() not in METHODS:
        raise HTTPException(400, f"method must be one of {METHODS}")
    if group not in (None, "", "destination"):
        raise HTTPException(400, "group must be empty or 'destination'")
    try:
        if group == "destination":
            return engine().search_grouped(q, method.lower(), max_groups=k, destination_id=destination_id)
        return engine().search(q, method.lower(), k, destination_id)
    except BooleanSyntaxError as e:
        raise HTTPException(400, f"Boolean query error: {e}")


@app.get("/compare")
def compare(q: str = Query(..., min_length=1), k: int = Query(10, ge=1, le=50)):
    """Same query through all three methods (Boolean treats adjacent words as AND) - for the comparison page."""
    out = {"query": q, "k": k}
    for m in METHODS:
        try:
            out[m] = engine().search(q, m, k)
        except BooleanSyntaxError as e:
            out[m] = {"error": str(e), "results": [], "total_matches": 0}
    return out


@app.get("/documents/{doc_id}")
def document(doc_id: str):
    doc = engine().get_document(doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    return doc


@app.get("/destinations")
def destinations():
    return engine().destinations()


@app.get("/destinations/{destination_id}/documents")
def destination_documents(destination_id: str):
    docs = [d for d in engine().docs.values()
            if d["destination_id"] == destination_id or destination_id in d.get("also_destinations", [])]
    if not docs:
        raise HTTPException(404, "No documents for this destination")
    return [{k: v for k, v in d.items() if k != "text"} for d in docs]


@app.get("/ask")
def ask(q: str = Query(..., min_length=3, description="A natural-language question, e.g. 'Who built Angkor Wat?'"),
        mode: str = Query("extractive", description="extractive (instant, no model) | llm (local model via Ollama, falls back to extractive)"),
        n: int = Query(5, ge=1, le=8, description="number of source passages")):
    """Answer with a cited sentence. Fields: answer, answered, confidence (high/medium/low/none), sources[n, source_url, text, ...]."""
    if mode not in ("extractive", "llm"):
        raise HTTPException(400, "mode must be 'extractive' or 'llm'")
    return qa_engine().answer(q, mode, n)