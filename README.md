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
  "jam": "Optional jam name and deadline",
  "description": "One or two sentences.",
  "screenshots": ["images/my-game-1.png", "images/my-game-2.png"],
  "demoUrl": "https://example.com/play/",
  "repoUrl": "https://github.com/you/my-game"
}
```

- `demoUrl` is optional; the "Play demo" button only shows when it is set.
- `jam`, `jamDeadline` (like `2026-12-18`, shows a days-left count) and `repoUrl` are optional.
- `screenshots` can be empty (a placeholder image shows). The first image is the cover; extra ones become thumbnails.
- Remove `"placeholder": true` once a game has real details.
- Keep images small (about 800px wide, PNG or WebP, ideally under 150 KB each) and put them in `images/`.
- `theme` sets the page colours when the title is clicked: `to` is the gradient colour (it fades from black) and `accent` is the highlight colour.
- Each game's description is its own text. Keep them separate.

## Featured banner

The big banner at the top rotates through every game that has a `hero` entry in `games.json`:

```json
"hero": { "image": "images/hero-my-game.webp", "focus": "50% 50%", "kicker": "Optional small label", "blurb": "Optional text (defaults to the description)" }
```

Use a wide image (about 1280px, WebP). `focus` picks which part of the image stays visible when it is cropped. Games without `hero` simply do not appear in the banner. Optional `playLabel` changes the button text (default "Play demo"), and `theme.accent` sets the colour the page glows while that game is featured.

## Still to supply for the placeholder games

For **The Veil**, **Quarry Days** and **Timberlane**, fill in: `description`, `screenshots`, `status` (for example "In development", "Playable demo") and `demoUrl` (if there is one). Nothing is invented; empty fields show as "to be added".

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
