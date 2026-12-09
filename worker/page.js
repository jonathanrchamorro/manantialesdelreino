// HTML for the private stats page. Plain strings, no framework: the page is small, server-rendered by the Worker
// and must stay readable on a phone.

const TIME_ZONE = "America/Bogota";
const numberFormat = new Intl.NumberFormat("es-CO");
const regionNames = new Intl.DisplayNames(["es"], { type: "region" });

/** @param {string} text */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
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

/** @param {Date} monthStart first day of a month, in UTC */
function monthLabel(monthStart) {
  const text = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" }).format(monthStart);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Rows with a proportional bar: label, value and the bar width relative to the largest value. */
function barList(rows) {
  if (rows.length === 0) return `<p class="empty">Todavía no hay datos.</p>`;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const items = rows
    .map(
      (r) => `<li>
        <span class="label">${r.label}</span>
        <span class="value">${numberFormat.format(r.value)}</span>
        <span class="bar" style="width:${Math.max(2, Math.round((r.value / max) * 100))}%"></span>
      </li>`,
    )
    .join("");
  return `<ol class="bars">${items}</ol>`;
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
  header h1 { font: 600 28px/1.15 Georgia, "Times New Roman", serif; }
  header p { margin-top: 6px; color: rgba(255, 255, 255, 0.85); font-size: 15px; }
  main { max-width: 720px; margin: 0 auto; padding: 24px 20px 48px; }
  section { margin-top: 28px; }
  h2 { font: 600 21px/1.2 Georgia, "Times New Roman", serif; }
  h2 small { display: block; margin-top: 2px; font: 14px system-ui, sans-serif; color: var(--soft); }
  .totals { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
  .total { padding: 16px; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
  .total strong { display: block; font-size: 32px; line-height: 1.1; color: var(--brand); }
  .total span { font-size: 15px; color: var(--soft); }
  .bars { list-style: none; padding: 0; margin-top: 12px; }
  .bars li { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .bars .value { font-weight: 600; }
  .bars .bar { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: var(--brand); opacity: 0.8; }
  .empty, .note { margin-top: 12px; color: var(--soft); }
  .note { font-size: 15px; }
</style>
</head>
<body>${body}</body>
</html>`;
}

/**
 * @param {{
 *   updatedAt: Date,
 *   last30: { visits: number, pageViews: number },
 *   months: { start: Date, visits: number }[],
 *   countries: { country: string, visits: number }[],
 *   books: { title: string, views: number }[],
 * }} stats
 */
export function renderStatsPage(stats) {
  const updated = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeStyle: "short", timeZone: TIME_ZONE }).format(
    stats.updatedAt,
  );
  const body = `
<header>
  <h1>Visitas a Manantiales del Reino</h1>
  <p>Actualizado el ${escapeHtml(updated)} (hora de Colombia)</p>
</header>
<main>
  <section>
    <h2>Últimos 30 días</h2>
    <div class="totals">
      <div class="total"><strong>${numberFormat.format(stats.last30.visits)}</strong><span>visitas</span></div>
      <div class="total"><strong>${numberFormat.format(stats.last30.pageViews)}</strong><span>páginas vistas</span></div>
    </div>
  </section>
  <section>
    <h2>Visitas por mes</h2>
    ${barList(stats.months.map((m) => ({ label: escapeHtml(monthLabel(m.start)), value: m.visits })))}
  </section>
  <section>
    <h2>Países<small>Últimos 30 días</small></h2>
    ${barList(stats.countries.map((c) => ({ label: countryLabel(c.country), value: c.visits })))}
  </section>
  <section>
    <h2>Libros más vistos<small>Últimos 30 días, contando la ficha del libro y la lectura en línea</small></h2>
    ${barList(stats.books.map((b) => ({ label: escapeHtml(b.title), value: b.views })))}
  </section>
  <p class="note">Una visita es cada vez que alguien entra al sitio, aunque recorra varias páginas. Los datos vienen de
  Cloudflare y la página se actualiza cada pocos minutos. Cloudflare no cuenta las visitas desde Europa (por ejemplo,
  España) por sus reglas de privacidad.</p>
</main>`;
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
