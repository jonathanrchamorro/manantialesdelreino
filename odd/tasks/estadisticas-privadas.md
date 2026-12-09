# Private stats page for Arcadio

Objective: a private link where Arcadio sees the site's visits and countries, read from Cloudflare Web Analytics.
Branch: feat/stats-page (from main, so it can ship without the redesign). Delivery: ask-on-risk. Test runner: none
in the repo; checks are a local `wrangler dev` run against a mocked analytics API, plus a live check after deploy.

## Specs

- S1: Arcadio sees the visits and the countries from a private link, without a Cloudflare account and without a
  call. His words: "quisiera que me indicaras cómo saber donde mirar las visitas y los países. No sé si sería
  necesario una llamada." The user chose "Página privada".
- S2: The page shows, in Spanish, the visits per month, the countries and the most viewed books, and opens from a
  phone without a user or password (the option the user accepted: "un enlace secreto [...] con visitas por mes,
  países y libros más vistos, en español, que abre desde el celular sin usuario ni contraseña").
- S3: The Cloudflare API token is read-only and never reaches the browser; the page is not indexed by search engines;
  a wrong or missing key shows the site's normal 404 page.
- S4: Every other path keeps being served as static assets, without invoking the Worker (free and unlimited).
- S5: Publishing happens only after the user's explicit yes (standing rule: deploy only after an explicit yes).
- S6: Monthly history with year and month filters: "puedes dejar ahi el historico de visitas por mes osea poner
  filtros  d emes ano si es que cloudflare lo permite". Cloudflare keeps about six months, so each month's summary is
  saved in Cloudflare KV; the user chose "Guardar el histórico (Recomendado)". History starts in November 2026.
- S7: Bar charts: "poner como graficos de vistas y eso barritas" (visits per month for the selected year, and visits
  per day for the selected month).
- S8: The countries and books lists follow the selected period (a month or a whole year).
- S9: Fixes from the verification and review: the stats page is not counted by Web Analytics (no-transform), the
  Cloudflare request has a timeout, an expired cache is served when a refresh fails, the cache expiry is tested, a
  non-text country does not break the page, and the README states the Node version for the tests.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S3, S4 | delegated (read-only research) | done | run_worker_first array keeps other paths static (workers-sdk asset-worker); dataset rumPageloadEventsAdaptiveGroups; token Account Analytics Read; 300 queries / 5 min; 6-month retention; EEA/GB/CH excluded on Free |
| T2 | S1-S4 | inline | done | worker/index.js, worker/analytics.js, worker/page.js, wrangler.jsonc, README |
| T3 | S1-S4 | inline | done (mocked API) | RED: module missing; GREEN: 5/5 in node --test worker/stats.test.mjs; wrangler dev: static 200, wrong key 404, right key without token 503 |
| T4 | S3 | user | done (local) | the user created the read-only token (Account Analytics Read) and put it in .dev.vars; real query works: countryName is an ISO code, requestHost_in and date are valid; production secrets are set at T5 |
| T5 | S5 | inline, after a yes | pending | live check of the link and of a static page |
| T7 | S6-S8 | inline | done | real-data check found sampling; per-day saving: RED 5/13, GREEN 13/13; local cron against real data saved Nov 24-30 (4 days sampled) and Dec 1-8 (complete); page checked on mobile |
| T6 | S6-S9 | inline | done | RED: 8/10 failing on the old code; GREEN: 10/10 in node --test worker/stats.test.mjs; wrangler dev: static paths unchanged, KV binding loads, stats path reaches the API call; samples checked on mobile and desktop |

## Log

- L1 (2026-12-09, user, verbatim): "ademas arcadio me dcie esto Mi hermano querido. Te agradezco todo..En la última
  semana del mes te quiero girar un cariñito. Pero quisiera que me indicaras cómo saber donde mirar las visitas y los
  países. No sé si sería necesario una llamada. Si amerita, podría ser esta tarde, pues en este momento estamos en
  odontología de Gloria en Bogota. Un abrazo. podemos scar el nform de clauflare o algo asi que podemos haceer ahi?"
- L2 (2026-12-09, user, verbatim): "Página privada"
- L3: Cloudflare Web Analytics (automatic setup) has been on since 2026-11-24, so the data already exists. Wrangler
  4.172.1; its OAuth login has no analytics scope, so a separate read-only API token is needed (T4).
- L4: Unverified in Cloudflare's docs: the `countryName` format (the page handles both a code and a name) and the
  `requestHost_in` filter (used instead of siteTag, which needs an extra permission to look up). The first real query
  settles both. Cloudflare's free Web Analytics excludes visitors from the EEA, the UK and Switzerland; the page says so.
- L5: Risk: item 2 (a secret link guards the page and the Worker holds an API token) and item 5 (the deployment gains a
  Worker script). Independent verification required.
- L6 (2026-12-09): verification of 858018e: no blockers, S1-S5 pass; five advisories. RDD review of 858018e approved
  and acknowledged (lineage review-c4667ab411af9471), five non-blocking advisories.
- L7 (2026-12-09, user, verbatim): "puedes dejar ahi el historico de visitas por mes osea poner filtros  d emes ano si es
  que cloudflare lo permite y poner como graficos de vistas y eso barritas". Answer to the retention question:
  "Guardar el histórico (Recomendado)".
- L8: Months are UTC calendar months, so the `date` dimension's days line up with them. Wrangler 4.172 accepts a KV
  binding without an id (checked with --dry-run); creating the namespace on the first deploy is confirmed at T5.
- L9: T6 design. Daily cron (0 12 * * *) instead of monthly, so a failed run is retried the next day. A month is saved
  6 hours after it ends; a month that started before the oldest readable day (175 days) and was never saved is shown as
  missing instead of partial. Book views are stored by slug and titled when rendered. Invalid ?anio/?mes falls back to
  the current month; changing the year in the form resets the month to "Todo el año". Unverified until the real token:
  the `date` dimension, plus L4's countryName and requestHost_in.
- L10: Risk for a5a8726: item 2 (the token and the key guard stay in this Worker) and item 5 (the deployment gains a KV
  namespace and a cron trigger). Independent verification launched.
- L11 (2026-12-09): verification of a5a8726: no blockers, S1-S9 pass; four advisories. Fixed A1 (mes 0 or 13 rolled
  into the next or previous year instead of falling back to the current month), A2 (a 200 with missing fields was read
  as zero visits and could be saved for good; now an error) and A3 (a failed KV write turned the page into a 503; now
  logged, the data is shown and the daily run retries). A4 (one unsaved month blocks the year) left as designed.
  RED 10/13, GREEN 13/13.
- L12 (2026-12-09): RDD review of the whole branch (471658e..e0bae68) approved and acknowledged (lineage
  review-2beaa85faf3606a5). Four non-blocking advisories, left as follow-ups: a month whose window is empty (the first
  millisecond of a month) gets no entry when its batch fails; the tests depend on their order; batches of months are
  fetched one after another; a failing refresh with stale data retries Cloudflare on every view (no backoff).
- L13 (2026-12-09): real data (local, the user's read-only token in .dev.vars, never read). The query works:
  `countryName` is an ISO-2 code; `requestHost_in`, `date` and `avg { sampleInterval }` are valid. Finding: every
  November day came back with sampleInterval 10 (one page load in ten) and every December day, including the 1st,
  with 1; so after about 8-10 days Cloudflare keeps only a sample, and with a few dozen visits a day the per-country
  and per-book numbers of a sampled day are mostly noise (November's countries query even returned CO with 0 visits).
  Saving a month when it ends would store its first weeks already sampled. New design (T7): the daily cron saves each
  finished day (6 hours after it ends) into its month record, `month:YYYY-MM` → { days: { date: { visits, pageViews,
  sampled, countries, books } } }; only the cron writes; the page adds up saved days and reads only unsaved days (usually
  today) from Cloudflare; sampled days are flagged on the page. Also, EU visitors are counted on this account (France,
  Ireland, Netherlands, Germany appear), so the note saying Europe is excluded was false and was removed.
- L14 (2026-12-09): the user granted review of the whole branch (471658e..a906f91). Lineage review-38d14bd46cfb45cd,
  lenses resilience and reliability: approved and acknowledged. One non-blocking warning (R4-stale-retry-no-backoff,
  worker/history.js): while Cloudflare is down, every page view after the 10-minute window retries and may wait up to
  the 10 s timeout before showing the last numbers. Accepted as later work: only Arcadio opens the page. Next: T5,
  deploy after the user's yes.
- L15 (2026-12-09): the user chose to publish with the redesign. main fast-forwarded to feat/red-cream-redesign, then
  feat/stats-page merged (no conflicts; README auto-merged). Build OK, 13/13 tests. Deployed (version 25530093):
  Wrangler provisioned KV "manantialesdelreino-stats" (b9ae48eb90554577aa62b23b03398d95) and the cron. Live check:
  home, book page and reader 200 with the redesign; /estadisticas/* 404 until STATS_KEY is set. Then the cron moved
  from daily 12:00 UTC to hourly: today's 12:00 run had passed, and Dec 1 (8 days old, still complete) would likely
  be sampled before tomorrow's run; hourly also retries a failed run an hour later. A run with nothing missing makes
  no API call.
- L16 (2026-12-09): the user granted review of everything on main (471658e..2bf0163: redesign, stats page, hourly
  save). Lineage review-e18b5f7a4c7dd2ad, lenses resilience and reliability: approved and acknowledged. Non-blocking:
  R4-cold-isolate-503-with-saved-history (history.js: if Cloudflare fails on a fresh isolate the page is a 503 although
  the saved days could be shown), R3-no-backoff-on-stale-refresh (same as L14), R3-test-order-dependence (tests share
  the in-memory cache; documented in the file header).
- L17 (2026-12-09): the user loaded CF_API_TOKEN and STATS_KEY in production and sees the numbers. The first
  production run (20:00 UTC) saved Nov 24-30 and Dec 1-8 with correct totals, but December's countries came back
  empty and its book views mostly zero, while the same code run locally minutes later got them complete. Cause: the
  per-country and per-path queries were answered from a sample (the run was at the top of the hour; only the per-day
  query's sampleInterval was checked). Fix (T8): all three queries ask for avg { sampleInterval }; each day stores the
  largest one; a saved day whose interval is not 1 (sampled, or saved before this field existed) is read again every
  hour while it is less than 10 days old; the cron moves to minute 17. RED 2 new tests, GREEN 15/15; local real-data
  run: December complete (interval 1, countries CA CO DE NL US), November 4 days sampled.
- L18 (2026-12-09): the user granted review of the sampling fix (lineage review-695303ba0dd48567): approved and
  acknowledged. Warnings: the cold-isolate 503 again, no backoff while Cloudflare fails, and the redesign's book search
  has no tests. The user then asked: "sí, arreglá lo de mostrar lo guardado si Cloudflare falla". Fix (T9): when
  Cloudflare fails and a month has no earlier numbers in memory, it shows only its saved days and the header says
  "Cloudflare no respondió: se muestran los días ya guardados, sin los más recientes."; months without saved days show
  no data; a 503 only when no month has anything. RED 1 new test, GREEN 16/16.
- L19 (2026-12-09): fallback review (lineage review-7307ac934bdac4a1) approved and acknowledged; warnings: a finished
  day with no rows is saved as exact and never read again, and the book search has no tests. Production check after
  the 20:17 UTC run: December 1-8 read again and complete (sample interval 1; countries CA, CO, DE, NL, US; 19 book
  views; 63 visits), matching the local run. November stays approximate (Nov 30 read again, still sampled). T5 done:
  the user loaded both secrets and sees the numbers on the live link.
