// Prueba sin red de ghl-alta-subcuenta.js con el cliente Dental Marín (dos sedes, una subcuenta):
//   node automatizaciones/plataforma/pruebas/probar-alta-dentalmarin.js
// Comprueba: simulación sin token (sin ninguna llamada), campos/etiquetas propios del JSON, sin calendario,
// valores "env:" (no se escriben si falta la variable) e idempotencia.
for (const k of Object.keys(process.env)) if (/(GHL_|VERCEL_|AVISO_EMAIL)/.test(k)) delete process.env[k]; // nunca el entorno real
const assert = require('assert');
const fs = require('fs'), p = require('path');
const path = p.join(__dirname, '..', 'ghl-alta-subcuenta.js');
const cli = JSON.parse(fs.readFileSync(p.join(__dirname, '..', '..', 'dental-marin', 'cliente.json'), 'utf8'));
const estado = { cv: [], cf: [], tags: [], cals: [] }; const llamadas = [];
global.fetch = async (url, o) => {
  const u = new URL(url), m = o.method, b = o.body && JSON.parse(o.body);
  llamadas.push(m + ' ' + u.pathname);
  const res = (j) => ({ ok: true, status: 200, text: async () => JSON.stringify(j) });
  if (m === 'GET' && /^\/locations\/[^/]+$/.test(u.pathname)) return res({ location: { id: u.pathname.split('/')[2], name: 'Marín Clínica Dental' } });
  if (/customValues(\/[^/]+)?$/.test(u.pathname)) {
    if (m === 'POST') estado.cv.push({ id: 'v' + estado.cv.length, name: b.name, value: b.value });
    if (m === 'PUT') Object.assign(estado.cv.find((v) => u.pathname.endsWith('/' + v.id)), { value: b.value });
    return res({ customValues: estado.cv });
  }
  if (/customFields$/.test(u.pathname)) { if (m === 'POST') estado.cf.push({ fieldKey: 'contact.' + b.name.toLowerCase().replace(/ /g, '_'), dataType: b.dataType, options: b.options }); return res({ customFields: estado.cf }); }
  if (/tags$/.test(u.pathname)) { if (m === 'POST') estado.tags.push({ name: b.name }); return res({ tags: estado.tags }); }
  if (u.pathname === '/calendars/') { if (m === 'POST') estado.cals.push(b); return res({ calendars: estado.cals }); }
  throw new Error('ruta no simulada ' + m + ' ' + u.pathname);
};
(async () => {
  const cargar = (...args) => { delete require.cache[require.resolve(path)]; process.argv = ['node', path, 'x'].concat(args); return require(path); };
  const log = console.log; let out = []; console.log = (s) => out.push(String(s));
  // 1 · Simulación sin token ni clave de agencia completa: ninguna llamada a GHL
  process.env.GHL_AGENCY_API_KEY = 'ag'; // como en el entorno real: hay clave de agencia pero no GHL_COMPANY_ID
  await cargar().main(cli);
  assert.equal(llamadas.length, 0, 'la simulación no llama a GHL: ' + llamadas);
  assert.ok(out.some((s) => /SIMULACIÓN SIN RED/.test(s)));
  assert.equal(out.filter((s) => /crear campo/.test(s)).length, 18);
  assert.equal(out.filter((s) => /crear etiqueta/.test(s)).length, 25);
  assert.ok(out.some((s) => /sin calendario/.test(s)));
  assert.ok(!out.some((s) => /Obra tipo|obra_tipo|clase-a|curso_familia/.test(s)), 'no mezcla los campos de reformas');
  // 2 · --aplicar sin token: se niega (no crea nada a ciegas)
  await assert.rejects(cargar('--aplicar').main(cli), /Faltan DENTALMARIN_GHL_API_KEY/);
  // 3 · Con la Private Integration de la subcuenta: crea todo; aviso_email solo si está su variable
  Object.assign(process.env, { DENTALMARIN_GHL_API_KEY: 'pit', DENTALMARIN_GHL_LOCATION_ID: 'locMarin' }); out = [];
  await cargar('--aplicar').main(cli);
  assert.equal(estado.cf.length, 18); assert.equal(estado.tags.length, 25); assert.equal(estado.cals.length, 0);
  assert.equal(estado.cv.length, Object.keys(cli.valores).length - 1, 'aviso_email se salta sin su variable');
  assert.ok(!out.some((s) => /GHL ha puesto otra clave/.test(s)), 'todas las claves de campo coinciden');
  assert.deepEqual(estado.cf.find((f) => f.fieldKey === 'contact.sede').options, ['Patraix', 'Torrent']);
  process.env.DENTALMARIN_AVISO_EMAIL = 'pruebas@example.com'; out = [];
  await cargar('--aplicar').main(cli);
  assert.equal(estado.cv.find((v) => v.name === 'aviso_email').value, 'pruebas@example.com');
  assert.ok(!out.some((s) => /example\.com/.test(s)), 'el valor de una variable no se imprime');
  // 4 · Idempotente: repetir no escribe nada
  const n = llamadas.filter((l) => /^(POST|PUT)/.test(l)).length;
  await cargar('--aplicar').main(cli);
  assert.equal(llamadas.filter((l) => /^(POST|PUT)/.test(l)).length, n, 'repetir no escribe');
  // 5 · Nunca la subcuenta de Qualivo
  process.env.DENTALMARIN_GHL_LOCATION_ID = 'bHGMuZEGUESZmVoNv9HT';
  await assert.rejects(cargar('--aplicar').main(cli), /Qualivo/);
  console.log = log;
  console.log('✓ Dental Marín · simulación sin red (0 llamadas) · 18 campos, 25 etiquetas, sin calendario · env: sin imprimir valor · idempotente · se niega con Qualivo');
})().catch((e) => { console.error('✗', e); process.exit(1); });
