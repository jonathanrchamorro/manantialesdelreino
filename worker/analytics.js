// Reads the site's numbers per day from Cloudflare Web Analytics through the GraphQL Analytics API.
// Dataset: rumPageloadEventsAdaptiveGroups, where `count` is page views and `sum.visits` is visits (a page view that
// came from another website or a direct link). After about a week Cloudflare keeps only a sample of each day, and it may
// also answer a query from a sample when it is busy (avg.sampleInterval above 1 in either case); those numbers are
// estimates, so each day records the largest sample interval of its answers and is marked as sampled when above 1.

import { getBook } from "../src/data/books.ts";

const GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";
const HOSTS = ["manantialesdelreino.com", "www.manantialesdelreino.com"];
const TIMEOUT_MS = 10_000;
// Rows for one month: its days times its countries, or times the site's paths. Far above what this site produces.
const ROWS = 5000;
const BOOK_PATH = /^\/libros\/([^/]+)\/(?:leer\/)?$/;

/**
 * @typedef {{
 *   visits: number,
 *   pageViews: number,
 *   sampled: boolean,
 *   sampleInterval: number,
 *   countries: Record<string, number>,
 *   books: Record<string, number>,
 * }} DaySummary
 * `countries` maps a country code to its visits; `books` maps a book's slug to the views of its page and its reader.
 */

/** @returns {DaySummary} */
export function emptyDay() {
  return { visits: 0, pageViews: 0, sampled: false, sampleInterval: 1, countries: {}, books: {} };
}

/** A GraphQL filter literal for the site's pages between two instants. All values are generated here, not input. */
function rangeFilter(from, to) {
  const hosts = HOSTS.map((h) => JSON.stringify(h)).join(", ");
  return `{ requestHost_in: [${hosts}], datetime_geq: "${from.toISOString()}", datetime_lt: "${to.toISOString()}" }`;
}

/** Three aliased fields per window, all by day: visits and page views, visits per country, page views per path. */
function buildQuery(accountTag, windows) {
  const fields = windows
    .map(({ from, to }, i) => {
      const filter = rangeFilter(from, to);
      return [
        `m${i}d: rumPageloadEventsAdaptiveGroups(limit: 31, filter: ${filter}) { count sum { visits } avg { sampleInterval } dimensions { date } }`,
        `m${i}c: rumPageloadEventsAdaptiveGroups(limit: ${ROWS}, filter: ${filter}) { sum { visits } avg { sampleInterval } dimensions { date countryName } }`,
        `m${i}p: rumPageloadEventsAdaptiveGroups(limit: ${ROWS}, filter: ${filter}) { count avg { sampleInterval } dimensions { date requestPath } }`,
      ].join("\n      ");
    })
    .join("\n      ");
  return `{
  viewer {
    accounts(filter: { accountTag: "${accountTag}" }) {
      ${fields}
    }
  }
}`;
}

/** @returns {Record<string, DaySummary>} the days of one window that had page loads, by "YYYY-MM-DD" */
function daysOf(account, i) {
  const days = {};
  // The day of a row, noting how sampled the row's answer was.
  const day = (group) => {
    const d = (days[String(group.dimensions?.date ?? "")] ??= emptyDay());
    d.sampleInterval = Math.max(d.sampleInterval, Number(group.avg?.sampleInterval) || 1);
    return d;
  };
  for (const group of account[`m${i}d`]) {
    const d = day(group);
    d.visits += group.sum?.visits ?? 0;
    d.pageViews += group.count ?? 0;
  }
  for (const group of account[`m${i}c`]) {
    const visits = group.sum?.visits ?? 0;
    const countries = day(group).countries;
    if (visits <= 0) continue;
    const country = String(group.dimensions?.countryName ?? "");
    countries[country] = (countries[country] ?? 0) + visits;
  }
  for (const group of account[`m${i}p`]) {
    const books = day(group).books;
    const slug = BOOK_PATH.exec(String(group.dimensions?.requestPath ?? ""))?.[1];
    if (!slug || !getBook(slug)) continue;
    books[slug] = (books[slug] ?? 0) + (group.count ?? 0);
  }
  for (const d of Object.values(days)) d.sampled = d.sampleInterval > 1;
  return days;
}

/**
 * Reads the days of each window in a single request.
 * @param {{ CF_API_TOKEN?: string, CF_ACCOUNT_ID?: string }} env
 * @param {{ from: Date, to: Date }[]} windows
 * @returns {Promise<Record<string, DaySummary>[]>}
 */
export async function fetchDays(env, windows) {
  if (!env.CF_API_TOKEN || !/^[0-9a-f]{32}$/.test(env.CF_ACCOUNT_ID ?? "")) {
    throw new Error("CF_API_TOKEN or CF_ACCOUNT_ID is missing or malformed");
  }
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${env.CF_API_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query: buildQuery(env.CF_ACCOUNT_ID, windows) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body || body.errors?.length) {
    const detail =
      body?.errors?.map((e) => e.message).join("; ") || (response.ok ? "the response is not JSON" : `HTTP ${response.status}`);
    throw new Error(`GraphQL Analytics API: ${detail}`);
  }
  const account = body.data?.viewer?.accounts?.[0];
  if (!account) throw new Error("GraphQL Analytics API: the account was not found");
  // A missing field would read as days without visits and could be saved for good, so it is an error instead.
  const missing = windows.flatMap((_, i) => [`m${i}d`, `m${i}c`, `m${i}p`]).filter((alias) => !Array.isArray(account[alias]));
  if (missing.length) throw new Error(`GraphQL Analytics API: incomplete response (${missing.join(", ")})`);
  return windows.map((_, i) => daysOf(account, i));
}
