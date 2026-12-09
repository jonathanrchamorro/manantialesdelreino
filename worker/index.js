// The site is static assets; this Worker runs only for /estadisticas/* (see run_worker_first in wrangler.jsonc).
// It serves Arcadio's private stats page at /estadisticas/<STATS_KEY>/ and answers anything else there with the
// site's normal 404 page, so a wrong link looks like any missing page.
//
// Secrets (set with `wrangler secret put`): STATS_KEY, the secret part of the link; CF_API_TOKEN, a Cloudflare API
// token that can only read account analytics. Variable: CF_ACCOUNT_ID.

import { loadStats } from "./analytics.js";
import { renderStatsPage, renderUnavailablePage } from "./page.js";

const STATS_PATH = /^\/estadisticas\/([^/]+)\/?$/;

// Stats are cached in the isolate for a few minutes, so reloading the page doesn't query Cloudflare every time.
const CACHE_MS = 10 * 60 * 1000;
let cached = null;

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
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
      "referrer-policy": "no-referrer",
    },
  });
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

    const now = Date.now();
    if (!cached || now - cached.at > CACHE_MS) {
      try {
        cached = { at: now, stats: await loadStats(env, new Date(now)) };
      } catch (error) {
        console.error("Stats query failed:", error instanceof Error ? error.message : error);
        return htmlResponse(renderUnavailablePage(), 503);
      }
    }
    return htmlResponse(renderStatsPage(cached.stats), 200);
  },
};
