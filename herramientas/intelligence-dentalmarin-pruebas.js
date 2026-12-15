process.env.DENTALMARIN_META_CUENTA_AGENCIA = ''; // las pruebas simulan solo la cuenta nueva
// Pruebas SIN RED del panel privado de Marín Clínica Dental (api/intelligence-dentalmarin.js y api/_dentalmarin-ghl.js):
// contraseña general y personales, las dos sedes juntas, que cada acción use el token y la location de SU sede,
// el límite de envíos por sede, que nunca salgan teléfonos ni emails y que sin usuarios no se rompa.
// Acciones de recepción (cita, quitar-cita, novino, vino, presupuesto, aceptado): qué escriben, con qué token, que no retroceden etapas y sus límites.
// Vista Campañas (api/_dentalmarin-meta.js): Meta simulado con datos, a cero y con error de permisos, y los cálculos.
//   node herramientas/intelligence-dentalmarin-pruebas.js
// fetch está sustituido por un GHL simulado con dos subcuentas y un Meta simulado (datos inventados).
// Si algo llama a otra URL, falla. A Meta solo se le puede hacer GET.

const assert = require('assert');

// ── Entorno ──────────────────────────────────────────────────────────────────
const ENV = {
  INTELLIGENCE_CLAVE_DENTALMARIN: 'clave-general-de-prueba',
  DENTALMARIN_GHL_API_KEY: 'tok-patraix', DENTALMARIN_GHL_LOCATION_ID: 'LOCPATRAIX0001',
  DENTALMARIN_TORRENT_GHL_API_KEY: 'tok-torrent', DENTALMARIN_TORRENT_GHL_LOCATION_ID: 'LOCTORRENT0001'
};
function ponerEnv(sin) { Object.keys(ENV).forEach(function (k) { if ((sin || []).indexOf(k) >= 0) delete process.env[k]; else process.env[k] = ENV[k]; }); }

// ── GHL simulado ─────────────────────────────────────────────────────────────
const ETAPAS = ['Petición nueva', 'Contactado', 'Cita agendada', 'Vino a primera visita', 'Presupuesto entregado', 'Aceptado', 'Más adelante', 'Perdido'];
function cuenta(pref, loc, pipe) {
  const f = function (k) { return pref + 'campo' + k; };
  return {
    loc: loc, pipe: pipe,
    stages: ETAPAS.map(function (n, i) { return { id: pref + 'etapa000' + i, name: n, position: i }; }),
    campos: ['tratamiento', 'sede', 'comentarios', 'interes_financiacion', 'fecha_cita', 'hora_cita', 'importe_presupuesto', 'fecha_presupuesto', 'estado_presupuesto', 'origen', 'campana', 'id_clinic']
      .map(function (k) { return { id: f(k), fieldKey: 'contact.' + k }; }),
    usuarios: [], contactos: {}, ops: {}, convs: [], mensajes: {}, f: f, rotos: false, calendarios: [], eventos: {}
  };
}
let GHL;
function nuevoGhl() {
  const P = cuenta('pa', 'LOCPATRAIX0001', '0gWtCJcpQh0XZIB9yNND');
  const T = cuenta('to', 'LOCTORRENT0001', '5RlYLvJ6DUnjViJNnQO9');
  // Patraix: una paciente con trato en «Presupuesto entregado» y un contacto suelto sin trato
  P.contactos.paContacto0001 = { id: 'paContacto0001', locationId: P.loc, firstName: 'lucía', lastName: 'Ferrer Soler', phone: '+34600111222', email: 'lucia.prueba@example.com', tags: ['prioridad-alta', 'origen-meta', 'sede-patraix'], dateAdded: '2026-12-01T10:00:00Z',
    customFields: [{ id: P.f('tratamiento'), value: 'Implantes' }, { id: P.f('sede'), value: 'Patraix' }, { id: P.f('comentarios'), value: '¿Qué te preocupa? Me falta una muela. Llamadme al 600 111 222 o a lucia.prueba@example.com' },
      { id: P.f('interes_financiacion'), value: 'Sí' }, { id: P.f('importe_presupuesto'), value: 2800 }, { id: P.f('estado_presupuesto'), value: 'Pendiente' }, { id: P.f('origen'), value: 'Meta formulario' }, { id: P.f('id_clinic'), value: 'NO-DEBE-SALIR' }] };
  P.contactos.paSuelto00001 = { id: 'paSuelto00001', locationId: P.loc, firstName: '+34 600 999 888', phone: '+34600999888', tags: ['origen-whatsapp'], dateAdded: '2026-12-10T10:00:00Z', customFields: [] };
  P.ops.paTrato000001 = { id: 'paTrato000001', locationId: P.loc, pipelineId: P.pipe, pipelineStageId: P.stages[4].id, contactId: 'paContacto0001', status: 'open', monetaryValue: 2800, createdAt: '2026-12-01T10:00:00Z', lastStageChangeAt: '2026-12-08T10:00:00Z' };
  P.convs = [{ id: 'paConversa001', contactId: 'paContacto0001', contactName: 'Lucía Ferrer', lastMessageType: 'TYPE_SMS', lastMessageBody: 'Mi otro número es 611 222 333', lastMessageDirection: 'inbound', lastMessageDate: Date.parse('2026-12-14T09:00:00Z'), tags: ['prioridad-alta'] }];
  P.mensajes.paConversa001 = [
    { id: 'm1', direction: 'inbound', body: 'Hola, quiero información de implantes', messageType: 'TYPE_SMS', dateAdded: '2026-12-01T10:05:00Z', from: '+34600111222' },
    { id: 'm2', direction: 'outbound', body: 'Hola Lucía, ¿cuándo te va bien venir?', messageType: 'TYPE_SMS', source: 'api', dateAdded: '2026-12-01T10:20:00Z', to: '+34600111222' }
  ];
  // Torrent: un paciente en «Cita agendada», con las etiquetas lejos y prueba
  T.contactos.toContacto0001 = { id: 'toContacto0001', locationId: T.loc, firstName: 'Jordi', lastName: 'Martí', phone: '+34600333444', email: 'jordi.prueba@example.com', tags: ['lejos', 'prueba', 'solo-info'], dateAdded: '2026-12-05T10:00:00Z',
    customFields: [{ id: T.f('tratamiento'), value: 'Ortodoncia' }, { id: T.f('fecha_cita'), value: '2026-12-20' }, { id: T.f('hora_cita'), value: '17:30' }, { id: T.f('origen'), value: 'WhatsApp' }] };
  T.ops.toTrato000001 = { id: 'toTrato000001', locationId: T.loc, pipelineId: T.pipe, pipelineStageId: T.stages[2].id, contactId: 'toContacto0001', status: 'open', createdAt: '2026-12-05T10:00:00Z' };
  // Trato de otro embudo de Torrent (no se debe poder mover desde el panel)
  T.ops.toOtroEmbudo01 = { id: 'toOtroEmbudo01', locationId: T.loc, pipelineId: 'OTROEMBUDO000001', pipelineStageId: 'x', contactId: 'toContacto0001', status: 'open' };
  T.convs = [{ id: 'toConversa001', contactId: 'toContacto0001', contactName: 'Jordi Martí', lastMessageType: 'TYPE_WHATSAPP', lastMessageBody: 'Vale', lastMessageDirection: 'inbound', lastMessageDate: Date.parse('2026-12-13T09:00:00Z'), tags: [] }];
  T.mensajes.toConversa001 = [{ id: 'm3', direction: 'inbound', body: 'Vale', messageType: 'TYPE_WHATSAPP', dateAdded: '2026-12-13T09:00:00Z' }];
  GHL = { tok: { 'tok-patraix': P, 'tok-torrent': T }, llamadas: [] };
}

// ── Meta simulado (cuenta publicitaria de Marín) ──────────────────────────────
const CUENTA_META = 'act_2299688984147674';
const C1 = 'MAR · C1 Primera visita · Lead', C2 = 'MAR · C2 Implantes · Lead';
let META;
function nuevoMeta(modo) {
  const ins = function (camp, conj, gasto, imp, clics, acciones, ad) {
    return Object.assign({ campaign_id: camp === C1 ? '111' : '222', campaign_name: camp, adset_id: conj.replace(/\W/g, ''), adset_name: conj, spend: String(gasto), impressions: String(imp), clicks: String(clics), cpm: imp ? String(gasto / imp * 1000) : '0', actions: acciones }, ad ? { ad_id: ad.replace(/\W/g, ''), ad_name: ad } : {});
  };
  META = {
    modo: modo || 'datos', llamadas: [],
    adset: [
      ins(C1, 'C1 · Patraix · 4 km', 300, 30000, 600, [{ action_type: 'lead', value: '20' }, { action_type: 'link_click', value: '600' }]),
      // «lead» y «onsite_conversion.lead_grouped» a la vez: no se suman
      ins(C1, 'C1 · Torrent · 4 km', 200, 25000, 400, [{ action_type: 'lead', value: '10' }, { action_type: 'onsite_conversion.lead_grouped', value: '10' }]),
      ins(C2, 'C2 · Patraix · 6 km', 150, 10000, 120, [{ action_type: 'onsite_conversion.lead_grouped', value: '5' }])
    ],
    ad: [
      ins(C1, 'C1 · Patraix · 4 km', 180, 18000, 380, [{ action_type: 'lead', value: '12' }], 'C1 · Vídeo doctor'),
      ins(C1, 'C1 · Patraix · 4 km', 120, 12000, 220, [{ action_type: 'lead', value: '8' }], 'C1 · Carrusel'),
      ins(C1, 'C1 · Torrent · 4 km', 200, 25000, 400, [{ action_type: 'lead', value: '10' }], 'C1 · Vídeo doctor'),
      ins(C2, 'C2 · Patraix · 6 km', 150, 10000, 120, [], 'C2 · Antes y después')
    ],
    adsets: [['C1 · Patraix · 4 km', C1, 'ACTIVE'], ['C1 · Torrent · 4 km', C1, 'ACTIVE'], ['C2 · Patraix · 6 km', C2, 'ACTIVE'], ['C2 · Torrent · 6 km', C2, 'PAUSED']]
  };
  if (META.modo === 'cero') { META.adset = []; META.ad = []; META.adsets.forEach(function (a) { a[2] = 'PAUSED'; }); }
}
function fetchMeta(u, op) {
  const q = u.searchParams;
  META.llamadas.push({ metodo: (op && op.method) || 'GET', ruta: u.pathname, q: q });
  if ((op && op.method || 'GET') !== 'GET') throw new Error('A Meta solo se le hace GET');
  if (META.modo === 'permisos') return respuesta(400, { error: { message: '(#200) Ad account owner has NOT grant ads_management or ads_read permission', type: 'OAuthException', code: 200 } });
  if (META.modo === 'caido') return respuesta(500, { error: { message: 'Unknown error', code: 1 } });
  if (u.pathname === '/v21.0/' + CUENTA_META + '/insights') {
    if (q.get('time_zone') !== 'Europe/Madrid') return respuesta(400, { error: { message: 'sin zona', code: 100 } });
    const tr = JSON.parse(q.get('time_range') || '{}');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tr.since) || !/^\d{4}-\d{2}-\d{2}$/.test(tr.until)) return respuesta(400, { error: { message: 'time_range', code: 100 } });
    const l = q.get('level') === 'ad' ? META.ad : META.adset;
    // Paginación: la primera página trae uno y el enlace a la siguiente
    if (!q.get('after') && l.length > 1) { const sig = new URL(u.toString()); sig.searchParams.set('after', 'p2'); return respuesta(200, { data: l.slice(0, 1), paging: { next: sig.toString() } }); }
    return respuesta(200, { data: q.get('after') ? l.slice(1) : l });
  }
  if (u.pathname === '/v21.0/' + CUENTA_META + '/adsets') {
    return respuesta(200, { data: META.adsets.map(function (a, i) { return { id: 'as' + i, name: a[0], effective_status: a[2], campaign: { id: a[1] === C1 ? '111' : '222', name: a[1], effective_status: META.modo === 'cero' ? 'PAUSED' : 'ACTIVE' } }; }) });
  }
  return respuesta(404, { error: { message: 'ruta no simulada ' + u.pathname, code: 100 } });
}

// ── Modelo simulado (API de Anthropic) ────────────────────────────────────────
let MODELO = { llamadas: [], texto: 'Hola Lucía, gracias por escribirnos 😊 ¿Te viene mejor venir mañana o tarde a la primera visita?\nAVISO: no | MOTIVO: quiere primera visita de implantes', codigo: 200 };
function fetchModelo(u, op) {
  MODELO.llamadas.push({ ruta: u.pathname, cab: op.headers, cuerpo: JSON.parse(op.body) });
  if (op.method !== 'POST' || u.pathname !== '/v1/messages') return respuesta(404, {});
  if (MODELO.codigo !== 200) return respuesta(MODELO.codigo, { error: { message: 'caído' } });
  return respuesta(200, { content: [{ type: 'text', text: MODELO.texto }] });
}

function respuesta(codigo, cuerpo) { return Promise.resolve({ ok: codigo >= 200 && codigo < 300, status: codigo, text: function () { return Promise.resolve(cuerpo == null ? '' : JSON.stringify(cuerpo)); } }); }
global.fetch = function (url, op) {
  const u = new URL(url);
  if (u.origin === 'https://graph.facebook.com') return fetchMeta(u, op);
  if (u.origin === 'https://api.anthropic.com') return fetchModelo(u, op);
  if (u.origin !== 'https://services.leadconnectorhq.com') throw new Error('Las pruebas sin red no pueden llamar a ' + u.origin);
  const tok = String(op.headers.Authorization || '').replace(/^Bearer /, '');
  const A = GHL.tok[tok];
  const metodo = op.method, ruta = u.pathname, q = u.searchParams;
  const cuerpo = op.body ? JSON.parse(op.body) : null;
  GHL.llamadas.push({ tok: tok, metodo: metodo, ruta: ruta, q: q.toString(), cuerpo: cuerpo });
  if (!A || A.rotos) return respuesta(401, { message: 'no autorizado' });
  const mia = function (l) { return l === A.loc; };
  let m;
  if (metodo === 'GET' && ruta === '/locations/' + A.loc + '/customFields') return respuesta(200, { customFields: A.campos });
  if (metodo === 'GET' && ruta === '/opportunities/pipelines') return mia(q.get('locationId')) ? respuesta(200, { pipelines: [{ id: A.pipe, name: 'Embudo', stages: A.stages.slice().reverse() }, { id: 'OTROEMBUDO000001', name: 'Otro', stages: [] }] }) : respuesta(403, {});
  if (metodo === 'GET' && ruta === '/opportunities/search') {
    if (!mia(q.get('location_id'))) return respuesta(403, {});
    return respuesta(200, { opportunities: Object.keys(A.ops).map(function (k) { return A.ops[k]; }).filter(function (o) { return o.pipelineId === q.get('pipeline_id') && (!q.get('contact_id') || o.contactId === q.get('contact_id')); }) });
  }
  if ((m = ruta.match(/^\/opportunities\/([A-Za-z0-9]+)$/))) {
    const o = A.ops[m[1]];
    if (!o) return respuesta(404, {});
    if (metodo === 'GET') return respuesta(200, { opportunity: o });
    if (metodo === 'PUT') {
      if (A.sinPermisoTratos) return respuesta(403, {});
      if (A.sinWon && cuerpo.status === 'won') return respuesta(422, { message: 'status no permitido' });
      Object.assign(o, cuerpo); return respuesta(200, { opportunity: o });
    }
  }
  if (metodo === 'GET' && ruta === '/contacts/') return mia(q.get('locationId')) ? respuesta(200, { contacts: Object.keys(A.contactos).map(function (k) { return A.contactos[k]; }).filter(function (c) { return !c.oculto; }) }) : respuesta(403, {});
  if (metodo === 'GET' && ruta === '/calendars/') { if (!mia(q.get('locationId'))) return respuesta(403, {}); if (A.sinPermisoCalendarios) return respuesta(403, {}); return respuesta(200, { calendars: A.calendarios }); }
  if (metodo === 'GET' && ruta === '/calendars/events') {
    if (!mia(q.get('locationId')) || !/^\d+$/.test(q.get('startTime')) || !/^\d+$/.test(q.get('endTime'))) return respuesta(422, {});
    const ini = Number(q.get('startTime')), fin = Number(q.get('endTime'));
    return respuesta(200, { events: (A.eventos[q.get('calendarId')] || []).filter(function (e) { const t = Date.parse(e.startTime); return t >= ini && t <= fin; }) });
  }
  if (metodo === 'PUT' && (m = ruta.match(/^\/contacts\/([A-Za-z0-9]+)$/))) {
    const c = A.contactos[m[1]];
    if (!c) return respuesta(400, { message: 'no existe' });
    if (A.sinPermisoCampos) return respuesta(403, {});
    (cuerpo.customFields || []).forEach(function (x) {
      if (!A.campos.some(function (f) { return f.id === x.id; })) throw new Error('campo inexistente ' + x.id);
      c.customFields = (c.customFields || []).filter(function (y) { return y.id !== x.id; }).concat(x.field_value === '' ? [] : [{ id: x.id, value: x.field_value }]);
    });
    return respuesta(200, { contact: c });
  }
  if (metodo === 'GET' && (m = ruta.match(/^\/contacts\/([A-Za-z0-9]+)$/))) { const c = A.contactos[m[1]]; return c ? respuesta(200, { contact: c }) : respuesta(400, { message: 'no existe' }); }
  if (metodo === 'GET' && ruta === '/users/') return mia(q.get('locationId')) ? respuesta(200, { users: A.usuarios }) : respuesta(403, {});
  if (metodo === 'GET' && ruta === '/conversations/search') {
    if (!mia(q.get('locationId'))) return respuesta(403, {});
    return respuesta(200, { conversations: A.convs.filter(function (c) { return !q.get('contactId') || c.contactId === q.get('contactId'); }) });
  }
  if (metodo === 'GET' && (m = ruta.match(/^\/conversations\/([A-Za-z0-9]+)\/messages$/))) { const l = A.mensajes[m[1]]; return l ? respuesta(200, { messages: { messages: l } }) : respuesta(404, {}); }
  if ((m = ruta.match(/^\/contacts\/([A-Za-z0-9]+)\/tags$/)) && (metodo === 'POST' || metodo === 'DELETE')) {
    const c = A.contactos[m[1]];
    if (!c) return respuesta(400, { message: 'no existe' });
    if (A.sinPermisoEtiquetas) return respuesta(403, {});
    if (metodo === 'POST') cuerpo.tags.forEach(function (t) { if (c.tags.indexOf(t) < 0) c.tags.push(t); });
    else c.tags = c.tags.filter(function (t) { return cuerpo.tags.indexOf(t) < 0; });
    return respuesta(200, { tags: c.tags });
  }
  if (metodo === 'POST' && ruta === '/conversations/messages') {
    if (A.sinPermisoEnviar) return respuesta(401, {});
    const c = A.contactos[cuerpo.contactId];
    return c ? respuesta(201, { messageId: 'msg' + GHL.llamadas.length }) : respuesta(400, {});
  }
  return respuesta(404, { message: 'ruta no simulada: ' + metodo + ' ' + ruta });
};

// ── Utilidades ───────────────────────────────────────────────────────────────
function cargarModulos() {
  Object.keys(require.cache).forEach(function (k) { if (/api[\\/](intelligence-dentalmarin|_dentalmarin-ghl|_dentalmarin-meta|_dentalmarin-sugerir|_dentalmarin-agenda|_intel-sesion)\.js$/.test(k)) delete require.cache[k]; });
  return { H: require('../api/intelligence-dentalmarin.js'), G: require('../api/_dentalmarin-ghl.js'), MT: require('../api/_dentalmarin-meta.js') };
}
let ipN = 0;
function req(metodo, accion, cuerpo, cookies, extra) {
  return { method: metodo, query: Object.assign({ accion: accion }, extra || {}), body: cuerpo || {}, headers: { cookie: cookies || '', 'x-forwarded-for': '10.0.0.' + (++ipN % 250) } };
}
function res() {
  const o = { codigo: 0, cuerpo: null, cab: {} };
  o.setHeader = function (k, v) { o.cab[k] = v; };
  o.status = function (c) { o.codigo = c; return o; };
  o.json = function (j) { o.cuerpo = j; return o; };
  return o;
}
async function llamar(H, metodo, accion, cuerpo, cookies, extra) { const r = res(); await H(req(metodo, accion, cuerpo, cookies, extra), r); return r; }
// De Set-Cookie a la cabecera Cookie (solo las que no se borran)
function galletas(r) { return [].concat(r.cab['Set-Cookie'] || []).filter(function (c) { return !/Max-Age=0/.test(c); }).map(function (c) { return c.split(';')[0]; }).join('; '); }
async function entrarAdmin(H) { const r = await llamar(H, 'POST', 'entrar', { clave: ENV.INTELLIGENCE_CLAVE_DENTALMARIN }); assert.strictEqual(r.codigo, 200); return galletas(r); }

const META_ENV = ['DENTALMARIN_META_TOKEN', 'META_ADS_TOKEN', 'META_LEADFORM_TOKEN', 'ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL', 'ANTHROPIC_WORKSPACE_ID'];
// Pacientes de Meta en el CRM (relativos a hoy). etapa: índice en ETAPAS
const DIA = 86400000;
function pacienteMeta(A, id, o) {
  const cid = A === GHL.tok['tok-patraix'] ? 'pa' : 'to';
  const contactId = cid + 'Meta' + id;
  const cf = [{ id: A.f('tratamiento'), value: o.tratamiento || 'Primera visita' }];
  if (o.campana) cf.push({ id: A.f('campana'), value: o.campana });
  if (o.importe) cf.push({ id: A.f('importe_presupuesto'), value: o.importe });
  if (o.fecha) cf.push({ id: A.f('fecha_cita'), value: o.fecha });
  if (!A.contactos[contactId]) A.contactos[contactId] = { id: contactId, locationId: A.loc, firstName: 'Paciente', lastName: id, phone: '+3466600' + id, email: id + '@example.com', tags: ['origen-meta'].concat(o.tags || []), dateAdded: new Date(Date.now() - (o.hace || 2) * DIA).toISOString(), customFields: cf };
  const opId = cid + 'Op' + id + (o.op || '');
  A.ops[opId] = { id: opId, locationId: A.loc, pipelineId: A.pipe, pipelineStageId: A.stages[o.etapa].id, contactId: contactId, status: o.estado || 'open', createdAt: new Date(Date.now() - (o.hace || 2) * DIA).toISOString() };
}
function crmMarin() {
  const P = GHL.tok['tok-patraix'], T = GHL.tok['tok-torrent'];
  pacienteMeta(P, '0001', { campana: C1, etapa: 5, tags: ['prioridad-alta'] });               // aceptó
  pacienteMeta(P, '0001', { campana: C1, etapa: 0, op: 'b' });                                // mismo contacto, otro trato: cuenta una vez
  pacienteMeta(P, '0002', { campana: 'mar · c1 primera visita · lead', etapa: 3, tags: ['solo-info'] }); // vino (nombre escrito distinto)
  pacienteMeta(P, '0003', { campana: C1, etapa: 1, tags: ['lejos'] });                         // contactado
  pacienteMeta(P, '0004', { campana: C1, etapa: 7, importe: 3200 });                           // perdido tras el presupuesto
  pacienteMeta(P, '0005', { campana: C1, etapa: 5, tags: ['prueba'] });                        // prueba: aparte
  pacienteMeta(P, '0006', { campana: C1, etapa: 5, hace: 40 });                                // fuera de 30 días
  pacienteMeta(P, '0007', { campana: C2, etapa: 2, tags: ['prioridad-alta'], tratamiento: 'Implantes' }); // cita
  pacienteMeta(T, '0008', { campana: C1, etapa: 2 });                                          // Torrent: cita
  // La paciente de siempre de Patraix (origen-meta, sin campaña en la ficha), reciente
  P.ops.paTrato000001.createdAt = new Date(Date.now() - 3 * DIA).toISOString();
}

let ok = 0;
async function prueba(nombre, fn) {
  try { nuevoGhl(); nuevoMeta(); ponerEnv(); META_ENV.forEach(function (k) { delete process.env[k]; }); await fn(); ok++; console.log('✔', nombre); } catch (e) { console.error('✘', nombre, '\n ', e.stack); process.exitCode = 1; }
}

(async function () {
  await prueba('sin contraseña configurada → 503; sin sesión → 401', async function () {
    ponerEnv(['INTELLIGENCE_CLAVE_DENTALMARIN']);
    let x = cargarModulos();
    assert.strictEqual((await llamar(x.H, 'GET', 'tablero')).codigo, 503);
    ponerEnv(); x = cargarModulos();
    assert.strictEqual((await llamar(x.H, 'GET', 'tablero')).codigo, 401);
  });

  await prueba('entrar: contraseña mal → 401; bien → cookie qi_dentalmarin (y borra la personal)', async function () {
    const x = cargarModulos();
    const mal = await llamar(x.H, 'POST', 'entrar', { clave: 'otra' });
    assert.strictEqual(mal.codigo, 401);
    const bien = await llamar(x.H, 'POST', 'entrar', { clave: ENV.INTELLIGENCE_CLAVE_DENTALMARIN });
    assert.strictEqual(bien.codigo, 200); assert.strictEqual(bien.cuerpo.admin, true);
    const sc = bien.cab['Set-Cookie'].join('\n');
    assert.ok(/qi_dentalmarin=\d+\.[0-9a-f]+; Path=\/api;.*HttpOnly; Secure; SameSite=Strict/.test(sc));
    assert.ok(/qi_dentalmarin_u=; Path=\/api; Max-Age=0/.test(sc));
    // Una cookie falsificada no vale
    assert.strictEqual((await llamar(x.H, 'GET', 'tablero', null, 'qi_dentalmarin=9999999999.abc')).codigo, 401);
  });

  await prueba('tablero: junta las dos sedes, cada elemento con su sede, y no saca teléfonos ni emails', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    const r = await llamar(x.H, 'GET', 'tablero', null, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    const d = r.cuerpo;
    assert.deepStrictEqual(d.etapas, ETAPAS);
    assert.deepStrictEqual(d.sedes.map(function (s) { return s.id + ':' + s.ok; }), ['patraix:true', 'torrent:true']);
    const porId = {}; d.contactos.forEach(function (c) { porId[c.id] = c; });
    assert.strictEqual(porId.paTrato000001.sede, 'patraix'); assert.strictEqual(porId.paTrato000001.etapaNombre, 'Presupuesto entregado');
    assert.strictEqual(porId.paTrato000001.n, 'Lucía F.');
    assert.strictEqual(porId.paTrato000001.campos.tratamiento, 'Implantes');
    assert.strictEqual(porId.paTrato000001.campos.id_clinic, undefined, 'solo los campos de la lista');
    assert.ok(/\[teléfono\]/.test(porId.paTrato000001.campos.comentarios) && /\[email\]/.test(porId.paTrato000001.campos.comentarios));
    assert.strictEqual(porId.paTrato000001.mensajes.length, 2); assert.strictEqual(porId.paTrato000001.mensajes[1].quien, 'Equipo');
    assert.strictEqual(porId.toTrato000001.sede, 'torrent'); assert.strictEqual(porId.toTrato000001.etapaNombre, 'Cita agendada');
    assert.strictEqual(porId.toTrato000001.prueba, true);
    assert.deepStrictEqual(porId.toTrato000001.etiquetas.sort(), ['lejos', 'prueba', 'solo-info']);
    assert.strictEqual(porId.toTrato000001.campos.fecha_cita, '2026-12-20', 'las fechas no se confunden con teléfonos');
    assert.strictEqual(porId.paSuelto00001.etapa, -1); assert.strictEqual(porId.paSuelto00001.n, 'Sin nombre');
    assert.ok(!porId.toOtroEmbudo01, 'solo el embudo de Marín');
    const json = JSON.stringify(d);
    assert.ok(!/600\s?111|600\s?999|600333|611 222|@example\.com|NO-DEBE-SALIR/.test(json), 'no salen teléfonos, emails ni campos fuera de la lista');
    // Cada sede se ha leído con SU token y SU location
    GHL.llamadas.forEach(function (l) {
      const loc = /locationId=|location_id=/.test(l.q) ? (l.q.match(/location(?:_id|Id)=([A-Za-z0-9]+)/) || [])[1] : null;
      if (loc) assert.strictEqual(loc, l.tok === 'tok-patraix' ? 'LOCPATRAIX0001' : 'LOCTORRENT0001', l.ruta);
    });
  });

  await prueba('si una sede falla, se ve la otra con un aviso; si falta una sede, también', async function () {
    let x = cargarModulos();
    GHL.tok['tok-torrent'].rotos = true;
    let d = (await llamar(x.H, 'GET', 'tablero', null, await entrarAdmin(x.H))).cuerpo;
    assert.ok(d.contactos.length && d.contactos.every(function (c) { return c.sede === 'patraix'; }));
    assert.ok(d.avisos.some(function (a) { return /Torrent/.test(a) && /permiso/.test(a); }), JSON.stringify(d.avisos));
    nuevoGhl(); ponerEnv(['DENTALMARIN_TORRENT_GHL_API_KEY']); x = cargarModulos();
    d = (await llamar(x.H, 'GET', 'tablero', null, await entrarAdmin(x.H))).cuerpo;
    assert.ok(d.contactos.every(function (c) { return c.sede === 'patraix'; }));
    assert.ok(d.avisos.some(function (a) { return /Falta conectar la subcuenta de Torrent/.test(a); }));
    assert.ok(GHL.llamadas.every(function (l) { return l.tok === 'tok-patraix'; }));
    // Sin ninguna sede: 503 claro
    ponerEnv(['DENTALMARIN_TORRENT_GHL_API_KEY', 'DENTALMARIN_GHL_API_KEY']); x = cargarModulos();
    assert.strictEqual((await llamar(x.H, 'GET', 'tablero', null, await entrarAdmin(x.H))).codigo, 503);
  });

  await prueba('mover: usa el token y la etapa de SU sede; nunca un trato de otra sede u otro embudo', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    let r = await llamar(x.H, 'POST', 'mover', { id: 'toTrato000001', sede: 'torrent', etapa: 'Vino a primera visita' }, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    const put = GHL.llamadas.filter(function (l) { return l.metodo === 'PUT'; });
    assert.strictEqual(put.length, 1); assert.strictEqual(put[0].tok, 'tok-torrent');
    assert.deepStrictEqual(put[0].cuerpo, { pipelineId: '5RlYLvJ6DUnjViJNnQO9', pipelineStageId: 'toetapa0003' });
    // Mismo trato pidiendo la sede equivocada: con el token de Patraix no existe → error y nada cambia
    r = await llamar(x.H, 'POST', 'mover', { id: 'toTrato000001', sede: 'patraix', etapa: 'Perdido' }, ck);
    assert.strictEqual(r.codigo, 404);
    r = await llamar(x.H, 'POST', 'mover', { id: 'toOtroEmbudo01', sede: 'torrent', etapa: 'Perdido' }, ck);
    assert.strictEqual(r.codigo, 404);
    r = await llamar(x.H, 'POST', 'mover', { id: 'toTrato000001', sede: 'torrent', etapa: 'Inventada' }, ck);
    assert.strictEqual(r.codigo, 400);
    r = await llamar(x.H, 'POST', 'mover', { id: 'toTrato000001', sede: 'valencia', etapa: 'Perdido' }, ck);
    assert.strictEqual(r.codigo, 400);
    assert.strictEqual(GHL.llamadas.filter(function (l) { return l.metodo === 'PUT'; }).length, 1);
  });

  await prueba('enviar: por el WhatsApp de su sede, comprueba el contacto y limita 40 cada 10 min POR SEDE', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    let r = await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: 'Hola Jordi, te esperamos el día 20.' }, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    let p = GHL.llamadas.filter(function (l) { return l.metodo === 'POST'; });
    assert.strictEqual(p.length, 1); assert.strictEqual(p[0].tok, 'tok-torrent');
    assert.deepStrictEqual(p[0].cuerpo, { type: 'SMS', contactId: 'toContacto0001', message: 'Hola Jordi, te esperamos el día 20.' });
    // Contacto de Torrent pidiendo Patraix → no es de esa sede
    r = await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'patraix', texto: 'Hola' }, ck);
    assert.strictEqual(r.codigo, 404);
    assert.strictEqual((await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: '   ' }, ck)).codigo, 400);
    assert.strictEqual((await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: 'x'.repeat(1501) }, ck)).codigo, 400);
    x.H._interno.vaciar();
    for (let i = 0; i < 40; i++) assert.strictEqual((await llamar(x.H, 'POST', 'enviar', { contacto: 'paContacto0001', sede: 'patraix', texto: 'm' + i }, ck)).codigo, 200);
    assert.strictEqual((await llamar(x.H, 'POST', 'enviar', { contacto: 'paContacto0001', sede: 'patraix', texto: 'una más' }, ck)).codigo, 429);
    assert.strictEqual((await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: 'Torrent sigue' }, ck)).codigo, 200);
    // Sin permiso de envío en la integración: mensaje claro
    GHL.tok['tok-torrent'].sinPermisoEnviar = true;
    r = await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: 'Hola' }, ck);
    assert.strictEqual(r.codigo, 502); assert.ok(/permiso para enviar/.test(r.cuerpo.error));
  });

  await prueba('sin usuarios en GHL: solo entra la contraseña general, y «yo» no se rompe', async function () {
    const x = cargarModulos();
    const clave = x.H._interno.clavePersonal('usuarioInventado01');
    assert.ok(/^(sonrisa|esmalte|molar|encia|canino|incisivo|corona|implante|carilla|dentina|muela|colmillo|ferula|premolar|brackets|blanqueo)-[a-z]+-\d{3}$/.test(clave), clave);
    assert.strictEqual((await llamar(x.H, 'POST', 'entrar', { clave: clave })).codigo, 401);
    const yo = await llamar(x.H, 'GET', 'yo', null, await entrarAdmin(x.H));
    assert.strictEqual(yo.codigo, 200); assert.deepStrictEqual(yo.cuerpo.usuarios, []); assert.strictEqual(yo.cuerpo.admin, true);
    // Y si la lectura de usuarios falla en las dos sedes, tampoco
    GHL.tok['tok-patraix'].usuarios = null; GHL.tok['tok-torrent'].rotos = true;
    const x2 = cargarModulos();
    assert.strictEqual((await llamar(x2.H, 'GET', 'yo', null, await entrarAdmin(x2.H))).codigo, 200);
  });

  await prueba('usuarios personales de las dos subcuentas: entran con su contraseña y firman solo en su sede', async function () {
    GHL.tok['tok-patraix'].usuarios = [{ id: 'usuarioRecepPa1', firstName: 'Ana', lastName: 'Recepción', email: 'ana.prueba@example.com' }, { id: 'usuarioAmbas001', firstName: 'Jesús', lastName: 'Marín', email: 'jesus.prueba@example.com' }];
    GHL.tok['tok-torrent'].usuarios = [{ id: 'usuarioAmbas001', firstName: 'Jesús', lastName: 'Marín', email: 'jesus.prueba@example.com' }, { id: 'usuarioBorrado1', firstName: 'X', deleted: true }];
    const x = cargarModulos();
    const yoAdmin = (await llamar(x.H, 'GET', 'yo', null, await entrarAdmin(x.H))).cuerpo;
    assert.deepStrictEqual(yoAdmin.usuarios.map(function (u) { return u.id + ':' + u.sedes.join('+'); }), ['usuarioRecepPa1:patraix', 'usuarioAmbas001:patraix+torrent']);
    assert.ok(yoAdmin.usuarios.every(function (u) { return /-\d{3}$/.test(u.clave); }), 'administración ve las contraseñas');
    assert.ok(!/example\.com/.test(JSON.stringify(yoAdmin)), 'sin emails');
    const ana = yoAdmin.usuarios[0];
    const e = await llamar(x.H, 'POST', 'entrar', { clave: ana.clave.toUpperCase() });
    assert.strictEqual(e.codigo, 200); assert.strictEqual(e.cuerpo.usuario.nombre, 'Ana Recepción');
    const ck = galletas(e);
    assert.ok(/^qi_dentalmarin_u=/.test(ck));
    const yo = (await llamar(x.H, 'GET', 'yo', null, ck)).cuerpo;
    assert.strictEqual(yo.admin, false); assert.strictEqual(yo.usuario.id, 'usuarioRecepPa1');
    assert.ok(yo.usuarios.every(function (u) { return !u.clave; }), 'una persona no ve las contraseñas de las demás');
    assert.strictEqual((await llamar(x.H, 'GET', 'destinatarios-claves', null, ck)).codigo, 403);
    // Ana (solo Patraix) envía a Patraix firmado y a Torrent sin firma
    await llamar(x.H, 'POST', 'enviar', { contacto: 'paContacto0001', sede: 'patraix', texto: 'Hola' }, ck);
    await llamar(x.H, 'POST', 'enviar', { contacto: 'toContacto0001', sede: 'torrent', texto: 'Hola' }, ck);
    const p = GHL.llamadas.filter(function (l) { return l.metodo === 'POST'; });
    assert.strictEqual(p[0].cuerpo.userId, 'usuarioRecepPa1');
    assert.strictEqual(p[1].cuerpo.userId, undefined);
  });

  await prueba('conversaciones y conversación: con su sede; acciones de IA no existen', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    const l = (await llamar(x.H, 'GET', 'conversaciones', null, ck)).cuerpo.conversaciones;
    assert.deepStrictEqual(l.map(function (c) { return c.sede + ':' + c.id + ':' + c.etapa; }), ['patraix:paConversa001:Presupuesto entregado', 'torrent:toConversa001:Cita agendada']);
    assert.ok(/\[teléfono\]/.test(l[0].ultimo));
    assert.strictEqual((await llamar(x.H, 'GET', 'conversacion', null, ck, { id: 'toConversa001' })).codigo, 400, 'sin sede no');
    const c = await llamar(x.H, 'GET', 'conversacion', null, ck, { id: 'toConversa001', sede: 'torrent' });
    assert.strictEqual(c.codigo, 200); assert.strictEqual(c.cuerpo.mensajes.length, 1);
    assert.ok(!/600111222/.test(JSON.stringify((await llamar(x.H, 'GET', 'conversacion', null, ck, { id: 'paConversa001', sede: 'patraix' })).cuerpo)));
    for (const a of ['noa', 'agente', 'propietario']) assert.strictEqual((await llamar(x.H, 'POST', a, { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 405, a);
  });

  await prueba('salir borra las dos cookies', async function () {
    const x = cargarModulos();
    const r = await llamar(x.H, 'POST', 'salir', {}, await entrarAdmin(x.H));
    const sc = r.cab['Set-Cookie'].join('\n');
    assert.ok(/qi_dentalmarin=; Path=\/api; Max-Age=0/.test(sc) && /qi_dentalmarin_u=; Path=\/api; Max-Age=0/.test(sc));
  });

  // ── Respuestas automáticas (etiqueta no-bot) ─────────────────────────────────
  await prueba('automatico: false pone no-bot y true la quita, con el token de SU sede; no envía nada', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    let r = await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: false }, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo)); assert.strictEqual(r.cuerpo.activo, false);
    let t = GHL.llamadas.filter(function (l) { return /\/tags$/.test(l.ruta); });
    assert.strictEqual(t.length, 1); assert.strictEqual(t[0].metodo, 'POST'); assert.strictEqual(t[0].tok, 'tok-torrent'); assert.deepStrictEqual(t[0].cuerpo, { tags: ['no-bot'] });
    assert.ok(GHL.tok['tok-torrent'].contactos.toContacto0001.tags.indexOf('no-bot') >= 0);
    // El tablero lo refleja (la caché se ha vaciado)
    const d = (await llamar(x.H, 'GET', 'tablero', null, ck)).cuerpo;
    assert.ok(d.contactos.filter(function (c) { return c.id === 'toTrato000001'; })[0].etiquetas.indexOf('no-bot') >= 0);
    // Pausar otra vez no repite la llamada
    await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: false }, ck);
    assert.strictEqual(GHL.llamadas.filter(function (l) { return /\/tags$/.test(l.ruta); }).length, 1);
    r = await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: true }, ck);
    assert.strictEqual(r.codigo, 200);
    t = GHL.llamadas.filter(function (l) { return /\/tags$/.test(l.ruta); });
    assert.strictEqual(t[1].metodo, 'DELETE'); assert.strictEqual(t[1].tok, 'tok-torrent'); assert.deepStrictEqual(t[1].cuerpo, { tags: ['no-bot'] });
    assert.ok(GHL.tok['tok-torrent'].contactos.toContacto0001.tags.indexOf('no-bot') < 0);
    // Contacto de otra sede, datos mal, sin sesión
    assert.strictEqual((await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'patraix', activo: false }, ck)).codigo, 404);
    assert.strictEqual((await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: 'no' }, ck)).codigo, 400);
    assert.strictEqual((await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: false })).codigo, 401);
    GHL.tok['tok-torrent'].sinPermisoEtiquetas = true;
    r = await llamar(x.H, 'POST', 'automatico', { contacto: 'toContacto0001', sede: 'torrent', activo: false }, ck);
    assert.strictEqual(r.codigo, 502); assert.ok(/permiso para cambiar etiquetas/.test(r.cuerpo.error));
    assert.ok(!GHL.llamadas.some(function (l) { return l.ruta === '/conversations/messages'; }), 'no envía nada');
    // La etiqueta que se toca es solo no-bot
    assert.ok(GHL.llamadas.filter(function (l) { return /\/tags$/.test(l.ruta); }).every(function (l) { return JSON.stringify(l.cuerpo) === '{"tags":["no-bot"]}'; }));
  });

  // ── Sugerir respuesta ───────────────────────────────────────────────────────
  await prueba('sugerir: sin clave → «Sugerencias no disponibles» (y «yo» lo dice); no llama al modelo', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    assert.strictEqual((await llamar(x.H, 'GET', 'yo', null, ck)).cuerpo.sugerencias, false);
    const r = await llamar(x.H, 'POST', 'sugerir', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 503); assert.strictEqual(r.cuerpo.error, 'Sugerencias no disponibles.'); assert.strictEqual(r.cuerpo.sinClave, true);
    assert.strictEqual(MODELO.llamadas.length, 0);
  });

  await prueba('sugerir: propuesta editable con el prompt de Marín, la ficha y los últimos 15 mensajes, sin teléfonos ni emails; nunca envía', async function () {
    process.env.ANTHROPIC_API_KEY = 'clave-modelo-de-prueba';
    MODELO.llamadas = []; MODELO.codigo = 200;
    // 20 mensajes: al modelo solo le llegan los 15 últimos
    const P = GHL.tok['tok-patraix'];
    for (let i = 0; i < 18; i++) P.mensajes.paConversa001.push({ id: 'mx' + i, direction: i % 2 ? 'outbound' : 'inbound', body: 'mensaje ' + i + (i === 17 ? ' ¿cuánto cuesta? escribidme a lucia.otra@example.com o al 655 123 456' : ''), messageType: 'TYPE_SMS', dateAdded: new Date(Date.parse('2026-12-02T10:00:00Z') + i * 60000).toISOString() });
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    assert.strictEqual((await llamar(x.H, 'GET', 'yo', null, ck)).cuerpo.sugerencias, true);
    const r = await llamar(x.H, 'POST', 'sugerir', { contacto: 'paContacto0001', sede: 'patraix', etapa: 'Presupuesto entregado' }, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    assert.strictEqual(r.cuerpo.texto, 'Hola Lucía, gracias por escribirnos 😊 ¿Te viene mejor venir mañana o tarde a la primera visita?');
    assert.strictEqual(r.cuerpo.aviso, 'no'); assert.ok(/implantes/.test(r.cuerpo.motivo));
    assert.strictEqual(MODELO.llamadas.length, 1);
    const ll = MODELO.llamadas[0];
    assert.strictEqual(ll.cab['x-api-key'], 'clave-modelo-de-prueba');
    assert.strictEqual(ll.cuerpo.model, 'claude-opus-5', 'el mismo modelo por defecto que CANCOMAR');
    const sis = ll.cuerpo.system, user = ll.cuerpo.messages[0].content;
    assert.ok(/Marín Clínica Dental/.test(sis) && /Patraix \(en Valencia\) y Torrent/.test(sis) && /sede de Patraix/.test(sis));
    assert.ok(/Tuteas/.test(sis) && /PRIMERA VISITA/.test(sis) && /24-48 horas/.test(sis) && /mañana o tarde/.test(sis));
    assert.ok(/Nunca das precios/.test(sis) && /financiación/.test(sis) && /diagnósticos/.test(sis) && /prometes resultados/.test(sis));
    assert.ok(/Urgencia o dolor/.test(sis) && /queja/.test(sis) && /una persona del equipo le llama/.test(sis));
    assert.ok(/Tratamiento que le interesa: Implantes/.test(user) && /Etapa en el CRM: Presupuesto entregado/.test(user) && /prioridad alta/.test(user) && /Nombre de pila: Lucía/.test(user));
    assert.ok(/Lo que contestó en el formulario/.test(user));
    assert.ok(/mensaje 17/.test(user) && /mensaje 3\b/.test(user) && !/mensaje 2\b/.test(user), 'solo los 15 últimos mensajes');
    assert.ok(!/600\s?111|655 123|example\.com|2800|NO-DEBE-SALIR/.test(JSON.stringify(ll.cuerpo)), 'al modelo no le llegan teléfonos, emails ni importes');
    assert.ok(!GHL.llamadas.some(function (l) { return l.metodo !== 'GET'; }), 'sugerir no escribe ni envía nada en GHL');
    // Contacto de otra sede → 404, sin llamar al modelo
    assert.strictEqual((await llamar(x.H, 'POST', 'sugerir', { contacto: 'toContacto0001', sede: 'patraix' }, ck)).codigo, 404);
    assert.strictEqual(MODELO.llamadas.length, 1);
    // Sin mensajes todavía: propone el primer mensaje con la ficha
    MODELO.texto = 'Hola Jordi, ¿te viene mejor mañana o tarde?\nAVISO: urgencia | MOTIVO: dice que le duele';
    GHL.tok['tok-torrent'].convs = [];
    const r2 = await llamar(x.H, 'POST', 'sugerir', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r2.codigo, 200); assert.strictEqual(r2.cuerpo.aviso, 'urgencia');
    assert.ok(/sede de Torrent/.test(MODELO.llamadas[1].cuerpo.system) && /primer mensaje/.test(MODELO.llamadas[1].cuerpo.messages[0].content));
    // El modelo falla → 502 claro
    MODELO.codigo = 500;
    assert.strictEqual((await llamar(x.H, 'POST', 'sugerir', { contacto: 'toContacto0001', sede: 'torrent' }, ck)).codigo, 502);
  });

  await prueba('sugerir: como mucho 30 cada 10 minutos', async function () {
    process.env.ANTHROPIC_API_KEY = 'clave-modelo-de-prueba';
    MODELO.codigo = 200;
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    for (let i = 0; i < 30; i++) assert.strictEqual((await llamar(x.H, 'POST', 'sugerir', { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 200, 'sugerencia ' + i);
    assert.strictEqual((await llamar(x.H, 'POST', 'sugerir', { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 429);
    x.H._interno.vaciar();
    assert.strictEqual((await llamar(x.H, 'POST', 'sugerir', { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 200);
  });

  // ── Agenda de primeras visitas ─────────────────────────────────────────────
  await prueba('agenda sin calendarios: sale de fecha_cita / hora_cita, por sede, sin error', async function () {
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    const r = await llamar(x.H, 'GET', 'agenda', null, ck, { desde: '2026-12-15', dias: '14' });
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    const d = r.cuerpo;
    assert.strictEqual(d.desde, '2026-12-15'); assert.strictEqual(d.dias, 14); assert.deepStrictEqual(d.avisos, []);
    assert.strictEqual(d.citas.length, 1);
    const c = d.citas[0];
    assert.deepStrictEqual([c.sede, c.dia, c.hora, c.n, c.tratamiento, c.fuente, c.estado, c.anuncio, c.prueba, c.trato], ['torrent', '2026-12-20', '17:30', 'Jordi M.', 'Ortodoncia', 'ficha', 'sin confirmar', false, true, 'toTrato000001']);
    // Fuera del rango no sale
    assert.strictEqual((await llamar(x.H, 'GET', 'agenda', null, ck, { desde: '2026-12-21', dias: '14' })).cuerpo.citas.length, 0);
    assert.ok(GHL.llamadas.some(function (l) { return l.ruta === '/calendars/' && l.tok === 'tok-torrent'; }));
    assert.ok(GHL.llamadas.every(function (l) { return l.metodo === 'GET'; }), 'solo lectura');
  });

  await prueba('agenda con calendarios: junta calendario y ficha, quita duplicados (mismo contacto y día), estados y anuncio', async function () {
    const P = GHL.tok['tok-patraix'], T = GHL.tok['tok-torrent'];
    P.contactos.paContacto0001.customFields.push({ id: P.f('fecha_cita'), value: '18/12/2026' }, { id: P.f('hora_cita'), value: '9:00' });
    P.contactos.paContacto0001.tags.push('cita-confirmada');
    // Contacto que no está en el tablero (no sale en la lista de contactos ni tiene trato)
    P.contactos.paOculto00001 = { id: 'paOculto00001', locationId: P.loc, firstName: 'marta', lastName: 'Gil', phone: '+34600555666', email: 'marta.prueba@example.com', tags: ['origen-meta'], oculto: true, customFields: [{ id: P.f('tratamiento'), value: 'Limpieza' }] };
    P.calendarios = [{ id: 'calPatraix001', name: 'Primeras visitas Patraix' }];
    P.eventos.calPatraix001 = [
      { id: 'ev1', contactId: 'paContacto0001', startTime: '2026-12-18T10:00:00+01:00', appointmentStatus: 'confirmed', title: 'Primera visita Lucía 600111222' },
      { id: 'ev2', contactId: 'paOculto00001', startTime: '2026-12-16T16:30:00+01:00', appointmentStatus: 'new', title: 'Primera visita' },
      { id: 'ev3', contactId: 'paSuelto00001', startTime: '2026-12-17T12:00:00+01:00', appointmentStatus: 'cancelled' },
      { id: 'ev4', contactId: 'paContacto0001', startTime: '2027-02-01T10:00:00+01:00', appointmentStatus: 'confirmed' }
    ];
    T.contactos.toContacto0001.tags.push('no-vino');
    T.sinPermisoCalendarios = true;
    const x = cargarModulos();
    const d = (await llamar(x.H, 'GET', 'agenda', null, await entrarAdmin(x.H), { desde: '2026-12-15' })).cuerpo;
    assert.deepStrictEqual(d.citas.map(function (c) { return c.dia + ' ' + c.hora + ' ' + c.sede + ' ' + c.n + ' ' + c.estado + ' ' + c.fuente; }), [
      '2026-12-16 16:30 patraix Marta G. sin confirmar calendario',
      '2026-12-17 12:00 patraix Sin nombre cancelada calendario',
      '2026-12-18 10:00 patraix Lucía F. confirmada ambas',
      '2026-12-20 17:30 torrent Jordi M. no vino ficha'
    ]);
    const lucia = d.citas[2];
    assert.strictEqual(lucia.anuncio, true); assert.strictEqual(lucia.tratamiento, 'Implantes'); assert.strictEqual(lucia.trato, 'paTrato000001');
    assert.strictEqual(d.citas[0].anuncio, true); assert.strictEqual(d.citas[0].tratamiento, 'Limpieza'); assert.strictEqual(d.citas[0].trato, null);
    // Torrent sin permiso de calendarios: aviso, y su cita de la ficha sigue saliendo
    assert.ok(d.avisos.some(function (a) { return /Torrent/.test(a) && /permiso de calendarios/.test(a); }), JSON.stringify(d.avisos));
    // Las fechas se piden en ms (medianoche de Madrid)
    const ev = GHL.llamadas.filter(function (l) { return l.ruta === '/calendars/events'; })[0];
    assert.ok(ev.q.indexOf('startTime=' + Date.parse('2026-12-14T23:00:00Z') + '&endTime=' + Date.parse('2026-12-28T23:00:00Z')) > 0, ev.q);
    const json = JSON.stringify(d);
    assert.ok(!/600111|600555|example\.com|Gil\b/.test(json), 'sin teléfonos, emails ni apellidos');
    assert.ok(GHL.llamadas.every(function (l) { return l.metodo === 'GET'; }), 'solo lectura');
  });

  await prueba('agenda: formatos de fecha y hora de la ficha', async function () {
    const A = cargarModulos(); const I = require('../api/_dentalmarin-agenda.js')._interno;
    assert.strictEqual(I.diaDeCampo('2026-12-20'), '2026-12-20'); assert.strictEqual(I.diaDeCampo('20/12/2026'), '2026-12-20'); assert.strictEqual(I.diaDeCampo('5-1-27'), '2027-01-05');
    assert.strictEqual(I.diaDeCampo(String(Date.parse('2026-12-19T23:30:00Z'))), '2026-12-20', 'marca de tiempo en hora de Madrid');
    assert.strictEqual(I.diaDeCampo(''), null); assert.strictEqual(I.diaDeCampo('mañana'), null);
    assert.deepStrictEqual(['17:30', '9.15', '17h', '5:30 pm', '25:00', ''].map(I.horaDeCampo), ['17:30', '09:15', '17:00', '17:30', '', '']);
    assert.strictEqual(I.inicioDia('2026-07-01'), Date.parse('2026-06-30T22:00:00Z'));
    assert.ok(A);
  });

  // ── Vista Campañas ────────────────────────────────────────────────────────
  const filaDe = function (d, campana, sede) { return d.filas.filter(function (f) { return f.campana === campana && f.sede === sede; })[0]; };

  await prueba('campañas con datos: Meta por conjunto × CRM por campaña y sede, con los costes bien calculados', async function () {
    process.env.DENTALMARIN_META_TOKEN = 'tok-meta-marin';
    crmMarin();
    const x = cargarModulos();
    const r = await llamar(x.H, 'GET', 'campanas', null, await entrarAdmin(x.H));
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    const d = r.cuerpo;
    assert.strictEqual(d.dias, 30); assert.strictEqual(d.zona, 'Europe/Madrid'); assert.strictEqual(d.meta.ok, true); assert.strictEqual(d.meta.enPausa, false);
    // C1 · Patraix: 300 € de Meta; en el CRM 4 leads (0001 una vez, 0002, 0003, 0004), 1 prueba aparte, 0006 fuera de los 30 días
    const a = filaDe(d, C1, 'patraix');
    assert.strictEqual(a.gasto, 300); assert.strictEqual(a.impresiones, 30000); assert.strictEqual(a.clics, 600); assert.strictEqual(a.leadsMeta, 20); assert.strictEqual(a.cpm, 10);
    assert.strictEqual(a.leads, 4); assert.strictEqual(a.pruebas, 1);
    assert.deepStrictEqual(a.pct, { prioridadAlta: 0.25, soloInfo: 0.25, lejos: 0.25 });
    assert.deepStrictEqual([a.citas, a.vinieron, a.presupuestos, a.aceptados], [3, 3, 2, 1]);
    assert.deepStrictEqual(a.costes, { lead: 75, leadMeta: 15, cita: 100, vino: 100, presupuesto: 150, aceptado: 300 });
    assert.strictEqual(a.estado, 'Activa');
    // C1 · Torrent: lead y lead_grouped no se suman; nadie ha venido aún → «—» (null)
    const b = filaDe(d, C1, 'torrent');
    assert.strictEqual(b.leadsMeta, 10); assert.strictEqual(b.leads, 1); assert.strictEqual(b.citas, 1);
    assert.strictEqual(b.costes.cita, 200); assert.strictEqual(b.costes.vino, null); assert.strictEqual(b.costes.aceptado, null);
    const c = filaDe(d, C2, 'patraix');
    assert.strictEqual(c.gasto, 150); assert.strictEqual(c.leadsMeta, 5); assert.strictEqual(c.costes.cita, 150); assert.strictEqual(c.pct.prioridadAlta, 1);
    const e = filaDe(d, C2, 'torrent');
    assert.strictEqual(e.gasto, 0); assert.strictEqual(e.estado, 'En pausa'); assert.strictEqual(e.costes.lead, null);
    // Contacto de Meta sin campaña en la ficha: fila aparte, sin gasto
    const s = filaDe(d, 'Sin campaña en la ficha', 'patraix');
    assert.ok(s && s.leads === 1 && s.vinieron === 1 && s.gasto === 0, JSON.stringify(s));
    assert.strictEqual(d.crm.sinCampana, 1);
    // El paciente de Torrent con «prueba» pero sin origen Meta no entra
    assert.ok(!d.filas.some(function (f) { return f.sede === 'torrent' && f.pruebas; }));
    // Totales
    const t = d.totales.todas;
    assert.strictEqual(t.gasto, 650); assert.strictEqual(t.vinieron, 4); assert.strictEqual(t.aceptados, 1); assert.strictEqual(t.pruebas, 1);
    assert.strictEqual(t.costes.vino, 162.5); assert.strictEqual(t.costes.aceptado, 650);
    assert.strictEqual(d.totales.patraix.gasto, 450); assert.strictEqual(d.totales.patraix.vinieron, 4); assert.strictEqual(d.totales.patraix.costes.vino, 112.5);
    assert.strictEqual(d.totales.torrent.gasto, 200); assert.strictEqual(d.totales.torrent.costes.vino, null);
    // Anuncios (con paginación seguida)
    assert.strictEqual(d.anuncios.length, 4);
    assert.ok(d.anuncios.some(function (x) { return x.anuncio === 'C1 · Carrusel' && x.sede === 'patraix' && x.costeLeadMeta === 15; }));
    // Meta: solo GET, a la cuenta de Marín, con el token de Marín y zona de Madrid; nada de teléfonos ni emails
    assert.ok(META.llamadas.length >= 3);
    META.llamadas.forEach(function (l) {
      assert.strictEqual(l.metodo, 'GET');
      assert.ok(l.ruta.indexOf('/' + CUENTA_META + '/') > 0, l.ruta);
      assert.strictEqual(l.q.get('access_token'), 'tok-meta-marin');
    });
    assert.ok(META.llamadas.some(function (l) { return l.q.get('level') === 'adset'; }) && META.llamadas.some(function (l) { return l.q.get('level') === 'ad'; }));
    const json = JSON.stringify(d);
    assert.ok(!/@example\.com|66600|tok-meta|Paciente/.test(json), 'sin teléfonos, emails, nombres ni token');
    // Ventana de 90 días: entra también 0006 (aceptó hace 40 días)
    const d90 = (await llamar(x.H, 'GET', 'campanas', null, await entrarAdmin(x.H), { dias: '90' })).cuerpo;
    assert.strictEqual(d90.dias, 90); assert.strictEqual(filaDe(d90, C1, 'patraix').aceptados, 2);
    const ins = META.llamadas.filter(function (l) { return l.q.get('level') === 'adset' && !l.q.get('after'); }).map(function (l) { return JSON.parse(l.q.get('time_range')); });
    const dif = function (tr) { return Math.round((Date.parse(tr.until) - Date.parse(tr.since)) / DIA) + 1; };
    assert.deepStrictEqual(ins.map(dif), [30, 90]);
    // Un valor raro de días → 30
    assert.strictEqual((await llamar(x.H, 'GET', 'campanas', null, await entrarAdmin(x.H), { dias: '365' })).cuerpo.dias, 30);
  });

  await prueba('campañas: caché de 5 minutos (Meta no se vuelve a pedir) salvo con fresco=1; solo GET', async function () {
    process.env.DENTALMARIN_META_TOKEN = 'tok-meta-marin';
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    await llamar(x.H, 'GET', 'campanas', null, ck);
    const n = META.llamadas.length;
    await llamar(x.H, 'GET', 'campanas', null, ck);
    assert.strictEqual(META.llamadas.length, n);
    await llamar(x.H, 'GET', 'campanas', null, ck, { fresco: '1' });
    assert.ok(META.llamadas.length > n);
    assert.strictEqual((await llamar(x.H, 'POST', 'campanas', {}, ck)).codigo, 405);
    assert.strictEqual((await llamar(x.H, 'GET', 'campanas')).codigo, 401, 'sin sesión no');
  });

  await prueba('campañas a cero (en pausa, sin gasto): 4 filas a cero, costes «—» y aviso de pausa', async function () {
    process.env.META_ADS_TOKEN = 'tok-meta-qualivo'; // sin DENTALMARIN_META_TOKEN usa META_ADS_TOKEN
    nuevoMeta('cero');
    const x = cargarModulos();
    const d = (await llamar(x.H, 'GET', 'campanas', null, await entrarAdmin(x.H))).cuerpo;
    assert.strictEqual(d.meta.ok, true); assert.strictEqual(d.meta.enPausa, true);
    // Las 4 de Meta (más la fila del contacto de Meta sin campaña en la ficha, que no tiene gasto)
    assert.deepStrictEqual(d.filas.slice(0, 4).map(function (f) { return f.campana + '|' + f.sede + '|' + f.estado; }), [C1 + '|patraix|En pausa', C1 + '|torrent|En pausa', C2 + '|patraix|En pausa', C2 + '|torrent|En pausa']);
    d.filas.forEach(function (f) { assert.strictEqual(f.gasto, 0); assert.strictEqual(f.cpm, null); assert.deepStrictEqual(f.costes, { lead: null, leadMeta: null, cita: null, vino: null, presupuesto: null, aceptado: null }); });
    assert.strictEqual(d.totales.todas.gasto, 0); assert.strictEqual(d.totales.todas.costes.vino, null);
    assert.deepStrictEqual(d.anuncios, []);
    assert.ok(META.llamadas.every(function (l) { return l.q.get('access_token') === 'tok-meta-qualivo'; }));
  });

  await prueba('campañas sin permiso en Meta: «Sin acceso a la cuenta publicitaria» y el CRM sigue', async function () {
    process.env.META_LEADFORM_TOKEN = 'tok-meta-leadform';
    nuevoMeta('permisos'); crmMarin();
    const x = cargarModulos();
    const ck = await entrarAdmin(x.H);
    const r = await llamar(x.H, 'GET', 'campanas', null, ck);
    assert.strictEqual(r.codigo, 200);
    const d = r.cuerpo;
    assert.strictEqual(d.meta.ok, false); assert.strictEqual(d.meta.motivo, 'permisos'); assert.strictEqual(d.meta.mensaje, 'Sin acceso a la cuenta publicitaria');
    const a = filaDe(d, C1, 'patraix');
    assert.strictEqual(a.gasto, 0); assert.strictEqual(a.leads, 4); assert.strictEqual(a.vinieron, 3);
    assert.strictEqual(a.costes.vino, null, 'sin Meta el coste no se sabe: «—», no 0 €'); assert.strictEqual(d.totales.todas.costes.lead, null);
    assert.ok(!/tok-meta/.test(JSON.stringify(d)));
    // El resto del panel no se rompe
    assert.strictEqual((await llamar(x.H, 'GET', 'tablero', null, ck)).codigo, 200);
    // Meta caído (no de permisos): otro mensaje, tampoco rompe
    nuevoMeta('caido');
    const d2 = (await llamar(x.H, 'GET', 'campanas', null, ck, { fresco: '1' })).cuerpo;
    assert.strictEqual(d2.meta.ok, false); assert.strictEqual(d2.meta.motivo, 'error');
    // Sin ningún token: no se llama a Meta
    META_ENV.forEach(function (k) { delete process.env[k]; });
    nuevoMeta();
    const d3 = (await llamar(x.H, 'GET', 'campanas', null, ck, { fresco: '1', dias: '7' })).cuerpo;
    assert.strictEqual(d3.meta.ok, false); assert.strictEqual(d3.meta.mensaje, 'Sin acceso a la cuenta publicitaria');
    assert.strictEqual(META.llamadas.length, 0);
  });

  await prueba('campañas: si el CRM falla, se ve Meta igualmente', async function () {
    process.env.DENTALMARIN_META_TOKEN = 'tok-meta-marin';
    GHL.tok['tok-patraix'].rotos = true; GHL.tok['tok-torrent'].rotos = true;
    const x = cargarModulos();
    const d = (await llamar(x.H, 'GET', 'campanas', null, await entrarAdmin(x.H))).cuerpo;
    assert.strictEqual(d.crm.ok, false); assert.strictEqual(d.meta.ok, true); assert.strictEqual(d.totales.todas.gasto, 650);
  });

  await prueba('campañas: nombres, sedes y etapas', async function () {
    const MT = cargarModulos().MT._interno;
    assert.strictEqual(MT.claveCampana(C1), MT.claveCampana('mar - c1 primera visita – lead'));
    assert.notStrictEqual(MT.claveCampana(C1), MT.claveCampana(C2));
    assert.strictEqual(MT.sedeDeNombre('C2 · Torrent · 6 km'), 'torrent'); assert.strictEqual(MT.sedeDeNombre('C1 · Patraix · 4 km'), 'patraix'); assert.strictEqual(MT.sedeDeNombre('Otro'), null);
    const nv = function (e, extra) { return MT.nivelDe(Object.assign({ etapaNombre: e, campos: {} }, extra || {})); };
    assert.deepStrictEqual(ETAPAS.map(function (e) { return nv(e); }), [0, 1, 2, 3, 4, 5, 0, 0]);
    assert.strictEqual(nv('Más adelante', { campos: { estado_presupuesto: 'Pendiente' } }), 4);
    assert.strictEqual(nv('Perdido', { campos: { fecha_cita: '2026-12-01' } }), 2);
    assert.strictEqual(MT.leadsDe([{ action_type: 'onsite_conversion.lead_grouped', value: '3' }]), 3);
    const v = MT.ventana(7, Date.parse('2026-07-01T22:30:00Z')); // ya es 2 de julio en Madrid
    assert.deepStrictEqual([v.desde, v.hasta], ['2026-06-26', '2026-07-02']);
    assert.strictEqual(v.desdeMs, Date.parse('2026-06-25T22:00:00Z'));
  });


  // ── Acciones de recepción ──────────────────────────────────────────────────
  const AGI = function () { return require('../api/_dentalmarin-agenda.js')._interno; };
  const escrituras = function () { return GHL.llamadas.filter(function (l) { return l.metodo !== 'GET'; }); };
  const campoDe = function (A, cid, k) { const x = (A.contactos[cid].customFields || []).filter(function (y) { return y.id === A.f(k); })[0]; return x ? x.value : undefined; };

  await prueba('recepción · cita: escribe fecha_cita/hora_cita con el token de su sede, avanza a «Cita agendada» y la Agenda la lee', async function () {
    const P = GHL.tok['tok-patraix'];
    P.ops.paTrato000001.pipelineStageId = P.stages[1].id; // Contactado
    P.contactos.paContacto0001.tags.push('no-vino'); // de una cita anterior
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    const dia = AGI().sumarDias(AGI().hoyMadrid(Date.now()), 3);
    const logs = []; const log0 = console.log; console.log = function () { logs.push([].slice.call(arguments).join(' ')); };
    let r;
    try { r = await llamar(x.H, 'POST', 'cita', { contacto: 'paContacto0001', sede: 'patraix', fecha: dia, hora: '17:30' }, ck); } finally { console.log = log0; }
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    assert.deepStrictEqual(r.cuerpo.campos, { fecha_cita: dia, hora_cita: '17:30' });
    assert.strictEqual(r.cuerpo.etapa, 'Cita agendada'); assert.strictEqual(r.cuerpo.movido, true); assert.deepStrictEqual(r.cuerpo.etiquetasQuitadas, ['no-vino']);
    const w = escrituras();
    assert.ok(w.length && w.every(function (l) { return l.tok === 'tok-patraix'; }), 'todo con el token de Patraix');
    const put = w.filter(function (l) { return l.metodo === 'PUT' && l.ruta === '/contacts/paContacto0001'; });
    assert.strictEqual(put.length, 1, 'un solo PUT con los dos campos');
    assert.deepStrictEqual(put[0].cuerpo, { customFields: [{ id: 'pacampofecha_cita', field_value: dia }, { id: 'pacampohora_cita', field_value: '17:30' }] });
    assert.strictEqual(P.ops.paTrato000001.pipelineStageId, P.stages[2].id);
    assert.ok(P.contactos.paContacto0001.tags.indexOf('no-vino') < 0);
    assert.ok(!GHL.llamadas.some(function (l) { return l.ruta === '/conversations/messages'; }), 'el panel no envía nada (lo hace el workflow de GHL)');
    assert.ok(logs.some(function (l) { return /recepción cita patraix paContacto0001/.test(l) && /por admin/.test(l) && /Cita agendada/.test(l); }), 'queda en la consola: ' + logs.join(' | '));
    // La Agenda del panel la lee tal cual (mismo formato)
    const ag = (await llamar(x.H, 'GET', 'agenda', null, ck, { desde: dia, dias: '1' })).cuerpo;
    const cita = ag.citas.filter(function (c) { return c.contacto === 'paContacto0001'; })[0];
    assert.ok(cita, JSON.stringify(ag)); assert.strictEqual(cita.dia, dia); assert.strictEqual(cita.hora, '17:30'); assert.strictEqual(cita.sede, 'patraix'); assert.notStrictEqual(cita.estado, 'no vino');
    assert.strictEqual(AGI().diaDeCampo(dia), dia); assert.strictEqual(AGI().horaDeCampo('09:05'), '09:05');
    // El tablero lo refleja (caché vaciada)
    const t = (await llamar(x.H, 'GET', 'tablero', null, ck)).cuerpo.contactos.filter(function (c) { return c.id === 'paTrato000001'; })[0];
    assert.strictEqual(t.campos.fecha_cita, dia); assert.strictEqual(t.etapaNombre, 'Cita agendada');
  });

  await prueba('recepción · no retrocede: un trato ya más adelante no se mueve; desde «Perdido» sí (y se reabre)', async function () {
    const P = GHL.tok['tok-patraix'], T = GHL.tok['tok-torrent'];
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    const dia = AGI().sumarDias(AGI().hoyMadrid(Date.now()), 1);
    // Lucía está en «Presupuesto entregado»: se apunta la cita, pero el trato no vuelve a «Cita agendada»
    let r = await llamar(x.H, 'POST', 'cita', { contacto: 'paContacto0001', sede: 'patraix', fecha: dia, hora: '10:00' }, ck);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.movido, false); assert.strictEqual(r.cuerpo.etapa, 'Presupuesto entregado');
    assert.strictEqual(P.ops.paTrato000001.pipelineStageId, P.stages[4].id);
    assert.ok(!GHL.llamadas.some(function (l) { return l.metodo === 'PUT' && /^\/opportunities\//.test(l.ruta); }));
    r = await llamar(x.H, 'POST', 'vino', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.movido, false);
    assert.strictEqual(P.ops.paTrato000001.pipelineStageId, P.stages[4].id);
    // Jordi (Torrent) ya está en «Cita agendada»: apuntar otra cita no lo mueve
    r = await llamar(x.H, 'POST', 'cita', { contacto: 'toContacto0001', sede: 'torrent', fecha: dia, hora: '09:00' }, ck);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.movido, false); assert.strictEqual(r.cuerpo.trato, 'toTrato000001', 'el trato de SU embudo, no el de otro embudo');
    assert.ok(GHL.llamadas.filter(function (l) { return l.metodo !== 'GET'; }).filter(function (l) { return /toContacto0001/.test(l.ruta); }).every(function (l) { return l.tok === 'tok-torrent'; }));
    // Desde «Perdido» (después de «Aceptado» en el embudo) sí avanza, y se reabre
    P.ops.paTrato000001.pipelineStageId = P.stages[7].id; P.ops.paTrato000001.status = 'lost';
    r = await llamar(x.H, 'POST', 'cita', { contacto: 'paContacto0001', sede: 'patraix', fecha: dia, hora: '11:00' }, ck);
    assert.strictEqual(r.cuerpo.movido, true); assert.strictEqual(P.ops.paTrato000001.pipelineStageId, P.stages[2].id); assert.strictEqual(P.ops.paTrato000001.status, 'open');
  });

  await prueba('recepción · rechaza el contacto de otra sede y datos mal, sin escribir nada', async function () {
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    const dia = AGI().sumarDias(AGI().hoyMadrid(Date.now()), 2);
    for (const a of [['cita', { fecha: dia, hora: '10:00' }], ['quitar-cita', {}], ['novino', {}], ['vino', {}], ['presupuesto', { importe: 900 }], ['aceptado', {}]]) {
      const r = await llamar(x.H, 'POST', a[0], Object.assign({ contacto: 'toContacto0001', sede: 'patraix' }, a[1]), ck);
      assert.strictEqual(r.codigo, 404, a[0] + ' ' + JSON.stringify(r.cuerpo)); assert.ok(/no es de esta sede/.test(r.cuerpo.error));
    }
    const mal = [['cita', { fecha: '2026-02-30', hora: '10:00' }], ['cita', { fecha: AGI().sumarDias(AGI().hoyMadrid(Date.now()), -1), hora: '10:00' }], ['cita', { fecha: dia, hora: '25:00' }], ['cita', { fecha: dia }],
      ['cita', { fecha: AGI().sumarDias(AGI().hoyMadrid(Date.now()), 400), hora: '10:00' }], ['presupuesto', { importe: 0 }], ['presupuesto', { importe: 'mucho' }], ['presupuesto', { importe: 900000 }]];
    for (const a of mal) assert.strictEqual((await llamar(x.H, 'POST', a[0], Object.assign({ contacto: 'paContacto0001', sede: 'patraix' }, a[1]), ck)).codigo, 400, JSON.stringify(a));
    assert.strictEqual((await llamar(x.H, 'POST', 'novino', { contacto: 'paContacto0001', sede: 'madrid' }, ck)).codigo, 400);
    assert.strictEqual((await llamar(x.H, 'POST', 'novino', { contacto: 'paContacto0001', sede: 'patraix' })).codigo, 401, 'sin sesión');
    assert.strictEqual((await llamar(x.H, 'GET', 'novino', { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 405, 'solo POST');
    assert.strictEqual(escrituras().length, 0, 'no se ha escrito nada');
    // «Vino» sin trato en el embudo: error claro y nada escrito
    const r = await llamar(x.H, 'POST', 'vino', { contacto: 'paSuelto00001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 404); assert.ok(/no tiene trato en el embudo de Patraix/.test(r.cuerpo.error));
    assert.strictEqual(escrituras().length, 0);
  });

  await prueba('recepción · quitar cita, no vino y vino: lo justo, con su token', async function () {
    const T = GHL.tok['tok-torrent'];
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    let r = await llamar(x.H, 'POST', 'quitar-cita', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r.codigo, 200); assert.deepStrictEqual(r.cuerpo.campos, { fecha_cita: '', hora_cita: '' });
    assert.strictEqual(campoDe(T, 'toContacto0001', 'fecha_cita'), undefined); assert.strictEqual(campoDe(T, 'toContacto0001', 'hora_cita'), undefined);
    assert.deepStrictEqual(escrituras().map(function (l) { return l.metodo + ' ' + l.ruta + ' ' + l.tok; }), ['PUT /contacts/toContacto0001 tok-torrent'], 'quitar no mueve el trato');
    r = await llamar(x.H, 'POST', 'novino', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r.codigo, 200); assert.deepStrictEqual(r.cuerpo.etiquetasPuestas, ['no-vino']);
    const tg = escrituras().filter(function (l) { return /\/tags$/.test(l.ruta); });
    assert.strictEqual(tg.length, 1); assert.strictEqual(tg[0].tok, 'tok-torrent'); assert.deepStrictEqual(tg[0].cuerpo, { tags: ['no-vino'] });
    r = await llamar(x.H, 'POST', 'novino', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r.cuerpo.igual, true); assert.strictEqual(escrituras().filter(function (l) { return /\/tags$/.test(l.ruta); }).length, 1, 'no repite la etiqueta');
    const antes = escrituras().length;
    r = await llamar(x.H, 'POST', 'vino', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.etapa, 'Vino a primera visita'); assert.strictEqual(r.cuerpo.movido, true);
    const w = escrituras().slice(antes);
    assert.deepStrictEqual(w.map(function (l) { return l.metodo + ' ' + l.ruta + ' ' + l.tok; }), ['PUT /opportunities/toTrato000001 tok-torrent'], 'vino solo mueve el trato');
    assert.deepStrictEqual(w[0].cuerpo, { pipelineId: T.pipe, pipelineStageId: T.stages[3].id });
    assert.strictEqual(T.ops.toOtroEmbudo01.pipelineStageId, 'x', 'el trato de otro embudo no se toca');
    assert.ok(!GHL.llamadas.some(function (l) { return l.ruta === '/conversations/messages'; }));
  });

  await prueba('recepción · presupuesto y aceptado: campos, etiquetas, etapa y won (o solo etapa si GHL no deja)', async function () {
    const T = GHL.tok['tok-torrent'];
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    let r = await llamar(x.H, 'POST', 'presupuesto', { contacto: 'toContacto0001', sede: 'torrent', importe: '1250,5' }, ck);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo));
    const hoy = AGI().hoyMadrid(Date.now());
    assert.deepStrictEqual(r.cuerpo.campos, { importe_presupuesto: 1250.5, fecha_presupuesto: hoy, estado_presupuesto: 'Pendiente' });
    const put = escrituras().filter(function (l) { return l.metodo === 'PUT' && /^\/contacts\//.test(l.ruta); })[0];
    assert.strictEqual(put.tok, 'tok-torrent');
    assert.deepStrictEqual(put.cuerpo.customFields, [{ id: 'tocampoimporte_presupuesto', field_value: 1250.5 }, { id: 'tocampofecha_presupuesto', field_value: hoy }, { id: 'tocampoestado_presupuesto', field_value: 'Pendiente' }]);
    assert.strictEqual(typeof campoDe(T, 'toContacto0001', 'importe_presupuesto'), 'number');
    assert.ok(T.contactos.toContacto0001.tags.indexOf('presupuesto-pendiente') >= 0);
    assert.strictEqual(T.ops.toTrato000001.pipelineStageId, T.stages[4].id);
    r = await llamar(x.H, 'POST', 'aceptado', { contacto: 'toContacto0001', sede: 'torrent' }, ck);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.estado, 'won');
    assert.strictEqual(campoDe(T, 'toContacto0001', 'estado_presupuesto'), 'Aceptado');
    assert.ok(T.contactos.toContacto0001.tags.indexOf('aceptado') >= 0);
    assert.strictEqual(T.ops.toTrato000001.pipelineStageId, T.stages[5].id); assert.strictEqual(T.ops.toTrato000001.status, 'won');
    assert.ok(escrituras().every(function (l) { return l.tok === 'tok-torrent'; }));
    // Si GHL no acepta el status en el mismo endpoint, se mueve solo la etapa
    nuevoGhl(); const T2 = GHL.tok['tok-torrent']; T2.sinWon = true;
    const x2 = cargarModulos(), ck2 = await entrarAdmin(x2.H);
    r = await llamar(x2.H, 'POST', 'aceptado', { contacto: 'toContacto0001', sede: 'torrent' }, ck2);
    assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo)); assert.strictEqual(r.cuerpo.etapa, 'Aceptado'); assert.strictEqual(r.cuerpo.estado, 'open');
    assert.strictEqual(T2.ops.toTrato000001.pipelineStageId, T2.stages[5].id); assert.strictEqual(T2.ops.toTrato000001.status, 'open');
  });

  await prueba('recepción · límite de 60 cada 10 minutos POR SEDE, y quién lo hizo (usuario personal)', async function () {
    GHL.tok['tok-patraix'].usuarios = [{ id: 'usuarioRecepPa1', firstName: 'Ana', lastName: 'Recepción', email: 'ana.prueba@example.com' }];
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    for (let i = 0; i < 60; i++) assert.strictEqual((await llamar(x.H, 'POST', 'novino', { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 200);
    const r = await llamar(x.H, 'POST', 'vino', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 429); assert.ok(/Demasiadas acciones/.test(r.cuerpo.error));
    // Torrent tiene su propio límite; y una persona con su contraseña queda registrada con su id
    const clave = (await llamar(x.H, 'GET', 'yo', null, ck)).cuerpo.usuarios[0].clave;
    const cka = galletas(await llamar(x.H, 'POST', 'entrar', { clave: clave }));
    const logs = []; const log0 = console.log; console.log = function () { logs.push([].slice.call(arguments).join(' ')); };
    let rt;
    try { rt = await llamar(x.H, 'POST', 'novino', { contacto: 'toContacto0001', sede: 'torrent' }, cka); } finally { console.log = log0; }
    assert.strictEqual(rt.codigo, 200);
    assert.ok(logs.some(function (l) { return /recepción novino torrent toContacto0001/.test(l) && /por usuarioRecepPa1/.test(l); }), logs.join(' | '));
  });

  await prueba('recepción · errores claros: sin permiso de la clave de GHL y campo que falta (sin escribir a medias)', async function () {
    const P = GHL.tok['tok-patraix'];
    const x = cargarModulos(), ck = await entrarAdmin(x.H);
    const dia = AGI().sumarDias(AGI().hoyMadrid(Date.now()), 2);
    P.sinPermisoCampos = true;
    let r = await llamar(x.H, 'POST', 'cita', { contacto: 'paContacto0001', sede: 'patraix', fecha: dia, hora: '10:00' }, ck);
    assert.strictEqual(r.codigo, 502); assert.strictEqual(r.cuerpo.error, 'La clave de GHL de Patraix no tiene permiso para escribir campos del contacto.');
    P.sinPermisoCampos = false; P.sinPermisoEtiquetas = true;
    r = await llamar(x.H, 'POST', 'novino', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 502); assert.strictEqual(r.cuerpo.error, 'La clave de GHL de Patraix no tiene permiso para poner o quitar etiquetas.');
    P.sinPermisoEtiquetas = false; P.sinPermisoTratos = true;
    r = await llamar(x.H, 'POST', 'vino', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    // Lucía está en «Presupuesto entregado»: «vino» no la mueve, así que no hace falta el permiso
    assert.strictEqual(r.codigo, 200);
    P.ops.paTrato000001.pipelineStageId = P.stages[1].id;
    r = await llamar(x.H, 'POST', 'vino', { contacto: 'paContacto0001', sede: 'patraix' }, ck);
    assert.strictEqual(r.codigo, 502); assert.strictEqual(r.cuerpo.error, 'La clave de GHL de Patraix no tiene permiso para leer o mover tratos.');
    P.sinPermisoTratos = false;
    // Falta fecha_presupuesto en la subcuenta: no se escribe nada
    P.campos = P.campos.filter(function (f) { return f.fieldKey !== 'contact.fecha_presupuesto'; });
    const x2 = cargarModulos(), ck2 = await entrarAdmin(x2.H); // la subcuenta no lo tiene desde el principio
    const antes = escrituras().length;
    r = await llamar(x2.H, 'POST', 'presupuesto', { contacto: 'paContacto0001', sede: 'patraix', importe: 900 }, ck2);
    assert.strictEqual(r.codigo, 502); assert.ok(/Falta el campo personalizado «fecha_presupuesto» en la subcuenta de Patraix/.test(r.cuerpo.error));
    assert.strictEqual(escrituras().length, antes);
  });

  console.log(ok + ' pruebas correctas' + (process.exitCode ? ' (alguna ha fallado)' : ''));
})();
