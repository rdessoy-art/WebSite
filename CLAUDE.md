# dessoyracing.com: Claude Code guide

Static site for Harrison Dessoy (HD55), World Sportbike rider. **No build step, framework or package manager.** Every page is a hand-editable `.html` file on GitHub Pages. **Merging to `main` puts it live.**

Read `DESIGN.md` before touching HTML or CSS. `_internal/CLAUDE_CODE_GUIDE.md` has the detail.

## Where things are

| Path | What | Published |
|---|---|---|
| `*.html` | The pages. They stay in the root so their web addresses never change | yes |
| `css/tokens.css` | Every colour, size and radius | yes |
| `css/site.css` | All styling, shared by every page | yes |
| `js/` | `site.js` header, menu, footer. `analytics.js` cookie question, then GA only if they agree. `newsletter.js` sign-up. `feed.js` safe helpers for `data/`. `home.js`, `events.js`, `shop.js`, `partnership.js`, `sponsors.js` one page each | yes |
| `images/optimised/` | Generated AVIF and WebP. Never edit by hand | yes |
| `images-src/` | Full-size originals | no |
| `secure/`, `downloads/` | Encrypted sponsor area, and logo files for sponsors. See `_internal/SPONSOR_AREA.md` | yes |
| `private/` | Readable sponsor area. **Never commit it** (ignored by git) | no |
| `data/`, `debriefs/` | **Written by the Publisher app.** Do not edit, move or rename | yes |
| `tools/`, `scripts/`, `_internal/`, `.claude/` | Checks, image tool, docs, skills | no |

## Rules

- **Header, menu and footer live in `js/site.js`.** Pages carry only `<header class="site-header"></header>` and `<footer class="site-footer"></footer>`.
- **No inline code in pages:** no `<style>`, `style=""`, `<script>` blocks or `onclick`. Each page's Content-Security-Policy blocks them, so they silently do nothing.
- **A new outside service** (script, form, embed) must be added to the CSP of each page that uses it. Ask first.
- **Everything in `data/*.json` is untrusted.** Build elements with `el()` and check links and paths with `safeUrl()`, `safeImagePath()` or `safeReportPath()` (all in `js/feed.js`). Never use `innerHTML` with feed data.
- **Publisher commits straight to `main`.** Changing the shape or location of `data/` or `debriefs/` breaks it.
- **Do not delete files that look unused:** `2023/`, `2024/`, UUID folders, `img_*/`, `about-me/`, `alan-roberts/`, `nft.html`, `sponsor-grayers-graphics.html`, `sponsor-arc-on.html` and `portimao-test-report.html` are redirects for old links. `images/hd55-newsletter-logo.png` and `images/hd55-welcome-photo.jpeg` are loaded by newsletter emails already sent.
- **Payments are plain `buy.stripe.com` links.** No cart, no keys, no card data in this repo.
- **No NFTs.** Retired for 2027.
- **State facts, not slogans.** Results come from the debriefs or Harrison's posts. Never invent a result, quote or sponsor claim.

## Every new page

Copy the nearest existing page (`training-update.html` for an article, `sponsor-rockcameras.html` for a partner). Then set the title, description, canonical and `og:` tags, one `<h1>`, a `sitemap.xml` entry and a link from another page. The `new-page` and `new-sponsor-page` skills walk through it.

## Before committing

```
python3 scripts/site-check.py     # links, CSP, inline code, sitemap, headings
python3 tools/check_site.py       # image sizes, img attributes, stray colours
```

Then look at the page at 390, 820 and 1440 px (`verify-site` skill). Update the doc that describes anything you changed.

Outstanding work goes in `_internal/known-gaps.md` only, with its ID cited in the commit.
