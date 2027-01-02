# Developer guide: dessoyracing.com

Last reviewed: 24 December 2026 (2027 redesign). `CLAUDE.md` has the rules and folder map, `DESIGN.md` the look. This file explains how the parts work.

## How a page is put together

```
<head>  CSP, title, description, og tags, css/tokens.css, css/site.css, deferred js/
<body data-page="events">       highlights a menu item: about, news, events, sponsors, merchandise, fanclub
  <header class="site-header">  filled by js/site.js
  <main id="main">              the only part that differs between pages
  <footer class="site-footer">  filled by js/site.js
```

Scripts use `defer`, so they run in the order listed after the page is read. `feed.js` must come before `home.js` or `events.js`.

## Content that comes from Publisher

| File | Shown by | Notes |
|---|---|---|
| `data/events.json` | `events.js`, and the "Next" line in `home.js` | Format documented in Publisher's `public_events_sync_service.py`. The site sorts it: coming up soonest first, then completed newest first. An end date before the start date is ignored |
| `data/manifest.json` + `data/<feed>/*.json` | `home.js` | Newest 3 posts across all feeds. The same post on Instagram and Facebook is shown once, with Facebook's smaller photo |
| `data/campaigns.json` | `home.js` | Newsletter archive |
| `debriefs/*.pdf` | linked from `events.json` | Only `debriefs/<name>.pdf` paths are accepted |

The 2026 results table on the home page is typed into `index.html` from the debrief PDFs. Update it by hand.

## Content-Security-Policy

GitHub Pages cannot send security headers, so each page has a `<meta http-equiv="Content-Security-Policy">`. It allows this site's own files plus Google Analytics. Pages with the newsletter (nearly all) also allow Mailchimp's form, and `partnership-menu.html` allows Web3Forms. When something new "does nothing", check the browser console for a CSP message first.

## Outside services

| Service | Where | Note |
|---|---|---|
| Google Analytics `G-Z0P3DBDMDZ` | `js/analytics.js` | One place for every page. Loads only after the visitor says yes. `privacy.html` must stay true if you add a service |
| Mailchimp | `js/newsletter.js` | Form posts to a hidden iframe |
| Stripe | links in `merchandise.html`, `fanclub.html` | See `STRIPE_SETUP.md` |
| Web3Forms | `partnership-menu.html`, `js/partnership.js` | The access key is public by design |

## Common jobs

- **Menu, footer, social links, contact email:** `js/site.js`
- **New colour for a product:** add a radio button in `merchandise.html` with `data-image` and `data-buy`
- **New season:** the calendar updates itself from Publisher. In `index.html` change the hero, the season figures, the results table, the career list, and the facts under About
- **Media page photo:** full-size JPEG in `downloads/photos/`, preview through `tools/optimise_images.py`, then copy an `<li>` in `media.html`. Use `class="keep-top"` for a portrait photo. Get the photographer's permission first
- **Media page video:** save a still to `images-src/video-NAME.jpg`, run the image tool, copy an `<li>`. Link to YouTube, do not embed the player (cookies, and the CSP blocks it)
- **News story or press release:** copy `news-smt-title-sponsor.html`, then add it to the two lead stories under News in `index.html`, to "Press releases" in `media.html` and to `sitemap.xml`. Link to other people's articles, do not copy their text or photos
- **Links to partners** end with `?utm_source=dessoyracing&utm_medium=website&utm_campaign=sponsor_link&utm_content=<name>`, so partners can see our visitors in their analytics
- **Partner added:** `new-sponsor-page` skill

## Pages not in the menu

`sponsors-login.html` (in the footer, `noindex`, see `SPONSOR_AREA.md`), `partnership-menu.html` (shared by link, `noindex`), `success.html` and `cancel.html` (Stripe returns here), the three articles, and `card/`. Old addresses that redirect are listed in `CLAUDE.md`.

## Preview

```
python3 -m http.server 8899 --bind 127.0.0.1
```

Open http://127.0.0.1:8899/. Opening the files directly will not load the feeds.

## Other docs here

`known-gaps.md` outstanding work. `AUDIT-2027.md` the latest audit. `AUDIT.md` the July 2026 audit (history). `FEED_SECURITY_CHANGES.md` why feed data is treated as hostile. `STRIPE_SETUP.md`, `SITEMAP_MAINTENANCE.md`, `NEWSLETTER_POPUP_README.md`, `MAILCHIMP_TROUBLESHOOTING.md`, `SOCIAL_FEED_APP_PROMPT.md`.
