# Sort It! — STATUS

Last updated: Fri 2026-11-27 (Day 1 — OAuth spike done; first upload blocked on Reddit developer-account setup, see below)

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
- ⛔ **First upload BLOCKED before app creation**: the CLI stopped with
  *"Please finish setting up your developer account before proceeding:
  https://developers.reddit.com/create-account?cli=true"* and exited at
  the interactive prompt. So as of this run: **no app listing exists yet**
  (`developers.reddit.com/apps/sort-it` not created) and **r/sort-it_dev
  was NOT auto-created** (it only happens during a successful first
  upload). This is an account-setup gate, not an anti-spam rejection —
  the brand-new account simply hasn't finished creating its Reddit
  developer account.
- ⏭️ Playtest not attempted (nothing uploaded yet).

## Next steps — need Dias (Reddit account owner) 🔑

Dias created his Reddit account on 2026-11-27 (username **dftaufiq**) and
is registered for the hackathon on Devpost. Remaining account steps, in
order:

1. **Finish the Reddit developer account setup** (browser, logged in as
   u/dftaufiq): open https://developers.reddit.com/create-account and
   complete the form / accept the Developer Terms. This is the one
   blocker for the first upload.
2. **Re-run the first upload** (jon can do this once step 1 is done):
   ```bash
   cd ~/workspace/reddit-sortit && npm run deploy   # = typecheck + lint + devvit upload
   ```
   The first successful upload registers the app slug `sort-it` and
   reportedly auto-creates the playtest subreddit **r/sort-it_dev** with
   Dias as moderator — verify both right after the upload.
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
