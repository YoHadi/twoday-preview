# TwøDay preview site

A preview of the next twoday.live: a few plain HTML pages and a live map of what is on in the next 48 hours.
There is no build step and nothing to install. The files here are the files the browser gets.

Published at https://yohadi.github.io/twoday-preview/. Every page asks search engines to stay away until launch.

## Pages

| File | What it is |
|---|---|
| `index.html` | Front page: the map in a frame, the mission, and the form for businesses |
| `home.html` | About the app: what it finds, the founders, partners, contact |
| `map.html` | The map on a full screen, under the site's header |
| `discover.html` | The kinds of live events |
| `explore.html` | The kinds of recreation |
| `connect.html` | How groups meet, step by step |
| `download.html` | The store links, app screens and ratings |
| `faqs.html` | Questions and answers |
| `404.html` | Shown for any address that does not exist |
| `try/index.html` | The map itself, in one file. `index.html` and `map.html` show it in a frame |

## Open it on your computer

From this folder:

    python3 -m http.server 8000

Then open http://localhost:8000/. Two things differ from the published site:

- The map has Google's "For development purposes only" watermark, because the Maps key works only on the published address.
- The map shows no events, because the events API answers only the published address.

`404.html` uses the published site's full paths, so locally it has no styles.

## Where the shared parts live

- **Styles:** `site.css` holds the colours, text sizes and every page's styles. `try/index.html` has its own copy of the colours and motion curves, so change them in both.
- **Scripts:** `site.js` runs on every page but the map. The pages still work without it.
- **Header, footer and the short script in the head:** repeated in every page, because there is no build step. Change them in all of them. `map.html` has no footer.
- **Pictures:** `img/` for icons, logos and the QR code, `media/` for photos and video, `try/assets/` for the map's icons.
- **3D pins:** `try/emoji3d/` is copied from the app. Never edit it by hand.

## The map

- It asks the events API for listings around the place on screen. It only reads.
- `?city=toronto` opens it on a city. `?selftest=1` runs its own checks and writes "selftest ok" in the console. `?sheet=1` shows every pin.
- The Google Maps key in `try/index.html` is a browser key that Google accepts only from the published address. It is the only key that belongs here: never add an app or server key, because everything in this folder is public.

## Tools

| Command | What it does |
|---|---|
| `tools/sync-emoji3d.sh <app checkout> [commit]` | Copies the 3D pins and their rules from the app. Needs `brew install webp` |
| `tools/test-map-load.py` | Checks that the map loads once, and never stays blank |
| `tools/measure-load.py` | Shows how much the map downloads at first |

`derive-tiles.sh` and `place-cases.py` are run by the first one.

## Publish

GitHub Pages serves the `main` branch as it is, so a push to `main` is live about a minute later.

1. Work on a branch and look at the pages on a phone size and a desktop size.
2. Run `tools/test-map-load.py` and open the map with `?selftest=1`.
3. Get the owner's yes, then push to `main`.
4. Open the published map: it should show events, and no watermark.

To undo, revert the commit and push again.

When the site moves to another address, change `/twoday-preview/` in `404.html`, the QR code in `img/`, the allowed address of the Maps key, and the addresses the events API answers. Then remove the `robots` line from each page.
