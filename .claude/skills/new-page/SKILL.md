---
name: new-page
description: Create any new page on the website (news post, announcement, event report, info page) with all required wiring — GA, shared nav, footer credit, sitemap, meta tags, inbound link. Use this whenever the user asks to add a page, create an announcement, publish a news update, or "put something new on the site", even for a quick one-off page — pages created without this checklist have shipped missing analytics and sitemap entries.
---

# Add a new page

Every page is standalone HTML, so the "template" is an existing page plus this checklist. For partners use `new-sponsor-page`; for merchandise use `add-product`.

## 1. Start from the right base

- News or article: `training-update.html`
- Page fed by data: `events.html`
- Short message page: `success.html`

## 2. Change these, keep the rest

- `<title>`, `<meta name="description">` (about 150 characters), canonical, `og:url`, `og:title`, `og:description`
- `data-page` on `<body>` (which menu item to highlight, or remove it)
- Everything inside `<main>`, with exactly one `<h1>`

Leave the CSP, favicon, CSS and script lines alone. The menu, footer and analytics come from `js/`. **No inline `<style>`, `style=""`, `<script>` or `onclick`:** the page's security policy blocks them. New styling goes in `css/site.css` using tokens.

External links use `target="_blank" rel="noopener"`. For the newsletter, see `_internal/NEWSLETTER_POPUP_README.md`.

## 3. Wire it into the site

1. **`sitemap.xml`** entry — news/updates `priority 0.6`, info pages `0.5`, `changefreq monthly`
2. **Link it from at least one page** — a page nothing links to doesn't exist. News posts typically get linked from the home page news section.
3. If the page should NOT be indexed (checkout artifacts, private previews): `<meta name="robots" content="noindex">` and leave it out of the sitemap instead.

## 4. Verify

- `python3 scripts/site-check.py` — new page must pass all checks
- `verify-site` skill: page renders, nav + footer correct, mobile width (≤768px hamburger) works, console clean
- Update `_internal/CLAUDE_CODE_GUIDE.md` site-structure listing if the page is a lasting addition.
