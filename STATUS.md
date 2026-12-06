# Sort It! — STATUS

Last updated: Sun 2026-12-06 (Finishing pass — submit-eve verification ✅: clipping fix verified in code, Devpost draft completed + renamed to devpost-draft.md, typecheck/lint/build all pass; deploy still blocked on expired Devvit login — needs Dias)

## Done ✅

- **Devvit CLI installed globally**: `npm install -g devvit` →
  `@devvit/cli 0.15.6` on node v24.22.1. (Global npm on this VM is
  ephemeral — reinstall after a VM replacement.)
- **Project scaffolded** at `~/workspace/reddit-sortit/` from the official
  Devvit React template (`devvit-template-react`), adapted:
  - App name/slug: **`sort-it-daily`** (package.json + devvit.json). The
    plain slug `sort-it` was already taken on Reddit, so Dias registered
    `sort-it-daily` via the web wizard and the local project was renamed
    to match. ⚠️ The slug is permanent — the listing is
    `developers.reddit.com/apps/sort-it-daily`.
  - `devvit.json`: permissions `redis: true`, `reddit: true`,
    `http.enable: false` (fully offline design); scheduler task `daily-post`
    → `POST /internal/scheduler/daily-post`, cron `0 12 * * *` (12:00 UTC);
    menu item "Create a new post" (moderator); `onAppInstall` trigger.
    Template's example form removed everywhere.
- **Game skeleton implemented** (not just stubs):
  - Shared logic (`src/shared/game.ts`): deterministic daily set picker +
    shuffle (same puzzle for everyone, never pre-solved), scoring =
    pairs in correct relative order 0–15 + perfect bonus 5 (max 20),
    🟩🟨🟥 per-position marks, share-text builder, streak date helpers.
  - Server (`src/server/routes/api.ts`): `GET /api/daily` (no values leaked),
    `POST /api/submit` (authoritative scoring; one scored play/day, replay
    returns the stored result), `GET /api/result`, `GET /api/leaderboard`
    (Redis sorted set, per subreddit per day), `GET /api/me`. Streaks and
    stats in a Redis hash per user.
  - Scheduler endpoint creates the daily post once per day per subreddit
    (Redis guard against duplicates); the moderator menu and the
    on-install trigger create posts too.
  - Client: light splash (inline view) + full game (expanded view):
    tap-to-place ordering, submit, result card with copy-to-comments,
    correct-order reveal with values, leaderboard. Falls back to a clearly
    labelled **local preview mode** when opened outside Devvit.
- **Question bank: 48 verified sets** in `src/shared/sets.ts` (6 items each,
  distinct values, source + URL recorded per set). Original 12 (2026-11-27):
  tallest buildings,
  fastest land animals, highest mountains, planets by diameter, longest
  rivers, largest countries, most populous countries (2026),
  highest-grossing films, largest lakes, coffee consumption per capita,
  tallest waterfalls, fastest birds. **36 more added 2026-12-05**: largest
  deserts, largest islands, deepest lakes, tallest statues, largest power
  stations, longest railway tunnels, busiest container ports, busiest
  airports, longest flights, most populous US states, largest US states,
  longest coastlines, largest economies (GDP), military spending, most
  visited countries, most native speakers, largest religions, biggest
  moons, Seven Summits, World Cup top scorers, NBA all-time scorers, golf
  majors, Grand Slam tennis titles, F1 wins, Stanley Cup wins, Olympic
  medals, best-selling albums, best-selling video games, longest-reigning
  monarchs, oldest verified people, tallest people, highest capital
  cities, elements in Earth's crust, highest melting point metals,
  fastest roller coasters, widest aircraft wingspans. New facts verified
  2026-12-05 against Wikipedia list pages (plus one element reference
  table); ties and near-ties deliberately excluded per set. Facts verified via web search on
  2026-11-27 against Wikipedia lists, NASA, Box Office Mojo, Worldometer,
  WorldAtlas and World Population Review/StoneX figures. (The "oceans"
  idea was dropped — only 5 oceans exist, so no unambiguous 6-item set.)
- **Verified locally**: `npm install` OK; `npm run build` OK
  (dist/client splash+game, dist/server/index.cjs); `npm run test:types`
  (tsc) OK; `npm run lint` OK; logic unit-checked (perfect=20, reversed=0,
  one-swap=14 pairs; all 12 sets strictly descending with distinct values;
  shuffle never equals the solution). Today's set (2026-11-27) =
  planets-by-size.

## Day-1 spike results (2026-11-27) 🧪

- ✅ **`devvit login` completed** via manual loopback-code handoff;
  `devvit whoami` → **Logged in as u/dftaufiq**; token saved at
  `~/.devvit/token`.
- ✅ **`npm run deploy` steps 1–2 pass**: typecheck + lint OK, and
  `devvit upload`'s internal `vite build` completed.
- ✅ **Developer-account gate CLEARED** (2026-11-27, later run): Dias
  completed https://developers.reddit.com/create-account and landed in
  the developer console. Re-running `npm run deploy` now passes
  typecheck + lint + `vite build` AND the developer-account check.
- ⛔ **First upload blocked at the app lookup (`GetBySlug`)** — three
  consecutive runs failed identically right after the build:
  *"GetBySlug failed after 2 attempts. First error: fetch failed /
  Last error: Unable to find the app with a name "sort-it""*.
  Diagnosis (from the CLI 0.15.6 source): the app does not exist yet, so
  the server correctly returns NotFound — but this VM's Node-fetch
  egress kills the FIRST attempt ("fetch failed"), and the CLI's retry
  wrapper then merges the two errors into one generic fatal error
  before the CLI can treat NotFound as "create the app". So
  `devvit upload` cannot self-create the app from this VM.
  **Fix: the app listing must exist BEFORE upload** — created via the
  web wizard (developers.reddit.com/new) with the name/slug exactly
  `sort-it`. Once the listing exists, the lookup succeeds (a flaky
  first attempt just retries into a success) and the upload proceeds.
- ✅ **Listing created + slug renamed (2026-11-27)**: Dias ran the web
  wizard; `sort-it` was taken, so the listing was registered as
  **`sort-it-daily`** and the local project renamed to match
  (devvit.json, package.json, package-lock.json, README).
- ✅ **First upload SUCCEEDED (2026-11-27)**: the GetBySlug lookup now
  finds the listing. New wrinkle: the same flaky egress kept resetting
  WebView asset uploads mid-run (`Failed to upload WebView asset
  snoo.png: read ECONNRESET`, once `splash.html: other side closed`) —
  each abort restarts the asset set, so it took 4 loop attempts; the
  4th completed cleanly: **version 0.0.1, all 10 WebView assets
  uploaded**, and the CLI installed the app to the playtest subreddit.
  (Diagnosis note: removing the unreferenced template asset
  `public/snoo.png` did NOT help — the failure just moved to the next
  asset — so it was restored; the resets are connection-level, not
  file-specific. Plain retries are the workaround.)
- ✅ **Playtest subreddit auto-created: r/sort_it_daily_dev**
  (https://www.reddit.com/r/sort_it_daily_dev — Reddit normalizes the
  name to underscores), Dias as moderator, app installed during upload.
- ✅ **Playtest verified (2026-11-27)**: first `devvit playtest
  sort_it_daily_dev` run died on a transient
  `GetSubredditInfoByName HTTP error 403: Blocked`; the retry reported
  **"Playtest ready" — version v0.0.1.2, URL
  https://www.reddit.com/r/sort_it_daily_dev/?playtest=sort-it-daily** —
  and the streamed server log showed **no errors**. Session stopped
  cleanly afterwards (no watch processes left running).
- ⚠️ Direct web verification of the app page from this VM is not
  possible (developers.reddit.com and reddit.com fetches are
  policy-blocked here); the CLI's own success output above is the
  verification on record.

## Polish pass — Sat 2026-12-05 (evening, jon solo)

- **UI polish — in-game title clipping fixed (game.tsx + game.html):**
  cause was the expanded game view starting only 20px (`py-5`) below the
  top edge while Reddit's mobile webview renders it flush under the top
  bar, and the viewport meta lacked `viewport-fit=cover` (so
  `env(safe-area-inset-top)` evaluated to 0). Fix: viewport meta now has
  `viewport-fit=cover`; the game root container uses
  `pt-[max(2.25rem,env(safe-area-inset-top))]` — at least 36px top
  clearance, growing to the phone's notch/status-bar inset. Verified:
  `npm run build` ✔, `npm run test:types` ✔, `npm run lint` ✔
  (2026-12-05). Splash view is vertically centered, unaffected.
- **README.md updated:** question bank now correctly states 48 verified
  sets (was: "12, target ±48"); playtest instructions corrected to the
  existing subreddit r/sort_it_daily_dev (was: "first upload auto-creates
  the playtest sub").
- **Devpost draft written:** `devpost-draft.md` (renamed from
  `DEVPOST-DRAFT.md` 2026-12-06) — title, tagline, one-paragraph
  description, what-it-does / how built / why it's a great Daily Game,
  built-with list, demo-video placeholder, and a checklist of fields
  still needing Dias (demo video link, GitHub repo URL confirmation,
  thumbnail, team, final submit). ⚠️ No public GitHub repo for this
  project is confirmed yet: the local repo has **no remote configured**
  (`git remote -v` empty) and a live `gh repo view dftaufiq/sort-it-daily`
  check failed on egress (REFUSED_STREAM) — the draft carries a TODO to
  create/push the repo and paste the real URL before submitting.
- **Playtest deploy — BLOCKED on re-login (2026-12-05, 2 attempts):**
  typecheck + lint + `vite build` all pass, but `devvit upload` fails
  after the build: the first API call hits `fetch failed` (known egress
  flake), then the CLI reports **"Authentication required"** and waits at
  an interactive OAuth prompt ("Press enter to open Reddit…"). The saved
  `~/.devvit/token` (27 Nov) is no longer accepted — `devvit whoami`
  also says "Not currently logged in". The CLI was reinstalled globally
  (`@devvit/cli 0.15.6`) after a VM replacement wiped it. **Needs Dias:**
  run `devvit login` once (browser OAuth, same manual loopback handoff
  as 27 Nov), then `npm run deploy` from this folder. Nothing else is
  missing — the polished build is ready to upload the moment auth is
  restored.

## Finishing pass — Sun 2026-12-06 (submit-eve verification, jon solo)

Task brief was to finish the project for the 7 Dec submit. Verification
found steps 1–3 were already complete from the 2026-12-05 polish pass
(commit 3fc843d); this pass confirmed them in the code and closed the
remaining gaps:

- **UI polish — VERIFIED in code, no change needed:** the in-game title
  clipping fix is present — `viewport-fit=cover` in
  `src/client/game.html:7` and the game root's
  `pt-[max(2.25rem,env(safe-area-inset-top))]` in
  `src/client/game.tsx:106`. No game-logic or scoring change. (Live
  phone check still belongs to Dias — reddit.com is unreachable from
  this VM.)
- **README — VERIFIED complete:** covers what the game is, how to play,
  scoring (pairs 0–15 + perfect bonus 5 = max 20), the daily-puzzle
  concept, the 48-set bank, and run/deploy instructions. No edit needed.
- **Devpost draft — COMPLETED:** renamed `DEVPOST-DRAFT.md` →
  `devpost-draft.md`; added the missing pieces — a paste-ready
  one-paragraph description, a "What makes it a good Daily Game" section,
  and an explicit demo-video placeholder line. No Devpost site touched.
- **Checks re-run 2026-12-06:** `npm run test:types` ✔, `npm run lint`
  ✔, `npm run build` ✔ ("Build complete"). No deploy (per task rules);
  game logic, scoring and the 48 question sets untouched.

## Next steps 🔑

Account-side setup is **DONE** — Reddit account (u/dftaufiq), developer
account, app listing (`sort-it-daily`), first upload, and playtest
subreddit (r/sort_it_daily_dev) are all in place. One human step
remains for Dias:

1. **Play one full game in the playtest sub** (phone): open
   https://www.reddit.com/r/sort_it_daily_dev, open the game post, play
   a full round, and check the mobile webview layout (tap-to-place,
   result card, leaderboard). jon cannot verify this from the VM —
   reddit.com is unreachable from here — so Dias's playthrough is the
   mobile check. Report any layout glitches back to jon.

For jon during the build (Nov 28 – Dec 3): re-run
`devvit playtest sort_it_daily_dev` for live-iteration sessions
(expect occasional egress resets / transient 403s — retry), and
`npm run deploy` for version uploads (expect to retry the asset-upload
stage a few times; it eventually goes through).

## Finishing the build — Nov 28 – Dec 3 (jon solo)

- Content bank waves: ✅ DONE 2026-12-05 — `src/shared/sets.ts` expanded
  from 12 → 48 verified sets (same standard: 6 items, distinct values,
  source + URL per set).
- Flair hooks: perfect-score and 7-day-streak flair in the playtest sub.
- Visual polish pass on splash + game views (mobile-first, fast splash).
  ✅ DONE 2026-12-05 — in-game title clipping fixed (safe-area top
  padding + `viewport-fit=cover`); build/typecheck/lint all pass.
- README at app root + Devpost submission draft (story, built-with,
  testing instructions). ✅ DONE 2026-12-05 — README refreshed (48 sets,
  correct playtest sub); `devpost-draft.md` written. Still open: confirm
  the public GitHub repo URL (no remote configured yet) and the demo
  video link (Dias uploads).
- Demo video (<1 min) recorded from the live playtest post. ⏳ BLOCKED on
  the playtest deploy above — needs Dias to re-run `devvit login` first,
  then `npm run deploy`.
- Final submit targeted **Mon 2026-12-07** (hard deadline Wed
  2026-12-09 09:00 WIB).

## Devvit facts verified during setup (with sources)

- Install command is `npm install -g devvit` (package `devvit`, binary
  `devvit`, reports as `@devvit/cli/<version>`) — Devvit quickstart:
  https://developers.reddit.com/docs/quickstart (fetched via the official
  docs mirror, reddit/devvit-docs `versioned_docs/version-0.11/quickstart.mdx`).
- Template + conventions: official `devvit-template-react`
  (React 19, Tailwind 4, Vite, Hono); every menu/form/trigger/scheduler
  endpoint must be registered in `devvit.json`.
- `devvit.json` schema (https://developers.reddit.com/schema/config-file.v1.json):
  `permissions.redis` / `permissions.reddit` are booleans (default false);
  `permissions.http.enable` toggles external fetch; `scheduler.tasks` maps a
  task name to `{ endpoint: "/internal/...", cron: "<5-part cron>", data? }`.
- Research-verified platform facts (full report:
  `~/workspace/research_notes/reddit-game-of-the-day-20261127.md`):
  private/unlisted apps qualify; apps install on subreddits <200 members
  with no review; external fetch / LLM use would require App Review — this
  app uses neither; Redis is scoped per subreddit installation; the demo
  post must live in a public subreddit with <200 members.
