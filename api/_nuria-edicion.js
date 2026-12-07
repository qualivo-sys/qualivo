// Intelligence de Nuria · panel de El Círculo por edición (pedido por Nuria el 27-nov).
// Cada edición (el miércoles del directo, D) se mide con la ventana de fechas de cada fase:
//   - Captación: de viernes a jueves (D-12 a D-6). Registros por etiqueta «[registro ads|org] D» y Meta
//     (gasto, impresiones, clics, visitas a la landing y registros) de las campañas de El Círculo.
//   - Grupo de WhatsApp: entradas y salidas de Funnelchat asignadas a la edición (n8n).
//   - Clases: reproducciones en Presto del domingo al sábado (D-3 a D+3).
//   - Directo: etiquetas «asiste directo D» y «check-in directo D».
//   - Agenda y llamadas: citas AGENDADAS entre D y D+diasVenta (por el día en que se agenda, como Nuria), de la
//     agenda de El Círculo o de personas de la edición; «hechas» = de esas, las que se han hecho.
//   - Ventas: compras de la hoja de ventas de personas de la edición entre D y D+diasVenta (carrito abierto).
// El IVA lo aplica la página (la inversión de Meta llega sin IVA). Solo lectura y solo recuentos.

const N = require('./_nuria-semana.js');
const CLASES = require('./_nuria-clases.js');
const GRUPOS = require('./_nuria-grupos.js');
const GRUPOS_FOTO = require('./_nuria-grupos-foto.json');
const VIMEO = require('./_nuria-vimeo.js');
const NBSP = '\u00a0';
const LOC = function () { return process.env.NURIA_GHL_LOCATION_ID; };

async function contactos(tag) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 500, page: page, filters: [{ field: 'tags', operator: 'eq', value: tag }] } });
    (r.contacts || []).forEach(function (c) { out.push({ id: c.id, email: c.email ? String(c.email).toLowerCase() : null }); });
    if (!r.contacts || r.contacts.length < 500) break;
  }
  return out;
}
async function total(tag) {
  const r = await N.ghl('/contacts/search', { cuerpo: { locationId: LOC(), pageLimit: 1, filters: [{ field: 'tags', operator: 'eq', value: tag }] } });
  return Number(r.total || 0);
}

function accion(x, tipo) { return (x.actions || []).filter(function (a) { return a.action_type === tipo; }).reduce(function (s, a) { return s + Number(a.value || 0); }, 0); }
async function metaDiario(desde, hasta) {
  const token = process.env.NURIA_META_TOKEN, cuenta = process.env.NURIA_META_CUENTA;
  if (!token || !cuenta) return null;
  const q = new URLSearchParams({ access_token: token, level: 'campaign', fields: 'campaign_name,spend,impressions,inline_link_clicks,actions', time_increment: '1', time_range: JSON.stringify({ since: desde, until: hasta }), limit: '500' });
  let url = 'https://graph.facebook.com/v21.0/' + cuenta + '/insights?' + q;
  const out = [];
  while (url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Meta ' + r.status);
    const d = await r.json();
    (d.data || []).forEach(function (x) {
      if (!/C[ÍI]RCULO/i.test(String(x.campaign_name || ''))) return;
      out.push({ dia: x.date_start, gasto: Number(x.spend || 0), impresiones: Number(x.impressions || 0), clics: Number(x.inline_link_clicks || 0), landing: accion(x, 'landing_page_view'), registros: accion(x, 'complete_registration') });
    });
    url = d.paging && d.paging.next;
  }
  return out;
}

async function citas(desde, hasta) {
  const cals = ((await N.ghl('/calendars/?locationId=' + LOC(), { version: '2021-04-15' })).calendars || []);
  const a = Date.parse(desde + 'T00:00:00+01:00'), b = Date.parse(hasta + 'T23:59:59+01:00');
  const out = [];
  await N.enParalelo(cals, 2, async function (c) {
    const ev = (await N.ghl('/calendars/events?locationId=' + LOC() + '&calendarId=' + c.id + '&startTime=' + a + '&endTime=' + b, { version: '2021-04-15' })).events || [];
    const circulo = N.CALENDARIO[c.widgetSlug || c.slug] === 'El Círculo';
    ev.forEach(function (e) { out.push({ contacto: e.contactId, estado: e.appointmentStatus || '', dia: N.diaMadrid(new Date(e.startTime)), creada: N.diaMadrid(new Date(e.dateAdded || e.startTime)), circulo: circulo }); });
  });
  return out;
}

function claseDe(t) { t = String(t || ''); if (/audio/i.test(t)) return 'audio'; const m = /clase[_\s-]*(\d)/i.exec(t); if (m) return 'clase' + m[1]; if (/directo|grabaci/i.test(t)) return 'directo'; return null; }

// Semanas sin edición de El Círculo (se paró la captación): no salen como columna y la gente que se registró
// con su etiqueta cuenta en la edición anterior. 16-dic: la agencia pausó los anuncios el 4-dic a las 14:52 (masterclass del 14 al 16-dic).
const SIN_EDICION = { '2026-12-16': '2026-12-09' };

async function ediciones(directos, diasVenta) {
  directos = directos.filter(function (d) { return !SIN_EDICION[d]; });
  const hoy = N.diaMadrid(new Date());
  const ini = N.sumaDias(directos[0], -12), fin = N.sumaDias(directos[directos.length - 1], diasVenta);
  const finReal = fin < hoy ? fin : hoy;
  const rep = await VIMEO.replays().catch(function () { return null; });
  const [meta, ventas, grupos, todas] = await Promise.all([
    metaDiario(ini, finReal).catch(function () { return null; }),
    N.ventasHoja(ini).catch(function () { return null; }),
    GRUPOS.grupos().catch(function () { return null; }),
    citas(directos[0], N.sumaDias(finReal, 30)).catch(function () { return null; })
  ]);
  const out = [];
  // Las ediciones se calculan en paralelo (de 3 en 3) para no pasar del tiempo máximo de Vercel
  const res = await N.enParalelo(directos, 3, async function (d) {
    const v = {
      captacion: [N.sumaDias(d, -12), N.sumaDias(d, -6)],
      grupo: [N.sumaDias(d, -12), d],
      clases: [N.sumaDias(d, -3), N.sumaDias(d, -1)],
      directo: [d, d],
      venta: [d, N.sumaDias(d, diasVenta)]
    };
    const [ads, org, clicZoom, checkin] = await Promise.all([
      Promise.all([d].concat(Object.keys(SIN_EDICION).filter(function (k) { return SIN_EDICION[k] === d; })).map(function (x) { return contactos('[registro ads]' + NBSP + x); })).then(function (L) { return [].concat.apply([], L); }),
      Promise.all([d].concat(Object.keys(SIN_EDICION).filter(function (k) { return SIN_EDICION[k] === d; })).map(function (x) { return contactos('[registro org]' + NBSP + x); })).then(function (L) { return [].concat.apply([], L); }),
      total('asiste directo ' + d), total('check-in directo ' + d)
    ]);
    // Si n8n no tiene los avisos de Funnelchat de esta edición, usamos la etiqueta de Kliking «[ingresa a comunidad] FECHA»
    const entranKliking = (GRUPOS_FOTO.ediciones[d] || (grupos && grupos.ediciones && grupos.ediciones[d])) ? null : await total('[ingresa a comunidad]' + NBSP + d).catch(function () { return null; });
    const personas = ads.concat(org);
    const ids = new Set(personas.map(function (p) { return p.id; }));
    const mails = new Set(personas.map(function (p) { return p.email; }).filter(Boolean));
    const m = meta ? meta.filter(function (x) { return x.dia >= v.captacion[0] && x.dia <= v.captacion[1]; }) : null;
    const sm = function (k) { return m ? m.reduce(function (s, x) { return s + x[k]; }, 0) : null; };
    // Visualizaciones (no personas) y tiempo medio de cada vídeo, del reproductor de la web (Presto).
    // Audio y clases 1-2: del domingo al sábado de la edición. La página clase-3 pone la grabación del último directo,
    // y ese vídeo es el replay («clase 3») que se manda después del directo: se cuenta de miércoles a lunes.
    // Las llamadas van una detrás de otra: el cortafuegos de la web corta si llegan muchas a la vez.
    let vistas = null, tiempos = null;
    try {
      const vv = await CLASES.porVideo(N.sumaDias(d, -3), N.sumaDias(d, 3));
      const vr = d <= hoy ? await CLASES.porVideo(d, N.sumaDias(d, 5)) : null;
      if (vv) {
        vistas = {}; const seg = {};
        const suma = function (k, x) { vistas[k] = (vistas[k] || 0) + x.vistas; seg[k] = (seg[k] || 0) + x.vistas * (x.mediaSegundos || 0); };
        vv.forEach(function (x) { const k = claseDe(x.titulo); if (k === 'audio' || k === 'clase1' || k === 'clase2') suma(k, x); });
        const esDirecto = function (x) { const k = claseDe(x.titulo); return k === 'clase3' || k === 'directo' || /vimeo\.com/i.test(x.titulo); };
        (vr || []).forEach(function (x) { if (esDirecto(x)) suma('replay', x); });
        tiempos = {}; Object.keys(vistas).forEach(function (k) { tiempos[k] = vistas[k] ? Math.round(seg[k] / vistas[k]) : null; });
      }
    } catch (e) { vistas = null; tiempos = null; }
    // Si el reproductor no tiene el replay (ediciones antiguas), reproducciones del vídeo en Vimeo
    if ((!vistas || !vistas.replay) && rep && rep.replays && rep.replays[d]) { vistas = vistas || {}; vistas.replay = rep.replays[d]; if (tiempos) tiempos.replay = null; }
    let agenda = null;
    if (todas) {
      // Como las cuenta Nuria: por el día en que se agenda la cita (no el de la llamada), dentro de la ventana de venta.
      // Cuentan las citas de la agenda de El Círculo y las de personas de la edición en cualquier agenda.
      const mias = todas.filter(function (c) { return (c.circulo || ids.has(c.contacto)) && c.estado !== 'invalid' && c.creada >= v.venta[0] && c.creada <= v.venta[1]; });
      const pers = function (f) { return new Set(mias.filter(f).map(function (c) { return c.contacto; })).size; };
      agenda = {
        agendadas: pers(function () { return true; }),
        hechas: pers(function (c) { return c.estado === 'showed'; }),
        noShow: pers(function (c) { return c.estado === 'noshow'; }),
        canceladas: pers(function (c) { return c.estado === 'cancelled'; }),
        pendientes: pers(function (c) { return c.estado === 'confirmed' || c.estado === 'new'; })
      };
    }
    const vs = ventas ? ventas.filter(function (x) { return x.email && mails.has(x.email) && x.dia >= v.venta[0] && x.dia <= v.venta[1]; }) : null;
    // Ventas por momento de compra (como las cuenta Nuria): todo lo vendido en la ventana, venga de la edición que venga
    const enVentana = ventas ? ventas.filter(function (x) { return x.dia >= v.venta[0] && x.dia <= v.venta[1]; }) : null;
    // Como el Excel de métricas: ventas del lanzamiento = todo menos VSL y webinar; producto principal aparte del down sell (11 Pasos); sin Programa Joven
    const lanz = function (x) { return x.puerta !== 'VSL' && x.puerta !== 'Webinar'; };
    const suma = function (L) { return { compras: L.length, facturacion: L.reduce(function (s, x) { return s + (x.importe || 0); }, 0) }; };
    const g = grupos && grupos.ediciones ? grupos.ediciones[d] : null;
    return ({
      directo: d, ventanas: v,
      estado: hoy < v.captacion[0] ? 'sin empezar' : hoy <= v.captacion[1] ? 'captando' : hoy < d ? 'clases' : hoy <= v.venta[1] ? 'venta abierta' : 'cerrada',
      meta: m ? { gasto: sm('gasto'), impresiones: sm('impresiones'), clics: sm('clics'), landing: sm('landing'), registros: sm('registros') } : null,
      registros: { total: personas.length, ads: ads.length, org: org.length },
      // 1) estadísticas de Funnelchat del grupo de la edición (foto); 2) avisos de n8n; 3) etiqueta de Kliking
      grupo: GRUPOS_FOTO.ediciones[d] ? Object.assign({ fuente: 'funnelchat', foto: GRUPOS_FOTO.fecha }, GRUPOS_FOTO.ediciones[d]) : g ? { entran: g.entran, salen: g.salen, siguen: g.siguen, fuente: 'n8n' } : (entranKliking ? { entran: entranKliking, salen: null, siguen: null, fuente: 'kliking' } : null),
      vistas: vistas, tiempos: tiempos,
      directoAsistencia: { clicZoom: clicZoom, checkin: checkin },
      agenda: agenda,
      ventasVentana: enVentana ? { circulo: suma(enVentana.filter(function (x) { return x.puerta === 'El Círculo'; })), lanzamiento: suma(enVentana.filter(function (x) { return lanz(x) && !/11 pasos|joven/i.test(x.producto || ''); })), downsell: suma(enVentana.filter(function (x) { return lanz(x) && /11 pasos/i.test(x.producto || ''); })), todas: suma(enVentana) } : null,
      ventas: vs ? { compras: new Set(vs.map(function (x) { return x.email; })).size, facturacion: vs.reduce(function (s, x) { return s + (x.importe || 0); }, 0), cobrado: vs.reduce(function (s, x) { return s + (x.cobrado || 0); }, 0) } : null
    });
  });
  return { generado: Date.now(), hoy: hoy, diasVenta: diasVenta, vimeo: rep ? { fuente: rep.fuente, fecha: rep.fecha } : null, ediciones: res };
}

module.exports = { ediciones: ediciones };
