// HTML for the private stats page. Plain strings, no framework: the page is small, server-rendered by the Worker
// and must stay readable on a phone. Charts are plain HTML and CSS columns.

import { getBook } from "../src/data/books.ts";
import { FIRST_MONTH, combine, currentMonth, monthKey } from "./history.js";

const TIME_ZONE = "America/Bogota";
const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const TOP_COUNTRIES = 15;
const TOP_BOOKS = 10;
const numberFormat = new Intl.NumberFormat("es-CO");
const compactFormat = new Intl.NumberFormat("es-CO", { notation: "compact" });
const regionNames = new Intl.DisplayNames(["es"], { type: "region" });

const format = (n) => numberFormat.format(n);
/** Short enough to sit above a narrow column. */
const formatShort = (n) => (n >= 10_000 ? compactFormat.format(n) : format(n));

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

/** Country code (ISO 3166 alpha-2) to its flag emoji and Spanish name; any other value is shown as it comes. */
function countryLabel(value) {
  if (!/^[A-Z]{2}$/.test(value)) return escapeHtml(value || "Desconocido");
  const flag = String.fromCodePoint(...[...value].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  let name = value;
  try {
    name = regionNames.of(value) ?? value;
  } catch {
    // An unknown code keeps the code itself.
  }
  return `${flag} ${escapeHtml(name)}`;
}

/** Largest first; ties in a fixed order so the page doesn't shuffle between reloads. */
function ranked(rows, limit) {
  return rows
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key))
    .slice(0, limit);
}

/** Rows with a proportional bar: label, value and the bar width relative to the largest value. */
function barList(rows) {
  if (rows.length === 0) return `<p class="empty">No hay datos para este período.</p>`;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const items = rows
    .map(
      (r) => `<li>
        <span class="label">${r.label}</span>
        <span class="value">${format(r.value)}</span>
        <span class="bar" style="width:${Math.max(2, Math.round((r.value / max) * 100))}%"></span>
      </li>`,
    )
    .join("");
  return `<ol class="bars">${items}</ol>`;
}

/** Column height in percent of the plot; `room` leaves space for the number above it. */
const columnHeight = (value, max, room = 100) => (value > 0 ? Math.max(3, Math.round((value / max) * room)) : 0);

/** One column per month of the year; tapping a column with data shows that month. */
function monthChart(months, selection) {
  const max = Math.max(1, ...months.map((m) => m.summary?.visits ?? 0));
  const columns = months
    .map((m) => {
      const name = `${MONTH_NAMES[m.month - 1]} de ${m.year}`;
      const axis = `<span class="x">${MONTH_NAMES[m.month - 1].slice(0, 3)}</span>`;
      if (!m.summary) {
        return `<div class="col none" data-month="${monthKey(m)}" title="${name}: sin datos"><span class="plot"></span>${axis}</div>`;
      }
      const visits = m.summary.visits;
      const selected = selection.month === m.month ? " selected" : "";
      return `<a class="col${selected}" data-month="${monthKey(m)}" data-visits="${visits}" href="?anio=${m.year}&amp;mes=${m.month}" aria-label="${name}: ${format(visits)} visitas"><span class="plot"><span class="num">${formatShort(visits)}</span><span class="bar" style="height:${columnHeight(visits, max, 82)}%"></span></span>${axis}</a>`;
    })
    .join("");
  return `<div class="chart months${selection.month ? " has-selection" : ""}">${columns}</div>`;
}

/** One column per day of the month (UTC days, as Cloudflare counts them), and the busiest day in words. */
function dayChart(m, summary, now) {
  const monthName = MONTH_NAMES[m.month - 1].toLowerCase();
  const length = new Date(Date.UTC(m.year, m.month, 0)).getUTCDate();
  const days = Array.from({ length }, (_, i) => {
    const date = `${monthKey(m)}-${String(i + 1).padStart(2, "0")}`;
    return { day: i + 1, date, visits: summary.days[date] ?? 0, future: Date.UTC(m.year, m.month - 1, i + 1) > now.getTime() };
  });
  const max = Math.max(1, ...days.map((d) => d.visits));
  const columns = days
    .map((d) => {
      const axis = d.day === 1 || d.day % 5 === 0 ? d.day : "";
      return `<div class="col${d.future ? " future" : ""}" data-day="${d.date}" data-visits="${d.visits}" title="${d.day} de ${monthName}: ${format(d.visits)} visitas"><span class="plot"><span class="bar" style="height:${columnHeight(d.visits, max)}%"></span></span><span class="x">${axis}</span></div>`;
    })
    .join("");
  const best = days.reduce((a, b) => (b.visits > a.visits ? b : a));
  const words =
    best.visits > 0
      ? `El día con más visitas fue el ${best.day} de ${monthName}, con ${format(best.visits)}.`
      : "Todavía no hay visitas en este mes.";
  return `<div class="chart days">${columns}</div><p class="hint">${words}</p>`;
}

function filters(selection, months, now) {
  const current = currentMonth(now);
  const years = Array.from({ length: current.year - FIRST_MONTH.year + 1 }, (_, i) => FIRST_MONTH.year + i);
  const option = (value, label, selected) => `<option value="${value}"${selected ? " selected" : ""}>${label}</option>`;
  const yearOptions = years.map((y) => option(y, y, y === selection.year)).join("");
  const monthOptions = [
    option("todo", "Todo el año", selection.month === null),
    ...months.filter((m) => m.available).map((m) => option(m.month, MONTH_NAMES[m.month - 1], m.month === selection.month)),
  ].join("");
  return `<form class="filters" method="get">
    <label>Año<select name="anio">${yearOptions}</select></label>
    <label>Mes<select name="mes">${monthOptions}</select></label>
    <noscript><button type="submit">Ver</button></noscript>
  </form>`;
}

function layout(title, body) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>${title}</title>
<style>
  :root { color-scheme: light; --ink: #0f1f1c; --soft: #4a5f5a; --line: #d3e2db; --paper: #f4f8f5; --brand: #0b6b5b; }
  * { box-sizing: border-box; margin: 0; }
  body { font: 17px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); background: var(--paper); }
  header { padding: 32px 20px 28px; color: #fff; background: linear-gradient(140deg, #06302a, #0b4f45 55%, #13705f); }
  header h1 { max-width: 720px; margin: 0 auto; font: 600 28px/1.15 Georgia, "Times New Roman", serif; }
  header p { max-width: 720px; margin: 6px auto 0; color: rgba(255, 255, 255, 0.85); font-size: 15px; }
  main { max-width: 720px; margin: 0 auto; padding: 24px 20px 48px; }
  section { margin-top: 30px; }
  h2 { font: 600 21px/1.2 Georgia, "Times New Roman", serif; }
  h2 small { display: block; margin-top: 2px; font: 14px system-ui, sans-serif; color: var(--soft); }
  .filters { display: flex; flex-wrap: wrap; gap: 12px; }
  .filters label { display: grid; gap: 4px; flex: 1 1 140px; font-size: 14px; color: var(--soft); }
  .filters select, .filters button { font: inherit; color: var(--ink); padding: 10px 12px; border: 1px solid var(--line);
    border-radius: 10px; background: #fff; }
  .filters button { align-self: end; color: #fff; background: var(--brand); border-color: var(--brand); }
  .totals { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
  .total { padding: 16px; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
  .total strong { display: block; font-size: 32px; line-height: 1.1; color: var(--brand); }
  .total span { font-size: 15px; color: var(--soft); }
  .chart { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; margin-top: 16px; }
  .chart.days { gap: 2px; }
  .col { display: grid; grid-template-rows: 150px auto; min-width: 0; color: inherit; text-decoration: none; }
  .chart.days .col { grid-template-rows: 110px auto; }
  .plot { display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
    border-bottom: 1px solid var(--line); }
  .plot .bar { width: 100%; max-width: 36px; border-radius: 4px 4px 0 0; background: var(--brand); }
  .chart.days .plot .bar { border-radius: 2px 2px 0 0; }
  .plot .num { margin-bottom: 3px; font-size: 11px; font-weight: 600; color: var(--soft); white-space: nowrap; }
  .col .x { padding-top: 4px; font-size: 12px; text-align: center; color: var(--soft); }
  .chart.days .col .x { font-size: 11px; }
  .col.none .x, .col.future .x { opacity: 0.45; }
  .chart.has-selection .col .bar { opacity: 0.4; }
  .chart.has-selection .col.selected .bar { opacity: 1; }
  .col.selected .x, .col.selected .num { color: var(--ink); font-weight: 700; }
  .bars { list-style: none; padding: 0; margin-top: 12px; }
  .bars li { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .bars .value { font-weight: 600; }
  .bars .bar { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: var(--brand); opacity: 0.8; }
  .empty, .note, .hint { margin-top: 12px; color: var(--soft); }
  .note, .hint { font-size: 15px; }
  .note { margin-top: 36px; }
</style>
</head>
<body>${body}</body>
</html>`;
}

/**
 * @param {{
 *   now: Date,
 *   updatedAt: Date | null,
 *   incomplete?: boolean,
 *   selection: { year: number, month: number | null },
 *   months: { year: number, month: number, available: boolean,
 *     summary: import("./history.js").MonthSummary | null }[],
 * }} view the twelve months of the selected year
 */
export function renderStatsPage({ now, updatedAt, incomplete = false, selection, months }) {
  const current = currentMonth(now);
  const chosen = selection.month ? months[selection.month - 1] : null;
  const summary = chosen ? chosen.summary : combine(months.map((m) => m.summary));
  const period = chosen ? `${MONTH_NAMES[chosen.month - 1]} de ${chosen.year}` : `Todo ${selection.year}`;
  const ongoing = chosen ? chosen.year === current.year && chosen.month === current.month : selection.year === current.year;
  const missing = months.filter((m) => m.available && !m.summary).map((m) => MONTH_NAMES[m.month - 1].toLowerCase());

  const updated = incomplete
    ? `<p>Cloudflare no respondió: se muestran los días ya guardados, sin los más recientes.</p>`
    : updatedAt
      ? `<p>Actualizado el ${escapeHtml(
          new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeStyle: "short", timeZone: TIME_ZONE }).format(updatedAt),
        )} (hora de Colombia)</p>`
      : "";
  const totals = summary
    ? `<div class="totals">
      <div class="total"><strong data-total="visits">${format(summary.visits)}</strong><span>visitas</span></div>
      <div class="total"><strong data-total="pageViews">${format(summary.pageViews)}</strong><span>páginas vistas</span></div>
    </div>`
    : `<p class="empty">No hay datos guardados de este período.</p>`;
  const countries = ranked(
    (summary?.countries ?? []).map((c) => ({ key: c.country, label: countryLabel(c.country), value: c.visits })),
    TOP_COUNTRIES,
  );
  const books = ranked(
    (summary?.books ?? [])
      .map((b) => ({ key: b.slug, title: getBook(b.slug)?.title, value: b.views }))
      .filter((b) => b.title)
      .map((b) => ({ ...b, label: escapeHtml(b.title) })),
    TOP_BOOKS,
  );

  const body = `
<header>
  <h1>Visitas a Manantiales del Reino</h1>
  ${updated}
</header>
<main>
  ${filters(selection, months, now)}
  <section>
    <h2>${period}${ongoing ? "<small>Hasta hoy</small>" : ""}</h2>
    ${totals}
    ${!chosen && missing.length ? `<p class="hint">Faltan datos de: ${missing.join(", ")}.</p>` : ""}
    ${
      summary?.sampled
        ? `<p class="hint">Algunos días de este período son aproximados: Cloudflare ya había guardado solo una muestra de
    ellos cuando se empezaron a guardar.</p>`
        : ""
    }
  </section>
  <section>
    <h2>Visitas por mes<small>${selection.year} · toque una columna para ver ese mes</small></h2>
    ${monthChart(months, selection)}
  </section>
  ${
    chosen?.summary
      ? `<section>
    <h2>Visitas por día<small>${period}</small></h2>
    ${dayChart(chosen, chosen.summary, now)}
  </section>`
      : ""
  }
  <section id="paises">
    <h2>Países<small>${period}</small></h2>
    ${barList(countries)}
  </section>
  <section id="libros">
    <h2>Libros más vistos<small>${period}, contando la ficha del libro y la lectura en línea</small></h2>
    ${barList(books)}
  </section>
  <p class="note">Una visita es cada vez que alguien entra al sitio, aunque recorra varias páginas. Los datos vienen de
  Cloudflare y se actualizan cada pocos minutos; cada día terminado queda guardado. El historial empieza el 24 de
  noviembre de 2026. Los días se cuentan en hora universal, cinco horas adelante de Colombia.</p>
</main>
<script>
  const form = document.querySelector(".filters");
  form.anio.addEventListener("change", () => { form.mes.value = "todo"; form.submit(); });
  form.mes.addEventListener("change", () => form.submit());
</script>`;
  return layout("Visitas · Manantiales del Reino", body);
}

/** Shown when the analytics query fails, so Arcadio sees a clear message instead of an error page. */
export function renderUnavailablePage() {
  return layout(
    "Visitas · Manantiales del Reino",
    `<header><h1>Visitas a Manantiales del Reino</h1></header>
<main><p class="note">No se pudieron cargar las estadísticas en este momento. Intente de nuevo en unos minutos.</p></main>`,
  );
}
