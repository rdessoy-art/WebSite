#!/usr/bin/env python3
"""Consistency and security checks for dessoyracing.com.

Run from the repo root:  python3 scripts/site-check.py

Every rule maps to a defect that actually shipped (see _internal/AUDIT.md):
GA missing from a page, pages absent from sitemap.xml, footer credit
missed, 8 MB product images, target=_blank without rel=noopener.

Exit code 0 = clean, 1 = failures found. Pre-existing failures are being
worked through via _internal/AUDIT.md — the bar for new changes is "don't add more".
"""

import glob
import os
import re
import sys

# Pages that are deliberately minimal and exempt from full-page rules.
EXEMPT_FULL_PAGE = {
    "nft.html",                   # redirect to fanclub.html (NFTs retired for 2027)
    "sponsor-grayers-graphics.html",  # redirect to the partner list (no longer a partner)
    "sponsor-arc-on.html",        # redirect to the partner list (no longer a partner)
    "portimao-test-report.html",  # redirect to the PDF
}

# Content pages that intentionally stay out of sitemap.xml.
EXEMPT_SITEMAP = EXEMPT_FULL_PAGE | {
    "success.html",            # checkout artifact — should be noindex
    "cancel.html",             # checkout artifact — should be noindex
    "sponsors-login.html",     # private area, noindex
    "partnership-menu.html",   # shared by link only, noindex
}

IMAGE_BUDGET_BYTES = 500 * 1024
IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".jfif")

failures = []
warnings = []


def top_level_pages():
    return sorted(f for f in glob.glob("*.html") if f not in EXEMPT_FULL_PAGE)


def check_pages():
    sitemap = open("sitemap.xml", encoding="utf-8").read()
    for page in top_level_pages():
        html = open(page, encoding="utf-8").read()

        # Shared pieces: analytics, header and footer come from js/.
        for needed in ('src="js/analytics.js"', 'src="js/site.js"', 'href="css/tokens.css"',
                       'href="css/site.css"', '<header class="site-header"></header>',
                       '<footer class="site-footer"></footer>'):
            if needed not in html:
                failures.append(f"{page}: missing {needed}")

        # The security policy blocks inline code, so inline code is also a bug.
        if 'http-equiv="Content-Security-Policy"' not in html:
            failures.append(f"{page}: no Content-Security-Policy meta tag")
        if re.search(r"<script(?![^>]*\ssrc=)", html):
            failures.append(f"{page}: inline <script> (move it to js/)")
        if re.search(r"<style[\s>]|\sstyle=", html):
            failures.append(f"{page}: inline CSS (move it to css/site.css)")
        if re.search(r"<[^>]+\son[a-z]+=", html):
            failures.append(f"{page}: inline event handler such as onclick (use addEventListener)")

        h1s = len(re.findall(r"<h1[\s>]", html))
        if h1s == 0:
            warnings.append(f"{page}: no <h1> (should have exactly one)")
        elif h1s > 1:
            warnings.append(f"{page}: {h1s} <h1> elements (should have exactly one)")

        if '<meta name="description"' not in html:
            warnings.append(f"{page}: no meta description")

        # index.html appears in the sitemap as the bare domain URL.
        in_sitemap = (
            re.search(r"<loc>https?://[^<]+/</loc>", sitemap) if page == "index.html"
            else f"/{page}</loc>" in sitemap
        )
        if page not in EXEMPT_SITEMAP and not in_sitemap:
            failures.append(f"{page}: not listed in sitemap.xml")

        blanks = re.findall(r'<a [^>]*target="_blank"[^>]*>', html)
        missing = sum(1 for a in blanks if "noopener" not in a)
        if missing:
            warnings.append(f'{page}: {missing} target="_blank" link(s) without rel="noopener"')


def check_links():
    """Every local href, src and srcset must point at a file with the exact same
    name. The live server is case-sensitive; a Mac is not."""
    files = {os.path.relpath(os.path.join(d, f)) for d, _, names in os.walk(".") for f in names if ".git/" not in d}
    for page in sorted(glob.glob("*.html")):
        html = open(page, encoding="utf-8").read()
        refs = re.findall(r'\s(?:href|src)="([^"]+)"', html)
        for srcset in re.findall(r'srcset="([^"]+)"', html):
            refs += [part.split()[0] for part in srcset.split(",")]
        for name in re.findall(r'data-image="([^"]+)"', html):
            refs += [f"images/optimised/{name}-{w}.{t}" for w in (480, 800) for t in ("avif", "webp")]
        for ref in refs:
            path = ref.split("#")[0].split("?")[0].lstrip("/")
            if path and not re.match(r"[a-z]+:", path) and path not in files:
                failures.append(f"{page}: links to {ref}, which does not exist")


def check_sitemap_targets():
    sitemap = open("sitemap.xml", encoding="utf-8").read()
    for loc in re.findall(r"<loc>https?://[^/]+/([^<]*)</loc>", sitemap):
        path = loc or "index.html"
        if not os.path.exists(path):
            failures.append(f"sitemap.xml: lists {path} which does not exist")


def check_images():
    for root in ("images", "card", "data"):
        for path in glob.glob(f"{root}/**/*", recursive=True):
            if path.lower().endswith(IMAGE_EXTS) and os.path.isfile(path):
                size = os.path.getsize(path)
                if size > IMAGE_BUDGET_BYTES:
                    warnings.append(f"{path}: {size / 1048576:.1f} MB (budget {IMAGE_BUDGET_BYTES // 1024} KB — see optimize-image skill)")


def main():
    if not os.path.exists("sitemap.xml"):
        print("Run this from the repo root (sitemap.xml not found).")
        return 2

    check_pages()
    check_links()
    check_sitemap_targets()
    check_images()

    if failures:
        print(f"FAILURES ({len(failures)}):")
        for f in failures:
            print(f"  ✗ {f}")
    if warnings:
        print(f"\nWARNINGS ({len(warnings)}) — pre-existing ones tracked in _internal/AUDIT.md:")
        for w in warnings:
            print(f"  - {w}")
    if not failures and not warnings:
        print("All checks passed.")
    elif not failures:
        print("\nNo failures. Don't introduce new warnings.")

    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
