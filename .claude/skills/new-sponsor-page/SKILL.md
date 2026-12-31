---
name: new-sponsor-page
description: Add a new sponsor/partner to the website — creates the sponsor-<name>.html page AND the side-updates that get forgotten (home page logo grid, sitemap). Use this whenever the user mentions adding a sponsor, partner, or brand to the site, giving a company a page, or says something like "we have a new sponsor called X" — even if they only ask for one part (e.g. "add the logo"), because a sponsor is only fully added when every surface is updated.
---

# Add a new partner

A partner exists in **three places**. Do all three in one change: the page, the logo grid on the home page, and the sitemap.

## 1. Gather

Ask if missing: name, what they provide (two or three words, e.g. "Gloves"), logo file, website, a paragraph about them, and anything they want said. Only use quotes Harrison has actually given.

## 2. Logo

Original into `images-src/`, add its name to `LOGO_STEMS` in `tools/optimise_images.py`, run the tool. It must read on white.

## 3. The page

Copy `sponsor-rockcameras.html` to `sponsor-<name>.html`. Change the title, description, canonical, `og:` tags, logo, `<h1>`, role line, website link and copy. Leave the head scripts and CSP alone.

## 4. Home page and sitemap

- `index.html`: add an `<li>` to the `partners` list, copying a neighbour (logo, name, role)
- `sitemap.xml`: priority 0.5, changefreq monthly

## 5. Verify and finish

- Run `python3 scripts/site-check.py` — the new page must pass every check.
- Run the `verify-site` skill: confirm the home page logo and the new page render, links work, mobile width looks right.
