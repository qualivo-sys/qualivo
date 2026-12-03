// Intelligence de Nuria · calidad del lead de Meta: de cada anuncio, cuántos registros acaban en cita, llamada hecha y venta.
// Cruza, para las ediciones elegidas de El Círculo:
//   - personas con la etiqueta «[registro ads] FECHA» y la campaña, el anuncio y la landing que Kliking guarda (UTM);
//   - citas creadas desde el directo de su edición (calendarios de Kliking);
//   - ventas del lanzamiento desde el directo (hoja de ventas, sin VSL ni webinar, sin 11 Pasos ni Programa Joven);
//   - gasto de Meta por anuncio en la ventana de captación de cada edición (viernes a jueves).
// Solo recuentos: ningún nombre, email ni teléfono sale de aquí.

const N = require('./_nuria-semana.js');
const NBSP = ' ';
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };
const espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

const norm = function (s) { return String(s || '').toLowerCase().replace(/\s*-\s*copia\b/g, '').replace(/\s+/g, ' ').trim(); };
function tipo(c) {
  c = norm(c);
  if (!c) return 'Sin dato';
  if (/nueva landing/.test(c)) return 'Nueva landing CBO';
  if (/ganadores/.test(c)) return 'Ganadores CBO';
  if (/\[tt\]/.test(c)) return 'TT';
  if (/abo/.test(c)) return 'ABO';
  return 'Otras';
}
function landing(u) { try { const p = new URL(u).pathname.replace(/\/$/, ''); return p.replace('/regitro-', '/registro-') || '/'; } catch (e) { return 'Sin dato'; } }

async function personas(d) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 500, page: page, filters: [{ field: 'tags', operator: 'eq', value: '[registro ads]' + NBSP + d }] } });
    (r.contacts || []).forEach(function (c) {
      const a = c.attributionSource || {};
      out.push({ ed: d, id: c.id, email: c.email ? String(c.email).toLowerCase() : null, camp: a.campaign || '', ad: a.utmContent || '', lp: landing(a.url),
        test: (c.tags || []).some(function (t) { return /completa test/i.test(t); }) });
    });
    if (!r.contacts || r.contacts.length < 500) break;
    await espera(300);
  }
  return out;
}

async function metaAnuncios(desde, hasta) {
  const token = process.env.NURIA_META_TOKEN, cuenta = process.env.NURIA_META_CUENTA;
  if (!token || !cuenta) return [];
  const q = new URLSearchParams({ access_token: token, level: 'ad', fields: 'ad_name,campaign_name,spend', time_range: JSON.stringify({ since: desde, until: hasta }), limit: '500' });
  let url = 'https://graph.facebook.com/v21.0/' + cuenta + '/insights?' + q;
  const out = [];
  while (url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Meta ' + r.status);
    const d = await r.json();
    (d.data || []).forEach(function (x) { if (/C[ÍI]RCULO/i.test(x.campaign_name || '')) out.push({ ad: norm(x.ad_name), tipo: tipo(x.campaign_name), gasto: Number(x.spend || 0) }); });
    url = d.paging && d.paging.next;
  }
  return out;
}

async function calidad(directos) {
  const hoy = N.diaMadrid(new Date());
  // 1) personas de cada edición (de una en una para no saturar Kliking)
  let P = [];
  for (const d of directos) { P = P.concat(await personas(d)); await espera(300); }
  // 2) citas creadas desde el primer directo
  const cals = ((await N.ghl('/calendars/?locationId=' + LOC(), { version: '2021-04-15' })).calendars || []);
  const a = Date.parse(directos[0] + 'T00:00:00+01:00'), b = Date.parse(N.sumaDias(hoy, 45) + 'T23:59:59+01:00');
  const citas = {};
  for (const c of cals) {
    const ev = (await N.ghl('/calendars/events?locationId=' + LOC() + '&calendarId=' + c.id + '&startTime=' + a + '&endTime=' + b, { version: '2021-04-15' })).events || [];
    ev.forEach(function (e) { if (e.appointmentStatus === 'invalid' || e.deleted) return; (citas[e.contactId] = citas[e.contactId] || []).push({ estado: e.appointmentStatus || '', creada: N.diaMadrid(new Date(e.dateAdded || e.startTime)) }); });
    await espera(200);
  }
  // 3) ventas del lanzamiento por email
  const ventas = {};
  ((await N.ventasHoja(directos[0]).catch(function () { return null; })) || []).forEach(function (v) {
    if (!v.email || v.puerta === 'VSL' || v.puerta === 'Webinar' || /11 pasos|joven/i.test(v.producto || '')) return;
    (ventas[String(v.email).toLowerCase()] = ventas[String(v.email).toLowerCase()] || []).push(v);
  });
  // 4) gasto de Meta por anuncio y por tipo de campaña, en la ventana de captación de cada edición
  const gAd = {}, gTipo = {};
  for (const d of directos) {
    const L = await metaAnuncios(N.sumaDias(d, -12), N.sumaDias(d, -6)).catch(function () { return []; });
    L.forEach(function (x) { gAd[x.ad] = (gAd[x.ad] || 0) + x.gasto; gTipo[x.tipo] = (gTipo[x.tipo] || 0) + x.gasto; });
  }
  // 5) cruce por persona
  P.forEach(function (p) {
    const cs = (citas[p.id] || []).filter(function (c) { return c.creada >= p.ed; });
    const vs = p.email ? (ventas[p.email] || []).filter(function (v) { return v.dia >= p.ed; }) : [];
    p.cita = cs.length > 0; p.hecha = cs.some(function (c) { return c.estado === 'showed'; });
    p.venta = vs.length > 0; p.fact = vs.reduce(function (s, v) { return s + (v.importe || 0); }, 0);
  });
  const agrupa = function (clave, gasto, minimo) {
    const o = {};
    P.forEach(function (p) {
      const k = clave(p) || 'Sin dato';
      const t = o[k] = o[k] || { nombre: k, registros: 0, citas: 0, hechas: 0, ventas: 0, facturacion: 0, test: 0 };
      t.registros++; if (p.cita) t.citas++; if (p.hecha) t.hechas++; if (p.venta) t.ventas++; t.facturacion += p.fact; if (p.test) t.test++;
    });
    return Object.keys(o).map(function (k) { const t = o[k]; t.gasto = gasto ? (gasto[k] != null ? gasto[k] : null) : null; return t; })
      .filter(function (t) { return t.registros >= (minimo || 1); })
      .sort(function (x, y) { return (y.gasto || 0) - (x.gasto || 0) || y.registros - x.registros; });
  };
  const total = agrupa(function () { return 'Total'; })[0] || { registros: 0, citas: 0, hechas: 0, ventas: 0, facturacion: 0, test: 0 };
  total.gasto = Object.keys(gTipo).reduce(function (s, k) { return s + gTipo[k]; }, 0);
  return {
    generado: Date.now(), ediciones: directos, total: total,
    porTipo: agrupa(function (p) { return tipo(p.camp); }, gTipo),
    porAnuncio: agrupa(function (p) { return norm(p.ad) || 'Sin dato'; }, gAd, 25),
    porLanding: agrupa(function (p) { return p.lp; }, null, 20),
    porTest: agrupa(function (p) { return p.test ? 'Hace el test «Mi noche»' : 'No hace el test'; })
  };
}

module.exports = { calidad: calidad };
