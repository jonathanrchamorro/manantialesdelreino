// Run with: node --test worker/stats.test.mjs (Node 22.18 or newer: the Worker imports src/data/books.ts).
// Exercises the private stats page through the Worker's fetch and scheduled handlers. The Cloudflare GraphQL API is
// replaced by a fake that aggregates a small list of page loads, and KV by an in-memory map. The tests run in order:
// the Worker keeps the days it read from Cloudflare in memory for a few minutes, so each test sets the clock.

import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./index.js";

const KEY = "k3y-for-tests-0123456789abcdef";
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const SITE = "https://manantialesdelreino.com";
const PAGE = `/estadisticas/${KEY}/`;
const NOW = Date.parse("2026-12-09T15:00:00Z");
const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const FANTASMA = "/libros/el-fantasma-de-sodoma-en-la-cosmovision-revelada/";
// Page loads the fake API aggregates. Expected sums, by hand:
// November 2026: 5 visits, 10 page views; CO 3, MX 2; "La muerte no mata" 4 views. Cloudflare had already sampled it.
// December 2026 (to the 9th): 7 visits, 17 page views; CO 5, PE 2 (US has views but no visits);
//   days 2 → 1, 3 → 4, 8 → 2; "La muerte no mata" 5 + 3 = 8 (reader and book page), "El fantasma..." 7.
const EVENTS = [
  { date: "2026-11-25", country: "CO", path: "/libros/la-muerte-no-mata/", views: 4, visits: 3, sampled: true },
  { date: "2026-11-28", country: "MX", path: "/", views: 6, visits: 2, sampled: true },
  { date: "2026-12-02", country: "CO", path: "/libros/la-muerte-no-mata/leer/", views: 5, visits: 1 },
  { date: "2026-12-03", country: "CO", path: FANTASMA, views: 7, visits: 4 },
  { date: "2026-12-08", country: "US", path: "/", views: 2, visits: 0 },
  { date: "2026-12-08", country: "PE", path: "/libros/la-muerte-no-mata/", views: 3, visits: 2 },
];
const DIMENSION_OF = { date: "date", countryName: "country", requestPath: "path" };

function makeKv() {
  const store = new Map();
  return {
    store,
    async get(key, type) {
      const value = store.get(key) ?? null;
      return value !== null && type === "json" ? JSON.parse(value) : value;
    },
    async put(key, value) {
      store.set(key, value);
    },
  };
}

function makeEnv(overrides = {}) {
  return {
    STATS_KEY: KEY,
    CF_API_TOKEN: "test-token",
    CF_ACCOUNT_ID: ACCOUNT,
    STATS: makeKv(),
    ASSETS: { fetch: () => new Response("<h1>404</h1>", { status: 404 }) },
    ...overrides,
  };
}

let apiCalls = [];
let apiFails = false;
// When true, the fake answers the per-country and per-path fields with a sample, as Cloudflare sometimes does under load.
let breakdownSampled = false;

/**
 * Answers each aliased rumPageloadEventsAdaptiveGroups field by aggregating EVENTS inside its datetime window, grouped
 * by the field's dimensions, with Cloudflare's sample interval (10 for sampled days) when the field asks for it.
 */
function answer(query) {
  const account = {};
  const fields = [...query.matchAll(/(\w+): rumPageloadEventsAdaptiveGroups\(/g)];
  fields.forEach((field, i) => {
    const chunk = query.slice(field.index, fields[i + 1]?.index ?? query.length);
    const from = Date.parse(/datetime_geq: "([^"]+)"/.exec(chunk)[1]);
    const to = Date.parse(/datetime_lt: "([^"]+)"/.exec(chunk)[1]);
    const dimensions = /dimensions \{ ([\w ]+) \}/.exec(chunk)?.[1].trim().split(/\s+/) ?? [];
    const withInterval = chunk.includes("avg { sampleInterval }");
    const groups = new Map();
    for (const e of EVENTS) {
      const time = Date.parse(`${e.date}T12:00:00Z`);
      if (time < from || time >= to) continue;
      const values = Object.fromEntries(dimensions.map((d) => [d, e[DIMENSION_OF[d]]]));
      const key = JSON.stringify(values);
      const group = groups.get(key) ?? {
        count: 0,
        sum: { visits: 0 },
        dimensions: values,
        ...(withInterval && {
          avg: { sampleInterval: e.sampled || (breakdownSampled && dimensions.length > 1) ? 10 : 1 },
        }),
      };
      group.count += e.views;
      group.sum.visits += e.visits;
      groups.set(key, group);
    }
    account[field[1]] = [...groups.values()];
  });
  return { data: { viewer: { accounts: [account] } } };
}

globalThis.fetch = async (url, init) => {
  apiCalls.push({ url: String(url), init, query: JSON.parse(init.body).query });
  if (apiFails) return new Response(JSON.stringify({ errors: [{ message: "rate limiter budget depleted" }] }), { status: 429 });
  return Response.json(answer(JSON.parse(init.body).query));
};

function at(t, time) {
  t.mock.timers.reset();
  t.mock.timers.enable({ apis: ["Date"], now: time });
  apiCalls = [];
}

async function page(env, query = "") {
  const response = await worker.fetch(new Request(SITE + PAGE + query), env);
  return { response, html: await response.text() };
}

/** The month columns of the year chart: { "2026-11": 5, ... }, with null for months without data. */
function monthBars(html) {
  return Object.fromEntries(
    [...html.matchAll(/data-month="(\d{4}-\d{2})"(?: data-visits="(\d+)")?/g)].map((m) => [m[1], m[2] ? Number(m[2]) : null]),
  );
}
const dayBars = (html) =>
  Object.fromEntries([...html.matchAll(/data-day="(\d{4}-\d{2}-\d{2})" data-visits="(\d+)"/g)].map((m) => [m[1], Number(m[2])]));
const total = (html, name) => Number(new RegExp(`data-total="${name}">([\\d.]+)<`).exec(html)?.[1].replace(/\./g, ""));
/** Visits and page views a saved month record adds up to. */
function recordTotals(store, month) {
  const days = Object.values(JSON.parse(store.get(`month:${month}`)).days);
  return [days.reduce((n, d) => n + d.visits, 0), days.reduce((n, d) => n + d.pageViews, 0)];
}
const savedDays = (store, month) => Object.keys(JSON.parse(store.get(`month:${month}`)).days).sort();
const cron = (env, time) => worker.scheduled({ scheduledTime: time, cron: "17 * * * *" }, env, { waitUntil() {} });
const listItems = (html, section) => {
  const part = html.split(`id="${section}"`)[1]?.split("</section>")[0] ?? "";
  return [...part.matchAll(/<span class="label">([^<]+)<\/span>\s*<span class="value">([\d.]+)/g)].map((m) => [m[1], Number(m[2])]);
};

test("a wrong key, a missing key or another method gets the site's 404 page", async () => {
  const env = makeEnv();
  for (const [path, method] of [
    ["/estadisticas/wrong/", "GET"],
    ["/estadisticas/", "GET"],
    [PAGE, "POST"],
  ]) {
    const response = await worker.fetch(new Request(SITE + path, { method }), env);
    assert.equal(response.status, 404, `${method} ${path}`);
  }
  const unset = await worker.fetch(new Request(`${SITE}/estadisticas/x/`), makeEnv({ STATS_KEY: undefined }));
  assert.equal(unset.status, 404);
});

test("when Cloudflare fails and nothing is cached, the page says so in Spanish and saves nothing", async (t) => {
  at(t, NOW);
  apiFails = true;
  const env = makeEnv();
  const { response, html } = await page(env);
  apiFails = false;
  assert.equal(response.status, 503);
  assert.match(html, /No se pudieron cargar las estadísticas/);
  assert.equal(env.STATS.store.size, 0);
});

let env;
test("before any day is saved, the page reads everything from Cloudflare in one request", async (t) => {
  at(t, NOW);
  env = makeEnv();
  const { response, html } = await page(env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  // no-transform keeps Cloudflare from adding its analytics beacon, so Arcadio's own visits aren't counted.
  assert.equal(response.headers.get("cache-control"), "private, no-store, no-transform");

  // One request reads with the token, for this account and the site's hostnames, and gives up after a timeout.
  assert.equal(apiCalls.length, 1);
  const call = apiCalls[0];
  assert.equal(call.url, "https://api.cloudflare.com/client/v4/graphql");
  assert.equal(call.init.headers.authorization, "Bearer test-token");
  assert.ok(call.init.signal instanceof AbortSignal);
  assert.match(call.query, new RegExp(`accountTag: "${ACCOUNT}"`));
  assert.match(call.query, /requestHost_in: \["manantialesdelreino.com", "www.manantialesdelreino.com"\]/);

  // Year chart: months before the site had analytics and future months have no data; Nov and Dec have their visits.
  const bars = monthBars(html);
  assert.equal(Object.keys(bars).length, 12);
  assert.deepEqual([bars["2026-10"], bars["2026-11"], bars["2026-12"]], [null, 5, 7]);
  // December is selected: its totals, its days, its countries and its books.
  assert.match(html, /<option value="12" selected>Diciembre<\/option>/);
  assert.equal(total(html, "visits"), 7);
  assert.equal(total(html, "pageViews"), 17);
  assert.equal(dayBars(html)["2026-12-03"], 4);
  assert.equal(Object.keys(dayBars(html)).length, 31);
  assert.deepEqual(listItems(html, "paises"), [
    ["🇨🇴 Colombia", 5],
    ["🇵🇪 Perú", 2],
  ]);
  assert.deepEqual(listItems(html, "libros"), [
    ["La muerte no mata", 8],
    ["El fantasma de Sodoma en la cosmovisión revelada", 7],
  ]);
  assert.doesNotMatch(html, /aproximados/);
  // Only the scheduled run saves.
  assert.equal(env.STATS.store.size, 0);
});

test("the scheduled run saves every finished day, so the page then asks Cloudflare only for today", async (t) => {
  at(t, NOW);
  await cron(env, NOW);
  assert.deepEqual(savedDays(env.STATS.store, "2026-11"), [
    "2026-11-24",
    "2026-11-25",
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
    "2026-11-29",
    "2026-11-30",
  ]);
  assert.equal(savedDays(env.STATS.store, "2026-12").length, 8, "December 1 to 8; the 9th isn't over");
  assert.deepEqual(recordTotals(env.STATS.store, "2026-12"), [7, 17]);

  at(t, NOW + MINUTE);
  const { html } = await page(env);
  assert.equal(apiCalls.length, 1);
  assert.match(apiCalls[0].query, /datetime_geq: "2026-12-09T00:00:00.000Z"/);
  assert.doesNotMatch(apiCalls[0].query, /2026-11|2026-12-01/);
  assert.equal(total(html, "visits"), 7);
  assert.equal(total(html, "pageViews"), 17);
});

test("choosing November reads its saved days only, and says some of them are approximate", async (t) => {
  at(t, NOW + 2 * MINUTE);
  const { html } = await page(env, "?anio=2026&mes=11");
  assert.equal(apiCalls.length, 0);
  assert.match(html, /<option value="11" selected>Noviembre<\/option>/);
  assert.equal(total(html, "visits"), 5);
  assert.equal(total(html, "pageViews"), 10);
  assert.deepEqual(listItems(html, "paises"), [
    ["🇨🇴 Colombia", 3],
    ["🇲🇽 México", 2],
  ]);
  assert.deepEqual(listItems(html, "libros"), [["La muerte no mata", 4]]);
  assert.equal(Object.keys(dayBars(html)).length, 30);
  assert.match(html, /aproximados/);
});

test("the whole year adds up its months, countries and books, and shows no day chart", async (t) => {
  at(t, NOW + 3 * MINUTE);
  const { html } = await page(env, "?anio=2026&mes=todo");
  assert.equal(apiCalls.length, 0);
  assert.match(html, /<option value="todo" selected>Todo el año<\/option>/);
  assert.equal(total(html, "visits"), 12);
  assert.equal(total(html, "pageViews"), 27);
  assert.deepEqual(listItems(html, "paises"), [
    ["🇨🇴 Colombia", 8],
    ["🇲🇽 México", 2],
    ["🇵🇪 Perú", 2],
  ]);
  assert.deepEqual(listItems(html, "libros"), [
    ["La muerte no mata", 12],
    ["El fantasma de Sodoma en la cosmovisión revelada", 7],
  ]);
  assert.deepEqual(dayBars(html), {});
});

test("an unknown year or month falls back to the current month", async (t) => {
  at(t, NOW + 4 * MINUTE);
  for (const query of ["?anio=1999&mes=13", "?anio=2026&mes=3", "?anio=abc", "?mes=%00", "?anio=2026&mes=1e1"]) {
    const { response, html } = await page(env, query);
    assert.equal(response.status, 200, query);
    assert.match(html, /<option value="12" selected>Diciembre<\/option>/, query);
  }
  assert.equal(apiCalls.length, 0);
});

test("today is refreshed after ten minutes, and if that fails the last numbers stay", async (t) => {
  at(t, NOW + 12 * MINUTE);
  await page(env);
  assert.equal(apiCalls.length, 1, "refreshes today");

  at(t, NOW + 23 * MINUTE);
  apiFails = true;
  const { response, html } = await page(env);
  apiFails = false;
  assert.equal(apiCalls.length, 1, "tries again");
  assert.equal(response.status, 200);
  assert.equal(total(html, "visits"), 7);
});

test("days older than Cloudflare's retention are never asked for; unsaved months show no data", async (t) => {
  const later = Date.parse("2027-08-31T10:00:00Z");
  at(t, later);
  const fresh = makeEnv();
  const { html } = await page(fresh);
  assert.ok(apiCalls.length > 0);
  for (const call of apiCalls) {
    for (const m of call.query.matchAll(/datetime_geq: "([^"]+)"/g)) {
      assert.ok(Date.parse(m[1]) >= later - 176 * DAY, `asks for ${m[1]}`);
    }
  }
  // February can't be read anymore; from March 10 on it can.
  const bars = monthBars(html);
  assert.deepEqual([bars["2027-02"], bars["2027-03"], bars["2027-04"], bars["2027-08"]], [null, 0, 0, 0]);

  const { html: lastYear } = await page(fresh, "?anio=2026&mes=todo");
  assert.deepEqual([monthBars(lastYear)["2026-11"], monthBars(lastYear)["2026-12"]], [null, null]);
});

test("each scheduled run saves only the days that are missing", async (t) => {
  const firstOfJanuary = Date.parse("2027-01-01T12:00:00Z");
  at(t, firstOfJanuary);
  const fresh = makeEnv();
  await cron(fresh, firstOfJanuary);
  assert.deepEqual([...fresh.STATS.store.keys()].sort(), ["month:2026-11", "month:2026-12"]);
  assert.equal(savedDays(fresh.STATS.store, "2026-12").length, 31);
  assert.deepEqual(recordTotals(fresh.STATS.store, "2026-12"), [7, 17]);

  at(t, firstOfJanuary + DAY);
  await cron(fresh, firstOfJanuary + DAY);
  assert.equal(apiCalls.length, 1);
  assert.match(apiCalls[0].query, /datetime_geq: "2027-01-01T00:00:00.000Z", datetime_lt: "2027-01-02T00:00:00.000Z"/);
  assert.deepEqual(savedDays(fresh.STATS.store, "2027-01"), ["2027-01-01"]);

  at(t, firstOfJanuary + DAY + MINUTE);
  await cron(fresh, firstOfJanuary + DAY + MINUTE);
  assert.equal(apiCalls.length, 0);
});

test("a country name that isn't text doesn't break the page", async (t) => {
  at(t, Date.parse("2027-05-10T12:00:00Z"));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const body = answer(JSON.parse(init.body).query);
    const account = body.data.viewer.accounts[0];
    for (const alias of Object.keys(account).filter((a) => a.endsWith("c"))) {
      account[alias] = [{ sum: { visits: 1 }, dimensions: { date: "2027-05-02", countryName: 57 } }];
    }
    return Response.json(body);
  };
  try {
    const { response, html } = await page(makeEnv());
    assert.equal(response.status, 200);
    assert.match(html, /<span class="label">57<\/span>/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("month 0 or 13 isn't a month: it falls back to the current month", async (t) => {
  at(t, Date.parse("2027-02-10T12:01:00Z"));
  const fresh = makeEnv();
  for (const query of ["?anio=2026&mes=13", "?anio=2027&mes=0", "?anio=2027&mes=00"]) {
    const { html } = await page(fresh, query);
    assert.match(html, /<option value="2" selected>Febrero<\/option>/, query);
  }
});

test("an incomplete answer from Cloudflare is an error, and no day is saved from it", async (t) => {
  // A date no other test has read, so there are no earlier numbers to fall back on.
  at(t, Date.parse("2028-03-10T12:00:00Z"));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ data: { viewer: { accounts: [{}] } } });
  const fresh = makeEnv();
  try {
    const { response } = await page(fresh);
    assert.equal(response.status, 503);
    await assert.rejects(cron(fresh, Date.parse("2028-03-10T12:00:00Z")), /incomplete response/);
    assert.equal(fresh.STATS.store.size, 0);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("a day Cloudflare answered with a sample is saved again while it can still come back complete", async (t) => {
  const fresh = makeEnv();
  at(t, NOW);
  breakdownSampled = true;
  try {
    await cron(fresh, NOW);
  } finally {
    breakdownSampled = false;
  }
  const december = () => JSON.parse(fresh.STATS.store.get("month:2026-12")).days;
  assert.equal(december()["2026-12-03"].sampled, true);

  // An hour later the answer is complete: the sampled December days (2 to 8) are read again; November's sampled days
  // are more than ten days old and stay as they are.
  at(t, NOW + HOUR);
  await cron(fresh, NOW + HOUR);
  assert.equal(apiCalls.length, 1);
  assert.match(apiCalls[0].query, /datetime_geq: "2026-12-02T00:00:00.000Z", datetime_lt: "2026-12-09T00:00:00.000Z"/);
  assert.doesNotMatch(apiCalls[0].query, /2026-11/);
  assert.equal(december()["2026-12-03"].sampled, false);
  assert.deepEqual(december()["2026-12-03"].countries, { CO: 4 });
  assert.deepEqual(recordTotals(fresh.STATS.store, "2026-12"), [7, 17]);

  // Complete days are not read again, nor sampled days too old to improve (November 25 and 28).
  at(t, NOW + 2 * HOUR);
  await cron(fresh, NOW + 2 * HOUR);
  assert.equal(apiCalls.length, 0);
  assert.equal(JSON.parse(fresh.STATS.store.get("month:2026-11")).days["2026-11-25"].sampled, true);
});

test("days saved before the sample check are read again while they are recent", async (t) => {
  const fresh = makeEnv();
  // A December record as the first version saved it: no sample interval, and the countries lost to a sample.
  const old = { days: { "2026-12-03": { visits: 4, pageViews: 7, sampled: false, countries: {}, books: {} } } };
  fresh.STATS.store.set("month:2026-12", JSON.stringify(old));
  at(t, NOW);
  await cron(fresh, NOW);
  assert.deepEqual(JSON.parse(fresh.STATS.store.get("month:2026-12")).days["2026-12-03"].countries, { CO: 4 });
});

test("when Cloudflare fails on a fresh start, the page shows the saved days and says the latest are missing", async (t) => {
  // A month no other test has read, so there are no earlier numbers in memory to fall back on.
  at(t, Date.parse("2028-05-20T15:00:00Z"));
  const fresh = makeEnv();
  const saved = { visits: 3, pageViews: 4, sampled: false, sampleInterval: 1, countries: { CO: 3 }, books: {} };
  fresh.STATS.store.set("month:2028-05", JSON.stringify({ days: { "2028-05-10": saved } }));
  apiFails = true;
  try {
    const month = await page(fresh);
    assert.equal(month.response.status, 200);
    assert.equal(total(month.html, "visits"), 3);
    assert.equal(listItems(month.html, "paises").length, 1);
    assert.match(month.html, /Cloudflare no respondió/);
    assert.doesNotMatch(month.html, /Actualizado el/);

    // In the whole year, months without saved days show no data instead of zeros.
    const year = await page(fresh, "?anio=2028&mes=todo");
    assert.equal(year.response.status, 200);
    assert.equal(monthBars(year.html)["2028-05"], 3);
    assert.equal(monthBars(year.html)["2028-04"], null);
  } finally {
    apiFails = false;
  }
  assert.equal(fresh.STATS.store.size, 1);

  // Once Cloudflare answers again, the notice goes away.
  const again = await page(fresh);
  assert.equal(again.response.status, 200);
  assert.doesNotMatch(again.html, /Cloudflare no respondió/);
});
