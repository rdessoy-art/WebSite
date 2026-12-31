# Known Gaps, Enhancements and Defects

The single register of **what is outstanding** on dessoyracing.com. If something is known to be
wrong, known to be missing, or deliberately deferred, it is recorded here and nowhere else.

## Scope, and why this is separate

`CLAUDE.md`, `DESIGN.md` and `CLAUDE_CODE_GUIDE.md` describe **how the site works today and why**,
including decisions already taken. They deliberately do **not** carry outstanding work, because a
reference document that mixes "this is how it behaves" with "this is broken" leaves a reader
unable to tell which is which.

| Content | Home |
|---|---|
| How it works, and why (including rejected alternatives) | `CLAUDE.md`, `DESIGN.md`, `CLAUDE_CODE_GUIDE.md` |
| What is known-wrong, known-missing, or deferred | **this file** |
| What changed, and when | git history and the PR that made the change |

A **closed decision stays in the reference doc**, next to the code it governs, for example the
removal of the newsletter pop-up (`NEWSLETTER_POPUP_README.md`). It is not outstanding work.

`AUDIT.md` (July 2026) is history. `AUDIT-2027.md` explains the `S-` items below.

## How to use this file

- **Cite the ID** in commits and PRs (`Closes D-1`), so the trail from problem to fix survives.
- **Close items in the same change that fixes them**: move the entry to *Resolved* with the date
  and PR number. A register nobody prunes becomes a register nobody trusts.
- **Verify before believing.** Entries can go stale. Check the claim against the source before
  acting on it.
- `python3 tools/check_site.py` lists the oversized images, missing `<img>` attributes and
  hard-coded colours it already knows about (`tools/check_site_baseline.json`). When you fix one,
  rerun it with `--update-baseline` so the baseline shrinks.

Last reviewed against the source: **24 December 2026**.

---

# Security and privacy

Full explanation in `AUDIT-2027.md`.

- **S-1** Enforce HTTPS is off in GitHub Pages settings.
- **S-2** No website privacy notice, and analytics cookies are set without consent.
- **S-3** Publisher's GitHub token has access to every repo.
- **S-4** Secret scanning and push protection are off.
- **S-5** Confirm two-factor sign-in on GitHub, registrar, Stripe and Mailchimp.
- **S-6** Web3Forms key is not restricted to this domain.

- **S-7** The debrief PDFs are marked "Confidential sponsor debrief" but are public: linked from the calendar and the home page
  results table. Decide whether they are public (change the footer text in Publisher) or for sponsors only.

# Defects

### D-4 · Mistakes in the 2027 calendar (fix in Publisher, not here)

`data/events.json` has Round 1 (Algarve) ending on 21 **February** 2027, before it starts on 19 March. The page
shows the start date only until it is corrected. Also misspelt: "Offical Test", "Autodromo Interncional do
Algarve", "TT Ciircuit Assen". The 2026 season links Cremona and Magny-Cours to the Estoril ticket page.

### D-5 · Publisher saved videos as .jpg

Four files in `data/Instagram/` are MP4 video with a `.jpg` name. None is in the current feed.
*Fixed in Publisher* on branch `feature/feed-images-avif` (24 December 2026), which uses the video's
thumbnail instead. Close this once that is running and the four files are removed.

# Gaps

### G-9 · Photo permissions for the Media page

`media.html` offers nine photos as downloads for press and sponsors. Rob is getting the photographers' permission
(agreed 24 December 2026). **Have it before merging.** Only Magny-Cours has a known credit (Joe Hines); add the others under each
photo as `<p class="quiet">Photo: NAME</p>`. To withdraw one, remove its `<li>` and its file in `downloads/photos/`.

### G-1 · Old feed images are never removed

`data/` holds about 44 MB of images and only 9 of the 77 files are in use.
*Size fixed in Publisher* on branch `feature/feed-images-avif`: photos are resized to 1080 px and saved as AVIF.
The posts on show convert the next time Publisher syncs after it is updated.
*Still open:* nothing deletes files that have left the feed. Ask before removing them.

### G-2 · Publisher-side sanitisation is still pending

The site treats the feeds as hostile, which closes the hole. See `FEED_SECURITY_CHANGES.md` section 4.

### G-4 · Unused files waiting for a decision

Not referenced by any page. **Nothing was deleted; ask first.**
- Photos in `images/`: `IMG_9233`, `IMG_9259`, `IMG_9418`, `hall-bends`, `donington-mcleans`, `Drawing` (about 10.5 MB)
- Replaced by `images/optimised/`: old logos, social icons, merchandise and `hero-bg-*` files in `images/`
- `images-src/arcon-photo.jpg` and its copies in `images/optimised/` (Harrison and another rider; ARC-ON is no longer a partner)
- `ARC-ON VECTOR.pdf`, `EGR.pdf`, `230308_Article for Harrison.docx` in `images/`
- `Sponsorship Menu.pdf`, `Updated sponsor menu.pdf` in the root. Both are public, and the older one has different
  prices from the current menu (£30,000 title sponsor, now £100,000)
- JPEG copies in `images/optimised/`

**Keep** `images/hd55-newsletter-logo.png` and `images/hd55-welcome-photo.jpeg`: newsletter emails load them from here.
(This register previously listed the second one as removable.)

### G-10 · SMT logo to replace, and press release approval

- **SMT logo:** `images-src/smt-logo.png` came from their website and is only 269 px wide. Ask for a vector file.
- **`news-smt-title-sponsor.html`** is Rob's draft. SMT and the team should approve it before it goes live. "Climate-controlled
  painting bays" is not stated on the SMT pages checked, so ask them to confirm it.

### G-8 · Content to confirm for 2027

The team, riders and bike are confirmed (Triumph's announcement, December 2026). Still to confirm: the partner list, partnership prices, and the quotes on partner pages, which were carried over unchanged.

# Enhancements

### E-3 · Install the pre-commit hook

`cp tools/pre-commit .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit`

### E-4 · Delete stale branches

`claude/dad-website-updates`, `claude/create-partnership-menu-0dcJ7`, `claude/hide-partnership-menu-4BNfQ`,
`claude/remove-keyring-fan-section-Yk9ud`, `claude/update-home-email-qJ6ID`,
`claude/update-merchandise-images-XaSpz`, `general-debrief-report-label`. Keep `events-json-sync`
(probably the Publisher's).
*Why still open:* waiting for confirmation, because deleting a branch is hard to undo.

---

# Resolved

24 December 2026, 2027 redesign (add the PR number when merged):

- **D-1** stretched PHR logo, **D-2** distorted YouTube icon, **D-3** images without sizes
- **G-3** all pages share one design, **G-6** shop images use AVIF, **G-7** no hard-coded colours
- **G-5** no longer applies: the Assen photos are not used on any page
- **E-1** dropped: partner logos now always sit on white. **E-2** dropped: the system font is a deliberate choice
