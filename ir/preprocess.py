"""Text preprocessing: normalisation -> tokenisation -> stop-word removal -> Porter stemming.
The SAME function is used for documents and queries, so they always match."""
import re
import unicodedata

try:                                    # NLTK Porter stemmer needs no extra data download
    from nltk.stem import PorterStemmer
    _stem = PorterStemmer().stem
except Exception:                       # tiny fallback if NLTK is not installed
    def _stem(w):
        for suf in ("ings", "ing", "edly", "ed", "es", "s"):
            if w.endswith(suf) and len(w) - len(suf) >= 3:
                return w[: -len(suf)]
        return w

STOPWORDS = set("""a about above after again against all am an and any are as at be because been before being below
between both but by can did do does doing down during each few for from further had has have having he her here hers
herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once
only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves
then there these they this those through to too under until up very was we were what when where which while who whom
why will with you your yours yourself yourselves also may would could one two""".split())

_TOKEN = re.compile(r"[a-z0-9]+")


def normalize(text: str) -> str:
    """Unicode-normalise, drop accents (e.g. 'Rivière' -> 'riviere'), lower-case."""
    text = unicodedata.normalize("NFKD", text or "")
    return "".join(c for c in text if not unicodedata.combining(c)).lower()


def analyze(text: str, stem: bool = True, stop: bool = True) -> list[str]:
    toks = _TOKEN.findall(normalize(text))
    if stop:
        toks = [t for t in toks if t not in STOPWORDS]
    if stem:
        toks = [_stem(t) for t in toks]
    return [t for t in toks if len(t) > 1 or t.isdigit()]
