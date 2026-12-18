// CANCOMAR (centro de formación marítima, Avilés): lectura de su subcuenta de GoHighLevel para
// api/intelligence-cancomar.js. Todo es GET salvo dos escrituras: moverTrato (cambiar de etapa un trato
// de su embudo, sin enviar nada a nadie) y enviarWhatsApp (un mensaje que escribe el equipo desde el panel,
// a un contacto de su subcuenta, por el WhatsApp del centro) y agente (pausar o activar el asistente con un
// contacto: pone o quita la etiqueta «atencion-humana», la que miran todos los workflows antes de escribir).
//
// Variables: CANCOMAR_GHL_API_KEY (token privado de la subcuenta) · CANCOMAR_GHL_LOCATION_ID
//            CANCOMAR_GHL_PIPELINE_ID (opcional; por defecto, el embudo «CANCOMAR · Formación marítima»)
// Nunca devuelve teléfonos ni emails: el nombre sale como «Nombre I.».

const GHL = 'https://services.leadconnectorhq.com';
const VERSION = '2021-07-28';
const PIPELINE_POR_DEFECTO = 'ZnE9VAi5B95eI8RH0DzV';
const CAMPOS = ['curso', 'curso_familia', 'convocatoria', 'situacion', 'certificado_caduca', 'origen', 'estado_titulo', 'importe', 'importe_pagado',
  // Gestión de alumnos (fase 1, 16-dic)
  'certificado', 'fecha_matricula', 'ficha_firmada', 'forma_pago', 'pago_confirmado', 'pendiente_matricula', 'plaza_verificada', 'requisitos_verificados', 'datos_revisados', 'comentarios'];
// Campos de la ficha académica que el equipo puede cambiar desde el panel (nada más)
const EDITABLES = ['curso', 'convocatoria', 'importe', 'importe_pagado', 'forma_pago', 'pago_confirmado', 'ficha_firmada', 'plaza_verificada', 'requisitos_verificados', 'datos_revisados', 'pendiente_matricula', 'fecha_matricula', 'estado_titulo', 'certificado', 'certificado_caduca', 'comentarios'];

let cacheCampos = null, cachePipeline = null, cacheUsuarios = null;

function configurada() { return !!(process.env.CANCOMAR_GHL_API_KEY && process.env.CANCOMAR_GHL_LOCATION_ID); }
const loc = function () { return encodeURIComponent(process.env.CANCOMAR_GHL_LOCATION_ID); };

async function get(ruta, version) {
  for (let intento = 0; ; intento++) {
    const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 12000);
    let r;
    try {
      r = await fetch(GHL + ruta, { method: 'GET', signal: ctl.signal, headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: version || VERSION, Accept: 'application/json' } });
    } finally { clearTimeout(t); }
    if (r.status === 429 && intento < 3) { await new Promise(function (ok) { setTimeout(ok, 1200 * (intento + 1)); }); continue; }
    const txt = await r.text();
    if (!r.ok) throw new Error('GHL GET ' + ruta.split('?')[0] + ' → ' + r.status);
    return txt ? JSON.parse(txt) : {};
  }
}

async function campos() {
  if (cacheCampos) return cacheCampos;
  const d = await get('/locations/' + loc() + '/customFields?model=contact');
  const porId = {};
  (d.customFields || []).forEach(function (f) { porId[f.id] = String(f.fieldKey || '').replace(/^contact\./, ''); });
  cacheCampos = porId;
  return porId;
}
async function post(ruta, cuerpo, version) {
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 15000);
  let r;
  try {
    r = await fetch(GHL + ruta, { method: 'POST', signal: ctl.signal, headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: version || VERSION, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } finally { clearTimeout(t); }
  const txt = await r.text();
  if (!r.ok) throw new Error('GHL POST ' + ruta.split('?')[0] + ' → ' + r.status);
  return txt ? JSON.parse(txt) : {};
}

// Envía por el WhatsApp del centro (proveedor de la subcuenta, Wazzap) un mensaje escrito por el equipo.
// Comprueba antes que el contacto es de esta subcuenta. Nunca se llama sin que una persona lo pida.
async function enviarWhatsApp(contactId, texto, userId) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  if (!c.phone) throw new Error('SIN_TELEFONO');
  const r = await post('/conversations/messages', Object.assign({ type: 'SMS', contactId: contactId, message: texto }, userId ? { userId: userId } : {}), '2021-04-15');
  return { ok: true, mensaje: r.messageId || r.id || null };
}

async function delConCuerpo(ruta, cuerpo) {
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 12000);
  let r;
  try {
    r = await fetch(GHL + ruta, { method: 'DELETE', signal: ctl.signal, headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: VERSION, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } finally { clearTimeout(t); }
  if (!r.ok) throw new Error('GHL DELETE ' + ruta.split('?')[0] + ' → ' + r.status);
  return {};
}

// Usuarios de la subcuenta (el equipo de CANCOMAR): id y nombre. Sin emails ni teléfonos.
async function usuarios() {
  if (cacheUsuarios && Date.now() - cacheUsuarios.t < 600000) return cacheUsuarios.lista;
  const d = await get('/users/?locationId=' + loc());
  const lista = (d.users || []).filter(function (u) { return !u.deleted; }).map(function (u) {
    return { id: u.id, nombre: String((u.firstName || '') + ' ' + (u.lastName || '')).replace(/\s*CANCOMAR\s*/i, ' ').trim() || 'Usuario', _email: String(u.email || '') };
  }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
  const nombres = {}; lista.forEach(function (u) { nombres[u.id] = u.nombre; });
  cacheUsuarios = { t: Date.now(), lista: lista, nombres: nombres };
  return lista.map(function (u) { return { id: u.id, nombre: u.nombre }; });
}
// Solo para el servidor (envío de la contraseña personal): con el email de cada usuario
async function usuariosConEmail() { await usuarios(); return cacheUsuarios.lista.slice(); }

// Cambia el propietario de un trato de su embudo (usuario '' = sin asignar) y lo pone también en el contacto
async function propietario(id, usuario) {
  const p = await pipeline();
  const o = ((await get('/opportunities/' + encodeURIComponent(id))) || {}).opportunity || {};
  if (o.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID || o.pipelineId !== p.id) throw new Error('TRATO');
  if (usuario && !(await usuarios()).some(function (u) { return u.id === usuario; })) throw new Error('USUARIO');
  await put('/opportunities/' + encodeURIComponent(id), { assignedTo: usuario || null });
  const cid = o.contactId || (o.contact && o.contact.id);
  if (cid) { try { await put('/contacts/' + encodeURIComponent(cid), { assignedTo: usuario || null }); } catch (e) { /* el trato ya está */ } }
  return { id: id, usuario: usuario || null };
}

// Ficha académica: cambia SOLO los campos de EDITABLES de un contacto de esta subcuenta
async function fichaAcademica(contactId, cambios) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  const porId = await campos();
  const idDe = {}; Object.keys(porId).forEach(function (id) { idDe[porId[id]] = id; });
  const lista = [];
  Object.keys(cambios || {}).forEach(function (k) {
    if (EDITABLES.indexOf(k) < 0 || !idDe[k]) return;
    let v = cambios[k];
    if (v == null) v = '';
    v = String(v).slice(0, 2000);
    lista.push({ id: idDe[k], field_value: v });
  });
  if (!lista.length) throw new Error('SIN_CAMBIOS');
  await put('/contacts/' + encodeURIComponent(contactId), { customFields: lista });
  return { ok: true, campos: lista.length };
}

// Datos 2027 de CANCOMAR (convocatoria activa, precio total, matrícula y requisitos por curso)
let cacheDatos2027 = null;
async function datos2027() {
  if (cacheDatos2027 && Date.now() - cacheDatos2027.t < 600000) return cacheDatos2027.d;
  const d = await get('/locations/' + loc() + '/customValues');
  const v = (d.customValues || []).filter(function (x) { return x.name === 'noa_datos_2027'; })[0];
  let j = { cursos: [] };
  try { j = JSON.parse((v && v.value) || '{}'); } catch (e) { j = { cursos: [] }; }
  cacheDatos2027 = { t: Date.now(), d: j };
  return j;
}

// ---- Gestión académica (fase 2): profesores, aulas y grupos (sesiones y asistencia) ----
// Se guarda en un valor personalizado privado de su subcuenta, «academico_cancomar» (JSON). Nada en el repo.
// Estructura: { profesores:[{id,nombre,email}], aulas:[{id,nombre}], grupos:{ <clave curso>: { profesor, aula, codigo, sesiones:[{id,fecha,inicio,fin,tipo,profesor}], asistencia:{ <sesion>:{ <contacto>:1 } } } } }
const ACADEMICO = 'academico_cancomar';
let idAcademico = null;
async function leerAcademico() {
  let v = null;
  if (idAcademico) { try { v = ((await get('/locations/' + loc() + '/customValues/' + encodeURIComponent(idAcademico))) || {}).customValue || null; } catch (e) { v = null; } }
  if (!v) {
    const d = await get('/locations/' + loc() + '/customValues');
    v = (d.customValues || []).filter(function (x) { return x.name === ACADEMICO; })[0] || null;
  }
  if (v && v.id) idAcademico = v.id;
  let j = {};
  try { j = JSON.parse((v && v.value) || '{}'); } catch (e) { j = {}; }
  j.profesores = j.profesores || []; j.aulas = j.aulas || []; j.grupos = j.grupos || {};
  return { id: v ? v.id : null, datos: j };
}
const txt = function (s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 120); };
const idOk = function (s) { return /^[a-z0-9_-]{1,40}$/i.test(String(s || '')); };
// Aplica UNA operación del panel y guarda (leer-cambiar-guardar)
async function academico(op) {
  const a = await leerAcademico(), j = a.datos;
  const grupo = function (k) { k = txt(k, 120); if (!k) throw new Error('DATOS'); j.grupos[k] = j.grupos[k] || { profesor: '', aula: '', sesiones: [], asistencia: {} }; return j.grupos[k]; };
  const nuevoId = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  switch (op && op.tipo) {
    case 'profesor': if (!txt(op.nombre)) throw new Error('DATOS'); j.profesores.push({ id: nuevoId(), nombre: txt(op.nombre, 80), email: txt(op.email, 120) }); break;
    case 'profesor-quitar': j.profesores = j.profesores.filter(function (x) { return x.id !== op.id; }); break;
    case 'aula': if (!txt(op.nombre)) throw new Error('DATOS'); j.aulas.push({ id: nuevoId(), nombre: txt(op.nombre, 80) }); break;
    case 'aula-quitar': j.aulas = j.aulas.filter(function (x) { return x.id !== op.id; }); break;
    case 'grupo': { const g = grupo(op.clave); if ('profesor' in op) g.profesor = txt(op.profesor, 40); if ('aula' in op) g.aula = txt(op.aula, 40); if ('codigo' in op) g.codigo = txt(op.codigo, 30); break; }
    case 'sesiones': {
      const g = grupo(op.clave);
      if (!Array.isArray(op.sesiones) || op.sesiones.length > 120) throw new Error('DATOS');
      g.sesiones = op.sesiones.map(function (x) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(x.fecha || ''))) throw new Error('DATOS');
        return { id: idOk(x.id) ? x.id : nuevoId(), fecha: x.fecha, inicio: /^\d{2}:\d{2}$/.test(x.inicio) ? x.inicio : '09:00', fin: /^\d{2}:\d{2}$/.test(x.fin) ? x.fin : '14:00', tipo: x.tipo === 'practicas' ? 'practicas' : 'teoria', profesor: txt(x.profesor, 40), aula: txt(x.aula, 40) };
      }).sort(function (p, q) { return (p.fecha + p.inicio).localeCompare(q.fecha + q.inicio); });
      const ids = g.sesiones.map(function (x) { return x.id; });
      Object.keys(g.asistencia || {}).forEach(function (k) { if (ids.indexOf(k) < 0) delete g.asistencia[k]; });
      break;
    }
    case 'asistencia': {
      const g = grupo(op.clave);
      if (!idOk(op.sesion) || !/^[A-Za-z0-9]{8,40}$/.test(String(op.contacto || ''))) throw new Error('DATOS');
      g.asistencia[op.sesion] = g.asistencia[op.sesion] || {};
      if (op.presente) g.asistencia[op.sesion][op.contacto] = 1; else delete g.asistencia[op.sesion][op.contacto];
      break;
    }
    default: throw new Error('DATOS');
  }
  const valor = JSON.stringify(j);
  if (valor.length > 60000) throw new Error('GRANDE');
  if (a.id) await put('/locations/' + loc() + '/customValues/' + encodeURIComponent(a.id), { name: ACADEMICO, value: valor });
  else {
    const r = await post('/locations/' + loc() + '/customValues', { name: ACADEMICO, value: valor });
    const cv = (r && (r.customValue || r)) || {};
    if (cv.id) idAcademico = cv.id;
  }
  return j;
}

// Etiquetas de un contacto de esta subcuenta (comprueba la subcuenta). Devuelve sus etiquetas tras el cambio.
async function etiquetas(contactId, poner, quitar) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  const ruta = '/contacts/' + encodeURIComponent(contactId) + '/tags';
  if (quitar && quitar.length) await delConCuerpo(ruta, { tags: quitar });
  if (poner && poner.length) await post(ruta, { tags: poner });
  const t = (c.tags || []).map(function (x) { return String(x).toLowerCase(); }).filter(function (x) { return (quitar || []).indexOf(x) < 0; });
  return t.concat(poner || []);
}

// Trato abierto de un contacto en el embudo de CANCOMAR (o null)
async function tratoDe(contactId) {
  const p = await pipeline();
  const d = await get('/opportunities/search?location_id=' + loc() + '&pipeline_id=' + encodeURIComponent(p.id) + '&contact_id=' + encodeURIComponent(contactId) + '&limit=5');
  const o = (d.opportunities || [])[0];
  if (!o) return null;
  const st = p.stages.filter(function (s) { return s.id === o.pipelineStageId; })[0];
  return { id: o.id, etapa: st ? st.name : '' };
}

// Pausa (activo=false) o activa el asistente con un contacto de esta subcuenta
async function agente(contactId, activo) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  const tags = (c.tags || []).map(function (x) { return String(x).toLowerCase(); });
  if (tags.indexOf('no-bot') >= 0) throw new Error('NOBOT');
  const ruta = '/contacts/' + encodeURIComponent(contactId) + '/tags';
  if (activo) await delConCuerpo(ruta, { tags: ['atencion-humana'] });
  else await post(ruta, { tags: ['atencion-humana'] });
  return { activo: !!activo };
}

async function put(ruta, cuerpo) {
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 12000);
  let r;
  try {
    r = await fetch(GHL + ruta, { method: 'PUT', signal: ctl.signal, headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: VERSION, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } finally { clearTimeout(t); }
  const txt = await r.text();
  if (!r.ok) throw new Error('GHL PUT ' + ruta.split('?')[0] + ' → ' + r.status);
  return txt ? JSON.parse(txt) : {};
}

// Mueve un trato de su embudo a otra etapa (por nombre). Comprueba antes que el trato es de esta
// subcuenta y de este embudo. No toca nada más del trato ni del contacto.
async function moverTrato(id, etapaNombre) {
  const p = await pipeline();
  const st = p.stages.filter(function (s) { return s.name === etapaNombre; })[0];
  if (!st) throw new Error('ETAPA');
  const o = ((await get('/opportunities/' + encodeURIComponent(id))) || {}).opportunity || {};
  if (o.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID || o.pipelineId !== p.id) throw new Error('TRATO');
  if (o.pipelineStageId === st.id) return { id: id, etapa: st.name, igual: true };
  await put('/opportunities/' + encodeURIComponent(id), { pipelineId: p.id, pipelineStageId: st.id });
  return { id: id, etapa: st.name };
}

async function pipeline() {
  if (cachePipeline) return cachePipeline;
  const id = process.env.CANCOMAR_GHL_PIPELINE_ID || PIPELINE_POR_DEFECTO;
  const d = await get('/opportunities/pipelines?locationId=' + loc());
  const p = (d.pipelines || []).filter(function (x) { return x.id === id; })[0];
  if (!p) throw new Error('No encuentro el embudo «CANCOMAR · Formación marítima» en la subcuenta');
  cachePipeline = { id: p.id, nombre: p.name, stages: (p.stages || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); }) };
  return cachePipeline;
}

function corto(nombre, apellido) {
  const limpio = function (s) { return String(s || '').replace(/prueba qualivo/i, '').trim(); };
  let p = limpio(nombre).split(/\s+/).filter(Boolean);
  const a = limpio(apellido).split(/\s+/).filter(Boolean);
  if (p.length === 1 && a.length) p = p.concat(a);
  if (!p.length) return /prueba/i.test(String(nombre) + ' ' + String(apellido)) ? 'Contacto de prueba' : 'Sin nombre';
  // Si el nombre es un teléfono o un email, no se enseña
  if (/[@\d]{4,}|@/.test(p[0])) return 'Sin nombre';
  const cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); };
  return cap(p[0]) + (p[1] && !/[@\d]/.test(p[1]) ? ' ' + p[1].charAt(0).toUpperCase() + '.' : '');
}
function texto(v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.join(', ');
  return String(v).slice(0, 160);
}

async function leerTablero() {
  const p = await pipeline();
  const etapaDe = {}; p.stages.forEach(function (s, i) { etapaDe[s.id] = { i: i, n: String(s.name).trim() }; });
  const ops = [];
  for (let pagina = 1; pagina <= 5; pagina++) {
    const d = await get('/opportunities/search?location_id=' + loc() + '&pipeline_id=' + p.id + '&limit=100&page=' + pagina);
    (d.opportunities || []).forEach(function (o) { ops.push(o); });
    if (!d.opportunities || d.opportunities.length < 100) break;
  }
  // Contactos recientes sin oportunidad en el embudo (p. ej. un WhatsApp que aún no ha creado la oportunidad)
  let sueltos = [];
  try {
    const d = await get('/contacts/?locationId=' + loc() + '&limit=100');
    const conOp = new Set(ops.map(function (o) { return o.contactId || (o.contact && o.contact.id); }));
    sueltos = (d.contacts || []).filter(function (c) { return !conOp.has(c.id); });
  } catch (e) { console.error('[cancomar] contactos', e.message); }

  const porId = await campos();
  const fichas = {};
  const ids = Array.from(new Set(ops.map(function (o) { return o.contactId || (o.contact && o.contact.id); }).filter(Boolean)));
  for (let i = 0; i < ids.length; i += 5) {
    await Promise.all(ids.slice(i, i + 5).map(function (id) {
      return get('/contacts/' + id).then(function (d) { fichas[id] = d.contact || {}; }).catch(function () { fichas[id] = {}; });
    }));
  }
  sueltos.forEach(function (c) { fichas[c.id] = fichas[c.id] || c; });

  function datosDe(c) {
    const v = {}; (c.customFields || []).forEach(function (x) { const k = porId[x.id]; if (CAMPOS.indexOf(k) > -1) v[k] = texto(x.value != null ? x.value : x.fieldValue); });
    const tags = (c.tags || []).map(function (t) { return String(t).slice(0, 40); });
    return { v: v, tags: tags, prueba: tags.some(function (t) { return /^prueba$/i.test(t); }) || /prueba qualivo/i.test(String(c.firstName || '') + ' ' + String(c.lastName || '')) };
  }
  const contactos = ops.map(function (o) {
    const cid = o.contactId || (o.contact && o.contact.id), c = fichas[cid] || {};
    const x = datosDe(c), e = etapaDe[o.pipelineStageId] || { i: 0, n: 'Petición nueva' };
    return {
      id: o.id, contacto: cid || null, n: corto(c.firstName || (o.contact && o.contact.name) || o.name, c.lastName), etapa: e.i, etapaNombre: e.n,
      estado: o.status || 'open', propietario: o.assignedTo || null, prueba: x.prueba, etiquetas: x.tags, campos: x.v,
      creado: Date.parse(o.createdAt || c.dateAdded) || null, cambio: Date.parse(o.lastStageChangeAt || o.updatedAt) || null
    };
  });
  const sinEmbudo = sueltos.map(function (c) {
    const x = datosDe(c);
    return { id: c.id, contacto: c.id, n: corto(c.firstName || c.contactName, c.lastName), etapa: -1, etapaNombre: 'Aún sin oportunidad en el embudo', estado: 'open', prueba: x.prueba, etiquetas: x.tags, campos: x.v, creado: Date.parse(c.dateAdded) || null, cambio: null };
  });
  return { generado: Date.now(), fuente: 'ghl', embudo: p.nombre, etapas: p.stages.map(function (s) { return s.name; }), contactos: contactos.concat(sinEmbudo) };
}

// ── Conversaciones (solo lectura) ──────────────────────────────────────────────
// Necesita los permisos conversations.readonly y conversations/message.readonly en la integración privada.
const CANAL = { TYPE_WHATSAPP: 'WhatsApp', TYPE_SMS: 'SMS', TYPE_EMAIL: 'Email', TYPE_CALL: 'Llamada', TYPE_PHONE: 'Mensajes', TYPE_FACEBOOK: 'Facebook', TYPE_INSTAGRAM: 'Instagram', TYPE_WEBCHAT: 'Chat web', TYPE_LIVE_CHAT: 'Chat web', TYPE_GMB: 'Google', TYPE_REVIEW: 'Reseña' };
function canal(t) {
  t = String(t || '');
  if (CANAL[t]) return CANAL[t];
  if (/WHATSAPP/.test(t)) return 'WhatsApp';
  if (/EMAIL/.test(t)) return 'Email';
  if (/SMS/.test(t)) return 'SMS';
  if (/CALL|PHONE|VOICEMAIL/.test(t)) return 'Llamada';
  if (/ACTIVITY|NO_SHOW|CUSTOM/.test(t)) return '';
  return t.replace(/^TYPE_/, '').toLowerCase();
}
// Quita teléfonos y emails de cualquier texto que vaya a la lista (vista previa del último mensaje)
function sinDatos(s) {
  return String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[teléfono]');
}
function textoPlano(s) {
  return String(s || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
}

async function leerConversaciones() {
  const d = await get('/conversations/search?locationId=' + loc() + '&limit=100&sort=desc&sortBy=last_message_date', '2021-04-15');
  return (d.conversations || []).map(function (c) {
    const tipo = canal(c.lastMessageType) || canal(c.type) || '';
    const tags = (c.tags || []).map(String);
    return {
      id: c.id, contacto: c.contactId || null, n: corto(c.contactName || c.fullName || ''), canal: tipo,
      ultimo: sinDatos(textoPlano(c.lastMessageBody || '')).slice(0, 140), direccion: c.lastMessageDirection || '',
      cuando: Number(c.lastMessageDate) || Date.parse(c.lastMessageDate) || Number(c.dateUpdated) || null,
      tags: tags.map(function (t) { return t.toLowerCase(); }), noLeidos: Number(c.unreadCount) || 0, prueba: tags.some(function (t) { return /^prueba$/i.test(t); }) || /prueba qualivo/i.test(String(c.contactName || c.fullName || ''))
    };
  }).sort(function (a, b) { return (b.cuando || 0) - (a.cuando || 0); });
}

function quien(m) {
  if (m.direction !== 'outbound') return null;
  const src = String(m.source || '').toLowerCase();
  if (/workflow|campaign|bulk|trigger/.test(src)) return 'Workflow';
  if (/\bai\b|bot|assistant|conversation_ai|agent/.test(src) || (m.meta && (m.meta.ai || m.meta.isAi))) return 'Asistente';
  if (m.userId) return (cacheUsuarios && cacheUsuarios.nombres[m.userId]) || 'Persona del equipo';
  if (m.workflowId) return 'Workflow';
  // En CANCOMAR, «api» sin workflow es lo que el equipo escribe desde el móvil del centro (lo sincroniza Wazzap) o desde el panel
  if (src === 'api') return 'Equipo';
  if (src === 'app') return 'Persona del equipo';
  return src ? src : null;
}

async function leerMensajes(id) {
  if (!/^[A-Za-z0-9]{8,40}$/.test(String(id || ''))) throw new Error('Conversación no válida');
  const d = await get('/conversations/' + id + '/messages?limit=100', '2021-04-15');
  const ms = (d.messages && d.messages.messages) || d.messages || [];
  return (Array.isArray(ms) ? ms : []).map(function (m) {
    const tipo = String(m.messageType || '');
    const actividad = /ACTIVITY|NO_SHOW/.test(tipo) || m.type === 28 || m.type === 25;
    // Solo se mandan estos campos: nunca from/to/phone/email ni los adjuntos con datos de contacto
    return {
      id: m.id, cuando: Date.parse(m.dateAdded) || null, dir: actividad ? 'sistema' : (m.direction === 'outbound' ? 'sale' : 'entra'),
      canal: canal(tipo), texto: textoPlano(m.body || (m.meta && m.meta.email && m.meta.email.subject) || '').slice(0, 4000),
      quien: actividad ? null : quien(m), estado: m.status || '', adjuntos: (m.attachments || []).length,
      // Fotos, audios y documentos que manda la persona (o el equipo): solo enlaces https, para verlos en su panel
      archivos: (m.attachments || []).map(String).filter(function (u) { return /^https:\/\/[^\s"'<>]+$/.test(u); }).slice(0, 10)
    };
  }).sort(function (a, b) { return (a.cuando || 0) - (b.cuando || 0); });
}

// Tablero con los mensajes de cada interesado (para la ficha y el apartado Conversaciones de la app)
// Mensajes de la conversación de un contacto de esta subcuenta (para que Noa sugiera respuesta)
async function mensajesDeContacto(contactId) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  const d = await get('/conversations/search?locationId=' + loc() + '&contactId=' + encodeURIComponent(contactId), '2021-04-15');
  const cv = (d.conversations || [])[0];
  if (!cv) return { nombre: String(c.firstName || '').split(' ')[0], mensajes: [] };
  return { nombre: String(c.firstName || '').split(' ')[0], mensajes: await leerMensajes(cv.id) };
}


// ---- Valores privados pequeños (JSON) de su subcuenta: apodos de contactos y el interruptor general de Noa ----
const idsValor = {};
async function leerValor(nombre) {
  let v = null;
  if (idsValor[nombre]) { try { v = ((await get('/locations/' + loc() + '/customValues/' + encodeURIComponent(idsValor[nombre]))) || {}).customValue || null; } catch (e) { v = null; } }
  if (!v) { const d = await get('/locations/' + loc() + '/customValues'); v = (d.customValues || []).filter(function (x) { return x.name === nombre; })[0] || null; }
  if (v && v.id) idsValor[nombre] = v.id;
  let j = {}; try { j = JSON.parse((v && v.value) || '{}') || {}; } catch (e) { j = {}; }
  return { id: v ? v.id : null, datos: j };
}
async function guardarValor(nombre, id, j) {
  const valor = JSON.stringify(j);
  if (valor.length > 60000) throw new Error('GRANDE');
  if (id) return put('/locations/' + loc() + '/customValues/' + encodeURIComponent(id), { name: nombre, value: valor });
  const r = await post('/locations/' + loc() + '/customValues', { name: nombre, value: valor });
  const cv = (r && (r.customValue || r)) || {}; if (cv.id) idsValor[nombre] = cv.id;
}
// Apodo de un contacto («Juan posible MP»): como lo tienen guardado en el WhatsApp del centro (reunión 18-dic)
async function apodos() { return (await leerValor('apodos_cancomar')).datos; }
async function ponerApodo(contactId, apodo) {
  const c = ((await get('/contacts/' + encodeURIComponent(contactId))) || {}).contact || {};
  if (c.locationId !== process.env.CANCOMAR_GHL_LOCATION_ID) throw new Error('CONTACTO');
  const a = await leerValor('apodos_cancomar');
  const t = String(apodo || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60);
  if (t) a.datos[contactId] = t; else delete a.datos[contactId];
  await guardarValor('apodos_cancomar', a.id, a.datos);
  return t;
}
// Noa para todos (reunión 18-dic: «que vaya contestando Noa» lunes a miércoles). Apagado por defecto.
async function noaGeneral() { const d = (await leerValor('noa_general_cancomar')).datos; return { on: !!d.on, por: d.por || '', cuando: d.cuando || null }; }
async function ponerNoaGeneral(on, por) {
  const a = await leerValor('noa_general_cancomar');
  const j = { on: !!on, por: String(por || '').slice(0, 60), cuando: Date.now() };
  await guardarValor('noa_general_cancomar', a.id, j);
  return j;
}


// ---- Contactos (reunión 18-dic): todos los de su CRM, con teléfono y email, para buscar, filtrar y exportar ----
// Solo para su panel con sesión. Sin los de prueba. Base para cruzar con Ágora.
async function leerContactos() {
  const porId = await campos();
  let ap = {}; try { ap = await apodos(); } catch (e) { ap = {}; }
  const out = [];
  for (let pagina = 1; pagina <= 30; pagina++) {
    const d = await post('/contacts/search', { locationId: loc(), page: pagina, pageLimit: 100 });
    const cs = (d && d.contacts) || [];
    cs.forEach(function (c) {
      const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase(); });
      if (tags.indexOf('prueba') >= 0 || /prueba qualivo/i.test(String(c.firstName || '') + ' ' + String(c.lastName || ''))) return;
      const v = {}; (c.customFields || []).forEach(function (x) { const k = porId[x.id]; if (CAMPOS.indexOf(k) > -1) v[k] = texto(x.value != null ? x.value : x.fieldValue); });
      const nombre = [c.firstName, c.lastName].filter(Boolean).join(' ').trim() || c.contactName || '';
      out.push({
        id: c.id, nombre: nombre.slice(0, 80), apodo: ap[c.id] || '', telefono: String(c.phone || '').slice(0, 30), email: String(c.email || '').slice(0, 120),
        curso: v.curso || '', certificado: v.certificado || '', caduca: v.certificado_caduca || '', origen: v.origen || '',
        etiquetas: tags.filter(function (t) { return !/^(nuevo|noa-auto|atencion-humana)$/.test(t); }).slice(0, 12),
        propietario: c.assignedTo || '', alta: Date.parse(c.dateAdded) || null, actividad: Date.parse(c.lastActivity || c.dateUpdated) || null
      });
    });
    if (cs.length < 100) break;
  }
  return out;
}

async function leerTableroCompleto() {
  const t = await leerTablero();
  // Los contactos de prueba de Qualivo no se enseñan en su panel (18-dic, Maikel: «quita las pruebas»). Siguen en GHL para probar.
  t.contactos = (t.contactos || []).filter(function (c) { return !c.prueba; });
  try { const ap = await apodos(); t.contactos.forEach(function (c) { if (c.contacto && ap[c.contacto]) { c.apodo = ap[c.contacto]; c.n = ap[c.contacto]; } }); } catch (e) { /* sin apodos */ }
  try { t.noaGeneral = await noaGeneral(); } catch (e) { t.noaGeneral = { on: false }; }
  let convs = [];
  try { convs = (await leerConversaciones()).filter(function (c) { return !c.prueba; }); t.totalConversaciones = convs.length; } catch (e) { t.avisoConversaciones = /→ 401/.test(e.message) ? 'La integración de GHL no tiene permiso para leer conversaciones (conversations.readonly y conversations/message.readonly).' : 'No se han podido leer las conversaciones.'; }
  const porContacto = {};
  convs.forEach(function (c) { if (c.contacto && !porContacto[c.contacto]) porContacto[c.contacto] = c; });
  // Las 60 conversaciones más recientes (la de prueba, siempre), para que lo último que ha entrado tenga sus mensajes
  const objetivo = t.contactos.filter(function (c) { return c.contacto && porContacto[c.contacto]; })
    .sort(function (a, b) { return (b.prueba ? 1 : 0) - (a.prueba ? 1 : 0) || (porContacto[b.contacto].cuando || 0) - (porContacto[a.contacto].cuando || 0); })
    .slice(0, 60);
  for (let i = 0; i < objetivo.length; i += 5) {
    await Promise.all(objetivo.slice(i, i + 5).map(function (c) {
      const cv = porContacto[c.contacto];
      c.conversacion = cv.id; c.noLeidos = cv.noLeidos;
      return leerMensajes(cv.id).then(function (ms) { c.mensajes = ms; }).catch(function () { c.mensajes = []; });
    }));
  }
  return t;
}

module.exports = { leerContactos: leerContactos, apodos: apodos, ponerApodo: ponerApodo, noaGeneral: noaGeneral, ponerNoaGeneral: ponerNoaGeneral, configurada: configurada, leerTablero: leerTablero, leerTableroCompleto: leerTableroCompleto, leerConversaciones: leerConversaciones, leerMensajes: leerMensajes, moverTrato: moverTrato, enviarWhatsApp: enviarWhatsApp, agente: agente, mensajesDeContacto: mensajesDeContacto, etiquetas: etiquetas, tratoDe: tratoDe, leerConversacionesRaw: leerConversaciones, usuarios: usuarios, usuariosConEmail: usuariosConEmail, propietario: propietario, fichaAcademica: fichaAcademica, datos2027: datos2027, leerAcademico: leerAcademico, academico: academico };
