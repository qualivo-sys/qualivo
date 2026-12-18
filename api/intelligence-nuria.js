// Intelligence privado de Nuria Roure: el directo del 22 de octubre en una pantalla.
// Página: qualivo.io/intelligence/nuria/
//
//   POST /api/intelligence-nuria/?accion=entrar   { clave }  → cookie de sesión
//   POST /api/intelligence-nuria/?accion=salir               → borra la cookie
//   GET  /api/intelligence-nuria/                            → resumen (401 sin sesión)
//   GET  /api/intelligence-nuria/?accion=tablero             → fichas y conversaciones
//   GET  /api/intelligence-nuria/?accion=semana              → «Esta semana» y «La persona»
//                                                              (pantalla /intelligence/nuria/completo/; el panel nuevo está en /intelligence/nuria/semana/)
//                                                              (pantallas de Intelligence, ?cuenta=nuria)
//
// Variables en Vercel (las pone Maikel):
//   INTELLIGENCE_CLAVE_NURIA  contraseña de la página
//   NURIA_GHL_API_KEY         token privado de la cuenta de GHL de Nuria (solo lectura)
//   NURIA_GHL_LOCATION_ID     id de la cuenta
//   NURIA_GHL_APP_URL         (opcional) dominio del CRM para «Abrir en GHL»
//
// Reglas:
//   - SOLO LECTURA: todo sale por leer(), que solo hace GET.
//   - Son datos de salud (insomnio). El resumen no lee conversaciones. El tablero
//     sí (Nuria lo autorizó el 16-oct, vía Maikel), solo de las inscritas al
//     directo, y solo los mensajes desde el 14 de octubre. Nunca correos ni
//     teléfonos al navegador; el nombre, como «Nombre I.». No se leen notas
//     ni formularios.
//   - Nada de datos en el código. Cache de 3 minutos en memoria. Sin sesión, 401.

const S = require('./_intel-sesion.js').crear({ cookie: 'qi_nuria', env: 'INTELLIGENCE_CLAVE_NURIA', sal: 'nuria-intelligence|' });

const GHL = 'https://services.leadconnectorhq.com';
const EMBUDO = 'TQqkq98rY6GT0UogiMPT';       // WEBINAR Tres trampas 22 de octubre
const CALENDARIO = 'Hcf01yCebG49hj7D0cTh';   // Sesión PFD Webinar (llamadas con closers)
const DIRECTO = '2026-10-22T16:00:00Z';      // jueves 22, 18:00 en Madrid
const ZONA = 'Europe/Madrid';
const CACHE_MS = 3 * 60000;

// Etapas del embudo en el orden en que avanza una persona. «nombre» es como
// se llama en GHL; «texto», como se enseña.
const PASOS = [
  { clave: 'inscrita', texto: 'Inscritas', etapas: ['Inscripción', 'Confirma', 'Diferido', 'No responde', 'Lanzamiento 6,7,8', 'Post-Vacaciones'] },
  { clave: 'asistio', texto: 'Vieron la clase', etapas: ['Asistido', 'Grabación'] },
  { clave: 'pendiente', texto: 'Pendientes de agendar', etapas: ['Pendiente de agenda'] },
  { clave: 'llamada', texto: 'Llamada agendada', etapas: ['Agenda diagnostico', 'Cita confirmada', 'Seguimiento Hot', 'Negociación'] },
  { clave: 'venta', texto: 'Ventas', etapas: ['ganado'] }
];

let cache = null, enCurso = null;

const SEMANA = require('./_nuria-semana.js');
const COHORTE = require('./_nuria-embudo.js');
const COMPARA = require('./_nuria-comparativa.js');
const CLASES = require('./_nuria-clases.js');
const ENVIOS = require('./_nuria-envios.js');
const GRUPOS = require('./_nuria-grupos.js');
const EMBC = require('./_nuria-embudo-circulo.js');
const EDIC = require('./_nuria-edicion.js');
const PANEL = require('./_nuria-panel.js');
const CAL = require('./_nuria-calidad.js');
const MASTER = require('./_nuria-masterclass.js');
const CICLO = require('./_nuria-ciclo.js');
const cacheCiclo = {};
let cacheMaster = null;
const cacheCal = {};   // calidad del lead por anuncio: { [n]: { t, datos } }, 3 h
const cachePanel = {};   // secciones del panel: { [seccion|desde|hasta]: { t, datos } }, 30 min
const RING = require('./_nuria-ringover.js');
const cacheRing = new Map();   // llamadas de Ringover: 'desde|hasta' → { t, datos }, 15 min
const cacheEdic = {};   // panel por edición: { [diasVenta]: { t, datos } }, 1 h
let cacheEmbC = null;   // embudo completo de El Círculo por edición: { t, datos }, 1 h
const BF = require('./_nuria-blackfriday.js');
const CPER = require('./_nuria-clases-personas.js');
let cacheCPer = null;
let cacheSal = null;
let cacheCV = null;
let cacheBF = null;
let cacheGrupos = null;   // entradas y salidas de los grupos de WhatsApp: { t, datos }, 20 min
const cacheEnv = new Map();   // envíos masivos: 'desde|hasta' → { t, datos }, 1 h
const cacheCla = new Map();   // visualizaciones de clases: 'desde|hasta' → { t, datos }, 6 h
const cacheComp = new Map();   // comparativas: 'desde|hasta' → { t, datos }, 20 min
const cacheEmb = new Map();   // embudos: 'puerta|desde|hasta' → { t, datos }, 6 h
const CACHE_SEMANA_MS = 20 * 60000;
let cacheSem = null, semEnCurso = null;
const cachePer = new Map();   // recorridos por periodo: 'desde|hasta' → { t, datos }

function cab(version) {
  return {
    Authorization: 'Bearer ' + process.env.NURIA_GHL_API_KEY,
    Version: version || '2021-07-28',
    Accept: 'application/json',
    'User-Agent': 'QualivoIntelligence/1.0 (+https://qualivo.io)'
  };
}
async function leer(ruta, version) {
  for (let intento = 0; ; intento++) {
    const ctl = new AbortController();
    const t = setTimeout(function () { ctl.abort(); }, 12000);
    try {
      const r = await fetch(GHL + ruta, { method: 'GET', headers: cab(version), signal: ctl.signal });
      // GHL deja 100 llamadas cada 10 segundos: si nos pasamos, esperar y repetir
      if (r.status === 429 && intento < 4) { await new Promise(function (ok) { setTimeout(ok, 1500 * (intento + 1)); }); continue; }
      if (!r.ok) throw new Error('GHL ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
}

function diaMadrid(iso) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: ZONA }).format(new Date(iso));
}
function corto(nombre) {
  const p = String(nombre || '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return 'Sin nombre';
  const n = p[0].charAt(0).toUpperCase() + p[0].slice(1).toLowerCase();
  return p[1] ? n + ' ' + p[1].charAt(0).toUpperCase() + '.' : n;
}

async function recoger() {
  const loc = encodeURIComponent(process.env.NURIA_GHL_LOCATION_ID);

  // Nombres de las etapas
  const embudos = await leer('/opportunities/pipelines?locationId=' + loc);
  const emb = (embudos.pipelines || []).filter(function (p) { return p.id === EMBUDO; })[0];
  if (!emb) throw new Error('No encuentro el embudo del directo');
  const nombreEtapa = {};
  (emb.stages || []).forEach(function (s) { nombreEtapa[s.id] = s.name; });

  // Oportunidades del embudo (100 por página)
  let ops = [];
  for (let pag = 1; pag <= 60; pag++) {
    const d = await leer('/opportunities/search?location_id=' + loc + '&pipeline_id=' + EMBUDO + '&limit=100&page=' + pag);
    const o = d.opportunities || [];
    ops = ops.concat(o);
    if (o.length < 100) break;
  }

  // Personas: una por contacto, sin las excluidas de los envíos ni las pruebas
  const vistos = {};
  const gente = [];
  ops.forEach(function (o) {
    const c = o.contact || {};
    const id = o.contactId || c.id;
    if (!id || vistos[id]) return;
    vistos[id] = true;
    const tags = (c.tags || []).map(String);
    if (tags.indexOf('no enviar · webinar 22-oct') >= 0 || tags.indexOf('prueba') >= 0) return;
    gente.push({
      id: id,
      etapa: nombreEtapa[o.pipelineStageId] || '',
      estado: o.status,
      alta: o.createdAt,
      valor: Number(o.monetaryValue) || 0,
      tags: tags,
      tel: !!c.phone,
      nombre: corto(c.name || c.firstName)
    });
  });

  // Embudo
  const pasoDe = {};
  PASOS.forEach(function (p, i) { p.etapas.forEach(function (e) { pasoDe[e] = i; }); });
  const cuenta = PASOS.map(function () { return 0; });
  let perdidas = 0;
  gente.forEach(function (p) {
    if (p.estado === 'lost' || p.etapa === 'Perdido') { perdidas++; return; }
    const i = p.estado === 'won' ? PASOS.length - 1 : (pasoDe[p.etapa] != null ? pasoDe[p.etapa] : 0);
    for (let k = 0; k <= i; k++) cuenta[k]++; // quien ha llegado a un paso ha pasado por los anteriores
  });
  // «Inscritas» cuenta a todas, también las perdidas
  cuenta[0] += perdidas;

  // Inscripciones por día
  const porDia = {};
  gente.forEach(function (p) { if (p.alta) { const d = diaMadrid(p.alta); porDia[d] = (porDia[d] || 0) + 1; } });
  const hoy = diaMadrid(new Date().toISOString());
  const ayer = diaMadrid(new Date(Date.now() - 864e5).toISOString());

  // Llamadas con closers: del día 15 a 3 semanas vista
  const usuarios = {};
  try {
    const u = await leer('/users/?locationId=' + loc);
    (u.users || []).forEach(function (x) { usuarios[x.id] = (x.firstName || x.name || '').trim() || 'Closer'; });
  } catch (e) { /* sin nombres de closer */ }
  const nombrePorContacto = {};
  gente.forEach(function (p) { nombrePorContacto[p.id] = p.nombre; });
  let citas = [];
  try {
    const ini = Date.parse('2026-10-15T00:00:00Z');
    const fin = Date.now() + 21 * 864e5;
    const ev = await leer('/calendars/events?locationId=' + loc + '&calendarId=' + CALENDARIO + '&startTime=' + ini + '&endTime=' + fin, '2021-04-15');
    citas = (ev.events || []).filter(function (e) { return !e.deleted; }).map(function (e) {
      return {
        cuando: e.startTime,
        closer: usuarios[e.assignedUserId] || 'Sin asignar',
        quien: nombrePorContacto[e.contactId] || 'Fuera del directo',
        estado: e.appointmentStatus || e.status || ''
      };
    }).sort(function (a, b) { return String(a.cuando) < String(b.cuando) ? -1 : 1; });
  } catch (e) { citas = null; }

  const porCloser = {};
  (citas || []).forEach(function (c) {
    const k = c.closer;
    porCloser[k] = porCloser[k] || { closer: k, total: 0, presentadas: 0, noPresentadas: 0 };
    porCloser[k].total++;
    if (c.estado === 'showed') porCloser[k].presentadas++;
    if (c.estado === 'noshow') porCloser[k].noPresentadas++;
  });

  const tiene = function (t) { return gente.filter(function (p) { return p.tags.indexOf(t) >= 0; }).length; };
  const ventas = gente.filter(function (p) { return p.estado === 'won' || p.etapa === 'ganado'; });

  return {
    actualizado: new Date().toISOString(),
    directo: DIRECTO,
    resumen: {
      inscritas: gente.length,
      hoy: porDia[hoy] || 0,
      ayer: porDia[ayer] || 0,
      conMovil: gente.filter(function (p) { return p.tel; }).length,
      emailConfirmacion: tiene('n8n · e1 enviado'),
      whatsappBienvenida: tiene('wa · w1 bienvenida'),
      porAtender: tiene('atender · persona'),
      bajasWhatsapp: tiene('baja whatsapp'),
      ventas: ventas.length,
      facturado: ventas.reduce(function (s, p) { return s + p.valor; }, 0)
    },
    embudo: PASOS.map(function (p, i) { return { paso: p.texto, personas: cuenta[i] }; }),
    perdidas: perdidas,
    porDia: Object.keys(porDia).sort().map(function (d) { return { dia: d, personas: porDia[d] }; }),
    citas: citas,
    porCloser: Object.keys(porCloser).map(function (k) { return porCloser[k]; }).sort(function (a, b) { return b.total - a.total; })
  };
}

// ---------------------------------------------------------------------------
// Tablero: una ficha por inscrita, con su trato, sus citas y sus mensajes
// ---------------------------------------------------------------------------
const DESDE_MENSAJES = Date.parse('2026-10-14T00:00:00Z'); // desde la semana del directo
let cacheTab = null, tabEnCurso = null;
const memMensajes = {}; // contacto → { huella, msgs }

async function enParalelo(items, n, fn, hasta) {
  const out = new Array(items.length);
  let i = 0;
  async function obrero() {
    while (i < items.length) {
      const k = i++;
      if (Date.now() > hasta) { out[k] = undefined; continue; }
      try { out[k] = await fn(items[k]); } catch (e) { out[k] = null; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, obrero));
  return out;
}

// Quién escribió: c = la persona, h = alguien del equipo, a = automático (flujos, n8n, campañas, bot)
function autor(m) {
  if (m.direction === 'inbound') return 'c';
  return m.source === 'app' && m.userId ? 'h' : 'a';
}
function canalDe(t) {
  t = String(t || '');
  if (/WHATSAPP/.test(t)) return 'wa';
  if (/EMAIL/.test(t)) return 'email';
  if (/CALL|VOICE/.test(t)) return 'voz';
  return 'wa';
}
function textoDe(m) {
  const canal = canalDe(m.messageType);
  let t = String(m.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (canal === 'email' && m.direction !== 'inbound') {
    const asunto = m.meta && m.meta.email && m.meta.email.subject;
    t = 'Correo: ' + (asunto || t.slice(0, 80));
  }
  if (canal === 'voz') t = 'Llamada';
  return t.slice(0, 600) || (canal === 'email' ? 'Correo' : 'Mensaje sin texto');
}

async function tablero() {
  const base = cache && Date.now() - cache.t < CACHE_MS ? cache.datos : await recoger();
  const loc = encodeURIComponent(process.env.NURIA_GHL_LOCATION_ID);
  const hasta = Date.now() + 48000;

  const embudos = await leer('/opportunities/pipelines?locationId=' + loc);
  const emb = (embudos.pipelines || []).filter(function (p) { return p.id === EMBUDO; })[0];
  const etapas = (emb.stages || []).map(function (s) { return { id: s.id, txt: s.name }; });

  let ops = [];
  for (let pag = 1; pag <= 60; pag++) {
    const d = await leer('/opportunities/search?location_id=' + loc + '&pipeline_id=' + EMBUDO + '&limit=100&page=' + pag);
    const o = d.opportunities || [];
    ops = ops.concat(o);
    if (o.length < 100) break;
  }
  const vistos = {};
  const gente = ops.filter(function (o) {
    const c = o.contact || {}, id = o.contactId || c.id;
    if (!id || vistos[id]) return false;
    vistos[id] = true;
    const tags = (c.tags || []).map(String);
    return tags.indexOf('no enviar · webinar 22-oct') < 0 && tags.indexOf('prueba') < 0;
  });

  // Mensajes: una conversación por persona, solo desde el 14 de octubre
  const huellas = [];
  const convs = await enParalelo(gente, 4, async function (o) {
    const s = await leer('/conversations/search?locationId=' + loc + '&contactId=' + encodeURIComponent(o.contactId), '2021-04-15');
    const lista = s.conversations || [];
    // Si nada ha cambiado desde la última lectura, se reutilizan los mensajes (memoria de la instancia)
    const huella = lista.map(function (c) { return c.id + ':' + c.lastMessageDate; }).join('|');
    const previo = memMensajes[o.contactId];
    if (previo && previo.huella === huella) return previo.msgs;
    huellas[gente.indexOf(o)] = huella;
    let msgs = [];
    for (let i = 0; i < lista.length && i < 2; i++) {
      const m = await leer('/conversations/' + encodeURIComponent(lista[i].id) + '/messages?limit=40', '2021-04-15');
      msgs = msgs.concat((m.messages && m.messages.messages) || []);
    }
    return msgs
      .filter(function (m) { return Date.parse(m.dateAdded) >= DESDE_MENSAJES && !/ACTIVITY/.test(m.messageType || ''); })
      .map(function (m) { return { t: Date.parse(m.dateAdded), de: autor(m), canal: canalDe(m.messageType), texto: textoDe(m), estado: m.status || '' }; })
      .sort(function (a, b) { return a.t - b.t; });
  }, hasta);
  gente.forEach(function (o, k) { if (convs[k] && huellas[k]) memMensajes[o.contactId] = { huella: huellas[k], msgs: convs[k] }; });
  const parcial = convs.some(function (x) { return x == null; });

  // Citas por contacto
  const citasDe = {};
  try {
    const ev = await leer('/calendars/events?locationId=' + loc + '&calendarId=' + CALENDARIO + '&startTime=' + Date.parse('2026-10-15T00:00:00Z') + '&endTime=' + (Date.now() + 21 * 864e5), '2021-04-15');
    (ev.events || []).forEach(function (e) {
      if (e.deleted) return;
      (citasDe[e.contactId] = citasDe[e.contactId] || []).push({ t: Date.parse(e.startTime), estado: e.appointmentStatus || '', closer: e.assignedUserId || '' });
    });
  } catch (e) { /* sin calendario */ }
  let usuarios = {};
  try {
    const u = await leer('/users/?locationId=' + loc);
    (u.users || []).forEach(function (x) { usuarios[x.id] = (x.firstName || x.name || '').trim(); });
  } catch (e) { usuarios = {}; }

  const app = (process.env.NURIA_GHL_APP_URL || 'https://app.gohighlevel.com').replace(/\/+$/, '');
  const ordenEtapa = {};
  PASOS.forEach(function (p, i) { p.etapas.forEach(function (e) { ordenEtapa[e] = i; }); });
  const nombreEtapa = {};
  etapas.forEach(function (e) { nombreEtapa[e.id] = e.txt; });

  const contactos = gente.map(function (o, k) {
    const c = o.contact || {};
    const tags = (c.tags || []).map(String);
    const conv = convs[k] || [];
    const citas = (citasDe[o.contactId] || []).sort(function (a, b) { return a.t - b.t; });
    const prox = citas.filter(function (x) { return x.estado !== 'cancelled' && x.estado !== 'invalid'; }).slice(-1)[0];
    const ultimo = conv[conv.length - 1];
    const suyos = conv.filter(function (m) { return m.de === 'c'; });
    const etapaNom = nombreEtapa[o.pipelineStageId] || '';
    const a = (o.attributions || []).filter(function (x) { return x.isFirst; })[0] || (o.attributions || [])[0] || {};
    return {
      id: o.contactId,
      n: corto(c.name),
      tratoId: o.id,
      etapaId: o.pipelineStageId,
      etapaNombre: etapaNom,
      paso: o.status === 'won' ? 4 : (ordenEtapa[etapaNom] != null ? ordenEtapa[etapaNom] : 0),
      fin: o.status === 'won' ? 'ganado' : (o.status === 'lost' || etapaNom === 'Perdido') ? 'perdido' : '',
      valor: Number(o.monetaryValue) || 0,
      creado: Date.parse(o.createdAt),
      cambioEtapa: Date.parse(o.lastStageChangeAt || o.createdAt),
      origen: a.utmSource || (a.utmSessionSource === 'Direct traffic' ? 'Email o directo' : a.utmSessionSource) || 'Sin origen',
      ghl: app + '/v2/location/' + encodeURIComponent(process.env.NURIA_GHL_LOCATION_ID) + '/contacts/detail/' + encodeURIComponent(o.contactId),
      s: {
        e1: tags.indexOf('n8n · e1 enviado') >= 0,
        w1: tags.indexOf('wa · w1 bienvenida') >= 0,
        movil: !!c.phone,
        atender: tags.indexOf('atender · persona') >= 0,
        baja: tags.indexOf('baja whatsapp') >= 0,
        cita: prox ? prox.t : null,
        citaEstado: prox ? prox.estado : '',
        closer: prox ? (usuarios[prox.closer] || '') : '',
        citas: citas.map(function (x) { return { t: x.t, estado: x.estado }; }),
        esperaDesde: ultimo && ultimo.de === 'c' ? ultimo.t : null,
        primeraRespuesta: suyos.length ? suyos[0].t : null
      },
      conv: conv
    };
  });

  return Object.assign({}, base, { etapasCrm: etapas, contactos: contactos, parcial: parcial, generado: Date.now() });
}

function cuerpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  return b || {};
}

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const accion = String((req.query && req.query.accion) || '');
  if (!S.configurada()) return res.status(503).json({ error: 'Falta INTELLIGENCE_CLAVE_NURIA en Vercel.' });

  if (req.method === 'POST' && accion === 'entrar') {
    const ip = S.ipDe(req);
    if (S.bloqueada(ip)) return res.status(429).json({ error: 'Demasiados intentos. Prueba dentro de 15 minutos.' });
    if (!S.claveCorrecta(String(cuerpo(req).clave || '').slice(0, 200))) {
      S.fallo(ip);
      await new Promise(function (r) { setTimeout(r, 400); });
      return res.status(401).json({ error: 'Contraseña incorrecta.' });
    }
    res.setHeader('Set-Cookie', S.cookieSesion());
    return res.status(200).json({ ok: true });
  }
  if (req.method === 'POST' && accion === 'salir') {
    res.setHeader('Set-Cookie', S.cookieBorrar());
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
  if (!S.valida(req)) return res.status(401).json({ error: 'Sin sesión.' });
  if (!process.env.NURIA_GHL_API_KEY || !process.env.NURIA_GHL_LOCATION_ID) return res.status(503).json({ error: 'Faltan las claves de GHL de Nuria en Vercel.' });

  if (accion === 'semana') {
    try {
      const fresco = String((req.query && req.query.fresco) || '') === '1';
      const edad = cacheSem ? Date.now() - cacheSem.t : Infinity;
      if (!cacheSem || edad > CACHE_SEMANA_MS || (fresco && edad > 120000)) {
        if (!semEnCurso) semEnCurso = SEMANA.recoger().then(function (d) { cacheSem = { t: Date.now(), datos: d }; return d; }).finally(function () { semEnCurso = null; });
        await semEnCurso;
      }
      return res.status(200).json(Object.assign({ cacheSegundos: Math.round((Date.now() - cacheSem.t) / 1000) }, cacheSem.datos));
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los datos: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'mensajes') {
    // Métricas por email automático y por WhatsApp: análisis de una muestra amplia, generado aparte
    // (sin datos personales) y guardado en _nuria-mensajes.json.
    try { return res.status(200).json(require('./_nuria-mensajes.json')); }
    catch (e) { return res.status(404).json({ error: 'Todavía no hay análisis de mensajes.' }); }
  }

  if (accion === 'clasespersonas') {
    try {
      if (!cacheCPer || Date.now() - cacheCPer.t > 600000) cacheCPer = { t: Date.now(), datos: await CPER.clasesPersonas() };
      return res.status(200).json(cacheCPer.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer quién ve las clases: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'blackfriday') {
    try {
      const fresco = String((req.query && req.query.fresco) || '') === '1';
      if (!cacheBF || Date.now() - cacheBF.t > 600000 || (fresco && Date.now() - cacheBF.t > 60000)) cacheBF = { t: Date.now(), datos: await BF.blackfriday() };
      return res.status(200).json(cacheBF.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer el Black Friday: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'clasesvideo') {
    // Reproducciones por vídeo de las 3 últimas ediciones (domingo antes del directo a sábado después)
    try {
      if (!cacheCV || Date.now() - cacheCV.t > 6 * 3600000) {
        const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
        const d = new Date(hoy); const w = d.getDay(); d.setDate(d.getDate() + (w >= 4 ? -(w - 3) : (3 - w)));
        const iso = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        const eds = [0, 7, 14].map(function (k) { const x = new Date(d); x.setDate(x.getDate() - k); return x; });
        const out = [];
        for (const e of eds) {
          const de = new Date(e); de.setDate(de.getDate() - 3); const a = new Date(e); a.setDate(a.getDate() + 3);
          out.push({ edicion: iso(e), desde: iso(de), hasta: iso(a), videos: await CLASES.porVideo(iso(de), iso(a)) });
        }
        cacheCV = { t: Date.now(), datos: { ediciones: out } };
      }
      return res.status(200).json(cacheCV.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer Presto Player: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'llamadas') {
    // Llamadas de Ringover por embudo y por comercial en un periodo (máximo 62 días)
    try {
      const dd = String(req.query.desde || ''), hh = String(req.query.hasta || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dd) || !/^\d{4}-\d{2}-\d{2}$/.test(hh) || dd > hh || (Date.parse(hh) - Date.parse(dd)) > 62 * 86400000) return res.status(400).json({ error: 'Periodo no válido' });
      const k = dd + '|' + hh, c = cacheRing.get(k);
      if (!c || Date.now() - c.t > 900000) {
        if (cacheRing.size > 20) cacheRing.clear();
        cacheRing.set(k, { t: Date.now(), datos: await RING.llamadas(dd, hh) });
      }
      return res.status(200).json(cacheRing.get(k).datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer las llamadas de Ringover: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (['captacion', 'ventas', 'comercial', 'vsl'].indexOf(accion) >= 0) {
    // Secciones del panel para un rango de fechas (máximo 120 días)
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || desde > hasta || (Date.parse(hasta) - Date.parse(desde)) / 86400000 > 120) return res.status(400).json({ error: 'Rango de fechas no válido (máximo 120 días).' });
    const k = accion + '|' + desde + '|' + hasta;
    try {
      if (!cachePanel[k] || Date.now() - cachePanel[k].t > 1800000 || String((req.query && req.query.fresco) || '') === '1') {
        if (Object.keys(cachePanel).length > 60) Object.keys(cachePanel).forEach(function (x) { delete cachePanel[x]; });
        cachePanel[k] = { t: Date.now(), datos: Object.assign({ generado: Date.now(), desde: desde, hasta: hasta }, await PANEL[accion](desde, hasta)) };
      }
      return res.status(200).json(cachePanel[k].datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los datos: ' + String(e.message || e).slice(0, 80) });
    }
  }
  if (accion === 'ciclo') {
    // Ciclo de compra: camino de cada venta del mes (entrada → embudo previo → llamada → producto). Se guarda 3 h.
    try {
      const mes = String((req.query && req.query.mes) || '');
      if (!/^\d{4}-\d{2}$/.test(mes)) return res.status(400).json({ error: 'Falta el mes (AAAA-MM)' });
      const desde = mes + '-01', fin = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).toISOString().slice(0, 10);
      const c = cacheCiclo[mes];
      if (!c || Date.now() - c.t > 3 * 3600000 || String((req.query && req.query.fresco) || '') === '1') cacheCiclo[mes] = { t: Date.now(), datos: await CICLO.ciclo(desde, fin) };
      return res.status(200).json(cacheCiclo[mes].datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido montar el ciclo de compra: ' + String(e.message || e).slice(0, 80) });
    }
  }
  if (accion === 'masterclass') {
    // Masterclass «Semana del Sueño» (14 al 16-dic): captación, asistencia por día, citas y ventas. Se guarda 20 min.
    try {
      if (!cacheMaster || Date.now() - cacheMaster.t > 1200000 || String((req.query && req.query.fresco) || '') === '1') cacheMaster = { t: Date.now(), datos: await MASTER.masterclass() };
      return res.status(200).json(cacheMaster.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido montar los datos de la masterclass: ' + String(e.message || e).slice(0, 80) });
    }
  }
  if (accion === 'calidad') {
    // Calidad del lead por anuncio: registros → citas → llamadas → ventas de las últimas N ediciones con el directo hecho
    try {
      const n = Math.min(8, Math.max(1, parseInt((req.query && req.query.n) || '', 10) || 5));
      const c = cacheCal[n];
      if (!c || Date.now() - c.t > 3 * 3600000 || (String((req.query && req.query.fresco) || '') === '1' && Date.now() - c.t > 600000)) {
        const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
        const d = new Date(hoy); d.setDate(d.getDate() - ((d.getDay() - 3 + 7) % 7));   // último miércoles (o hoy)
        const iso = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        const directos = [];
        for (let k = n - 1; k >= 0; k--) { const x = new Date(d); x.setDate(x.getDate() - 7 * k); directos.push(iso(x)); }
        cacheCal[n] = { t: Date.now(), datos: await CAL.calidad(directos) };
      }
      return res.status(200).json(cacheCal[n].datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido calcular la calidad por anuncio: ' + String(e.message || e).slice(0, 80) });
    }
  }
  if (accion === 'ediciones') {
    // Panel de El Círculo por edición: cada fase con su ventana de fechas; ventas y llamadas de D a D+dias
    try {
      const dias = Math.min(30, Math.max(3, parseInt((req.query && req.query.dias) || '', 10) || 6));
      const c = cacheEdic[dias];
      if (!c || Date.now() - c.t > 3600000 || String((req.query && req.query.fresco) || '') === '1') {
        const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
        const d = new Date(hoy); d.setDate(d.getDate() + ((3 - d.getDay() + 7) % 7));   // próximo miércoles (o hoy)
        const iso = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        const directos = [-35, -28, -21, -14, -7, 0, 7].map(function (k) { const x = new Date(d); x.setDate(x.getDate() + k); return iso(x); });
        cacheEdic[dias] = { t: Date.now(), datos: await EDIC.ediciones(directos, dias) };
      }
      return res.status(200).json(cacheEdic[dias].datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido montar el panel por edición: ' + String(e.message || e).slice(0, 80) });
    }
  }
  if (accion === 'embudocirculo') {
    // Embudo completo de El Círculo: las 3 últimas ediciones con directo hecho, la que está en clases y la que capta
    try {
      if (!cacheEmbC || Date.now() - cacheEmbC.t > 3600000) {
        const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
        const d = new Date(hoy); d.setDate(d.getDate() + ((3 - d.getDay() + 7) % 7));   // próximo miércoles (o hoy)
        const iso = function (x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        const directos = [-21, -14, -7, 0, 7].map(function (k) { const x = new Date(d); x.setDate(x.getDate() + k); return iso(x); });
        cacheEmbC = { t: Date.now(), datos: await EMBC.embudoCirculo(directos) };
      }
      return res.status(200).json(cacheEmbC.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido montar el embudo de El Círculo: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'salidas') {
    try {
      if (!cacheSal || Date.now() - cacheSal.t > 1200000) cacheSal = { t: Date.now(), datos: await GRUPOS.salidasPorMomento() };
      return res.status(200).json(cacheSal.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer las salidas del grupo: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'grupos') {
    try {
      if (!cacheGrupos || Date.now() - cacheGrupos.t > 1200000) cacheGrupos = { t: Date.now(), datos: await GRUPOS.grupos() };
      return res.status(200).json(cacheGrupos.datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los grupos: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'envios') {
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || hasta <= desde) return res.status(400).json({ error: 'Periodo no válido.' });
    try {
      const k = desde + '|' + hasta, c = cacheEnv.get(k);
      if (!c || Date.now() - c.t > 3600000) {
        const datos = await ENVIOS.envios(desde, hasta);
        if (cacheEnv.size > 30) cacheEnv.clear();
        cacheEnv.set(k, { t: Date.now(), datos: datos });
      }
      return res.status(200).json(cacheEnv.get(k).datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los envíos: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'clases') {
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || hasta < desde) return res.status(400).json({ error: 'Periodo no válido.' });
    try {
      const k = desde + '|' + hasta, c = cacheCla.get(k);
      if (!c || Date.now() - c.t > 6 * 3600000) {
        const datos = await CLASES.clases(desde, hasta);
        if (!datos) return res.status(503).json({ error: 'Faltan las claves de WordPress en Vercel.' });
        if (cacheCla.size > 20) cacheCla.clear();
        cacheCla.set(k, { t: Date.now(), datos: datos });
      }
      return res.status(200).json(cacheCla.get(k).datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer Presto Player: ' + String(e.message || e).slice(0, 80) });
    }
  }

  // Conversión del equipo comercial por embudo y mes (pestaña «📊 CONVERSIÓN» del Excel de Qualivo, que rellena api/nuria-excel.js)
  if (accion === 'conversion') {
    try {
      const t = await SEMANA.tokenGoogle();
      if (!t) return res.status(502).json({ error: 'Sin acceso a la hoja.' });
      const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/1e5OXPbxE7d98DCzZSA8eqeu5cVUBot08UbCDsoTVg1E/values/' + encodeURIComponent('📊 CONVERSIÓN!A2:M2000') + '?valueRenderOption=UNFORMATTED_VALUE', { headers: { Authorization: 'Bearer ' + t } });
      if (!r.ok) return res.status(502).json({ error: 'Hoja ' + r.status });
      const filas = ((await r.json()).values || []).filter(function (f) { return f[0] && f[1]; }).map(function (f) {
        const n = function (x) { return x === '' || x == null ? null : Number(x); };
        return { mes: String(f[0]), embudo: String(f[1]), leads: n(f[2]), agendadas: n(f[3]), hechas: n(f[4]), canceladas: n(f[5]), ventas: n(f[6]), facturacion: n(f[7]), actualizado: String(f[12] || '') };
      });
      const r2 = await fetch('https://sheets.googleapis.com/v4/spreadsheets/1e5OXPbxE7d98DCzZSA8eqeu5cVUBot08UbCDsoTVg1E/values/' + encodeURIComponent('📊 CONVERSIÓN CLOSERS!A2:K4000') + '?valueRenderOption=UNFORMATTED_VALUE', { headers: { Authorization: 'Bearer ' + t } });
      const closers = r2.ok ? ((await r2.json()).values || []).filter(function (f) { return f[0] && f[1]; }).map(function (f) {
        return { mes: String(f[0]), closer: String(f[1]), embudo: String(f[2]), agendadas: Number(f[3]) || 0, hechas: Number(f[4]) || 0, noShow: Number(f[5]) || 0, canceladas: Number(f[6]) || 0, ventas: Number(f[7]) || 0, facturacion: Number(f[8]) || 0 };
      }) : [];
      return res.status(200).json({ filas: filas, closers: closers });
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer la conversión: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'comparativa') {
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || hasta <= desde) return res.status(400).json({ error: 'Periodo no válido.' });
    try {
      const k = desde + '|' + hasta, fresco = String((req.query && req.query.fresco) || '') === '1';
      const c = cacheComp.get(k);
      if (!c || Date.now() - c.t > CACHE_SEMANA_MS || (fresco && Date.now() - c.t > 120000)) {
        const datos = await COMPARA.comparativa(desde, hasta);
        if (cacheComp.size > 30) cacheComp.clear();
        cacheComp.set(k, { t: Date.now(), datos: datos });
      }
      return res.status(200).json(cacheComp.get(k).datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer la comparativa: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'embudo') {
    const puerta = String((req.query && req.query.puerta) || '');
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (COHORTE.PUERTAS_EMBUDO.indexOf(puerta) < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || hasta <= desde) return res.status(400).json({ error: 'Puerta o periodo no válidos.' });
    try {
      const k = puerta + '|' + desde + '|' + hasta, fresco = String((req.query && req.query.fresco) || '') === '1';
      const c = cacheEmb.get(k);
      if (!c || Date.now() - c.t > 6 * 3600000 || (fresco && Date.now() - c.t > 600000)) {
        const datos = await COHORTE.embudo(puerta, desde, hasta);
        if (cacheEmb.size > 40) cacheEmb.clear();
        cacheEmb.set(k, { t: Date.now(), datos: datos });
      }
      return res.status(200).json(cacheEmb.get(k).datos);
    } catch (e) {
      return res.status(502).json({ error: 'No se ha podido leer el embudo: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'personas') {
    const desde = String((req.query && req.query.desde) || ''), hasta = String((req.query && req.query.hasta) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || hasta <= desde) return res.status(400).json({ error: 'Periodo no válido.' });
    try {
      const k = desde + '|' + hasta, fresco = String((req.query && req.query.fresco) || '') === '1';
      const c = cachePer.get(k);
      if (!c || Date.now() - c.t > CACHE_SEMANA_MS || (fresco && Date.now() - c.t > 120000)) {
        const datos = await SEMANA.recorridos(desde, hasta);
        if (cachePer.size > 30) cachePer.clear();
        cachePer.set(k, { t: Date.now(), datos: datos });
      }
      return res.status(200).json({ personas: cachePer.get(k).datos });
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los recorridos: ' + String(e.message || e).slice(0, 80) });
    }
  }

  if (accion === 'tablero') {
    try {
      const fresco = String((req.query && req.query.fresco) || '') === '1';
      const edad = cacheTab ? Date.now() - cacheTab.t : Infinity;
      if (!cacheTab || edad > CACHE_MS || (fresco && edad > 30000)) {
        if (!tabEnCurso) tabEnCurso = tablero().then(function (d) { cacheTab = { t: Date.now(), datos: d }; return d; }).finally(function () { tabEnCurso = null; });
        await tabEnCurso;
      }
      return res.status(200).json(Object.assign({ cacheSegundos: Math.round((Date.now() - cacheTab.t) / 1000) }, cacheTab.datos));
    } catch (e) {
      return res.status(502).json({ error: 'No se han podido leer los datos: ' + String(e.message || e).slice(0, 80) });
    }
  }

  try {
    const fresco = String((req.query && req.query.fresco) || '') === '1';
    const edad = cache ? Date.now() - cache.t : Infinity;
    if (!cache || edad > CACHE_MS || (fresco && edad > 30000)) {
      if (!enCurso) enCurso = recoger().then(function (d) { cache = { t: Date.now(), datos: d }; return d; }).finally(function () { enCurso = null; });
      await enCurso;
    }
    return res.status(200).json(cache.datos);
  } catch (e) {
    return res.status(502).json({ error: 'No se han podido leer los datos: ' + String(e.message || e).slice(0, 80) });
  }
};
