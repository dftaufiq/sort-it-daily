# Sort It! 🧩 — a daily ordering game for Reddit

**Sort It!** is a daily game built on [Devvit Web](https://developers.reddit.com/docs)
for the Reddit Game of the Day Hackathon. Every day, everyone gets the same
puzzle: **6 factual items to put in the correct order** (tallest buildings,
fastest animals, longest rivers…). One play takes under 60 seconds.

## How to play

1. Open today's Sort It! post and tap **Play**.
2. Tap the item chips to build your order, biggest → smallest.
3. Submit. You get one scored play per day.

## Scoring

- **Pairs (0–15):** every pair of items whose *relative* order matches the
  correct order earns a point — there are 15 pairs among 6 items.
- **Perfect bonus (+5):** all 6 items in their exact positions.
- **Max score: 20.**

After submitting you get a Wordle-style result card (🟩 exact spot,
🟨 off by one, 🟥 further away) to copy into the comments, the correct order
with the real values, your **streak**, and today's **leaderboard** for the
subreddit.

## Features

- 📅 A new set every day (UTC), the same for everyone — picked
  deterministically from the baked-in question bank.
- 🔥 Daily streaks and a per-subreddit daily leaderboard (Devvit Redis).
- 🤖 A scheduled task posts the daily puzzle automatically at 12:00 UTC.
- 📴 Fully offline by design: no external fetch, no LLM calls — all content
  is baked into the app, so it never needs network permissions
  (`permissions.http` is disabled in `devvit.json`).

## Question bank

**48 verified sets** ship in `src/shared/sets.ts` (6 items each, distinct
values, source + URL recorded per set). The original 12 were verified
2026-11-27 (Wikipedia lists, NASA, Box Office Mojo, Worldometer,
WorldAtlas); 36 more were added and verified 2026-12-05 against
Wikipedia list pages (plus one element reference table), with ties and
near-ties deliberately excluded per set. Topics span geography, sport,
science, history, culture and more — tallest buildings to widest aircraft
wingspans. Sets contain only items with **distinct** values, so the
correct order is never ambiguous.

## Tech

- **Client:** React 19 + Tailwind CSS 4 + Vite (`src/client`) — a light
  inline splash view and the expanded game view.
- **Server:** Hono on Devvit Web (`src/server`) — `/api/daily`,
  `/api/submit`, `/api/result`, `/api/leaderboard`, `/api/me`, plus internal
  menu / trigger / scheduler endpoints.
- **Shared:** `src/shared` — the question bank, the deterministic daily
  picker + shuffle, and the scoring logic used by both sides (the server is
  authoritative).

## Develop

```bash
npm install          # install dependencies
npm run build        # vite build → dist/client + dist/server
npm run test:types   # tsc --build
npm run lint         # eslint
npm run dev          # devvit playtest (needs `devvit login` first)
npm run deploy       # typecheck + lint + devvit upload
```

The Devvit CLI is a global install:

```bash
npm install -g devvit   # provides @devvit/cli 0.15.6 (verified 2026-11-27)
devvit --version
```

> Note: global npm installs on the dev VM are ephemeral — reinstall the CLI
> with the command above after a VM replacement.

Opening the built client outside Devvit (e.g. `vite preview`) shows a
**local preview mode**: the UI runs on the same shared game logic with fake
leaderboard data, so layout work doesn't need a Reddit account.

## Reddit setup (one-time, account owner only)

```bash
devvit login     # browser OAuth with the owner's Reddit account
devvit upload    # uploads a new version; the app is already installed
                 # in the playtest subreddit r/sort_it_daily_dev
devvit playtest sort_it_daily_dev   # live-iteration session
```

Playtest subreddit: **r/sort_it_daily_dev**
(https://www.reddit.com/r/sort_it_daily_dev) — Dias is moderator, the app
is installed there, and the daily puzzle post is created by the scheduler
at 12:00 UTC (or from the moderator menu "Create a new post").

The app slug is **`sort-it-daily`** (from `name` in `devvit.json`) — it becomes
the permanent listing ID `developers.reddit.com/apps/sort-it-daily` at first
upload. The app works **Private / unlisted**; no publishing review is needed
for the hackathon.

## License

BSD-3-Clause (from the Devvit React template).
