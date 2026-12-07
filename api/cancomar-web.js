// CANCOMAR · receptor de los formularios de su web (WordPress + Elementor Pro, acción «Webhook»).
//
//   POST https://qualivo.io/api/cancomar-web/?k=<CANCOMAR_WEBHOOK_SECRET>
//   Cuerpo: form-urlencoded o JSON. Acepta el formato de Elementor con «Advanced Data»
//   (form[name], fields[campo][title|value|type], meta[page_url][value]…) y el simple (Nombre=…&Email=…).
//
// Qué hace: crea o actualiza el contacto en la subcuenta CANCOMAR sin duplicar (busca por email y teléfono),
// con las etiquetas origen-web y nuevo, Origen = Web (si no tenía), el curso, el mensaje en «comentarios» y una
// nota con todo el envío (formulario, página y UTM). Si no tiene trato abierto en el embudo
// «CANCOMAR · Formación marítima», le abre uno en la PRIMERA etapa (leída por API, por orden).
// NO envía mensajes y NO pone la etiqueta «prueba» (los workflows solo actúan con «prueba»).
//
// Respuestas: 401 sin secreto o con uno incorrecto · 503 si falta configuración (CANCOMAR_WEBHOOK_SECRET o
// las de GHL) · 200 en todo lo demás, también si GHL falla: Elementor marca el formulario con error ante
// cualquier respuesta que no sea 200, y el visitante no tiene que verlo. El trabajo en GHL sigue en segundo
// plano después de responder (waitUntil), porque Elementor solo espera 5 segundos.
//
// Variables: CANCOMAR_WEBHOOK_SECRET · CANCOMAR_GHL_API_KEY · CANCOMAR_GHL_LOCATION_ID

const crypto = require('crypto');
const G = require('./_cancomar-escribe.js');

// ── Parseo (sin red; lo prueba herramientas/cancomar-web-pruebas.js) ─────────────────────────────

// «a[b][c]=1» → { a: { b: { c: '1' } } }
function parsearFormulario(s) {
  const out = {};
  String(s || '').split('&').forEach(function (par) {
    if (!par) return;
    const i = par.indexOf('=');
    const dec = function (x) { try { return decodeURIComponent(x.replace(/\+/g, ' ')); } catch (e) { return x; } };
    const k = dec(i < 0 ? par : par.slice(0, i)), v = dec(i < 0 ? '' : par.slice(i + 1));
    const m = k.match(/^([^[\]]+)((?:\[[^\]]*\])*)$/);
    const ruta = m ? [m[1]].concat((m[2].match(/\[([^\]]*)\]/g) || []).map(function (x) { return x.slice(1, -1); })) : [k];
    let o = out;
    for (let j = 0; j < ruta.length - 1; j++) {
      const p = ruta[j] === '' ? String(Object.keys(o).length) : ruta[j];
      if (!o[p] || typeof o[p] !== 'object') o[p] = {};
      o = o[p];
    }
    const ult = ruta[ruta.length - 1] === '' ? String(Object.keys(o).length) : ruta[ruta.length - 1];
    o[ult] = o[ult] != null && typeof o[ult] !== 'object' ? o[ult] + ', ' + v : v;
  });
  return out;
}
function parsearCuerpo(crudo, tipo) {
  const s = Buffer.isBuffer(crudo) ? crudo.toString('utf8') : String(crudo || '');
  const t = String(tipo || '').toLowerCase();
  if (t.indexOf('json') > -1 || /^\s*[{[]/.test(s)) { try { const j = JSON.parse(s); if (j && typeof j === 'object') return j; } catch (e) { /* sigue */ } }
  return parsearFormulario(s);
}

const sinTildes = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
const texto = function (v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(texto).filter(Boolean).join(', ');
  if (typeof v === 'object') return texto(v.value != null ? v.value : v.raw_value);
  return String(v).replace(/<[^>]*>/g, '').trim();
};

// Lista de campos { id, titulo, tipo, valor } del envío, sea cual sea el formato
function listaCampos(d) {
  const lista = [];
  const f = d.fields || d.campos;
  if (f && typeof f === 'object') {
    Object.keys(f).forEach(function (k) {
      const x = f[k];
      if (x && typeof x === 'object' && !Array.isArray(x)) lista.push({ id: String(x.id || k), titulo: String(x.title || x.label || ''), tipo: String(x.type || ''), valor: texto(x.value != null ? x.value : x.raw_value) });
      else lista.push({ id: k, titulo: '', tipo: '', valor: texto(x) });
    });
    return lista;
  }
  const fuera = /^(form|form_id|form_name|meta|action|referrer|referer|post_id|queried_id|page_url|page_title|k)$/i;
  Object.keys(d).forEach(function (k) { if (!fuera.test(k)) lista.push({ id: k, titulo: '', tipo: '', valor: texto(d[k]) }); });
  return lista;
}

const PATRONES = {
  apellidos: /apellido|last.?name|surname/,
  nombre: /nombre|name|first/,
  email: /e-?mail|correo/,
  telefono: /tel|phone|movil|celular|whats/,
  curso: /curso|course|formacion|titulacion|certificado|interes|programa|producto|servicio/,
  asunto: /asunto|subject|motivo/,
  mensaje: /mensaje|message|coment|consulta|observ|duda|texto|pregunta/,
  empresa: /empresa|company|razon social|compania/
};

function extraer(d, cabeceras) {
  cabeceras = cabeceras || {};
  const lista = listaCampos(d);
  const usado = {};
  const r = {};
  // Honeypot de Elementor con valor → es un bot
  r.spam = lista.some(function (c) { return /honeypot/i.test(c.tipo) && c.valor; });
  // Manda la etiqueta del campo; el ID solo si no tiene etiqueta. En /contacto/ y /empresas/ el campo con ID «name»
  // es el ASUNTO y el nombre va en «field_7afdd93» (leído desde fuera el 7-dic).
  const clave = function (c) { return sinTildes(c.titulo || c.id).replace(/[_-]+/g, ' '); };
  const buscar = function (campo, filtro, excluir) {
    for (let i = 0; i < lista.length; i++) {
      const c = lista[i];
      if (usado[i] || !c.valor || /honeypot|hidden|acceptance/i.test(c.tipo)) continue;
      if (/utm|gclid|fbclid/.test(clave(c))) continue;
      if (excluir && (typeof excluir === 'function' ? excluir(clave(c)) : excluir.test(clave(c)))) continue;
      if (PATRONES[campo].test(clave(c)) && (!filtro || filtro(c.valor))) { usado[i] = true; return c.valor; }
    }
    return '';
  };
  r.email = G.normalizarEmail(buscar('email', function (v) { return /@/.test(v); }));
  r.telefono = G.normalizarTelefono(buscar('telefono', function (v) { return /\d{6,}/.test(v.replace(/\D/g, '')); }));
  r.apellidos = buscar('apellidos', null, function (k) { return /nombre/.test(k) || (/name/.test(k) && !/last.?name|surname/.test(k)); });
  r.nombre = buscar('nombre', function (v) { return !/@/.test(v); }, /curso|empresa|company|formacion|usuario|user|embarcacion|barco|puesto/);
  r.empresa = buscar('empresa');
  r.curso = buscar('curso');
  r.asunto = buscar('asunto');
  r.mensaje = buscar('mensaje');
  // Sin etiquetas reconocibles: deducir por el valor
  lista.forEach(function (c, i) {
    if (usado[i] || !c.valor || /honeypot/i.test(c.tipo)) return;
    if (!r.email && G.normalizarEmail(c.valor)) { r.email = G.normalizarEmail(c.valor); usado[i] = true; }
    else if (!r.telefono && /^[\s+()\d.-]{9,20}$/.test(c.valor) && G.normalizarTelefono(c.valor)) { r.telefono = G.normalizarTelefono(c.valor); usado[i] = true; }
  });
  // «Nombre y apellidos» en un solo campo
  if (r.nombre && !r.apellidos && /\s/.test(r.nombre.trim())) {
    const p = r.nombre.trim().split(/\s+/);
    r.nombre = p.shift(); r.apellidos = p.join(' ');
  }
  r.nombre = r.nombre.slice(0, 80); r.apellidos = r.apellidos.slice(0, 120);
  // El resto de campos con valor, para la nota
  r.otros = lista.filter(function (c, i) { return !usado[i] && c.valor && !/honeypot/i.test(c.tipo) && !/utm|gclid|fbclid/.test(clave(c)); })
    .map(function (c) { return (c.titulo || c.id) + ': ' + c.valor.slice(0, 500); });

  const meta = d.meta || {};
  const mv = function (k) { return texto(meta[k]); };
  r.formulario = texto(d.form && (d.form.name || d.form.id)) || texto(d.form_name) || texto(d.form_id) || '';
  r.url = mv('page_url') || texto(d.page_url) || texto(d.referrer) || String(cabeceras.referer || '');
  r.pagina = mv('page_title') || texto(d.page_title) || '';
  // UTM: de los campos ocultos, de la meta o de la URL de la página
  r.utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) {
    const c = lista.filter(function (x) { return sinTildes(x.id + ' ' + x.titulo).replace(/[\s-]+/g, '_').indexOf(k) > -1 && x.valor; })[0];
    let v = c ? c.valor : (mv(k) || texto(d[k]));
    if (!v && r.url) { try { v = new URL(r.url).searchParams.get(k) || ''; } catch (e) { v = ''; } }
    if (v) r.utm[k] = String(v).slice(0, 200);
  });
  return r;
}

// ── Escritura en GHL ───────────────────────────────────────────────────────────────────────────

async function procesar(L) {
  const previo = await G.buscarContacto(L.email, L.telefono);
  const cuando = G.ahoraMadrid();
  const cursoOAsunto = L.curso || L.asunto;
  const comentario = L.mensaje ? cuando + ' · formulario web' + (L.formulario ? ' «' + L.formulario + '»' : '') + ': ' + L.mensaje : '';
  const c = await G.guardarContacto({
    nombre: L.nombre, apellidos: L.apellidos, email: L.email, telefono: L.telefono,
    source: 'Web cancomar.es' + (L.formulario ? ' · ' + L.formulario : ''),
    campos: {
      origen: 'Web', curso: cursoOAsunto ? cursoOAsunto.slice(0, 200) : '', comentarios: comentario, empresa: L.empresa,
      utm_source: L.utm.utm_source || '', utm_campaign: L.utm.utm_campaign || '', landing: L.url ? L.url.slice(0, 300) : '',
      click_id: L.utm.gclid || L.utm.fbclid || ''
    },
    // El origen es por dónde llegó la primera vez: no se pisa. Tampoco la atribución.
    soloSiVacio: ['origen', 'utm_source', 'utm_campaign', 'landing', 'click_id', 'empresa'],
    anexar: { comentarios: true }
  }, previo);
  await G.etiquetar(c.id, ['origen-web', 'nuevo']);

  let trato = 'error', etapaNombre = '';
  try {
    const p = await G.pipeline();
    const tratos = await G.tratosDe(c.id);
    const nombreTrato = [L.nombre, L.apellidos].filter(Boolean).join(' ') + ' · ' + (cursoOAsunto || 'Web').slice(0, 80);
    const nombreEtapa = function (id) { const s = p.stages[G.posicion(p, id)]; return s ? s.name : ''; };
    const primera = p.stages[0];
    let t = tratos.filter(function (o) { return o.status === 'open'; })[0] || tratos[0];
    if (!t) {
      const r = await G.crearOTomarTrato(c.id, primera.id, nombreTrato, 0);
      if (r.creado) { trato = 'creado'; etapaNombre = primera.name; } else t = r.trato;
    }
    if (t && t.status === 'open') { trato = 'ya-abierto'; etapaNombre = nombreEtapa(t.pipelineStageId); }
    else if (t && t.status === 'won') { trato = 'ganado'; etapaNombre = nombreEtapa(t.pipelineStageId); }
    else if (t) {
      // Tenía el trato perdido o abandonado: vuelve a interesarse, se reabre en la primera etapa
      await G.cambiarTrato(t.id, { pipelineStageId: primera.id, status: 'open' });
      trato = 'reabierto'; etapaNombre = primera.name;
    }
  } catch (e) { console.error('[cancomar-web] trato:', e.message); }

  const utm = Object.keys(L.utm).map(function (k) { return k + '=' + L.utm[k]; }).join(' · ');
  const cuerpo = [
    'Formulario web' + (L.formulario ? ' «' + L.formulario + '»' : '') + ' · ' + cuando + (c.nuevo ? '' : ' · ya estaba en el CRM'),
    L.url ? 'Página: ' + L.url + (L.pagina ? ' (' + L.pagina + ')' : '') : '',
    'Nombre: ' + ([L.nombre, L.apellidos].filter(Boolean).join(' ') || '—') + (L.empresa ? ' · Empresa: ' + L.empresa : ''),
    previo ? 'Datos de este envío: ' + [L.email, L.telefono].filter(Boolean).join(' · ') : '',
    L.curso ? 'Curso: ' + L.curso : '',
    L.asunto ? 'Asunto: ' + L.asunto : '',
    L.mensaje ? 'Mensaje: ' + L.mensaje : '',
    L.otros.length ? 'Otros campos:\n' + L.otros.join('\n') : '',
    utm ? 'UTM: ' + utm : '',
    trato === 'creado' ? 'Trato abierto en «' + etapaNombre + '».' : trato === 'reabierto' ? 'Tenía el trato cerrado: se reabre en «' + etapaNombre + '».' :
      trato === 'ya-abierto' ? 'Ya tenía un trato abierto (en «' + etapaNombre + '»): no se abre otro.' :
      trato === 'ganado' ? 'Ya es alumno (trato ganado en «' + etapaNombre + '»): no se reabre; si pide otro curso, movedlo a mano.' : 'OJO: no se pudo abrir el trato. Hay que crearlo a mano.',
    'Sin respuesta automática: hay que contestarle.'
  ].filter(Boolean).join('\n');
  try { await G.nota(c.id, cuerpo); } catch (e) { console.error('[cancomar-web] nota:', e.message); }
  return { contactId: c.id, nuevo: c.nuevo, trato: trato };
}

function iguales(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Solo POST.' });
  const secreto = process.env.CANCOMAR_WEBHOOK_SECRET;
  if (!secreto || !G.configurada()) return res.status(503).json({ ok: false, error: 'falta configuración' });
  const k = String((req.query && req.query.k) || '');
  if (!k || !iguales(k, secreto)) return res.status(401).json({ ok: false, error: 'Secreto incorrecto.' });

  let L;
  try {
    const crudo = await G.cuerpoCrudo(req);
    L = extraer(parsearCuerpo(crudo, req.headers && req.headers['content-type']), req.headers);
  } catch (e) {
    console.error('[cancomar-web] cuerpo ilegible:', e.message);
    return res.status(200).json({ ok: false, error: 'cuerpo ilegible' });
  }
  if (L.spam) return res.status(200).json({ ok: true, ignorado: 'spam' });
  if (!L.email && !L.telefono) {
    console.error('[cancomar-web] envío sin email ni teléfono · formulario', L.formulario, '· campos', L.otros.length);
    return res.status(200).json({ ok: false, error: 'sin email ni teléfono' });
  }
  const trabajo = procesar(L).then(function (r) { console.log('[cancomar-web] ok', JSON.stringify(r)); return r; })
    .catch(function (e) { console.error('[cancomar-web] GHL:', e.message); return { error: e.message }; });
  if (G.enSegundoPlano(trabajo)) return res.status(200).json({ ok: true, recibido: true });
  const r = await trabajo;
  return res.status(200).json(r.error ? { ok: false, error: 'No se pudo guardar en el CRM.' } : Object.assign({ ok: true }, r));
}

module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
module.exports._interno = { parsearFormulario: parsearFormulario, parsearCuerpo: parsearCuerpo, extraer: extraer, procesar: procesar };
