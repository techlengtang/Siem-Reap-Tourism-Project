"""Inverted index: term -> {doc_id: term frequency}, plus document lengths and TF-IDF vector norms."""
import math
from collections import Counter, defaultdict


class InvertedIndex:
    def __init__(self):
        self.postings = defaultdict(dict)   # term -> {doc_id: tf}
        self.doc_len = {}                   # doc_id -> number of tokens
        self.norm = {}                      # doc_id -> length of its TF-IDF vector (for cosine)
        self.N = 0
        self.avgdl = 0.0

    def add(self, doc_id, tokens):
        self.doc_len[doc_id] = len(tokens)
        for term, tf in Counter(tokens).items():
            self.postings[term][doc_id] = tf

    def finalize(self):
        """Call once after all documents were added."""
        self.N = len(self.doc_len)
        self.avgdl = (sum(self.doc_len.values()) / self.N) if self.N else 0.0
        acc = defaultdict(float)
        for term, plist in self.postings.items():
            idf = self.idf_tfidf(term)
            for d, tf in plist.items():
                acc[d] += ((1 + math.log(tf)) * idf) ** 2
        self.norm = {d: (math.sqrt(acc[d]) or 1.0) for d in self.doc_len}

    def df(self, term):
        return len(self.postings.get(term, ()))

    def idf_tfidf(self, term):                      # smoothed so a term in every doc still has weight > 0
        return math.log(1 + self.N / self.df(term)) if self.df(term) else 0.0

    def idf_bm25(self, term):
        n = self.df(term)
        return math.log(1 + (self.N - n + 0.5) / (n + 0.5))

    @property
    def vocabulary_size(self):
        return len(self.postings)
