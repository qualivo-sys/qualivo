// Nuria · Excel de métricas propio de Qualivo («NR [2026] - MÉTRICAS · Qualivo (automático)», en el Drive de Maikel).
// Copia de la plantilla de MindSell. Cada 15 min (tarea programada de Vercel) añade solas las filas nuevas de:
//   - 🟡 AGENDAS: cada cita reservada en los calendarios de Kliking (fecha de creación, closer, grupo de calendario, contacto y UTMs);
//   - 🟠 VENTAS: cada venta de las fichas en «💰 Ganado», según «Fecha de la Venta». Una segunda compra (nueva fecha) es una fila nueva,
//     aunque la ficha ya estuviera en Ganado.
//   - 🟢 M.LANZAMIENTOS (una vez por hora): la columna de cada edición desde el 2-dic (El Círculo los miércoles y la
//     masterclass «14-15-16 diciembre») con Meta, inscritas, grupo de WhatsApp, asistencia, llamadas y ventas, con los
//     mismos cálculos que Intelligence. Solo escribe en celdas vacías o que ya escribió él; nunca toca fórmulas ni lo
//     que se haya puesto a mano. Google Ads no (sin acceso).
// No duplica: compara con lo que ya hay en la hoja (email o teléfono + fecha; en ventas, también el producto).
// ?dry=1 calcula sin escribir. Protegido con CRON_SECRET o con el token interno (solo se guarda su hash).
const crypto = require('crypto');
const N = require('./_nuria-semana');
const EDIC = require('./_nuria-edicion');
const MASTER = require('./_nuria-masterclass');
const COMPARA = require('./_nuria-comparativa');

const HOJA = '1e5OXPbxE7d98DCzZSA8eqeu5cVUBot08UbCDsoTVg1E';
const HASH = '17c9347f6cf0b96e1de1abe15a8bf7fbadd4dfaf6b19f7be0ae3241eca30f3bf';
const DESDE = '2026-12-14';        // no se rellena nada anterior (la copia ya trae el histórico)
const DIAS = 4;                    // ventana de búsqueda hacia atrás en cada pasada
const GRUPOS = {
  '1XokDzNRfta2R6yHIAwZ': '⏺️ EQUIPO (PERSONAL)', 'WKYJ0GFQ18akubPo8Ji9': '💬 ORGÁNICO', 'aZetdJ2K1eOBhAbz126v': '🔂 EVERGREEN',
  'd1zaFLTU0si0K6rbikAB': '🤖 MIA', 'Cv0DCoGLfa8oMYt3dMWi': '🚀 LANZAMIENTOS'
};
const CF = {
  estado: 'N45nojuNZzWJcVMGayxS', fechaVenta: 'hFEDmKFiYVgJJ0h2nmBH', producto: '6GqtA4wtNvJ0eeMK7FTz', fuenteVenta: 'j3p8PuUEIDBiYsG6iKyS',
  facturacion: '730AFFpuF18hv5rO1A0X', cash: 'kIJehrZGRjTAAkipdRed', cuotas: 'PCN7ISxwGMUj0mMC42Yy', pago: '9Wyj4TuwSIveMEOYDdTK',
  avatar: '1tsLp0TvisjXQDtgyjYx', cohorte: 'P3R1sUuSGr0HkBUNujqz',
  campIni: 's6DOoi20dS4mfoiXBO8v', medio: 'FmatDvADtaTL3H3Uk2k0', contenido: 'LwpnOkOaANNVrLaqRH8S', fuenteIni: 'bKdaHFsUU8KolfCOdIAy',
  termino: 'pLBlMXVHTFdQrGY7suGx', campFin: 'qh8dWUKAxCVKMbL5i2a8', fuenteFin: 'c0JRDARsF5g1oMJBlm2O'
};
const LECTURA = '?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER';
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };

function campo(c, id) {
  const x = (c.customFields || []).find(function (f) { return f.id === id; });
  if (!x) return '';
  const v = x.value != null ? x.value : (x.fieldValue != null ? x.fieldValue : x.fieldValueString);
  return Array.isArray(v) ? v.join(', ') : (v == null ? '' : String(v));
}
const ddmm = function (iso) { const d = String(iso || '').slice(0, 10); return d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''; };
// Importes como número (la hoja está en español: «1592.5» como texto se leería mal)
const numero = function (x) { const s = String(x == null ? '' : x).replace(/[€\s]/g, ''); if (!s) return ''; const n = Number(/,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')); return isFinite(n) ? n : s; };
const tel = function (t) { return String(t || '').replace(/\D/g, ''); };
const nombre = function (c) { return String(c.contactName || [c.firstName, c.lastName].filter(Boolean).join(' ') || '').trim(); };
// Fecha de la hoja (número de serie, Date o texto dd/mm/aaaa) → aaaa-mm-dd
function fechaCelda(v) {
  if (typeof v === 'number') return new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000).toISOString().slice(0, 10);
  const s = String(v || '').trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : '';
}
const clave = function (email, telefono, fecha, extra) { return [String(email || '').trim().toLowerCase() || tel(telefono), fecha, String(extra || '').trim().toLowerCase()].join('|'); };

async function sheets(t, ruta, opc) {
  const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + HOJA + ruta, Object.assign({ headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' } }, opc || {}));
  if (!r.ok) throw new Error('Sheets ' + r.status + ' ' + (await r.text()).slice(0, 160));
  return r.json();
}
async function anadir(t, pestana, ancho, filas, actual, dry) {
  if (!filas.length) return { nuevas: 0 };
  let ultima = 0; actual.forEach(function (f, i) { if (String(f[0] || '').trim()) ultima = i + 1; });
  const desde = ultima + 1, hasta = ultima + filas.length, col = String.fromCharCode(64 + ancho);
  if (dry) return { nuevas: filas.length, filas: desde + '-' + hasta, simulado: true };
  const rango = pestana + '!A' + desde + ':' + col + hasta;
  await sheets(t, '/values/' + encodeURIComponent(rango) + '?valueInputOption=USER_ENTERED', { method: 'PUT', body: JSON.stringify({ range: rango, values: filas }) });
  return { nuevas: filas.length, filas: desde + '-' + hasta };
}

async function agendas(t, usuarios, dry) {
  const P = '🟡 AGENDAS';
  const actual = (await sheets(t, '/values/' + encodeURIComponent(P + '!A:F') + LECTURA)).values || [];
  const ya = new Set(actual.map(function (f) { return clave(f[4], f[5], fechaCelda(f[0])); }));
  const ini = Date.now() - DIAS * 86400000, fin = Date.now() + 120 * 86400000;
  const eventos = [];
  for (const g of Object.keys(GRUPOS)) {
    const ev = (await N.ghl('/calendars/events?locationId=' + LOC() + '&groupId=' + g + '&startTime=' + (ini - 30 * 86400000) + '&endTime=' + fin, { version: '2021-04-15' })).events || [];
    ev.forEach(function (e) { if (e.dateAdded && Date.parse(e.dateAdded) >= ini && e.dateAdded.slice(0, 10) >= DESDE && e.contactId) eventos.push(Object.assign({ grupo: GRUPOS[g] }, e)); });
  }
  eventos.sort(function (a, b) { return a.dateAdded < b.dateAdded ? -1 : 1; });
  const filas = [];
  for (const e of eventos) {
    const c = ((await N.ghl('/contacts/' + e.contactId)) || {}).contact;
    if (!c) continue;
    const fecha = N.diaMadrid(new Date(e.dateAdded));
    const k = clave(c.email, c.phone, fecha);
    if (ya.has(k)) continue;
    ya.add(k);
    filas.push([ddmm(fecha), usuarios[e.assignedUserId] || '', e.grupo, nombre(c), c.email || '', tel(c.phone),
      campo(c, CF.campIni), campo(c, CF.medio), campo(c, CF.contenido), campo(c, CF.fuenteIni), campo(c, CF.termino), campo(c, CF.campFin), campo(c, CF.fuenteFin)]);
  }
  return anadir(t, P, 13, filas, actual, dry);
}

async function ventas(t, usuarios, dry) {
  const P = '🟠 VENTAS';
  let actual = (await sheets(t, '/values/' + encodeURIComponent(P + '!A:G') + LECTURA)).values || [];
  // Claves de cada venta: por email y por teléfono (últimos 9 dígitos), con fecha y producto. Si coincide cualquiera, es la misma.
  const t9 = function (x) { const d = tel(x); return d.length >= 9 ? d.slice(-9) : ''; };
  const claves = function (email, telefono, fecha, prod) {
    const L = []; const e = String(email || '').trim().toLowerCase(), p = String(prod || '').trim().toLowerCase();
    if (e) L.push('e|' + e + '|' + fecha + '|' + p);
    if (t9(telefono)) L.push('t|' + t9(telefono) + '|' + fecha + '|' + p);
    return L;
  };
  // Limpieza: filas repetidas de la misma venta desde DESDE (p. ej. la que venía del Excel de MindSell y la de la tarea). Se queda la primera.
  if (!dry) {
    const vistas = new Set(), borrar = [];
    actual.forEach(function (f, i) {
      if (!i) return;
      const fecha = fechaCelda(f[0]); if (!fecha || fecha < DESDE) return;
      const K = claves(f[4], f[5], fecha, f[6]);
      if (K.some(function (k) { return vistas.has(k); })) borrar.push(i); else K.forEach(function (k) { vistas.add(k); });
    });
    if (borrar.length) {
      const meta = await sheets(t, '?fields=sheets.properties');
      const sid = (meta.sheets || []).map(function (x) { return x.properties; }).find(function (x) { return x.title === P; }).sheetId;
      await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: borrar.sort(function (a, b) { return b - a; }).map(function (i) { return { deleteDimension: { range: { sheetId: sid, dimension: 'ROWS', startIndex: i, endIndex: i + 1 } } }; }) }) });
      actual = actual.filter(function (f, i) { return borrar.indexOf(i) < 0; });
    }
  }
  const ya = new Set(); actual.forEach(function (f) { claves(f[4], f[5], fechaCelda(f[0]), f[6]).forEach(function (k) { ya.add(k); }); });
  const desdeIso = new Date(Date.now() - DIAS * 86400000).toISOString();
  const fichas = [];
  for (let page = 1; page <= 10; page++) {
    const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), page: page, pageLimit: 100, filters: [
      { field: 'customFields.' + CF.estado, operator: 'eq', value: '💰 Ganado' },
      { field: 'dateUpdated', operator: 'range', value: { gte: desdeIso } }] } });
    const L = r.contacts || []; fichas.push.apply(fichas, L);
    if (L.length < 100) break;
  }
  const filas = [];
  fichas.forEach(function (c) {
    const fecha = campo(c, CF.fechaVenta).slice(0, 10), prod = campo(c, CF.producto);
    if (!fecha || fecha < DESDE) return;
    const K = claves(c.email, c.phone, fecha, prod);
    if (K.some(function (k) { return ya.has(k); })) return;
    K.forEach(function (k) { ya.add(k); });
    filas.push([ddmm(fecha), usuarios[c.assignedTo] || '', campo(c, CF.fuenteVenta), nombre(c), c.email || '', tel(c.phone), prod,
      campo(c, CF.campIni), campo(c, CF.medio), campo(c, CF.contenido), campo(c, CF.fuenteIni), campo(c, CF.termino), campo(c, CF.campFin),
      numero(campo(c, CF.facturacion)), numero(campo(c, CF.cash)), numero(campo(c, CF.cuotas)), campo(c, CF.pago), campo(c, CF.avatar), ddmm(campo(c, CF.cohorte))]);
  });
  filas.sort(function (a, b) { return fechaCelda(a[0]) < fechaCelda(b[0]) ? -1 : 1; });
  return anadir(t, P, 19, filas, actual, dry);
}

// ---------- 🟢 M.LANZAMIENTOS ----------
const IVA = 1.21;
const norm = function (x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(); };
const r2 = function (x) { return x == null || !isFinite(x) ? null : Math.round(x * 100) / 100; };
const div = function (a, b) { return a != null && b ? a / b : null; };
function colLetra(i) { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function filasMeta(m) {
  if (!m) return {};
  const gasto = m.gasto, imp = m.imp != null ? m.imp : m.impresiones, clics = m.clics;
  return {
    'inversión publicitaria meta + iva': r2(gasto * IVA), 'inversión total': r2(gasto * IVA),
    'ctr meta': div(clics, imp) != null ? Math.round(div(clics, imp) * 10000) / 10000 : null,
    'cpc meta': r2(div(gasto, clics)), 'cpm meta': r2(div(gasto * 1000, imp)), 'impresiones meta': imp,
    'visitas página de registro a meta. tf': m.landing
  };
}
async function lanzamientos(t, dry) {
  const P = '🟢 M.LANZAMIENTOS';
  const hoja = (await sheets(t, '/values/' + encodeURIComponent(P + '!A1:AN120') + '?valueRenderOption=FORMULA&dateTimeRenderOption=SERIAL_NUMBER')).values || [];
  const fila = {}; hoja.forEach(function (f, i) { if (f[0] != null && f[0] !== '') fila[norm(f[0])] = i; });
  const cab = hoja[1] || [];
  const cols = [];   // { i, tipo: 'circulo'|'masterclass', dia }
  for (let i = 1; i < cab.length; i++) {
    const v = cab[i];
    if (typeof v === 'number') { const d = fechaCelda(v); if (d >= '2026-12-02') cols.push({ i: i, tipo: 'circulo', dia: d }); }
    else if (/14-15-16 diciembre/i.test(String(v || ''))) cols.push({ i: i, tipo: 'masterclass', dia: MASTER.MC.dias[0] });
  }
  if (!cols.length) return { columnas: 0 };
  // Celdas que ya escribió esta tarea (pestaña ⚙️ SYNC, columna F). La pestaña se crea si no existe.
  try { await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: '⚙️ SYNC' } } }] }) }); } catch (e) { /* ya existe */ }
  let nuestras = [];
  try { nuestras = ((await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!F2:F2000'))).values || []).map(function (f) { return f[0]; }).filter(Boolean); } catch (e) { nuestras = []; }
  const nuestrasSet = new Set(nuestras);
  const circ = cols.filter(function (c) { return c.tipo === 'circulo'; }).map(function (c) { return c.dia; });
  const [E, M] = await Promise.all([
    circ.length ? EDIC.ediciones(circ, 6).catch(function () { return null; }) : null,
    cols.some(function (c) { return c.tipo === 'masterclass'; }) ? MASTER.masterclass().catch(function () { return null; }) : null
  ]);
  const datos = [];
  cols.forEach(function (c) {
    let v = {};
    if (c.tipo === 'circulo') {
      const e = E && (E.ediciones || []).find(function (x) { return x.directo === c.dia; });
      if (!e || e.estado === 'sin empezar') return;
      v = filasMeta(e.meta);
      v['lead registro a meta. tf'] = e.registros ? e.registros.ads : null;
      v['total lead org'] = e.registros ? e.registros.org : null;
      if (e.grupo) v['comunidad whatsapp'] = e.grupo.siguen != null ? e.grupo.siguen : e.grupo.entran;
      // El Círculo no tiene enlace al directo con seguimiento (sale 0): la asistencia se deja como la pongan a mano.
      v['asistentes en directo día 1 /grabacion'] = '';
      if (e.agenda) { v['número sesiones agendadas'] = e.agenda.agendadas; v['número de sesiones realizadas'] = e.agenda.hechas; }
      if (e.ventasVentana) { v['número ventas totales producto principal'] = e.ventasVentana.lanzamiento.compras; v['número ventas totales donw sell'] = e.ventasVentana.downsell.compras; }
    } else {
      if (!M) return;
      v = filasMeta(M.meta ? M.meta.total : null);
      v['lead registro a meta. tf'] = M.registros.ads; v['total lead org'] = M.registros.org;
      if (M.grupo) v['comunidad whatsapp'] = M.grupo.total.siguen;
      // La asistencia a los directos no se mide sola (el enlace con seguimiento no se usó): se pone a mano desde el informe de Zoom.
      // Se vacían las celdas que esta tarea hubiera escrito antes (salía 0).
      ['asistentes en directo día 1 /grabacion', 'asistentes en directo día 2 /grabacion 2', 'asistentes en directo día 3'].forEach(function (k) { v[k] = ''; });
      if (M.citas) { v['número sesiones agendadas'] = M.citas.agendadas; v['número de sesiones realizadas'] = M.citas.hechas; }
      if (M.venta) {
        const pp = M.venta.porProducto.filter(function (x) { return !/11 pasos|joven/i.test(x.producto); }).reduce(function (s, x) { return s + x.compras; }, 0);
        const ds = M.venta.porProducto.filter(function (x) { return /11 pasos/i.test(x.producto); }).reduce(function (s, x) { return s + x.compras; }, 0);
        v['número ventas totales producto principal'] = pp; v['número ventas totales donw sell'] = ds;
      }
    }
    v['precio del producto principal'] = PRECIO.pp; v['precio donw sell (11 pasos)'] = PRECIO.ds;
    Object.keys(v).forEach(function (k) {
      if (v[k] == null || fila[k] == null) return;
      const ref = colLetra(c.i) + (fila[k] + 1);
      const actual = (hoja[fila[k]] || [])[c.i];
      const vacia = actual == null || actual === '';
      if (typeof actual === 'string' && actual.charAt(0) === '=') return;          // fórmula: no se toca
      if (!vacia && !nuestrasSet.has(ref)) return;                                  // puesto a mano: no se toca
      if (!vacia && actual === v[k]) return;
      if (vacia && v[k] === '') return;
      datos.push({ range: P + '!' + ref, values: [[v[k]]] }); nuestrasSet.add(ref);
    });
  });
  if (dry || !datos.length) return { columnas: cols.length, celdas: datos.length, simulado: !!dry };
  await sheets(t, '/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'RAW', data: datos }) });
  const lista = Array.from(nuestrasSet).map(function (x) { return [x]; });
  await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!F1:F' + (lista.length + 1)) + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: [['Celdas que rellena la tarea']].concat(lista) }) });
  return { columnas: cols.length, celdas: datos.length };
}
const PRECIO = { pp: 2200, ds: 1795 };

// Google Ads (MCC de Qualivo): métricas por campaña entre dos fechas
async function googleCampanas(desde, hasta) {
  const dev = process.env.NURIA_GADS_DEV_TOKEN, cli = process.env.NURIA_GADS_CLIENTE, mcc = process.env.NURIA_GADS_MCC;
  if (!dev || !cli) return null;
  const t = await N.tokenGoogle('https://www.googleapis.com/auth/adwords');
  if (!t) return null;
  const h = { Authorization: 'Bearer ' + t, 'developer-token': dev, 'Content-Type': 'application/json' };
  if (mcc) h['login-customer-id'] = mcc;
  const r = await fetch('https://googleads.googleapis.com/v25/customers/' + cli + '/googleAds:searchStream', { method: 'POST', headers: h,
    body: JSON.stringify({ query: 'SELECT campaign.name, campaign.status, metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions FROM campaign WHERE segments.date BETWEEN \'' + desde + '\' AND \'' + hasta + '\'' }) });
  if (!r.ok) throw new Error('Google Ads ' + r.status);
  const out = {};
  (await r.json()).forEach(function (lote) { (lote.results || []).forEach(function (x) {
    const n = x.campaign.name, m = x.metrics || {}, o = out[n] = out[n] || { nombre: n, estado: x.campaign.status, gasto: 0, imp: 0, clics: 0, conv: 0 };
    o.gasto += Number(m.costMicros || 0) / 1e6; o.imp += Number(m.impressions || 0); o.clics += Number(m.clicks || 0); o.conv += Number(m.conversions || 0);
  }); });
  return Object.keys(out).map(function (k) { return out[k]; }).filter(function (x) { return x.imp > 0; }).sort(function (a, b) { return b.gasto - a.gasto; });
}
// 🟣 M. EVERGREN: Google Ads por mes (todo el Google Ads de Nuria es Evergreen/VSL). Columnas C..N = enero..diciembre,
// etiquetas en la columna B. Rellena desde agosto: inversión (sin IVA, como venía), CTR, CPC e impresiones.
// Mismas reglas: solo celdas vacías o propias, nunca fórmulas.
async function evergreen(t, dry) {
  const P = '🟣 M. EVERGREN';
  const dev = process.env.NURIA_GADS_DEV_TOKEN, cli = process.env.NURIA_GADS_CLIENTE, mcc = process.env.NURIA_GADS_MCC;
  if (!dev || !cli) return { celdas: 0, nota: 'sin Google Ads' };
  const tg = await N.tokenGoogle('https://www.googleapis.com/auth/adwords');
  const h = { Authorization: 'Bearer ' + tg, 'developer-token': dev, 'Content-Type': 'application/json' };
  if (mcc) h['login-customer-id'] = mcc;
  const hoy = N.diaMadrid(new Date());
  const r = await fetch('https://googleads.googleapis.com/v25/customers/' + cli + '/googleAds:searchStream', { method: 'POST', headers: h,
    body: JSON.stringify({ query: 'SELECT segments.month, metrics.cost_micros, metrics.impressions, metrics.clicks FROM customer WHERE segments.date BETWEEN \'2026-08-01\' AND \'' + hoy + '\'' }) });
  if (!r.ok) throw new Error('Google Ads ' + r.status);
  const mes = {};
  (await r.json()).forEach(function (lote) { (lote.results || []).forEach(function (x) {
    const k = Number(String(x.segments.month).slice(5, 7)), m = x.metrics || {}, o = mes[k] = mes[k] || { gasto: 0, imp: 0, clics: 0 };
    o.gasto += Number(m.costMicros || 0) / 1e6; o.imp += Number(m.impressions || 0); o.clics += Number(m.clicks || 0);
  }); });
  const hoja = (await sheets(t, '/values/' + encodeURIComponent(P + '!A1:O80') + '?valueRenderOption=FORMULA')).values || [];
  const fila = {}; hoja.forEach(function (f, i) { if (f[1] != null && f[1] !== '') fila[norm(f[1])] = i; });
  let nuestras = [];
  try { nuestras = ((await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!F2:F2000'))).values || []).map(function (f) { return f[0]; }).filter(Boolean); } catch (e) { nuestras = []; }
  const set = new Set(nuestras), datos = [];
  Object.keys(mes).forEach(function (k) {
    const o = mes[k], col = 1 + Number(k);   // enero = C (índice 2)
    const v = { 'inversión publicitaria google': r2(o.gasto), 'ctr google': o.imp ? Math.round(o.clics / o.imp * 10000) / 10000 : null, 'cpc google': r2(div(o.gasto, o.clics)), 'impresiones google': o.imp };
    Object.keys(v).forEach(function (lab) {
      if (v[lab] == null || fila[lab] == null) return;
      const ref = colLetra(col) + (fila[lab] + 1), actual = (hoja[fila[lab]] || [])[col], vacia = actual == null || actual === '';
      if (typeof actual === 'string' && actual.charAt(0) === '=') return;
      if (!vacia && !set.has('EVG!' + ref)) return;
      if (!vacia && actual === v[lab]) return;
      datos.push({ range: P + '!' + ref, values: [[v[lab]]] }); set.add('EVG!' + ref);
    });
  });
  if (dry || !datos.length) return { celdas: datos.length };
  await sheets(t, '/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'RAW', data: datos }) });
  const lista = Array.from(set).map(function (x) { return [x]; });
  await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!F1:F' + (lista.length + 1)) + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: [['Celdas que rellena la tarea']].concat(lista) }) });
  return { celdas: datos.length };
}

// ---------- 📊 CONVERSIÓN (pedido por Nuria el 18-dic) ----------
// Conversión del equipo comercial por embudo y mes, desde enero de 2026, con el mismo cálculo que la «comparativa de
// embudos» de Intelligence: citas por fecha de la llamada; hechas = «showed»; ventas de la hoja asignadas al embudo de
// la última cita antes de comprar. Cada pasada horaria recalcula el mes en curso y completa hasta 2 meses que falten
// (los meses cerrados no se recalculan). Intelligence lee esta pestaña.
const P_CONV = '📊 CONVERSIÓN';
const P_CONV_CL = '📊 CONVERSIÓN CLOSERS';
const CAB_CONV_CL = ['Mes', 'Closer', 'Embudo', 'Citas agendadas', 'Llamadas hechas', 'No-show', 'Canceladas', 'Ventas', 'Facturación €', '% cierre (ventas / hechas)', 'Actualizado'];
const CAB_CONV = ['Mes', 'Embudo', 'Leads', 'Citas agendadas', 'Llamadas hechas', 'Canceladas', 'Ventas', 'Facturación €', '% hechas / agendadas', '% cierre (ventas / hechas)', '% ventas / agendadas', '% ventas / leads', 'Actualizado'];
async function conversion(t, dry) {
  try { await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: P_CONV } } }] }) }); } catch (e) { /* ya existe */ }
  const hoja = ((await sheets(t, '/values/' + encodeURIComponent(P_CONV + '!A2:M2000') + LECTURA)).values || []).filter(function (f) { return f[0]; });
  const hoy = N.diaMadrid(new Date()), mesHoy = hoy.slice(0, 7);
  const meses = []; for (let m = 1; ; m++) { const k = '2026-' + String(m).padStart(2, '0'); if (k > mesHoy || m > 12) break; meses.push(k); }
  if (mesHoy > '2026-12') meses.push(mesHoy);
  // Pestaña de closers (closer × embudo × mes), del mismo cálculo
  try { await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: P_CONV_CL } } }] }) }); } catch (e) { /* ya existe */ }
  const hojaCl = ((await sheets(t, '/values/' + encodeURIComponent(P_CONV_CL + '!A2:K4000') + LECTURA)).values || []).filter(function (f) { return f[0]; });
  const conCl = new Set(hojaCl.map(function (f) { return String(f[0]); }));
  const hechos = new Set(hoja.map(function (f) { return String(f[0]); }).filter(function (m) { return conCl.has(m); }));
  const toca = [mesHoy].concat(meses.filter(function (m) { return m !== mesHoy && !hechos.has(m); }).slice(0, 2));
  const siguiente = function (m) { const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 1)); return d.toISOString().slice(0, 10); };
  const pc = function (a, b) { return a != null && b ? Math.round(a / b * 1000) / 1000 : ''; };
  const nuevas = [], nuevasCl = [];
  for (const m of toca) {
    const d = await COMPARA.comparativa(m + '-01', siguiente(m));
    Object.keys(d.closersPorEmbudo || {}).forEach(function (emb) {
      d.closersPorEmbudo[emb].forEach(function (c) {
        nuevasCl.push([m, c.closer, emb, c.agendadas, c.presentadas, c.noShow, c.canceladas, c.ventas, r2(c.facturacion), pc(c.ventas, c.presentadas), hoy]);
      });
    });
    d.filas.forEach(function (f) {
      if (!(f.agendadas || f.ventas || f.leads)) return;
      nuevas.push([m, f.embudo, f.leads == null ? '' : f.leads, f.agendadas == null ? '' : f.agendadas, f.presentadas == null ? '' : f.presentadas, f.canceladas == null ? '' : f.canceladas,
        f.ventas, r2(f.facturacion), pc(f.presentadas, f.agendadas), pc(f.ventas, f.presentadas), pc(f.ventas, f.agendadas), pc(f.ventas, f.leads), hoy]);
    });
  }
  const resto = hoja.filter(function (f) { return toca.indexOf(String(f[0])) < 0; });
  const todas = resto.concat(nuevas).sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])) || String(a[1]).localeCompare(String(b[1])); });
  if (dry) return { meses: toca, filas: nuevas.length };
  await sheets(t, '/values/' + encodeURIComponent(P_CONV + '!A1:M2000') + ':clear', { method: 'POST', body: '{}' });
  await sheets(t, '/values/' + encodeURIComponent(P_CONV + '!A1:M' + (todas.length + 1)) + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: [CAB_CONV].concat(todas) }) });
  const todasCl = hojaCl.filter(function (f) { return toca.indexOf(String(f[0])) < 0; }).concat(nuevasCl)
    .sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])) || String(a[2]).localeCompare(String(b[2])) || (Number(b[7]) || 0) - (Number(a[7]) || 0); });
  await sheets(t, '/values/' + encodeURIComponent(P_CONV_CL + '!A1:K4000') + ':clear', { method: 'POST', body: '{}' });
  await sheets(t, '/values/' + encodeURIComponent(P_CONV_CL + '!A1:K' + (todasCl.length + 1)) + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: [CAB_CONV_CL].concat(todasCl) }) });
  return { meses: toca, filas: nuevas.length };
}

// Lista de campañas de Google del último mes en ⚙️ SYNC (columnas H a M), para decidir qué es de cada lanzamiento
async function listaGoogle(t) {
  const hoy = N.diaMadrid(new Date());
  let L; try { L = await googleCampanas(N.sumaDias(hoy, -30), hoy); } catch (e) { L = [{ nombre: 'ERROR ' + String(e.message || e).slice(0, 80) }]; }
  if (!L) L = [{ nombre: 'Sin credenciales de Google Ads' }];
  const filas = [['Google Ads · últimos 30 días', 'Estado', 'Gasto €', 'Impresiones', 'Clics', 'Conversiones']].concat(L.map(function (x) { return [x.nombre, x.estado || '', r2(x.gasto), x.imp, x.clics, r2(x.conv)]; }));
  await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!H1:M' + filas.length) + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: filas }) });
}

// Deja el resultado de cada pasada en la pestaña «⚙️ SYNC» (la crea si no existe), para ver de un vistazo si funciona.
async function estado(t, resultado) {
  try { await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: '⚙️ SYNC' } } }] }) }); } catch (e) { /* ya existe */ }
  const ahora = new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' });
  const valores = [['Última pasada', 'Resultado', 'Agendas nuevas', 'Ventas nuevas', 'Lanzamientos: celdas'],
    [ahora, resultado.ok ? 'OK' : 'ERROR: ' + resultado.error, resultado.agendas ? resultado.agendas.nuevas : '', resultado.ventas ? resultado.ventas.nuevas : '', resultado.lanz ? resultado.lanz.celdas + ' (+' + (resultado.lanz.evergreen || 0) + ' Google en Evergreen; conversión: ' + (resultado.lanz.conversion && resultado.lanz.conversion.meses ? resultado.lanz.conversion.meses.join(', ') : 'error ' + (resultado.lanz.conversion || {}).error) + ')' : '(cada hora)']];
  try { await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!A1:E2') + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: valores }) }); } catch (e) { /* no bloquea */ }
}

module.exports = async function (req, res) {
  const tok = String((req.headers.authorization || '').replace(/^Bearer\s+/, ''));
  const ok = (process.env.CRON_SECRET && tok === process.env.CRON_SECRET) || crypto.createHash('sha256').update(tok).digest('hex') === HASH;
  if (!ok) return res.status(401).json({ ok: false });
  const dry = String((req.query && req.query.dry) || '') === '1';
  try {
    const t = await N.tokenGoogle('https://www.googleapis.com/auth/spreadsheets');
    if (!t) return res.status(500).json({ ok: false, error: 'sin credenciales de Google' });
    const usuarios = {};
    let a = null, v = null, l = null;
    const toca = new Date().getUTCMinutes() < 15 || String((req.query && req.query.lanz) || '') === '1';
    try {
      ((await N.ghl('/users/?locationId=' + LOC())).users || []).forEach(function (u) { usuarios[u.id] = u.name || [u.firstName, u.lastName].filter(Boolean).join(' '); });
      a = await agendas(t, usuarios, dry);
      v = await ventas(t, usuarios, dry);
      if (toca) {
        l = await lanzamientos(t, dry);
        l.evergreen = (await evergreen(t, dry).catch(function (e) { return { celdas: 0, error: String(e.message || e).slice(0, 80) }; })).celdas;
        l.conversion = await conversion(t, dry).catch(function (e) { return { error: String(e.message || e).slice(0, 80) }; });
      }
    } catch (e) {
      const r = { ok: false, error: String(e.message || e).slice(0, 300), agendas: a, ventas: v, lanz: l };
      if (!dry) await estado(t, r);
      return res.status(500).json(r);
    }
    const r = { ok: true, agendas: a, ventas: v, lanz: l };
    if (!dry) { await estado(t, r); await listaGoogle(t).catch(function () {}); }
    return res.json(r);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 300) });
  }
};
