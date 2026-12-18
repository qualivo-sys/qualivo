// Intelligence privado de CANCOMAR: su embudo «CANCOMAR · Formación marítima» leído en directo de su subcuenta de GHL.
// Página: qualivo.io/intelligence/?cuenta=cancomar
//
//   POST /api/intelligence-cancomar/?accion=entrar   { clave }  → cookie de sesión
//   POST /api/intelligence-cancomar/?accion=salir               → borra la cookie
//   GET  /api/intelligence-cancomar/?accion=tablero[&fresco=1]  → interesados y su etapa (401 sin sesión)
//   GET  /api/intelligence-cancomar/?accion=conversaciones[&fresco=1]       → lista de conversaciones
//   GET  /api/intelligence-cancomar/?accion=conversacion&id=…[&fresco=1]    → mensajes de una conversación
//   POST /api/intelligence-cancomar/?accion=mover  { id, etapa }  → cambia de etapa un trato de su embudo (no envía nada)
//   POST /api/intelligence-cancomar/?accion=enviar { contacto, texto } → envía por el WhatsApp del centro lo que escribe el equipo
//   POST /api/intelligence-cancomar/?accion=sugerir { contacto } → Noa propone una respuesta (no envía nada)
//   POST /api/intelligence-cancomar/?accion=noa { contacto, auto } → Noa responde sola con esa persona (auto=true: etiqueta noa-auto y contesta ya si hay algo pendiente)
//   POST /api/intelligence-cancomar/?accion=agente { contacto, activo } → pausa/activa el asistente con ese contacto (etiqueta atencion-humana)
//
// Variables: INTELLIGENCE_CLAVE_CANCOMAR (contraseña de la página) · CANCOMAR_GHL_API_KEY + CANCOMAR_GHL_LOCATION_ID
// Reglas: lectura, salvo «mover» (solo cambia la etapa de un trato del embudo de CANCOMAR) y «enviar»
// (un mensaje escrito y confirmado por una persona del equipo; como mucho 40 cada 10 minutos). Nunca teléfonos ni emails al navegador; el nombre, como «Nombre I.».

const S = require('./_intel-sesion.js').crear({ cookie: 'qi_cancomar', env: 'INTELLIGENCE_CLAVE_CANCOMAR', sal: 'cancomar-intelligence|' });
const crypto = require('crypto');

// Usuarios: cada persona del equipo (usuarios de su subcuenta de GHL) entra con SU contraseña, que se deriva de
// la contraseña general (INTELLIGENCE_CLAVE_CANCOMAR) y de su id: no se guarda en ningún sitio y, si se cambia la
// general, cambian todas. La contraseña general es la de administración (Maikel): ve todo y las personales.
const COOKIE_U = 'qi_cancomar_u', DURACION_U = 12 * 3600;
function semilla() { const c = process.env.INTELLIGENCE_CLAVE_CANCOMAR || ''; return c ? crypto.createHash('sha256').update('cancomar-usuarios|' + c).digest() : null; }
function clavePersonal(id) {
  const h = crypto.createHmac('sha256', semilla()).update('clave|' + id).digest('hex');
  const P = ['ancla', 'faro', 'puerto', 'quilla', 'proa', 'popa', 'boya', 'nudo', 'vela', 'timon', 'marea', 'rumbo', 'muelle', 'brujula', 'ola', 'costa'];
  return P[parseInt(h.slice(0, 2), 16) % 16] + '-' + P[parseInt(h.slice(2, 4), 16) % 16] + '-' + (100 + parseInt(h.slice(4, 8), 16) % 900);
}
function firmaU(exp, id) { return crypto.createHmac('sha256', semilla()).update('sesion|' + exp + '|' + id).digest('hex'); }
function cookieU(id) { const exp = Math.floor(Date.now() / 1000) + DURACION_U; return COOKIE_U + '=' + encodeURIComponent(exp + '.' + id + '.' + firmaU(exp, id)) + '; Path=/api; Max-Age=' + DURACION_U + '; HttpOnly; Secure; SameSite=Strict'; }
function usuarioDe(req) {
  if (!semilla()) return null;
  const raw = String((req.headers && req.headers.cookie) || '');
  const m = raw.split(/;\s*/).filter(function (x) { return x.indexOf(COOKIE_U + '=') === 0; })[0];
  if (!m) return null;
  const v = decodeURIComponent(m.slice(COOKIE_U.length + 1)).split('.');
  if (v.length !== 3 || !(Number(v[0]) > Math.floor(Date.now() / 1000))) return null;
  const a = Buffer.from(v[2]), b = Buffer.from(firmaU(v[0], v[1]));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? v[1] : null;
}
function igualClave(a, b) { const h = function (x) { return crypto.createHash('sha256').update(String(x)).digest(); }; return crypto.timingSafeEqual(h(a), h(b)); }
const G = require('./_cancomar-ghl.js');
const NOA = require('./_cancomar-noa.js');
const AUTO = require('./_cancomar-noa-auto.js');

const CACHE_MS = 60000;
const CACHE_CONV_MS = 30000;
let cache = null, cacheConv = null;
const cacheMsg = {};
let envios = [];

async function tablero(fresco) {
  if (!cache || fresco || Date.now() - cache.t > CACHE_MS) cache = { t: Date.now(), d: await G.leerTableroCompleto() };
  return cache.d;
}
async function conversaciones(fresco) {
  if (!cacheConv || fresco || Date.now() - cacheConv.t > CACHE_CONV_MS) {
    const lista = (await G.leerConversaciones()).filter(function (c) { return !c.prueba; });
    // La etapa del trato, si el contacto tiene uno en el embudo
    let etapa = {};
    try { (await tablero(false)).contactos.forEach(function (c) { if (c.contacto) etapa[c.contacto] = c.etapaNombre; }); } catch (e) { etapa = {}; }
    lista.forEach(function (c) { c.etapa = (c.contacto && etapa[c.contacto]) || ''; });
    cacheConv = { t: Date.now(), d: { generado: Date.now(), conversaciones: lista } };
  }
  return cacheConv.d;
}

function cuerpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const accion = String((req.query && req.query.accion) || '');
  if (!S.configurada()) return res.status(503).json({ error: 'Falta INTELLIGENCE_CLAVE_CANCOMAR en Vercel.' });
  if (req.method === 'POST' && accion === 'entrar') {
    const ip = S.ipDe(req);
    if (S.bloqueada(ip)) return res.status(429).json({ error: 'Demasiados intentos. Prueba dentro de 15 minutos.' });
    const intento = String(cuerpo(req).clave || '').trim().slice(0, 200);
    if (S.claveCorrecta(intento)) { res.setHeader('Set-Cookie', [S.cookieSesion(), COOKIE_U + '=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict']); return res.status(200).json({ ok: true, admin: true }); }
    let quien = null;
    try { quien = (await G.usuarios()).filter(function (u) { return igualClave(intento.toLowerCase(), clavePersonal(u.id)); })[0] || null; } catch (e) { quien = null; }
    if (!quien) { S.fallo(ip); return res.status(401).json({ error: 'Contraseña incorrecta.' }); }
    res.setHeader('Set-Cookie', [cookieU(quien.id), S.cookieBorrar()]);
    console.log('[intel-cancomar] entra', quien.nombre);
    return res.status(200).json({ ok: true, usuario: quien });
  }
  if (req.method === 'POST' && accion === 'salir') { res.setHeader('Set-Cookie', [S.cookieBorrar(), COOKIE_U + '=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict']); return res.status(200).json({ ok: true }); }
  const admin = S.valida(req), yo = admin ? null : usuarioDe(req);
  if (!admin && !yo) return res.status(401).json({ error: 'Sin sesión.' });
  if (!G.configurada()) return res.status(503).json({ error: 'Falta conectar la subcuenta de GHL (CANCOMAR_GHL_API_KEY y CANCOMAR_GHL_LOCATION_ID).' });
  try {
    if (req.method === 'POST' && accion === 'mover') {
      const b = cuerpo(req);
      const id = String(b.id || ''), etapa = String(b.etapa || '').slice(0, 80);
      if (!/^[A-Za-z0-9]{8,40}$/.test(id) || !etapa) return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const r = await G.moverTrato(id, etapa);
        cache = null; cacheConv = null;
        console.log('[intel-cancomar] mover', id, '→', r.etapa);
        return res.status(200).json({ ok: true, etapa: r.etapa });
      } catch (e) {
        if (e.message === 'ETAPA') return res.status(400).json({ error: 'Esa etapa no existe en vuestro embudo.' });
        if (e.message === 'TRATO') return res.status(404).json({ error: 'Ese trato no es de vuestro embudo.' });
        if (/→ 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM no tiene permiso para mover tratos.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'sugerir') {
      const contacto = String(cuerpo(req).contacto || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto)) return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const h = await G.mensajesDeContacto(contacto);
        const sg = await NOA.sugerir(h.mensajes, h.nombre, String(cuerpo(req).etapa || '').slice(0, 60));
        console.log('[intel-cancomar] sugerencia para', contacto, '(' + sg.texto.length + ' caracteres, etapa ' + (sg.etapa || '—') + ')');
        return res.status(200).json({ ok: true, texto: sg.texto, etapa: sg.etapa, motivo: sg.motivo });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' });
        if (e.message === 'SIN_MENSAJES') return res.status(400).json({ error: 'Aún no hay mensajes con esta persona.' });
        if (e.message === 'SIN_CLAVE') return res.status(503).json({ error: 'Falta conectar el asistente (clave de IA).' });
        console.error('[intel-cancomar] sugerir', e.message);
        return res.status(502).json({ error: 'Noa no ha podido preparar la respuesta. Prueba otra vez.' });
      }
    }
    if (accion === 'yo') {
      const us = await G.usuarios();
      const lista = us.map(function (u) { return admin ? { id: u.id, nombre: u.nombre, clave: clavePersonal(u.id) } : { id: u.id, nombre: u.nombre }; });
      return res.status(200).json({ admin: admin, usuario: yo ? (us.filter(function (u) { return u.id === yo; })[0] || { id: yo, nombre: 'Equipo' }) : null, usuarios: lista });
    }
    if (req.method === 'POST' && accion === 'enviar-claves') {
      // Solo administración: manda a cada persona del equipo SU contraseña, a su email de usuario, en un correo aparte
      if (!admin) return res.status(403).json({ error: 'Solo desde la cuenta de administración.' });
      if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Falta el servicio de correo (RESEND_API_KEY).' });
      const quienes = String(cuerpo(req).solo || '');
      const us = (await G.usuariosConEmail()).filter(function (u) { return u._email && (!quienes || u.id === quienes); });
      const enlace = 'https://qualivo.io/intelligence/?cuenta=cancomar';
      const resultado = [];
      for (const u of us) {
        const clave = clavePersonal(u.id);
        const nombre = u.nombre.split(' ')[0];
        const html = '<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5;color:#1d2733;max-width:520px">' +
          '<p>Hola, ' + nombre + ':</p>' +
          '<p>Ya tienes tu acceso personal al panel de CANCOMAR, donde veis todas las conversaciones del WhatsApp del centro y de la web, con la ficha y la etapa de cada persona.</p>' +
          '<p style="margin:18px 0"><a href="' + enlace + '" style="background:#0b2a4a;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;display:inline-block;font-weight:600">Entrar al panel</a></p>' +
          '<p>Tu contraseña personal:</p><p style="font-size:20px;font-weight:700;letter-spacing:.5px;background:#eef5fc;border-radius:10px;padding:12px 16px;display:inline-block;font-family:Menlo,Consolas,monospace">' + clave + '</p>' +
          '<p>Es solo tuya: con ella queda registrado qué personas llevas y qué mensajes envías. No la compartas.</p>' +
          '<p style="color:#5b6573;font-size:13px">Desde el panel puedes responder por WhatsApp, pedirle a Noa que te sugiera la respuesta, mover a cada persona de etapa y asignártela con «Para mí». Arriba puedes ver solo «Los míos».</p>' +
          '<p>Un abrazo,<br>Maikel · Qualivo</p></div>';
        let ok = false;
        try {
          const r = await fetch('https://api.resend.com/emails', {
            method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: process.env.RADIOGRAFIA_FROM || 'Qualivo <onboarding@resend.dev>', to: [u._email], subject: 'Tu acceso al panel de CANCOMAR', html: html })
          });
          ok = r.ok;
          if (!r.ok) console.error('[intel-cancomar] clave por correo', u.nombre, r.status, (await r.text()).slice(0, 200));
        } catch (e) { console.error('[intel-cancomar] clave por correo', u.nombre, e.message); }
        const em = u._email.split('@');
        resultado.push({ nombre: u.nombre, email: em[0].slice(0, 2) + '…@' + (em[1] || ''), ok: ok });
      }
      console.log('[intel-cancomar] claves enviadas', JSON.stringify(resultado.map(function (r) { return r.nombre + ':' + r.ok; })));
      return res.status(200).json({ ok: true, resultado: resultado });
    }
    if (accion === 'destinatarios-claves') {
      if (!admin) return res.status(403).json({ error: 'Solo desde la cuenta de administración.' });
      const us = await G.usuariosConEmail();
      return res.status(200).json({ destinatarios: us.map(function (u) { const em = u._email.split('@'); return { id: u.id, nombre: u.nombre, email: u._email ? em[0].slice(0, 2) + '…@' + (em[1] || '') : '' }; }) });
    }
    if (accion === 'convocatorias') return res.status(200).json(await G.datos2027());
    if (accion === 'academico' && req.method === 'GET') return res.status(200).json((await G.leerAcademico()).datos);
    if (accion === 'academico' && req.method === 'POST') {
      try {
        const j = await G.academico(cuerpo(req));
        console.log('[intel-cancomar] académico', String(cuerpo(req).tipo || ''), 'por', yo || 'admin');
        return res.status(200).json(j);
      } catch (e) {
        if (e.message === 'DATOS') return res.status(400).json({ error: 'Datos no válidos.' });
        if (e.message === 'GRANDE') return res.status(400).json({ error: 'Hay demasiados datos guardados: avisa a Qualivo.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'ficha') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto) || !b.cambios || typeof b.cambios !== 'object') return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const r = await G.fichaAcademica(contacto, b.cambios);
        cache = null;
        console.log('[intel-cancomar] ficha académica', contacto, Object.keys(b.cambios).join(','), 'por', yo || 'admin');
        return res.status(200).json(r);
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' });
        if (e.message === 'SIN_CAMBIOS') return res.status(400).json({ error: 'No hay ningún cambio que guardar.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'propietario') {
      const b = cuerpo(req);
      const id = String(b.id || ''), usuario = String(b.usuario || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(id) || (usuario && !/^[A-Za-z0-9]{8,40}$/.test(usuario))) return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        await G.propietario(id, usuario);
        cache = null;
        console.log('[intel-cancomar] propietario', id, '→', usuario || 'sin asignar', 'por', yo || 'admin');
        return res.status(200).json({ ok: true });
      } catch (e) {
        if (e.message === 'TRATO') return res.status(404).json({ error: 'Ese trato no es de vuestro embudo.' });
        if (e.message === 'USUARIO') return res.status(400).json({ error: 'Ese usuario no existe.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'apodo') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto) || typeof b.apodo !== 'string') return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const t = await G.ponerApodo(contacto, b.apodo);
        cache = null; cacheConv = null;
        console.log('[intel-cancomar] apodo', contacto, t ? 'puesto' : 'quitado', 'por', yo || 'admin');
        return res.status(200).json({ ok: true, apodo: t });
      } catch (e) { if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' }); throw e; }
    }
    // Rellena el curso de interés de quien aún no lo tiene, leyendo su conversación (de 6 en 6; lo llama el panel)
    if (req.method === 'POST' && accion === 'detectar-cursos') {
      const b = cuerpo(req);
      const ids = Array.isArray(b.contactos) ? b.contactos.filter(function (x) { return /^[A-Za-z0-9]{8,40}$/.test(String(x)); }).slice(0, 6) : [];
      if (!ids.length) return res.status(400).json({ error: 'Datos no válidos.' });
      const cursos = ((await G.datos2027()).cursos || []).map(function (c) { return c.curso; }).filter(Boolean);
      if (!cursos.length) return res.status(503).json({ error: 'Faltan los cursos 2027.' });
      const out = await Promise.all(ids.map(async function (id) {
        try {
          const h = await G.mensajesDeContacto(id);
          const curso = await NOA.detectarCurso(h.mensajes, cursos);
          if (curso) await G.fichaAcademica(id, { curso: curso });
          return { contacto: id, curso: curso };
        } catch (e) { return { contacto: id, curso: '', error: e.message === 'CONTACTO' ? 'contacto' : 'error' }; }
      }));
      cache = null;
      console.log('[intel-cancomar] detectar cursos', out.filter(function (x) { return x.curso; }).length + '/' + ids.length, 'por', yo || 'admin');
      return res.status(200).json({ resultados: out });
    }
    if (accion === 'contactos') {
      const lista = await G.leerContactos();
      // La etapa del embudo, si tiene trato
      let etapa = {};
      try { (await tablero(false)).contactos.forEach(function (c) { if (c.contacto) etapa[c.contacto] = { e: c.etapaNombre, id: c.id }; }); } catch (e) { etapa = {}; }
      lista.forEach(function (c) { const x = etapa[c.id]; c.etapa = x ? x.e : ''; c.trato = x ? x.id : ''; });
      console.log('[intel-cancomar] contactos', lista.length, 'por', yo || 'admin');
      return res.status(200).json({ generado: Date.now(), contactos: lista });
    }
    if (accion === 'noa-general' && req.method === 'GET') return res.status(200).json(await G.noaGeneral());
    if (req.method === 'POST' && accion === 'noa-general') {
      const b = cuerpo(req);
      if (typeof b.on !== 'boolean') return res.status(400).json({ error: 'Datos no válidos.' });
      let por = 'Administración';
      try { if (yo) { const u = (await G.usuarios()).filter(function (x) { return x.id === yo; })[0]; if (u) por = u.nombre; } } catch (e) { /* sin nombre */ }
      const r = await G.ponerNoaGeneral(b.on, por);
      cache = null;
      console.log('[intel-cancomar] Noa para todos', b.on ? 'ON' : 'OFF', 'por', por);
      return res.status(200).json(r);
    }
    if (req.method === 'POST' && accion === 'noa') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto) || typeof b.auto !== 'boolean') return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        const tags = await G.etiquetas(contacto, [], []);
        if (tags.indexOf('no-bot') >= 0) return res.status(400).json({ error: 'Este número está excluido: Noa nunca le escribe.' });
        if (!b.auto) { await G.etiquetas(contacto, [], ['noa-auto']); cache = null; console.log('[intel-cancomar] noa-auto OFF', contacto); return res.status(200).json({ ok: true, auto: false }); }
        await G.etiquetas(contacto, ['noa-auto'], ['atencion-humana']);
        cache = null; cacheConv = null; Object.keys(cacheMsg).forEach(function (k) { delete cacheMsg[k]; });
        console.log('[intel-cancomar] noa-auto ON', contacto);
        let r = { hecho: false, por: '' };
        try { r = await AUTO.responder(contacto, 'activar'); } catch (e) { console.error('[intel-cancomar] noa responder', e.message); r = { hecho: false, por: 'error' }; }
        return res.status(200).json({ ok: true, auto: true, respondida: !!r.hecho, por: r.por || '', etapa: r.etapa || '', derivada: !!r.derivada });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'agente') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto) || typeof b.activo !== 'boolean') return res.status(400).json({ error: 'Datos no válidos.' });
      try {
        await G.agente(contacto, b.activo);
        cache = null;
        console.log('[intel-cancomar] agente', b.activo ? 'activado' : 'pausado', contacto);
        return res.status(200).json({ ok: true, activo: b.activo });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' });
        if (e.message === 'NOBOT') return res.status(400).json({ error: 'Este número está excluido: el asistente nunca le escribe.' });
        if (/→ 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM no tiene permiso para cambiar etiquetas.' });
        throw e;
      }
    }
    if (req.method === 'POST' && accion === 'enviar') {
      const b = cuerpo(req);
      const contacto = String(b.contacto || ''), texto = String(b.texto || '').trim();
      if (!/^[A-Za-z0-9]{8,40}$/.test(contacto) || !texto) return res.status(400).json({ error: 'Falta el mensaje.' });
      if (texto.length > 1500) return res.status(400).json({ error: 'El mensaje es demasiado largo (máximo 1.500 caracteres).' });
      envios = envios.filter(function (t) { return Date.now() - t < 600000; });
      if (envios.length >= 40) return res.status(429).json({ error: 'Demasiados envíos seguidos. Espera unos minutos.' });
      try {
        await G.enviarWhatsApp(contacto, texto, yo || undefined);
        envios.push(Date.now());
        cache = null; cacheConv = null; Object.keys(cacheMsg).forEach(function (k) { delete cacheMsg[k]; });
        console.log('[intel-cancomar] enviado a', contacto, '(' + texto.length + ' caracteres)');
        return res.status(200).json({ ok: true });
      } catch (e) {
        if (e.message === 'CONTACTO') return res.status(404).json({ error: 'Ese contacto no es de vuestro CRM.' });
        if (e.message === 'SIN_TELEFONO') return res.status(400).json({ error: 'Este contacto no tiene teléfono en el CRM.' });
        if (/conversations\/messages → 40[13]/.test(e.message)) return res.status(502).json({ error: 'La conexión con el CRM aún no tiene permiso para enviar mensajes. Lo estamos activando.' });
        throw e;
      }
    }
    if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
    const fresco = req.query && req.query.fresco === '1';
    if (accion === 'conversaciones') return res.status(200).json(await conversaciones(fresco));
    if (accion === 'conversacion') {
      const id = String((req.query && req.query.id) || '');
      if (!/^[A-Za-z0-9]{8,40}$/.test(id)) return res.status(400).json({ error: 'Conversación no válida.' });
      const c = cacheMsg[id];
      if (!c || fresco || Date.now() - c.t > CACHE_CONV_MS) {
        Object.keys(cacheMsg).forEach(function (k) { if (Date.now() - cacheMsg[k].t > 10 * CACHE_CONV_MS) delete cacheMsg[k]; });
        cacheMsg[id] = { t: Date.now(), d: { generado: Date.now(), mensajes: await G.leerMensajes(id) } };
      }
      return res.status(200).json(cacheMsg[id].d);
    }
    return res.status(200).json(await tablero(fresco));
  } catch (e) {
    console.error('[intel-cancomar]', e.message);
    if (/→ 401/.test(e.message) && /conversations/.test(e.message)) return res.status(502).json({ error: 'La integración de GHL no tiene permiso para leer conversaciones (conversations.readonly y conversations/message.readonly).' });
    return res.status(502).json({ error: 'No se han podido leer los datos de GHL. Prueba otra vez en un momento.' });
  }
};
