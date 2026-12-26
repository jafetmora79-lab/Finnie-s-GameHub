# Finnie's GameHub

A tiny static showcase site: plain HTML, CSS and JS, no build step.

## Run it locally

Browsers block `fetch` on `file://`, so serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Add or edit a game

Edit **`games.json`** only. Each game is one object:

```json
{
  "id": "my-game",
  "title": "My Game",
  "status": "In development",
  "jam": "Optional jam name",
  "description": "One or two sentences.",
  "screenshots": ["images/my-game-1.png", "images/my-game-2.png"],
  "demoUrl": "https://example.com/play/"
}
```

- `demoUrl` is optional; the "Play demo" button only shows when it is set.
- `jam` (for example "OpenGame Game Jam #1") is optional. You can also add `jamDeadline` (like `2026-12-18`) to show a days-left count in the banner.
- `screenshots` can be empty (a placeholder image shows). The first image is the card cover.
- Remove `"placeholder": true` once a game has real details.
- Keep images small (about 800px wide, PNG or WebP, ideally under 150 KB each) and put them in `images/`.
- `theme.accent` is the game's colour: it lights the select screen, the card and the game's page.
- `theme.fx` is the pixel weather drifting over the banner: `embers`, `snow`, `mist` or `dust`. Leave it out for none.
- The small tags on cards come from the `Genre` and `Engine` entries in `about.facts`.
- Each game's description is its own text. Keep them separate.

## Download link

Optional, for a version people can download (link to a GitHub release; files over 100 MB cannot go in this repo):

```json
"download": { "url": "https://github.com/.../my-game.zip", "label": "Download for Windows", "size": "160 MB", "note": "How to start it." }
```

`short` (optional) is the text on the small buttons (default "Windows").

## Trailer

A game can have a trailer on its own page. Put the file in `videos/` (MP4, H.264, under 100 MB, ideally about 20 MB) and add:

```json
"video": { "src": "videos/my-game.mp4", "poster": "images/trailer-my-game.webp", "length": "40 seconds" }
```

The banner link then says "Watch trailer". The video only downloads when someone presses play.

## Picture gallery

A game page can show a row of captioned pictures, in order (Timberline uses it for the stages of the house):

```json
"about": { "gallery": { "title": "From old cabin to lodge", "text": "Optional intro.", "items": [{ "image": "images/my-game-1.webp", "title": "Stage one", "text": "Optional caption." }] } }
```

## Select screen (top of the page)

The select screen at the top rotates through every game that has a `hero` entry in `games.json`:

```json
"hero": { "image": "images/hero-my-game.webp", "focus": "50% 50%", "kicker": "Optional small label", "blurb": "Optional text (defaults to the description)" }
```

Use a wide image (about 1280px, WebP). `focus` picks which part of the image stays visible when it is cropped. Games without `hero` simply do not appear there. Optional `playLabel` changes the button text (default "Play demo").

Visitors can choose a game with the mouse, touch, the left/right arrow keys, or a connected controller (d-pad to choose, A to open the game's page). Choosing one turns auto-play off.

## Files

- `hub.js`: helpers shared by both pages, including the pixel weather
- `app.js`: home page; `game.js`: game pages
- `images/icons/`, `images/btn-*.png`: icons and button plates

When you change a CSS or JS file, bump the `?v=` number in `index.html` and `game.html`.

## Still to supply for the placeholder games

For **The Veil** and **Quarry Days**, fill in: `description`, `screenshots`, `status` (for example "In development", "Playable demo") and `demoUrl` (if there is one). Nothing is invented; empty fields show as "to be added".

**Worth a Fortune** still needs its `screenshots` (add a file under `images/` and list it).

## Publish with GitHub Pages

1. Commit and push to the `main` branch (index.html must be at the repo root).
2. On GitHub: **Settings → Pages → Build and deployment**, set **Source: Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
3. After a minute the site is live at `https://jafetmora79-lab.github.io/Finnie-s-GameHub/`.

## Font

Page text uses `fonts/VeilPixel.ttf`, the pixel font from The Veil and Worth a Fortune. It was generated from DejaVu Sans Bold (free licence). It is drawn on a 13px grid, so sizes stay at multiples of 13px (13, 26, 52) to keep the pixels crisp.

## About the jam entry

The hub only *links* to the Worth a Fortune demo and repo; it does not embed, modify or depend on that project.

## Updating the code

GitHub Pages lets browsers cache `style.css` and `app.js` for a few minutes. If you change either file, bump the `?v=` number on its line in `index.html` (for example `style.css?v=2`) so visitors get the new version straight away. Editing only `games.json` or images needs no bump.
