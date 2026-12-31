# Sponsor area

`sponsors-login.html` is linked from the footer and from Partners on the home page. One password is shared by all sponsors.

## How it works

GitHub Pages cannot check a password and this repo is public, so the content is encrypted (AES-256, key made from the
password). Only the locked copies in `secure/` are published: the page (`sponsors.json`) and its documents (`files/`). `js/sponsors.js` unlocks them in the browser.

## Change the content or the password

1. Edit `private/sponsors.html` on the Mac that has it. Same rules as other pages: no inline styles or scripts, and keep one element with `data-lock` (the Log out button).
2. Run `python3 tools/lock_sponsor_area.py` and type the password. A different password here **is** the password change.
3. Commit everything in `secure/`, and `sponsors-login.html`.

**After editing `js/sponsors.js`, run the lock tool too.** It updates the `?v=` on the script in `sponsors-login.html`; without
that, browsers can keep using their old copy and the document buttons do nothing.

**Add or replace a PDF only sponsors can open:** put it in `private/files/` (no spaces in the name) and copy one of the
`<article class="document">` blocks in `private/sponsors.html`. Then do steps 2 and 3. Each PDF is encrypted into
`secure/files/` and fetched only when opened. Cover pictures (`.webp`) are stored inside the page, so keep them under 70 KB.

**"Make a post"** (`setUpComposer` in `js/sponsors.js`) hands the words and photo to the sponsor's own app or site. On phones
it uses the share menu. On computers it saves the photo, copies the words and opens the site; only LinkedIn and X accept
words in a link, and none accept a photo. The LinkedIn link is not officially documented, so check it now and then. The words
and photo choices are in `private/sponsors.html`; anything in [brackets] must be filled in before it will share.

`private/` is ignored by git. If it is lost, `python3 tools/lock_sponsor_area.py --unlock` gets it back using the password.
Never write the password in this repo.

## What must not go in it

Anyone can download the locked copy and try passwords against it for as long as they like, and old copies stay in git
history under their old password. There is no record of who logged in and one sponsor cannot be removed. So: **no contracts,
prices, personal phone numbers or pass details.** Files it links to (`downloads/`, `debriefs/`) are public to anyone with the address.

For separate logins per sponsor, or anything truly private, use a real sign-in. Publisher already has user accounts and is the
natural place.
