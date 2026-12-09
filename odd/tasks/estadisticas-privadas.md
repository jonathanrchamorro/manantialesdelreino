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

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S3, S4 | delegated (read-only research) | done | run_worker_first array keeps other paths static (workers-sdk asset-worker); dataset rumPageloadEventsAdaptiveGroups; token Account Analytics Read; 300 queries / 5 min; 6-month retention; EEA/GB/CH excluded on Free |
| T2 | S1-S4 | inline | done | worker/index.js, worker/analytics.js, worker/page.js, wrangler.jsonc, README |
| T3 | S1-S4 | inline | done (mocked API) | RED: module missing; GREEN: 5/5 in node --test worker/stats.test.mjs; wrangler dev: static 200, wrong key 404, right key without token 503 |
| T4 | S3 | user | pending | the user creates the read-only token and sets the secrets; real query validates countryName and requestHost_in |
| T5 | S5 | inline, after a yes | pending | live check of the link and of a static page |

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
