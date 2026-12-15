// Intelligence privado de Marín Clínica Dental: sus dos embudos («Marín · Patraix (Jesús)» y «Marín · Torrent»),
// uno por subcuenta de GHL, leídos en directo y juntos en un solo panel. Cada elemento lleva su sede.
// Página: qualivo.io/intelligence/?cuenta=dentalmarin
//
//   POST /api/intelligence-dentalmarin/?accion=entrar   { clave }  → cookie de sesión (general o personal)
//   POST /api/intelligence-dentalmarin/?accion=salir               → borra las cookies
//   GET  /api/intelligence-dentalmarin/?accion=yo                  → quién ha entrado y el equipo (con sus contraseñas solo para administración)
//   GET  /api/intelligence-dentalmarin/?accion=tablero[&fresco=1]  → pacientes de las dos sedes y su etapa (401 sin sesión)
//   GET  /api/intelligence-dentalmarin/?accion=conversaciones[&fresco=1]             → conversaciones de las dos sedes
//   GET  /api/intelligence-dentalmarin/?accion=conversacion&sede=…&id=…[&fresco=1]  → mensajes de una conversación de esa sede
//   POST /api/intelligence-dentalmarin/?accion=mover  { id, sede, etapa }      → cambia de etapa un trato del embudo de su sede (no envía nada)
//   POST /api/intelligence-dentalmarin/?accion=enviar { contacto, sede, texto } → envía por el WhatsApp de esa sede lo que escribe el equipo
//   POST /api/intelligence-dentalmarin/?accion=automatico { contacto, sede, activo } → respuestas automáticas con esa persona:
//        false pone la etiqueta no-bot (los workflows la respetan), true la quita. No envía nada.
//   POST /api/intelligence-dentalmarin/?accion=sugerir { contacto, sede[, etapa] } → propuesta de respuesta de WhatsApp,
//        editable; NO envía nada (como mucho 30 cada 10 minutos). Necesita ANTHROPIC_API_KEY (la misma que CANCOMAR).
//   Acciones de recepción (la clínica trabaja solo desde el panel; cada una con el token de SU sede, comprobando
//   que el contacto es de esa sede; los tratos solo avanzan, nunca retroceden; como mucho 60 cada 10 minutos POR SEDE):
//   POST ?accion=cita        { contacto, sede, fecha:'YYYY-MM-DD', hora:'HH:MM' } → fecha_cita y hora_cita + trato a «Cita agendada»
//        (dispara en GHL el workflow que confirma la cita por WhatsApp; quita no-vino si venía de una cita anterior)
//   POST ?accion=quitar-cita { contacto, sede }            → vacía fecha_cita y hora_cita (no mueve el trato)
//   POST ?accion=novino      { contacto, sede }            → etiqueta no-vino (workflow «No vino»: le escribe para reprogramar)
//   POST ?accion=vino        { contacto, sede }            → trato a «Vino a primera visita» (sin mensajes)
//   POST ?accion=presupuesto { contacto, sede, importe }   → importe_presupuesto, fecha_presupuesto (hoy), estado_presupuesto=Pendiente,
//        etiqueta presupuesto-pendiente y trato a «Presupuesto entregado» (dispara el seguimiento del presupuesto)
//   POST ?accion=aceptado    { contacto, sede }            → etiqueta aceptado, estado_presupuesto=Aceptado y trato a «Aceptado» (won)
//   POST /api/intelligence-dentalmarin/?accion=enviar-claves [{ solo }]       → (administración) manda a cada persona su contraseña por email
//   GET  /api/intelligence-dentalmarin/?accion=destinatarios-claves           → (administración) a quién se mandaría
//   GET  /api/intelligence-dentalmarin/?accion=agenda[&desde=YYYY-MM-DD][&dias=14][&fresco=1] → primeras visitas por sede
//        (calendarios de GHL + campos fecha_cita/hora_cita), sin duplicados. Solo lectura.
//   GET  /api/intelligence-dentalmarin/?accion=campanas[&dias=7|30|90][&fresco=1] → Meta × CRM por campaña y sede (solo lectura)
//
// Variables: INTELLIGENCE_CLAVE_DENTALMARIN (contraseña general = administración)
//            DENTALMARIN_GHL_API_KEY + DENTALMARIN_GHL_LOCATION_ID                 (Patraix)
//            DENTALMARIN_TORRENT_GHL_API_KEY + DENTALMARIN_TORRENT_GHL_LOCATION_ID (Torrent)
//            DENTALMARIN_META_TOKEN (o META_ADS_TOKEN / META_LEADFORM_TOKEN): lectura de la cuenta publicitaria (vista Campañas)
// Reglas: lectura, salvo «mover» (solo cambia la etapa de un trato del embudo de su sede), «automatico» (solo pone o
// quita la etiqueta no-bot), «enviar» (un mensaje escrito y confirmado por una persona del equipo; como mucho 40 cada
// 10 minutos POR SEDE) y las acciones de recepción de arriba (confirmadas en el navegador; 60 cada 10 minutos POR SEDE). La IA solo SUGIERE un borrador («sugerir»): nunca envía nada.
// Nunca teléfonos ni emails al navegador; el nombre, como «Nombre I.».

const S = require('./_intel-sesion.js').crear({ cookie: 'qi_dentalmarin', env: 'INTELLIGENCE_CLAVE_DENTALMARIN', sal: 'dentalmarin-intelligence|' });
const crypto = require('crypto');
const G = require('./_dentalmarin-ghl.js');
const MT = require('./_dentalmarin-meta.js');
const SG = require('./_dentalmarin-sugerir.js');
const AG = require('./_dentalmarin-agenda.js');

// Usuarios: cada persona del equipo (usuarios de las dos subcuentas de GHL) entra con SU contraseña, que se deriva
// de la contraseña general y de su id: no se guarda en ningún sitio y, si se cambia la general, cambian todas.
// Si aún no hay usuarios en GHL, solo funciona la general (sin romperse).
const COOKIE_U = 'qi_dentalmarin_u', DURACION_U = 12 * 3600;
const BORRAR_U = COOKIE_U + '=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict';
function semilla() { const c = process.env.INTELLIGENCE_CLAVE_DENTALMARIN || ''; return c ? crypto.createHash('sha256').update('dentalmarin-usuarios|' + c).digest() : null; }
const PALABRAS = ['sonrisa', 'esmalte', 'molar', 'encia', 'canino', 'incisivo', 'corona', 'implante', 'carilla', 'dentina', 'muela', 'colmillo', 'ferula', 'premolar', 'brackets', 'blanqueo'];
function clavePersonal(id) {
  const h = crypto.createHmac('sha256', semilla()).update('clave|' + id).digest('hex');
  return PALABRAS[parseInt(h.slice(0, 2), 16) % 16] + '-' + PALABRAS[parseInt(h.slice(2, 4), 16) % 16] + '-' + (100 + parseInt(h.slice(4, 8), 16) % 900);
}
function firmaU(exp, id) { return crypto.createHmac('sha256', semilla()).update('sesion|' + exp + '|' + id).digest('hex'); }
function cookieU(id) { const exp = Math.floor(Date.now() / 1000) + DURACION_U; return COOKIE_U + '=' + encodeURIComponent(exp + '.' + id + '.' + firmaU(exp, id)) + '; Path=/api; Max-Age=' + DURACION_U + '; HttpOnly; Secure; SameSite=Strict'; }
function usuarioDe(req) {
  if (!semilla()) return null;
  const raw = String((req.headers && req.headers.cookie) || '');
  const m = raw.split(/;\s*/).filter(function (x) { return x.indexOf(COOKIE_U + '=') === 0; })[0];
  if (!m) return null;
  const v = decodeURIComponent(m.slice(COOKIE_U.length + 1)).split('.');
  if (v.length !== 3 || !/^[A-Za-z0-9]{8,40}$/.test(v[1]) || !(Number(v[0]) > Math.floor(Date.now() / 1000))) return null;
  const a = Buffer.from(v[2]), b = Buffer.from(firmaU(v[0], v[1]));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? v[1] : null;
}
function igualClave(a, b) { const h = function (x) { return crypto.createHash('sha256').update(String(x)).digest(); }; return crypto.timingSafeEqual(h(a), h(b)); }

const ID_OK = /^[A-Za-z0-9]{8,40}$/;
const CACHE_MS = 60000;
const CACHE_CONV_MS = 30000;
let cache = null, cacheConv = null, cacheAgenda = {};
const cacheMsg = {};
const envios = { patraix: [], torrent: [] }; // límite de envíos, separado por sede
const recepciones = { patraix: [], torrent: [] }; // límite de acciones de recepción, separado por sede
const LIMITE_RECEPCION = 60;
const ACCIONES_RECEPCION = ['cita', 'quitar-cita', 'novino', 'vino', 'presupuesto', 'aceptado'];
// Lo que no se puede hacer sin ese permiso de la clave de GHL, según la llamada que haya fallado
function sinPermisoDe(msg) {
  if (/\/tags → /.test(msg)) return 'poner o quitar etiquetas';
  if (/\/opportunities/.test(msg)) return 'leer o mover tratos';
  if (/customFields/.test(msg)) return 'leer los campos personalizados';
  if (/PUT \/contacts\//.test(msg)) return 'escribir campos del contacto';
  return 'leer contactos';
}
function madridHoy() { return AG._interno.hoyMadrid(Date.now()); }
const sugerencias = []; // límite de sugerencias: 30 cada 10 minutos
function vaciarCaches() { cache = null; cacheConv = null; cacheAgenda = {}; Object.keys(cacheMsg).forEach(function (k) { delete cacheMsg[k]; }); }

async function tablero(fresco) {
  if (!cache || fresco || Date.now() - cache.t > CACHE_MS) cache = { t: Date.now(), d: await G.leerTableroCompleto() };
  return cache.d;
}
async function conversaciones(fresco) {
  if (!cacheConv || fresco || Date.now() - cacheConv.t > CACHE_CONV_MS) {
    const lista = await G.leerConversaciones();
    // La etapa del trato, si el contacto tiene uno en el embudo de su sede
    let etapa = {};
    try { (await tablero(false)).contactos.forEach(function (c) { if (c.contacto && c.etapa >= 0) etapa[c.sede + ':' + c.contacto] = c.etapaNombre; }); } catch (e) { etapa = {}; }
    lista.forEach(function (c) { c.etapa = (c.contacto && etapa[c.sede + ':' + c.contacto]) || ''; });
    cacheConv = { t: Date.now(), d: { generado: Date.now(), conversaciones: lista } };
  }
  return cacheConv.d;
}

function cuerpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
// Sede pedida: tiene que existir y estar conectada
function sedeDe(x) { const s = String(x || '').toLowerCase(); return G.sede(s) && G.sedeConfigurada(s) ? s : null; }
async function equipo() { try { return await G.usuarios(); } catch (e) { return []; } }

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const accion = String((req.query && req.query.accion) || '');
  if (!S.configurada()) return res.status(503).json({ error: 'Falta INTELLIGENCE_CLAVE_DENTALMARIN en Vercel.' });
  if (req.method === 'POST' && accion === 'entrar') {
    const ip = S.ipDe(req);
    if (S.bloqueada(ip)) return res.status(429).json({ error: 'Demasiados intentos. Prueba dentro de 15 minutos.' });
    const intento = String(cuerpo(req).clave || '').trim().slice(0, 200);
    if (S.claveCorrecta(intento)) { res.setHeader('Set-Cookie', [S.cookieSesion(), BORRAR_U]); return res.status(200).json({ ok: true, admin: true }); }
    // Contraseña personal: si no hay usuarios en GHL (o GHL no responde), no entra nadie con personal y no se rompe
    const quien = G.configurada() ? ((await equipo()).filter(function (u) { return igualClave(intento.toLowerCase(), clavePersonal(u.id)); })[0] || null) : null;
    if (!quien) { S.fallo(ip); return res.status(401).json({ error: 'Contraseña incorrecta.' }); }
    res.setHeader('Set-Cookie', [cookieU(quien.id), S.cookieBorrar()]);
    console.log('[intel-dentalmarin] entra', quien.nombre);
    return res.status(200).json({ ok: true, usuario: quien });
  }
  if (req.method === 'POST' && accion === 'salir') { res.setHeader('Set-Cookie', [S.cookieBorrar(), BORRAR_U]); return res.status(200).json({ ok: true }); }
  const admin = S.valida(req), yo = admin ? null : usuarioDe(req);
  if (!admin && !yo) return res.status(401).json({ error: 'Sin sesión.' });
  if (!G.configurada()) return res.status(503).json({ error: 'Falta conectar las subcuentas de GHL (DENTALMARIN_GHL_API_KEY y DENTALMARIN_GHL_LOCATION_ID para Patraix; DENTALMARIN_TORRENT_GHL_API_KEY y DENTALMARIN_TORRENT_GHL_LOCATION_ID para Torrent).' });
  try {
    if (accion === 'yo') {
      const us = await equipo();
      const lista = us.map(function (u) { return admin ? { id: u.id, nombre: u.nombre, sedes: u.sedes, clave: clavePersonal(u.id) } : { id: u.id, nombre: u.nombre, sedes: u.sedes }; });
      return res.status(200).json({ admin: admin, usuario: yo ? (us.filter(function (u) { return u.id === yo; })[0] || { id: yo, nombre: 'Equipo', sedes: [] }) : null, usuarios: lista, sedes: G.sedesConfiguradas(), sugerencias: SG.disponible() });
    }
    if (req.method === 'POST' && accion === 'mover') {
      const b = cuerpo(req);
      const id = String(b.id || ''), etapa = String(b.etapa || '').trim().slice(0, 80), sede = sedeDe(b.sede);
      if (!ID_OK.test(id) || !etapa || !sede) return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const r = await G.moverTrato(sede, id, etapa);
        cache = null; cacheConv = null;
        console.log('[intel-dentalmarin] mover', sede, id, '→', r.etapa, 'por', yo || 'admin');
        return res.status(200).json({ ok: true, etapa: r.etapa, sede: sede });
      } catch (e) {
        if (e.message === 'ETAPA') return res.status(400).json({ error: 'Esa etapa no existe en el embudo de esta sede.' });
        if (e.message === 'TRATO') return res.status(404).json({ error: 'Ese trato no es del embudo de esta sede.' });
        if (/→ 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM de esta sede no tiene permiso para mover tratos.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'automatico') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || ''), sede = sedeDe(b.sede);
      if (!ID_OK.test(contacto) || !sede || typeof b.activo !== 'boolean') return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        await G.automatico(sede, contacto, b.activo);
        cache = null; cacheConv = null;
        console.log('[intel-dentalmarin] automático', b.activo ? 'activado' : 'pausado', sede, contacto, 'por', yo || 'admin');
        return res.status(200).json({ ok: true, activo: b.activo, sede: sede });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de esta sede.' });
        if (/→ 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM de esta sede no tiene permiso para cambiar etiquetas.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'sugerir') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || ''), sede = sedeDe(b.sede);
      if (!ID_OK.test(contacto) || !sede) return res.status(400).json({ error: 'Datos no válidos.' });
      if (!SG.disponible()) return res.status(503).json({ error: 'Sugerencias no disponibles.', sinClave: true });
      const ahora = Date.now();
      while (sugerencias.length && ahora - sugerencias[0] > 600000) sugerencias.shift();
      if (sugerencias.length >= 30) return res.status(429).json({ error: 'Demasiadas sugerencias seguidas. Espera unos minutos.' });
      try {
        const ctx = await G.contextoSugerencia(sede, contacto);
        sugerencias.push(ahora);
        const sg = await SG.sugerir(ctx, String(b.etapa || '').slice(0, 60));
        console.log('[intel-dentalmarin] sugerencia', sede, contacto, '(' + sg.texto.length + ' caracteres, aviso ' + sg.aviso + ') para', yo || 'admin');
        return res.status(200).json({ ok: true, texto: sg.texto, aviso: sg.aviso, motivo: sg.motivo, sede: sede });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de esta sede.' });
        if (e.message === 'SIN_CLAVE') return res.status(503).json({ error: 'Sugerencias no disponibles.', sinClave: true });
        console.error('[intel-dentalmarin] sugerir', e.message);
        return res.status(502).json({ error: 'No se ha podido preparar la sugerencia. Prueba otra vez.' });
      }
    }
    if (req.method === 'POST' && accion === 'enviar') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || ''), texto = String(b.texto || '').trim(), sede = sedeDe(b.sede);
      if (!ID_OK.test(contacto) || !sede || !texto) return res.status(400).json({ error: 'Falta el mensaje.' });
      if (texto.length > 1500) return res.status(400).json({ error: 'El mensaje es demasiado largo (máximo 1.500 caracteres).' });
      envios[sede] = envios[sede].filter(function (t) { return Date.now() - t < 600000; });
      if (envios[sede].length >= 40) return res.status(429).json({ error: 'Demasiados envíos seguidos desde esta sede. Espera unos minutos.' });
      try {
        await G.enviarWhatsApp(sede, contacto, texto, yo || undefined);
        envios[sede].push(Date.now());
        vaciarCaches();
        console.log('[intel-dentalmarin] enviado', sede, contacto, '(' + texto.length + ' caracteres) por', yo || 'admin');
        return res.status(200).json({ ok: true, sede: sede });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de esta sede.' });
        if (e.message === 'SIN_TELEFONO') return res.status(400).json({ error: 'Este contacto no tiene teléfono en el CRM.' });
        if (/conversations\/messages → 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM de esta sede aún no tiene permiso para enviar mensajes. Lo estamos activando.' });
        throw e;
      }
    }
    if (ACCIONES_RECEPCION.indexOf(accion) >= 0) {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
      const b = cuerpo(req);
      const contacto = String(b.contacto || ''), sede = sedeDe(b.sede);
      if (!ID_OK.test(contacto) || !sede) return res.status(400).json({ error: 'Datos no válidos.' });
      const datos = {};
      if (accion === 'cita') {
        const fecha = String(b.fecha || ''), hora = String(b.hora || '');
        const m = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const real = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toISOString().slice(0, 10) === fecha;
        if (!real) return res.status(400).json({ error: 'La fecha de la cita no es válida.' });
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return res.status(400).json({ error: 'La hora de la cita no es válida (HH:MM).' });
        const hoy = madridHoy();
        if (fecha < hoy) return res.status(400).json({ error: 'Esa fecha ya ha pasado.' });
        if (fecha > AG._interno.sumarDias(hoy, 366)) return res.status(400).json({ error: 'Esa fecha está a más de un año vista.' });
        datos.fecha = fecha; datos.hora = hora;
      }
      if (accion === 'presupuesto') {
        const importe = Math.round(Number(String(b.importe == null ? '' : b.importe).replace(',', '.')) * 100) / 100;
        if (!(importe > 0) || importe > 500000) return res.status(400).json({ error: 'El importe del presupuesto no es válido.' });
        datos.importe = importe;
      }
      recepciones[sede] = recepciones[sede].filter(function (t) { return Date.now() - t < 600000; });
      if (recepciones[sede].length >= LIMITE_RECEPCION) return res.status(429).json({ error: 'Demasiadas acciones seguidas en esta sede. Espera unos minutos.' });
      recepciones[sede].push(Date.now());
      try {
        const r = await G.recepcion(sede, contacto, accion, datos);
        vaciarCaches();
        console.log('[intel-dentalmarin] recepción', accion, sede, contacto,
          JSON.stringify(Object.assign({}, r.campos, r.etiquetasPuestas.length ? { etiquetas: r.etiquetasPuestas } : {}, r.etiquetasQuitadas.length ? { quita: r.etiquetasQuitadas } : {})),
          r.trato ? (r.movido ? 'trato ' + r.trato + ' → ' + r.etapa : 'trato ' + r.trato + ' sigue en ' + r.etapa) : (r.sinTrato ? 'sin trato en el embudo' : ''), 'por', yo || 'admin');
        return res.status(200).json(Object.assign({ ok: true, sede: sede }, r));
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de esta sede.' });
        if (e.message === 'SIN_TRATO') return res.status(404).json({ error: 'Este paciente no tiene trato en el embudo de ' + G.SEDES[sede].nombre + '.' });
        if (e.message === 'ETAPA') return res.status(502).json({ error: 'Falta esa etapa en el embudo de ' + G.SEDES[sede].nombre + '.' });
        if (/^CAMPO:/.test(e.message)) return res.status(502).json({ error: 'Falta el campo personalizado «' + e.message.slice(6) + '» en la subcuenta de ' + G.SEDES[sede].nombre + '.' });
        if (/→ 40[13]$/.test(e.message)) { console.error('[intel-dentalmarin] recepción', accion, sede, e.message); return res.status(502).json({ error: 'La clave de GHL de ' + G.SEDES[sede].nombre + ' no tiene permiso para ' + sinPermisoDe(e.message) + '.' }); }
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'enviar-claves') {
      // Solo administración: manda a cada persona del equipo SU contraseña, a su email de usuario, en un correo aparte
      if (!admin) return res.status(403).json({ error: 'Solo desde la cuenta de administración.' });
      if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Falta el servicio de correo (RESEND_API_KEY).' });
      const solo = String(cuerpo(req).solo || '');
      const us = (await G.usuariosConEmail()).filter(function (u) { return u._email && (!solo || u.id === solo); });
      const enlace = 'https://qualivo.io/intelligence/?cuenta=dentalmarin';
      const resultado = [];
      for (const u of us) {
        const clave = clavePersonal(u.id);
        const nombre = u.nombre.split(' ')[0];
        const html = '<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5;color:#1d2733;max-width:520px">' +
          '<p>Hola, ' + nombre + ':</p>' +
          '<p>Ya tienes tu acceso personal al panel de Marín Clínica Dental, donde veis los pacientes de Patraix y de Torrent, sus conversaciones de WhatsApp y la etapa de cada uno.</p>' +
          '<p style="margin:18px 0"><a href="' + enlace + '" style="background:#0b2a4a;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;display:inline-block;font-weight:600">Entrar al panel</a></p>' +
          '<p>Tu contraseña personal:</p><p style="font-size:20px;font-weight:700;letter-spacing:.5px;background:#eef5fc;border-radius:10px;padding:12px 16px;display:inline-block;font-family:Menlo,Consolas,monospace">' + clave + '</p>' +
          '<p>Es solo tuya: con ella queda registrado qué mensajes envías. No la compartas.</p>' +
          '<p style="color:#5b6573;font-size:13px">Desde el panel puedes responder por WhatsApp (sale por el número de la sede de cada paciente) y mover a cada paciente de etapa. Arriba puedes ver las dos sedes o solo una.</p>' +
          '<p>Un abrazo,<br>Maikel · Qualivo</p></div>';
        let ok = false;
        try {
          const r = await fetch('https://api.resend.com/emails', {
            method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: process.env.RADIOGRAFIA_FROM || 'Qualivo <onboarding@resend.dev>', to: [u._email], subject: 'Tu acceso al panel de Marín Clínica Dental', html: html })
          });
          ok = r.ok;
          if (!r.ok) console.error('[intel-dentalmarin] clave por correo', u.nombre, r.status, (await r.text()).slice(0, 200));
        } catch (e) { console.error('[intel-dentalmarin] clave por correo', u.nombre, e.message); }
        const em = u._email.split('@');
        resultado.push({ nombre: u.nombre, email: em[0].slice(0, 2) + '…@' + (em[1] || ''), ok: ok });
      }
      console.log('[intel-dentalmarin] claves enviadas', JSON.stringify(resultado.map(function (r) { return r.nombre + ':' + r.ok; })));
      return res.status(200).json({ ok: true, resultado: resultado });
    }
    if (accion === 'destinatarios-claves') {
      if (!admin) return res.status(403).json({ error: 'Solo desde la cuenta de administración.' });
      const us = await G.usuariosConEmail();
      return res.status(200).json({ destinatarios: us.map(function (u) { const em = u._email.split('@'); return { id: u.id, nombre: u.nombre, email: u._email ? em[0].slice(0, 2) + '…@' + (em[1] || '') : '' }; }) });
    }
    if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
    const fresco = req.query && req.query.fresco === '1';
    if (accion === 'agenda') {
      const desde = String((req.query && req.query.desde) || ''), dias = String((req.query && req.query.dias) || '14');
      const k = desde + '|' + dias, c = cacheAgenda[k];
      if (!c || fresco || Date.now() - c.t > CACHE_MS) {
        Object.keys(cacheAgenda).forEach(function (x) { if (Date.now() - cacheAgenda[x].t > CACHE_MS) delete cacheAgenda[x]; });
        cacheAgenda[k] = { t: Date.now(), d: await AG.leerAgenda(G, await tablero(fresco), desde, dias) };
      }
      return res.status(200).json(cacheAgenda[k].d);
    }
    if (accion === 'campanas') return res.status(200).json(await MT.campanas(req.query && req.query.dias, function () { return tablero(fresco); }, fresco));
    if (accion === 'conversaciones') return res.status(200).json(await conversaciones(fresco));
    if (accion === 'conversacion') {
      const id = String((req.query && req.query.id) || ''), sede = sedeDe(req.query && req.query.sede);
      if (!ID_OK.test(id) || !sede) return res.status(400).json({ error: 'Conversación no válida.' });
      const k = sede + ':' + id, c = cacheMsg[k];
      if (!c || fresco || Date.now() - c.t > CACHE_CONV_MS) {
        Object.keys(cacheMsg).forEach(function (x) { if (Date.now() - cacheMsg[x].t > 10 * CACHE_CONV_MS) delete cacheMsg[x]; });
        cacheMsg[k] = { t: Date.now(), d: { generado: Date.now(), sede: sede, mensajes: await G.leerMensajes(sede, id) } };
      }
      return res.status(200).json(cacheMsg[k].d);
    }
    return res.status(200).json(await tablero(fresco));
  } catch (e) {
    console.error('[intel-dentalmarin]', e.message);
    if (/→ 401/.test(e.message) && /conversations/.test(e.message)) return res.status(502).json({ error: 'La integración de GHL no tiene permiso para leer conversaciones (conversations.readonly y conversations/message.readonly).' });
    return res.status(502).json({ error: 'No se han podido leer los datos de GHL. Prueba otra vez en un momento.' });
  }
};
module.exports._interno = { clavePersonal: clavePersonal, usuarioDe: usuarioDe, cookieU: cookieU, envios: envios, recepciones: recepciones, vaciar: function () { vaciarCaches(); envios.patraix.length = 0; envios.torrent.length = 0; recepciones.patraix.length = 0; recepciones.torrent.length = 0; sugerencias.length = 0; } };
