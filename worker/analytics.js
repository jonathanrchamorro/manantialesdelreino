// Reads monthly summaries of the site from Cloudflare Web Analytics through the GraphQL Analytics API.
// Dataset: rumPageloadEventsAdaptiveGroups, where `count` is page views and `sum.visits` is visits (a page view that
// came from another website or a direct link). Cloudflare keeps about six months; history.js saves finished months.

import { getBook } from "../src/data/books.ts";

const GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";
const HOSTS = ["manantialesdelreino.com", "www.manantialesdelreino.com"];
const TIMEOUT_MS = 10_000;
// Enough for the page's top 15 in a single month and for a fair yearly total when months are added up.
const COUNTRIES_KEPT = 50;
const PATHS_READ = 500;
const BOOK_PATH = /^\/libros\/([^/]+)\/(?:leer\/)?$/;

/**
 * @typedef {{
 *   visits: number,
 *   pageViews: number,
 *   days: Record<string, number>,
 *   countries: { country: string, visits: number }[],
 *   books: { slug: string, views: number }[],
 * }} MonthSummary
 * `days` maps each UTC date ("2026-12-03") to its visits; `books` adds each book's page and its online reader.
 */

/** @returns {MonthSummary} */
export function emptySummary() {
  return { visits: 0, pageViews: 0, days: {}, countries: [], books: [] };
}

/** A GraphQL filter literal for the site's pages between two instants. All values are generated here, not input. */
function rangeFilter(from, to) {
  const hosts = HOSTS.map((h) => JSON.stringify(h)).join(", ");
  return `{ requestHost_in: [${hosts}], datetime_geq: "${from.toISOString()}", datetime_lt: "${to.toISOString()}" }`;
}

/** Three aliased fields per window: visits and page views per day, visits per country, page views per path. */
function buildQuery(accountTag, windows) {
  const fields = windows
    .map(({ from, to }, i) => {
      const filter = rangeFilter(from, to);
      return [
        `m${i}d: rumPageloadEventsAdaptiveGroups(limit: 31, filter: ${filter}) { count sum { visits } dimensions { date } }`,
        `m${i}c: rumPageloadEventsAdaptiveGroups(limit: ${COUNTRIES_KEPT}, orderBy: [sum_visits_DESC], filter: ${filter}) { sum { visits } dimensions { countryName } }`,
        `m${i}p: rumPageloadEventsAdaptiveGroups(limit: ${PATHS_READ}, orderBy: [count_DESC], filter: ${filter}) { count dimensions { requestPath } }`,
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

/** Page views of each book, adding its page and its online reader. Paths that aren't a known book are left out. */
function bookViews(groups) {
  const views = new Map();
  for (const group of groups) {
    const slug = BOOK_PATH.exec(String(group.dimensions?.requestPath ?? ""))?.[1];
    if (!slug || !getBook(slug)) continue;
    views.set(slug, (views.get(slug) ?? 0) + (group.count ?? 0));
  }
  return [...views].map(([slug, count]) => ({ slug, views: count }));
}

/** @returns {MonthSummary} */
function summarize(account, i) {
  const summary = emptySummary();
  for (const group of account[`m${i}d`] ?? []) {
    const visits = group.sum?.visits ?? 0;
    const date = String(group.dimensions?.date ?? "");
    summary.days[date] = (summary.days[date] ?? 0) + visits;
    summary.visits += visits;
    summary.pageViews += group.count ?? 0;
  }
  summary.countries = (account[`m${i}c`] ?? [])
    .map((group) => ({ country: String(group.dimensions?.countryName ?? ""), visits: group.sum?.visits ?? 0 }))
    .filter((c) => c.visits > 0);
  summary.books = bookViews(account[`m${i}p`] ?? []);
  return summary;
}

/**
 * Reads one summary per window in a single request.
 * @param {{ CF_API_TOKEN?: string, CF_ACCOUNT_ID?: string }} env
 * @param {{ from: Date, to: Date }[]} windows
 * @returns {Promise<MonthSummary[]>}
 */
export async function fetchSummaries(env, windows) {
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
  // A missing field would read as a month without visits and could be saved for good, so it is an error instead.
  const missing = windows.flatMap((_, i) => [`m${i}d`, `m${i}c`, `m${i}p`]).filter((alias) => !Array.isArray(account[alias]));
  if (missing.length) throw new Error(`GraphQL Analytics API: incomplete response (${missing.join(", ")})`);
  return windows.map((_, i) => summarize(account, i));
}
