// Marín Clínica Dental: vista «Campañas» del panel privado (api/intelligence-dentalmarin.js, ?accion=campanas).
// Cruza lo que cuenta Meta (gasto, impresiones, clics, leads) con lo que pasa después en el CRM (citas, pacientes
// que vinieron, presupuestos aceptados), por campaña × sede. Mide pacientes y presupuestos aceptados, no formularios.
//
// Meta: SOLO GET a la cuenta publicitaria act_2299688984147674 (insights por conjunto y por anuncio y la lista de
// conjuntos con su estado). La sede sale del nombre del conjunto («C1 · Patraix · 4 km» → Patraix).
// Token: DENTALMARIN_META_TOKEN || META_ADS_TOKEN || META_LEADFORM_TOKEN. Si Meta no da acceso, la vista dice
// «Sin acceso a la cuenta publicitaria» y el cruce con el CRM sigue funcionando (con inversión 0).
//
// CRM: los contactos que entran desde Meta llevan el campo «campana» (nombre de la campaña) y la etiqueta
// origen-meta. Los contactos con la etiqueta «prueba» no cuentan en las métricas: se cuentan aparte.
// Nunca devuelve teléfonos, emails ni nombres de pacientes: solo recuentos.

const GRAPH = process.env.INTELLIGENCE_GRAPH_BASE || 'https://graph.facebook.com/v21.0';
const CUENTA = 'act_2299688984147674';
// 15-dic (Maikel): también la cuenta de la agencia anterior, para comparar. Sus conjuntos eran todos radios alrededor de
// Patraix, así que sin «Torrent» en el nombre cuentan como Patraix. Solo lectura; si falla, se sigue sin ella.
const CUENTA_AGENCIA = process.env.DENTALMARIN_META_CUENTA_AGENCIA !== undefined ? process.env.DENTALMARIN_META_CUENTA_AGENCIA : 'act_1640831666411816';
const PREFIJO_AGENCIA = 'Agencia anterior · ';
const ZONA = 'Europe/Madrid';
const DIAS_OK = [7, 30, 90];
const SEDES = { patraix: 'Patraix', torrent: 'Torrent' };
// Las dos campañas y los cuatro conjuntos que hay montados: la tabla sale con ellos aunque todo esté a cero
const CONOCIDAS = [
  { campana: 'MAR · C1 Primera visita · Lead', sedes: ['patraix', 'torrent'] },
  { campana: 'MAR · C2 Implantes · Lead', sedes: ['patraix', 'torrent'] }
];
// Embudo de cada sede: nivel al que llegó cada trato (0 petición … 5 aceptado)
const NIVEL = { cita: 2, vino: 3, presupuesto: 4, aceptado: 5 };

function token() { return process.env.DENTALMARIN_META_TOKEN || process.env.META_ADS_TOKEN || process.env.META_LEADFORM_TOKEN || ''; }

// ── Fechas en hora de Madrid ─────────────────────────────────────────────────
function hoyMadrid(ahora) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ahora));
  const v = {}; p.forEach(function (x) { v[x.type] = x.value; });
  return v.year + '-' + v.month + '-' + v.day;
}
function restarDias(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }
// Inicio del día «desde» en Madrid, en ms (para filtrar los leads del CRM con la misma ventana que Meta)
function inicioDiaMadrid(iso) {
  const base = Date.parse(iso + 'T00:00:00Z');
  // Desfase de Madrid ese día (1 h en invierno, 2 h en verano)
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, hour: '2-digit', hourCycle: 'h23' }).format(new Date(base)));
  return base - h * 3600000;
}
function ventana(dias, ahora) {
  const hasta = hoyMadrid(ahora);
  const desde = restarDias(hasta, dias - 1);
  return { desde: desde, hasta: hasta, desdeMs: inicioDiaMadrid(desde) };
}

// ── Meta (solo GET) ──────────────────────────────────────────────────────────
function errorMeta(status, cuerpo) {
  const e = (cuerpo && cuerpo.error) || {};
  const code = Number(e.code) || 0, sub = Number(e.error_subcode) || 0;
  const permisos = status === 401 || status === 403 || code === 10 || code === 190 || (code >= 200 && code < 300) || (code === 100 && sub === 33);
  const err = new Error(permisos ? 'META_PERMISOS' : 'META ' + status + (code ? ' (' + code + ')' : ''));
  err.permisos = permisos;
  return err;
}
async function getMeta(url) {
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 15000);
  let r;
  try { r = await fetch(url, { method: 'GET', headers: { Accept: 'application/json', 'User-Agent': 'QualivoIntelligence/1.0' }, signal: ctl.signal }); }
  finally { clearTimeout(t); }
  const txt = await r.text();
  let d = {}; try { d = txt ? JSON.parse(txt) : {}; } catch (e) { d = {}; }
  if (!r.ok || d.error) throw errorMeta(r.status, d);
  return d;
}
// Lee una arista de la cuenta siguiendo la paginación (como mucho 5 páginas)
async function leerTodo(ruta, params, cuenta) {
  const q = new URLSearchParams(Object.assign({ access_token: token() }, params));
  let url = GRAPH + '/' + (cuenta || CUENTA) + ruta + '?' + q.toString();
  const filas = [];
  for (let i = 0; i < 5 && url; i++) {
    const d = await getMeta(url);
    (d.data || []).forEach(function (x) { filas.push(x); });
    url = d.paging && d.paging.next ? String(d.paging.next) : null;
    // La paginación solo puede seguir en Graph (nunca a otra URL)
    if (url && url.indexOf(GRAPH.replace(/\/v[\d.]+$/, '')) !== 0) url = null;
  }
  return filas;
}
function sedeDeNombre(n) {
  const s = String(n || '').toLowerCase();
  if (/patraix/.test(s)) return 'patraix';
  if (/torrent/.test(s)) return 'torrent';
  return null;
}
function leadsDe(acciones) {
  const a = {};
  (acciones || []).forEach(function (x) { a[x.action_type] = Number(x.value || 0); });
  // «lead» y «onsite_conversion.lead_grouped» cuentan lo mismo: no se suman
  return a.lead || a['onsite_conversion.lead_grouped'] || 0;
}
function metricas(r) {
  return { gasto: Number(r.spend || 0), impresiones: Number(r.impressions || 0), clics: Number(r.clicks || 0), leadsMeta: leadsDe(r.actions), cpm: r.cpm != null ? Number(r.cpm) : null };
}
const CAMPOS_ADSET = 'campaign_id,campaign_name,adset_id,adset_name,spend,impressions,clicks,cpm,actions';
const CAMPOS_AD = CAMPOS_ADSET + ',ad_id,ad_name';

async function leerMeta(dias, ahora) {
  const v = ventana(dias, ahora);
  if (!token()) return { ok: false, motivo: 'sin-token', mensaje: 'Sin acceso a la cuenta publicitaria', desde: v.desde, hasta: v.hasta };
  const base = { time_range: JSON.stringify({ since: v.desde, until: v.hasta }), time_zone: ZONA, limit: '500' };
  try {
    const r = await Promise.all([
      leerTodo('/insights', Object.assign({ level: 'adset', fields: CAMPOS_ADSET }, base)),
      leerTodo('/insights', Object.assign({ level: 'ad', fields: CAMPOS_AD }, base)),
      // Lista de conjuntos con su estado (para saber si están en pausa); si falla, se sigue sin ella
      leerTodo('/adsets', { fields: 'id,name,effective_status,campaign{id,name,effective_status}', limit: '100' }).catch(function (e) { if (e.permisos) throw e; return null; })
    ]);
    const conjuntos = r[0].map(function (x) { return Object.assign({ campana: String(x.campaign_name || ''), conjunto: String(x.adset_name || ''), sede: sedeDeNombre(x.adset_name) }, metricas(x)); });
    const anuncios = r[1].map(function (x) { return Object.assign({ campana: String(x.campaign_name || ''), conjunto: String(x.adset_name || ''), anuncio: String(x.ad_name || ''), sede: sedeDeNombre(x.adset_name) }, metricas(x)); });
    const estados = (r[2] || []).map(function (x) {
      const c = x.campaign || {};
      return { campana: String(c.name || ''), conjunto: String(x.name || ''), sede: sedeDeNombre(x.name), estado: String(x.effective_status || ''), estadoCampana: String(c.effective_status || '') };
    });
    // Cuenta de la agencia anterior (comparación): mismas métricas, campaña con prefijo y sede Patraix por defecto
    if (CUENTA_AGENCIA && CUENTA_AGENCIA !== CUENTA) {
      try {
        const ag = await Promise.all([
          leerTodo('/insights', Object.assign({ level: 'adset', fields: CAMPOS_ADSET }, base), CUENTA_AGENCIA),
          leerTodo('/insights', Object.assign({ level: 'ad', fields: CAMPOS_AD }, base), CUENTA_AGENCIA)
        ]);
        const sedeAg = function (n) { return sedeDeNombre(n) || 'patraix'; };
        ag[0].forEach(function (x) { conjuntos.push(Object.assign({ campana: PREFIJO_AGENCIA + String(x.campaign_name || ''), conjunto: String(x.adset_name || ''), sede: sedeAg(x.adset_name), agencia: true }, metricas(x))); });
        ag[1].forEach(function (x) { anuncios.push(Object.assign({ campana: PREFIJO_AGENCIA + String(x.campaign_name || ''), conjunto: String(x.adset_name || ''), anuncio: String(x.ad_name || ''), sede: sedeAg(x.adset_name), agencia: true }, metricas(x))); });
      } catch (e) { console.error('[dentalmarin-meta] agencia', e.message); }
    }
    return { ok: true, desde: v.desde, hasta: v.hasta, conjuntos: conjuntos, anuncios: anuncios, estados: r[2] ? estados : null };
  } catch (e) {
    console.error('[dentalmarin-meta]', e.message);
    if (e.permisos) return { ok: false, motivo: 'permisos', mensaje: 'Sin acceso a la cuenta publicitaria', desde: v.desde, hasta: v.hasta };
    return { ok: false, motivo: 'error', mensaje: 'No se han podido leer los datos de Meta ahora mismo', desde: v.desde, hasta: v.hasta };
  }
}

// ── CRM ──────────────────────────────────────────────────────────────────────
const sinAcentos = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
// Clave para juntar la campaña de Meta con el campo «campana» del CRM: el código C1/C2 si lo lleva; si no, el nombre normalizado
function claveCampana(n) {
  const s = sinAcentos(n).replace(/[·|_\-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
  const m = s.match(/\bc(\d{1,2})\b/);
  return m ? 'c' + m[1] : s;
}
// Hasta qué etapa llegó un trato. «Más adelante» y «Perdido» no dicen hasta dónde llegó: se mira la ficha
// (si tiene presupuesto, llegó al presupuesto; si tenía fecha de cita, a la cita).
function nivelDe(r) {
  const n = sinAcentos(r.etapaNombre);
  if (/acept/.test(n) || r.estado === 'won') return 5;
  if (/presupuesto/.test(n)) return 4;
  if (/vino|primera visita/.test(n)) return 3;
  if (/cita|agendad/.test(n)) return 2;
  if (/contactad/.test(n)) return 1;
  if (/mas adelante|perdid/.test(n) || r.estado === 'lost') {
    const f = r.campos || {};
    if (f.importe_presupuesto || f.estado_presupuesto) return 4;
    if (f.fecha_cita) return 2;
  }
  return 0;
}
function deMeta(r) {
  const tg = r.etiquetas || [];
  return tg.indexOf('origen-meta') >= 0 || !!String((r.campos || {}).campana || '').trim();
}

// ── Cálculo ──────────────────────────────────────────────────────────────────
// Gasto / n, con 2 decimales. «—» (null) si n = 0, si no se sabe el gasto o si no hay gasto (no se presume un coste de 0 €)
function coste(gasto, n) { return n > 0 && gasto > 0 ? Math.round(gasto / n * 100) / 100 : null; }
function proporcion(a, b) { return b > 0 ? Math.round(a / b * 1000) / 1000 : null; }
function fila(campana, sede) {
  return { campana: campana, sede: sede, sedeNombre: SEDES[sede] || 'Sin sede', estado: '', gasto: 0, impresiones: 0, clics: 0, leadsMeta: 0, leads: 0, pruebas: 0, prioridadAlta: 0, soloInfo: 0, lejos: 0, citas: 0, vinieron: 0, presupuestos: 0, aceptados: 0 };
}
// sinMeta: no se ha podido leer Meta → el gasto no se sabe y los costes salen «—» (no 0 €)
function cerrar(f, sinMeta) {
  f.gasto = Math.round(f.gasto * 100) / 100;
  const g = sinMeta ? null : f.gasto;
  f.cpm = f.impresiones > 0 ? Math.round(f.gasto / f.impresiones * 1000 * 100) / 100 : null;
  f.pct = { prioridadAlta: proporcion(f.prioridadAlta, f.leads), soloInfo: proporcion(f.soloInfo, f.leads), lejos: proporcion(f.lejos, f.leads) };
  f.costes = { lead: coste(g, f.leads), leadMeta: coste(g, f.leadsMeta), cita: coste(g, f.citas), vino: coste(g, f.vinieron), presupuesto: coste(g, f.presupuestos), aceptado: coste(g, f.aceptados) };
  return f;
}
function sumar(filas, sede, sinMeta) {
  const t = fila('Total', sede || 'todas');
  t.sedeNombre = sede ? SEDES[sede] : 'Las dos sedes';
  filas.forEach(function (f) {
    if (sede && f.sede !== sede) return;
    ['gasto', 'impresiones', 'clics', 'leadsMeta', 'leads', 'pruebas', 'prioridadAlta', 'soloInfo', 'lejos', 'citas', 'vinieron', 'presupuestos', 'aceptados'].forEach(function (k) { t[k] += f[k]; });
  });
  return cerrar(t, sinMeta);
}
const ESTADO = { ACTIVE: 'Activa', PAUSED: 'En pausa', CAMPAIGN_PAUSED: 'En pausa', ADSET_PAUSED: 'En pausa', ARCHIVED: 'Archivada', DELETED: 'Borrada', IN_PROCESS: 'En revisión', WITH_ISSUES: 'Con incidencias', PENDING_REVIEW: 'En revisión', DISAPPROVED: 'Rechazada' };

// meta: resultado de leerMeta; contactos: los del tablero (api/_dentalmarin-ghl.js); desdeMs: inicio de la ventana
function cruzar(meta, contactos, desdeMs) {
  const filas = {}, orden = [];
  const nombreDe = {}; // clave → nombre de la campaña como lo llama Meta
  function dar(campana, sede) {
    const k = claveCampana(campana) + '|' + sede;
    if (!filas[k]) { filas[k] = fila(nombreDe[claveCampana(campana)] || campana, sede); orden.push(k); }
    return filas[k];
  }
  CONOCIDAS.forEach(function (c) { nombreDe[claveCampana(c.campana)] = c.campana; });
  if (meta && meta.ok) {
    (meta.estados || []).concat(meta.conjuntos || []).forEach(function (x) { if (x.campana) nombreDe[claveCampana(x.campana)] = x.campana; });
  }
  CONOCIDAS.forEach(function (c) { c.sedes.forEach(function (s) { dar(c.campana, s); }); });
  if (meta && meta.ok) {
    (meta.estados || []).forEach(function (x) {
      if (!x.sede || !x.campana) return;
      const f = dar(x.campana, x.sede);
      const e = ESTADO[x.estadoCampana] === 'En pausa' ? 'En pausa' : (ESTADO[x.estado] || x.estado);
      // Si hay más de un conjunto por campaña y sede, basta con que uno esté activo
      f.estado = f.estado === 'Activa' ? 'Activa' : e;
    });
    (meta.conjuntos || []).forEach(function (x) {
      const f = dar(x.campana, x.sede || 'sin-sede');
      f.gasto += x.gasto; f.impresiones += x.impresiones; f.clics += x.clics; f.leadsMeta += x.leadsMeta;
    });
  }
  // Contactos del CRM: uno por sede y contacto (si tuviera dos tratos, cuenta el que más lejos llegó)
  const vistos = {};
  let sinCampana = 0;
  (contactos || []).forEach(function (r) {
    if (!deMeta(r)) return;
    if (r.creado && desdeMs && r.creado < desdeMs) return;
    const k = r.sede + ':' + (r.contacto || r.id);
    const nv = nivelDe(r);
    if (vistos[k] && vistos[k].nivel >= nv) return;
    vistos[k] = { r: r, nivel: nv };
  });
  Object.keys(vistos).forEach(function (k) {
    const r = vistos[k].r, nv = vistos[k].nivel;
    const nombre = String((r.campos || {}).campana || '').trim();
    if (!nombre) sinCampana++;
    const f = dar(nombre || 'Sin campaña en la ficha', r.sede);
    if (r.prueba) { f.pruebas++; return; }
    const tg = r.etiquetas || [];
    f.leads++;
    if (tg.indexOf('prioridad-alta') >= 0) f.prioridadAlta++;
    if (tg.indexOf('solo-info') >= 0) f.soloInfo++;
    if (tg.indexOf('lejos') >= 0) f.lejos++;
    if (nv >= NIVEL.cita) f.citas++;
    if (nv >= NIVEL.vino) f.vinieron++;
    if (nv >= NIVEL.presupuesto) f.presupuestos++;
    if (nv >= NIVEL.aceptado) f.aceptados++;
  });
  const sinMeta = !(meta && meta.ok);
  const lista = orden.map(function (k) { return cerrar(filas[k], sinMeta); });
  return {
    filas: lista,
    totales: { todas: sumar(lista, null, sinMeta), patraix: sumar(lista, 'patraix', sinMeta), torrent: sumar(lista, 'torrent', sinMeta) },
    sinCampana: sinCampana
  };
}

// Respuesta completa de ?accion=campanas. leerCrm: función que devuelve el tablero (con caché).
const cache = {};
const CACHE_MS = 5 * 60000;
async function campanas(dias, leerCrm, fresco) {
  dias = DIAS_OK.indexOf(Number(dias)) >= 0 ? Number(dias) : 30;
  const ahora = Date.now();
  const c = cache[dias];
  if (!c || fresco || ahora - c.t > CACHE_MS) cache[dias] = { t: ahora, d: await leerMeta(dias, ahora) };
  const meta = cache[dias].d;
  const v = ventana(dias, ahora);
  let crm = { ok: true, contactos: [] };
  try { crm.contactos = (await leerCrm()).contactos || []; } catch (e) { console.error('[dentalmarin-meta] crm', e.message); crm = { ok: false, contactos: [] }; }
  const x = cruzar(meta, crm.contactos, v.desdeMs);
  const estados = x.filas.map(function (f) { return f.estado; }).filter(Boolean);
  return {
    generado: ahora, dias: dias, desde: v.desde, hasta: v.hasta, zona: ZONA,
    meta: { ok: meta.ok, motivo: meta.motivo || null, mensaje: meta.mensaje || null, leido: cache[dias].t, enPausa: estados.length > 0 && estados.every(function (e) { return e === 'En pausa'; }) },
    crm: { ok: crm.ok, sinCampana: x.sinCampana },
    filas: x.filas, totales: x.totales,
    anuncios: meta.ok ? meta.anuncios.map(function (a) { return Object.assign({}, a, { gasto: Math.round(a.gasto * 100) / 100, costeLeadMeta: coste(a.gasto, a.leadsMeta) }); }) : []
  };
}

module.exports = {
  CUENTA: CUENTA, campanas: campanas,
  _interno: { cruzar: cruzar, claveCampana: claveCampana, nivelDe: nivelDe, sedeDeNombre: sedeDeNombre, leadsDe: leadsDe, ventana: ventana, leerMeta: leerMeta, coste: coste, limpiarCache: function () { Object.keys(cache).forEach(function (k) { delete cache[k]; }); } }
};
