// Pruebas SIN RED del panel privado de Marín Clínica Dental (api/intelligence-dentalmarin.js y api/_dentalmarin-ghl.js):
// contraseña general y personales, las dos sedes juntas, que cada acción use el token y la location de SU sede,
// el límite de envíos por sede, que nunca salgan teléfonos ni emails y que sin usuarios no se rompa.
//   node herramientas/intelligence-dentalmarin-pruebas.js
// fetch está sustituido por un GHL simulado con dos subcuentas (datos inventados). Si algo llama a otra URL, falla.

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
    campos: ['tratamiento', 'sede', 'comentarios', 'interes_financiacion', 'fecha_cita', 'hora_cita', 'importe_presupuesto', 'estado_presupuesto', 'origen', 'campana', 'id_clinic']
      .map(function (k) { return { id: f(k), fieldKey: 'contact.' + k }; }),
    usuarios: [], contactos: {}, ops: {}, convs: [], mensajes: {}, f: f, rotos: false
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

function respuesta(codigo, cuerpo) { return Promise.resolve({ ok: codigo >= 200 && codigo < 300, status: codigo, text: function () { return Promise.resolve(cuerpo == null ? '' : JSON.stringify(cuerpo)); } }); }
global.fetch = function (url, op) {
  const u = new URL(url);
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
    return respuesta(200, { opportunities: Object.keys(A.ops).map(function (k) { return A.ops[k]; }).filter(function (o) { return o.pipelineId === q.get('pipeline_id'); }) });
  }
  if ((m = ruta.match(/^\/opportunities\/([A-Za-z0-9]+)$/))) {
    const o = A.ops[m[1]];
    if (!o) return respuesta(404, {});
    if (metodo === 'GET') return respuesta(200, { opportunity: o });
    if (metodo === 'PUT') { Object.assign(o, cuerpo); return respuesta(200, { opportunity: o }); }
  }
  if (metodo === 'GET' && ruta === '/contacts/') return mia(q.get('locationId')) ? respuesta(200, { contacts: Object.keys(A.contactos).map(function (k) { return A.contactos[k]; }) }) : respuesta(403, {});
  if (metodo === 'GET' && (m = ruta.match(/^\/contacts\/([A-Za-z0-9]+)$/))) { const c = A.contactos[m[1]]; return c ? respuesta(200, { contact: c }) : respuesta(400, { message: 'no existe' }); }
  if (metodo === 'GET' && ruta === '/users/') return mia(q.get('locationId')) ? respuesta(200, { users: A.usuarios }) : respuesta(403, {});
  if (metodo === 'GET' && ruta === '/conversations/search') {
    if (!mia(q.get('locationId'))) return respuesta(403, {});
    return respuesta(200, { conversations: A.convs.filter(function (c) { return !q.get('contactId') || c.contactId === q.get('contactId'); }) });
  }
  if (metodo === 'GET' && (m = ruta.match(/^\/conversations\/([A-Za-z0-9]+)\/messages$/))) { const l = A.mensajes[m[1]]; return l ? respuesta(200, { messages: { messages: l } }) : respuesta(404, {}); }
  if (metodo === 'POST' && ruta === '/conversations/messages') {
    if (A.sinPermisoEnviar) return respuesta(401, {});
    const c = A.contactos[cuerpo.contactId];
    return c ? respuesta(201, { messageId: 'msg' + GHL.llamadas.length }) : respuesta(400, {});
  }
  return respuesta(404, { message: 'ruta no simulada: ' + metodo + ' ' + ruta });
};

// ── Utilidades ───────────────────────────────────────────────────────────────
function cargarModulos() {
  Object.keys(require.cache).forEach(function (k) { if (/api[\\/](intelligence-dentalmarin|_dentalmarin-ghl|_intel-sesion)\.js$/.test(k)) delete require.cache[k]; });
  return { H: require('../api/intelligence-dentalmarin.js'), G: require('../api/_dentalmarin-ghl.js') };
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

let ok = 0;
async function prueba(nombre, fn) {
  try { nuevoGhl(); ponerEnv(); await fn(); ok++; console.log('✔', nombre); } catch (e) { console.error('✘', nombre, '\n ', e.stack); process.exitCode = 1; }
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
    for (const a of ['sugerir', 'noa', 'agente', 'propietario']) assert.strictEqual((await llamar(x.H, 'POST', a, { contacto: 'paContacto0001', sede: 'patraix' }, ck)).codigo, 405, a);
  });

  await prueba('salir borra las dos cookies', async function () {
    const x = cargarModulos();
    const r = await llamar(x.H, 'POST', 'salir', {}, await entrarAdmin(x.H));
    const sc = r.cab['Set-Cookie'].join('\n');
    assert.ok(/qi_dentalmarin=; Path=\/api; Max-Age=0/.test(sc) && /qi_dentalmarin_u=; Path=\/api; Max-Age=0/.test(sc));
  });

  console.log(ok + ' pruebas correctas' + (process.exitCode ? ' (alguna ha fallado)' : ''));
})();
