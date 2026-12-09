// Reads the site's numbers from Cloudflare Web Analytics through the GraphQL Analytics API, in a single request.
// Dataset: rumPageloadEventsAdaptiveGroups, where `count` is page views and `sum.visits` is visits (a page view that
// came from another website or a direct link). Data can be read back about six months.

import { getBook } from "../src/data/books.ts";

const GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";
const HOSTS = ["manantialesdelreino.com", "www.manantialesdelreino.com"];
const DAY_MS = 86_400_000;
const MONTHS = 6;
// Web Analytics keeps about six months (181 days or more); starting no earlier than this never asks for expired data.
const RETENTION_MS = 175 * DAY_MS;
const TOP_COUNTRIES = 15;
const TOP_BOOKS = 10;
const BOOK_PATH = /^\/libros\/([^/]+)\/(?:leer\/)?$/;

/** First day of each of the last MONTHS months (UTC), oldest first; the last one is the current month. */
function monthStarts(now) {
  return Array.from(
    { length: MONTHS },
    (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1 - i), 1)),
  );
}

/** A GraphQL filter literal for the site's pages between two instants. All values are generated here, not input. */
function rangeFilter(from, to) {
  const hosts = HOSTS.map((h) => JSON.stringify(h)).join(", ");
  return `{ requestHost_in: [${hosts}], datetime_geq: "${from.toISOString()}", datetime_lt: "${to.toISOString()}" }`;
}

function buildQuery(accountTag, now) {
  const oldest = new Date(now.getTime() - RETENTION_MS);
  const last30 = rangeFilter(new Date(now.getTime() - 30 * DAY_MS), now);
  const starts = monthStarts(now);
  // One aliased field per month; a month older than the retention starts at the oldest readable instant instead.
  const months = starts
    .map((start, i) => {
      const end = starts[i + 1] ?? now;
      const from = start < oldest ? oldest : start;
      return `m${i}: rumPageloadEventsAdaptiveGroups(limit: 1, filter: ${rangeFilter(from, end)}) { sum { visits } }`;
    })
    .join("\n      ");
  return `{
  viewer {
    accounts(filter: { accountTag: "${accountTag}" }) {
      last30: rumPageloadEventsAdaptiveGroups(limit: 1, filter: ${last30}) { count sum { visits } }
      countries: rumPageloadEventsAdaptiveGroups(limit: ${TOP_COUNTRIES}, orderBy: [sum_visits_DESC], filter: ${last30}) {
        sum { visits }
        dimensions { countryName }
      }
      pages: rumPageloadEventsAdaptiveGroups(limit: 500, orderBy: [count_DESC], filter: ${last30}) {
        count
        dimensions { requestPath }
      }
      ${months}
    }
  }
}`;
}

/** Page views of each book in the last 30 days, adding its page and its online reader, by title. */
function bookViews(pages) {
  const views = new Map();
  for (const page of pages) {
    const slug = BOOK_PATH.exec(page.dimensions.requestPath)?.[1];
    const book = slug && getBook(slug);
    if (!book) continue;
    views.set(book.title, (views.get(book.title) ?? 0) + page.count);
  }
  return [...views]
    .map(([title, count]) => ({ title, views: count }))
    .sort((a, b) => b.views - a.views)
    .slice(0, TOP_BOOKS);
}

/**
 * @param {{ CF_API_TOKEN?: string, CF_ACCOUNT_ID?: string }} env
 * @param {Date} now
 */
export async function loadStats(env, now) {
  if (!env.CF_API_TOKEN || !/^[0-9a-f]{32}$/.test(env.CF_ACCOUNT_ID ?? "")) {
    throw new Error("CF_API_TOKEN or CF_ACCOUNT_ID is missing or malformed");
  }
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${env.CF_API_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query: buildQuery(env.CF_ACCOUNT_ID, now) }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body || body.errors?.length) {
    const detail = body?.errors?.map((e) => e.message).join("; ") || `HTTP ${response.status}`;
    throw new Error(`GraphQL Analytics API: ${detail}`);
  }
  const account = body.data?.viewer?.accounts?.[0];
  if (!account) throw new Error("GraphQL Analytics API: the account was not found");

  const visitsOf = (groups) => groups?.[0]?.sum?.visits ?? 0;
  const months = monthStarts(now).map((start, i) => ({ start, visits: visitsOf(account[`m${i}`]) }));
  // Months before the site had any visit (it moved to Cloudflare in November 2026) are left out.
  const firstWithData = months.findIndex((m) => m.visits > 0);

  return {
    updatedAt: now,
    last30: { visits: visitsOf(account.last30), pageViews: account.last30?.[0]?.count ?? 0 },
    months: firstWithData === -1 ? months.slice(-1) : months.slice(firstWithData),
    countries: (account.countries ?? [])
      .map((group) => ({ country: group.dimensions.countryName, visits: group.sum.visits }))
      .filter((c) => c.visits > 0),
    books: bookViews(account.pages ?? []),
  };
}
