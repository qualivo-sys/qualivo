// Nuria · Excel de métricas propio de Qualivo («NR [2026] - MÉTRICAS · Qualivo (automático)», en el Drive de Maikel).
// Copia de la plantilla de MindSell. Cada 15 min (tarea programada de Vercel) añade solas las filas nuevas de:
//   - 🟡 AGENDAS: cada cita reservada en los calendarios de Kliking (fecha de creación, closer, grupo de calendario, contacto y UTMs);
//   - 🟠 VENTAS: cada venta de las fichas en «💰 Ganado», según «Fecha de la Venta». Una segunda compra (nueva fecha) es una fila nueva,
//     aunque la ficha ya estuviera en Ganado.
// No duplica: compara con lo que ya hay en la hoja (email o teléfono + fecha; en ventas, también el producto).
// ?dry=1 calcula sin escribir. Protegido con CRON_SECRET o con el token interno (solo se guarda su hash).
const crypto = require('crypto');
const N = require('./_nuria-semana');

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
  const actual = (await sheets(t, '/values/' + encodeURIComponent(P + '!A:G') + LECTURA)).values || [];
  const ya = new Set(actual.map(function (f) { return clave(f[4], f[5], fechaCelda(f[0]), f[6]); }));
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
    const k = clave(c.email, c.phone, fecha, prod);
    if (ya.has(k)) return;
    ya.add(k);
    filas.push([ddmm(fecha), usuarios[c.assignedTo] || '', campo(c, CF.fuenteVenta), nombre(c), c.email || '', tel(c.phone), prod,
      campo(c, CF.campIni), campo(c, CF.medio), campo(c, CF.contenido), campo(c, CF.fuenteIni), campo(c, CF.termino), campo(c, CF.campFin),
      campo(c, CF.facturacion), campo(c, CF.cash), campo(c, CF.cuotas), campo(c, CF.pago), campo(c, CF.avatar), ddmm(campo(c, CF.cohorte))]);
  });
  filas.sort(function (a, b) { return fechaCelda(a[0]) < fechaCelda(b[0]) ? -1 : 1; });
  return anadir(t, P, 19, filas, actual, dry);
}

// Deja el resultado de cada pasada en la pestaña «⚙️ SYNC» (la crea si no existe), para ver de un vistazo si funciona.
async function estado(t, resultado) {
  try { await sheets(t, ':batchUpdate', { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: '⚙️ SYNC' } } }] }) }); } catch (e) { /* ya existe */ }
  const ahora = new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' });
  const valores = [['Última pasada', 'Resultado', 'Agendas nuevas', 'Ventas nuevas'],
    [ahora, resultado.ok ? 'OK' : 'ERROR: ' + resultado.error, resultado.agendas ? resultado.agendas.nuevas : '', resultado.ventas ? resultado.ventas.nuevas : '']];
  try { await sheets(t, '/values/' + encodeURIComponent('⚙️ SYNC!A1:D2') + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: valores }) }); } catch (e) { /* no bloquea */ }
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
    let a = null, v = null;
    try {
      ((await N.ghl('/users/?locationId=' + LOC())).users || []).forEach(function (u) { usuarios[u.id] = u.name || [u.firstName, u.lastName].filter(Boolean).join(' '); });
      a = await agendas(t, usuarios, dry);
      v = await ventas(t, usuarios, dry);
    } catch (e) {
      const r = { ok: false, error: String(e.message || e).slice(0, 300), agendas: a, ventas: v };
      if (!dry) await estado(t, r);
      return res.status(500).json(r);
    }
    const r = { ok: true, agendas: a, ventas: v };
    if (!dry) await estado(t, r);
    return res.json(r);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 300) });
  }
};
