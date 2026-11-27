import { ORDERING_SETS, type OrderingSet } from './sets';

/**
 * Core game logic for Sort It!, shared by client and server.
 *
 * One set per UTC day, chosen deterministically from the date, so every
 * player in every subreddit gets the same puzzle on the same day.
 *
 * Scoring (server is authoritative; the client uses the same code only for
 * the offline preview):
 * - pairs: number of item pairs (i before j) whose relative order matches
 *   the correct order — 0..15 for 6 items.
 * - perfect bonus: +5 when all 6 items sit in their exact positions.
 * - total: pairs + bonus, max 20.
 */

export const ITEMS_PER_SET = 6;
export const MAX_PAIRS = 15;
export const PERFECT_BONUS = 5;
export const MAX_SCORE = MAX_PAIRS + PERFECT_BONUS;

/** UTC date key, e.g. "2026-11-27". All daily logic keys off this. */
export const dateKey = (date: Date = new Date()): string =>
  date.toISOString().slice(0, 10);

/** Previous UTC day's date key (for streak calculation). */
export const previousDateKey = (key: string): string => {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return dateKey(d);
};

/** Small deterministic string hash (FNV-1a). */
const hashString = (input: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

/** Deterministic PRNG (mulberry32) seeded from a number. */
const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** The set everyone plays on a given UTC date. */
export const getSetForDate = (key: string): OrderingSet => {
  const index = hashString(`sortit:${key}`) % ORDERING_SETS.length;
  return ORDERING_SETS[index] ?? ORDERING_SETS[0]!;
};

export const getSetById = (id: string): OrderingSet | undefined =>
  ORDERING_SETS.find((s) => s.id === id);

/**
 * Deterministic daily shuffle of a set's item names. Guaranteed to differ
 * from the correct order (otherwise the puzzle would be pre-solved).
 */
export const shuffledItemNames = (set: OrderingSet, key: string): string[] => {
  const names = set.items.map((item) => item.name);
  const rand = mulberry32(hashString(`sortit:shuffle:${key}:${set.id}`));
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = names[i]!;
    names[i] = names[j]!;
    names[j] = tmp;
  }
  const isSolved = names.every((name, i) => name === set.items[i]!.name);
  if (isSolved) {
    const tmp = names[0]!;
    names[0] = names[1]!;
    names[1] = tmp;
  }
  return names;
};

export type ScoreResult = {
  /** Pairs in correct relative order, 0..15. */
  pairs: number;
  /** True when every item is in its exact position. */
  perfect: boolean;
  /** pairs + perfect bonus. Max 20. */
  total: number;
  /** Per-position marks: 🟩 exact, 🟨 off by one, 🟥 further away. */
  marks: string[];
};

/**
 * Score a player's ordering against a set.
 * `playerOrder` is a list of item names, largest first.
 */
export const scoreOrder = (set: OrderingSet, playerOrder: string[]): ScoreResult => {
  const correctIndex = new Map(set.items.map((item, i) => [item.name, i]));

  let pairs = 0;
  for (let i = 0; i < playerOrder.length; i++) {
    for (let j = i + 1; j < playerOrder.length; j++) {
      const a = correctIndex.get(playerOrder[i]!);
      const b = correctIndex.get(playerOrder[j]!);
      if (a !== undefined && b !== undefined && a < b) pairs++;
    }
  }

  const marks = playerOrder.map((name, position) => {
    const correct = correctIndex.get(name);
    if (correct === undefined) return '🟥';
    const distance = Math.abs(correct - position);
    if (distance === 0) return '🟩';
    if (distance === 1) return '🟨';
    return '🟥';
  });

  const perfect = marks.every((m) => m === '🟩');
  return {
    pairs,
    perfect,
    total: pairs + (perfect ? PERFECT_BONUS : 0),
    marks,
  };
};

/** Wordle-style share text players paste into the comments. */
export const buildShareText = (
  set: OrderingSet,
  key: string,
  result: ScoreResult,
  streak: number
): string => {
  const lines = [
    `Sort It! 🧩 ${key}`,
    `${set.title} — ${result.total}/${MAX_SCORE}${result.perfect ? ' PERFECT!' : ''}`,
    result.marks.join(''),
  ];
  if (streak > 1) lines.push(`🔥 ${streak}-day streak`);
  return lines.join('\n');
};
