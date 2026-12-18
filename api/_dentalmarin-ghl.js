// Marín Clínica Dental (dos sedes, dos subcuentas de GoHighLevel): lectura de las dos subcuentas para
// api/intelligence-dentalmarin.js. El panel junta las dos: cada trato, contacto y conversación lleva su sede
// («patraix» o «torrent») y TODA llamada usa el token y la location de SU sede.
//
// Todo es GET salvo estas escrituras: moverTrato (cambiar de etapa un trato del embudo de su sede, sin enviar
// nada a nadie), enviarWhatsApp (un mensaje que escribe y confirma una persona del equipo desde el panel,
// a un contacto de esa subcuenta, por el WhatsApp de esa sede), automatico (poner o quitar la etiqueta
// no-bot del contacto, que para los workflows de respuestas automáticas; no envía nada) y las acciones de
// recepción (recepcion: apuntar o quitar la cita, no vino, vino, presupuesto entregado y aceptado), que
// escriben campos y etiquetas del contacto y avanzan su trato; algunas disparan workflows de GHL que escriben al paciente.
//
// Variables:
//   Patraix  DENTALMARIN_GHL_API_KEY + DENTALMARIN_GHL_LOCATION_ID                 (embudo «Marín · Patraix (Jesús)»)
//   Torrent  DENTALMARIN_TORRENT_GHL_API_KEY + DENTALMARIN_TORRENT_GHL_LOCATION_ID (embudo «Marín · Torrent»)
//   Opcionales: DENTALMARIN_GHL_PIPELINE_ID y DENTALMARIN_TORRENT_GHL_PIPELINE_ID (por defecto, los de abajo)
// Los ids de las etapas se leen por API (difieren entre subcuentas); solo se comparan por nombre.
// Nunca devuelve teléfonos ni emails: el nombre sale como «Nombre I.».

const GHL = 'https://services.leadconnectorhq.com';
const VERSION = '2021-07-28';
const SEDES = {
  patraix: { id: 'patraix', nombre: 'Patraix', envKey: 'DENTALMARIN_GHL_API_KEY', envLoc: 'DENTALMARIN_GHL_LOCATION_ID', envPipe: 'DENTALMARIN_GHL_PIPELINE_ID', pipeline: '0gWtCJcpQh0XZIB9yNND', embudo: 'Marín · Patraix (Jesús)' },
  torrent: { id: 'torrent', nombre: 'Torrent', envKey: 'DENTALMARIN_TORRENT_GHL_API_KEY', envLoc: 'DENTALMARIN_TORRENT_GHL_LOCATION_ID', envPipe: 'DENTALMARIN_TORRENT_GHL_PIPELINE_ID', pipeline: '5RlYLvJ6DUnjViJNnQO9', embudo: 'Marín · Torrent' }
};
const ORDEN_SEDES = ['patraix', 'torrent'];
// Campos de contacto que se enseñan en la ficha (claves de GHL sin «contact.»)
const CAMPOS = ['tratamiento', 'sede', 'comentarios', 'interes_financiacion', 'fecha_cita', 'hora_cita', 'importe_presupuesto', 'fecha_presupuesto', 'estado_presupuesto', 'origen', 'campana'];
// Campos de texto libre: se les quitan teléfonos y emails antes de mandarlos al navegador
const CAMPOS_LIBRES = ['comentarios', 'campana'];
const ID_OK = /^[A-Za-z0-9]{8,40}$/;

let cacheCampos = {}, cachePipeline = {}, cacheUsuarios = null;

function sede(id) { return SEDES[id] || null; }
function token(s) { return process.env[SEDES[s].envKey] || ''; }
function locId(s) { return process.env[SEDES[s].envLoc] || ''; }
function sedeConfigurada(s) { return !!(SEDES[s] && token(s) && locId(s)); }
function sedesConfiguradas() { return ORDEN_SEDES.filter(sedeConfigurada); }
function configurada() { return sedesConfiguradas().length > 0; }
const loc = function (s) { return encodeURIComponent(locId(s)); };

async function llamar(s, metodo, ruta, cuerpo, version, ms) {
  if (!sedeConfigurada(s)) throw new Error('SEDE');
  for (let intento = 0; ; intento++) {
    const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, ms || 12000);
    const cab = { Authorization: 'Bearer ' + token(s), Version: version || VERSION, Accept: 'application/json' };
    if (cuerpo !== undefined) cab['Content-Type'] = 'application/json';
    let r;
    try {
      r = await fetch(GHL + ruta, { method: metodo, signal: ctl.signal, headers: cab, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined });
    } finally { clearTimeout(t); }
    // Reintento solo en lecturas: una escritura repetida podría enviar dos veces
    if (r.status === 429 && metodo === 'GET' && intento < 3) { await new Promise(function (ok) { setTimeout(ok, 1200 * (intento + 1)); }); continue; }
    const txt = await r.text();
    if (!r.ok) throw new Error('GHL ' + metodo + ' ' + ruta.split('?')[0] + ' → ' + r.status);
    return txt ? JSON.parse(txt) : {};
  }
}
const get = function (s, ruta, version) { return llamar(s, 'GET', ruta, undefined, version); };
const post = function (s, ruta, cuerpo, version) { return llamar(s, 'POST', ruta, cuerpo, version, 15000); };
const put = function (s, ruta, cuerpo) { return llamar(s, 'PUT', ruta, cuerpo); };
const del = function (s, ruta, cuerpo) { return llamar(s, 'DELETE', ruta, cuerpo); };

async function campos(s) {
  if (cacheCampos[s]) return cacheCampos[s];
  const d = await get(s, '/locations/' + loc(s) + '/customFields?model=contact');
  const porId = {};
  (d.customFields || []).forEach(function (f) { porId[f.id] = String(f.fieldKey || '').replace(/^contact\./, ''); });
  cacheCampos[s] = porId;
  return porId;
}

async function pipeline(s) {
  if (cachePipeline[s]) return cachePipeline[s];
  const S = SEDES[s];
  const id = process.env[S.envPipe] || S.pipeline;
  const d = await get(s, '/opportunities/pipelines?locationId=' + loc(s));
  const p = (d.pipelines || []).filter(function (x) { return x.id === id; })[0];
  if (!p) throw new Error('No encuentro el embudo «' + S.embudo + '» en la subcuenta de ' + S.nombre);
  cachePipeline[s] = { id: p.id, nombre: p.name, stages: (p.stages || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); }) };
  return cachePipeline[s];
}

// Contacto de esta subcuenta (o error CONTACTO): así nunca se actúa sobre un contacto de otra sede
// Con el token de una sede, GHL contesta 400/403/404/422 a un id de la otra: también es «no es de esta sede».
const NO_ES_MIO = /→ (400|403|404|422)$/;
async function contactoDeSede(s, contactId) {
  let d;
  try { d = await get(s, '/contacts/' + encodeURIComponent(contactId)); } catch (e) { if (NO_ES_MIO.test(e.message)) throw new Error('CONTACTO'); throw e; }
  const c = (d || {}).contact || {};
  if (!c.locationId || c.locationId !== locId(s)) throw new Error('CONTACTO');
  return c;
}

// ── Usuarios (el equipo de las dos sedes) ─────────────────────────────────────
// Un mismo usuario puede estar en las dos subcuentas: se junta por id y se apuntan sus sedes.
// Si una subcuenta aún no tiene usuarios o falla, se sigue con lo que haya (el panel funciona con la contraseña general).
async function usuarios() {
  if (cacheUsuarios && Date.now() - cacheUsuarios.t < 600000) return cacheUsuarios.lista.map(publico);
  const porId = {};
  await Promise.all(sedesConfiguradas().map(function (s) {
    return get(s, '/users/?locationId=' + loc(s)).then(function (d) {
      (d.users || []).filter(function (u) { return u && u.id && !u.deleted; }).forEach(function (u) {
        const x = porId[u.id] || (porId[u.id] = { id: u.id, nombre: String((u.firstName || '') + ' ' + (u.lastName || '')).replace(/\s*Mar[ií]n\s*(Cl[ií]nica\s*Dental)?\s*/i, ' ').trim() || 'Usuario', sedes: [], _email: String(u.email || '') });
        if (x.sedes.indexOf(s) < 0) x.sedes.push(s);
      });
    }).catch(function (e) { console.error('[dentalmarin] usuarios', s, e.message); });
  }));
  const lista = Object.keys(porId).map(function (k) { porId[k].sedes.sort(function (a, b) { return ORDEN_SEDES.indexOf(a) - ORDEN_SEDES.indexOf(b); }); return porId[k]; })
    .sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
  const nombres = {}; lista.forEach(function (u) { nombres[u.id] = u.nombre; });
  cacheUsuarios = { t: Date.now(), lista: lista, nombres: nombres };
  return lista.map(publico);
}
function publico(u) { return { id: u.id, nombre: u.nombre, sedes: u.sedes.slice() }; }
// Solo para el servidor (envío de la contraseña personal): con el email de cada usuario
async function usuariosConEmail() { await usuarios(); return cacheUsuarios.lista.slice(); }

// ── Escrituras ───────────────────────────────────────────────────────────────
// Envía por el WhatsApp de la sede (proveedor de la subcuenta, Wazzap) un mensaje escrito por el equipo.
// Comprueba antes que el contacto es de ESA subcuenta. Nunca se llama sin que una persona lo pida.
// El mensaje sale firmado por el usuario solo si ese usuario existe en la subcuenta de la sede.
async function enviarWhatsApp(s, contactId, texto, userId) {
  const c = await contactoDeSede(s, contactId);
  if (!c.phone) throw new Error('SIN_TELEFONO');
  let firma = null;
  if (userId) { try { firma = (await usuarios()).some(function (u) { return u.id === userId && u.sedes.indexOf(s) >= 0; }) ? userId : null; } catch (e) { firma = null; } }
  const r = await post(s, '/conversations/messages', Object.assign({ type: 'SMS', contactId: contactId, message: texto }, firma ? { userId: firma } : {}), '2021-04-15');
  return { ok: true, mensaje: r.messageId || r.id || null };
}

// Respuestas automáticas con un contacto de esa sede: activo=false pone la etiqueta no-bot (los workflows de Marín
// tienen el bloque «¿Lo lleva una persona?», que corta si el contacto la tiene); activo=true la quita.
// Comprueba antes que el contacto es de ESA subcuenta. No envía nada y no toca nada más del contacto.
const ETIQUETA_PERSONA = 'no-bot';
async function automatico(s, contactId, activo) {
  const c = await contactoDeSede(s, contactId);
  const tiene = (c.tags || []).some(function (t) { return String(t).toLowerCase() === ETIQUETA_PERSONA; });
  const ruta = '/contacts/' + encodeURIComponent(contactId) + '/tags';
  if (activo && tiene) await del(s, ruta, { tags: [ETIQUETA_PERSONA] });
  if (!activo && !tiene) await post(s, ruta, { tags: [ETIQUETA_PERSONA] });
  return { activo: !!activo, igual: activo ? !tiene : tiene };
}

// Lo que necesita la sugerencia de respuesta de un contacto de esa sede: nombre de pila, campos de la ficha
// (sin importes ni datos de contacto), etiquetas que importan y los últimos 15 mensajes, sin teléfonos ni emails.
async function contextoSugerencia(s, contactId) {
  const c = await contactoDeSede(s, contactId);
  const porId = await campos(s);
  const f = {};
  (c.customFields || []).forEach(function (x) {
    const k = porId[x.id];
    if (['tratamiento', 'sede', 'comentarios', 'interes_financiacion', 'fecha_cita', 'hora_cita', 'campana'].indexOf(k) > -1) f[k] = sinDatos(valor(k, x.value != null ? x.value : x.fieldValue));
  });
  const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase(); });
  let mensajes = [];
  try {
    const d = await get(s, '/conversations/search?locationId=' + loc(s) + '&contactId=' + encodeURIComponent(contactId), '2021-04-15');
    const cv = (d.conversations || [])[0];
    if (cv && cv.id) mensajes = (await leerMensajes(s, cv.id)).filter(function (m) { return m.dir !== 'sistema' && m.texto; }).slice(-15)
      .map(function (m) { return { dir: m.dir, texto: sinDatos(m.texto).slice(0, 1200), cuando: m.cuando }; });
  } catch (e) { if (/→ 401/.test(e.message)) throw e; mensajes = []; }
  const nombre = corto(c.firstName, '').split(' ')[0];
  return { sede: s, sedeNombre: SEDES[s].nombre, nombre: /^(Sin|Contacto)$/.test(nombre) ? '' : nombre, campos: f, etiquetas: tags.filter(function (t) { return ['prioridad-alta', 'solo-info', 'lejos', 'urgencia', 'dolor'].indexOf(t) >= 0; }), mensajes: mensajes };
}

// Mueve un trato del embudo de su sede a otra etapa (por nombre). Comprueba antes que el trato es de esa
// subcuenta y de ese embudo. No toca nada más del trato ni del contacto.
async function moverTrato(s, id, etapaNombre) {
  const p = await pipeline(s);
  const st = p.stages.filter(function (x) { return String(x.name).trim() === etapaNombre; })[0];
  if (!st) throw new Error('ETAPA');
  let d;
  try { d = await get(s, '/opportunities/' + encodeURIComponent(id)); } catch (e) { if (NO_ES_MIO.test(e.message)) throw new Error('TRATO'); throw e; }
  const o = (d || {}).opportunity || {};
  if (o.locationId !== locId(s) || o.pipelineId !== p.id) throw new Error('TRATO');
  if (o.pipelineStageId === st.id) return { id: id, etapa: String(st.name).trim(), igual: true };
  await put(s, '/opportunities/' + encodeURIComponent(id), { pipelineId: p.id, pipelineStageId: st.id });
  return { id: id, etapa: String(st.name).trim() };
}

// ── Acciones de recepción ────────────────────────────────────────────────────
// La clínica trabaja solo desde el panel: apunta la cita, marca si vino o no, entrega el presupuesto y lo
// cierra. Cada una comprueba antes que el contacto es de ESA subcuenta y usa el token de SU sede.
// Los campos se escriben por su id, resuelto por la clave (fecha_cita, hora_cita…), como en la lectura.
// Los tratos solo AVANZAN: si ya están más adelante en el embudo, no se retroceden. «Más adelante» y
// «Perdido» (que van después de «Aceptado») no cuentan como «más adelante»: desde ahí sí se mueve.
const ETAPA_RECEPCION = { cita: 'Cita agendada', vino: 'Vino a primera visita', presupuesto: 'Presupuesto entregado', aceptado: 'Aceptado' };
const ULTIMA_DE_AVANCE = 'Aceptado';
function hoyMadrid(ahora) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ahora || Date.now()));
  const v = {}; p.forEach(function (x) { v[x.type] = x.value; });
  return v.year + '-' + v.month + '-' + v.day;
}
// Ids de los campos por su clave. Si falta alguno, se vuelve a leer la lista una vez (por si se acaba de crear).
async function idsDeCampos(s, claves) {
  const buscar = function (porId) { const r = {}; Object.keys(porId).forEach(function (id) { if (claves.indexOf(porId[id]) >= 0 && !r[porId[id]]) r[porId[id]] = id; }); return r; };
  let r = buscar(await campos(s));
  if (claves.some(function (k) { return !r[k]; })) { delete cacheCampos[s]; r = buscar(await campos(s)); }
  const falta = claves.filter(function (k) { return !r[k]; })[0];
  if (falta) throw new Error('CAMPO:' + falta);
  return r;
}
// valores: { clave: valor } ('' vacía el campo). Un solo PUT con todos, para que el workflow los vea juntos.
async function escribirCampos(s, contactId, valores) {
  const claves = Object.keys(valores);
  const ids = await idsDeCampos(s, claves);
  await put(s, '/contacts/' + encodeURIComponent(contactId), { customFields: claves.map(function (k) { return { id: ids[k], field_value: valores[k] }; }) });
}
function tieneEtiqueta(c, t) { return (c.tags || []).some(function (x) { return String(x).toLowerCase() === t; }); }
async function ponerEtiqueta(s, c, t) { if (tieneEtiqueta(c, t)) return false; await post(s, '/contacts/' + encodeURIComponent(c.id) + '/tags', { tags: [t] }); return true; }
async function quitarEtiqueta(s, c, t) { if (!tieneEtiqueta(c, t)) return false; await del(s, '/contacts/' + encodeURIComponent(c.id) + '/tags', { tags: [t] }); return true; }

// El trato del contacto en el embudo de su sede (el abierto más reciente; si no hay abierto, el más reciente)
async function tratoDeContacto(s, contactId) {
  const p = await pipeline(s);
  const d = await get(s, '/opportunities/search?location_id=' + loc(s) + '&pipeline_id=' + encodeURIComponent(p.id) + '&contact_id=' + encodeURIComponent(contactId) + '&limit=20');
  const l = (d.opportunities || []).filter(function (o) { return o && o.id && (o.contactId || (o.contact && o.contact.id)) === contactId && o.pipelineId === p.id && (!o.locationId || o.locationId === locId(s)); });
  const t = function (o) { return Date.parse(o.updatedAt || o.lastStageChangeAt || o.createdAt) || 0; };
  l.sort(function (a, b) { return ((b.status || 'open') === 'open') - ((a.status || 'open') === 'open') || t(b) - t(a); });
  return l[0] || null;
}
// Avanza el trato del contacto a esa etapa sin retroceder. ganado: además status «won» (si GHL no lo acepta, solo la etapa).
async function avanzarTrato(s, contactId, etapaNombre, ganado) {
  const p = await pipeline(s);
  const nombres = p.stages.map(function (x) { return String(x.name).trim(); });
  const destino = nombres.indexOf(etapaNombre), tope = nombres.indexOf(ULTIMA_DE_AVANCE);
  if (destino < 0) throw new Error('ETAPA');
  const o = await tratoDeContacto(s, contactId);
  if (!o) return { trato: null, etapa: null, movido: false };
  const actual = p.stages.map(function (x) { return x.id; }).indexOf(o.pipelineStageId);
  const yaMasAlla = actual > destino && actual <= (tope >= 0 ? tope : nombres.length);
  const estado = o.status || 'open';
  if (yaMasAlla || (actual === destino && (!ganado || estado === 'won'))) return { trato: o.id, etapa: nombres[actual], movido: false, estado: estado };
  const cuerpo = { pipelineId: p.id, pipelineStageId: p.stages[destino].id };
  if (ganado) cuerpo.status = 'won';
  else if (estado === 'lost' || estado === 'abandoned') cuerpo.status = 'open';
  let estadoFinal = cuerpo.status || estado;
  try { await put(s, '/opportunities/' + encodeURIComponent(o.id), cuerpo); }
  catch (e) {
    if (!ganado || !/→ (400|422)$/.test(e.message)) throw e;
    delete cuerpo.status; estadoFinal = estado;
    await put(s, '/opportunities/' + encodeURIComponent(o.id), cuerpo);
  }
  return { trato: o.id, etapa: etapaNombre, movido: actual !== destino, estado: estadoFinal };
}

// accion: 'cita' | 'quitar-cita' | 'novino' | 'vino' | 'presupuesto' | 'aceptado'. datos: { fecha, hora } o { importe }.
// Devuelve lo que ha cambiado (campos, etiquetas puestas y quitadas, etapa) para que el panel lo pinte sin recargar.
async function recepcion(s, contactId, accion, datos, ahora) {
  const c = await contactoDeSede(s, contactId);
  const r = { accion: accion, campos: {}, etiquetasPuestas: [], etiquetasQuitadas: [], trato: null, etapa: null, movido: false };
  const etapa = async function (nombre, ganado) { const t = await avanzarTrato(s, contactId, nombre, ganado); r.trato = t.trato; r.etapa = t.etapa; r.movido = t.movido; r.estado = t.estado || null; r.sinTrato = !t.trato; };
  if (accion === 'cita') {
    r.campos = { fecha_cita: datos.fecha, hora_cita: datos.hora };
    await escribirCampos(s, contactId, r.campos);
    // Si tenía la marca de «no vino» de una cita anterior, se quita: la cita nueva no es un «no vino»
    if (await quitarEtiqueta(s, c, 'no-vino')) r.etiquetasQuitadas.push('no-vino');
    await etapa(ETAPA_RECEPCION.cita);
  } else if (accion === 'quitar-cita') {
    r.campos = { fecha_cita: '', hora_cita: '' };
    await escribirCampos(s, contactId, r.campos);
  } else if (accion === 'novino') {
    if (await ponerEtiqueta(s, c, 'no-vino')) r.etiquetasPuestas.push('no-vino'); else r.igual = true;
  } else if (accion === 'vino') {
    await etapa(ETAPA_RECEPCION.vino);
    if (r.sinTrato) throw new Error('SIN_TRATO');
  } else if (accion === 'presupuesto') {
    r.campos = { importe_presupuesto: datos.importe, fecha_presupuesto: hoyMadrid(ahora), estado_presupuesto: 'Pendiente' };
    await escribirCampos(s, contactId, r.campos);
    if (await ponerEtiqueta(s, c, 'presupuesto-pendiente')) r.etiquetasPuestas.push('presupuesto-pendiente');
    await etapa(ETAPA_RECEPCION.presupuesto);
  } else if (accion === 'aceptado') {
    r.campos = { estado_presupuesto: 'Aceptado' };
    await escribirCampos(s, contactId, r.campos);
    if (await ponerEtiqueta(s, c, 'aceptado')) r.etiquetasPuestas.push('aceptado');
    await etapa(ETAPA_RECEPCION.aceptado, true);
  } else throw new Error('ACCION');
  return r;
}

// ── Lectura del tablero ──────────────────────────────────────────────────────
function corto(nombre, apellido) {
  const limpio = function (s) { return String(s || '').replace(/prueba qualivo/i, '').trim(); };
  let p = limpio(nombre).split(/\s+/).filter(Boolean);
  const a = limpio(apellido).split(/\s+/).filter(Boolean);
  if (p.length === 1 && a.length) p = p.concat(a);
  if (!p.length) return /prueba/i.test(String(nombre) + ' ' + String(apellido)) ? 'Contacto de prueba' : 'Sin nombre';
  // Si el nombre es un teléfono o un email (lleva cifras o @), no se enseña
  if (/[@\d]/.test(p[0])) return 'Sin nombre';
  const cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); };
  return cap(p[0]) + (p[1] && !/[@\d]/.test(p[1]) ? ' ' + p[1].charAt(0).toUpperCase() + '.' : '');
}
// Nombre y apellidos completos (para el equipo de la clínica en su panel). Sin teléfonos ni emails
function completo(nombre, apellido) {
  const limpio = function (x) { return String(x || '').replace(/prueba qualivo/i, '').trim(); };
  const p = (limpio(nombre) + ' ' + limpio(apellido)).split(/\s+/).filter(function (w) { return w && !/[@\d]/.test(w); });
  if (!p.length) return '';
  const cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); };
  const r = [];
  p.forEach(function (w) { if (r.map(function (y) { return y.toLowerCase(); }).indexOf(w.toLowerCase()) < 0) r.push(cap(w)); });
  return r.join(' ').slice(0, 60);
}
// Quita teléfonos y emails de cualquier texto que vaya al navegador
function sinDatos(x) {
  return String(x || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[teléfono]');
}
function valor(k, v) {
  if (v == null) return '';
  if (Array.isArray(v)) v = v.join(', ');
  v = String(v);
  if (CAMPOS_LIBRES.indexOf(k) >= 0) return sinDatos(v).slice(0, k === 'comentarios' ? 1200 : 160);
  return v.slice(0, 160);
}

async function leerTableroSede(s) {
  const S = SEDES[s];
  const p = await pipeline(s);
  const etapaDe = {}; p.stages.forEach(function (x, i) { etapaDe[x.id] = { i: i, n: String(x.name).trim() }; });
  const ops = [];
  for (let pagina = 1; pagina <= 5; pagina++) {
    const d = await get(s, '/opportunities/search?location_id=' + loc(s) + '&pipeline_id=' + encodeURIComponent(p.id) + '&limit=100&page=' + pagina);
    (d.opportunities || []).forEach(function (o) { ops.push(o); });
    if (!d.opportunities || d.opportunities.length < 100) break;
  }
  // Contactos recientes sin trato en el embudo (p. ej. un WhatsApp que aún no ha creado la oportunidad)
  let sueltos = [];
  try {
    const d = await get(s, '/contacts/?locationId=' + loc(s) + '&limit=100');
    const conOp = new Set(ops.map(function (o) { return o.contactId || (o.contact && o.contact.id); }));
    sueltos = (d.contacts || []).filter(function (c) { return c && c.id && !conOp.has(c.id); });
  } catch (e) { console.error('[dentalmarin] contactos', s, e.message); }

  const porId = await campos(s);
  const fichas = {};
  const ids = Array.from(new Set(ops.map(function (o) { return o.contactId || (o.contact && o.contact.id); }).filter(Boolean)));
  for (let i = 0; i < ids.length; i += 5) {
    await Promise.all(ids.slice(i, i + 5).map(function (id) {
      return get(s, '/contacts/' + encodeURIComponent(id)).then(function (d) { fichas[id] = d.contact || {}; }).catch(function () { fichas[id] = {}; });
    }));
  }
  sueltos.forEach(function (c) { fichas[c.id] = fichas[c.id] || c; });

  function datosDe(c) {
    const v = {};
    (c.customFields || []).forEach(function (x) { const k = porId[x.id]; if (CAMPOS.indexOf(k) > -1) v[k] = valor(k, x.value != null ? x.value : x.fieldValue); });
    const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase().slice(0, 40); });
    return { v: v, tags: tags, prueba: tags.indexOf('prueba') >= 0 || /prueba qualivo/i.test(String(c.firstName || '') + ' ' + String(c.lastName || '')) };
  }
  const contactos = ops.map(function (o) {
    const cid = o.contactId || (o.contact && o.contact.id), c = fichas[cid] || {};
    const x = datosDe(c), e = etapaDe[o.pipelineStageId] || { i: 0, n: 'Petición nueva' };
    return {
      id: o.id, sede: s, sedeNombre: S.nombre, contacto: cid || null, n: corto(c.firstName || (o.contact && o.contact.name) || o.name, c.lastName), nc: completo(c.firstName || (o.contact && o.contact.name) || o.name, c.lastName),
      etapa: e.i, etapaNombre: e.n, estado: o.status || 'open', propietario: o.assignedTo || null, prueba: x.prueba, etiquetas: x.tags, campos: x.v,
      valor: Number(o.monetaryValue) || 0,
      creado: Date.parse(o.createdAt || c.dateAdded) || null, cambio: Date.parse(o.lastStageChangeAt || o.updatedAt) || null
    };
  });
  const sinEmbudo = sueltos.map(function (c) {
    const x = datosDe(c);
    return { id: c.id, sede: s, sedeNombre: S.nombre, contacto: c.id, n: corto(c.firstName || c.contactName, c.lastName), nc: completo(c.firstName || c.contactName, c.lastName), etapa: -1, etapaNombre: 'Aún sin trato en el embudo', estado: 'open', propietario: c.assignedTo || null, prueba: x.prueba, etiquetas: x.tags, campos: x.v, valor: 0, creado: Date.parse(c.dateAdded) || null, cambio: null };
  });
  return { sede: s, embudo: p.nombre, etapas: p.stages.map(function (x) { return String(x.name).trim(); }), contactos: contactos.concat(sinEmbudo) };
}

// ── Calendarios de GHL (solo lectura) ────────────────────────────────────────
// Citas de los calendarios de la subcuenta entre desdeMs y hastaMs. Si aún no hay calendarios, lista vacía.
// Solo devuelve lo necesario: contacto, inicio, estado y título (sin datos de contacto).
async function leerCitasCalendario(s, desdeMs, hastaMs) {
  let d;
  try { d = await get(s, '/calendars/?locationId=' + loc(s)); } catch (e) { if (/→ 404$/.test(e.message)) return []; throw e; }
  const cals = (d.calendars || []).filter(function (c) { return c && c.id && c.isActive !== false; });
  const citas = [];
  for (const cal of cals) {
    const e = await get(s, '/calendars/events?locationId=' + loc(s) + '&calendarId=' + encodeURIComponent(cal.id) + '&startTime=' + desdeMs + '&endTime=' + hastaMs);
    (e.events || []).forEach(function (x) {
      if (!x || x.deleted) return;
      const ini = Date.parse(x.startTime) || Number(x.startTime) || null;
      if (!ini || ini < desdeMs || ini >= hastaMs) return;
      citas.push({ id: x.id, contacto: x.contactId || null, inicio: ini, estado: String(x.appointmentStatus || x.status || '').toLowerCase(), titulo: sinDatos(String(x.title || '')).slice(0, 80), calendario: String(cal.name || '').slice(0, 60) });
    });
  }
  return citas;
}
// Nombre corto y etiquetas de un contacto de esa sede (para una cita de calendario de alguien que no está en el tablero)
async function fichaCorta(s, contactId) {
  const c = await contactoDeSede(s, contactId);
  const porId = await campos(s);
  const v = {};
  (c.customFields || []).forEach(function (x) { const k = porId[x.id]; if (k === 'tratamiento') v[k] = valor(k, x.value != null ? x.value : x.fieldValue); });
  const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase().slice(0, 40); });
  return { n: corto(c.firstName, c.lastName), campos: v, etiquetas: tags, prueba: tags.indexOf('prueba') >= 0 };
}

// ── Conversaciones (solo lectura) ────────────────────────────────────────────
// Necesita los permisos conversations.readonly y conversations/message.readonly en cada integración privada.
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
function textoPlano(x) {
  return String(x || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
}

async function leerConversacionesSede(s) {
  const d = await get(s, '/conversations/search?locationId=' + loc(s) + '&limit=100&sort=desc&sortBy=last_message_date', '2021-04-15');
  return (d.conversations || []).map(function (c) {
    const tags = (c.tags || []).map(String);
    return {
      id: c.id, sede: s, sedeNombre: SEDES[s].nombre, contacto: c.contactId || null, n: corto(c.contactName || c.fullName || ''), canal: canal(c.lastMessageType) || canal(c.type) || '',
      ultimo: sinDatos(textoPlano(c.lastMessageBody || '')).slice(0, 140), direccion: c.lastMessageDirection || '',
      cuando: Number(c.lastMessageDate) || Date.parse(c.lastMessageDate) || Number(c.dateUpdated) || null,
      tags: tags.map(function (t) { return t.toLowerCase(); }), noLeidos: Number(c.unreadCount) || 0,
      prueba: tags.some(function (t) { return /^prueba$/i.test(t); }) || /prueba qualivo/i.test(String(c.contactName || c.fullName || ''))
    };
  });
}

function quien(m) {
  if (m.direction !== 'outbound') return null;
  const src = String(m.source || '').toLowerCase();
  if (/workflow|campaign|bulk|trigger/.test(src)) return 'Automático';
  if (/\bai\b|bot|assistant|conversation_ai|agent/.test(src) || (m.meta && (m.meta.ai || m.meta.isAi))) return 'Automático';
  if (m.userId) return (cacheUsuarios && cacheUsuarios.nombres[m.userId]) || 'Persona del equipo';
  if (m.workflowId) return 'Automático';
  // «api» sin workflow es lo que el equipo escribe desde el móvil de la clínica (lo sincroniza Wazzap) o desde el panel
  if (src === 'api') return 'Equipo';
  if (src === 'app') return 'Persona del equipo';
  return src ? src : null;
}

async function leerMensajes(s, id) {
  if (!ID_OK.test(String(id || ''))) throw new Error('Conversación no válida');
  const d = await get(s, '/conversations/' + encodeURIComponent(id) + '/messages?limit=100', '2021-04-15');
  const ms = (d.messages && d.messages.messages) || d.messages || [];
  return (Array.isArray(ms) ? ms : []).map(function (m) {
    const tipo = String(m.messageType || '');
    const actividad = /ACTIVITY|NO_SHOW/.test(tipo) || m.type === 28 || m.type === 25;
    // Solo se mandan estos campos: nunca from/to/phone/email ni los adjuntos con datos de contacto
    return {
      id: m.id, cuando: Date.parse(m.dateAdded) || null, dir: actividad ? 'sistema' : (m.direction === 'outbound' ? 'sale' : 'entra'),
      canal: canal(tipo), texto: textoPlano(m.body || (m.meta && m.meta.email && m.meta.email.subject) || '').slice(0, 4000),
      quien: actividad ? null : quien(m), estado: m.status || '', adjuntos: (m.attachments || []).length
    };
  }).sort(function (a, b) { return (a.cuando || 0) - (b.cuando || 0); });
}

async function leerConversaciones() {
  const r = await Promise.all(sedesConfiguradas().map(function (s) {
    return leerConversacionesSede(s).then(function (l) { return { l: l }; }, function (e) { return { l: [], error: e.message }; });
  }));
  const errores = r.filter(function (x) { return x.error; });
  if (errores.length && errores.length === r.length) throw new Error(errores[0].error);
  return r.reduce(function (a, x) { return a.concat(x.l); }, []).sort(function (a, b) { return (b.cuando || 0) - (a.cuando || 0); });
}

// Tablero de una sede con los mensajes de cada persona (para la ficha y el apartado Conversaciones)
async function leerTableroCompletoSede(s) {
  const t = await leerTableroSede(s);
  try { await usuarios(); } catch (e) { /* sin nombres de usuario: sigue */ }
  let convs = [];
  try { convs = await leerConversacionesSede(s); t.totalConversaciones = convs.length; } catch (e) { t.avisoConversaciones = /→ 401/.test(e.message) ? 'La integración de GHL de ' + SEDES[s].nombre + ' no tiene permiso para leer conversaciones (conversations.readonly y conversations/message.readonly).' : 'No se han podido leer las conversaciones de ' + SEDES[s].nombre + '.'; }
  const porContacto = {};
  convs.forEach(function (c) { if (c.contacto && !porContacto[c.contacto]) porContacto[c.contacto] = c; });
  // Las 60 conversaciones más recientes de la sede (las de prueba, siempre)
  const objetivo = t.contactos.filter(function (c) { return c.contacto && porContacto[c.contacto]; })
    .sort(function (a, b) { return (b.prueba ? 1 : 0) - (a.prueba ? 1 : 0) || (porContacto[b.contacto].cuando || 0) - (porContacto[a.contacto].cuando || 0); })
    .slice(0, 60);
  for (let i = 0; i < objetivo.length; i += 5) {
    await Promise.all(objetivo.slice(i, i + 5).map(function (c) {
      const cv = porContacto[c.contacto];
      c.conversacion = cv.id; c.noLeidos = cv.noLeidos;
      return leerMensajes(s, cv.id).then(function (ms) { c.mensajes = ms; }).catch(function () { c.mensajes = []; });
    }));
  }
  return t;
}

// Las dos sedes juntas. Si una falla, se enseña la otra con un aviso.
async function leerTableroCompleto() {
  const lista = sedesConfiguradas();
  const r = await Promise.all(lista.map(function (s) {
    return leerTableroCompletoSede(s).then(function (t) { return t; }, function (e) { console.error('[dentalmarin] tablero', s, e.message); return { sede: s, error: e.message }; });
  }));
  const buenas = r.filter(function (x) { return !x.error; });
  if (!buenas.length) throw new Error(r.length ? r[0].error : 'Sin sedes configuradas');
  // Etapas en el orden de la primera sede; si la otra tuviera alguna distinta, va al final
  const etapas = [];
  buenas.forEach(function (t) { t.etapas.forEach(function (n) { if (etapas.indexOf(n) < 0) etapas.push(n); }); });
  const avisos = [];
  ORDEN_SEDES.forEach(function (s) {
    const x = r.filter(function (y) { return y.sede === s; })[0];
    if (!x) avisos.push('Falta conectar la subcuenta de ' + SEDES[s].nombre + ' (' + SEDES[s].envKey + ' y ' + SEDES[s].envLoc + ').');
    else if (x.error) avisos.push('No se ha podido leer ' + SEDES[s].nombre + (/→ 40[13]/.test(x.error) ? ': la integración de GHL no tiene permiso.' : ' ahora mismo.'));
    else if (x.avisoConversaciones) avisos.push(x.avisoConversaciones);
  });
  return {
    generado: Date.now(), fuente: 'ghl', embudo: 'Marín Clínica Dental', etapas: etapas,
    sedes: ORDEN_SEDES.map(function (s) { const x = r.filter(function (y) { return y.sede === s; })[0]; return { id: s, nombre: SEDES[s].nombre, ok: !!(x && !x.error), embudo: x && !x.error ? x.embudo : null }; }),
    totalConversaciones: buenas.reduce(function (a, t) { return a + (t.totalConversaciones || 0); }, 0),
    avisos: avisos,
    contactos: buenas.reduce(function (a, t) { return a.concat(t.contactos); }, [])
  };
}

module.exports = {
  SEDES: SEDES, ORDEN_SEDES: ORDEN_SEDES, sede: sede, configurada: configurada, sedeConfigurada: sedeConfigurada, sedesConfiguradas: sedesConfiguradas,
  leerTableroCompleto: leerTableroCompleto, leerTableroSede: leerTableroSede, leerConversaciones: leerConversaciones, leerMensajes: leerMensajes,
  moverTrato: moverTrato, enviarWhatsApp: enviarWhatsApp, recepcion: recepcion, ETAPA_RECEPCION: ETAPA_RECEPCION, automatico: automatico, contextoSugerencia: contextoSugerencia, leerCitasCalendario: leerCitasCalendario, fichaCorta: fichaCorta, usuarios: usuarios, usuariosConEmail: usuariosConEmail,
  _interno: { hoyMadrid: hoyMadrid, tratoDeContacto: tratoDeContacto, corto: corto, sinDatos: sinDatos, valor: valor, quien: quien, limpiarCache: function () { cacheCampos = {}; cachePipeline = {}; cacheUsuarios = null; } }
};
