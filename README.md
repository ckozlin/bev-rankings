# bev-rankings

Drink diary + ELO rankings for https://bevrankings.com. Static site, published
with GitHub Pages from `main`. No build step.

## Layout

| File | What it is |
| --- | --- |
| `index.html` | Friends-only MVP app (see below). Own diary + ELO stack per user, backed by Supabase. |
| `styles.css` | App CSS. |
| `logic.js` | Pure shared logic (ELO, username validation, placement rounds); used by the app and the unit tests. |
| `classic/index.html` | The original public diary (OG site). HTML shell only. Loads `classic/styles.css` and `classic/app.js`. |
| `classic/styles.css` | OG page CSS. |
| `classic/app.js` | OG page JS: ELO, search/filter, category chips, Sip Signal, rendering. Loads the drink data with `fetch("data.json")` and renders after it loads. |
| `classic/data.json` | The OG drink entries (name, brand, category, rating, date, note, tags, meta, image path). |
| `data.json` | Root copy of the drink data, kept for the portfolio mirror fallback. |
| `images/<id>.jpg` / `images/<id>.png` | One photo per entry. Keep the original format: photos that were JPEG stay `.jpg`, transparent product cutouts stay `.png` (converting those to JPEG would bake in a background and change how they look in dark mode). |
| `app/index.html` | Redirect to `/` (preserves query/hash). The app lives at the root now. |
| `godmode/index.html` | Owner-only stats page at `/godmode` (ckoz37 gate + sign-in; all users, drink counts, join dates, top drink). No link to it from anywhere in the app. Local source: `~/workspace/bev-mvp/godmode.html`. |
| `tests/logic.test.js` | Unit tests (node:test): ELO, username validation, placement rounds, and a check that the app page defines `compressPhoto`/`finish`/`load`/`renderAll`. |
| `.github/workflows/smoke.yml` | Smoke tests on every push to `main`: unit tests, wait for the new Pages build, curl the root assets, grep the live page for `compressPhoto`, `sip-signal`, `supabase`, `BevLogic`. |
| `favicon.ico`, `apple-touch-icon.png` | App icon (fizzy-drink art). iOS: Safari → Share → Add to Home Screen. |
| `CNAME` | Custom domain for GitHub Pages. Do not delete. |

Root must keep: `index.html`, `styles.css`, `images/`, `data.json`,
`favicon.ico`, `apple-touch-icon.png`, `logic.js`. Verify every root asset
returns 200 live before calling any root move done.

## How to add a drink (classic site)

1. Add one object to `classic/data.json` (copy an existing entry, new `id`, bump the date). The `image` field is the relative path, e.g. `"images/my-drink-2026-12-07.jpg"`.
2. Drop the photo in `images/` with the matching filename.
3. Push to `main`. GitHub Pages rebuilds in about a minute.

No other files need to change. ELO seeds are derived from the rating
(`Math.round(1000 + rating * 100)`) unless overridden in `ELO_SEED` in
`classic/app.js`. A drink added only in the app will not show in classic
unless also added here.

## Friends-only app (root `/`)

Live at https://bevrankings.com. Each user gets their own diary and ELO
stack; profiles are public-read at `?u=<username>`.

- Backend: Supabase (Postgres + Auth + Storage), project `gzxtmdoukkajxbnltcqz`.
  Schema in `~/workspace/bev-mvp/schema.sql` (profiles, invites, drinks,
  invite_codes; RLS: own-write, public-read).
- Auth: magic-link email + "Continue with Google" (Google OAuth provider
  enabled in Supabase; callback `https://gzxtmdoukkajxbnltcqz.supabase.co/auth/v1/callback`).
  Same-email Google sign-in lands on the same account. A different email
  creates a second account — the app warns when a signed-in account already
  has drinks but no username, and an empty own profile warns drinks may live
  on a different-email account.
- Invite gate: shared invite link `?invite=<code>`, cap 100 uses, code rides
  through the magic-link/Google redirect; paste fallback on the claim screen.
  Typed code `SIPPIN` also works (case-sensitive rows in `invite_codes`).
  Anyone can request a magic link / Google sign-in; the invite code gates
  username claim, not sign-in.
- Add drink: iOS-style sheet, large photo, fill-the-glass rating (drag to fill,
  half-star snaps, symmetrical foam crown at 5; stars also tappable, left
  half = half star), knockout this-or-that placement (binary search over the
  stack; cards deal in, winner lunges with a rotating stamp — WINNER / TOP
  SIP / SIPMOGGED / SIPTACULAR — and the drink slots in between its new
  neighbors).
- Photos upload to the `drink-photos` Storage bucket and are compressed
  client-side first (max 1200px, JPEG 0.82, ~150-250 KB).
- Profile customization: 18 preset accent gradients + friend-link chips
  (`profiles.accent` / `profiles.links`, cap 50, unknown usernames warn but save).
  Accent prefetches in `<head>` so profiles never flash orange; sign-in stays
  hidden until load decides, so profile links never flash the login screen.
- Bottom tab bar (logged in, everywhere): Their Bevs / + / My Bevs.
  Their Bevs is a quiet chronological feed of drinks from people you link
  only — no likes, comments, badges, notifications, or discovery (dark
  forest). Photo posts are tall cards in the author's accent color, photos
  shown whole; no-photo posts are compact inline rows. Feed deep link:
  `?view=friends`. My Bevs icon is Google Material Symbols `sports_bar`
  (Apache 2.0, credited in code).
- Add friend: subtle pill on other people's profiles; one tap adds their
  chip to your links.
- Username search: ghost magnifier icon left of the identity pill (logged in) reveals the field under the topbar. Exact username
  match only (Enter jumps to the profile; result row offers Add friend /
  View profile). No directory or partial-match suggestions — dark forest
  intact.
- Sip Signal: on the @ckoz37 profile only (founder feature). Friends tap to
  prompt Cameron to say what he's sipping; Abacus counter
  `beverage-diary-ckoz37-3a0d08b6` / `sippin-pings`, watched hourly.
- Share a drink (own page only, shipped Dec 14, 2026): Latest sip card has a
  share button; Stack Rankings rows reveal Share + Delete on press-and-hold
  (~500ms) or via the ⋯ at the row end (Diary cards reveal the same on hold);
  topbar share icon shares the profile. Drink links are
  `?u=<username>&drink=<drink id>` (stable database id); opening one loads
  that profile with the drink highlighted at top ("Shared drink" pill),
  logged out included; invalid ids fall back to the plain profile. No share
  controls in Their Bevs or on other people's pages.
- Local source: `~/workspace/bev-mvp/app.html` (pushes to root `index.html`).

## Deploy

Push to `main` — GitHub Pages serves the repo root. Verify at
https://bevrankings.com after ~1 minute: the app loads, entries render
with photos, search filters. Check the live page (not just a 200, which
can be a stale build) for the `BevLogic` marker. Also verify
`/classic/` and the root assets listed above.

## Free-tier notes

Supabase free: 500 MB database, 1 GB storage, 5 GB egress, 50k MAU; project
pauses after 7 days with zero API activity (keep-alive ping). Realistic
bottleneck is photo storage (~4,000-6,000 compressed photos). Pro is $25/mo
(100 GB storage, 8 GB database); alternative is moving photos to Cloudflare
R2 (10 GB free, no egress fees).
