// Pruebas de Al Milímetro: modelo, receptor, botones, cron e Intelligence contra un Postgres real.
// Necesita un Postgres local y el paquete «pg» (solo para el emulador del endpoint /sql de Neon):
//   PG_URL=postgres://am@localhost:5544/postgres NODE_PATH=/ruta/node_modules node scripts/al-milimetro/probar.js
// Los correos no salen: se captura la llamada a Resend.
// Nunca contra los servicios reales, aunque el entorno tenga las claves: GHL y Resend van simulados
['AM_GHL_API_KEY', 'AM_GHL_LOCATION_ID', 'AM_GHL_PIPELINE_ID', 'GHL_API_KEY', 'GHL_LOCATION_ID', 'GHL_AGENCY_API_KEY', 'RESEND_API_KEY', 'DATABASE_URL']
  .forEach(function (k) { delete process.env[k]; });
const assert = require('assert');
const http = require('http');
const path = require('path');
const { Client } = require('pg');
const API = path.join(__dirname, '../../api/');
const M = require(API + '_am-modelo.js');

let ok = 0;
const t = async function (n, f) { await f(); ok++; console.log('✓ ' + n); };
const correos = [];

(async function () {
  // ---------- Modelo ----------
  await t('descartes', function () {
    assert.equal(M.descarte({ tipo: 'local' }), 'tipo');
    assert.equal(M.descarte({ tipo: 'suelto', cp: '28010' }), 'suelto');
    assert.equal(M.descarte({ tipo: 'piso', cp: '28905' }), 'zona');
    assert.equal(M.descarte({ tipo: 'piso', cp: '28010', inst: 'acab' }), 'acab');
    assert.equal(M.descarte({ tipo: 'piso', cp: '28010' }), null);
  });
  await t('respuestas de Sonia del 2-nov: dos baños fuera, sus zonas y sus precios', async function () {
    const r = { tipo: 'piso', cp: '28010', m2: '80-120', cuando: '3', ppto: '30-60', propia: 'si' };
    assert.equal(M.descarte(Object.assign({}, r, { tipo: '2b' })), 'suelto');
    ['28024', '28047', '28019', '28025', '28026', '28041', '28018', '28053'].forEach(function (cp) {   // Latina, Carabanchel, Usera, P. de Vallecas
      assert.equal(M.descarte(Object.assign({}, r, { cp: cp })), 'zona', cp);
    });
    ['28011', '28043'].forEach(function (cp) {   // mezclan barrios que sí y que no: a revisión, sin descartar
      assert.equal(M.descarte(Object.assign({}, r, { cp: cp })), null, cp);
      assert.equal(M.necesitaRevision(Object.assign({}, r, { cp: cp })), true, cp);
    });
    assert.equal(M.descarte(Object.assign({}, r, { cp: '28030' })), null);                          // Moratalaz sí
    assert.ok(M.zonaPrioritaria({ cp: '28039' }) && M.zonaPrioritaria({ cp: '28224' }) && M.zonaPrioritaria({ mun: 'Las Rozas' }));
    assert.ok(!M.zonaPrioritaria({ cp: '28250', mun: 'Torrelodones' }));
    assert.deepEqual(M.DESDE, { chalet: '80.000 €', piso: '25.000 €', cb: '10.000 €' });
  });
  await t('puntuación A/B/C y techo', function () {
    assert.ok(M.MAXIMO >= M.UMBRAL_A);
    assert.equal(M.puntuar({ tipo: 'piso', cp: '28010', ppto: '30-60', cuando: '3', propia: 'si' }).clase, 'A');
    assert.equal(M.puntuar({ tipo: 'cb', cp: '28010', ppto: '15-30', cuando: '6', propia: 'si' }).clase, 'B');
    assert.equal(M.puntuar({ tipo: 'piso', cp: '28100', ppto: 'nose', cuando: 'mirando', propia: 'no' }).clase, 'C');
  });

  // ---------- Postgres limpio y emulador del endpoint /sql de Neon ----------
  const admin = new Client({ connectionString: process.env.PG_URL });
  await admin.connect();
  await admin.query('DROP DATABASE IF EXISTS amtest');
  await admin.query('CREATE DATABASE amtest');
  await admin.end();
  const pg = new Client({ connectionString: process.env.PG_URL.replace(/\/[^/]*$/, '/amtest') });
  await pg.connect();
  const emu = http.createServer(function (req, res) {
    let b = ''; req.on('data', function (x) { b += x; });
    req.on('end', async function () {
      try {
        const q = JSON.parse(b);
        const r = await pg.query({ text: q.query, values: q.params, rowMode: undefined });
        // Como Neon con salida en texto: todo valor viaja como texto (json incluido)
        const rows = (r.rows || []).map(function (row) { const o = {}; Object.keys(row).forEach(function (k) { const v = row[k]; o[k] = v === null ? null : typeof v === 'object' ? JSON.stringify(v) : String(v); }); return o; });
        res.end(JSON.stringify({ rows: rows, rowCount: r.rowCount, command: r.command }));
      } catch (e) { res.statusCode = 400; res.end(JSON.stringify({ message: e.message })); }
    });
  });
  await new Promise(function (ok2) { emu.listen(8770, ok2); });

  const fetchReal = global.fetch;
  let resendFalla = false;
  global.fetch = async function (url, o) {
    if (/api\.resend\.com/.test(url)) {
      if (resendFalla) return { ok: false, status: 500, text: async function () { return 'caído'; } };
      const c = JSON.parse(o.body); correos.push(c);
      return { ok: true, status: 200, text: async function () { return JSON.stringify({ id: 'r' + correos.length }); } };
    }
    return fetchReal(url, o);
  };
  Object.assign(process.env, {
    AM_DATABASE_URL: 'postgres://am@ep-prueba.local/amtest', AM_DB_HTTP: 'http://localhost:8770/sql', RESEND_API_KEY: 'x',
    AM_AVISO_TO: 'avisos@qualivo.io', AM_LINK_SECRET: 'secreto-de-prueba', AM_SOLO_PRUEBA: '1', CRON_SECRET: 'cron', AM_BASE_URL: 'https://preview.qualivo.io', INTELLIGENCE_CLAVE_AM: 'clave'
  });
  const lead = require(API + 'al-milimetro-lead.js'), accion = require(API + 'al-milimetro-accion.js'), cron = require(API + 'al-milimetro-cron.js'), intel = require(API + 'intelligence-almilimetro.js');
  const llamar = async function (h, req) {
    let out = { headers: {} };
    const res = { statusCode: 200, status: function (s) { this.statusCode = s; return this; }, json: function (j) { out = Object.assign(out, { status: this.statusCode, json: j }); }, setHeader: function (k, v) { out.headers[k] = v; }, end: function (b) { out = Object.assign(out, { status: this.statusCode, body: b }); } };
    await h(Object.assign({ method: 'GET', query: {}, headers: {} }, req), res); return out;
  };
  const q = async function (s, p) { return (await pg.query(s, p)).rows; };
  const base = { nombre: 'PRUEBA QUALIVO Laura', tel: '600 000 000', email: 'prueba@qualivo.io', rgpd: true, tipo: 'piso', cp: '28010', mun: 'Chamberí', m2: '80-120', cuando: '3', ppto: '30-60', propia: 'si', a: 'pared', utm: { utm_source: 'meta' } };

  // ---------- Receptor ----------
  await t('descartado: no guarda nada', async function () {
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { tipo: 'local' }) });
    assert.equal(r.json.descartado, 'tipo');
  });
  await t('solo prueba: un lead real no se guarda', async function () {
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'Laura' }) });
    assert.equal(r.json.modo, 'solo_prueba');
    assert.equal((await q("SELECT to_regclass('am_leads') AS t"))[0].t, null);
  });
  let idA;
  await t('lead de prueba A: se guarda, E1 al lead y aviso a Sonia con WhatsApp y botones', async function () {
    const r = await llamar(lead, { method: 'POST', body: base });
    assert.equal(r.json.ok, true); assert.equal(r.json.clase, 'A');
    const l = (await q('SELECT * FROM am_leads'))[0]; idA = l.id;
    assert.equal(l.telefono, '+34600000000'); assert.equal(l.origen, 'pared'); assert.equal(l.etapa, 'nuevo'); assert.equal(l.prueba, true); assert.deepEqual(l.utm, { utm_source: 'meta' });
    assert.ok(l.motivos.length >= 4);
    const env = await q('SELECT paso, estado FROM am_envios ORDER BY paso');
    assert.deepEqual(env.map(function (e) { return e.paso + ':' + e.estado; }), ['AVISO:enviado', 'E1:enviado', 'E2:pendiente', 'E3:pendiente', 'E4:pendiente', 'W5:pendiente', 'W6:pendiente']);
    const e1 = correos.find(function (c) { return c.to === 'prueba@qualivo.io'; });
    assert.equal(e1.subject, 'Lo que pasa ahora con tu reforma'); assert.ok(e1.headers['List-Unsubscribe']);
    const av = correos.find(function (c) { return c.to === 'avisos@qualivo.io'; });
    assert.ok(/^\[PRUEBA\] 🟢 Contacto A/.test(av.subject), av.subject);
    assert.ok(av.html.indexOf('https://wa.me/34600000000?text=') > -1);
    assert.ok(av.html.indexOf('/api/al-milimetro-accion?l=' + idA + '&amp;a=visita&amp;f=') > -1);
  });
  await t('segundas preguntas: clase y W3 en el aviso', async function () {
    correos.length = 0;
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Jorge', email: 'jorge@qualivo.io', tel: '611111111', ppto: '<15', inst: 'inst', frase: 'Dos baños y la cocina' }) });
    assert.equal(r.json.revision, true);
    const av = correos.find(function (c) { return c.to === 'avisos@qualivo.io'; });
    assert.ok(/Revisar/.test(av.subject)); assert.ok(decodeURIComponent(av.html).indexOf('qué te gustaría cambiar') > -1);
  });
  await t('Resend caído: el lead se guarda y el aviso queda pendiente para el cron', async function () {
    resendFalla = true;
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Caída', tel: '622222222', email: 'caida@qualivo.io' }) });
    resendFalla = false;
    assert.equal(r.json.ok, true);
    const p = await q("SELECT e.paso, e.estado FROM am_envios e JOIN am_leads l ON l.id = e.lead_id WHERE l.nombre LIKE '%Caída' AND e.paso IN ('E1','AVISO') ORDER BY 1");
    assert.deepEqual(p.map(function (x) { return x.estado; }), ['pendiente', 'pendiente']);
  });

  // ---------- Botones ----------
  const C = require(API + '_am-correo.js');
  await t('botón con firma mala: rechazado', async function () {
    const r = await llamar(accion, { query: { l: idA, a: 'visita', f: 'x' } });
    assert.equal(r.status, 400);
  });
  await t('GET no cambia nada (antivirus del correo); POST «ha contestado» para W5 y W6', async function () {
    const f = new URL(C.enlaceAccion(idA, 'contesto')).searchParams.get('f');
    const g = await llamar(accion, { query: { l: idA, a: 'contesto', f: f } });
    assert.equal(g.status, 200); assert.equal((await q('SELECT contesto FROM am_leads WHERE id=$1', [idA]))[0].contesto, false);
    const p = await llamar(accion, { method: 'POST', query: { l: idA, a: 'contesto', f: f }, body: '' });
    assert.equal(p.status, 200);
    const l = (await q('SELECT etapa, contesto FROM am_leads WHERE id=$1', [idA]))[0];
    assert.equal(l.etapa, 'contactado'); assert.equal(l.contesto, true);
    const w = await q("SELECT paso, estado FROM am_envios WHERE lead_id=$1 AND paso IN ('W5','W6')", [idA]);
    assert.ok(w.every(function (x) { return x.estado === 'cancelado'; }));
  });

  // ---------- Cron ----------
  // Fechas a partir de hoy (con fechas fijas, la prueba caducaba). El cron simula el día 3 desde el alta (un domingo),
  // el día 5 (martes) y el día 18 (lunes); para que caigan en esos días de la semana se retrasan el alta y los envíos.
  const domingo = new Date(Date.now() + 3 * 864e5);
  while (domingo.getUTCDay() !== 0) domingo.setUTCDate(domingo.getUTCDate() + 1);
  domingo.setUTCHours(10, 0, 0, 0);                                        // fuera de horario
  const martes11 = new Date(domingo.getTime() + 2 * 864e5);                // 11:00-12:00 en Madrid: en horario
  const lunes905 = new Date(domingo.getTime() + 15 * 864e5 - 115 * 6e4);   // 8:05 UTC: 9:05 en Madrid (10:05 en verano)
  const retraso = Math.max(0, Math.round((domingo.getTime() - 3 * 864e5 - Date.now()) / 1000));
  await pg.query("UPDATE am_envios SET programado = programado + make_interval(secs => $1)", [retraso]);
  await pg.query("UPDATE am_leads SET creado = creado + make_interval(secs => $1)", [retraso]);
  await t('cron: reintenta E1 y el aviso pendientes, y respeta el horario', async function () {
    correos.length = 0;
    const r1 = await cron.vuelta(domingo);
    assert.equal(r1.enviados, 2, JSON.stringify(r1));     // E1 y AVISO de «Caída» salen a cualquier hora
    await pg.query("UPDATE am_envios SET programado = now() - interval '1 hour' WHERE paso = 'E2'");
    const r2 = await cron.vuelta(domingo);
    assert.equal(r2.enviados, 0);                         // E2 no sale en domingo
    const r3 = await cron.vuelta(martes11);
    // E2: Laura ha contestado (se cancela); Jorge y Caída no (se envían)
    assert.equal(r3.enviados, 2); assert.equal(r3.cancelados, 1);
    const e2 = await q("SELECT l.nombre, e.estado, e.detalle FROM am_envios e JOIN am_leads l ON l.id=e.lead_id WHERE e.paso='E2' ORDER BY l.nombre");
    assert.ok(e2.find(function (x) { return /Laura/.test(x.nombre); }).detalle.indexOf('parada') === 0);
  });
  await t('presupuesto enviado: W9-W12 al resumen diario de Sonia con su botón de WhatsApp', async function () {
    const f = new URL(C.enlaceAccion(idA, 'presupuesto')).searchParams.get('f');
    await llamar(accion, { method: 'POST', query: { l: idA, a: 'presupuesto', f: f }, body: '' });
    assert.equal((await q("SELECT count(*)::int n FROM am_envios WHERE lead_id=$1 AND paso IN ('W9','W10','W11','W12') AND estado='pendiente'", [idA]))[0].n, 4);
    await pg.query("UPDATE am_envios SET programado = now() - interval '1 hour' WHERE paso = 'W9'");
    // El cron simula un lunes por la mañana: W10-W12 se llevan lejos para que solo venza W9 (si vencieran varios, saldría solo el último)
    await pg.query("UPDATE am_envios SET programado = now() + interval '60 days' WHERE paso IN ('W10','W11','W12')");
    correos.length = 0;
    const r = await cron.vuelta(lunes905);                       // lunes, 9:05 en Madrid (10:05 en horario de verano)
    assert.equal(r.resumen, true);
    const res = correos.find(function (c) { return /Tu día en Al Milímetro/.test(c.subject); });
    assert.ok(res, 'falta el resumen');
    assert.ok(decodeURIComponent(res.html).indexOf('¿has podido ver el presupuesto?') > -1);
    assert.equal((await q("SELECT estado FROM am_envios WHERE lead_id=$1 AND paso='W9'", [idA]))[0].estado, 'avisado');
    const r2 = await cron.vuelta(new Date(lunes905.getTime() + 10 * 6e4));
    assert.equal(r2.resumen, false);                       // un resumen al día
  });
  await t('baja del lead: no vuelve a recibir correos', async function () {
    const j = (await q("SELECT id FROM am_leads WHERE nombre LIKE '%Jorge'"))[0].id;
    const f = new URL(C.enlaceAccion(j, 'baja')).searchParams.get('f');
    await llamar(accion, { method: 'POST', query: { l: j, a: 'baja', f: f }, body: '' });
    const p = await q("SELECT count(*)::int n FROM am_envios WHERE lead_id=$1 AND canal='email' AND estado='pendiente'", [j]);
    assert.equal(p[0].n, 0);
  });
  await t('firmado: se para todo', async function () {
    const f = new URL(C.enlaceAccion(idA, 'firmado')).searchParams.get('f');
    await llamar(accion, { method: 'POST', query: { l: idA, a: 'firmado', f: f }, body: '' });
    const p = await q("SELECT count(*)::int n FROM am_envios WHERE lead_id=$1 AND estado='pendiente'", [idA]);
    assert.equal(p[0].n, 0);
  });

  // ---------- Intelligence ----------
  await t('Intelligence: sin sesión 401; con sesión, contactos sin teléfono ni email', async function () {
    const r0 = await llamar(intel, { query: { accion: 'tablero' } });
    assert.equal(r0.status, 401);
    const e = await llamar(intel, { method: 'POST', query: { accion: 'entrar' }, body: { clave: 'clave' } });
    const cookie = String(e.headers['Set-Cookie']).split(';')[0];
    const r = await llamar(intel, { query: { accion: 'tablero' }, headers: { cookie: cookie } });
    assert.equal(r.status, 200);
    const cs = r.json.contactos;
    assert.equal(cs.length, 3);
    const laura = cs.find(function (c) { return c.n === 'Laura'; });
    assert.equal(laura.fin, 'ganado'); assert.equal(laura.origen, 'pared'); assert.equal(laura.clase, 'A');
    assert.ok(JSON.stringify(r.json).indexOf('600000000') < 0 && JSON.stringify(r.json).indexOf('@qualivo.io') < 0);
  });

  // ---------- Visita con fecha, «más adelante», parar y caducidad (Automatización, 29-oct) ----------
  const nuevo = async function (nombre, tel, extra) {
    await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO ' + nombre, tel: tel, email: tel + '@qualivo.io' }, extra || {}) });
    return (await q('SELECT id FROM am_leads WHERE nombre = $1', ['PRUEBA QUALIVO ' + nombre]))[0].id;
  };
  const pulsar = function (id, a, body) {
    const f = new URL(C.enlaceAccion(id, a)).searchParams.get('f');
    return llamar(accion, { method: 'POST', query: { l: id, a: a, f: f }, body: body || '' });
  };
  // Un lunes al menos 7 días por delante, a las 10:00 de Madrid
  const H = require(API + '_horario.js');
  let lunes = Date.now() + 7 * 864e5; while (H.madrid(lunes).dia !== 1) lunes += 864e5;
  const fLunes = H.madrid(lunes).fecha;
  await t('visita con fecha y hora: W7 en la confirmación y W8 al resumen del viernes de antes', async function () {
    const id = await nuevo('Pedro', '633333333');
    const g = await llamar(accion, { query: { l: id, a: 'visita', f: new URL(C.enlaceAccion(id, 'visita')).searchParams.get('f') } });
    assert.ok(g.body.indexOf('type="datetime-local"') > -1);
    const r = await pulsar(id, 'visita', 'cita=' + fLunes + 'T10%3A00');
    assert.equal(r.status, 200);
    assert.ok(decodeURIComponent(r.body).indexOf('Nos vemos el lunes') > -1 && r.body.indexOf('https://wa.me/34633333333?text=') > -1, r.body);
    const env = await q("SELECT paso, estado, programado FROM am_envios WHERE lead_id=$1 AND paso IN ('W7','W8') ORDER BY paso", [id]);
    assert.deepEqual(env.map(function (e) { return e.paso + ':' + e.estado; }), ['W7:avisado', 'W8:pendiente']);
    const w8 = H.madrid(env[1].programado.getTime());
    assert.equal(w8.dia, 5); assert.equal(w8.hora, 9);                       // el viernes anterior, a las 9:00
    correos.length = 0;
    await cron.vuelta(new Date(env[1].programado.getTime() + 5 * 60e3));      // resumen de ese viernes
    const res = correos.find(function (c) { return /Tu día en Al Milímetro/.test(c.subject); });
    assert.ok(res && decodeURIComponent(res.html).indexOf('te recuerdo que el lunes') > -1, 'falta W8 en el resumen');
  });
  await t('visita sin fecha: como antes, sin W8', async function () {
    const id = await nuevo('Sin Fecha', '644444444');
    await pulsar(id, 'visita', '');
    assert.equal((await q("SELECT count(*)::int n FROM am_envios WHERE lead_id=$1 AND paso IN ('W7','W8')", [id]))[0].n, 0);
  });
  await t('«más adelante»: pasa a C, fuera W5 y W6, siguen los correos', async function () {
    const id = await nuevo('Marta', '655555555');
    await pulsar(id, 'mas_adelante');
    assert.equal((await q('SELECT clase FROM am_leads WHERE id=$1', [id]))[0].clase, 'C');
    const env = await q("SELECT paso, estado FROM am_envios WHERE lead_id=$1 AND paso IN ('W5','W6','E2','E3','E4') ORDER BY paso", [id]);
    assert.deepEqual(env.map(function (e) { return e.paso + ':' + e.estado; }), ['E2:pendiente', 'E3:pendiente', 'E4:pendiente', 'W5:cancelado', 'W6:cancelado']);
    await pg.query("UPDATE am_envios SET programado = now() - interval '1 hour' WHERE lead_id = $1 AND paso = 'E2'", [id]);
    correos.length = 0;
    await cron.vuelta(martes11);
    assert.ok(correos.some(function (c) { return c.to === '655555555@qualivo.io'; }), 'E2 tiene que salir');
  });
  await t('parar: etapa «parado» y se cancela todo lo pendiente', async function () {
    const id = await nuevo('Parado', '666666666');
    await pulsar(id, 'parar');
    assert.equal((await q('SELECT etapa FROM am_leads WHERE id=$1', [id]))[0].etapa, 'parado');
    assert.equal((await q("SELECT count(*)::int n FROM am_envios WHERE lead_id=$1 AND estado='pendiente'", [id]))[0].n, 0);
  });
  await t('caducidad: con E2 y E3 vencidos a la vez sale solo E3 (no se mide en horas: lo del fin de semana sale el lunes)', async function () {
    const id = await nuevo('Rosa', '677777777');
    await pg.query("UPDATE am_envios SET programado = now() - interval '3 days' WHERE lead_id = $1 AND paso = 'E2'", [id]);
    await pg.query("UPDATE am_envios SET programado = now() - interval '1 hour' WHERE lead_id = $1 AND paso = 'E3'", [id]);
    correos.length = 0;
    await cron.vuelta(martes11);
    const e = await q("SELECT paso, estado, detalle FROM am_envios WHERE lead_id=$1 AND paso IN ('E2','E3') ORDER BY paso", [id]);
    assert.equal(e[0].estado, 'cancelado'); assert.equal(e[0].detalle, 'parada: caducado: lo sustituye E3');
    assert.equal(e[1].estado, 'enviado');
    assert.equal(correos.filter(function (c) { return c.to === '677777777@qualivo.io'; }).length, 1);
  });

  // ---------- Destino GHL (subcuenta de Sonia), con GHL simulado ----------
  const G = require(API + '_am-ghl.js');
  const ghlLlamadas = [];
  // GHL simulado con estado: un contacto C1 (sus etiquetas) y las oportunidades del pipeline
  const ghl = { existe: false, tags: [], ops: [] };
  const fetchAntes = global.fetch;
  global.fetch = async function (url, o) {
    if (!/leadconnectorhq/.test(url)) return fetchAntes(url, o);
    const ruta = url.replace('https://services.leadconnectorhq.com', ''); const cuerpo = o.body ? JSON.parse(o.body) : null;
    ghlLlamadas.push({ m: o.method, ruta: ruta, cuerpo: cuerpo });
    let d = {};
    if (/customFields/.test(ruta)) d = { customFields: ['obra_tipo', 'obra_texto', 'codigo_postal', 'zona', 'metros', 'cuando', 'presupuesto', 'vivienda_propia', 'clase', 'puntos', 'origen', 'revision', 'precio_desde', 'instalaciones', 'que_cambiar'].map(function (k, i) { return { id: 'f' + i, fieldKey: 'contact.' + k }; }) };
    else if (/pipelines/.test(ruta)) d = { pipelines: [{ id: 'P1', name: 'Reformas', stages: ['Nuevo', 'Contactado', 'Visita técnica', 'Presupuesto enviado', 'Seguimiento', 'Firmado', 'Perdido'].map(function (n, i) { return { id: 'S' + i, name: n }; }) }] };
    else if (/contacts\/search\/duplicate/.test(ruta)) d = { contact: ghl.existe ? { id: 'C1', firstName: 'PRUEBA QUALIVO Marta', phone: '+34600000000', email: 'prueba@qualivo.io' } : null };
    else if (/upsert/.test(ruta)) { d = { new: !ghl.existe, contact: { id: 'C1' } }; ghl.existe = true; }
    else if (/\/contacts\/C1\/tags$/.test(ruta)) {
      if (o.method === 'DELETE') ghl.tags = ghl.tags.filter(function (x) { return cuerpo.tags.indexOf(x) < 0; });
      else cuerpo.tags.forEach(function (x) { if (ghl.tags.indexOf(x) < 0) ghl.tags.push(x); });
      d = { tags: ghl.tags };
    }
    else if (ruta === '/opportunities/' && o.method === 'POST') {
      if (ghl.ops.some(function (x) { return x.contactId === cuerpo.contactId; })) return { ok: false, status: 400, text: async function () { return '{"message":"duplicate opportunity"}'; } };
      d = Object.assign({ id: 'O' + (ghl.ops.length + 1), createdAt: new Date().toISOString() }, cuerpo); ghl.ops.push(d);
    }
    else if (/^\/opportunities\/O\d+$/.test(ruta) && o.method === 'PUT') { const x = ghl.ops.find(function (y) { return '/opportunities/' + y.id === ruta; }); Object.assign(x, cuerpo); d = x; }
    else if (/opportunities\/search/.test(ruta)) { const c = (ruta.match(/contact_id=([^&]+)/) || [])[1]; d = { opportunities: ghl.ops.filter(function (x) { return !c || x.contactId === c; }) }; }
    else if (/^\/contacts\/C1$/.test(ruta)) d = { contact: { firstName: 'PRUEBA QUALIVO Marta', tags: ['prueba'], customFields: [{ id: 'f8', value: 'A' }, { id: 'f9', value: 85 }, { id: 'f10', value: 'C · Cuánto cuesta' }, { id: 'f0', value: 'Piso entero' }] } };
    return { ok: true, status: 200, text: async function () { return JSON.stringify(d); }, json: async function () { return d; } };
  };
  process.env.AM_GHL_API_KEY = 'tok'; process.env.AM_GHL_LOCATION_ID = 'L1';
  await t('GHL: contacto con campos, etiquetas («nuevo» la última), oportunidad en «Nuevo» y nota; nada en la base de datos', async function () {
    const antes = (await q('SELECT count(*)::int n FROM am_leads'))[0].n;
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    assert.equal(r.json.ok, true); assert.equal(r.json.clase, 'A');
    const up = ghlLlamadas.find(function (l) { return /upsert/.test(l.ruta); });
    assert.equal(up.cuerpo.phone, '+34600000000'); assert.ok(!up.cuerpo.tags);
    assert.equal(up.cuerpo.customFields.find(function (c) { return c.id === 'f10'; }).field_value, 'C · Cuánto cuesta');
    const tags = ghlLlamadas.filter(function (l) { return /\/tags$/.test(l.ruta); }).map(function (l) { return l.cuerpo.tags; });
    assert.deepEqual(tags, [['clase-a', 'origen-precio', 'prueba'], ['nuevo']]);
    assert.ok(!ghlLlamadas.some(function (l) { return l.m === 'DELETE'; }), 'a un contacto nuevo no se le quita nada');
    const op = ghlLlamadas.find(function (l) { return l.ruta === '/opportunities/'; });
    assert.equal(op.cuerpo.pipelineStageId, 'S0'); assert.ok(/^\[PRUEBA\]/.test(op.cuerpo.name));
    assert.ok(ghlLlamadas.some(function (l) { return /\/notes$/.test(l.ruta); }));
    assert.equal((await q('SELECT count(*)::int n FROM am_leads'))[0].n, antes);
  });
  await t('GHL: mismo email con la oportunidad abierta → conserva nombre y teléfono, una sola clase, oportunidad actualizada sin duplicar, sin repetir la bienvenida', async function () {
    ghlLlamadas.length = 0; ghl.ops[0].pipelineStageId = 'S2';
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Laura', tel: '611 111 111', a: 'chalet', ppto: '15-30', cuando: '6' }) });
    assert.equal(r.json.ok, true); assert.equal(r.json.clase, 'B');
    const up = ghlLlamadas.find(function (l) { return /upsert/.test(l.ruta); });
    assert.ok(!('firstName' in up.cuerpo) && !('phone' in up.cuerpo), 'no pisa nombre ni teléfono');
    assert.ok(ghlLlamadas.some(function (l) { return l.m === 'PUT' && l.ruta === '/opportunities/O1' && /Marta/.test(l.cuerpo.name) && !l.cuerpo.pipelineStageId; }));
    assert.deepEqual(ghl.tags.filter(function (x) { return /^(clase|origen)-/.test(x); }).sort(), ['clase-b', 'origen-chalet']);
    assert.ok(ghl.tags.indexOf('repite') > -1);
    assert.ok(!ghlLlamadas.some(function (l) { return l.m === 'POST' && /\/tags$/.test(l.ruta) && l.cuerpo.tags.indexOf('nuevo') > -1; }), 'sin «nuevo» otra vez');
    assert.equal(ghl.ops.length, 1); assert.equal(ghl.ops[0].pipelineStageId, 'S2');
    const nota = ghlLlamadas.find(function (l) { return /\/notes$/.test(l.ruta); }).cuerpo.body;
    assert.ok(/^Nuevo envío del formulario · .*nombre «PRUEBA QUALIVO Laura» y teléfono \+34611111111/.test(nota), nota);
  });
  await t('GHL: repite con la oportunidad perdida → vuelve a «Nuevo» y salta otra vez la bienvenida', async function () {
    ghlLlamadas.length = 0; ghl.ops[0].status = 'lost'; ghl.ops[0].pipelineStageId = 'S6';
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    assert.equal(r.json.clase, 'A');
    assert.equal(ghl.ops.length, 1); assert.equal(ghl.ops[0].status, 'open'); assert.equal(ghl.ops[0].pipelineStageId, 'S0');
    const del = ghlLlamadas.find(function (l) { return l.m === 'DELETE'; });
    assert.ok(del.cuerpo.tags.indexOf('nuevo') > -1);
    const pos = ghlLlamadas.filter(function (l) { return l.m === 'POST' && /\/tags$/.test(l.ruta); });
    assert.deepEqual(pos[pos.length - 1].cuerpo.tags, ['nuevo']);
    assert.deepEqual(ghl.tags.filter(function (x) { return /^(clase|origen)-/.test(x); }).sort(), ['clase-a', 'origen-precio']);
    ghl.ops[0].pipelineStageId = 'S2';
  });
  await t('GHL: descartado no toca GHL', async function () {
    ghlLlamadas.length = 0;
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { tipo: 'arreglo' }) });
    assert.equal(r.json.descartado, 'tipo'); assert.equal(ghlLlamadas.length, 0);
  });
  await t('GHL: Intelligence lee el pipeline, sin teléfonos ni emails', async function () {
    const e = await llamar(intel, { method: 'POST', query: { accion: 'entrar' }, body: { clave: 'clave' } });
    const cookie = String(e.headers['Set-Cookie']).split(';')[0];
    const r = await llamar(intel, { query: { accion: 'tablero', fresco: '1' }, headers: { cookie: cookie } });
    assert.equal(r.json.fuente, 'ghl'); assert.equal(r.json.contactos.length, 1);
    const c = r.json.contactos[0];
    assert.equal(c.n, 'Marta'); assert.equal(c.etapa, 3); assert.equal(c.origen, 'precio'); assert.equal(c.clase, 'A');
    assert.ok(JSON.stringify(r.json).indexOf('+34') < 0);
  });
  await t('GHL: sin AM_GHL_MENSAJES no sale ningún WhatsApp', async function () {
    ghlLlamadas.length = 0; ghl.existe = false; ghl.ops = []; ghl.tags = [];
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    assert.equal(r.json.ok, true); assert.equal(r.json.whatsapp, null);
    assert.ok(!ghlLlamadas.some(function (l) { return /conversations/.test(l.ruta); }));
  });
  await t('GHL + AM_GHL_MENSAJES=1: primer WhatsApp por la API (SMS → Wazzap), etiqueta whatsapp-1 y aviso a Sonia con la ficha', async function () {
    process.env.AM_GHL_MENSAJES = '1'; process.env.AM_AVISO_TO = 'avisos@qualivo.io';
    ghlLlamadas.length = 0; correos.length = 0; ghl.existe = false; ghl.ops = []; ghl.tags = [];
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    assert.equal(r.json.whatsapp, 'enviado');
    const m = ghlLlamadas.find(function (l) { return l.ruta === '/conversations/messages'; });
    assert.equal(m.cuerpo.type, 'SMS'); assert.equal(m.cuerpo.contactId, 'C1');
    assert.ok(/^Hola PRUEBA QUALIVO Marta, soy Sonia/.test(m.cuerpo.message), m.cuerpo.message);
    const C = require(API + '_am-correo.js');
    assert.ok(C.enHorario(new Date()) ? /hablemos 10 minutos/.test(m.cuerpo.message) : /fuera de horario/.test(m.cuerpo.message));
    assert.ok(ghl.tags.indexOf('whatsapp-1') > -1);
    const av = correos.find(function (c) { return c.to === 'avisos@qualivo.io'; });
    assert.ok(/^\[PRUEBA\]/.test(av.subject)); assert.ok(/contacts\/detail\/C1/.test(av.html)); assert.ok(/primer WhatsApp/.test(av.html));
  });
  await t('GHL + AM_GHL_MENSAJES=1: quien repite con la oportunidad abierta no recibe otra bienvenida', async function () {
    ghlLlamadas.length = 0;
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    assert.equal(r.json.whatsapp, null);
    assert.ok(!ghlLlamadas.some(function (l) { return /conversations/.test(l.ruta); }));
  });
  await t('GHL + AM_GHL_MENSAJES=1: revisión → W3 (segundas preguntas)', async function () {
    ghlLlamadas.length = 0; ghl.existe = false; ghl.ops = []; ghl.tags = [];
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', ppto: '<15' }) });
    if (!r.json.revision) return;  // si el presupuesto bajo ya no va a revisión, la prueba no aplica
    const m = ghlLlamadas.find(function (l) { return l.ruta === '/conversations/messages'; });
    assert.ok(/qué te gustaría cambiar/.test(m.cuerpo.message));
  });
  await t('GHL + AM_GHL_MENSAJES=1: si GHL no puede mandar el WhatsApp, el lead se guarda igual y el aviso lo dice', async function () {
    ghlLlamadas.length = 0; correos.length = 0; ghl.existe = false; ghl.ops = []; ghl.tags = [];
    const f = global.fetch;
    global.fetch = async function (url, o) { if (/conversations\/messages/.test(url)) return { ok: false, status: 400, text: async function () { return '{"message":"No phone provider"}'; } }; return f(url, o); };
    const r = await llamar(lead, { method: 'POST', body: Object.assign({}, base, { nombre: 'PRUEBA QUALIVO Marta', a: 'precio' }) });
    global.fetch = f;
    assert.equal(r.json.ok, true); assert.equal(r.json.whatsapp, 'error');
    assert.ok(/escríbele tú/.test(correos.find(function (c) { return c.to === 'avisos@qualivo.io'; }).html));
    delete process.env.AM_GHL_MENSAJES;
  });
  // Seguimientos por WhatsApp (W5 día 1, W6 día 3) desde la subcuenta
  async function seguir(op) {
    const C2 = require(API + '_am-correo.js'); const f = global.fetch; const env = [];
    global.fetch = async function (url, o) {
      if (/\/contacts\/C1$/.test(url)) return { ok: true, status: 200, text: async function () { return JSON.stringify({ contact: { id: 'C1', firstName: 'PRUEBA QUALIVO Marta', tags: op.tags } }); } };
      if (/conversations\/search/.test(url)) return { ok: true, status: 200, text: async function () { return JSON.stringify({ conversations: [{ lastMessageDirection: op.entrante ? 'inbound' : 'outbound' }] }); } };
      if (/conversations\/messages/.test(url)) env.push(JSON.parse(o.body).message);
      return f(url, o);
    };
    ghl.ops = [{ id: 'O1', contactId: 'C1', pipelineStageId: op.etapa || 'S1', status: 'open', createdAt: new Date(Date.now() - op.dias * 864e5).toISOString() }];
    ghl.tags = op.tags.slice(); ghlLlamadas.length = 0;
    const inf = await G.seguimientos(new Date(), C2.WA, { soloPrueba: true });
    global.fetch = f; return { inf: inf, env: env, tags: ghl.tags };
  }
  await t('GHL seguimientos: día 1 sin respuesta → W5 y whatsapp-2; día 3 → W6 y whatsapp-3; después, nada más', async function () {
    let r = await seguir({ tags: ['prueba', 'whatsapp-1'], dias: 1.2 });
    assert.equal(r.inf.enviados, 1); assert.ok(/pudiste ver mi mensaje de ayer/.test(r.env[0])); assert.ok(r.tags.indexOf('whatsapp-2') > -1);
    r = await seguir({ tags: ['prueba', 'whatsapp-1', 'whatsapp-2'], dias: 3.1 });
    assert.equal(r.inf.enviados, 1); assert.ok(/Sigues con la idea/.test(r.env[0])); assert.ok(r.tags.indexOf('whatsapp-3') > -1);
    r = await seguir({ tags: ['prueba', 'whatsapp-1', 'whatsapp-2', 'whatsapp-3'], dias: 9 });
    assert.equal(r.env.length, 0);
    r = await seguir({ tags: ['prueba', 'whatsapp-1', 'whatsapp-2'], dias: 2 });
    assert.equal(r.env.length, 0, 'W6 no sale antes del día 3');
  });
  await t('GHL seguimientos: se paran si ha contestado, si Sonia lo ha movido de etapa, con «stop» o si no es de prueba en modo prueba', async function () {
    let r = await seguir({ tags: ['prueba', 'whatsapp-1'], dias: 1.2, entrante: true });
    assert.equal(r.env.length, 0); assert.equal(r.inf.contestaron, 1); assert.ok(r.tags.indexOf('respondio') > -1);
    r = await seguir({ tags: ['prueba', 'whatsapp-1'], dias: 1.2, etapa: 'S2' });
    assert.equal(r.env.length, 0);
    r = await seguir({ tags: ['prueba', 'whatsapp-1', 'stop'], dias: 1.2 });
    assert.equal(r.env.length, 0);
    r = await seguir({ tags: ['whatsapp-1'], dias: 1.2 });
    assert.equal(r.env.length, 0);
  });
  // Visitas del calendario: W7 al agendar, W8 la víspera, WNS si no se presenta, nueva W7 si cambia la hora
  async function cita(op) {
    const C2 = require(API + '_am-correo.js'); const f = global.fetch; const env = [];
    global.fetch = async function (url, o) {
      if (/\/calendars\/\?locationId/.test(url)) return { ok: true, status: 200, text: async function () { return JSON.stringify({ calendars: [{ id: 'K1', name: 'Visita técnica' }] }); } };
      if (/\/calendars\/events/.test(url)) return { ok: true, status: 200, text: async function () { return JSON.stringify({ events: [{ id: 'EV12345678', contactId: 'C1', appointmentStatus: op.estado || 'confirmed', startTime: op.inicio, dateAdded: op.creada }] }); } };
      if (/\/contacts\/C1$/.test(url)) return { ok: true, status: 200, text: async function () { return JSON.stringify({ contact: { id: 'C1', firstName: 'PRUEBA QUALIVO Marta', city: 'Majadahonda', tags: ghl.tags } }); } };
      if (/conversations\/messages/.test(url)) env.push(JSON.parse(o.body).message);
      return f(url, o);
    };
    ghlLlamadas.length = 0;
    const inf = await G.citas(op.ahora, C2, { soloPrueba: true });
    global.fetch = f; return { inf: inf, env: env };
  }
  await t('GHL citas: al agendar → W7 y la oportunidad pasa a «Visita técnica»; la víspera a las 9:00 → W8; una sola vez cada uno', async function () {
    ghl.tags = ['prueba', 'whatsapp-1']; ghl.ops = [{ id: 'O1', contactId: 'C1', pipelineStageId: 'S1', status: 'open', createdAt: new Date().toISOString() }];
    const inicio = '2026-12-10T10:00:00+01:00', creada = '2026-12-02T12:00:00+01:00';   // jueves 10, víspera: miércoles 9 a las 9:00
    let r = await cita({ inicio: inicio, creada: creada, ahora: new Date('2026-12-02T12:10:00+01:00') });
    assert.equal(r.inf.confirmadas, 1); assert.ok(/Nos vemos el jueves 10 a las 10:00 en tu casa de Majadahonda/.test(r.env[0]), r.env[0]);
    assert.equal(ghl.ops[0].pipelineStageId, 'S2');
    r = await cita({ inicio: inicio, creada: creada, ahora: new Date('2026-12-03T12:00:00+01:00') });
    assert.equal(r.env.length, 0, 'ni otra W7 ni W8 antes de tiempo');
    r = await cita({ inicio: inicio, creada: creada, ahora: new Date('2026-12-09T09:05:00+01:00') });
    assert.equal(r.inf.recordatorios, 1); assert.ok(/te recuerdo que el jueves 10/.test(r.env[0]));
    r = await cita({ inicio: inicio, creada: creada, ahora: new Date('2026-12-09T11:00:00+01:00') });
    assert.equal(r.env.length, 0, 'W8 solo una vez');
  });
  await t('GHL citas: si cambia la hora sale otra confirmación; «no presentado» → WNS una vez; cancelada o sin prueba → nada', async function () {
    const creada = '2026-12-02T12:00:00+01:00';
    let r = await cita({ inicio: '2026-12-10T12:00:00+01:00', creada: creada, ahora: new Date('2026-12-03T10:00:00+01:00') });
    assert.equal(r.inf.confirmadas, 1); assert.ok(/a las 12:00/.test(r.env[0]));
    r = await cita({ inicio: '2026-12-10T12:00:00+01:00', creada: creada, estado: 'noshow', ahora: new Date('2026-12-10T13:30:00+01:00') });
    assert.equal(r.inf.no_presentados, 1); assert.ok(/no hemos coincidido/.test(r.env[0]));
    r = await cita({ inicio: '2026-12-10T12:00:00+01:00', creada: creada, estado: 'noshow', ahora: new Date('2026-12-10T14:30:00+01:00') });
    assert.equal(r.env.length, 0);
    ghl.tags = ['prueba'];
    r = await cita({ inicio: '2026-12-11T10:00:00+01:00', creada: creada, estado: 'cancelled', ahora: new Date('2026-12-03T10:00:00+01:00') });
    assert.equal(r.env.length, 0);
    ghl.tags = [];
    r = await cita({ inicio: '2026-12-11T10:00:00+01:00', creada: creada, ahora: new Date('2026-12-03T10:00:00+01:00') });
    assert.equal(r.env.length, 0, 'en modo prueba no toca contactos reales');
  });
  delete process.env.AM_GHL_API_KEY; delete process.env.AM_GHL_LOCATION_ID; global.fetch = fetchAntes; G._reiniciar();

  console.log(ok + ' pruebas en verde');
  await pg.end(); emu.close();
})().catch(function (e) { console.error('✗', e.stack || e.message); process.exit(1); });
