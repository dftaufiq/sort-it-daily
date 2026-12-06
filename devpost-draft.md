# Devpost draft — Sort It! (paste-ready)

> DO NOT submit from this file. This is a draft for Dias to paste into the
> Devpost project form ("Sort It!" — already created, 2/5 steps done).
> Hard deadline: **Wed 2026-12-09 09:00 WIB**. Submit target: **Mon 2026-12-07**.

## Project name

```
Sort It!
```

## Tagline

```
One ordering puzzle a day — six things, one correct order, 60 seconds.
```

## Description (one paragraph, paste-ready)

```
Sort It! is a daily ordering puzzle for Reddit: every day, everyone gets the same six factual items — tallest buildings, fastest animals, longest rivers, 48 topics in all — and 60 seconds to put them in the correct order. You score up to 20 points (15 for every correctly ordered pair, plus a 5-point perfect bonus), get a Wordle-style result card to share in the comments, and climb a daily leaderboard with your streak on the line. One play a day, no grind, and you always learn the real values behind the answer.
```

## Description

### Inspiration

Wordle proved millions of people want one small daily puzzle they can finish
in a minute and argue about with friends. But most daily games are word
games. We wanted the same ritual for *facts*: the satisfying feeling of
knowing the tallest building beats the next one, and being sure — until
you're not. "Sort It!" turns everyday knowledge into a daily ordering
puzzle you can play anywhere on Reddit.

### What it does

Every day, everyone gets the same puzzle: **six factual items to put in the
correct order** — tallest buildings, fastest animals, longest rivers,
highest-grossing films, and 44 more topics. Tap the chips to build your
order, submit, and you get:

- A score out of **20** — 15 points for every pair of items in the correct
  relative order, plus a **+5 perfect bonus** for nailing all six positions.
- A Wordle-style result card (🟩 exact spot, 🟨 off by one, 🟥 further away)
  to copy into the comments and compare with other players.
- The correct order with the real values, so you actually learn something.
- A daily **streak** and a per-subreddit **leaderboard**.

One scored play per day keeps it a daily ritual, not a grind. A new puzzle
posts automatically at 12:00 UTC every day.

### How we built it

Sort It! is a Devvit Web app: **React 19 + Tailwind CSS 4 + Vite** on the
client (a light inline splash view and the expanded game view), **Hono** on
the server, and **Devvit Redis** for streaks and leaderboards. All 48
question sets are baked into the app — each with 6 items, distinct values,
and a recorded source (Wikipedia lists, NASA, Box Office Mojo,
Worldometer) — so the app works fully offline with no external fetch and
no LLM calls. Scoring is authoritative on the server, and the daily set is
picked deterministically, so every player in every subreddit sees the same
puzzle on the same day.

### What makes it a good Daily Game

- **One shared puzzle a day** — the same set for everyone, so players can
  compare scores and argue in the comments instead of playing alone.
- **60 seconds, once a day** — one scored play per day makes it a ritual,
  not a grind; you can't binge it, so you come back tomorrow.
- **Skill you can feel growing** — ordering by real values (heights,
  speeds, populations) rewards everyday knowledge, and the reveal teaches
  the actual numbers.
- **Built to share** — the Wordle-style result card is made to be pasted
  into comments, and the daily leaderboard turns a solo puzzle into a
  subreddit competition.

### What's next

- More question sets (the bank is built to grow past 48).
- Flair rewards for perfect scores and 7-day streaks.
- A shareable "daily challenge" post that tags the previous day's winner.

## Built with

```
Devvit, React, TypeScript, Tailwind CSS, Vite, Hono, Redis
```

## Try it out

- Playtest subreddit: https://www.reddit.com/r/sort_it_daily_dev
- Demo video (<1 min): **(PLACEHOLDER — Dias uploads to YouTube, then paste the link here)**
- Public repo: **(TODO — confirm before submitting)**. The local repo has
  no GitHub remote configured yet; create the public repo (e.g.
  `dftaufiq/sort-it-daily`) and push, then paste the real URL here.

## Checklist — fields still needing Dias

- [ ] **Demo video link (<1 min)** — record from the live playtest post,
      upload to YouTube, paste the link. **Dias's action.**
- [ ] **GitHub repo link** — confirm the public repo URL above is correct
      (or paste the real one).
- [ ] **Thumbnail / cover image** — optional but recommended (use a
      screenshot of the game view).
- [ ] **Team members** — confirm solo (u/dftaufiq).
- [ ] Final review of the 5 Devpost steps, then **Submit** (target 7 Dec,
      hard deadline 9 Dec 09:00 WIB).
