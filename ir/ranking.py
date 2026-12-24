"""Ranked retrieval. Both functions are term-at-a-time over the inverted index and return
[(doc_id, score), ...] sorted best-first. `candidates` optionally restricts the documents scored."""
import math
from collections import Counter, defaultdict


def _sorted(scores, k):
    ranked = sorted(scores.items(), key=lambda x: (-x[1], x[0]))     # ties broken by id -> deterministic
    return ranked[:k] if k else ranked


def tfidf_cosine(index, q_tokens, k=None, candidates=None):
    """lnc.ltc-style TF-IDF + cosine similarity.
       weight(t,d) = (1 + ln tf) * idf(t);   score = (q . d) / (|q| * |d|)"""
    qtf, scores, qnorm = Counter(q_tokens), defaultdict(float), 0.0
    for t, qc in qtf.items():
        if not index.df(t):
            continue
        idf = index.idf_tfidf(t)
        wq = (1 + math.log(qc)) * idf
        qnorm += wq * wq
        for d, tf in index.postings[t].items():
            if candidates is None or d in candidates:
                scores[d] += wq * (1 + math.log(tf)) * idf
    qnorm = math.sqrt(qnorm) or 1.0
    return _sorted({d: s / (qnorm * index.norm[d]) for d, s in scores.items()}, k)


def bm25(index, q_tokens, k=None, candidates=None, k1=1.5, b=0.75):
    """Okapi BM25:  sum_t idf(t) * tf*(k1+1) / (tf + k1*(1 - b + b*|d|/avgdl))"""
    scores = defaultdict(float)
    for t in set(q_tokens):
        if not index.df(t):
            continue
        idf = index.idf_bm25(t)
        for d, tf in index.postings[t].items():
            if candidates is None or d in candidates:
                norm = k1 * (1 - b + b * index.doc_len[d] / (index.avgdl or 1))
                scores[d] += idf * tf * (k1 + 1) / (tf + norm)
    return _sorted(scores, k)
