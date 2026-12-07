// CANCOMAR: ESCRITURA en su subcuenta de GoHighLevel para los receptores de la web
// (api/cancomar-web.js, formularios de Elementor, y api/cancomar-pedido.js, pedidos de WooCommerce).
// La lectura para Intelligence sigue en api/_cancomar-ghl.js, que es solo GET.
//
// Qué escribe: contactos (crear o actualizar, sin duplicar), etiquetas, campos, notas y tratos del embudo
// «CANCOMAR · Formación marítima». Nunca borra nada ni envía mensajes.
// Sin la etiqueta «prueba»: los workflows de la subcuenta solo actúan sobre contactos con «prueba»
// (bloque «¿Prueba?» de chrome-workflows.md y chrome-v2.md), así que nada de lo que entra por aquí recibe mensajes.
//
// Variables: CANCOMAR_GHL_API_KEY · CANCOMAR_GHL_LOCATION_ID · CANCOMAR_GHL_PIPELINE_ID (opcional)

const GHL = 'https://services.leadconnectorhq.com';
const VERSION = '2021-07-28';
const PIPELINE_POR_DEFECTO = 'ZnE9VAi5B95eI8RH0DzV';
const CACHE_MS = 10 * 60 * 1000;

let cacheCampos = null, cachePipeline = null;

function configurada() { return !!(process.env.CANCOMAR_GHL_API_KEY && process.env.CANCOMAR_GHL_LOCATION_ID); }
const locId = function () { return process.env.CANCOMAR_GHL_LOCATION_ID; };
const loc = function () { return encodeURIComponent(locId()); };

async function ghl(metodo, ruta, cuerpo) {
  for (let intento = 0; ; intento++) {
    const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 12000);
    let r;
    try {
      r = await fetch(GHL + ruta, {
        method: metodo, signal: ctl.signal, body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: VERSION, 'Content-Type': 'application/json', Accept: 'application/json' }
      });
    } finally { clearTimeout(t); }
    // GHL deja 100 llamadas cada 10 segundos: si nos pasamos, esperar y repetir (máximo 3 veces)
    if (r.status === 429 && intento < 3) { await new Promise(function (ok) { setTimeout(ok, 1200 * (intento + 1)); }); continue; }
    const txt = await r.text();
    if (!r.ok) throw new Error('GHL ' + metodo + ' ' + ruta.split('?')[0] + ' → ' + r.status + ' ' + txt.slice(0, 300));
    return txt ? JSON.parse(txt) : {};
  }
}

// Campos personalizados del contacto: clave («curso») → id, y su tipo
async function campos() {
  if (cacheCampos && Date.now() - cacheCampos.t < CACHE_MS) return cacheCampos;
  const d = await ghl('GET', '/locations/' + loc() + '/customFields?model=contact');
  const m = { t: Date.now(), porClave: {}, porId: {} };
  (d.customFields || []).forEach(function (f) { const k = String(f.fieldKey || '').replace(/^contact\./, ''); m.porClave[k] = f.id; m.porId[f.id] = k; });
  cacheCampos = m;
  return m;
}

// El embudo con sus etapas ordenadas por posición. Se leen por API porque el cliente las va a renombrar.
async function pipeline() {
  if (cachePipeline && Date.now() - cachePipeline.t < CACHE_MS) return cachePipeline;
  const id = process.env.CANCOMAR_GHL_PIPELINE_ID || PIPELINE_POR_DEFECTO;
  const d = await ghl('GET', '/opportunities/pipelines?locationId=' + loc());
  const p = (d.pipelines || []).filter(function (x) { return x.id === id; })[0];
  if (!p) throw new Error('No encuentro el embudo «CANCOMAR · Formación marítima» en la subcuenta');
  const stages = (p.stages || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); });
  cachePipeline = { t: Date.now(), id: p.id, nombre: p.name, stages: stages };
  return cachePipeline;
}
function posicion(p, stageId) {
  for (let i = 0; i < p.stages.length; i++) if (p.stages[i].id === stageId) return i;
  return -1;
}
// Primera etapa cuyo nombre case con alguno de los patrones, en el orden de los patrones
function etapaPorNombre(p, patrones) {
  for (const re of patrones) {
    const s = p.stages.filter(function (x) { return re.test(String(x.name || '')); })[0];
    if (s) return s;
  }
  return null;
}

// ¿Ya está en la subcuenta? Primero por email y, si no, por teléfono. Devuelve la ficha completa o null.
async function buscarContacto(email, telefono) {
  const pruebas = [];
  if (email) pruebas.push('&email=' + encodeURIComponent(email));
  if (telefono) pruebas.push('&number=' + encodeURIComponent(telefono));
  for (const q of pruebas) {
    const d = await ghl('GET', '/contacts/search/duplicate?locationId=' + loc() + q);
    if (d && d.contact && d.contact.id) {
      try { const c = await ghl('GET', '/contacts/' + d.contact.id); if (c && c.contact) return c.contact; } catch (e) { /* vale la del buscador */ }
      return d.contact;
    }
  }
  return null;
}

function valorCampo(contacto, idCampo) {
  const x = (contacto && contacto.customFields || []).filter(function (c) { return c.id === idCampo; })[0];
  if (!x) return '';
  const v = x.value != null ? x.value : x.fieldValue;
  return v == null ? '' : v;
}

// Crea o actualiza el contacto. datos: { nombre, apellidos, email, telefono, source, campos: {clave: valor},
// soloSiVacio: [claves que no se pisan si ya tienen valor], anexar: {clave: texto que se pone delante del que había} }
// Si ya existía, no se cambian su nombre, email ni teléfono (solo se rellenan si estaban vacíos).
async function guardarContacto(datos, previo) {
  const ids = (await campos()).porClave;
  const customFields = [];
  const faltan = [];
  Object.keys(datos.campos || {}).forEach(function (k) {
    let v = datos.campos[k];
    if (v === '' || v == null) return;
    if (!ids[k]) { faltan.push(k); return; }
    if (previo && (datos.soloSiVacio || []).indexOf(k) > -1 && String(valorCampo(previo, ids[k])).trim()) return;
    if (previo && datos.anexar && datos.anexar[k]) {
      const antes = String(valorCampo(previo, ids[k]) || '').trim();
      if (antes && antes.indexOf(String(v)) === -1) v = String(v) + '\n\n' + antes;
      v = String(v).slice(0, 4000);
    }
    customFields.push({ id: ids[k], field_value: v });
  });
  if (faltan.length) console.error('[cancomar-escribe] Campos que no existen en la subcuenta:', faltan.join(', '));

  if (previo) {
    const cambio = { customFields: customFields };
    if (datos.email && !previo.email) cambio.email = datos.email;
    if (datos.telefono && !previo.phone) cambio.phone = datos.telefono;
    if (datos.nombre && !previo.firstName) { cambio.firstName = datos.nombre; if (datos.apellidos && !previo.lastName) cambio.lastName = datos.apellidos; }
    await ghl('PUT', '/contacts/' + previo.id, cambio);
    return { id: previo.id, nuevo: false };
  }
  // Sin «tags» en el upsert: si GHL casara con un contacto existente, sustituiría sus etiquetas. Se suman después.
  const up = await ghl('POST', '/contacts/upsert', {
    locationId: locId(), firstName: datos.nombre || undefined, lastName: datos.apellidos || undefined,
    email: datos.email || undefined, phone: datos.telefono || undefined, source: datos.source, customFields: customFields
  });
  const id = up && up.contact && up.contact.id;
  if (!id) throw new Error('upsert sin id');
  return { id: id, nuevo: up.new !== false };
}

async function etiquetar(contactId, tags) {
  if (tags && tags.length) await ghl('POST', '/contacts/' + contactId + '/tags', { tags: tags });
}
async function nota(contactId, texto) {
  return ghl('POST', '/contacts/' + contactId + '/notes', { body: String(texto).slice(0, 5000) });
}
async function notas(contactId) {
  const d = await ghl('GET', '/contacts/' + contactId + '/notes');
  return (d.notes || []).map(function (n) { return String(n.body || ''); });
}

// Tratos del contacto en el embudo de CANCOMAR (abiertos primero)
async function tratosDe(contactId) {
  const p = await pipeline();
  const d = await ghl('GET', '/opportunities/search?location_id=' + loc() + '&pipeline_id=' + p.id + '&contact_id=' + encodeURIComponent(contactId) + '&limit=20');
  const ops = (d.opportunities || []).filter(function (o) { return (o.contactId || (o.contact && o.contact.id)) === contactId && (!o.pipelineId || o.pipelineId === p.id); });
  return ops.sort(function (a, b) { return (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1); });
}
async function crearTrato(contactId, stageId, nombre, valor) {
  const p = await pipeline();
  const cuerpo = { locationId: locId(), pipelineId: p.id, pipelineStageId: stageId, contactId: contactId, status: 'open', name: nombre };
  if (valor) cuerpo.monetaryValue = valor;
  const d = await ghl('POST', '/opportunities/', cuerpo);
  return (d && (d.opportunity || d)) || {};
}
// Crea el trato o, si GHL dice que el contacto ya tiene uno (400 OPPORTUNITY_NO_DUPLICATE con meta.existingId),
// devuelve ese. Hace falta porque el buscador de tratos tarda 1-3 s en ver uno recién creado (medido el 7-dic):
// dos envíos seguidos no lo encuentran por búsqueda, pero GHL sí rechaza el duplicado.
async function crearOTomarTrato(contactId, stageId, nombre, valor) {
  try { return { creado: true, trato: await crearTrato(contactId, stageId, nombre, valor) }; } catch (e) {
    const m = String(e.message).match(/"existingId"\s*:\s*"([^"]+)"/);
    if (!m) throw e;
    const d = await ghl('GET', '/opportunities/' + m[1]);
    return { creado: false, trato: (d && (d.opportunity || d)) || { id: m[1] } };
  }
}
async function cambiarTrato(id, cambio) {
  return ghl('PUT', '/opportunities/' + id, cambio);
}

function ahoraMadrid() {
  return new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short' });
}
function hoyMadrid() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' }); // AAAA-MM-DD
}

// Lo que Vercel ofrece para terminar trabajo después de responder (waitUntil de @vercel/functions,
// sin la dependencia; igual que api/_enriquecer.js). Fuera de Vercel devuelve false y se espera.
function enSegundoPlano(promesa) {
  try {
    const ctx = globalThis[Symbol.for('@vercel/request-context')];
    const w = ctx && typeof ctx.get === 'function' && (ctx.get() || {}).waitUntil;
    if (typeof w === 'function') { w(promesa); return true; }
  } catch (e) { /* sin contexto de Vercel */ }
  return false;
}

// Cuerpo crudo (Buffer), sin el parseo de Vercel (cada receptor lleva config.api.bodyParser = false)
function cuerpoCrudo(req) {
  if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(Buffer.from(req.body, 'utf8'));
  return new Promise(function (ok, ko) {
    const trozos = []; let total = 0;
    req.on('data', function (c) { total += c.length; if (total <= 1024 * 1024) trozos.push(Buffer.isBuffer(c) ? c : Buffer.from(c)); });
    req.on('end', function () { ok(Buffer.concat(trozos)); });
    req.on('error', ko);
  });
}

// Teléfono a formato internacional: 9 cifras españolas → +34…; si ya trae prefijo, se respeta.
function normalizarTelefono(t) {
  let s = String(t || '').trim();
  if (!s) return '';
  const mas = /^\s*(\+|00)/.test(s);
  s = s.replace(/\D/g, '');
  if (mas && s.indexOf('00') === 0) s = s.slice(2);
  if (s.length < 9 || s.length > 15) return '';
  if (!mas && s.length === 9 && /^[6789]/.test(s)) return '+34' + s;
  if (!mas && s.length === 11 && s.indexOf('34') === 0) return '+' + s;
  return mas ? '+' + s : (s.length === 9 ? '+34' + s : '+' + s);
}
function normalizarEmail(e) {
  const s = String(e || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : '';
}

module.exports = {
  configurada: configurada, ghl: ghl, campos: campos, pipeline: pipeline, posicion: posicion, etapaPorNombre: etapaPorNombre,
  buscarContacto: buscarContacto, guardarContacto: guardarContacto, valorCampo: valorCampo, etiquetar: etiquetar,
  nota: nota, notas: notas, tratosDe: tratosDe, crearTrato: crearTrato, crearOTomarTrato: crearOTomarTrato, cambiarTrato: cambiarTrato,
  ahoraMadrid: ahoraMadrid, hoyMadrid: hoyMadrid, enSegundoPlano: enSegundoPlano, cuerpoCrudo: cuerpoCrudo,
  normalizarTelefono: normalizarTelefono, normalizarEmail: normalizarEmail,
  _reiniciar: function () { cacheCampos = null; cachePipeline = null; }
};
