# Sort It! — STATUS

Last updated: Fri 2026-11-27 (Day 1 — OAuth spike done; developer-account gate CLEARED; first upload now blocked by a CLI/egress quirk at the app lookup — the app listing must be created on the web first, see below)

## Done ✅

- **Devvit CLI installed globally**: `npm install -g devvit` →
  `@devvit/cli 0.15.6` on node v24.22.1. (Global npm on this VM is
  ephemeral — reinstall after a VM replacement.)
- **Project scaffolded** at `~/workspace/reddit-sortit/` from the official
  Devvit React template (`devvit-template-react`), adapted:
  - App name/slug: **`sort-it`** (package.json + devvit.json). ⚠️ The slug is
    permanent once uploaded — it becomes `developers.reddit.com/apps/sort-it`.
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
- **Question bank: 12 verified sets** in `src/shared/sets.ts` (6 items each,
  distinct values, source + URL recorded per set): tallest buildings,
  fastest land animals, highest mountains, planets by diameter, longest
  rivers, largest countries, most populous countries (2026),
  highest-grossing films, largest lakes, coffee consumption per capita,
  tallest waterfalls, fastest birds. Facts verified via web search on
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
  As of this run: **no app listing exists yet**
  (`developers.reddit.com/apps/sort-it` not created — the server's own
  "Unable to find the app" response is conclusive) and **r/sort-it_dev
  was NOT auto-created** (it only happens during a successful first
  upload; reddit.com pages can't be fetched directly from this VM, but
  no upload has ever succeeded, so there is nothing to verify).
- ⏭️ Playtest not attempted (nothing uploaded yet).

## Next steps — need Dias (Reddit account owner) 🔑

Dias created his Reddit account on 2026-11-27 (username **dftaufiq**) and
is registered for the hackathon on Devpost. Remaining account steps, in
order:

1. **Create the app listing on the web** (browser, logged in as
   u/dftaufiq): open https://developers.reddit.com/new, pick the
   **React** template (the template choice doesn't matter — our local
   code replaces it on upload; the listing is what counts), and name
   the app so its slug is exactly **`sort-it`** (name "Sort It!" should
   produce slug `sort-it` — if the page shows a different slug, or says
   the name is taken, tell jon the exact slug shown). Finish the wizard
   until the app exists at developers.reddit.com/apps/sort-it. Ignore
   any CLI code the wizard offers — jon does NOT need it; the existing
   listing is enough. (The developer-account setup from the earlier
   plan is already DONE — this is the new one remaining step.)
2. **Re-run the first upload** (jon does this once step 1 is done):
   ```bash
   cd ~/workspace/reddit-sortit && npm run deploy   # = typecheck + lint + devvit upload
   ```
   With the listing in place, the lookup succeeds and the upload
   should complete, reportedly auto-creating the playtest subreddit
   **r/sort-it_dev** with Dias as moderator — verify both right after.
3. **Playtest**: `devvit playtest sort-it_dev`, open the created post,
   play one full game on desktop + phone, check the mobile webview layout.

## Finishing the build — Nov 28 – Dec 3 (jon solo)

- Content bank waves: expand `src/shared/sets.ts` from 12 → ±48 verified
  sets (same standard: 6 items, distinct values, source + URL per set).
- Flair hooks: perfect-score and 7-day-streak flair in the playtest sub.
- Visual polish pass on splash + game views (mobile-first, fast splash).
- README at app root + Devpost submission draft (story, built-with,
  testing instructions).
- Demo video (<1 min) recorded from the live playtest post.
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
