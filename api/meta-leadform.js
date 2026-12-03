// Webhook de los formularios instantáneos de Meta (lead ads).
// Meta avisa de que hay un lead nuevo; los datos hay que ir a buscarlos a la
// Graph API con el token de la página. De ahí pasa a GHL con la etiqueta
// «leadform» y entra en la capa de activación, igual que el de la landing pero
// con veinte minutos de margen antes de la primera llamada, porque este lead no
// ha leído nada: solo ha pulsado dos veces sin salir de Instagram.
//
// Configuración en Meta: URL de devolución de llamada /api/meta-leadform/ (con
// barra final), token de verificación META_LEADFORM_VERIFY y suscripción al
// campo «leadgen».
//
// AVISO: la suscripción es por página, no por formulario, así que llegan los
// leads de TODOS los formularios activos, incluidos los de campañas viejas.
// Por eso META_LEADFORM_IDS lleva los identificadores de los formularios de
// esta campaña, separados por comas. Un lead de un formulario que no esté en
// esa lista se guarda en el CRM pero NO entra en la cadencia: nadie le escribe
// ni le llama. Sin la lista, no se activa ninguno. Escribir a un lead de una
// campaña de hace seis meses es el error que costó la queja de agosto.

const crypto = require('crypto');

const GRAPH = 'https://graph.facebook.com/v21.0';
const GHL_BASE = 'https://services.leadconnectorhq.com';
const GHL_VERSION = '2021-07-28';
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Cada lead de Meta abre también un trato en «Prospección» (api/_tratos.js).
const T = require('./_tratos.js');

// Las respuestas de las preguntas propias llegan con el nombre convertido en
// slug por Meta, que no siempre coincide con la clave que le dimos. Se buscan
// por trozo del nombre y, si no, por el propio valor.
function respuesta(campos, trozos, valores) {
  for (const c of campos) {
    const n = String(c.name || '').toLowerCase();
    if (trozos.some(function (t) { return n.indexOf(t) !== -1; })) {
      return String((c.values || [])[0] || '').trim();
    }
  }
  if (valores) {
    for (const c of campos) {
      const v = String((c.values || [])[0] || '').trim();
      if (valores.some(function (x) { return v.toLowerCase().indexOf(x) !== -1; })) return v;
    }
  }
  return '';
}

// Meta firma cada entrega con el secreto de la app. Sin esta comprobación
// cualquiera que conozca la URL podría inventarse leads y provocar que les
// escribamos y les llamemos. Se valida cuando hay secreto y firma; si el cuerpo
// no se puede leer tal cual llegó, queda la segunda barrera: los datos del lead
// no salen del webhook, se van a buscar a la Graph API con nuestro token, y un
// identificador inventado no existe allí.
function firmaValida(req, crudo) {
  const secreto = process.env.META_APP_SECRET;
  const cabecera = String(req.headers['x-hub-signature-256'] || '');
  // Relevo por n8n (19-sep-2026): Meta no entregaba a Vercel, así que el aviso
  // puede llegar reenviado por el flujo «Meta Lead Ads → Qualivo» de n8n, que
  // se identifica con el mismo secreto que usa Raquel para agendar.
  const relevo = String(req.headers['x-relevo-secreto'] || '');
  if (relevo && process.env.AGENDA_SECRET && relevo === process.env.AGENDA_SECRET) return { ok: true, motivo: 'relevo_n8n' };
  if (!secreto) return { ok: true, motivo: 'sin_secreto' };
  if (!cabecera.startsWith('sha256=')) return { ok: false, motivo: 'sin_firma' };

  const esperada = 'sha256=' + crypto.createHmac('sha256', secreto).update(crudo, 'utf8').digest('hex');
  const a = Buffer.from(cabecera);
  const b = Buffer.from(esperada);
  if (a.length !== b.length) return { ok: false, motivo: 'firma_distinta' };
  return { ok: crypto.timingSafeEqual(a, b), motivo: 'firma_distinta' };
}

// Meta firma los bytes exactos que envía. Hasta el 19-sep la firma se
// comprobaba sobre JSON.stringify(req.body), es decir, sobre una re-serialización
// hecha por Vercel, y bastaba una diferencia de escapado u orden para que no
// cuadrara: la entrega se rechazaba con 200 (para que Meta no reintentara) y el
// lead se quedaba fuera hasta el rescate de las :15. Así se perdieron ocho de
// nueve leads del formulario entre el 15 y el 19 de septiembre (los repetidos a
// mano, con cuerpo compacto, sí pasaban). Por eso el cuerpo se lee crudo
// (module.exports.config, al final del archivo, desactiva el parseo de Vercel).
// Sin acceso a los registros de Vercel, cada entrega de Meta deja una nota en
// un contacto del CRM reservado para ello («Sistema Trazas», sin teléfono y con
// act-baja para que nada le escriba). Así se ve desde fuera qué llegó y qué
// pasó con ello. Nunca bloquea: si la nota falla, el lead sigue su camino.
const TRAZAS_CONTACTO = process.env.LEADFORM_TRAZAS_CONTACTO || '40Blhz3SjxVpMfOVTxQT';
async function traza(texto) {
  try {
    await fetch(GHL_BASE + '/contacts/' + TRAZAS_CONTACTO + '/notes', {
      method: 'POST', headers: cabecerasGHL(),
      body: JSON.stringify({ body: '[meta-leadform] ' + new Date().toISOString() + '\n' + String(texto).slice(0, 1500) })
    });
  } catch (e) { /* nada */ }
}
function cabecerasGHL() {
  return { Authorization: 'Bearer ' + process.env.GHL_API_KEY, Version: '2021-07-28', 'Content-Type': 'application/json' };
}

async function cuerpoCrudo(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length) return JSON.stringify(req.body);
  return new Promise(function (ok, ko) {
    let s = '';
    try { req.setEncoding('utf8'); } catch (e) { /* ya leído */ }
    req.on('data', function (c) { s += c; });
    req.on('end', function () { ok(s); });
    req.on('error', ko);
  });
}

function valor(campos, nombres) {
  for (const n of nombres) {
    const c = campos.filter(function (x) { return String(x.name).toLowerCase() === n; })[0];
    if (c && c.values && c.values[0]) return String(c.values[0]).trim();
  }
  return '';
}

async function traerLead(leadgenId, token) {
  // Sin «fields» la Graph API no devuelve ad_id, y sin él el contacto no lleva la etiqueta creativo-* (8-oct: primer lead del funnel v2).
  const r = await fetch(GRAPH + '/' + leadgenId + '?fields=id,created_time,ad_id,adset_id,campaign_id,form_id,is_organic,field_data&access_token=' + encodeURIComponent(token));
  if (!r.ok) throw new Error('graph ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}

// Respaldo de la lista blanca. Cada vez que hay que corregir el texto de un
// formulario hay que duplicarlo, porque Meta acepta la edicion de un formulario
// con leads y la ignora en silencio (devuelve success y no cambia nada). El
// duplicado trae identificador nuevo, y si nadie se acuerda de actualizar la
// variable de entorno los leads entran al CRM y no los activa nadie.
//
// Por eso, si el identificador no esta en la lista, se mira el nombre: los
// formularios de esta campana empiezan por este prefijo y los de campanas
// viejas no. Sigue siendo seguro porque la suscripcion ya es solo de nuestra
// pagina y el nombre lo ponemos nosotros.
const PREFIJO_FORM = 'Qualivo_';

// Formularios de las campañas por sector (17-sep-2026). Van aquí además de en
// META_LEADFORM_IDS para que un lead no se quede sin activar porque a nadie le
// dio tiempo a tocar la variable de entorno. El sector sirve para el primer
// WhatsApp (la pregunta cambia según el negocio) y para etiquetar.
const FORMULARIOS_SECTOR = {
  '1006694072388659': { sector: '' },
  '1061906346738399': { sector: 'Reformas, construcción o instalaciones', etiqueta: 'sector-reformas' },
  '1786744439184083': { sector: 'Formación o academia', etiqueta: 'sector-formacion' },
  // 27-sep-2026: formación con «¿cuándo?» y «desde 750 €/mes, ¿encaja?».
  '1089963670593608': { sector: 'Formación o academia', etiqueta: 'sector-formacion' },
  '1479297290674260': { sector: 'Salud, clínica o bienestar', etiqueta: 'sector-clinicas' },
  '1910722980312589': { sector: 'Servicios profesionales (asesoría, consultoría, abogados)', etiqueta: 'sector-asesorias' },
  // 1-oct-2026: un formulario propio por anuncio del test de dolor (mismas
  // preguntas), para saber qué ángulo trae cada lead.
  '2554711344941279': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'velocidad' },
  '1117304254006220': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'plantones' },
  '2076998082916565': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'curiosos' },
  '1491348962802729': { sector: 'Salud, clínica o bienestar', etiqueta: 'sector-clinicas', angulo: 'velocidad' },
  '1110031651473942': { sector: 'Salud, clínica o bienestar', etiqueta: 'sector-clinicas', angulo: 'huecos' },
  '1077322415038373': { sector: 'Salud, clínica o bienestar', etiqueta: 'sector-clinicas', angulo: 'prioridad' },
  // 8-oct-2026: formularios nuevos del funnel v2 (cuatro preguntas de negocio + dolor). Sin esta
  // entrada el lead se activa por el prefijo Qualivo_, pero entra SIN sector: el scoring le daría
  // un punto de menos, el primer WhatsApp y el nurturing saldrían genéricos y no tendría etiqueta
  // sector-*. Los dos anteriores (V2_, con pregunta abierta obligatoria) están archivados.
  '1068055576128365': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'funnel-v2' },
  '1117848330732644': { sector: 'Salud, clínica o bienestar', etiqueta: 'sector-clinicas', angulo: 'funnel-v2' },
  // 15-oct-2026: horizontal «ya inviertes» (Qualivo_HZ_demo). Pregunta el sector, así que
  // el sector sale de la respuesta (api/_funnel-hz.js), no de esta tabla.
  '1593733452501786': { sector: '', angulo: 'hz-demo' },
  // 19-oct-2026: test de cualificación de formación (21-31 oct). La copia es la que lleva el anuncio.
  // Sin estas entradas el rescate no los miraba y el primer lead apto (22-oct) no llegó al CRM.
  '2063720777591278': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'cualif-oct' },
  // 24-nov-2026 (Maikel): Formación V3, 3 preguntas (inversión, precio medio de la formación, qué mejorar). Mismas claves que FORM CUALIF.
  '3577457215789799': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'v3-3preg-24nov' },
  '1419526843110847': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'cualif-oct' },
  // 1-nov-2026: formulario corto de formación (2 preguntas: ticket del alumno e inversión), para el anuncio de Javier (E-03).
  '1426444132403939': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-corto' },
  // 2-nov-2026: formulario de 4 preguntas (inversión, precio del curso, cuándo y problema), con revisión de «mayor intención».
  '1656098466017561': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-4preg' },
  // 4-nov-2026 (Maikel): el mismo de 4 preguntas sin «No invertimos todavía» ni «Menos de 300 €»; la portada dice para quién es.
  '1756765488760255': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-4preg-filtro' },
  '1904975540667086': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-4preg-filtro' },
  '1159030153221849': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-4preg-filtro' },
  // 2-nov-2026: reformas, mismas 4 preguntas (el precio es el de una obra: ticket-1 < 3.000 €, 2 hasta 10.000, 3 hasta 30.000, 4 más).
  '1448120514052614': { sector: 'Reformas, construcción o instalaciones', etiqueta: 'sector-reformas', angulo: 'form-4preg' },
  // 13-nov-2026 (Maikel): formulario V2 de formación. Web obligatoria, email de trabajo y «no invertimos»
  // sin descartar (caso Cancomar). La clave sin_publi no casa con el filtro de «nada», a propósito.
  '2252569821991323': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-v2-13nov' },
  // 17-nov-2026 (Maikel): formulario V3 de formación, 4 preguntas (web, solicitudes, inversión, qué mejorar).
  // Prioridad A/B/C por coherencia en api/_form-v3.js. «No invertimos» no se filtra (caso Cancomar).
  '1183570324226136': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-v3-17nov' },
  // Misma versión con la página de gracias en /formacion/agenda/ (17-nov, Maikel).
  '1024313877362865': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-v3b-17nov' },
  // 19-nov-2026 (Maikel): V3c, mismas 4 preguntas; portada para escuelas de formación online y especializada.
  '1435491215415333': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-v3c-19nov-escuelas-online' },
  // 20-nov-2026 (Maikel): V3e = V3b con email estándar de Meta (autocompleta) en lugar del de trabajo.
  '1826741068609740': { sector: 'Formación o academia', etiqueta: 'sector-formacion', angulo: 'form-v3e-20nov-email-std' }
};

async function nombreFormulario(formId) {
  try {
    const t = process.env.META_LEADFORM_TOKEN;
    if (!t || !formId) return '';
    const r = await fetch(GRAPH + '/' + formId + '?fields=name&access_token=' + encodeURIComponent(t));
    if (!r.ok) return '';
    const d = await r.json();
    return String(d.name || '');
  } catch (e) { return ''; }
}

// Los leads de prueba de Meta (herramienta de pruebas de lead ads) llegan con
// «<test lead: dummy data …>» en todos los campos. No son nadie: ni al CRM ni
// a la cadencia.
function esLeadDePrueba(lead) {
  return ((lead && lead.field_data) || []).some(function (f) {
    return /test lead: dummy data/i.test(String(((f || {}).values || [])[0] || ''));
  });
}

// Leads de Meta que no se vuelven a importar nunca: personas que pidieron la
// supresión de sus datos (RGPD). Sin esto, al borrar el contacto del CRM el
// rescate (api/rescate-leads.js) lo recreaba en la siguiente vuelta (12-nov: un
// lead que no había rellenado él el formulario pidió el borrado y a los 2
// minutos volvía a estar dentro, con el primer WhatsApp programado). Solo el id
// del lead de Meta, que no es un dato personal por sí mismo. Más por SUPRESION_META_LEADS.
const SUPRIMIDOS = new Set(['1148045904288057'].concat(
  String(process.env.SUPRESION_META_LEADS || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean)));

async function guardar(lead, opts) {
  if (lead && SUPRIMIDOS.has(String(lead.id))) return { ok: false, motivo: 'suprimido_rgpd' };
  opts = opts || {};
  if (esLeadDePrueba(lead)) return { ok: false, motivo: 'lead_de_prueba' };
  const headers = {
    Authorization: 'Bearer ' + process.env.GHL_API_KEY,
    Version: GHL_VERSION,
    'Content-Type': 'application/json'
  };
  const permitidos = String(process.env.META_LEADFORM_IDS || '')
    .split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  const conocido = FORMULARIOS_SECTOR[String(lead.form_id || '')] || null;
  let deEstaCampana = !!conocido || (permitidos.length > 0 && permitidos.indexOf(String(lead.form_id || '')) !== -1);
  let porNombre = '';
  if (!deEstaCampana && lead.form_id) {
    const n = await nombreFormulario(lead.form_id);
    if (n && n.indexOf(PREFIJO_FORM) === 0) {
      deEstaCampana = true;
      porNombre = n;
      console.warn('[leadform] ' + lead.form_id + ' («' + n + '») no esta en META_LEADFORM_IDS pero coincide con el prefijo. Se activa igual. Conviene anyadirlo a la variable.');
    }
  }

  const campos = lead.field_data || [];
  const nombre = valor(campos, ['full_name', 'nombre', 'nombre_completo', 'first_name']);
  const email = valor(campos, ['email', 'work_email', 'correo', 'correo_electronico']);
  const telefono = valor(campos, ['phone_number', 'telefono', 'teléfono', 'movil']);
  const empresa = valor(campos, ['company_name', 'empresa']);
  // Formulario horizontal (15-oct): inversión, quién atiende, sector, volumen y momento.
  const hz = require('./_funnel-hz.js').desdeCampos(campos);
  const sector = (hz && hz.sector) || (conocido ? conocido.sector : '');
  // En el horizontal el tramo de volumen lo traduce _funnel-hz.js a las etiquetas vol-* de siempre.
  // Claves de volumen de los formularios V2/V3: se traducen a textos que la puntuación reconoce.
  const CLAVES_VOL = { menos20: 'Menos de 20 al mes', '20_49': '20-50 al mes', '50_99': '50-100 al mes', '100mas': 'Más de 100 al mes',
    // 30-nov-2026: claves del formulario de septiembre (1786744439184083), que llegaban tal cual («mas100»).
    '20_50': '20-50 al mes', '50_100': '50-100 al mes', mas100: 'Más de 100 al mes' };
  const volumenCrudo = hz ? '' : valor(campos, ['volumen']);
  const volumen = CLAVES_VOL[volumenCrudo] || volumenCrudo;
  const web = valor(campos, ['website', 'web', 'sitio_web']);
  // Meta devuelve la CLAVE de la opción elegida, no el texto que ve el usuario.
  const CLAVES_INV = {
    nada: 'Nada todavía', menos500: 'Menos de 500 €', '500_2000': 'Entre 500 y 2.000 €', '500_1500': 'Entre 500 y 1.500 €', mas1500: 'Más de 1.500 €',
    '2000_5000': 'Entre 2.000 y 5.000 €', mas5000: 'Más de 5.000 €',
    // Formulario largo de formación (19-oct) y el de 4 preguntas (2-nov). Sin estas claves la etiqueta
    // salía «inv-500-999» o «inv-1000-2999» y la puntuación no la reconocía.
    '500_999': 'Entre 500 y 999 €', '1000_2999': 'Entre 1.000 y 2.999 €', '3000mas': 'Más de 3.000 €',
    otros_nose: 'Otros canales o no lo sé',
    // Formulario V2 (13-nov). «Sin publicidad» no es «nada»: no se filtra.
    sin_publi: 'Sin publicidad actualmente', '500_1999': 'Entre 500 y 1.999 €', '2000mas': 'Más de 2.000 €',
    // Formulario V3 (17-nov). «No invertimos» se guarda como «sin publicidad»: no se filtra.
    no_invertimos: 'Sin publicidad actualmente', menos1000: 'Menos de 1.000 €'
  };
  const CLAVES_FUGA = {
    anuncios: 'En los anuncios y la captación', web: 'En la web y los formularios',
    respuesta: 'En el tiempo de respuesta al lead',
    seguimiento: 'En el seguimiento y los presupuestos',
    nose: 'No lo sé, eso es lo que quiero averiguar'
  };
  const inversionCruda = respuesta(campos, ['invers', 'presupuesto'], ['nada todav', '€']);
  const fugaCruda = respuesta(campos, ['escapa', 'fuga', 'donde_crees'], ['anuncios', 'web', 'respuesta', 'seguimiento', 'no lo s']);
  const inversion = (hz && hz.inversionTexto) || CLAVES_INV[inversionCruda] || inversionCruda;
  let fuga = CLAVES_FUGA[fugaCruda] || fugaCruda;
  // Formulario del 28-sep-2026: «¿Cuándo te gustaría empezar?» y «Nuestros
  // proyectos empiezan desde 750 €/mes. ¿Encaja con lo que buscas?». Entran
  // como etiquetas cuando-* y precio-* y las lee la puntuación (api/_scoring.js).
  const cuandoCruda = respuesta(campos, ['cuando', 'empezar'], null).toLowerCase();
  const precioCruda = respuesta(campos, ['encaja', 'precio', '750'], null).toLowerCase();
  const cuando = hz ? hz.cuando : /este|mes$|^este_mes/.test(cuandoCruda) && !/1|3/.test(cuandoCruda) ? 'este-mes'
    : /1.?3|1_3|meses/.test(cuandoCruda) ? '1-3-meses'
    : /mirando|mirar/.test(cuandoCruda) ? 'mirando' : '';
  const precio = /depende/.test(precioCruda) ? 'depende'
    : /^no|ahora mismo no|ahora_no/.test(precioCruda) ? 'no'
    : /^s[ií]/.test(precioCruda) ? 'si' : '';

  if (!telefono && !EMAIL_RE.test(email)) return { ok: false, motivo: 'sin_contacto' };

  // Mismo corte que la landing: queda fuera quien todavia no invierte nada en
  // captacion. Sin eso, el formulario marcaba como cualificado a cualquiera de
  // la campana y le llamaba el agente de voz, mientras la landing al mismo
  // perfil le decia con claridad que todavia no. Dos puertas, dos respuestas
  // distintas al mismo lead.
  // Funnel v2 (8-oct-2026): los formularios nuevos no preguntan por la inversión
  // (la pregunta quedó falsada), así que su ausencia no puede tratarse como
  // «nada todavía». Modo sombra: solo se añaden etiquetas; ver api/_funnel-v2.js.
  const v2 = require('./_funnel-v2.js').desdeCampos(campos);
  // Formularios del funnel v2: no preguntan «dónde se escapa», preguntan «qué te pasa»; sin esto el primer
  // WhatsApp decía «no tienes claro dónde se te escapa» a quien había marcado que entran y no compran.
  if (v2 && !fuga) {
    const dol = (v2.etiquetas.filter(function (t) { return /^dolor-/.test(t); })[0] || '').slice(6);
    fuga = dol === 'seguimiento' ? CLAVES_FUGA.seguimiento : (dol === 'captacion' || dol === 'calidad') ? CLAVES_FUGA.anuncios : dol === 'nose' ? CLAVES_FUGA.nose : '';
  }
  // Formularios con ticket, cuándo o problema pero sin «quién decide» (los de formación de oct-nov):
  // se leen igual que en el funnel v2 para que esas respuestas lleguen a GHL como etiquetas.
  const sueltas = (v2 || hz) ? null : require('./_funnel-v2.js').etiquetasSueltas(campos);
  if (sueltas && !fuga) {
    const dol = (sueltas.filter(function (t) { return /^dolor-/.test(t); })[0] || '').slice(6);
    fuga = dol === 'seguimiento' ? CLAVES_FUGA.seguimiento : (dol === 'captacion' || dol === 'calidad') ? CLAVES_FUGA.anuncios : dol === 'nose' ? CLAVES_FUGA.nose : '';
  }
  // 26-nov-2026: el formulario V3 de 3 preguntas (inversión, valor_b, mejora) no pregunta la web ni el
  // volumen, así que no pasa por la prioridad A/B/C de _form-v3.js (los marcaría a todos «a revisión»).
  // Solo se lee «mejora» para la etiqueta mejora-* y la fuga del primer WhatsApp; sin esto, quien marcó
  // «calidad» recibía «no tienes claro dónde se te escapa».
  // 30-nov-2026 (plan comercial V1): también el cualificado de octubre (2063…), que pregunta «mejora» y no
  // «dónde se escapa». En estos formularios «mejora» manda sobre la fuga: sin pregunta de fuga, lo que
  // salía era lo que respuesta() encontraba rebuscando en todos los campos (una web con «web» en el nombre).
  const MEJORA_SOLO = ['3577457215789799', '2063720777591278'];
  let mejoraSola = null;
  if (MEJORA_SOLO.indexOf(String(lead.form_id || '')) !== -1) {
    mejoraSola = require('./_form-v3.js').MEJORA[valor(campos, ['mejora'])] || null;
    if (mejoraSola) fuga = CLAVES_FUGA[mejoraSola.fuga] || fuga;
  }
  const invierte = v2 ? true : (!!inversion && String(inversionCruda) !== 'nada' &&
    !/^nada/i.test(String(inversion)));

  const sello = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
  const etiquetas = ['leadform'];
  // Maikel, 21-sep-2026: a quien marca «nada todavía» también se le escribe y
  // se le llama («puede ser gente con dinero»). Se guarda la etiqueta
  // sin-inversion para medirlo aparte, y deja de salir el correo de «fuera».
  // Benjamín (Talavera) recibió ese correo y lo leyó como «no nos interesa».
  const llamarSinInversion = process.env.LLAMAR_SIN_INVERSION !== '0';
  // 4-nov-2026, Maikel: «quitemos a la gente que no invierte nada y tiene tickets pequeños».
  // Sin inversión y con ticket bajo (curso o tratamiento de menos de 1.000 €; en reformas,
  // obra de menos de 3.000 €) el lead se guarda en el CRM pero no se activa: ni WhatsApp, ni
  // llamada, ni nurturing, ni correo de «fuera» (se leía como «no nos interesa»). A Meta le
  // llega Disqualified para que deje de traer ese perfil. Sin dato de ticket no se filtra.
  const F2 = require('./_funnel-v2.js');
  const tramoTic = F2.tramoTicket(F2.campo(campos, ['ticket', 'paga_de_media', 'vale_de_media', 'cuanto_paga',
    'cuanto_vale', 'tratamiento', 'alumno', 'precio_del_curso', 'precio_de_la_obra', 'valor_a', 'valor_b', 'valor_c'])) ||
    Number((((sueltas || []).filter(function (t) { return /^ticket-\d$/.test(t); })[0]) || 'ticket-0').slice(7));
  // 4-nov-2026, 12:00 (Maikel, en el chat de Paid): «los que ponen no invierten nada todavía O
  // tienen un ticket de menos de 300 €, descartémoslos». Basta UNA de las dos. «Nada» es solo la
  // respuesta explícita (nada / no invertimos todavía): un formulario sin pregunta de inversión no
  // filtra a nadie. Ticket bajo = tramo 1 (menos de 300 €; en reformas, obra de menos de 3.000 €).
  const declaraNada = String(inversionCruda || '').toLowerCase() === 'nada' || /^(nada|no invertimos|todav[ií]a no)/i.test(String(inversion || ''));
  // 21-nov-2026 (Maikel): «todo el que entre en nuestro GHL debe recibir un WhatsApp, sea
  // cualificado o no. Si no es cualificado, le hacemos preguntas para cualificarlo». Se acaba el
  // filtro silencioso del 4-nov: estos leads se activan como los demás, marcados para que el
  // primer WhatsApp y el agente PRECUALIFIQUEN (preguntas, sin empujar la reunión).
  const filtrado = false;
  const bajoPerfil = deEstaCampana && !v2 && !hz && (declaraNada || tramoTic === 1);
  if (bajoPerfil) {
    etiquetas.push('diagnostico-landing', 'paid', 'activacion', 'act-ini-' + sello, 'precualificar-forzado',
      declaraNada ? 'sin-inversion' : 'ticket-bajo');
  } else if (deEstaCampana && !invierte && !llamarSinInversion) {
    etiquetas.push('diagnostico-landing', 'paid', 'act-fuera');
  } else if (deEstaCampana) {
    etiquetas.push('diagnostico-landing', 'diagnostico-cualificado', 'paid',
      'activacion', 'act-ini-' + sello);
    // Sin pregunta de inversión (formulario nuevo), el precio hace de capacidad.
    if (!v2 && !invierte && !(precio === 'si' || precio === 'depende')) etiquetas.push('sin-inversion');
  } else {
    // Formulario que no es de esta campaña: se guarda y se queda quieto.
    etiquetas.push('leadform-otra-campana');
  }
  const rotulo = function (v) {
    return String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
  };
  if (inversion) etiquetas.push('inv-' + rotulo(inversion));
  if (conocido && conocido.etiqueta) etiquetas.push(conocido.etiqueta);
  if (volumen) etiquetas.push('vol-' + rotulo(volumen));
  if (fuga) etiquetas.push('fuga-' + rotulo(fuga));
  if (cuando) etiquetas.push('cuando-' + cuando);
  if (precio) etiquetas.push('precio-' + precio);
  if (lead.form_id) etiquetas.push('form-' + String(lead.form_id).slice(0, 30));
  if (conocido && conocido.angulo) etiquetas.push('angulo-' + conocido.angulo);
  // El id del lead en Meta, para devolverle la calidad (Qualified/Disqualified) más tarde.
  if (lead.id) etiquetas.push('meta-lead-' + String(lead.id).slice(0, 24));
  if (lead.ad_id) etiquetas.push('creativo-' + String(lead.ad_id).slice(0, 34));
  if (v2) v2.etiquetas.forEach(function (t) { etiquetas.push(t); });
  if (hz) hz.etiquetas.forEach(function (t) { etiquetas.push(t); });
  if (sueltas) sueltas.forEach(function (t) { if (etiquetas.indexOf(t) === -1) etiquetas.push(t); });
  if (mejoraSola && etiquetas.indexOf(mejoraSola.tag) === -1) etiquetas.push(mejoraSola.tag);
  // Formulario V3: prioridad operativa A/B/C (autenticidad, volumen, capacidad, necesidad).
  let v3 = null;
  if (require('./_form-v3.js').FORMS.indexOf(String(lead.form_id || '')) !== -1) {
    try {
      v3 = await require('./_form-v3.js').clasificar({ web: web, volumen: volumenCrudo, inversion: inversionCruda,
        mejora: valor(campos, ['mejora']), email: email });
      v3.etiquetas.forEach(function (t) { if (etiquetas.indexOf(t) === -1) etiquetas.push(t); });
      if (!fuga && v3.mejora) fuga = CLAVES_FUGA[v3.mejora.fuga] || '';
    } catch (e) { console.error('[leadform] v3:', e && e.message); }
  }

  // Completar un contacto que ya existía (lo creó la landing porque el webhook
  // no procesó el aviso de Meta): se añaden los datos del formulario, pero no
  // se toca la cadencia que ya está en marcha ni se avisa otra vez.
  const completar = !!opts.completar;
  const etiquetasFinales = completar
    ? etiquetas.filter(function (t) { return !/^act-|^activacion$|^diagnostico-|^paid$/.test(t); })
    : etiquetas;

  const up = await fetch(GHL_BASE + '/contacts/upsert', {
    method: 'POST', headers: headers,
    body: JSON.stringify({
      locationId: process.env.GHL_LOCATION_ID,
      name: nombre || email || telefono,
      email: EMAIL_RE.test(email) ? email : undefined,
      phone: telefono || undefined,
      companyName: empresa || undefined,
      website: web || undefined,
      source: completar ? undefined : 'Meta — formulario instantáneo',
      // 29-sep: sin «tags» en el upsert. Si el contacto ya existía (entró antes por la landing),
      // GHL SUSTITUYE sus etiquetas por estas: Izaskun y Armando perdieron «paid», el agente dejó
      // de contestarles y a Izaskun le salió la confirmación de la cita dos veces. Se añaden
      // después con el endpoint de etiquetas, que suma y no borra.
    })
  });
  if (!up.ok) throw new Error('ghl_upsert ' + up.status + ' ' + (await up.text()).slice(0, 200));
  const d = await up.json().catch(function () { return {}; });
  const contactId = d && d.contact ? d.contact.id : null;
  if (contactId && etiquetasFinales.length) {
    const tg = await fetch(GHL_BASE + '/contacts/' + contactId + '/tags', { method: 'POST', headers: headers, body: JSON.stringify({ tags: etiquetasFinales }) });
    if (!tg.ok) console.error('[leadform] no se pudieron poner las etiquetas', contactId, tg.status);
  }

  // El upsert empareja por email y no rellena los campos que el contacto ya
  // tenía vacíos. Si el lead trae teléfono y en el CRM no hay, se completa: sin
  // número no hay WhatsApp ni llamada, y el lead se queda muerto sin avisar.
  const guardado = (d && d.contact) || {};
  const faltaTelefono = telefono && !guardado.phone;
  const faltaEmail = EMAIL_RE.test(email) && !guardado.email;
  if (contactId && (faltaTelefono || faltaEmail)) {
    const parche = {};
    if (faltaTelefono) parche.phone = telefono;
    if (faltaEmail) parche.email = email;
    const pr = await fetch(GHL_BASE + '/contacts/' + contactId, {
      method: 'PUT', headers: headers, body: JSON.stringify(parche)
    });
    if (!pr.ok) console.error('[leadform] no se pudo completar el contacto', contactId, pr.status);
  }
  if (contactId) {
    const t = await T.crear({
      contactId: contactId, nombre: nombre, email: EMAIL_RE.test(email) ? email : '', telefono: telefono,
      empresa: empresa, origen: 'Meta', fuente: 'formulario instantáneo',
      sector: sector, adId: lead.ad_id,
      detalle: !deEstaCampana ? 'otra campaña' : filtrado ? 'filtrado: no invierte o ticket de menos de 300 €' : (invierte ? '' : 'nada todavía')
    });
    if (t.existia) console.log('[leadform] trato en Prospección ya existía', contactId, t.id);
    // Filtrado (4-nov): el trato se cierra como perdido y Meta recibe Disqualified.
    if (filtrado && !completar) {
      if (t && t.id && !t.existia) {
        await fetch(GHL_BASE + '/opportunities/' + t.id, {
          method: 'PUT', headers: headers, body: JSON.stringify({ status: 'lost' })
        }).catch(function () {});
      }
      try {
        await require('./_meta.js').calidadLead('Disqualified', { leadgenId: String(lead.id || ''), email: EMAIL_RE.test(email) ? email : '',
          telefono: telefono, contactId: contactId, motivo: declaraNada ? 'no invierte nada' : 'ticket de menos de 300 €' });
      } catch (e) { console.error('[leadform] Disqualified (filtro):', e && e.message); }
      await fetch(GHL_BASE + '/contacts/' + contactId + '/notes', {
        method: 'POST', headers: headers,
        body: JSON.stringify({ body: 'FILTRADO AL ENTRAR (regla de Maikel del 4-nov): ' + (declaraNada ? 'no invierte nada en captación' : 'ticket de menos de 300 €') + ' (tramo de ticket ' + tramoTic + '). Se guarda sin activar: sin WhatsApp, llamada ni nurturing. Meta recibe Disqualified.\n\n' + new Date().toISOString() })
      }).catch(function () {});
    }
  }
  if (contactId && v2) {
    await fetch(GHL_BASE + '/contacts/' + contactId + '/notes', {
      method: 'POST', headers: headers,
      body: JSON.stringify({ body: v2.nota + (lead.form_id ? '\nFormulario: ' + lead.form_id : '') + '\n\n' + new Date().toISOString() })
    }).catch(function () {});
  }
  if (contactId && hz) {
    await fetch(GHL_BASE + '/contacts/' + contactId + '/notes', {
      method: 'POST', headers: headers,
      body: JSON.stringify({ body: hz.nota + (lead.form_id ? '\nFormulario: ' + lead.form_id : '') + '\n\n' + new Date().toISOString() })
    }).catch(function () {});
  }
  if (contactId && !hz && (inversion || fuga)) {
    await fetch(GHL_BASE + '/contacts/' + contactId + '/notes', {
      method: 'POST', headers: headers,
      body: JSON.stringify({
        body: ['Lead del formulario instantáneo de Meta', '',
          sector ? 'Sector: ' + sector : '',
          volumen ? 'Volumen que declara: ' + volumen : '',
          inversion ? 'Inversión mensual en captación: ' + inversion : '',
          fuga ? 'Dónde cree que se le escapa: ' + fuga : '',
          web ? 'Web: ' + web : '',
          v3 && v3.mejora ? 'Quiere mejorar: ' + v3.mejora.texto : (mejoraSola ? 'Quiere mejorar: ' + mejoraSola.texto : ''),
          v3 ? 'Prioridad V3: ' + v3.prioridad + ' · ' + v3.motivos.join('; ') : '',
          lead.form_id ? 'Formulario: ' + lead.form_id + (porNombre ? ' (' + porNombre + ', reconocido por el nombre)' : '') : '',
          '', new Date().toISOString()].filter(Boolean).join('\n')
      })
    }).catch(function () {});
  }

  // Aviso a Maikel. Mismo agujero que en la landing: de estos leads no avisa
  // nadie (ver api/_aviso.js). Los de otra campaña no se avisan, que son ruido.
  // 21-nov-2026 (Maikel): un lead filtrado al entrar estuvo una noche sin que
  // nadie le contestara ni le avisara. «Esto no puede volver a pasar». Ya no hay
  // filtro (todos reciben WhatsApp) y Maikel recibe el aviso de TODO lead nuevo,
  // también de formularios fuera de la lista, que llegan marcados como tales.
  if (!completar) {
    try {
      await require('./_aviso.js').leadNuevo({
        nombre: nombre, email: EMAIL_RE.test(email) ? email : '', telefono: telefono,
        inversion: inversion, fuga: fuga, cualificado: invierte || process.env.LLAMAR_SIN_INVERSION !== '0',
        origen: deEstaCampana ? 'Formulario instantáneo de Meta' : 'Formulario de Meta FUERA DE LA LISTA (' + (lead.form_id || '?') + '): no se le ha escrito, revisa', contactId: contactId,
        filtrado: ''
      });
    } catch (err) {
      console.error('[leadform] aviso interno no salió:', err && err.message);
    }
  }

  return {
    ok: true, contactId: contactId, nombre: nombre, telefono: telefono,
    email: EMAIL_RE.test(email) ? email : '', invierte: invierte,
    inversion: inversion, fuga: fuga, sector: sector, campos: campos, activar: deEstaCampana && !filtrado, filtrado: filtrado,
    // 30-nov-2026: sin estos dos, el primer WhatsApp salía sin volumen ni empresa aunque el lead los diera.
    volumen: volumen, empresa: empresa, mejora: mejoraSola ? mejoraSola.texto : (v3 && v3.mejora ? v3.mejora.texto : '')
  };
}

module.exports = async function handler(req, res) {
  // Verificación del webhook: Meta llama una vez con un reto que hay que devolver.
  if (req.method === 'GET') {
    const q = req.query || {};
    if (q['hub.mode'] === 'subscribe' && q['hub.verify_token'] === process.env.META_LEADFORM_VERIFY) {
      return res.status(200).send(String(q['hub.challenge'] || ''));
    }
    if (q.ping) return res.status(200).json({ ok: true, version: 'trazas-2026-09-19' });
    return res.status(403).json({ ok: false, error: 'forbidden' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  let crudo = '';
  try { crudo = await cuerpoCrudo(req); } catch (e) { crudo = ''; }
  const firma = firmaValida(req, crudo);
  if (!firma.ok) {
    console.error('[leadform] entrega rechazada:', firma.motivo, 'bytes', crudo.length, crudo.slice(0, 200));
    await traza('RECHAZADA · ' + firma.motivo + ' · cabecera ' + (req.headers['x-hub-signature-256'] ? 'sí' : 'no') +
      ' · bytes ' + crudo.length + ' · body parseado ' + (req.body && typeof req.body === 'object' ? 'sí' : 'no') + '\n' + crudo.slice(0, 600));
    return res.status(200).json({ ok: false, error: firma.motivo });
  }
  if (!req.body || typeof req.body !== 'object' || !Object.keys(req.body).length) {
    try { req.body = crudo ? JSON.parse(crudo) : {}; } catch (e) { req.body = {}; }
  }

  const token = process.env.META_LEADFORM_TOKEN;
  if (!token || !process.env.GHL_API_KEY || !process.env.GHL_LOCATION_ID) {
    console.error('[leadform] falta META_LEADFORM_TOKEN, GHL_API_KEY o GHL_LOCATION_ID');
    return res.status(200).json({ ok: false, error: 'not_configured' });
  }

  const cuerpo = req.body || {};
  const parte = { recibidos: 0, guardados: 0, sin_activar: 0, descartados: 0, errores: [] };
  const avisos = [];
  (cuerpo.entry || []).forEach(function (e) {
    (e.changes || []).forEach(function (ch) {
      const v = ch.value || {};
      if (v.leadgen_id) avisos.push(v);
    });
  });

  // A Meta se le contesta siempre 200: si devolvemos error, reintenta y acabamos
  // escribiendo dos veces al mismo lead. El fallo se registra y se mira aquí.
  for (const av of avisos) {
    try {
      const lead = await traerLead(av.leadgen_id, token);
      // El identificador del formulario y del anuncio viajan en el aviso, no en
      // la respuesta de la Graph API. Sin esto la lista blanca nunca acierta.
      lead.form_id = lead.form_id || av.form_id;
      lead.ad_id = lead.ad_id || av.ad_id;
      const r = await guardar(lead);
      if (!r.ok) {
        console.error('[leadform] descartado', av.leadgen_id, r.motivo);
        parte.descartados++;
        continue;
      }
      parte.guardados++;

      if (!r.activar) {
        console.log(r.filtrado ? '[leadform] guardado sin activar (no invierte y ticket bajo)' : '[leadform] guardado sin activar (formulario fuera de la lista)',
          av.leadgen_id, 'form', lead.form_id || '?');
        parte.sin_activar++;
        continue;
      }

      if (r.contactId && r.telefono && r.activar && (r.invierte || process.env.LLAMAR_SIN_INVERSION !== '0')) {
        try {
          const act = require('./_activacion.js');
          const msg = require('./_mensajes.js');
          // De 21:30 a 8:00 no sale: queda programado para las 8:00 (quiet_hours).
          await act.primerWhatsAppCompleto(r.contactId, r.telefono, { nombre: r.nombre, origen: 'leadform', inversion: r.inversion, fuga: r.fuga, sector: r.sector, volumen: r.volumen, empresa: r.empresa });
        } catch (err) {
          console.error('[leadform] primer WhatsApp no salió:', err && err.message);
        }
      }

      // Correo del minuto cero. Sin ventana horaria a proposito: el WhatsApp de
      // arriba no sale de madrugada, asi que un lead que entra a las 23:00 se
      // quedaba sin nada hasta la manana siguiente. Un correo a esa hora no
      // molesta a nadie y le confirma que su peticion ha llegado.
      // En formación y clínicas la bienvenida es el correo 0 del nurturing (api/_nurturing.js).
      const conNurturing = require('./_nurturing.js').sustituyeBienvenida(r.sector);
      if (r.contactId && r.email && conNurturing) { try { await require('./_activacion.js').etiquetar(r.contactId, ['nut-on']); } catch (e) { /* lo da de alta el reloj */ } }
      if (r.contactId && r.email && !conNurturing) {
        try {
          const act = require('./_activacion.js');
          const msg = require('./_mensajes.js');
          const e = msg.emailBienvenida({ nombre: r.nombre, email: r.email, telefono: r.telefono,
            waAhora: !!(r.telefono && act.enVentana('whatsapp')) });
          const env = await act.enviarCorreo(r.email, e.asunto, e.html);
          if (env.ok) await act.etiquetar(r.contactId, ['act-email0']);
          else console.error('[leadform] correo de bienvenida no salio:', env.motivo);
        } catch (err) {
          console.error('[leadform] correo de bienvenida no salio:', err && err.message);
        }
      }
      console.log('[leadform] lead guardado', av.leadgen_id, r.contactId || '');
    } catch (err) {
      console.error('[leadform] error con', av.leadgen_id, err && err.message);
      parte.errores.push(String(err && err.message).slice(0, 160));
    }
  }

  parte.recibidos = avisos.length;
  await traza('PROCESADA · ' + JSON.stringify(parte) + ' · leads ' + avisos.map(function (v) { return v.leadgen_id; }).join(','));
  return res.status(200).json({ ok: true, parte: parte });
};

// Expuesto para el cron de rescate: si el webhook falla una vez, el aviso de
// Meta no vuelve y el lead se pierde para siempre. El rescate repesca los que
// faltan usando exactamente esta misma logica, para que un lead recuperado
// quede igual que uno que entro bien.
module.exports.guardar = guardar;
module.exports.FORMULARIOS_SECTOR = FORMULARIOS_SECTOR;
module.exports.esLeadDePrueba = esLeadDePrueba;
module.exports.SUPRIMIDOS = SUPRIMIDOS;
// Cuerpo sin parsear, para comprobar la firma de Meta sobre los bytes originales.
module.exports.config = { api: { bodyParser: false } };
