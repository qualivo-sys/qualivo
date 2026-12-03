// CANCOMAR (centro de formación marítima, Avilés): lectura de su subcuenta de GoHighLevel para
// api/intelligence-cancomar.js. SOLO LECTURA: aquí solo hay llamadas GET.
//
// Variables: CANCOMAR_GHL_API_KEY (token privado de la subcuenta) · CANCOMAR_GHL_LOCATION_ID
//            CANCOMAR_GHL_PIPELINE_ID (opcional; por defecto, el embudo «CANCOMAR · Formación marítima»)
// Nunca devuelve teléfonos ni emails: el nombre sale como «Nombre I.».

const GHL = 'https://services.leadconnectorhq.com';
const VERSION = '2021-07-28';
const PIPELINE_POR_DEFECTO = 'ZnE9VAi5B95eI8RH0DzV';
const CAMPOS = ['curso', 'curso_familia', 'convocatoria', 'situacion', 'certificado_caduca', 'origen', 'estado_titulo', 'importe', 'importe_pagado'];

let cacheCampos = null, cachePipeline = null;

function configurada() { return !!(process.env.CANCOMAR_GHL_API_KEY && process.env.CANCOMAR_GHL_LOCATION_ID); }
const loc = function () { return encodeURIComponent(process.env.CANCOMAR_GHL_LOCATION_ID); };

async function get(ruta) {
  for (let intento = 0; ; intento++) {
    const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 12000);
    let r;
    try {
      r = await fetch(GHL + ruta, { method: 'GET', signal: ctl.signal, headers: { Authorization: 'Bearer ' + process.env.CANCOMAR_GHL_API_KEY, Version: VERSION, Accept: 'application/json' } });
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
      id: o.id, n: corto(c.firstName || (o.contact && o.contact.name) || o.name, c.lastName), etapa: e.i, etapaNombre: e.n,
      estado: o.status || 'open', prueba: x.prueba, etiquetas: x.tags, campos: x.v,
      creado: Date.parse(o.createdAt || c.dateAdded) || null, cambio: Date.parse(o.lastStageChangeAt || o.updatedAt) || null
    };
  });
  const sinEmbudo = sueltos.map(function (c) {
    const x = datosDe(c);
    return { id: c.id, n: corto(c.firstName || c.contactName, c.lastName), etapa: -1, etapaNombre: 'Aún sin oportunidad en el embudo', estado: 'open', prueba: x.prueba, etiquetas: x.tags, campos: x.v, creado: Date.parse(c.dateAdded) || null, cambio: null };
  });
  return { generado: Date.now(), fuente: 'ghl', embudo: p.nombre, etapas: p.stages.map(function (s) { return s.name; }), contactos: contactos.concat(sinEmbudo) };
}

module.exports = { configurada: configurada, leerTablero: leerTablero };
