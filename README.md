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
| `app/index.html` | Friends-only MVP app (see below). Own diary + ELO stack per user, backed by Supabase. |
| `CNAME` | Custom domain for GitHub Pages. Do not delete. |

## How to add a drink (public site)

1. Add one object to `data.json` (copy an existing entry, new `id`, bump the date). The `image` field is the relative path, e.g. `"images/my-drink-2026-12-07.jpg"`.
2. Drop the photo in `images/` with the matching filename.
3. Push to `main`. GitHub Pages rebuilds in about a minute.

No other files need to change. ELO seeds are derived from the rating
(`Math.round(1000 + rating * 100)`) unless overridden in `ELO_SEED` in `app.js`.

## Friends-only app (`/app/`)

Live at https://bevrankings.com/app/. Each user gets their own diary and ELO
stack; profiles are public-read at `?u=<username>`.

- Backend: Supabase (Postgres + Auth + Storage), project `gzxtmdoukkajxbnltcqz`.
  Schema in `~/workspace/bev-mvp/schema.sql` (profiles, invites, drinks,
  invite_codes; RLS: own-write, public-read).
- Auth: magic-link email + "Continue with Google" (Google OAuth provider
  enabled in Supabase; callback `https://gzxtmdoukkajxbnltcqz.supabase.co/auth/v1/callback`).
  Same-email Google sign-in lands on the same account.
- Invite gate: shared invite link `?invite=<code>`, cap 100 uses, code rides
  through the magic-link/Google redirect; paste fallback on the claim screen.
- Add drink: iOS-style sheet, large photo, fill-the-glass rating (drag to fill,
  half-star snaps, foam at 5; stars also tappable, left half = half star),
  knockout this-or-that placement (binary search over the stack).
- Photos upload to the `drink-photos` Storage bucket and are compressed
  client-side first (max 1200px, JPEG 0.82, ~150-250 KB).
- Profile customization: 18 preset accent gradients + friend-link chips
  (`profiles.accent` / `profiles.links`, cap 50, unknown usernames warn but save).
  Accent prefetches in `<head>` so profiles never flash orange; sign-in stays
  hidden until load decides, so profile links never flash the login screen.
- Local source: `~/workspace/bev-mvp/app.html` (pushes to `app/index.html`).

## Deploy

Push to `main` — GitHub Pages serves the repo root. Verify at
https://bevrankings.com after ~1 minute: all entries render with photos,
search and category chips filter, and the Sip Signal button is present.

## Free-tier notes

Supabase free: 500 MB database, 1 GB storage, 5 GB egress, 50k MAU; project
pauses after 7 days with zero API activity (keep-alive ping). Realistic
bottleneck is photo storage (~4,000-6,000 compressed photos). Pro is $25/mo
(100 GB storage, 8 GB database); alternative is moving photos to Cloudflare
R2 (10 GB free, no egress fees).
