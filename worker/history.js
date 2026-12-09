// The monthly history behind the stats page. Cloudflare Web Analytics only goes back about six months, so a few hours
// after a month ends its summary is saved in KV (binding STATS, key "month:YYYY-MM") and read from there for good.
// The month in progress is read from Cloudflare and kept in memory for a few minutes.

import { emptySummary, fetchSummaries } from "./analytics.js";

/** The first month with Web Analytics data: the site moved to Cloudflare in November 2026. */
export const FIRST_MONTH = { year: 2026, month: 11 };

const DAY_MS = 86_400_000;
// Cloudflare keeps at least 181 days; a month that starts earlier than this can't be read whole anymore.
const RETENTION_MS = 175 * DAY_MS;
// A finished month is saved once Cloudflare has surely received all of its page loads.
const SETTLE_MS = 6 * 3_600_000;
const FRESH_MS = 10 * 60_000;
const MONTHS_PER_REQUEST = 3;

/** Months still changing ("YYYY-MM" → { at, summary }), cached in this isolate. */
const recent = new Map();

/** @typedef {{ year: number, month: number }} Month month is 1-12 */

/** @param {Month} m */
export const monthKey = (m) => `${m.year}-${String(m.month).padStart(2, "0")}`;
const ordinal = (m) => m.year * 12 + m.month - 1;
const fromOrdinal = (n) => ({ year: Math.floor(n / 12), month: (n % 12) + 1 });

/** @param {Date} now */
export function currentMonth(now) {
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
}

/** @param {Month} m */
export function monthRange(m) {
  return { start: new Date(Date.UTC(m.year, m.month - 1, 1)), end: new Date(Date.UTC(m.year, m.month, 1)) };
}

/** Whether the month can have data: from FIRST_MONTH to the current month. */
export function isAvailable(m, now) {
  return ordinal(m) >= ordinal(FIRST_MONTH) && ordinal(m) <= ordinal(currentMonth(now));
}

const isSettled = (m, now) => now.getTime() >= monthRange(m).end.getTime() + SETTLE_MS;
const isReadable = (m, now) => monthRange(m).start.getTime() >= now.getTime() - RETENTION_MS;

/** Reads the months in `pending` from Cloudflare, a few per request; settled ones are saved in KV. */
async function fetchMonths(env, pending, now, summaries) {
  for (let i = 0; i < pending.length; i += MONTHS_PER_REQUEST) {
    const batch = pending.slice(i, i + MONTHS_PER_REQUEST);
    const windows = batch.map((m) => {
      const { start, end } = monthRange(m);
      return { from: start, to: new Date(Math.min(end.getTime(), now.getTime())) };
    });
    // At the very first instant of a month its window is empty: there is nothing to ask for yet.
    const asked = batch.filter((_, j) => windows[j].to > windows[j].from);
    let fetched = [];
    try {
      fetched = asked.length ? await fetchSummaries(env, windows.filter((w) => w.to > w.from)) : [];
    } catch (error) {
      // A month still changing keeps its last numbers; without them there is nothing honest to show.
      for (const m of asked) {
        const stale = recent.get(monthKey(m));
        if (!stale || isSettled(m, now)) throw error;
        summaries.set(monthKey(m), stale.summary);
        console.error("Stats refresh failed, showing the last numbers:", error instanceof Error ? error.message : error);
      }
      continue;
    }
    for (const m of batch) {
      const j = asked.indexOf(m);
      const summary = j === -1 ? emptySummary() : fetched[j];
      summaries.set(monthKey(m), summary);
      if (isSettled(m, now)) {
        try {
          await env.STATS.put(`month:${monthKey(m)}`, JSON.stringify(summary));
        } catch (error) {
          // The numbers are still good to show; the daily run tries to save the month again.
          console.error(`Saving ${monthKey(m)} failed:`, error instanceof Error ? error.message : error);
        }
      } else {
        recent.set(monthKey(m), { at: now.getTime(), summary });
      }
    }
  }
}

/**
 * Summaries of the given months, by "YYYY-MM": saved ones from KV, the rest from Cloudflare. A month that can no
 * longer be read whole and was never saved is null. Throws when Cloudflare fails and a month has nothing to fall back on.
 * @param {Month[]} months available months (see isAvailable)
 * @param {Date} now
 * @returns {Promise<{ summaries: Map<string, import("./analytics.js").MonthSummary | null>, updatedAt: Date | null }>}
 */
export async function loadMonths(env, months, now) {
  const summaries = new Map();
  const pending = [];
  const saved = await Promise.all(
    months.map((m) => (isSettled(m, now) ? env.STATS.get(`month:${monthKey(m)}`, "json") : null)),
  );
  months.forEach((m, i) => {
    const key = monthKey(m);
    if (isSettled(m, now)) {
      recent.delete(key);
      if (saved[i]) summaries.set(key, saved[i]);
      else if (isReadable(m, now)) pending.push(m);
      else summaries.set(key, null);
      return;
    }
    const hit = recent.get(key);
    if (hit && now.getTime() - hit.at <= FRESH_MS) summaries.set(key, hit.summary);
    else pending.push(m);
  });
  await fetchMonths(env, pending, now, summaries);

  // When the page shows months still changing, it says how fresh they are.
  const times = months.filter((m) => !isSettled(m, now)).map((m) => recent.get(monthKey(m))?.at);
  const updatedAt = times.length && times.every(Boolean) ? new Date(Math.min(...times)) : null;
  return { summaries, updatedAt };
}

/** Saves every finished month Cloudflare can still read whole and KV doesn't have yet. Run daily by the cron trigger. */
export async function saveFinishedMonths(env, now) {
  const months = [];
  for (let n = ordinal(FIRST_MONTH); n < ordinal(currentMonth(now)); n++) {
    const m = fromOrdinal(n);
    if (isSettled(m, now) && isReadable(m, now)) months.push(m);
  }
  const saved = await Promise.all(months.map((m) => env.STATS.get(`month:${monthKey(m)}`)));
  await fetchMonths(
    env,
    months.filter((_, i) => saved[i] === null),
    now,
    new Map(),
  );
}

/** Adds up several months into one summary for a whole year; null when none of them has data. */
export function combine(summaries) {
  const present = summaries.filter(Boolean);
  if (present.length === 0) return null;
  const total = emptySummary();
  const countries = new Map();
  const books = new Map();
  for (const s of present) {
    total.visits += s.visits;
    total.pageViews += s.pageViews;
    for (const c of s.countries) countries.set(c.country, (countries.get(c.country) ?? 0) + c.visits);
    for (const b of s.books) books.set(b.slug, (books.get(b.slug) ?? 0) + b.views);
  }
  total.countries = [...countries].map(([country, visits]) => ({ country, visits }));
  total.books = [...books].map(([slug, views]) => ({ slug, views }));
  return total;
}
