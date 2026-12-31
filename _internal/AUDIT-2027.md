# Audit for the 2027 site: security and structure

24 December 2026. Covers this repo, the live site and, read-only, how Publisher writes to it.
Outstanding items are tracked in `known-gaps.md` under the IDs shown.

## Summary

No leaked secret keys or passwords were found in the current files or in any of the 912 commits in the git history
(only Stripe *publishable* keys, which are public by design), and no route for a visitor to attack
the site. It is static, so there is no server or database to break into. The real risks are account access
(anyone who can push to `main` controls the site) and personal data sent to outside services without consent.

## Fixed in the 2027 change

| Found | Fix |
|---|---|
| Nothing limited which scripts could run on a page | A Content-Security-Policy on every page. An injected inline script was tested and is blocked |
| Feed text was turned into HTML and relied on every line remembering to escape it | Built as text only (`js/feed.js`). Tested with hostile posts, events and newsletters |
| Report links accepted almost any path | Only `debriefs/<name>.pdf` is accepted |
| Stripe's script loaded on three pages that never used it | Removed. Payment links do not need it |
| Mailchimp's site-tracking script ran on five pages | Removed. The sign-up form does not need it |
| Calendar flags and one partner logo loaded from other companies' servers, sharing visitors' IP addresses | Flags dropped, logo served from this site |
| The enquiry form printed names, emails and phone numbers to the browser console | Removed, and a spam trap added |
| Two partner links carried someone's Google Ads click ID, a third a Google tracking ID | Removed |
| Working files were published: full-size originals, `tools/`, `DESIGN.md`, and a Word document in `images/` | Left out in `_config.yml` |
| Styling was copied into all 24 pages, with scripts loose in the root | One stylesheet and one `js/` folder |

## For the site owner to do

| ID | What | Why |
|---|---|---|
| S-1 | Turn on **Enforce HTTPS** in GitHub: Settings, Pages | `http://` currently serves the site unencrypted |
| S-2 | Privacy notice and cookie consent for the website | See below |
| S-3 | Replace Publisher's GitHub token with a fine-grained one limited to this repo, "Contents: read and write", with an expiry | Its settings page asks for a classic token with full `repo` scope, which can change every repo on the account |
| S-4 | Turn on secret scanning and push protection in GitHub: Settings, Advanced Security | Free for public repos, currently off. It stops a key being pushed by accident |
| S-5 | Check two-factor sign-in on GitHub, the domain registrar, Stripe and Mailchimp | These accounts control the site, the name and the money |
| S-6 | Restrict the Web3Forms key to `dessoyracing.com` in its dashboard, if the plan allows | The key is visible by design, so others could send forms with it |

Do **not** simply switch on branch protection for `main`. Publisher commits straight to it and the feeds would
stop. If wanted, use a ruleset that lets Publisher's token through.

### S-2: privacy

Google Analytics sets cookies as soon as a page opens, and the newsletter form collects names and emails. The
linked privacy policy only covers the Publisher app, not this website. UK rules generally expect consent before
analytics cookies, and a notice saying what is collected. Analytics is now in one file (`js/analytics.js`), so
either add a consent choice there or move to a cookie-free analytics service. The wording needs the owner's decision.

## Structure

Pages stay in the root so that no address changes. Shared code is in `css/` and `js/`, generated images in
`images/optimised/`, originals in `images-src/`. `data/` and `debriefs/` belong to Publisher and did not move.

A build tool was considered and not added. Publisher commits straight to `main`, and plain files mean a change can
be made and checked without installing anything.
