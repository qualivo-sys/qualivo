// Prueba CONTRA LA API REAL de GHL de los receptores de la web de CANCOMAR, con contactos ficticios
// («PRUEBA web» y «PRUEBA pedido», emails @example.com, sin teléfono y sin la etiqueta «prueba», para que
// ningún workflow les escriba). Al acabar BORRA solo los contactos que ha creado, por ID.
//   CANCOMAR_GHL_API_KEY=… CANCOMAR_GHL_LOCATION_ID=… node herramientas/cancomar-web-prueba-ghl.js
// No imprime el token.

const assert = require('assert');
const crypto = require('crypto');
const { Readable } = require('stream');
const G = require('../api/_cancomar-escribe.js');
const WEB = require('../api/cancomar-web.js');
const PED = require('../api/cancomar-pedido.js');

process.env.CANCOMAR_WEBHOOK_SECRET = crypto.randomBytes(24).toString('base64url');
process.env.CANCOMAR_WC_SECRET = crypto.randomBytes(24).toString('base64url');
const sufijo = Date.now().toString(36);
const creados = new Set();

function req(cuerpo, cabeceras, query) { const r = Readable.from([Buffer.from(cuerpo)]); r.method = 'POST'; r.headers = cabeceras || {}; r.query = query || {}; return r; }
function res() { const o = { cab: {} }; o.setHeader = function () {}; o.status = function (c) { o.codigo = c; return o; }; o.json = function (j) { o.cuerpo = j; return o; }; return o; }
async function ficha(id) {
  await new Promise(function (ok) { setTimeout(ok, 4000); }); // el buscador de tratos de GHL tarda 1-3 s
  const c = (await G.ghl('GET', '/contacts/' + id)).contact;
  const porId = (await G.campos()).porId, v = {};
  (c.customFields || []).forEach(function (x) { v[porId[x.id]] = x.value != null ? x.value : x.fieldValue; });
  const p = await G.pipeline(), tratos = await G.tratosDe(id);
  return { c: c, v: v, tratos: tratos.map(function (t) { return { id: t.id, status: t.status, etapa: (p.stages[G.posicion(p, t.pipelineStageId)] || {}).name, valor: t.monetaryValue }; }), notas: await G.notas(id) };
}
async function web(cuerpo) {
  const r = res(); await WEB(req(cuerpo, { 'content-type': 'application/x-www-form-urlencoded' }, { k: process.env.CANCOMAR_WEBHOOK_SECRET }), r);
  assert.strictEqual(r.codigo, 200, JSON.stringify(r.cuerpo)); assert.strictEqual(r.cuerpo.ok, true, JSON.stringify(r.cuerpo));
  creados.add(r.cuerpo.contactId); return r.cuerpo;
}
async function pedido(o, topic) {
  const b = Buffer.from(JSON.stringify(o));
  const r = res(); await PED(req(b, { 'x-wc-webhook-topic': topic, 'x-wc-webhook-signature': crypto.createHmac('sha256', process.env.CANCOMAR_WC_SECRET).update(b).digest('base64') }), r);
  assert.strictEqual(r.codigo, 200); if (r.cuerpo.contactId) creados.add(r.cuerpo.contactId); return r.cuerpo;
}

(async function () {
  const p = await G.pipeline();
  console.log('Embudo:', p.nombre, '·', p.stages.map(function (s) { return s.name; }).join(' | '));
  try {
    // ── 1. Formulario de Elementor ──
    const emailWeb = 'prueba-web-' + sufijo + '@example.com';
    const form = 'form[name]=Contacto&fields[name][title]=Nombre&fields[name][value]=PRUEBA+web&fields[email][title]=Email&fields[email][value]=' + encodeURIComponent(emailWeb) +
      '&fields[c][title]=Curso&fields[c][value]=Formaci%C3%B3n+B%C3%A1sica&fields[m][title]=Mensaje&fields[m][value]=Mensaje+de+prueba+de+Qualivo' +
      '&meta[page_url][value]=' + encodeURIComponent('https://cancomar.es/contacto/?utm_source=prueba&utm_campaign=qualivo');
    const r1 = await web(form);
    console.log('web 1.º envío:', JSON.stringify(r1));
    let f = await ficha(r1.contactId);
    assert.strictEqual(r1.trato, 'creado');
    assert.ok(f.c.tags.indexOf('origen-web') > -1 && f.c.tags.indexOf('nuevo') > -1 && f.c.tags.indexOf('prueba') === -1, 'etiquetas ' + f.c.tags);
    assert.strictEqual(f.v.origen, 'Web'); assert.strictEqual(f.v.curso, 'Formación Básica'); assert.ok(/Mensaje de prueba/.test(f.v.comentarios));
    assert.strictEqual(f.v.utm_source, 'prueba');
    assert.strictEqual(f.tratos.length, 1); assert.strictEqual(f.tratos[0].etapa, p.stages[0].name);
    assert.strictEqual(f.notas.length, 1);
    console.log('  ✔ contacto, etiquetas', f.c.tags.join(','), '· trato en «' + f.tratos[0].etapa + '» · 1 nota');

    const r2 = await web(form.replace('Mensaje+de+prueba', 'Segundo+mensaje'));
    f = await ficha(r2.contactId);
    assert.strictEqual(r2.contactId, r1.contactId, 'duplicó el contacto'); assert.strictEqual(r2.trato, 'ya-abierto');
    assert.strictEqual(f.tratos.length, 1); assert.strictEqual(f.notas.length, 2); assert.ok(/Segundo mensaje/.test(f.v.comentarios) && /Mensaje de prueba/.test(f.v.comentarios));
    console.log('  ✔ 2.º envío: mismo contacto, sin otro trato, 2 notas, comentarios acumulados');

    // ── 2. Pedido de WooCommerce ──
    const o = { id: 900000 + Math.floor(Math.random() * 99999), status: 'pending', total: '390.00', currency: 'EUR', payment_method_title: 'Transferencia',
      billing: { first_name: 'PRUEBA', last_name: 'pedido', email: 'prueba-pedido-' + sufijo + '@example.com', phone: '' },
      line_items: [{ name: 'Curso de prueba <b>STCW</b>', quantity: 1, total: '390.00', meta_data: [{ key: 'tipos-de-pago', display_value: 'Pago único' }] }] };
    o.number = String(o.id);
    const a = await pedido(o, 'order.created');
    console.log('pedido pendiente:', JSON.stringify(a));
    f = await ficha(a.contactId);
    const esperada = (G.etapaPorNombre(p, PED._interno.ETAPAS.pending.patrones) || p.stages[1]).name;
    assert.strictEqual(f.tratos.length, 1); assert.strictEqual(f.tratos[0].etapa, esperada);
    assert.ok(f.c.tags.indexOf('pedido-web') > -1 && f.c.tags.indexOf('origen-web') > -1 && f.c.tags.indexOf('prueba') === -1);
    assert.strictEqual(String(f.v.curso), 'Curso de prueba STCW'); assert.strictEqual(Number(f.v.importe), 390); assert.ok(/Transferencia/.test(f.v.forma_pago));
    console.log('  ✔ trato en «' + esperada + '», etiquetas', f.c.tags.join(','), '· curso, importe y forma de pago');

    // mismo pedido y estado: «Pedido actualizado» justo después (memoria) y tras vaciar la memoria (nota en GHL)
    const b = await pedido(o, 'order.updated');
    assert.strictEqual(b.duplicado, true);
    PED._interno.vistos.clear();
    const c = await pedido(o, 'order.updated');
    assert.strictEqual(c.duplicado, true);
    f = await ficha(a.contactId); assert.strictEqual(f.notas.length, 1); assert.strictEqual(f.tratos.length, 1);
    console.log('  ✔ repetido ×2 (memoria y nota en GHL): sin cambios, 1 nota, 1 trato');

    o.status = 'processing'; o.date_paid = new Date().toISOString().slice(0, 19); o.payment_method_title = 'Tarjeta';
    const d = await pedido(o, 'order.updated');
    f = await ficha(a.contactId);
    const pagada = G.etapaPorNombre(p, PED._interno.ETAPAS.processing.patrones).name;
    assert.strictEqual(d.trato, 'movido'); assert.strictEqual(f.tratos.length, 1); assert.strictEqual(f.tratos[0].etapa, pagada);
    assert.strictEqual(Number(f.v.importe_pagado), 390); assert.ok(f.v.fecha_matricula, 'sin fecha de matrícula');
    console.log('  ✔ procesando → «' + pagada + '», importe pagado', f.v.importe_pagado, '· fecha matrícula', String(f.v.fecha_matricula).slice(0, 10));

    o.status = 'on-hold';
    const e = await pedido(o, 'order.updated');
    f = await ficha(a.contactId);
    assert.strictEqual(e.trato, 'se-queda'); assert.strictEqual(f.tratos[0].etapa, pagada);
    console.log('  ✔ en espera después de pagado: el trato no retrocede');
    console.log('\nTODO CORRECTO');
  } catch (err) {
    console.error('\nFALLO:', err.message); process.exitCode = 1;
  } finally {
    // ── 3. Limpieza: solo los contactos creados en esta prueba, por ID ──
    for (const id of creados) {
      const antes = await G.tratosDe(id).catch(function () { return []; });
      await G.ghl('DELETE', '/contacts/' + id).then(function () { console.log('borrado contacto', id); }, function (e) { console.error('NO se pudo borrar', id, e.message); });
      for (const t of antes) {
        const sigue = await G.ghl('GET', '/opportunities/' + t.id).then(function () { return true; }, function () { return false; });
        if (sigue) await G.ghl('DELETE', '/opportunities/' + t.id).then(function () { console.log('  borrado su trato', t.id); }, function (e) { console.error('  NO se pudo borrar el trato', t.id, e.message); });
        else console.log('  su trato', t.id, 'ya no existe (GHL lo borra con el contacto)');
      }
    }
  }
})();
