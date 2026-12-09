// Run with: node --test worker/stats.test.mjs
// Exercises the private stats page through the Worker's fetch handler, with the Cloudflare GraphQL API replaced by a
// fake that records the request and returns canned data. The tests run in order: the Worker caches stats in memory,
// so the failure case goes first, while nothing is cached yet.

import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./index.js";

const KEY = "k3y-for-tests-0123456789abcdef";
const ACCOUNT = "0123456789abcdef0123456789abcdef";
const SITE = "https://manantialesdelreino.com";
const NOW = new Date("2026-12-09T15:00:00Z");

const assetsCalls = [];
const env = {
  STATS_KEY: KEY,
  CF_API_TOKEN: "test-token",
  CF_ACCOUNT_ID: ACCOUNT,
  ASSETS: {
    fetch(request) {
      assetsCalls.push(new URL(request.url).pathname);
      return new Response("<h1>404</h1>", { status: 404 });
    },
  },
};

let apiCalls = [];
function fakeApi(body, status = 200) {
  globalThis.fetch = async (url, init) => {
    apiCalls.push({ url: String(url), init });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
}

function get(path, method = "GET") {
  return worker.fetch(new Request(SITE + path, { method }), env);
}

const months = (visits) => Object.fromEntries(visits.map((v, i) => [`m${i}`, [{ sum: { visits: v } }]]));

const SAMPLE = {
  data: {
    viewer: {
      accounts: [
        {
          last30: [{ count: 640, sum: { visits: 210 } }],
          countries: [
            { sum: { visits: 120 }, dimensions: { countryName: "CO" } },
            { sum: { visits: 60 }, dimensions: { countryName: "MX" } },
            { sum: { visits: 0 }, dimensions: { countryName: "US" } },
          ],
          pages: [
            { count: 300, dimensions: { requestPath: "/" } },
            { count: 40, dimensions: { requestPath: "/libros/la-muerte-no-mata/" } },
            { count: 25, dimensions: { requestPath: "/libros/la-muerte-no-mata/leer/" } },
            { count: 50, dimensions: { requestPath: "/libros/el-fantasma-de-sodoma-en-la-cosmovision-revelada/" } },
            { count: 9, dimensions: { requestPath: "/libros/no-existe/" } },
          ],
          // Oldest month first; the site had no data in the first four months.
          ...months([0, 0, 0, 0, 90, 150]),
        },
      ],
    },
  },
};

test("a wrong key, a missing key or another method gets the site's 404 page", async () => {
  for (const [path, method] of [
    ["/estadisticas/wrong/", "GET"],
    ["/estadisticas/", "GET"],
    [`/estadisticas/${KEY}/`, "POST"],
  ]) {
    const response = await get(path, method);
    assert.equal(response.status, 404, `${method} ${path}`);
  }
  assert.deepEqual(assetsCalls, ["/estadisticas/wrong/", "/estadisticas/", `/estadisticas/${KEY}/`]);
});

test("without STATS_KEY configured, even an empty key is refused", async () => {
  const response = await worker.fetch(new Request(`${SITE}/estadisticas/x/`), { ...env, STATS_KEY: undefined });
  assert.equal(response.status, 404);
});

test("when Cloudflare answers with an error, the page says so in Spanish and nothing is cached", async () => {
  apiCalls = [];
  fakeApi({ data: null, errors: [{ message: "not authorized for that account" }] });
  const response = await get(`/estadisticas/${KEY}/`);
  assert.equal(response.status, 503);
  assert.match(await response.text(), /No se pudieron cargar las estadísticas/);
  assert.equal(apiCalls.length, 1);
});

test("the right key shows the stats page, read from Cloudflare with the read-only token", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: NOW.getTime() });
  apiCalls = [];
  fakeApi(SAMPLE);
  const response = await get(`/estadisticas/${KEY}`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  const html = await response.text();

  // One GraphQL request, authenticated with the token, for this account and the site's two hostnames.
  assert.equal(apiCalls.length, 1);
  const { url, init } = apiCalls[0];
  assert.equal(url, "https://api.cloudflare.com/client/v4/graphql");
  assert.equal(init.method, "POST");
  assert.equal(init.headers.authorization, "Bearer test-token");
  const { query } = JSON.parse(init.body);
  assert.match(query, new RegExp(`accountTag: "${ACCOUNT}"`));
  assert.match(query, /requestHost_in: \["manantialesdelreino.com", "www.manantialesdelreino.com"\]/);

  // No window starts before Web Analytics' retention (about six months); the oldest month is clamped.
  const starts = [...query.matchAll(/datetime_geq: "([^"]+)"/g)].map((m) => new Date(m[1]).getTime());
  assert.ok(Math.min(...starts) >= NOW.getTime() - 176 * 86_400_000, "a window starts beyond the retention");

  // Totals of the last 30 days.
  assert.match(html, /<strong>210<\/strong><span>visitas<\/span>/);
  assert.match(html, /<strong>640<\/strong><span>páginas vistas<\/span>/);

  // Months: the empty months before the site had data are left out; the rest are in Spanish, oldest first.
  const monthLabels = [...html.matchAll(/<span class="label">((?:Noviembre|Diciembre|Julio|Agosto)[^<]*)<\/span>/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(monthLabels, ["Noviembre de 2026", "Diciembre de 2026"]);

  // Countries in Spanish with their flag, without the ones with no visits.
  assert.match(html, /🇨🇴 Colombia<\/span>\s*<span class="value">120/);
  assert.match(html, /🇲🇽 México<\/span>\s*<span class="value">60/);
  assert.doesNotMatch(html, /Estados Unidos/);

  // Books by title, adding the book page and online reading; other pages and unknown slugs are ignored.
  const books = [...html.matchAll(/<span class="label">([^<]+)<\/span>\s*<span class="value">(\d+)/g)]
    .map((m) => [m[1], Number(m[2])])
    .filter(([label]) => label === "La muerte no mata" || label.startsWith("El fantasma de Sodoma"));
  assert.deepEqual(books, [
    ["La muerte no mata", 65],
    ["El fantasma de Sodoma en la cosmovisión revelada", 50],
  ]);
  assert.doesNotMatch(html, /no-existe/);

  // The European exclusion of Cloudflare's free Web Analytics is explained on the page.
  assert.match(html, /Europa/);
});

test("reloading within a few minutes reuses the stats instead of querying Cloudflare again", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: NOW.getTime() + 60_000 });
  apiCalls = [];
  const response = await get(`/estadisticas/${KEY}/`);
  assert.equal(response.status, 200);
  assert.equal(apiCalls.length, 0);
});
