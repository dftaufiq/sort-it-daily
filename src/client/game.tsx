import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type {
  DailyResponse,
  LeaderboardEntry,
  SubmitResponse,
} from '../shared/api';
import {
  fetchDaily,
  fetchLeaderboard,
  fetchStoredResult,
  isPreviewMode,
  submitOrder,
} from './api';

const toast = (text: string) => {
  try {
    showToast(text);
  } catch {
    // Outside Devvit (local preview) there is no toast host — ignore.
  }
};

export const App = () => {
  const [daily, setDaily] = useState<DailyResponse | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await fetchDaily();
        setDaily(data);
        if (data.alreadyPlayed) {
          const stored = await fetchStoredResult();
          if (stored) setResult(stored);
        }
        const lb = await fetchLeaderboard();
        setBoard(lb.entries);
      } catch {
        setError('Could not load today\u2019s puzzle. Please try again.');
      }
    })();
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900 px-4">
        <p className="text-center text-gray-700 dark:text-gray-200">{error}</p>
      </div>
    );
  }

  if (!daily) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
        <p className="text-gray-500 dark:text-gray-400">Loading today's puzzle…</p>
      </div>
    );
  }

  const pool = daily.items.filter((name) => !placed.includes(name));
  const complete = placed.length === daily.items.length;

  const refreshBoard = async () => {
    const lb = await fetchLeaderboard();
    setBoard(lb.entries);
  };

  const onSubmit = async () => {
    if (!complete || busy) return;
    setBusy(true);
    try {
      const res = await submitOrder(daily, placed);
      setResult(res);
      await refreshBoard();
      toast(res.perfect ? 'Perfect order! 🎉' : `You scored ${res.total}/${res.maxScore}`);
    } catch {
      toast('Submit failed — please try again');
    } finally {
      setBusy(false);
    }
  };

  const onCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shareText);
      toast('Copied! Paste it in the comments 💬');
    } catch {
      toast('Copy failed — long-press the result card to copy it');
    }
  };

  return (
    // Top padding is at least 36px and grows to the phone's safe-area inset
    // (notch/status bar) when the webview reports one. Reddit's mobile
    // expanded webview renders this view flush under its top bar, so a flat
    // py-5 (20px) clipped the "Sort It!" title slightly on phones.
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white px-4 pb-5 pt-[max(2.25rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-4">
        <header className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-extrabold">Sort It! 🧩</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {daily.date}
            {daily.streak > 0 ? ` · 🔥 ${daily.streak}-day streak` : ''}
            {isPreviewMode() ? ' · local preview' : ''}
          </p>
          <h2 className="text-lg font-bold mt-1">{daily.title}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">{daily.prompt}</p>
        </header>

        {!result && (
          <>
            <section className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Your order (biggest first)
              </p>
              {Array.from({ length: daily.items.length }, (_, i) => {
                const name = placed[i];
                return (
                  <button
                    key={i}
                    disabled={!name}
                    onClick={() =>
                      name && setPlaced(placed.filter((n) => n !== name))
                    }
                    className={`flex h-11 items-center gap-3 rounded-xl border px-3 text-left text-[15px] ${
                      name
                        ? 'border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-950 cursor-pointer'
                        : 'border-dashed border-gray-300 dark:border-gray-700 text-gray-400'
                    }`}
                  >
                    <span className="font-mono font-bold text-gray-400">{i + 1}</span>
                    <span className="font-medium">{name ?? '· · ·'}</span>
                    {name && <span className="ml-auto text-gray-400">✕</span>}
                  </button>
                );
              })}
            </section>

            <section className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Tap to place
              </p>
              <div className="flex flex-wrap gap-2">
                {pool.map((name) => (
                  <button
                    key={name}
                    onClick={() => setPlaced([...placed, name])}
                    className="rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-4 py-2 text-[15px] font-medium cursor-pointer active:scale-95 transition-transform"
                  >
                    {name}
                  </button>
                ))}
                {pool.length === 0 && (
                  <p className="text-sm text-gray-400">All placed — hit submit!</p>
                )}
              </div>
            </section>

            <button
              disabled={!complete || busy}
              onClick={onSubmit}
              className="h-12 rounded-full bg-[#d93900] dark:bg-orange-600 text-white font-bold text-base disabled:opacity-40 cursor-pointer transition-opacity"
            >
              {busy ? 'Scoring…' : 'Submit my order'}
            </button>
            <p className="text-center text-xs text-gray-400">
              One scored play per day. Tap a placed item to remove it.
            </p>
          </>
        )}

        {result && (
          <>
            <section className="flex flex-col items-center gap-2 rounded-2xl bg-gray-50 dark:bg-gray-800 p-4">
              <p className="text-4xl font-extrabold">
                {result.total}
                <span className="text-xl text-gray-400">/{result.maxScore}</span>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {result.perfect
                  ? 'PERFECT ORDER! 🎉'
                  : `${result.pairs}/15 pairs in the right relative order`}
                {result.alreadyPlayed ? ' · already played today' : ''}
              </p>
              <p className="text-2xl tracking-[0.2em]">{result.marks.join('')}</p>
              {result.streak > 1 && (
                <p className="text-sm">🔥 {result.streak}-day streak</p>
              )}
              <pre className="w-full whitespace-pre-wrap rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-3 text-[13px] leading-relaxed">
                {result.shareText}
              </pre>
              <button
                onClick={onCopy}
                className="h-11 w-full rounded-full bg-[#d93900] dark:bg-orange-600 text-white font-bold cursor-pointer"
              >
                Copy result — share it in the comments 💬
              </button>
            </section>

            <section className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                The correct order ({daily.unit})
              </p>
              {result.correctOrder.map((item, i) => (
                <div
                  key={item.name}
                  className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 px-3"
                >
                  <span className="font-mono font-bold text-gray-400">{i + 1}</span>
                  <span className="font-medium">{item.name}</span>
                  <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
                    {item.display}
                  </span>
                </div>
              ))}
            </section>
          </>
        )}

        <section className="flex flex-col gap-2 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Today's leaderboard
          </p>
          {board.length === 0 && (
            <p className="text-sm text-gray-400">
              No scores yet — be the first to play today!
            </p>
          )}
          {board.map((entry, i) => (
            <div
              key={`${entry.username}-${i}`}
              className="flex items-center gap-3 px-1 text-[15px]"
            >
              <span className="font-mono text-gray-400 w-6">{i + 1}.</span>
              <span className="font-medium">u/{entry.username}</span>
              <span className="ml-auto font-bold">{entry.score}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
