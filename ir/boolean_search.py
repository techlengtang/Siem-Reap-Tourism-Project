"""Boolean retrieval with AND, OR, NOT and parentheses.
Precedence: NOT > AND > OR.  Two adjacent terms mean AND.   Example:  angkor AND (temple OR wat) NOT bayon
Terms go through the same analyzer as the index (so 'temples' matches 'temple')."""
import re
from .preprocess import analyze


class BooleanSyntaxError(ValueError):
    pass


_TOK = re.compile(r"\(|\)|[^\s()]+")


class BooleanSearcher:
    def __init__(self, index):
        self.index = index
        self.universe = set(index.doc_len)

    # ---------- parsing (recursive descent) ----------
    def _parse(self, text):
        self.toks = _TOK.findall(text)
        self.i = 0
        if not self.toks:
            raise BooleanSyntaxError("Empty query")
        node = self._or()
        if self.i != len(self.toks):
            raise BooleanSyntaxError(f"Unexpected '{self.toks[self.i]}'")
        return node

    def _peek(self):
        return self.toks[self.i] if self.i < len(self.toks) else None

    def _or(self):
        nodes = [self._and()]
        while (self._peek() or "").upper() == "OR":
            self.i += 1
            nodes.append(self._and())
        return nodes[0] if len(nodes) == 1 else ("OR", nodes)

    def _and(self):
        nodes = [self._not()]
        while True:
            p = self._peek()
            if p is None or p == ")" or p.upper() == "OR":
                break
            if p.upper() == "AND":
                self.i += 1
            nodes.append(self._not())
        return nodes[0] if len(nodes) == 1 else ("AND", nodes)

    def _not(self):
        p = self._peek()
        if p is not None and p.upper() == "NOT":
            self.i += 1
            return ("NOT", self._not())
        return self._atom()

    def _atom(self):
        p = self._peek()
        if p is None:
            raise BooleanSyntaxError("Query ends unexpectedly (missing term after an operator?)")
        if p == "(":
            self.i += 1
            node = self._or()
            if self._peek() != ")":
                raise BooleanSyntaxError("Missing closing parenthesis")
            self.i += 1
            return node
        if p == ")" or p.upper() in ("AND", "OR"):
            raise BooleanSyntaxError(f"Unexpected '{p}'")
        self.i += 1
        return ("TERM", p)

    # ---------- evaluation ----------
    def _eval(self, node):
        """Returns a set of doc ids, or None when the node is only stop-words (ignored)."""
        kind = node[0]
        if kind == "TERM":
            toks = analyze(node[1])
            if not toks:
                return None
            res = None
            for t in toks:
                docs = set(self.index.postings.get(t, ()))
                res = docs if res is None else res & docs
            return res
        if kind == "NOT":
            inner = self._eval(node[1])
            return None if inner is None else self.universe - inner
        parts = [r for r in (self._eval(n) for n in node[1]) if r is not None]
        if not parts:
            return None
        out = parts[0]
        for p in parts[1:]:
            out = out & p if kind == "AND" else out | p
        return out

    def _positive_tokens(self, node, negated=False):
        if node[0] == "TERM":
            return [] if negated else analyze(node[1])
        if node[0] == "NOT":
            return self._positive_tokens(node[1], not negated)
        return [t for n in node[1] for t in self._positive_tokens(n, negated)]

    def search(self, query):
        """-> (sorted list of matching doc ids, analysed positive query tokens used for ordering)"""
        tree = self._parse(query)
        matches = self._eval(tree) or set()
        return sorted(matches), self._positive_tokens(tree)
