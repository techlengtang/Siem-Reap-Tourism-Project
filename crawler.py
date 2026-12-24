#!/usr/bin/env python3
"""
Siem Reap Tourism IR - destination-aware crawler.

Reads destination_sources.xlsx (Destination Master + Source References), fetches each
unique URL once, strips boilerplate, removes Khmer/navigation noise, and keeps only
text that is actually ABOUT the destination it is assigned to.

Outputs (in --out, default ./data):
  documents.jsonl   one cleaned document per (destination, url)
  passages.jsonl    ~140-word passages with stable IDs (for indexing / BM25 / RAG)
  crawl_report.csv  every (destination, url) with accepted/rejected + reason
  coverage.csv      documents per destination (own + linked identical pages), flags those with < 3
  raw/              cached HTML/PDF so re-runs do not hit the sites again

Usage:
  pip install -r requirements.txt
  python crawler.py --xlsx destination_sources.xlsx --out data
  python crawler.py --xlsx destination_sources.xlsx --only DEST001,DEST002   # quick test
"""
import argparse, csv, hashlib, io, json, re, time, unicodedata
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib import robotparser
from urllib.parse import urlparse, unquote

import pandas as pd
import requests
import trafilatura
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# ---------------------------------------------------------------- settings
USER_AGENT = "IDT-IR-StudentProject/1.0 (academic coursework; contact: your-email@example.com)"
PASSAGE_WORDS = 140          # target passage size
MIN_DOC_WORDS = 60           # reject pages shorter than this after cleaning
MIN_PASSAGE_WORDS = 20
MIN_SHARED_WORDS = 50        # a listing page may only have one short paragraph about a destination
MIN_MENTIONS_DEDICATED = 2   # name mentions needed on a destination-specific page
SHARED_THRESHOLD = 3         # URL assigned to >= this many destinations => treated as a listing page

# No usable prose (map/coordinate aggregators), off-topic, or banned by the course (Wikipedia).
BLOCK_DOMAINS = {
    "wikipedia.org", "wikipedia.com", "wikimedia.org",
    "darwinfoundation.org",                       # Galapagos report - attached to 36 destinations in the sheet
    "openstreetmap.org", "geonames.org", "maps.me", "mapcarta.com",
    "hotelinmap.com", "worldplaces.me", "armor.trackpads.com",
}

# Sources your proposal calls "trustworthy". Edit this list freely.
TRUSTED_SUFFIXES = (".gov.kh", "unesco.org", "wmf.org", "efeo.fr")

def is_trusted(url):
    d = domain(url)
    return any(d == t.lstrip(".") or d.endswith(t) for t in TRUSTED_SUFFIXES)

KHMER = re.compile(r"[\u1780-\u17FF\u19E0-\u19FF\u200b\u200c\u200d]+")
BOILER = re.compile(
    r"(scroll up|\bcookies?\b|\bsubscribe\b|newsletter|all rights reserved|privacy policy|terms (of|&) (use|service)|"
    r"follow us|share (on|this)|read more|skip to content|\blog ?in\b|\bsign ?up\b|copyright|"
    r"ticket counters now support|©|powered by|back to top|click here|view all|"
    r"unsubscribe|your inbox|no spam|we respect your privacy|did you find (this|it)|have photos or spot|open original)", re.I)
KEEP_SHORT = re.compile(r"(\d{1,2}:\d{2}|\$|usd|\bfee\b|\bopen(ing)?\b|\bhours?\b)", re.I)
GENERIC_TAIL = re.compile(
    r"\b(temple|temples|museum|national park|gate|park|centre|center|market|shrine|"
    r"village|lake|garden|gardens|waterfall|sanctuary|carvings|reliefs|sculptures|bridge|"
    r"ancient|rock|forest|memorial|workshops|aquarium|wheel|ferris|and|of|the)\b$", re.I)

# Alternative spellings seen on real pages (the Excel only lists some). Edit/extend freely.
EXTRA_ALIASES = {
    "DEST031": ["chau say vibol", "chaw srei vibol", "chao srei vibol", "chau srei vibol"],
    "DEST036": ["banteay ampil"],
    "DEST042": ["victory gate", "thvear chey"],
    "DEST044": ["west baray", "western baray"],
    "DEST045": ["spean praptos", "spean prabtos", "kampong kdei bridge"],
    "DEST047": ["peung tbal", "peung thbal", "poeung tbal"],
    "DEST048": ["peung komnou", "poeung komnou", "peung kom nuo", "peung kom nou"],
    "DEST052": ["kbal spean", "river of a thousand lingas"],
    "DEST056": ["trav kod", "troav kot", "trav kot"],
    "DEST057": ["pearaing", "peariang", "pea reaing", "pea raing", "boeng pearaing"],
    "DEST058": ["angkor wildlife aquarium", "angkor wildlife and aquarium"],
    "DEST060": ["angkor green gardens", "angkor green garden", "angkor garden park"],
    "DEST061": ["prey kbal teuk", "kbal teuk", "preykbalteuk"],
    "DEST063": ["anlong thom"],
    "DEST069": ["bakong my village", "bakong village"],
    "DEST073": ["war museum cambodia", "war museum siem reap", "war museum"],
    "DEST076": ["wat thmei", "wat thmey"],
    "DEST080": ["wat preah prom rath", "wat prom rath", "preah prom rath"],
    "DEST082": ["wat svay romeat", "wat svay romiet", "svay romiet", "svay romeat"],
    "DEST083": ["preah ang chek", "preah ang chorm", "preah ang chom"],
    "DEST086": ["artisans angkor"],
    "DEST089": ["angkor night market"],
    "DEST091": ["noon night market"],
    "DEST095": ["angkor eye"],
    "DEST096": ["angkor zipline", "flight of the gibbon"],
    "DEST098": ["royal independence gardens", "jardins royaux de l independance"],
    "DEST099": ["heritage walk"],
    "DEST100": ["royal residence"],
    "DEST006": ["phnom bakheng", "bakheng temple", "bakheng"],
    "DEST016": ["prasat kravan", "kravan"],
    "DEST019": ["tep pranam", "tep pranom", "wat tep pranam"],
    "DEST020": ["prasat suor prat", "suor prat"],
    "DEST028": ["preah ko", "preah koh"],
    "DEST037": ["wat athvea", "wat athvear", "athvea"],
    "DEST039": ["srah srang", "sras srang"],
    "DEST046": ["srah damrei"],
    "DEST054": ["banteay srei butterfly", "butterfly centre", "butterfly center"],
    "DEST055": ["accb", "angkor centre for conservation of biodiversity", "angkor center for conservation of biodiversity"],
    "DEST062": ["chang kran roi", "changkran roy", "changkran roi", "chang kran roy", "chongkran roy"],
    "DEST064": ["preah dak"],
    "DEST065": ["kampong phluk", "kompong phluk", "kampong pluk", "kompong pluk"],
    "DEST066": ["chong kneas", "chong khneas"],
    "DEST067": ["kampong khleang", "kompong khleang", "kampong kleang"],
    "DEST068": ["me chrey", "mechrey"],
    "DEST071": ["sihanouk angkor museum"],
    "DEST072": ["landmine museum", "cambodia landmine museum"],
    "DEST074": ["mgc asian traditional textiles museum", "mgc asian traditional textile museum"],
    "DEST075": ["apopo visitor center", "apopo visitor centre", "apopo"],
    "DEST077": ["tani ceramics museum", "angkor ceramic museum", "tani ceramic museum"],
    "DEST078": ["preah ang thom", "preah ong thom"],
    "DEST087": ["prolung khmer"],
    "DEST092": ["phsar leu", "psar leu", "pshar leu"],
    "DEST093": ["kandal village"],
    "DEST094": ["road 60", "street 60", "route 60", "60 road"],
}
TOO_GENERIC = {"the", "temple", "museum", "angkor", "siem reap", "rock", "war", "ancient", "community",
               "wildlife", "royal", "heritage", "night market", "old", "wat", "garden", "park"}

# ---------------------------------------------------------------- helpers
def norm(s):
    s = unicodedata.normalize("NFKD", str(s))
    s = "".join(ch for ch in s if not unicodedata.combining(ch))          # drop accents: Samré -> Samre
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]+", " ", s.lower())).strip()

def domain(url):
    d = urlparse(url).netloc.lower()
    return d[4:] if d.startswith("www.") else d

def is_blocked(url):
    d = domain(url)
    return any(d == b or d.endswith("." + b) for b in BLOCK_DOMAINS)

def name_variants(name, alt, dest_id=None):
    """All ways a page might refer to the destination (lower-case, normalised)."""
    raw = {str(name)}
    if isinstance(alt, str):
        raw |= {a for a in re.split(r"[;]", alt)}
    raw |= set(EXTRA_ALIASES.get(dest_id, []))
    out = set()
    for r in raw:
        parts = [r] + re.findall(r"\(([^)]*)\)", r) + [re.sub(r"\([^)]*\)", "", r)] + r.split(",")
        for p in parts:
            p = norm(p)
            if len(p) < 4:
                continue
            out.add(p)
            out.add(re.sub(r"\band\b", " ", p).replace("  ", " ").strip())   # "wildlife and aquarium" <-> "wildlife & aquarium"
            cur = p
            for _ in range(3):                                   # strip trailing generic words step by step
                nxt = norm(GENERIC_TAIL.sub("", cur))
                if nxt == cur or len(nxt) < 5:
                    break
                out.add(nxt); cur = nxt
    out = {v for v in out if len(v) >= 4 and v not in TOO_GENERIC}
    return sorted(out, key=len, reverse=True)

def count_mentions(text, variants):
    t = " " + norm(text) + " "
    return sum(len(re.findall(rf"(?<![a-z0-9]){re.escape(v)}(?![a-z0-9])", t)) for v in variants)

def slug_matches(url, variants):
    path = norm(unquote(urlparse(url).path).replace("-", " ").replace("_", " "))
    return any(v in path for v in variants)

# ---------------------------------------------------------------- input
def load_inputs(xlsx):
    master = pd.read_excel(xlsx, sheet_name="Destination Master")
    refs = pd.read_excel(xlsx, sheet_name="Source References")
    dests = {}
    for r in master.itertuples():
        dests[r.destination_id] = {
            "name": r.name_en, "category": r.category,
            "variants": name_variants(r.name_en, r.alternative_names, r.destination_id),
        }
    url_to_dests = defaultdict(set)
    for r in refs.itertuples():
        if isinstance(r.source_url, str) and r.source_url.startswith("http") and r.destination_id in dests:
            url_to_dests[r.source_url.strip()].add(r.destination_id)
    for col in ["primary_source_url", "secondary_source_url", "additional_source_url",
                "location_source_url", "visitor_info_source_url"]:
        for r in master.itertuples():
            u = getattr(r, col)
            if isinstance(u, str) and u.startswith("http"):
                url_to_dests[u.strip()].add(r.destination_id)
    return dests, url_to_dests

# ---------------------------------------------------------------- fetching
class Fetcher:
    def __init__(self, raw_dir, delay):
        self.raw = Path(raw_dir); self.raw.mkdir(parents=True, exist_ok=True)
        self.delay = delay
        self.last = {}
        self.robots = {}
        self.s = requests.Session()
        self.s.headers.update({"User-Agent": USER_AGENT, "Accept-Language": "en"})
        retry = Retry(total=3, backoff_factor=2, status_forcelist=[429, 500, 502, 503, 504])
        self.s.mount("https://", HTTPAdapter(max_retries=retry))
        self.s.mount("http://", HTTPAdapter(max_retries=retry))

    def allowed(self, url):
        p = urlparse(url); base = f"{p.scheme}://{p.netloc}"
        if base not in self.robots:
            rp = robotparser.RobotFileParser(); rp.set_url(base + "/robots.txt")
            try:
                resp = self.s.get(base + "/robots.txt", timeout=15)
                rp.parse(resp.text.splitlines() if resp.ok else [])
            except Exception:
                rp.parse([])
            self.robots[base] = rp
        return self.robots[base].can_fetch(USER_AGENT, url)

    def get(self, url):
        """returns (kind, content, error). kind in {'html','pdf',None}"""
        key = hashlib.sha1(url.encode()).hexdigest()
        for ext, kind in ((".html", "html"), (".pdf", "pdf")):
            f = self.raw / (key + ext)
            if f.exists():
                return kind, f.read_bytes(), None
        if not self.allowed(url):
            return None, None, "blocked by robots.txt"
        d = domain(url)
        wait = self.delay - (time.time() - self.last.get(d, 0))
        if wait > 0: time.sleep(wait)
        try:
            r = self.s.get(url, timeout=25)
            self.last[d] = time.time()
        except Exception as e:
            return None, None, f"request failed: {type(e).__name__}"
        if r.status_code != 200:
            return None, None, f"HTTP {r.status_code}"
        ctype = r.headers.get("Content-Type", "").lower()
        kind = "pdf" if ("pdf" in ctype or url.lower().endswith(".pdf")) else "html"
        (self.raw / (key + (".pdf" if kind == "pdf" else ".html"))).write_bytes(r.content)
        return kind, r.content, None

# ---------------------------------------------------------------- cleaning
def html_to_text(html, url):
    """Main-content extraction. trafilatura first, BeautifulSoup fallback."""
    html = html.decode("utf-8", "ignore") if isinstance(html, bytes) else html
    title, text = "", None
    try:
        meta = trafilatura.extract_metadata(html)
        title = (meta.title or "") if meta else ""
        text = trafilatura.extract(html, url=url, include_comments=False, include_tables=True,
                                   include_links=False, favor_precision=True)
    except Exception:
        pass
    if not text or len(text.split()) < 40:
        soup = BeautifulSoup(html, "lxml")
        if not title and soup.title:
            title = soup.title.get_text(strip=True)
        for t in soup(["script", "style", "nav", "header", "footer", "aside", "form", "noscript", "svg"]):
            t.decompose()
        node = soup.select_one("article, main, .entry-content, .post-content, #content") or soup.body or soup
        text = "\n".join(p.get_text(" ", strip=True) for p in node.find_all(["h1", "h2", "h3", "p", "li"]))
    return title.strip(), text or ""

def pdf_to_text(data):
    from pypdf import PdfReader
    rd = PdfReader(io.BytesIO(data))
    return "", "\n".join((p.extract_text() or "") for p in rd.pages[:40])

def clean_text(text):
    """Remove Khmer, navigation/boilerplate lines, duplicates. Return list of paragraphs."""
    seen, out = set(), []
    for line in text.splitlines():
        line = KHMER.sub(" ", line)
        line = re.sub(r"\s+", " ", line).strip(" -|•·\t")
        if not line or BOILER.search(line):
            continue
        if len(line.split()) < 5 and not KEEP_SHORT.search(line):
            continue
        letters = [c for c in line if c.isalpha()]
        if letters and sum(c.isascii() for c in letters) / len(letters) < 0.9:
            continue                                  # non-English remnants
        k = norm(line)
        if k in seen:
            continue
        seen.add(k); out.append(line)
    return out

def to_passages(paras, size=PASSAGE_WORDS):
    units = []
    for p in paras:                                   # split very long paragraphs on sentences
        if len(p.split()) > size * 1.5:
            units += [s for s in re.split(r"(?<=[.!?])\s+", p) if s]
        else:
            units.append(p)
    chunks, cur = [], []
    for u in units:
        if cur and sum(len(x.split()) for x in cur) + len(u.split()) > size:
            chunks.append(" ".join(cur)); cur = []
        cur.append(u)
    if cur: chunks.append(" ".join(cur))
    return chunks

# ---------------------------------------------------------------- per-destination decision
def domain_matches(url, variants):
    """True when the SITE itself is the destination's own website (e.g. angkorzipline.com for 'Angkor Zipline')."""
    host = re.sub(r"[^a-z0-9]", "", domain(url))
    return any(len(v.replace(" ", "")) >= 8 and v.replace(" ", "") in host for v in variants)


LONG_PAGE_WORDS = 1500       # pages longer than this must mention the destination often, or they are a multi-place guide
MIN_WORDS_PER_MENTION = 300
VERY_LONG_WORDS = 3000        # whole-organisation histories / multi-place guides: keep only the relevant paragraphs


MAX_DESTS_PER_PARAGRAPH = 3   # a paragraph naming 4+ different destinations is a LIST, not a description


def build_for_destination(url, title, paras, dest, n_assigned, multi=None):
    """Return (passages, mode, mentions, reject_reason)."""
    full = " ".join(paras)
    variants = dest["variants"]
    mentions = count_mentions(full + " " + title, variants)
    own_site = domain_matches(url, variants)
    n_words = len(full.split())
    about_it = own_site or slug_matches(url, variants)
    long_multi = n_words > LONG_PAGE_WORDS and mentions * MIN_WORDS_PER_MENTION < n_words and not about_it
    dedicated = (about_it or (n_assigned < SHARED_THRESHOLD and not long_multi)) and n_words <= VERY_LONG_WORDS
    if dedicated:
        in_title = own_site or count_mentions(title + " " + unquote(urlparse(url).path.replace("-", " ")), variants) > 0
        if mentions < MIN_MENTIONS_DEDICATED and not in_title:
            return [], "dedicated", mentions, f"page never names destination ({mentions} mentions)"
        keep_paras, mode, min_words = paras, "dedicated", MIN_DOC_WORDS
    else:   # listing / multi-place page: filter PARAGRAPHS first so other destinations' text never leaks in
        keep_paras = [p for i, p in enumerate(paras) if count_mentions(p, variants) > 0]
        mode, min_words = "shared", MIN_SHARED_WORDS
        if not keep_paras:
            return [], mode, mentions, "shared listing page; no paragraph mentions destination"
        if multi is not None:                         # drop list-style paragraphs (they would be copied to many destinations)
            lookup = dict(zip(paras, multi))
            keep_paras = [p for p in keep_paras if lookup.get(p, 0) <= MAX_DESTS_PER_PARAGRAPH]
            if not keep_paras:
                return [], mode, mentions, "only list-style paragraphs mention destination"
    keep = [p for p in to_passages(keep_paras) if len(p.split()) >= MIN_PASSAGE_WORDS]
    if sum(len(p.split()) for p in keep) < min_words:
        return [], mode, mentions, "too little relevant text after cleaning"
    return keep, mode, mentions, None


def safe_open(path, mode="w", **kw):
    """Open for writing; if Windows has the file locked (e.g. open in Excel), write a _NEW copy instead."""
    try:
        return open(path, mode, **kw)
    except PermissionError:
        alt = path.with_name(path.stem + "_NEW" + path.suffix)
        print(f"\n!! Cannot write {path.name} (is it open in Excel? close it next time). Writing {alt.name} instead.")
        return open(alt, mode, **kw)

# ---------------------------------------------------------------- main
def compile_patterns(all_variants):
    return {d: re.compile(r"(?<![a-z0-9])(" + "|".join(re.escape(v) for v in vs) + r")(?![a-z0-9])")
            for d, vs in all_variants.items() if vs}


def destinations_per_paragraph(paras, patterns):
    out = []
    for p in paras:
        t = " " + norm(p) + " "
        out.append(sum(1 for pat in patterns.values() if pat.search(t)))
    return out


TEMPLATE_MIN_URLS_SITE = 4    # same sentence on >= 4 different pages of ONE site  -> site template
TEMPLATE_MIN_URLS_ANY = 8     # same sentence on >= 8 different pages anywhere     -> syndicated / boilerplate


def split_sentences(par):
    return [x for x in re.split(r"(?<=[.!?])\s+", par) if x]


def strip_templates(parsed):
    """Frequency-based boilerplate removal. Sentences that repeat across many pages (newsletter boxes,
    'Did you find this helpful?', video-player instructions, copy-pasted travel tips) say nothing about one
    destination and would only add noise to TF-IDF / BM25. Counted per PAGE, not per destination."""
    site, anywhere = defaultdict(set), defaultdict(set)
    for url, (_, paras) in parsed.items():
        pub = domain(url)
        for par in paras:
            for sent in split_sentences(par):
                n = norm(sent)
                if len(n.split()) >= 4:
                    site[(pub, n)].add(url); anywhere[n].add(url)
    bad_site = {k for k, v in site.items() if len(v) >= TEMPLATE_MIN_URLS_SITE}
    bad_any = {k for k, v in anywhere.items() if len(v) >= TEMPLATE_MIN_URLS_ANY}
    removed = 0
    for url, (title, paras) in list(parsed.items()):
        pub, new = domain(url), []
        for par in paras:
            keep = []
            for sent in split_sentences(par):
                n = norm(sent)
                if (pub, n) in bad_site or n in bad_any:
                    removed += 1
                else:
                    keep.append(sent)
            text = " ".join(keep).strip()
            if text and (len(text.split()) >= 5 or KEEP_SHORT.search(text)):
                new.append(text)
        parsed[url] = (title, new)
    return removed


def run(xlsx, out, delay, only, limit, fetcher=None, trusted_only=False, extra_urls=None):
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    dests, url_to_dests = load_inputs(xlsx)
    if extra_urls:                                   # CSV with columns: destination_id,url
        for f in [x.strip() for x in extra_urls.split(",") if x.strip()]:
            for r in pd.read_csv(f).itertuples():
                if r.destination_id in dests and isinstance(r.url, str) and r.url.startswith("http"):
                    url_to_dests[r.url.strip()].add(r.destination_id)
    share_count = {u: len(d) for u, d in url_to_dests.items()}   # from the FULL sheet, before --only
    patterns = compile_patterns({k: v["variants"] for k, v in dests.items()})   # ALL destinations, before --only
    if only:
        dests = {k: v for k, v in dests.items() if k in only}
        url_to_dests = {u: d & set(dests) for u, d in url_to_dests.items() if d & set(dests)}
    urls = sorted(url_to_dests)[: limit or None]
    fetcher = fetcher or Fetcher(out / "raw", delay)
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")

    docs, psgs, report = [], [], []
    seen_hash = {}                      # content hash -> the kept document (one copy per identical text)
    counter, linked = defaultdict(int), defaultdict(int)

    # ---- Phase A: fetch, extract and clean every unique URL once
    parsed = {}
    for i, url in enumerate(urls, 1):
        assigned = sorted(url_to_dests[url])
        print(f"[{i}/{len(urls)}] {url}  ({len(assigned)} dest)")
        def reject(reason):
            for d in assigned:
                report.append([d, dests[d]["name"], url, "rejected", reason, 0, 0, ""])
        if is_blocked(url):
            reject("blocked domain (off-topic / no prose / Wikipedia)"); continue
        if trusted_only and not is_trusted(url):
            reject("not a trusted source (--trusted-only)"); continue
        kind, content, err = fetcher.get(url)
        if err:
            reject(err); continue
        try:
            title, text = pdf_to_text(content) if kind == "pdf" else html_to_text(content, url)
        except Exception as e:
            reject(f"parse error: {type(e).__name__}"); continue
        title = re.sub(r"\s+", " ", KHMER.sub(" ", title)).strip(" -|")
        paras = clean_text(text)
        if sum(len(p.split()) for p in paras) < MIN_DOC_WORDS:
            reject("page empty after cleaning (JS-rendered or boilerplate only)"); continue

        parsed[url] = (title, paras)

    # ---- Phase B: remove site templates and re-check that enough text is left
    removed = strip_templates(parsed)
    print(f"\nRemoved {removed} repeated template sentences (newsletter boxes, 'was this helpful?', player text ...)")
    for url in list(parsed):
        if sum(len(p.split()) for p in parsed[url][1]) < MIN_DOC_WORDS:
            for d in sorted(url_to_dests[url]):
                report.append([d, dests[d]["name"], url, "rejected", "page empty after template removal", 0, 0, ""])
            del parsed[url]

    # ---- Phase C: one document per (destination, page)
    for url, (title, paras) in parsed.items():
        assigned = sorted(url_to_dests[url])
        multi = None
        for d in assigned:
            if multi is None:
                multi = destinations_per_paragraph(paras, patterns)
            kept, mode, mentions, why = build_for_destination(url, title, paras, dests[d], share_count[url], multi)
            if why:
                report.append([d, dests[d]["name"], url, "rejected", why, 0, mentions, mode]); continue
            body = "\n\n".join(kept)
            h = hashlib.sha1(norm(body).encode()).hexdigest()
            if h in seen_hash:                       # identical text already stored
                first = seen_hash[h]
                if first["destination_id"] != d and d not in first["also_destinations"]:
                    first["also_destinations"].append(d)       # keep ONE copy, but link it to this destination too
                    first["also_destination_names"].append(dests[d]["name"])
                    linked[d] += 1
                    report.append([d, dests[d]["name"], url, "linked", f"identical to {first['doc_id']} (one copy kept)", 0, mentions, mode])
                else:
                    report.append([d, dests[d]["name"], url, "rejected", "duplicate content", 0, mentions, mode])
                continue
            counter[d] += 1
            doc_id = f"{d}-D{counter[d]}"
            wc = len(body.split())
            docs.append({"doc_id": doc_id, "destination_id": d, "destination_name": dests[d]["name"], "also_destinations": [], "also_destination_names": [],
                         "title": title if len(title) > 3 else dests[d]["name"], "publisher": domain(url),
                         "trusted": is_trusted(url), "source_url": url,
                         "language": "en", "match_mode": mode, "mentions": mentions,
                         "word_count": wc, "fetched_at": now, "text": body})
            seen_hash[h] = docs[-1]
            for k, p in enumerate(kept, 1):
                psgs.append({"passage_id": f"{doc_id}-P{k}", "doc_id": doc_id, "destination_id": d,
                             "source_url": url, "text": p})
            report.append([d, dests[d]["name"], url, "accepted", "", wc, mentions, mode])

    with safe_open(out / "documents.jsonl", "w", encoding="utf-8") as f:
        for r in docs: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    with safe_open(out / "passages.jsonl", "w", encoding="utf-8") as f:
        for r in psgs: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    with safe_open(out / "crawl_report.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["destination_id", "destination_name", "url", "status", "reason", "words", "mentions", "mode"])
        w.writerows(report)
    with safe_open(out / "coverage.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["destination_id", "destination_name", "accepted_docs", "linked_docs", "needs_more_sources"])
        for d, v in dests.items():
            w.writerow([d, v["name"], counter[d], linked[d], counter[d] + linked[d] < 3])
    short = sum(1 for d in dests if counter[d] + linked[d] < 3)
    print(f"\nDone: {len(docs)} documents, {len(psgs)} passages. "
          f"{short}/{len(dests)} destinations still have < 3 documents (see coverage.csv).")
    return docs, psgs, report

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", default="destination_sources.xlsx")
    ap.add_argument("--out", default="data")
    ap.add_argument("--delay", type=float, default=2.0, help="seconds between requests to the same site")
    ap.add_argument("--only", default="", help="comma list of destination IDs, e.g. DEST001,DEST002")
    ap.add_argument("--trusted-only", action="store_true", help="only keep government/UNESCO/heritage sources")
    ap.add_argument("--extra-urls", default="", help="CSV(s) (destination_id,url) of additional pages; separate several with commas")
    ap.add_argument("--limit", type=int, default=0, help="max URLs (for testing)")
    a = ap.parse_args()
    run(a.xlsx, a.out, a.delay, set(filter(None, a.only.split(","))), a.limit,
        trusted_only=a.trusted_only, extra_urls=a.extra_urls or None)