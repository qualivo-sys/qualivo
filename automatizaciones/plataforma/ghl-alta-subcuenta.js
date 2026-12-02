// Alta de una subcuenta de cliente en la agencia de GHL (plantilla «Qualivo · Reformas v1»).
// Guía: automatizaciones/plataforma/2026-10-29-montaje-agencia.md (parte B).
//
// Dos modos:
//   · Subcuenta ya creada a mano (plan de agencia de 297 $: la API NO crea subcuentas, da 403) — el habitual:
//       node automatizaciones/plataforma/ghl-alta-subcuenta.js cliente.json [--aplicar]
//     El token y el ID se leen de las variables que nombra cliente.json en "env" (Al Milímetro:
//     AM_GHL_API_KEY y AM_GHL_LOCATION_ID). Nunca de GHL_LOCATION_ID ni GHL_API_KEY, que son los de la
//     subcuenta de Qualivo. La clave de agencia no hace falta.
//   · Con clave de agencia (solo plan Agency Pro): GHL_AGENCY_API_KEY + GHL_COMPANY_ID; crea la subcuenta.
//
// Sin --aplicar solo enseña lo que haría (lee, no escribe). Es idempotente: lo que ya existe no se toca,
// así que se puede repetir. Nunca borra. Nunca toca la subcuenta de Qualivo.
// cliente.json: ver al-milimetro.json en esta carpeta. Con "snapshotId", la subcuenta nace de la plantilla
// y solo se ajustan los valores personalizados.
// Opcional en cliente.json (2-dic, CANCOMAR; si faltan, se usan los de reformas de abajo, como Al Milímetro):
//   "campos": [[clave, nombre, tipo, opciones?], …] · "etiquetas": [...] · "calendario": false (no crea calendario)
//   Un valor "env:NOMBRE" se lee de esa variable de entorno (para no dejar emails ni móviles en el repo);
//   si la variable no está, ese valor se salta con un aviso.
// Sin token de la subcuenta ni clave de agencia completa, la vista previa simula sin red (no lee ni escribe).

const fs = require('fs');
const API = 'https://services.leadconnectorhq.com';
const QUALIVO = 'bHGMuZEGUESZmVoNv9HT';   // subcuenta de Qualivo: prohibido tocarla desde aquí

const OPC = {   // opciones EXACTAS de api/_am-modelo.js (rama claude/al-milimetro-landing-v2-site, 78aeef31)
  tipo: ['Chalet o casa entera', 'Piso entero', 'Cocina y baño', 'Dos baños', 'Solo un baño o la cocina', 'Local u oficina', 'Arreglos sueltos'],
  m2: ['Menos de 50 m²', '50-80 m²', '80-120 m²', '120-200 m²', 'Más de 200 m²'],
  cuando: ['Menos de 3 meses', 'Entre 3 y 6 meses', 'Más adelante', 'Solo mirando precios'],
  ppto: ['Menos de 15.000 €', '15.000-30.000 €', '30.000-60.000 €', '60.000-160.000 €', 'Más de 160.000 €', 'Todavía no lo sé'],
  propia: ['Sí', 'La está comprando', 'No'],
  inst: ['Fontanería o electricidad', 'Solo acabados', 'No lo sabe'],
  origen: ['A · Detrás de la pared', 'B · Chalet', 'C · Cuánto cuesta', 'D · Sin portales', 'Web u orgánico'],
  clase: ['A', 'B', 'C']
};
// [clave esperada, nombre (sin tildes: GHL saca la clave del nombre), tipo, opciones]
const CAMPOS = [
  ['obra_tipo', 'Obra tipo', 'SINGLE_OPTIONS', OPC.tipo], ['obra_texto', 'Obra texto', 'TEXT'],
  ['codigo_postal', 'Codigo postal', 'TEXT'], ['zona', 'Zona', 'TEXT'],
  ['metros', 'Metros', 'SINGLE_OPTIONS', OPC.m2], ['cuando', 'Cuando', 'SINGLE_OPTIONS', OPC.cuando],
  ['presupuesto', 'Presupuesto', 'SINGLE_OPTIONS', OPC.ppto], ['vivienda_propia', 'Vivienda propia', 'SINGLE_OPTIONS', OPC.propia],
  ['clase', 'Clase', 'SINGLE_OPTIONS', OPC.clase], ['puntos', 'Puntos', 'NUMERICAL'],
  ['origen', 'Origen', 'SINGLE_OPTIONS', OPC.origen], ['revision', 'Revision', 'SINGLE_OPTIONS', ['Sí', 'No']],
  ['precio_desde', 'Precio desde', 'TEXT'], ['instalaciones', 'Instalaciones', 'SINGLE_OPTIONS', OPC.inst],
  ['que_cambiar', 'Que cambiar', 'LARGE_TEXT'], ['visita_direccion', 'Visita direccion', 'TEXT']
];
const ETIQUETAS = ['prueba', 'nuevo', 'clase-a', 'clase-b', 'clase-c', 'revision', 'respondio', 'visita', 'presupuesto',
  'mas-adelante', 'stop', 'origen-pared', 'origen-chalet', 'origen-precio', 'origen-portal', 'origen-web'];

const aplicar = process.argv.includes('--aplicar');
const archivo = process.argv.slice(2).find((a) => !a.startsWith('--'));
const AGENCIA = process.env.GHL_AGENCY_API_KEY, COMPANY = process.env.GHL_COMPANY_ID;
const simular = process.argv.includes('--simular');
const hacer = (txt) => console.log((aplicar ? '+ ' : '· haría: ') + txt);

async function ghl(token, metodo, ruta, cuerpo, version, form) {
  for (let i = 0; ; i++) {
    const r = await fetch(API + ruta, {
      method: metodo,
      headers: Object.assign({ Authorization: 'Bearer ' + token, Version: version || '2021-07-28', Accept: 'application/json' },
        cuerpo ? { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' } : {}),
      body: cuerpo ? (form ? new URLSearchParams(cuerpo).toString() : JSON.stringify(cuerpo)) : undefined
    });
    if (r.status === 429 && i < 3) { await new Promise((ok) => setTimeout(ok, 1500 * (i + 1))); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(metodo + ' ' + ruta.split('?')[0] + ' → ' + r.status + ' ' + t.slice(0, 300));
    return t ? JSON.parse(t) : {};
  }
}

// Horario del calendario: GHL lo guarda con UN día por entrada (así lo devuelve la interfaz). Con varios días
// en la misma entrada respondió 422 «openHours.0.must be a valid day of week». Días 0 (domingo) a 6 (sábado).
function horario(openHours) {
  if (!Array.isArray(openHours) || !openHours.length) return null;
  const out = [];
  openHours.forEach((o) => (o.daysOfTheWeek || []).forEach((d) => {
    if (!Number.isInteger(d) || d < 0 || d > 6) throw new Error('Día de la semana no válido en cliente.json: ' + d + ' (0 domingo … 6 sábado)');
    out.push({ daysOfTheWeek: [d], hours: o.hours });
  }));
  return out.sort((x, y) => x.daysOfTheWeek[0] - y.daysOfTheWeek[0]);
}

async function main(cli) {
  if (!cli || !cli.nombre || !cli.valores) throw new Error('cliente.json sin «nombre» o sin «valores»');
  console.log((aplicar ? 'APLICANDO' : 'VISTA PREVIA (añade --aplicar)') + ' · subcuenta «' + cli.nombre + '»');
  // Solo las variables del cliente (cliente.json → env). Las genéricas GHL_* son las de Qualivo.
  const env = cli.env || { token: 'AM_GHL_API_KEY', location: 'AM_GHL_LOCATION_ID' };
  if (/^GHL_(API_KEY|LOCATION_ID)$/.test(env.token) || /^GHL_(API_KEY|LOCATION_ID)$/.test(env.location)) throw new Error('cliente.json → env no puede apuntar a las variables de Qualivo');
  const TOKEN_SUB = process.env[env.token];
  const ID_SUB = process.env[env.location];
  let loc, T;
  if (TOKEN_SUB && ID_SUB) {
    // Subcuenta creada a mano: se trabaja con su Private Integration, sin la clave de agencia
    if (ID_SUB === QUALIVO) throw new Error('Esa es la subcuenta de Qualivo: no se toca');
    const d = await ghl(TOKEN_SUB, 'GET', '/locations/' + ID_SUB);
    loc = d.location || d;
    if (!loc || loc.id !== ID_SUB) throw new Error('El token no corresponde a la subcuenta ' + ID_SUB);
    if (String(loc.name || '').trim().toLowerCase() !== cli.nombre.trim().toLowerCase()) {
      console.log('⚠ la subcuenta se llama «' + loc.name + '» y cliente.json dice «' + cli.nombre + '»: comprueba que es la correcta');
    }
    console.log('✓ subcuenta existente · ' + loc.id + ' (Private Integration de la subcuenta)');
    T = TOKEN_SUB;
  } else if (!aplicar && (simular || !AGENCIA || !COMPANY)) {
    // Simulación sin red: aún no hay subcuenta ni su clave. Enseña todo lo que se crearía.
    console.log('· SIMULACIÓN SIN RED: faltan ' + env.token + ' y ' + env.location + '; no se lee ni se escribe nada en GHL');
    return configurar(cli, { id: '(subcuenta por crear)' }, null);
  } else {
    if (!AGENCIA || !COMPANY) throw new Error('Faltan ' + env.token + ' + ' + env.location + ' (subcuenta creada a mano) o GHL_AGENCY_API_KEY + GHL_COMPANY_ID');
    ({ loc, T } = await conAgencia(cli));
    if (!loc) return;
  }
  return configurar(cli, loc, T);
}

async function conAgencia(cli) {

  // B1 · subcuenta (si ya hay una con ese nombre, se reutiliza)
  const lista = await ghl(AGENCIA, 'GET', '/locations/search?companyId=' + COMPANY + '&limit=100&skip=0');
  let loc = (lista.locations || []).find((l) => String(l.name).trim().toLowerCase() === cli.nombre.trim().toLowerCase());
  if (loc && loc.id === QUALIVO) throw new Error('El nombre apunta a la subcuenta de Qualivo: no se toca');
  if (loc) console.log('✓ la subcuenta ya existe · ' + loc.id);
  else {
    hacer('crear subcuenta «' + cli.nombre + '»' + (cli.snapshotId ? ' desde la plantilla ' + cli.snapshotId : ''));
    if (!aplicar) { console.log('(sin subcuenta no se puede seguir mirando; con --aplicar continúa)'); return {}; }
    const c = await ghl(AGENCIA, 'POST', '/locations/', Object.assign({
      companyId: COMPANY, name: cli.nombre, timezone: 'Europe/Madrid', country: 'ES'
    }, cli.ficha || {}, cli.snapshotId ? { snapshotId: cli.snapshotId } : {}));
    loc = c.location || c;
    console.log('  id ' + loc.id);
  }
  if (loc.id === QUALIVO) throw new Error('Subcuenta de Qualivo: no se toca');

  // B2 · token de la subcuenta
  const tk = await ghl(AGENCIA, 'POST', '/oauth/locationToken', { companyId: COMPANY, locationId: loc.id }, '2021-07-28', true);
  const T = tk.access_token;
  if (!T) throw new Error('Sin token de la subcuenta (¿falta el permiso oauth.write en la clave de agencia?)');
  return { loc, T };
}

// Valor de cliente.json: literal, o "env:NOMBRE" leído del entorno (undefined si la variable no está)
function valor(v) {
  const m = /^env:([A-Z0-9_]+)$/.exec(String(v));
  return m ? process.env[m[1]] : v;
}

async function configurar(cli, loc, T) {
  const sinRed = !T;
  const leer = async (ruta, version, def) => (sinRed ? def : ghl(T, 'GET', ruta, null, version));
  const CAMPOS_CLI = cli.campos || CAMPOS;
  const ETIQUETAS_CLI = cli.etiquetas || ETIQUETAS;
  CAMPOS_CLI.forEach((c) => { if (!/^[a-z0-9_]+$/.test(c[0]) || !c[1] || !c[2]) throw new Error('Campo mal definido en cliente.json: ' + JSON.stringify(c)); });

  // B3 · valores personalizados
  const cv = await leer('/locations/' + loc.id + '/customValues', null, {});
  const hayCv = {}; (cv.customValues || []).forEach((v) => { hayCv[String(v.name)] = v; });
  for (const [k, bruto] of Object.entries(cli.valores)) {
    const v = valor(bruto);
    if (v === undefined) { console.log('⚠ valor ' + k + ': falta la variable ' + String(bruto).slice(4) + ' en el entorno; lo salto'); continue; }
    const ya = hayCv[k];
    if (ya && String(ya.value) === String(v)) { console.log('✓ valor ' + k); continue; }
    hacer((ya ? 'actualizar' : 'crear') + ' valor ' + k + ' = ' + (v === bruto ? JSON.stringify(v) : '(de ' + String(bruto).slice(4) + ')'));
    if (!aplicar) continue;
    if (ya) await ghl(T, 'PUT', '/locations/' + loc.id + '/customValues/' + ya.id, { name: k, value: String(v) });
    else await ghl(T, 'POST', '/locations/' + loc.id + '/customValues', { name: k, value: String(v) });
  }

  // B4 · campos del contacto
  const cf = await leer('/locations/' + loc.id + '/customFields?model=contact', null, {});
  const clave = (f) => String(f.fieldKey || '').replace(/^contact\./, '');
  const hayCf = {}; (cf.customFields || []).forEach((f) => { hayCf[clave(f)] = f; });
  for (const [k, nombre, tipo, opciones] of CAMPOS_CLI) {
    if (hayCf[k]) { console.log('✓ campo ' + k); continue; }
    hacer('crear campo ' + k + ' (' + tipo + ')');
    if (aplicar) await ghl(T, 'POST', '/locations/' + loc.id + '/customFields', Object.assign({ name: nombre, dataType: tipo, model: 'contact' }, opciones ? { options: opciones } : {}));
  }
  if (aplicar) {
    const cf2 = await ghl(T, 'GET', '/locations/' + loc.id + '/customFields?model=contact');
    const claves = (cf2.customFields || []).map(clave);
    const mal = CAMPOS_CLI.map((c) => c[0]).filter((k) => claves.indexOf(k) < 0);
    if (mal.length) console.log('⚠ GHL ha puesto otra clave a: ' + mal.join(', ') + ' → renómbrala en Settings → Custom Fields');
  }

  // B5 · etiquetas
  const tg = await leer('/locations/' + loc.id + '/tags', null, {});
  const hayTg = new Set((tg.tags || []).map((t) => String(t.name).toLowerCase()));
  for (const e of ETIQUETAS_CLI) {
    if (hayTg.has(e)) { console.log('✓ etiqueta ' + e); continue; }
    hacer('crear etiqueta ' + e);
    if (aplicar) await ghl(T, 'POST', '/locations/' + loc.id + '/tags', { name: e });
  }

  // B6 · calendario «Visita técnica» con el horario del cliente (cliente.json "calendario": false → ninguno)
  if (cli.calendario === false) console.log('· sin calendario (cliente.json → calendario: false)');
  else await calendario(cli, loc, T, leer);

  const emb = cli.embudo || 'Reformas';
  console.log('\nHecho. Solo por interfaz: embudo «' + emb + '», workflows y, si toca, guardar la plantilla.');
  console.log('Subcuenta: ' + loc.id + (sinRed ? '' : ' · entrar: https://app.qualivo.io/v2/location/' + loc.id + '/dashboard'));
}

async function calendario(cli, loc, T, leer) {
  const cal = await leer('/calendars/?locationId=' + loc.id, '2021-04-15', {});
  const nombreCal = cli.calendario && cli.calendario.nombre || 'Visita técnica';
  if ((cal.calendars || []).some((c) => c.name === nombreCal)) console.log('✓ calendario ' + nombreCal);
  else {
    hacer('crear calendario «' + nombreCal + '»');
    if (aplicar) {
      const base = { locationId: loc.id, name: nombreCal, calendarType: 'event', slotDuration: 60, slotInterval: 60, description: 'Visita técnica a la vivienda' };
      const horas = horario(cli.calendario && cli.calendario.openHours);
      try {
        await ghl(T, 'POST', '/calendars/', Object.assign({}, base, horas ? { openHours: horas } : {}), '2021-04-15');
      } catch (e) {
        // 29-oct: 422 «openHours.0.must be a valid day of week» con días agrupados. Si GHL sigue rechazando el
        // horario, el calendario se crea sin él y el horario se pone a mano (Calendars → Availability).
        if (!horas || !/422/.test(e.message)) throw e;
        console.log('⚠ GHL rechaza el horario (' + e.message.slice(0, 160) + '). Creo el calendario sin horario: ponlo a mano en Calendars → «' + nombreCal + '» → Availability.');
        await ghl(T, 'POST', '/calendars/', base, '2021-04-15');
      }
    }
  }
}

if (require.main === module) {
  let cli;
  try { cli = JSON.parse(fs.readFileSync(archivo, 'utf8')); } catch (e) { console.error('Uso: … ghl-alta-subcuenta.js cliente.json [--aplicar]'); process.exit(1); }
  main(cli).catch((e) => { console.error('✗ ' + e.message); process.exit(1); });
}
module.exports = { main, horario, valor, CAMPOS, ETIQUETAS, QUALIVO };
