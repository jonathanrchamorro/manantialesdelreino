// The history behind the stats page. Cloudflare Web Analytics keeps about six months, and after about a week it keeps
// only a sample of each day (one page load in ten), which ruins small numbers such as countries. So an hourly cron saves
// every finished day while it is still complete, in KV (binding STATS): one record per month, key "month:YYYY-MM",
// holding its days. Days not saved yet, such as today, are read from Cloudflare and kept in memory for a few minutes.
// Only the cron writes to KV.

import { emptyDay, fetchDays } from "./analytics.js";

/** The first month with Web Analytics data: the site moved to Cloudflare in November 2026. */
export const FIRST_MONTH = { year: 2026, month: 11 };
/** Web Analytics has data from this day on. */
const FIRST_DAY = "2026-11-24";

const DAY_MS = 86_400_000;
// Cloudflare keeps at least 181 days; a day that starts earlier than this may already be gone.
const RETENTION_MS = 175 * DAY_MS;
// A finished day is saved once Cloudflare has surely received all of its page loads.
const SETTLE_MS = 6 * 3_600_000;
// Cloudflare keeps a day complete for about nine days. Until a day is this old, a saved day that came from a sample (or
// was saved before sample intervals were recorded) is read again, in case the next answer is complete.
const RETRY_MS = 10 * DAY_MS;
const FRESH_MS = 10 * 60_000;
const MONTHS_PER_REQUEST = 3;

/** Days read from Cloudflare, by month ("YYYY-MM" → { at, from, days }), cached in this isolate. */
const recent = new Map();

/** @typedef {{ year: number, month: number }} Month month is 1-12 */
/** @typedef {{ days: Record<string, import("./analytics.js").DaySummary> }} MonthRecord what KV holds per month */
/**
 * @typedef {{
 *   visits: number,
 *   pageViews: number,
 *   sampled: boolean,
 *   days: Record<string, number>,
 *   countries: { country: string, visits: number }[],
 *   books: { slug: string, views: number }[],
 * }} MonthSummary what the page shows for a month (or, added up, for a year); `days` holds each day's visits
 */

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

const dayStart = (day) => Date.parse(`${day}T00:00:00Z`);
const isReadable = (day, now) => dayStart(day) >= now.getTime() - RETENTION_MS;
const isSettled = (day, now) => now.getTime() >= dayStart(day) + DAY_MS + SETTLE_MS;
const isExact = (saved) => saved?.sampleInterval === 1;
/** A finished day Cloudflare can still read, not saved yet or saved from a sample that may still improve. */
const needsSaving = (record, day, now) =>
  isSettled(day, now) &&
  isReadable(day, now) &&
  (!record.days[day] || (!isExact(record.days[day]) && now.getTime() < dayStart(day) + RETRY_MS));

/** The days of a month that can have data by `now` (from FIRST_DAY to today), as "YYYY-MM-DD". */
function daysOf(m, now) {
  const { start, end } = monthRange(m);
  const days = [];
  for (let t = start.getTime(); t < end.getTime() && t <= now.getTime(); t += DAY_MS) {
    const day = new Date(t).toISOString().slice(0, 10);
    if (day >= FIRST_DAY) days.push(day);
  }
  return days;
}

/** @returns {Promise<MonthRecord>} */
async function readRecord(env, m) {
  return (await env.STATS.get(`month:${monthKey(m)}`, "json")) ?? { days: {} };
}

/** Reads the requested windows from Cloudflare, a few months per request. */
async function fetchWindows(env, requests) {
  const result = [];
  for (let i = 0; i < requests.length; i += MONTHS_PER_REQUEST) {
    result.push(...(await fetchDays(env, requests.slice(i, i + MONTHS_PER_REQUEST))));
  }
  return result;
}

/** @returns {MonthSummary} a month's totals, days, countries and books, added up from its days */
function summarize(days) {
  const summary = { visits: 0, pageViews: 0, sampled: false, days: {}, countries: [], books: [] };
  const countries = new Map();
  const books = new Map();
  for (const [date, day] of Object.entries(days)) {
    summary.visits += day.visits;
    summary.pageViews += day.pageViews;
    summary.sampled ||= day.sampled;
    summary.days[date] = day.visits;
    for (const [country, visits] of Object.entries(day.countries)) countries.set(country, (countries.get(country) ?? 0) + visits);
    for (const [slug, views] of Object.entries(day.books)) books.set(slug, (books.get(slug) ?? 0) + views);
  }
  summary.countries = [...countries].map(([country, visits]) => ({ country, visits }));
  summary.books = [...books].map(([slug, views]) => ({ slug, views }));
  return summary;
}

/**
 * Summaries of the given months, by "YYYY-MM": saved days from KV plus the rest from Cloudflare. A month with no saved
 * day and none Cloudflare can still read is null. When Cloudflare fails, a month keeps the last numbers read in this
 * isolate or, without them, only its saved days (`incomplete` is then true); it throws only when no month has any.
 * @param {Month[]} months available months (see isAvailable)
 * @param {Date} now
 * @returns {Promise<{ summaries: Map<string, MonthSummary | null>, updatedAt: Date | null, incomplete: boolean }>}
 */
export async function loadMonths(env, months, now) {
  const records = await Promise.all(months.map((m) => readRecord(env, m)));
  const live = new Map();
  const wanted = [];
  // Months whose unsaved days Cloudflare didn't answer for, with no earlier numbers to use instead.
  const unread = new Set();
  let failure = null;
  months.forEach((m, i) => {
    const key = monthKey(m);
    const unsaved = daysOf(m, now).filter((day) => !records[i].days[day] && isReadable(day, now));
    if (unsaved.length === 0) return;
    const from = unsaved[0];
    const to = Math.min(monthRange(m).end.getTime(), now.getTime());
    // At the very first instant of a day its window is empty: there is nothing to ask for yet.
    if (dayStart(from) >= to) return;
    const hit = recent.get(key);
    const age = hit ? now.getTime() - hit.at : -1;
    if (hit && hit.from === from && age >= 0 && age <= FRESH_MS) {
      live.set(key, hit);
    } else {
      wanted.push({ key, from, window: { from: new Date(dayStart(from)), to: new Date(to) } });
    }
  });

  try {
    const fetched = await fetchWindows(
      env,
      wanted.map((w) => w.window),
    );
    wanted.forEach((w, j) => {
      const entry = { at: now.getTime(), from: w.from, days: fetched[j] };
      recent.set(w.key, entry);
      live.set(w.key, entry);
    });
  } catch (error) {
    // Days already read keep their last numbers; months without them show only their saved days.
    for (const w of wanted) {
      const stale = recent.get(w.key);
      if (stale) live.set(w.key, stale);
      else unread.add(w.key);
    }
    failure = error;
    console.error("Stats refresh failed, showing the last numbers:", error instanceof Error ? error.message : error);
  }

  const summaries = new Map();
  months.forEach((m, i) => {
    const key = monthKey(m);
    const saved = daysOf(m, now).some((day) => records[i].days[day]);
    const known = saved || (!unread.has(key) && daysOf(m, now).some((day) => isReadable(day, now)));
    // Saved days win over the same days read again from Cloudflare.
    summaries.set(key, known ? summarize({ ...live.get(key)?.days, ...records[i].days }) : null);
  });
  // Without saved days or earlier numbers for any month there is nothing honest to show.
  if (unread.size && ![...summaries.values()].some(Boolean)) throw failure;
  const times = [...live.values()].map((entry) => entry.at);
  return { summaries, updatedAt: times.length ? new Date(Math.min(...times)) : null, incomplete: unread.size > 0 };
}

/**
 * Saves every finished day Cloudflare can still read and KV doesn't have yet, and saves again recent days that came from
 * a sample. Run every hour by the cron trigger.
 */
export async function saveFinishedDays(env, now) {
  const months = [];
  for (let n = ordinal(FIRST_MONTH); n <= ordinal(currentMonth(now)); n++) months.push(fromOrdinal(n));
  const candidates = months.filter((m) => daysOf(m, now).some((day) => isSettled(day, now) && isReadable(day, now)));
  const records = await Promise.all(candidates.map((m) => readRecord(env, m)));
  const pending = [];
  candidates.forEach((m, i) => {
    const missing = daysOf(m, now).filter((day) => needsSaving(records[i], day, now));
    if (missing.length === 0) return;
    const from = new Date(dayStart(missing[0]));
    const to = new Date(dayStart(missing[missing.length - 1]) + DAY_MS);
    pending.push({ m, missing, record: records[i], window: { from, to } });
  });

  const fetched = await fetchWindows(
    env,
    pending.map((p) => p.window),
  );
  for (const [j, p] of pending.entries()) {
    // A day without page loads has no rows, and is saved as a day without visits.
    for (const day of p.missing) p.record.days[day] = fetched[j][day] ?? emptyDay();
    await env.STATS.put(`month:${monthKey(p.m)}`, JSON.stringify(p.record));
  }
}

/** Adds up several months into one summary for a whole year; null when none of them has data. */
export function combine(summaries) {
  const present = summaries.filter(Boolean);
  if (present.length === 0) return null;
  const total = { visits: 0, pageViews: 0, sampled: false, days: {}, countries: [], books: [] };
  const countries = new Map();
  const books = new Map();
  for (const s of present) {
    total.visits += s.visits;
    total.pageViews += s.pageViews;
    total.sampled ||= s.sampled;
    for (const c of s.countries) countries.set(c.country, (countries.get(c.country) ?? 0) + c.visits);
    for (const b of s.books) books.set(b.slug, (books.get(b.slug) ?? 0) + b.views);
  }
  total.countries = [...countries].map(([country, visits]) => ({ country, visits }));
  total.books = [...books].map(([slug, views]) => ({ slug, views }));
  return total;
}
