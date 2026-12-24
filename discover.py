#!/usr/bin/env python3
"""
Find CANDIDATE source pages for destinations that still have < 3 good documents.

  pip install ddgs pandas openpyxl
  python discover.py --xlsx destination_sources.xlsx --coverage data/coverage.csv

Writes candidate_urls.csv (destination_id, url, title, domain, trusted).
OPEN IT IN EXCEL, DELETE rows that are not really about that destination, save, then:

  python crawler.py --xlsx destination_sources.xlsx --extra-urls extra_urls.csv,candidate_urls.csv

The crawler's relevance filter then rejects whatever is still off-topic, so a few bad
candidates are harmless - but a human check keeps the corpus trustworthy.
"""
import argparse, re, time
from urllib.parse import urlparse
import pandas as pd
from crawler import load_inputs, domain, is_blocked, is_trusted

try:
    from ddgs import DDGS
except ImportError:                                   # older package name
    from duckduckgo_search import DDGS

SKIP = ("facebook.", "instagram.", "youtube.", "youtu.be", "pinterest.", "tiktok.", "twitter.", "x.com",
        "reddit.", "tripadvisor.", "booking.com", "agoda.", "expedia.", "klook.", "viator.", "getyourguide.",
        "airbnb.", "trip.com", "wikiwand.", "wikidata.", "wikimedia.", "explained.today", "alamy.", "shutterstock.",
        "gettyimages.", "amazon.", "ebay.", "linkedin.")

BACKENDS = ["auto", "bing", "brave", "duckduckgo", "yahoo", "mojeek"]

def search(ddgs, q, n, backends=BACKENDS):
    """Try each search engine in turn until one returns results."""
    for b in backends:
        try:
            hits = list(ddgs.text(q, max_results=n, backend=b))
        except TypeError:                              # very old package without 'backend'
            try:
                hits = list(ddgs.text(q, max_results=n))
            except Exception:
                hits = []
        except Exception:
            hits = []
        if hits:
            return hits
    return []

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", default="destination_sources.xlsx")
    ap.add_argument("--coverage", default="data/coverage.csv")
    ap.add_argument("--min-docs", type=int, default=3, help="search destinations with fewer accepted docs than this")
    ap.add_argument("--per-dest", type=int, default=8, help="max candidates kept per destination")
    ap.add_argument("--delay", type=float, default=4.0)
    ap.add_argument("--out", default="candidate_urls.csv")
    ap.add_argument("--only", default="")
    ap.add_argument("--check", action="store_true", help="test every search engine and exit")
    ap.add_argument("--backends", default="", help="comma list of engines to use, e.g. brave,mojeek")
    ap.add_argument("--zero-only", action="store_true", help="only destinations with 0 accepted documents")
    a = ap.parse_args()

    if a.check:
        engines = ["auto", "bing", "brave", "duckduckgo", "yahoo", "mojeek", "google", "yandex"]
        working = []
        for b in engines:
            try:
                hits = list(DDGS().text("Bayon temple Siem Reap", max_results=3, backend=b))
                ok = bool(hits)
                print(f"  {b:11s} {'OK  (%d results)' % len(hits) if ok else 'returned nothing'}")
                if ok: working.append(b)
            except Exception as e:
                print(f"  {b:11s} FAILED: {type(e).__name__}: {str(e)[:80]}")
            time.sleep(2)
        if working:
            print(f"\nWorking engines: {', '.join(working)}\nRun:  python discover.py --zero-only --backends {','.join(working)}")
        else:
            print("\nNo engine works from this connection. Try a phone hotspot / different network, "
                  "or fill extra_urls.csv by hand.")
        return

    backends = [b.strip() for b in a.backends.split(",") if b.strip()] or BACKENDS
    dests, url_to_dests = load_inputs(a.xlsx)
    known = {(d, u) for u, ds in url_to_dests.items() for d in ds}
    cov = pd.read_csv(a.coverage)
    cov["total"] = cov.accepted_docs + (cov["linked_docs"] if "linked_docs" in cov else 0)
    todo = cov[cov.total == 0] if a.zero_only else cov[cov.total < a.min_docs]
    if a.only:
        todo = todo[todo.destination_id.isin(a.only.split(","))]
    master = pd.read_excel(a.xlsx, sheet_name="Destination Master").set_index("destination_id")

    rows, ddgs, empty_streak = [], DDGS(), 0
    for i, r in enumerate(todo.itertuples(), 1):
        name = r.destination_name
        alt = master.loc[r.destination_id, "alternative_names"]
        alias = str(alt).split(";")[0].strip() if isinstance(alt, str) else ""
        queries = [f"{name} Siem Reap Cambodia", f"{name} history visitor information"]
        if alias and alias.lower() != name.lower():
            queries.append(f"{alias} Siem Reap Cambodia")
        print(f"[{i}/{len(todo)}] {r.destination_id} {name}")
        found = {}
        for q in queries:
            for h in search(ddgs, q, 10, backends):
                url = (h.get("href") or h.get("url") or "").split("#")[0]
                if not url.startswith("http") or is_blocked(url) or any(k in domain(url) for k in SKIP):
                    continue
                if (r.destination_id, url) in known or url in found:
                    continue
                found[url] = h.get("title", "")
            time.sleep(a.delay)
        empty_streak = empty_streak + 1 if not found else 0
        if empty_streak >= 3:
            print("\n!! 3 destinations in a row returned NOTHING. The search engines are probably blocking or "
                  "rate-limiting this connection (or you are offline / on a VPN). Stopping so we do not make it worse.\n"
                  "   Wait 30-60 minutes, or try another network (e.g. phone hotspot), then run again with --zero-only.")
            break
        ranked = sorted(found.items(), key=lambda kv: (not is_trusted(kv[0]), len(kv[0])))
        for url, title in ranked[: a.per_dest]:
            rows.append([r.destination_id, url, re.sub(r"\s+", " ", title)[:120], domain(url), is_trusted(url)])

    pd.DataFrame(rows, columns=["destination_id", "url", "title", "domain", "trusted"]).to_csv(a.out, index=False, encoding="utf-8-sig")
    print(f"\nWrote {len(rows)} candidates for {todo.shape[0]} destinations -> {a.out}\nNow open it in Excel and delete bad rows.")

if __name__ == "__main__":
    main()
