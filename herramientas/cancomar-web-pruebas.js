// Pruebas SIN RED de los receptores de la web de CANCOMAR (api/cancomar-web.js y api/cancomar-pedido.js):
// parseo de Elementor, firma de WooCommerce, ping, respuestas 401/503 e idempotencia en memoria.
//   node herramientas/cancomar-web-pruebas.js
// No llama a GHL: fetch está sustituido por uno que falla si alguien lo usa.

const assert = require('assert');
const crypto = require('crypto');
const { Readable } = require('stream');

global.fetch = function () { throw new Error('Las pruebas sin red no pueden llamar a fetch'); };
const WEB = require('../api/cancomar-web.js');
const PED = require('../api/cancomar-pedido.js');
const W = WEB._interno, P = PED._interno;

let ok = 0;
function prueba(nombre, fn) { return Promise.resolve().then(fn).then(function () { ok++; console.log('✔', nombre); }, function (e) { console.error('✘', nombre, '\n ', e.message); process.exitCode = 1; }); }

function req(metodo, cuerpo, cabeceras, query) {
  const r = Readable.from([Buffer.from(cuerpo || '')]);
  r.method = metodo; r.headers = cabeceras || {}; r.query = query || {};
  return r;
}
function res() {
  const o = { codigo: 0, cuerpo: null, cab: {} };
  o.setHeader = function (k, v) { o.cab[k] = v; };
  o.status = function (c) { o.codigo = c; return o; };
  o.json = function (j) { o.cuerpo = j; return o; };
  return o;
}

// Lo que manda Elementor Pro con «Advanced Data» activado (form-urlencoded)
const ELEMENTOR_AVANZADO = [
  'form[id]=a1b2c3', 'form[name]=Contacto', 'fields[name][id]=name', 'fields[name][type]=text', 'fields[name][title]=Nombre y apellidos',
  'fields[name][value]=PRUEBA+Web+Ficticio', 'fields[email][id]=email', 'fields[email][type]=email', 'fields[email][title]=Correo+electr%C3%B3nico',
  'fields[email][value]=prueba.web%40example.com', 'fields[field_9f1][id]=field_9f1', 'fields[field_9f1][type]=tel', 'fields[field_9f1][title]=Tel%C3%A9fono',
  'fields[field_9f1][value]=600+00+00+01', 'fields[field_c2][id]=field_c2', 'fields[field_c2][type]=select', 'fields[field_c2][title]=Curso+que+te+interesa',
  'fields[field_c2][value]=Formaci%C3%B3n+B%C3%A1sica+en+Seguridad', 'fields[message][id]=message', 'fields[message][type]=textarea',
  'fields[message][title]=Mensaje', 'fields[message][value]=Quiero+fechas+de+enero', 'fields[acc][id]=acc', 'fields[acc][type]=acceptance',
  'fields[acc][title]=Privacidad', 'fields[acc][value]=on', 'fields[hp][type]=honeypot', 'fields[hp][value]=',
  'meta[date][title]=Fecha', 'meta[date][value]=7+diciembre%2C+2026', 'meta[page_url][title]=URL',
  'meta[page_url][value]=https%3A%2F%2Fcancomar.es%2Fcontacto%2F%3Futm_source%3Dgoogle%26utm_campaign%3Dstcw'
].join('&');

(async function () {
  await prueba('Elementor avanzado (form-urlencoded con fields[x][value])', function () {
    const L = W.extraer(W.parsearCuerpo(ELEMENTOR_AVANZADO, 'application/x-www-form-urlencoded'), {});
    assert.strictEqual(L.nombre, 'PRUEBA'); assert.strictEqual(L.apellidos, 'Web Ficticio');
    assert.strictEqual(L.email, 'prueba.web@example.com'); assert.strictEqual(L.telefono, '+34600000001');
    assert.strictEqual(L.curso, 'Formación Básica en Seguridad'); assert.strictEqual(L.mensaje, 'Quiero fechas de enero');
    assert.strictEqual(L.formulario, 'Contacto'); assert.strictEqual(L.url, 'https://cancomar.es/contacto/?utm_source=google&utm_campaign=stcw');
    assert.deepStrictEqual(L.utm, { utm_source: 'google', utm_campaign: 'stcw' });
    assert.strictEqual(L.spam, false);
    assert.ok(L.otros.some(function (x) { return /Privacidad: on/.test(x); }));
  });
  await prueba('Elementor simple (etiquetas como claves) y asunto en /empresas/', function () {
    const s = 'Nombre=Ana&Apellidos=Ficticia+L%C3%B3pez&Email=ANA%40Example.com&Tel%C3%A9fono=%2B351+900+000+002&Empresa=Naviera+X&Asunto=Formaci%C3%B3n+para+tripulaci%C3%B3n&Consulta=Somos+12';
    const L = W.extraer(W.parsearCuerpo(s, 'application/x-www-form-urlencoded'), { referer: 'https://cancomar.es/empresas/' });
    assert.strictEqual(L.nombre, 'Ana'); assert.strictEqual(L.apellidos, 'Ficticia López'); assert.strictEqual(L.email, 'ana@example.com');
    assert.strictEqual(L.telefono, '+351900000002'); assert.strictEqual(L.empresa, 'Naviera X'); assert.strictEqual(L.asunto, 'Formación para tripulación');
    assert.strictEqual(L.mensaje, 'Somos 12'); assert.strictEqual(L.url, 'https://cancomar.es/empresas/');
  });
  await prueba('JSON (fields como objeto) y campos sin etiqueta reconocible', function () {
    const j = JSON.stringify({ form: { name: 'Curso' }, fields: { field_1: { title: 'Tu nombre', value: 'Luis' }, field_2: { title: 'Contacto', value: '600 000 003' }, field_3: { title: '¿Algo más?', value: 'luis@example.org' } } });
    const L = W.extraer(W.parsearCuerpo(j, 'application/json'), {});
    assert.strictEqual(L.nombre, 'Luis'); assert.strictEqual(L.telefono, '+34600000003'); assert.strictEqual(L.email, 'luis@example.org');
  });
  await prueba('«Nombre del curso» no se toma como nombre', function () {
    const L = W.extraer(W.parsearCuerpo('fields[a][title]=Nombre+del+curso&fields[a][value]=Patr%C3%B3n+de+yate&fields[b][title]=Nombre&fields[b][value]=Eva&fields[c][title]=Email&fields[c][value]=eva%40example.com', ''), {});
    assert.strictEqual(L.nombre, 'Eva'); assert.strictEqual(L.curso, 'Patrón de yate');
  });
  await prueba('first_name / last_name de Elementor', function () {
    const L = W.extraer(W.parsearCuerpo('fields[first_name][title]=Nombre&fields[first_name][value]=Pepe&fields[last_name][title]=Apellidos&fields[last_name][value]=Ficticio+Ruiz&fields[email][value]=pepe%40example.com', ''), {});
    assert.strictEqual(L.nombre, 'Pepe'); assert.strictEqual(L.apellidos, 'Ficticio Ruiz');
  });
  await prueba('/contacto/ real: ID «name» = Asunto, nombre en field_7afdd93 (avanzado y simple)', function () {
    const av = 'form[name]=Nuevo+formulario&fields[field_7afdd93][id]=field_7afdd93&fields[field_7afdd93][title]=Nombre&fields[field_7afdd93][value]=Marta+Ficticia' +
      '&fields[email][id]=email&fields[email][title]=Email&fields[email][value]=marta%40example.com&fields[name][id]=name&fields[name][title]=Asunto' +
      '&fields[name][value]=Curso+de+Patr%C3%B3n+Local&fields[message][id]=message&fields[message][title]=Mensaje&fields[message][value]=Hola';
    let L = W.extraer(W.parsearCuerpo(av, ''), {});
    assert.strictEqual(L.nombre, 'Marta'); assert.strictEqual(L.apellidos, 'Ficticia'); assert.strictEqual(L.asunto, 'Curso de Patrón Local'); assert.strictEqual(L.mensaje, 'Hola');
    L = W.extraer(W.parsearCuerpo('Nombre=Marta&Email=marta%40example.com&Asunto=Curso+de+Patr%C3%B3n+Local&Mensaje=Hola', ''), {});
    assert.strictEqual(L.nombre, 'Marta'); assert.strictEqual(L.asunto, 'Curso de Patrón Local');
  });
  await prueba('/varadero/ real: «Nombre de la embarcación» no es el nombre', function () {
    const s = 'fields[b][title]=Nombre+de+la+embarcaci%C3%B3n&fields[b][value]=Gaviota&fields[name][title]=Nombre&fields[name][value]=Leo&fields[t][title]=Tel%C3%A9fono&fields[t][value]=600000005&fields[e][title]=Correo+electr%C3%B3nico&fields[e][value]=leo%40example.com';
    const L = W.extraer(W.parsearCuerpo(s, ''), {});
    assert.strictEqual(L.nombre, 'Leo'); assert.ok(L.otros.indexOf('Nombre de la embarcación: Gaviota') > -1); assert.strictEqual(L.telefono, '+34600000005');
  });
  await prueba('Honeypot con valor = spam', function () {
    const L = W.extraer(W.parsearCuerpo(ELEMENTOR_AVANZADO.replace('fields[hp][value]=', 'fields[hp][value]=http://spam'), ''), {});
    assert.strictEqual(L.spam, true);
  });

  // ── Respuestas del receptor web ──
  delete process.env.CANCOMAR_WEBHOOK_SECRET;
  process.env.CANCOMAR_GHL_API_KEY = 'x'; process.env.CANCOMAR_GHL_LOCATION_ID = 'y';
  await prueba('web: 503 «falta configuración» sin CANCOMAR_WEBHOOK_SECRET', async function () {
    const r = res(); await WEB(req('POST', ELEMENTOR_AVANZADO, {}, { k: 'loquesea' }), r);
    assert.strictEqual(r.codigo, 503); assert.strictEqual(r.cuerpo.error, 'falta configuración');
  });
  process.env.CANCOMAR_WEBHOOK_SECRET = 'secreto-de-prueba-web-0123456789';
  await prueba('web: 401 sin ?k= y con ?k= incorrecto', async function () {
    let r = res(); await WEB(req('POST', ELEMENTOR_AVANZADO, {}, {}), r); assert.strictEqual(r.codigo, 401);
    r = res(); await WEB(req('POST', ELEMENTOR_AVANZADO, {}, { k: 'otro' }), r); assert.strictEqual(r.codigo, 401);
  });
  await prueba('web: 405 con GET', async function () { const r = res(); await WEB(req('GET', '', {}, {}), r); assert.strictEqual(r.codigo, 405); });
  await prueba('web: 200 sin tocar GHL si no hay email ni teléfono', async function () {
    const r = res(); await WEB(req('POST', 'Nombre=Sin+datos', {}, { k: process.env.CANCOMAR_WEBHOOK_SECRET }), r);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.ok, false);
  });

  // ── WooCommerce ──
  const SEC = 'secreto-de-prueba-wc-abcdefghijkl';
  const pedido = { id: 4242, number: '4242', status: 'processing', total: '390.00', currency: 'EUR', payment_method_title: 'Tarjeta',
    date_paid: '2026-12-07T10:00:00', billing: { first_name: 'PRUEBA', last_name: 'Pedido', email: 'prueba.pedido@example.com', phone: '600000004', company: '' },
    line_items: [{ name: 'Curso <strong>STCW</strong> Básico', quantity: 1, total: '390.00', meta_data: [{ key: 'tipos-de-pago', display_value: 'Pago único' }, { key: '_reduced_stock', value: '1' }] }] };
  const cuerpo = Buffer.from(JSON.stringify(pedido));
  const firma = crypto.createHmac('sha256', SEC).update(cuerpo).digest('base64');

  await prueba('firma WooCommerce: buena, mala, vacía y de otro cuerpo', function () {
    assert.strictEqual(P.firmaValida(cuerpo, firma, SEC), true);
    assert.strictEqual(P.firmaValida(cuerpo, firma, 'otro'), false);
    assert.strictEqual(P.firmaValida(cuerpo, '', SEC), false);
    assert.strictEqual(P.firmaValida(Buffer.from(JSON.stringify(pedido) + ' '), firma, SEC), false);
  });
  await prueba('resumen del pedido: HTML fuera, tipo de pago, sin metadatos internos', function () {
    const R = P.resumir(pedido);
    assert.deepStrictEqual(R.cursos, ['Curso STCW Básico']); assert.deepStrictEqual(R.tiposPago, ['Pago único']);
    assert.strictEqual(R.telefono, '+34600000004'); assert.strictEqual(R.fechaPago, '2026-12-07'); assert.strictEqual(R.total, 390);
  });
  delete process.env.CANCOMAR_WC_SECRET;
  await prueba('pedido: 503 «falta configuración» sin CANCOMAR_WC_SECRET', async function () {
    const r = res(); await PED(req('POST', cuerpo, { 'x-wc-webhook-signature': firma }), r);
    assert.strictEqual(r.codigo, 503); assert.strictEqual(r.cuerpo.error, 'falta configuración');
  });
  process.env.CANCOMAR_WC_SECRET = SEC;
  await prueba('pedido: ping de WooCommerce → 200', async function () {
    const r = res(); await PED(req('POST', 'webhook_id=17', { 'content-type': 'application/x-www-form-urlencoded' }), r);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.ping, true);
  });
  await prueba('pedido: 401 con firma incorrecta o sin firma', async function () {
    let r = res(); await PED(req('POST', cuerpo, { 'x-wc-webhook-signature': crypto.createHmac('sha256', 'otro').update(cuerpo).digest('base64') }), r);
    assert.strictEqual(r.codigo, 401);
    r = res(); await PED(req('POST', cuerpo, {}), r); assert.strictEqual(r.codigo, 401);
  });
  await prueba('pedido: mismo pedido y estado repetido → no vuelve a procesar (memoria)', async function () {
    P.vistos.set('4242:processing', Date.now());
    const r = res(); await PED(req('POST', cuerpo, { 'x-wc-webhook-signature': firma, 'x-wc-webhook-topic': 'order.updated' }), r);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.duplicado, true);
    P.vistos.clear();
  });
  await prueba('pedido: si GHL falla, responde 200 y no reintenta el mismo estado en 10 min', async function () {
    const r = res(); await PED(req('POST', cuerpo, { 'x-wc-webhook-signature': firma, 'x-wc-webhook-topic': 'order.created' }), r);
    assert.strictEqual(r.codigo, 200); assert.strictEqual(r.cuerpo.ok, false);
    const r2 = res(); await PED(req('POST', cuerpo, { 'x-wc-webhook-signature': firma, 'x-wc-webhook-topic': 'order.updated' }), r2);
    assert.strictEqual(r2.cuerpo.duplicado, true);
  });

  console.log('\n' + ok + ' pruebas correctas' + (process.exitCode ? ' · HAY FALLOS' : ''));
})();
