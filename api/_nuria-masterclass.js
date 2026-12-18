// Intelligence de Nuria · masterclass «Semana del Sueño» (14, 15 y 16 de diciembre de 2026).
// Junta, solo con recuentos (ningún nombre, email ni teléfono sale de aquí):
//   - Meta: campañas con «161226» en el nombre (gasto, impresiones, clics, visitas a la landing y registros), por campaña y por día;
//   - Kliking: personas con la etiqueta de registro de la masterclass (anuncios y orgánico), cuántas son nuevas y cuántas ya estaban en la base,
//     y la landing por la que entraron por primera vez;
//   - asistencia a cada directo: etiqueta «asiste masterclass día N · 2026-12-14» (enlace qualivo.io/api/nuria-zoom/?d=N&a={{contact.id}});
//   - citas reservadas desde el día 1 y ventas de la hoja desde el día 1 hasta el cierre, de las personas registradas;
//   - calidad por campaña: registros, citas, llamadas hechas y ventas de cada campaña;
//   - grupo de WhatsApp de la masterclass: foto de Funnelchat (_nuria-masterclass-grupo.json; Funnelchat no tiene API desde aquí);
//   - emails de campaña de Kliking de la masterclass (envío, entregados, abiertos, clics, fallos). Los de los workflows no salen por la API;
//   - reproducciones de la grabación de cada día en Vimeo (vídeos «Semana del sueño día N …» subidos desde el día 1; NURIA_VIMEO_TOKEN).

const N = require('./_nuria-semana.js');
const GRUPO = require('./_nuria-masterclass-grupo.json');
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };
const espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

const MC = {
  nombre: 'Semana del Sueño',
  codigoMeta: '161226',
  inicioCaptacion: '2026-12-04',
  dias: ['2026-12-14', '2026-12-15', '2026-12-16'],
  aperturaCarrito: '2026-12-16',      // las ventas de la edición cuentan desde que se abre el carrito (las del 14-15 son de la edición anterior)
  cierreVenta: '2026-12-22',          // provisional: el valor «webinar cierre carrito» de Kliking está PENDIENTE
  etiquetas: { ads: '14-12-2026 [registro webinar] ads', org: '14-12-2026 [registro webinar] org' },
  asistencia: function (n) { return 'asiste masterclass día ' + n + ' · 2026-12-14'; },
  // Asistentes en el Zoom de cada día según el informe de Zoom (puesto a mano; el enlace con seguimiento no se usó).
  // null = sin dato todavía. Si se mide por enlace y sale más, manda el enlace.
  asistenciaZoom: [381, 262, null]
};

async function personas(tag, tipo) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 500, page: page, filters: [{ field: 'tags', operator: 'eq', value: tag }] } });
    (r.contacts || []).forEach(function (c) {
      const a = c.attributionSource || {};
      let lp = 'Sin dato'; try { lp = new URL(a.url).pathname.replace(/\/$/, '') || '/'; } catch (e) { }
      const nom = String(c.firstName || c.contactName || '').trim().split(/\s+/)[0], ap = String(c.lastName || '').trim();
      // Último canal: última visita que guarda Kliking (lastAttributionSource) y campos de UTM finales de la ficha
      const la = c.lastAttributionSource || {}, cfv = function (id) { const x = (c.customFields || []).find(function (f) { return f.id === id; }); return x ? String(x.value || '').trim() : ''; };
      let ultimo = '';
      if (/link\.kliking\.io\/r\//.test(la.url || '')) {
        try { const pl = JSON.parse(Buffer.from(String(la.url).split('/').pop().split('.')[1], 'base64url').toString()); ultimo = pl.messageType === 'email' ? 'Clic en un email de Kliking' : pl.messageType === 'sms' ? 'Clic en un SMS' : 'Clic en un mensaje de Kliking (' + (pl.messageType || '?') + ')'; } catch (e) { ultimo = 'Clic en un mensaje de Kliking'; }
      } else if (la.utmSource || la.campaign) ultimo = [la.utmSource, la.utmMedium || la.medium, la.campaign].filter(Boolean).join(' · ');
      else if (/widget\/booking/.test(la.url || '')) ultimo = 'Directo al calendario';
      else if (la.sessionSource) ultimo = la.sessionSource;
      const fin = [cfv('c0JRDARsF5g1oMJBlm2O'), cfv('FmatDvADtaTL3H3Uk2k0'), cfv('qh8dWUKAxCVKMbL5i2a8')].filter(Boolean).join(' · ');
      out.push({ id: c.id, tipo: tipo, email: c.email ? String(c.email).toLowerCase() : null, alta: N.diaMadrid(new Date(c.dateAdded)), lp: lp, camp: a.campaign || '', fuenteUtm: a.utmSource || a.sessionSource || '', anuncio: a.utmContent || '', tags: c.tags || [], ultimo: ultimo, utmFinal: fin, nombre: nom ? nom + (ap ? ' ' + ap.charAt(0) + '.' : '') : 'Sin nombre' });
    });
    if (!r.contacts || r.contacts.length < 500) break;
    await espera(250);
  }
  return out;
}

function accion(x, t) { return (x.actions || []).filter(function (a) { return a.action_type === t; }).reduce(function (s, a) { return s + Number(a.value || 0); }, 0); }
async function meta(desde, hasta) {
  const token = process.env.NURIA_META_TOKEN, cuenta = process.env.NURIA_META_CUENTA;
  if (!token || !cuenta) return null;
  const q = new URLSearchParams({ access_token: token, level: 'campaign', fields: 'campaign_name,spend,impressions,inline_link_clicks,actions', time_increment: '1', time_range: JSON.stringify({ since: desde, until: hasta }), filtering: JSON.stringify([{ field: 'campaign.name', operator: 'CONTAIN', value: MC.codigoMeta }]), limit: '500' });
  let url = 'https://graph.facebook.com/v21.0/' + cuenta + '/insights?' + q;
  const out = [];
  while (url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Meta ' + r.status);
    const d = await r.json();
    (d.data || []).forEach(function (x) { out.push({ dia: x.date_start, campana: x.campaign_name, gasto: Number(x.spend || 0), imp: Number(x.impressions || 0), clics: Number(x.inline_link_clicks || 0), landing: accion(x, 'landing_page_view'), registros: accion(x, 'complete_registration') }); });
    url = d.paging && d.paging.next;
  }
  return out;
}

// Emails de campaña de Kliking de la masterclass: los que llevan «14-12-2026» en el nombre, o los programados desde el inicio de la
// captación que hablan de la semana, el directo o el replay (sin los de El Círculo). Solo recuentos.
async function emails() {
  const r = await N.ghl('/emails/schedule?locationId=' + LOC() + '&limit=50&showStats=true', {});
  const ini = Date.parse(MC.inicioCaptacion + 'T00:00:00+01:00');
  return (r.schedules || []).filter(function (x) {
    if (x.deleted || x.archived || x.status === 'draft') return false;
    const n = String(x.name || '');
    if (/c[ií]rculo/i.test(n)) return false;
    const cuando = Date.parse(x.dateScheduled || x.nextProcessingOn || x.createdAt || 0);
    return /14-12-2026/.test(n) || (cuando >= ini && /semana|sue[ñn]o|directo|replay|masterclass/i.test(n));
  }).map(function (x) {
    const hecho = x.status === 'complete';
    return {
      nombre: x.name, asunto: x.subject || '', estado: hecho ? 'enviado' : x.status === 'active' ? 'programado' : x.status,
      envio: x.dateScheduled || x.nextProcessingOn || null,
      total: hecho ? (x.totalCount || 0) : null, entregados: hecho ? (x.delivered || 0) : null,
      abiertos: hecho ? (x.opened || 0) : null, clics: hecho ? (x.clicked || 0) : null, fallos: x.failed || 0
    };
  }).sort(function (a, b) { return String(a.envio).localeCompare(String(b.envio)); });
}

function corto(c) { return String(c || '').replace(/^\W+/, '').replace(/\s*\[REGISTROS\]\[ESPAÑA\]\s*\[SEMANA DUERME BIEN\]/i, '').replace(/\s+/g, ' ').trim(); }

// Reproducciones en Vimeo de la grabación de cada día (solo recuentos)
async function grabaciones() {
  const token = process.env.NURIA_VIMEO_TOKEN;
  if (!token) return null;
  const r = await fetch('https://api.vimeo.com/me/videos?per_page=50&sort=date&query=' + encodeURIComponent('Semana del sueño') + '&fields=uri,name,created_time,stats.plays', { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.vimeo.*+json;version=3.4' } });
  if (!r.ok) return null;
  const out = {};
  ((await r.json()).data || []).forEach(function (v) {
    const m = /d[ií]a\s*(\d)/i.exec(v.name || '');
    if (!m || String(v.created_time || '') < MC.dias[0]) return;
    const n = Number(m[1]);
    if (!out[n] || v.created_time > out[n].subido) out[n] = { dia: n, reproducciones: Number((v.stats && v.stats.plays) || 0), subido: v.created_time };
  });
  return { leido: Date.now(), dias: Object.keys(out).sort().map(function (k) { return out[k]; }) };
}

async function masterclass() {
  const hoy = N.diaMadrid(new Date());
  const finMeta = hoy < MC.dias[2] ? hoy : MC.dias[2];
  const [M, ads, org, ventas, E, V] = await Promise.all([
    meta(MC.inicioCaptacion, finMeta).catch(function () { return null; }),
    personas(MC.etiquetas.ads, 'ads'),
    personas(MC.etiquetas.org, 'org'),
    N.ventasHoja(MC.dias[0]).catch(function () { return null; }),
    emails().catch(function () { return null; }),
    grabaciones().catch(function () { return null; })
  ]);
  const P = ads.concat(org);
  const ids = new Set(P.map(function (p) { return p.id; }));
  const mails = new Set(P.map(function (p) { return p.email; }).filter(Boolean));

  // Asistencia por día (etiquetas del enlace de Zoom con seguimiento)
  const asistencia = MC.dias.map(function (d, i) {
    const enlace = P.filter(function (p) { return p.tags.indexOf(MC.asistencia(i + 1)) >= 0; }).length, zoom = MC.asistenciaZoom[i];
    return { dia: d, personas: zoom != null && zoom > enlace ? zoom : (enlace || zoom), enlace: enlace, zoom: zoom, fuente: zoom != null && zoom >= enlace ? 'zoom' : (enlace ? 'enlace' : null) };
  });

  // Citas reservadas desde el día 1 por personas registradas
  let citas = null;
  if (hoy >= MC.dias[0]) {
    citas = { agendadas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0 };
    const cals = ((await N.ghl('/calendars/?locationId=' + LOC(), { version: '2021-04-15' })).calendars || []);
    const a = Date.parse(MC.dias[0] + 'T00:00:00+01:00'), b = Date.parse(N.sumaDias(MC.cierreVenta, 30) + 'T23:59:59+01:00');
    const por = {}, quien = {}, calDe = {};
    const usuarios = {};
    ((await N.ghl('/users/?locationId=' + LOC())).users || []).forEach(function (u) { usuarios[u.id] = String(u.firstName || u.name || '').trim().split(/\s+/)[0] || 'Sin nombre'; });
    for (const c of cals) {
      const ev = (await N.ghl('/calendars/events?locationId=' + LOC() + '&calendarId=' + c.id + '&startTime=' + a + '&endTime=' + b, { version: '2021-04-15' })).events || [];
      ev.forEach(function (e) {
        const creada = N.diaMadrid(new Date(e.dateAdded || e.startTime));
        if (!ids.has(e.contactId) || e.appointmentStatus === 'invalid' || creada < MC.dias[0] || creada > MC.cierreVenta) return;
        (por[e.contactId] = por[e.contactId] || []).push(e.appointmentStatus || '');
        if (e.appointmentStatus !== 'cancelled' || !quien[e.contactId]) { quien[e.contactId] = usuarios[e.assignedUserId] || 'Sin asignar'; calDe[e.contactId] = String(c.name || '').replace(/^[^A-Za-zÁÉÍÓÚáéíóúÑñ]+/, '').trim(); }
      });
      await espera(150);
    }
    const cl = {};
    Object.keys(por).forEach(function (k) {
      const L = por[k]; citas.agendadas++;
      const o = cl[quien[k]] = cl[quien[k]] || { closer: quien[k], agendadas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0, ventas: 0, facturacion: 0, cobrado: 0 };
      o.agendadas++;
      if (L.indexOf('showed') >= 0) { citas.hechas++; o.hechas++; } else if (L.indexOf('noshow') >= 0) { citas.noShow++; o.noShow++; } else if (L.indexOf('cancelled') >= 0) { citas.canceladas++; o.canceladas++; } else { citas.pendientes++; o.pendientes++; }
    });
    // Por calendario (el de la última cita no cancelada de cada persona)
    const porCal = {};
    Object.keys(por).forEach(function (k) {
      const L = por[k], n = calDe[k] || 'Sin calendario';
      const o = porCal[n] = porCal[n] || { calendario: n, agendadas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0, ventas: 0, facturacion: 0 };
      o.agendadas++;
      if (L.indexOf('showed') >= 0) o.hechas++; else if (L.indexOf('noshow') >= 0) o.noShow++; else if (L.indexOf('cancelled') >= 0) o.canceladas++; else o.pendientes++;
    });
    citas._closers = cl; citas._cal = calDe; citas._porCal = porCal;
    citas._por = por;
  }

  // Ventas de la hoja desde el día 1 hasta el cierre: todas, y las de personas registradas
  let venta = null;
  if (ventas) {
    const enVentana = ventas.filter(function (v) { return v.dia >= MC.aperturaCarrito && v.dia <= MC.cierreVenta; });
    const deRegistradas = enVentana.filter(function (v) { return v.email && mails.has(v.email); });
    const suma = function (L) { return { compras: L.length, facturacion: L.reduce(function (s, x) { return s + (x.importe || 0); }, 0), cobrado: L.reduce(function (s, x) { return s + (x.cobrado || 0); }, 0) }; };
    const porProd = {}; deRegistradas.forEach(function (v) { const k = v.producto || 'Sin producto'; const o = porProd[k] = porProd[k] || { producto: k, compras: 0, facturacion: 0 }; o.compras++; o.facturacion += v.importe || 0; });
    const porDiaV = {}; deRegistradas.forEach(function (v) { const o = porDiaV[v.dia] = porDiaV[v.dia] || { dia: v.dia, ventas: 0, facturacion: 0 }; o.ventas++; o.facturacion += v.importe || 0; });
    const porMail = {}; P.forEach(function (p) { if (p.email) porMail[p.email] = p; });
    const calDeC = citas && citas._cal ? citas._cal : {};
    const detalle = enVentana.map(function (v) {
      const p = porMail[v.email];
      return { dia: v.dia, nombre: p ? p.nombre : 'No inscrita', closer: String(v.closer || '').trim().split(/\s+/)[0] || '—', fuenteVenta: v.fuente || '—', producto: v.producto || '—', importe: v.importe || 0, cobrado: v.cobrado || 0,
        inscrita: !!p, registro: p ? (p.tipo === 'ads' ? 'Anuncios' : 'Orgánico') : '—', alta: p ? p.alta : null, nueva: p ? p.alta >= MC.inicioCaptacion : null,
        calendario: p && calDeC[p.id] ? calDeC[p.id] : (p ? 'Sin cita en esta edición' : '—'), campana: p ? corto(p.camp) || 'Sin dato' : '—', anuncio: p ? p.anuncio : '', landing: p ? p.lp : '—', fuenteUtm: p ? p.fuenteUtm : '', ultimo: p ? p.ultimo : '', utmFinal: p ? p.utmFinal : '' };
    });
    if (citas && citas._porCal) detalle.forEach(function (x) { if (!x.inscrita) return; const o = citas._porCal[x.calendario]; if (o) { o.ventas++; o.facturacion += x.importe || 0; } });
    venta = { detalle: detalle, todas: suma(enVentana), deRegistradas: suma(deRegistradas), porProducto: Object.keys(porProd).map(function (k) { return porProd[k]; }), porDia: Object.keys(porDiaV).sort().map(function (k) { return porDiaV[k]; }), _mails: deRegistradas.map(function (v) { return v.email; }) };
    // Ventas por closer (columna «Closer» de la hoja), sumadas a la tabla de closers de las citas
    if (citas && citas._closers) {
      deRegistradas.forEach(function (v) {
        const n = String(v.closer || '').trim().split(/\s+/)[0] || 'Sin asignar';
        const k = Object.keys(citas._closers).find(function (x) { return x.toLowerCase() === n.toLowerCase(); }) || n;
        const o = citas._closers[k] = citas._closers[k] || { closer: k, agendadas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0, ventas: 0, facturacion: 0, cobrado: 0 };
        o.ventas++; o.facturacion += v.importe || 0; o.cobrado += v.cobrado || 0;
      });
    }
  }

  // Captación: totales, por día y por campaña
  const tot = { gasto: 0, imp: 0, clics: 0, landing: 0, registros: 0 };
  const porDia = {}, porCamp = {};
  (M || []).forEach(function (x) {
    ['gasto', 'imp', 'clics', 'landing', 'registros'].forEach(function (k) { tot[k] += x[k]; });
    const d = porDia[x.dia] = porDia[x.dia] || { dia: x.dia, gasto: 0, registros: 0 }; d.gasto += x.gasto; d.registros += x.registros;
    const c = porCamp[x.campana] = porCamp[x.campana] || { nombre: corto(x.campana), completo: x.campana, gasto: 0, imp: 0, clics: 0, landing: 0, registros: 0 };
    ['gasto', 'imp', 'clics', 'landing', 'registros'].forEach(function (k) { c[k] += x[k]; });
  });

  // Calidad por campaña de Kliking (UTM de la primera visita) y por landing
  const citasDe = citas && citas._por ? citas._por : {};
  const vendidas = new Set(venta ? venta._mails : []);
  const agrupa = function (clave, minimo) {
    const o = {};
    P.forEach(function (p) {
      const k = clave(p) || 'Sin dato';
      const t = o[k] = o[k] || { nombre: k, registros: 0, nuevos: 0, citas: 0, hechas: 0, ventas: 0 };
      t.registros++; if (p.alta >= MC.inicioCaptacion) t.nuevos++;
      const cs = citasDe[p.id]; if (cs) { t.citas++; if (cs.indexOf('showed') >= 0) t.hechas++; }
      if (p.email && vendidas.has(p.email)) t.ventas++;
    });
    return Object.keys(o).map(function (k) { return o[k]; }).filter(function (t) { return t.registros >= (minimo || 1); }).sort(function (a, b) { return b.registros - a.registros; });
  };
  const closers = citas && citas._closers ? Object.keys(citas._closers).map(function (k) { return citas._closers[k]; }).sort(function (a, b) { return b.ventas - a.ventas || b.agendadas - a.agendadas; }) : null;
  const porCalendario = citas && citas._porCal ? Object.keys(citas._porCal).map(function (k) { return citas._porCal[k]; }).sort(function (a, b) { return b.agendadas - a.agendadas; }) : null;
  if (citas) { delete citas._por; delete citas._closers; delete citas._cal; delete citas._porCal; }
  if (venta) delete venta._mails;

  return {
    generado: Date.now(), hoy: hoy, nombre: MC.nombre, dias: MC.dias, inicioCaptacion: MC.inicioCaptacion, aperturaCarrito: MC.aperturaCarrito, cierreVenta: MC.cierreVenta,
    estado: hoy < MC.dias[0] ? 'captando' : hoy <= MC.dias[2] ? 'directos' : hoy <= MC.cierreVenta ? 'venta abierta' : 'cerrada',
    meta: M ? { total: tot, porDia: Object.keys(porDia).sort().map(function (k) { return porDia[k]; }), porCampana: Object.keys(porCamp).map(function (k) { return porCamp[k]; }).sort(function (a, b) { return b.gasto - a.gasto; }) } : null,
    registros: { total: P.length, ads: ads.length, org: org.length, nuevos: P.filter(function (p) { return p.alta >= MC.inicioCaptacion; }).length },
    asistencia: asistencia,
    citas: citas, venta: venta, closers: closers, porCalendario: porCalendario, emails: E, grabaciones: V,
    grupo: (function () {
      const t = GRUPO.porDia.reduce(function (a, x) { a.clics += x.clics; a.entran += x.entran; a.salen += x.salen; return a; }, { clics: 0, entran: 0, salen: 0 });
      return { foto: GRUPO.foto, grupos: GRUPO.grupos, total: Object.assign(t, { siguen: t.entran - t.salen }), porDia: GRUPO.porDia, anteriores: GRUPO.anteriores };
    })(),
    porLanding: agrupa(function (p) { return p.lp; }, 10),
    porCampanaKliking: agrupa(function (p) { return p.camp && !/\{\{/.test(p.camp) ? corto(p.camp) : 'Sin dato'; }, 10)
  };
}

module.exports = { masterclass: masterclass, MC: MC };
