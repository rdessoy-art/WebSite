#!/usr/bin/env python3
"""Encrypt the sponsor area so it can live on a public website.

GitHub Pages cannot check a password, and this repo is public. So the readable
page stays on this Mac, in private/sponsors.html (ignored by git), and only an
encrypted copy, secure/sponsors.json, is published. The password unlocks it in
the visitor's browser (js/sponsors.js).

    python3 tools/lock_sponsor_area.py              # lock private/sponsors.html
    python3 tools/lock_sponsor_area.py --unlock     # get the page back from the locked copy

Documents for sponsors go in private/files/ and are linked from the page as
<a href="files/name.pdf">. Each is locked into
secure/files/ and fetched only when a sponsor opens it.

It asks for the password. Never write the password in a file in this repo.
Anyone can download the locked copy and guess at it, so a short password only
suits content that would do no harm if it got out.

Needs: pip install -r requirements.txt
"""
from __future__ import annotations

import argparse
import base64
import getpass
import hashlib
import json
import os
import re
import sys
from pathlib import Path

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.hashes import SHA256
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

REPO = Path(__file__).resolve().parent.parent
PAGE = REPO / "private" / "sponsors.html"
FILES = REPO / "private" / "files"
LOCKED = REPO / "secure" / "sponsors.json"
LOCKED_FILES = REPO / "secure" / "files"
LOGIN_PAGE = REPO / "sponsors-login.html"
SCRIPT = REPO / "js" / "sponsors.js"
ITERATIONS = 1_000_000      # makes each guess slow; under a second for a real visitor


def derive_key(password: str, salt: bytes, iterations: int) -> bytes:
    return PBKDF2HMAC(SHA256(), 32, salt, iterations).derive(password.strip().encode())


def lock(page: bytes, password: str) -> dict[str, str | int]:
    salt, iv = os.urandom(16), os.urandom(12)
    data = AESGCM(derive_key(password, salt, ITERATIONS)).encrypt(iv, page, None)
    encode = lambda raw: base64.b64encode(raw).decode()
    return {"iterations": ITERATIONS, "salt": encode(salt), "iv": encode(iv), "data": encode(data)}


def unlock(locked: dict, password: str) -> bytes:
    salt, iv, data = (base64.b64decode(locked[k]) for k in ("salt", "iv", "data"))
    return AESGCM(derive_key(password, salt, locked["iterations"])).decrypt(iv, data, None)


# Each file gets its own key, made from its contents, so an unchanged file locks to
# exactly the same bytes and git does not store it again. The key is only ever
# written inside the encrypted page. One key never locks two different files, so
# a fixed IV is safe here.
FILE_IV = bytes(12)


def lock_files(page: str) -> str:
    """Lock each linked file into secure/files/, and put images inside the page."""
    LOCKED_FILES.mkdir(parents=True, exist_ok=True)
    used = set()

    def link(match: re.Match[str]) -> str:
        data = (FILES / match[1]).read_bytes()
        key = hashlib.sha256(b"sponsor-file" + data).digest()
        target = LOCKED_FILES / f"{match[1]}.locked"
        target.write_bytes(AESGCM(key).encrypt(FILE_IV, data, None))
        used.add(target)
        return f'href="#" data-file="{match[1]}" data-key="{base64.b64encode(key).decode()}"'

    def image(match: re.Match[str]) -> str:
        data = base64.b64encode((FILES / match[1]).read_bytes()).decode()
        return f'data-image="{match[1]}" src="data:image/webp;base64,{data}"'

    page = re.sub(r'href="files/([\w.-]+)"', link, page)
    page = re.sub(r'src="files/([\w.-]+\.webp)"', image, page)
    for old in set(LOCKED_FILES.glob("*.locked")) - used:
        old.unlink()
    return page


def unlock_files(page: str) -> str:
    """Undo lock_files, writing the files back to private/files/."""
    FILES.mkdir(parents=True, exist_ok=True)

    def link(match: re.Match[str]) -> str:
        locked = (LOCKED_FILES / f"{match[1]}.locked").read_bytes()
        (FILES / match[1]).write_bytes(AESGCM(base64.b64decode(match[2])).decrypt(FILE_IV, locked, None))
        return f'href="files/{match[1]}"'

    def image(match: re.Match[str]) -> str:
        (FILES / match[1]).write_bytes(base64.b64decode(match[2]))
        return f'src="files/{match[1]}"'

    page = re.sub(r'href="#" data-file="([\w.-]+)" data-key="([^"]*)"', link, page)
    return re.sub(r'data-image="([\w.-]+)" src="data:image/webp;base64,([^"]*)"', image, page)


def stamp_script() -> None:
    """Version the script's address, so no browser pairs an old saved script with a new page."""
    version = hashlib.sha256(SCRIPT.read_bytes()).hexdigest()[:8]
    html = LOGIN_PAGE.read_text()
    LOGIN_PAGE.write_text(re.sub(r'js/sponsors\.js(\?v=\w+)?"', f'js/sponsors.js?v={version}"', html))


def main() -> int:
    parser = argparse.ArgumentParser(description="Lock or unlock the sponsor area")
    parser.add_argument("--unlock", action="store_true", help="write private/sponsors.html from the locked copy")
    args = parser.parse_args()
    ask = getpass.getpass if sys.stdin.isatty() else lambda prompt: sys.stdin.readline().rstrip("\n")

    if args.unlock:
        if PAGE.exists():
            print(f"{PAGE} already exists. Move it first so it is not overwritten.")
            return 1
        try:
            page = unlock(json.loads(LOCKED.read_text()), ask("Password: "))
        except InvalidTag:
            print("That is not the password.")
            return 1
        PAGE.parent.mkdir(exist_ok=True)
        PAGE.write_text(unlock_files(page.decode()))
        print(f"Wrote {PAGE}")
        return 0

    password = ask("Password for sponsors: ")
    if len(password.strip()) < 8:
        print("Use at least 8 characters.")
        return 1
    LOCKED.parent.mkdir(exist_ok=True)
    LOCKED.write_text(json.dumps(lock(lock_files(PAGE.read_text()).encode(), password), indent=1) + "\n")
    stamp_script()
    print(f"Locked. Commit {LOCKED.parent.relative_to(REPO)}/ and {LOGIN_PAGE.name} to publish it.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
