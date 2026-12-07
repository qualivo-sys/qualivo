// CANCOMAR · receptor de los webhooks de WooCommerce («Pedido creado» y «Pedido actualizado», API v3, JSON).
//
//   POST https://qualivo.io/api/cancomar-pedido/
//   Cabeceras de WooCommerce: X-WC-Webhook-Signature (HMAC-SHA256 en base64 del cuerpo con CANCOMAR_WC_SECRET),
//   X-WC-Webhook-Topic (order.created / order.updated)…
//
// Qué hace: crea o actualiza el contacto con los datos de facturación (sin duplicar), etiquetas origen-web y
// pedido-web, Origen = Web (si no tenía), curso (nombres de producto), importe, forma de pago y, si está pagado,
// importe pagado y fecha de matrícula. Mueve o abre su trato en «CANCOMAR · Formación marítima» según el estado:
//   pendiente / en espera     → «Solicitud de matrícula»                        (si aún no existe: la 2.ª etapa)
//   procesando                → «Matrícula en tramitación» › «Matrícula confirmada» › «Matriculado y pagado»
//   completado                → «Matrícula confirmada» › «Matriculado y pagado» › «Matrícula en tramitación»
//   cancelado, reembolsado, fallido… → solo nota (no mueve el trato)
// Las etapas se buscan por nombre (el cliente las va a renombrar) y un trato NUNCA retrocede de etapa.
// NO envía mensajes y NO pone la etiqueta «prueba».
//
// Idempotente (lección del bucle de Aula, automatizaciones/aula/2026-11-17-bucle-pedidos.md):
//   · el mismo pedido con el mismo estado solo se procesa una vez: memoria de la instancia (10 min, también si
//     GHL falla, para no martillear GHL si WooCommerce entra en bucle) y, en GHL, la nota
//     «[pedido-web #ID · estado]» del contacto, que se mira antes de escribir nada;
//   · si el contacto ya tiene trato en el embudo, se actualiza ese; no se crea otro (GHL no admite duplicados,
//     que fue el 400 de Aula);
//   · siempre responde 200 cuando la firma es buena, aunque GHL falle: WooCommerce desactiva el webhook tras
//     varios fallos seguidos y no hace falta que reintente (no lo hace).
//
// Respuestas: 503 si falta configuración · 401 firma incorrecta · 200 en todo lo demás (incluido el ping).
// Variables: CANCOMAR_WC_SECRET · CANCOMAR_GHL_API_KEY · CANCOMAR_GHL_LOCATION_ID

const crypto = require('crypto');
const G = require('./_cancomar-escribe.js');

const MEMORIA_MS = 10 * 60 * 1000;
const vistos = new Map(); // «id:estado» → hora

const ESTADO_ES = {
  pending: 'pendiente de pago', 'on-hold': 'en espera', processing: 'procesando (pagado)', completed: 'completado',
  cancelled: 'cancelado', refunded: 'reembolsado', failed: 'fallido', 'checkout-draft': 'borrador', trash: 'en la papelera'
};
// Correspondencia documentada estado → etapas, por orden de preferencia. «segunda» = 2.ª etapa del embudo si
// ninguna casa por nombre (hoy, con las etapas v1, es «Contactado»).
const ETAPAS = {
  pending: { patrones: [/solicitud de matr/i], respaldo: 'segunda' },
  'on-hold': { patrones: [/solicitud de matr/i], respaldo: 'segunda' },
  processing: { patrones: [/matr[ií]cula en tramitaci/i, /tramitaci/i, /matr[ií]cula confirmada/i, /matriculado/i], pagado: true },
  completed: { patrones: [/matr[ií]cula confirmada/i, /matriculado/i, /matr[ií]cula en tramitaci/i, /tramitaci/i], pagado: true }
};

// ── Sin red (lo prueba herramientas/cancomar-web-pruebas.js) ────────────────────────────────────

function firmaValida(crudo, firma, secreto) {
  if (!firma || !secreto) return false;
  const esperada = crypto.createHmac('sha256', secreto).update(crudo).digest();
  let recibida;
  try { recibida = Buffer.from(String(firma).trim(), 'base64'); } catch (e) { return false; }
  return recibida.length === esperada.length && crypto.timingSafeEqual(recibida, esperada);
}
function esPing(crudo, cabeceras) {
  const s = (Buffer.isBuffer(crudo) ? crudo.toString('utf8') : String(crudo || '')).trim();
  return /^webhook_id=\d+$/.test(s) && !cabeceras['x-wc-webhook-topic'];
}
const limpio = function (s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#8211;|&ndash;/g, '–').replace(/\s+/g, ' ').trim(); };

function resumir(o) {
  const b = o.billing || {};
  const lineas = (o.line_items || []).map(function (li) {
    const extras = (li.meta_data || []).filter(function (m) { return m && m.key && String(m.key).charAt(0) !== '_'; })
      .map(function (m) { return limpio(m.display_value != null ? m.display_value : m.value); }).filter(Boolean);
    return { nombre: limpio(li.name), cantidad: Number(li.quantity) || 1, total: Number(li.total) || 0, extras: extras };
  });
  const tiposPago = [];
  lineas.forEach(function (l) { l.extras.forEach(function (x) { if (tiposPago.indexOf(x) === -1) tiposPago.push(x); }); });
  const fecha = function (x) { return x ? String(x).slice(0, 10) : ''; };
  return {
    id: o.id, numero: String(o.number || o.id), estado: String(o.status || ''), total: Number(o.total) || 0, moneda: o.currency || 'EUR',
    metodoPago: limpio(o.payment_method_title || o.payment_method), tiposPago: tiposPago,
    nombre: limpio(b.first_name).slice(0, 80), apellidos: limpio(b.last_name).slice(0, 120), empresa: limpio(b.company),
    email: G.normalizarEmail(b.email), telefono: G.normalizarTelefono(b.phone),
    ciudad: limpio(b.city), nota: limpio(o.customer_note).slice(0, 1000),
    cursos: lineas.map(function (l) { return l.nombre; }).filter(Boolean),
    lineas: lineas, fechaPago: fecha(o.date_paid) || fecha(o.date_completed), creado: fecha(o.date_created)
  };
}
const marca = function (P) { return '[pedido-web #' + P.id + ' · ' + P.estado + ']'; };

// ── Escritura en GHL ───────────────────────────────────────────────────────────────────────────

async function procesar(P) {
  if (!P.email && !P.telefono) return { ignorado: 'sin email ni teléfono' };
  const previo = await G.buscarContacto(P.email, P.telefono);
  // Idempotencia duradera: si la nota de este pedido y estado ya está, no se hace nada
  if (previo) {
    const ya = (await G.notas(previo.id)).some(function (n) { return n.indexOf(marca(P)) > -1; });
    if (ya) return { duplicado: true, contactId: previo.id };
  }
  const regla = ETAPAS[P.estado];
  const pagado = !!(regla && regla.pagado);
  const formaPago = [P.metodoPago].concat(P.tiposPago).filter(Boolean).join(' · ');
  const c = await G.guardarContacto({
    nombre: P.nombre, apellidos: P.apellidos, email: P.email, telefono: P.telefono, source: 'Tienda web cancomar.es (WooCommerce)',
    campos: {
      origen: 'Web', curso: P.cursos.join(' + ').slice(0, 300), importe: P.total || '', forma_pago: formaPago.slice(0, 200), empresa: P.empresa,
      importe_pagado: pagado ? P.total : '', fecha_matricula: pagado ? (P.fechaPago || G.hoyMadrid()) : ''
    },
    soloSiVacio: ['origen', 'empresa']
  }, previo);
  await G.etiquetar(c.id, ['origen-web', 'pedido-web']);

  let trato = 'sin-cambios', etapaNombre = '';
  if (regla) {
    try {
      const p = await G.pipeline();
      let destino = G.etapaPorNombre(p, regla.patrones);
      if (!destino && regla.respaldo === 'segunda') destino = p.stages[1] || p.stages[0];
      if (!destino) throw new Error('ninguna etapa casa con el estado «' + P.estado + '» (' + p.stages.map(function (s) { return s.name; }).join(' | ') + ')');
      etapaNombre = destino.name;
      const nombreTrato = [P.nombre, P.apellidos].filter(Boolean).join(' ') + ' · ' + (P.cursos[0] || 'Pedido web').slice(0, 80) + ' · pedido #' + P.numero;
      const tratos = await G.tratosDe(c.id);
      let t = tratos[0];
      if (!t) {
        const r = await G.crearOTomarTrato(c.id, destino.id, nombreTrato, P.total);
        if (r.creado) trato = 'creado'; else t = r.trato;
      }
      if (t) {
        const actual = G.posicion(p, t.pipelineStageId), objetivo = G.posicion(p, destino.id);
        const cambio = { monetaryValue: P.total || undefined };
        if (t.status !== 'open' || actual < objetivo) { cambio.pipelineStageId = destino.id; cambio.status = 'open'; trato = t.status !== 'open' ? 'reabierto' : 'movido'; }
        else { trato = 'se-queda'; etapaNombre = (p.stages[actual] || {}).name || etapaNombre; }
        await G.cambiarTrato(t.id, cambio);
      }
    } catch (e) { trato = 'error'; console.error('[cancomar-pedido] trato:', e.message); }
  }

  const lineas = P.lineas.map(function (l) { return '· ' + l.nombre + (l.cantidad > 1 ? ' ×' + l.cantidad : '') + ' — ' + l.total.toFixed(2) + ' €' + (l.extras.length ? ' (' + l.extras.join(', ') + ')' : ''); });
  const cuerpo = [
    marca(P) + ' Pedido web #' + P.numero + ' · ' + (ESTADO_ES[P.estado] || P.estado) + ' · ' + G.ahoraMadrid(),
    'Importe: ' + P.total.toFixed(2) + ' ' + P.moneda + (formaPago ? ' · Pago: ' + formaPago : '') + (P.fechaPago ? ' · Pagado el ' + P.fechaPago : ''),
    lineas.length ? 'Productos:\n' + lineas.join('\n') : '',
    'Facturación: ' + ([P.nombre, P.apellidos].filter(Boolean).join(' ') || '—') + (P.empresa ? ' · ' + P.empresa : '') + (P.ciudad ? ' · ' + P.ciudad : ''),
    previo ? 'Datos de este pedido: ' + [P.email, P.telefono].filter(Boolean).join(' · ') : '',
    P.nota ? 'Nota del cliente: ' + P.nota : '',
    trato === 'creado' ? 'Trato abierto en «' + etapaNombre + '».' : trato === 'movido' ? 'Trato movido a «' + etapaNombre + '».' :
      trato === 'reabierto' ? 'Tenía el trato cerrado: se reabre en «' + etapaNombre + '».' : trato === 'se-queda' ? 'El trato ya estaba en «' + etapaNombre + '» o más adelante: no se mueve.' :
      trato === 'error' ? 'OJO: no se pudo mover ni abrir el trato. Hay que hacerlo a mano.' : 'Este estado no mueve el trato.',
    'Sin mensajes automáticos al alumno.'
  ].filter(Boolean).join('\n');
  await G.nota(c.id, cuerpo); // la marca de idempotencia: si falla, se reintenta en el próximo envío
  return { contactId: c.id, nuevo: c.nuevo, trato: trato, etapa: etapaNombre };
}

function podarMemoria() {
  const ahora = Date.now();
  vistos.forEach(function (t, k) { if (ahora - t > MEMORIA_MS) vistos.delete(k); });
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Solo POST.' });
  const secreto = process.env.CANCOMAR_WC_SECRET;
  if (!secreto || !G.configurada()) return res.status(503).json({ ok: false, error: 'falta configuración' });
  const cab = req.headers || {};
  let crudo;
  try { crudo = await G.cuerpoCrudo(req); } catch (e) { return res.status(200).json({ ok: false, error: 'cuerpo ilegible' }); }
  // Al crear o guardar el webhook, WooCommerce manda «webhook_id=N» sin firma: hay que contestar 200
  if (esPing(crudo, cab)) return res.status(200).json({ ok: true, ping: true });
  if (!firmaValida(crudo, cab['x-wc-webhook-signature'], secreto)) return res.status(401).json({ ok: false, error: 'Firma incorrecta.' });

  let o;
  try { o = JSON.parse(crudo.toString('utf8')); } catch (e) { return res.status(200).json({ ok: false, error: 'JSON ilegible' }); }
  if (!o || !o.id || !o.status) return res.status(200).json({ ok: true, ignorado: 'no es un pedido' });
  const P = resumir(o);
  const clave = P.id + ':' + P.estado;
  podarMemoria();
  if (vistos.has(clave)) return res.status(200).json({ ok: true, duplicado: true });
  vistos.set(clave, Date.now());
  try {
    const r = await procesar(P);
    console.log('[cancomar-pedido]', cab['x-wc-webhook-topic'] || '', clave, JSON.stringify(r));
    return res.status(200).json(Object.assign({ ok: true }, r));
  } catch (e) {
    console.error('[cancomar-pedido] GHL:', clave, e.message);
    return res.status(200).json({ ok: false, error: 'No se pudo guardar en el CRM.' });
  }
}

module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
module.exports._interno = { firmaValida: firmaValida, esPing: esPing, resumir: resumir, procesar: procesar, ETAPAS: ETAPAS, vistos: vistos };
