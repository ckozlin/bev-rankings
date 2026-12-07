# bev-rankings

Drink diary + ELO rankings for https://bevrankings.com. Static site, published
with GitHub Pages from `main`. No build step.

## Layout

| File | What it is |
| --- | --- |
| `index.html` | HTML shell only. Loads `styles.css` and `app.js`. |
| `styles.css` | All page CSS. |
| `app.js` | All page JS: ELO, search/filter, category chips, Sip Signal, rendering. Loads the drink data with `fetch("data.json")` and renders after it loads. |
| `data.json` | The drink entries (name, brand, category, rating, date, note, tags, meta, image path). |
| `images/<id>.jpg` / `images/<id>.png` | One photo per entry. Keep the original format: photos that were JPEG stay `.jpg`, transparent product cutouts stay `.png` (converting those to JPEG would bake in a background and change how they look in dark mode). |
| `CNAME` | Custom domain for GitHub Pages. Do not delete. |

## How to add a drink

1. Add one object to `data.json` (copy an existing entry, new `id`, bump the date). The `image` field is the relative path, e.g. `"images/my-drink-2026-12-07.jpg"`.
2. Drop the photo in `images/` with the matching filename.
3. Push to `main`. GitHub Pages rebuilds in about a minute.

No other files need to change. ELO seeds are derived from the rating
(`Math.round(1000 + rating * 100)`) unless overridden in `ELO_SEED` in `app.js`.

## Deploy

Push to `main` — GitHub Pages serves the repo root. Verify at
https://bevrankings.com after ~1 minute: all entries render with photos,
search and category chips filter, and the Sip Signal button is present.
