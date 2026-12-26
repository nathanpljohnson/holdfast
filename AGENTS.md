# Holdfast

An offline pixel-art phone game: build a hall, fight raids, run a realm. Vanilla JS and WebGL2, no packages, one built page.
Live: https://nathanpljohnson.github.io/holdfast/ (played on an iPhone).

**Start here:** read `notes/HANDOFF.md` in full. It holds the owner's playtest, the diagnosis and the ordered task list. `notes/` is git-ignored on purpose. `notes/REALM.md` is the older realm design.

## Commands
- Build: `python3 build.py` (writes `dist/`, fails on duplicate names or a syntax error)
- All checks: `bash test/all.sh` (13 suites at once, about a minute, every line must say `0 failed`)
- Campaign pacing: `N=60 bash test/ages.sh A=1` (when each age and the ending arrive)
- Look at it: `python3 -m http.server 8792 --bind 127.0.0.1 -d dist`, then a 390x844 browser. Leave port 8765 alone; it's another app.

## Hard rules
- Ask the owner before publishing, installing a package, deleting files you didn't make, or changing plot facts.
- Saves must survive every update. The owner's save exists only on their phone. New save fields need a default for old saves.
- No sound while testing: remove `AudioContext` before the page loads (see `test/browser/`).
- Low Power Mode or a slow phone must never change the picture.
- No space age until the owner says so. No online play. No packages.
- The offline checks don't load `audio fx show view ui`. After changing those, always run a browser check too.
- No model names in commits or files.

## Code style
Dense one-line vanilla JS, all files share ONE global scope, so a new top-level name must be unique (`grep` first). No comments unless the reason isn't obvious. Smallest change that solves the problem. Player-facing text is short and plain.
