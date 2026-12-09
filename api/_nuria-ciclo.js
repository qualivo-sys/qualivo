// Intelligence de Nuria · ciclo de compra: el camino de cada venta de un periodo, en 4 pasos, para el diagrama de flujo.
//   1) Entrada: el primer registro de la persona en Kliking (si fue más de 60 días antes de comprar = «Base de contactos»).
//   2) Antes de comprar: si en las 3 semanas previas se registró en una edición de El Círculo o en la masterclass, o vio el VSL.
//   3) Llamada: si tuvo una cita marcada como «asistió» en las 3 semanas previas.
//   4) Venta: el producto de la hoja de ventas.
// Solo recuentos: ningún nombre, email ni teléfono sale de aquí.

const N = require('./_nuria-semana.js');
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };
const dias = function (a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000); };

function entrada(r) {
  const s = String(r.source || '').toLowerCase();
  if (r.alta && dias(r.alta, r.dia) > 60) return 'Base de contactos (más de 2 meses)';
  if (/vsl/.test(s)) return 'Entra por el VSL';
  if (/webinar|semana sue|masterclass/.test(s) && !/taller ads|taller org/.test(s)) return 'Webinar / masterclass';
  if (/org/.test(s) && /(taller|c[íi]rculo)/.test(s)) return 'El Círculo · orgánico';
  if (/(taller|c[íi]rculo)/.test(s)) return 'El Círculo · anuncios';
  if (/instagram|quiz|setter|test/.test(s)) return 'Instagram / test';
  if (/meditac|libro|recursos/.test(s)) return 'Meditación / recursos';
  if (/sesi[oó]n|espera|agenda/.test(s)) return 'Agenda directa / web';
  return 'Otras';
}
function antes(r) {
  const vd = r.dia;
  for (const t of r.tags) {
    const m = /\[registro (ads|org)\]\s*(\d{4}-\d{2}-\d{2})/.exec(t);
    if (m) { const k = dias(m[2], vd); if (k >= -10 && k <= 21) return 'Pasa por El Círculo'; }
    const w = /^(\d{2})-(\d{2})-(\d{4}) \[registro webinar\]/.exec(t);
    if (w) { const k = dias(w[3] + '-' + w[2] + '-' + w[1], vd); if (k >= -14 && k <= 21) return 'Pasa por la masterclass'; }
  }
  if (r.tags.some(function (t) { return /vsl/i.test(t); }) && /vsl/i.test(r.source || '')) return 'Pasa por el VSL';
  return 'Sin embudo en las 3 semanas previas';
}
function llamada(r) {
  return r.citas.some(function (c) { const k = dias(c.d, r.dia); return c.st === 'showed' && k >= 0 && k <= 21; }) ? 'Llamada hecha' : 'Sin llamada reciente';
}
function producto(v) {
  const p = String(v.producto || '').toLowerCase();
  if (/11 pasos/.test(p)) return 'Compra · 11 Pasos';
  if (/joven/.test(p)) return 'Compra · Programa Joven';
  if (/pfd|por fin duermo/.test(p)) return 'Compra · Por Fin Duermo';
  return 'Compra · ' + (v.producto || 'otro');
}

async function ciclo(desde, hasta) {
  const V = ((await N.ventasHoja(desde)) || []).filter(function (v) { return v.dia >= desde && v.dia <= hasta; });
  const filas = await N.enParalelo(V, 4, async function (v) {
    const r = { dia: v.dia, producto: producto(v), importe: v.importe || 0, puerta: v.puerta, tags: [], citas: [], source: '', alta: null };
    if (!v.email) { r.sinFicha = true; return r; }
    const c = ((await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 1, filters: [{ field: 'email', operator: 'eq', value: v.email }] } })).contacts || [])[0];
    if (!c) { r.sinFicha = true; return r; }
    r.alta = N.diaMadrid(new Date(c.dateAdded)); r.source = c.source || ''; r.tags = c.tags || [];
    r.citas = (((await N.ghl('/contacts/' + c.id + '/appointments')).events) || []).map(function (x) { return { d: String(x.startTime || '').slice(0, 10), st: x.appointmentStatus }; });
    return r;
  });
  const links = {}, nodos = {};
  const suma = function (a, b, eur) { const k = a + '→' + b; const o = links[k] = links[k] || { source: a, target: b, value: 0, eur: 0 }; o.value++; o.eur += eur; };
  filas.forEach(function (r) {
    const e = r.sinFicha ? 'Sin ficha en Kliking' : entrada(r), a = r.sinFicha ? 'Sin dato' : antes(r), l = r.sinFicha ? 'Sin dato de llamada' : llamada(r);
    suma(e, a, r.importe); suma(a, l, r.importe); suma(l, r.producto, r.importe);
    [e, a, l, r.producto].forEach(function (n, i) { nodos[n] = i; });
  });
  const tot = { ventas: filas.length, facturacion: filas.reduce(function (s, r) { return s + r.importe; }, 0), sinFicha: filas.filter(function (r) { return r.sinFicha; }).length };
  const cuenta = function (f) { return filas.filter(function (r) { return !r.sinFicha && f(r); }).length; };
  tot.conLlamada = cuenta(function (r) { return llamada(r) === 'Llamada hecha'; });
  tot.porCirculo = cuenta(function (r) { return antes(r) === 'Pasa por El Círculo'; });
  tot.base = cuenta(function (r) { return entrada(r).indexOf('Base') === 0; });
  tot.diasMediana = (function () { const L = filas.filter(function (r) { return r.alta; }).map(function (r) { return dias(r.alta, r.dia); }).sort(function (a, b) { return a - b; }); return L.length ? L[Math.floor(L.length / 2)] : null; })();
  return { generado: Date.now(), desde: desde, hasta: hasta, total: tot, columnas: nodos, links: Object.keys(links).map(function (k) { return links[k]; }) };
}

module.exports = { ciclo: ciclo };
