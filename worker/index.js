// The site is static assets; this Worker runs only for /estadisticas/* (see run_worker_first in wrangler.jsonc).
// It serves Arcadio's private stats page at /estadisticas/<STATS_KEY>/ and answers anything else there with the
// site's normal 404 page, so a wrong link looks like any missing page. An hourly cron trigger saves finished days.
//
// Secrets (set with `wrangler secret put`): STATS_KEY, the secret part of the link; CF_API_TOKEN, a Cloudflare API
// token that can only read account analytics. Variable: CF_ACCOUNT_ID. KV namespace: STATS, the monthly history.

import { FIRST_MONTH, currentMonth, isAvailable, loadMonths, monthKey, saveFinishedDays } from "./history.js";
import { renderStatsPage, renderUnavailablePage } from "./page.js";

const STATS_PATH = /^\/estadisticas\/([^/]+)\/?$/;

async function sha256(text) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
}

/** Compares the key from the link with STATS_KEY in constant time; hashing first makes both sides the same length. */
async function keyMatches(candidate, secret) {
  if (!secret) return false;
  const [a, b] = (await Promise.all([sha256(candidate), sha256(secret)])).map((d) => new Uint8Array(d));
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function htmlResponse(html, status) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      // no-transform also keeps Cloudflare from adding its analytics beacon, so viewing the stats isn't a visit.
      "cache-control": "private, no-store, no-transform",
      "x-robots-tag": "noindex, nofollow",
      "referrer-policy": "no-referrer",
    },
  });
}

/**
 * The period chosen with ?anio=2026&mes=11 (a month) or ?anio=2026&mes=todo (the whole year). Anything else, or a
 * month without data yet, shows the current month.
 */
function parseSelection(params, now) {
  const current = currentMonth(now);
  const year = params.get("anio") ?? "";
  const month = params.get("mes") ?? "";
  if (!/^\d{4}$/.test(year) || Number(year) < FIRST_MONTH.year || Number(year) > current.year) return current;
  if (month === "todo") return { year: Number(year), month: null };
  const chosen = { year: Number(year), month: Number(month) };
  const isMonth = /^\d{1,2}$/.test(month) && chosen.month >= 1 && chosen.month <= 12;
  return isMonth && isAvailable(chosen, now) ? chosen : current;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = STATS_PATH.exec(url.pathname);
    const readable = request.method === "GET" || request.method === "HEAD";
    // The key is plain letters and digits, so it is compared as it appears in the path, without decoding.
    if (!match || !readable || !(await keyMatches(match[1], env.STATS_KEY))) {
      return env.ASSETS.fetch(request);
    }

    const now = new Date();
    const selection = parseSelection(url.searchParams, now);
    const year = Array.from({ length: 12 }, (_, i) => ({ year: selection.year, month: i + 1 }));
    let loaded;
    try {
      loaded = await loadMonths(
        env,
        year.filter((m) => isAvailable(m, now)),
        now,
      );
    } catch (error) {
      console.error("Stats query failed:", error instanceof Error ? error.message : error);
      return htmlResponse(renderUnavailablePage(), 503);
    }
    const html = renderStatsPage({
      now,
      updatedAt: loaded.updatedAt,
      incomplete: loaded.incomplete,
      selection,
      months: year.map((m) => ({ ...m, available: isAvailable(m, now), summary: loaded.summaries.get(monthKey(m)) ?? null })),
    });
    return htmlResponse(html, 200);
  },

  async scheduled(controller, env) {
    await saveFinishedDays(env, new Date(controller.scheduledTime));
  },
};
