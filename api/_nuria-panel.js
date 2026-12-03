// Intelligence de Nuria · secciones del panel (captación, VSL, ventas y equipo comercial) para un rango de fechas.
// Solo lectura y solo recuentos: ningún nombre, email ni teléfono de lead sale de aquí.

const N = require('./_nuria-semana.js');
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };

function accion(x, tipo) { return (x.actions || []).filter(function (a) { return a.action_type === tipo; }).reduce(function (s, a) { return s + Number(a.value || 0); }, 0); }
async function metaInsights(desde, hasta, nivel, diario) {
  const token = process.env.NURIA_META_TOKEN, cuenta = process.env.NURIA_META_CUENTA;
  if (!token || !cuenta) return null;
  const campos = (nivel === 'ad' ? 'ad_name,adset_name,' : '') + 'campaign_name,spend,impressions,inline_link_clicks,actions';
  const q = new URLSearchParams({ access_token: token, level: nivel, fields: campos, time_range: JSON.stringify({ since: desde, until: hasta }), limit: '500' });
  if (diario) q.set('time_increment', '1');
  let url = 'https://graph.facebook.com/v21.0/' + cuenta + '/insights?' + q;
  const out = [];
  while (url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Meta ' + r.status);
    const d = await r.json();
    (d.data || []).forEach(function (x) {
      out.push({ dia: x.date_start, campana: x.campaign_name || '', conjunto: x.adset_name || '', anuncio: x.ad_name || '',
        gasto: Number(x.spend || 0), impresiones: Number(x.impressions || 0), clics: Number(x.inline_link_clicks || 0),
        landing: accion(x, 'landing_page_view'), registros: accion(x, 'complete_registration') });
    });
    url = d.paging && d.paging.next;
  }
  return out;
}
function embudoCampana(n) { n = String(n || '').toUpperCase(); if (/C[ÍI]RCULO/.test(n)) return 'El Círculo'; if (/VSL/.test(n)) return 'VSL'; if (/AUTORIDAD|PERFIL/.test(n)) return 'Instagram'; return 'Otras'; }

// Captación: Meta por día, por campaña y por anuncio
async function captacion(desde, hasta) {
  const [dia, camp, ads] = await Promise.all([metaInsights(desde, hasta, 'account', true), metaInsights(desde, hasta, 'campaign', false), metaInsights(desde, hasta, 'ad', false)]);
  return {
    diario: (dia || []).map(function (x) { return { dia: x.dia, gasto: x.gasto, impresiones: x.impresiones, clics: x.clics, landing: x.landing, registros: x.registros }; }),
    campanas: (camp || []).filter(function (x) { return x.gasto > 0; }).map(function (x) { return Object.assign({ embudo: embudoCampana(x.campana) }, x); }).sort(function (a, b) { return b.gasto - a.gasto; }),
    anuncios: (ads || []).filter(function (x) { return x.gasto > 0; }).map(function (x) { return Object.assign({ embudo: embudoCampana(x.campana) }, x); }).sort(function (a, b) { return b.gasto - a.gasto; }).slice(0, 60)
  };
}

// Ventas de la hoja en el rango: por día, por embudo, por closer y por producto
async function ventas(desde, hasta) {
  const L = ((await N.ventasHoja(desde)) || []).filter(function (v) { return v.dia >= desde && v.dia <= hasta; });
  const agrupa = function (clave) {
    const o = {};
    L.forEach(function (v) { const k = clave(v) || 'Sin dato'; const t = o[k] = o[k] || { nombre: k, ventas: 0, facturacion: 0, cobrado: 0 }; t.ventas++; t.facturacion += v.importe || 0; t.cobrado += v.cobrado || 0; });
    return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return b.facturacion - a.facturacion; });
  };
  const porDia = {};
  L.forEach(function (v) { const t = porDia[v.dia] = porDia[v.dia] || { dia: v.dia, ventas: 0, facturacion: 0 }; t.ventas++; t.facturacion += v.importe || 0; });
  return {
    total: { ventas: L.length, facturacion: L.reduce(function (s, v) { return s + (v.importe || 0); }, 0), cobrado: L.reduce(function (s, v) { return s + (v.cobrado || 0); }, 0) },
    diario: Object.keys(porDia).sort().map(function (k) { return porDia[k]; }),
    porEmbudo: agrupa(function (v) { return v.puerta; }),
    porCloser: agrupa(function (v) { return v.closer; }),
    porProducto: agrupa(function (v) { return v.producto; })
  };
}

// Equipo comercial: citas del rango (por fecha de la llamada) por closer y por embudo, y ventas por closer
async function comercial(desde, hasta) {
  const [users, cals, vts] = await Promise.all([
    N.ghl('/users/?locationId=' + LOC(), {}).then(function (r) { return r.users || []; }).catch(function () { return []; }),
    N.ghl('/calendars/?locationId=' + LOC(), { version: '2021-04-15' }).then(function (r) { return r.calendars || []; }),
    N.ventasHoja(desde).catch(function () { return null; })
  ]);
  const nombre = {}; users.forEach(function (u) { nombre[u.id] = u.name || ((u.firstName || '') + ' ' + (u.lastName || '')).trim(); });
  const a = Date.parse(desde + 'T00:00:00+01:00'), b = Date.parse(hasta + 'T23:59:59+01:00');
  const ev = [];
  await N.enParalelo(cals, 2, async function (c) {
    const embudo = N.CALENDARIO[c.widgetSlug || c.slug] || 'Otros';
    const L = (await N.ghl('/calendars/events?locationId=' + LOC() + '&calendarId=' + c.id + '&startTime=' + a + '&endTime=' + b, { version: '2021-04-15' })).events || [];
    L.forEach(function (e) { if (e.appointmentStatus !== 'invalid' && !e.deleted) ev.push({ embudo: embudo, closer: nombre[e.assignedUserId] || 'Sin asignar', estado: e.appointmentStatus || '', dia: N.diaMadrid(new Date(e.startTime)) }); });
  });
  const agrupa = function (clave) {
    const o = {};
    ev.forEach(function (e) { const k = clave(e); const t = o[k] = o[k] || { nombre: k, citas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0 }; t.citas++; if (e.estado === 'showed') t.hechas++; else if (e.estado === 'noshow') t.noShow++; else if (e.estado === 'cancelled') t.canceladas++; else t.pendientes++; });
    return o;
  };
  const pc = agrupa(function (e) { return e.closer; });
  (vts || []).filter(function (v) { return v.dia >= desde && v.dia <= hasta; }).forEach(function (v) {
    const k = Object.keys(pc).find(function (n) { return n.split(' ')[0].toLowerCase() === String(v.closer || '').split(' ')[0].toLowerCase(); }) || (v.closer || 'Sin closer');
    const t = pc[k] = pc[k] || { nombre: k, citas: 0, hechas: 0, noShow: 0, canceladas: 0, pendientes: 0 };
    t.ventas = (t.ventas || 0) + 1; t.facturacion = (t.facturacion || 0) + (v.importe || 0);
  });
  const lista = function (o) { return Object.keys(o).map(function (k) { return o[k]; }).sort(function (x, y) { return (y.hechas || 0) - (x.hechas || 0) || (y.ventas || 0) - (x.ventas || 0); }); };
  const porDia = {};
  ev.forEach(function (e) { const t = porDia[e.dia] = porDia[e.dia] || { dia: e.dia, citas: 0, hechas: 0 }; t.citas++; if (e.estado === 'showed') t.hechas++; });
  return { closers: lista(pc), embudos: lista(agrupa(function (e) { return e.embudo; })), diario: Object.keys(porDia).sort().map(function (k) { return porDia[k]; }) };
}

// VSL: Google Ads por día, leads del VSL (altas en Kliking), citas y ventas del VSL
async function vsl(desde, hasta) {
  const P = N.PUERTAS.find(function (p) { return p.puerta === 'VSL'; });
  const dias = [];
  for (let d = desde; d <= hasta; d = N.sumaDias(d, 1)) dias.push(d);
  const [google, leads, com, vts] = await Promise.all([
    N.gastoGoogle(desde, hasta, 'week').catch(function () { return null; }),
    N.enParalelo(dias, 3, async function (d) {
      let n = 0;
      for (const f of P.fuentes) {
        const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 1, filters: [{ field: 'dateAdded', operator: 'range', value: { gte: N.inicioUTC(d), lte: new Date(new Date(N.inicioUTC(N.sumaDias(d, 1))).getTime() - 1000).toISOString() } }, { field: 'source', operator: 'eq', value: f }] } });
        n += Number(r.total || 0);
      }
      return { dia: d, leads: n };
    }),
    comercial(desde, hasta).catch(function () { return null; }),
    ventas(desde, hasta).catch(function () { return null; })
  ]);
  const g = {}; (google || []).forEach(function (x) { g[x.dia] = (g[x.dia] || 0) + x.gasto; });
  const cit = com ? com.embudos.find(function (e) { return e.nombre === 'VSL'; }) : null;
  const vv = vts ? vts.porEmbudo.find(function (e) { return e.nombre === 'VSL'; }) : null;
  return {
    google: !!google,
    diario: leads.map(function (x) { return { dia: x.dia, leads: x.leads, gasto: g[x.dia] || 0 }; }),
    total: { gasto: Object.keys(g).reduce(function (s, k) { return s + g[k]; }, 0), leads: leads.reduce(function (s, x) { return s + x.leads; }, 0),
      citas: cit ? cit.citas : 0, hechas: cit ? cit.hechas : 0, noShow: cit ? cit.noShow : 0, canceladas: cit ? cit.canceladas : 0, pendientes: cit ? cit.pendientes : 0, ventas: vv ? vv.ventas : 0, facturacion: vv ? vv.facturacion : 0 },
    closers: com ? com.closers.map(function (c) { return { nombre: c.nombre }; }) : []
  };
}

module.exports = { captacion: captacion, ventas: ventas, comercial: comercial, vsl: vsl };
