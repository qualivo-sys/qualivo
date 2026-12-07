// Textos de la cadencia de activación. La lógica vive en activacion.js; aquí
// solo hay copy, para poder cambiarlo sin tocar el reloj.
// Reglas del prompt maestro: una idea por mensaje, una sola pregunta, nada de
// vender por WhatsApp y nunca insistir después de un no.

const AGENDA = 'https://api.leadconnectorhq.com/widget/booking/zBlsw8BEKA2zah81YlOl';
const F = '-apple-system,Segoe UI,Roboto,sans-serif';

// El widget de GHL acepta los datos por la URL. Si ya los conocemos, mandarle
// el enlace pelado obliga a reescribir nombre, correo y telefono justo en el
// momento de mas intencion, que es donde mas caro sale perder a alguien.
//
// Solo se usa en los correos, donde el enlace viaja escondido en un boton. En
// WhatsApp el enlace se ve entero, y una URL larguisima con el correo del
// contacto dentro delata la maquina justo en un mensaje que pretende sonar a
// persona. Ahi va limpio: si le da pereza rellenar, siempre puede contestar
// «el jueves por la manana» y lo agendamos nosotros.
function agenda(datos) {
  const d = datos || {};
  const q = [];
  if (d.nombre) q.push('first_name=' + encodeURIComponent(d.nombre));
  if (d.email) q.push('email=' + encodeURIComponent(d.email));
  if (d.telefono) q.push('phone=' + encodeURIComponent(d.telefono));
  return q.length ? AGENDA + '?' + q.join('&') : AGENDA;
}

// 2-dic-2026: el nombre de pila no puede ser una marca ni una palabra genérica. Caso: en el formulario
// escribió «Phiacademy/Formaciones Master Diana Barajas» y el WhatsApp salió con «Hola Phiacademy/formaciones».
// Se salta lo que tenga barras, arrobas, cifras o palabras de negocio y se coge el primer nombre de persona;
// si no hay ninguno fiable, se devuelve '' y el saludo sale sin nombre.
const NO_NOMBRE = /^(dr|dra|sr|sra|d|dña|master|m[aá]ster|formaci[oó]n(es)?|academ\w*|escuela|escola|centro|cursos?|institut\w*|grupo|cl[ií]nica|estudio|school|info|admin|contacto|marketing|oficial|prueba|test|by|sl|sa|slu)\.?$/i;
function nombreCorto(nombre) {
  const palabras = String(nombre || '').trim().split(/\s+/).filter(Boolean);
  const valida = function (w) { return w && !/[\/@\d_.]/.test(w) && w.length > 1 && !NO_NOMBRE.test(w) && !/^(de|del|la|las|los|el|y|e)$/i.test(w); };
  const titulo = function (w) { return /^(dr|dra|sr|sra|d|dña)\.?$/i.test(w); };
  let i = 0;
  while (i < palabras.length && titulo(palabras[i])) i++;
  let n = valida(palabras[i]) ? palabras[i] : '';
  // Si la primera palabra es una marca, solo se acepta un nombre posterior con pinta de «Nombre Apellido».
  if (!n) {
    for (let k = i + 1; k < palabras.length - 1; k++) {
      if (valida(palabras[k]) && /^[A-ZÁÉÍÓÚÑ]/.test(palabras[k]) && valida(palabras[k + 1]) && /^[A-ZÁÉÍÓÚÑ]/.test(palabras[k + 1])) { n = palabras[k]; break; }
    }
  }
  // 24-sep-2026: si el lead escribió su nombre en mayúsculas en el
  // formulario («CRISTINA»), antes se quedaba gritando (solo se ponía en
  // mayúscula la primera letra, sin bajar el resto). Se normaliza a Title Case.
  return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : '';
}

// Una pregunta, elegida por lo que sabemos del lead. Nunca varias a la vez.
function pregunta(datos) {
  // Si él mismo ha dicho dónde cree que se le escapa, se pregunta por ahí.
  const f = String(datos.fuga || '').toLowerCase();
  if (/anuncios|captaci/.test(f)) return '¿sabes qué campaña te trajo tu último cliente? El último cliente, no el último lead.';
  if (/web|formular/.test(f)) return 'de los que entran en la web, ¿cuántos acaban dejándote los datos?';
  if (/respuesta/.test(f)) return 'cuando te entra un contacto nuevo, ¿cuánto se tarda de media en contestarle?';
  if (/seguimiento|presupuest/.test(f)) return '¿cuántos presupuestos del mes pasado siguen hoy sin respuesta?';

  const inv = String(datos.inversion || '').toLowerCase();
  if (/nada todav/.test(inv)) return 'cuando te entra un contacto nuevo, ¿cuánto se tarda de media en contestarle?';
  if (/más de 5|5\.000/.test(inv)) return '¿sabes qué campaña te trajo tu último cliente? El último cliente, no el último lead.';
  const sec = String(datos.sector || '').toLowerCase();
  if (/reforma|construc|instalac/.test(sec)) return '¿cuántos presupuestos del mes pasado siguen hoy sin respuesta?';
  if (/formaci|academia/.test(sec)) return 'de los que piden información, ¿cuántos acaban entrando en una llamada?';
  return '¿cuántos presupuestos u oportunidades tienes ahora mismo abiertos sin siguiente paso?';
}

// Primer WhatsApp, genérico (Maikel, 19-sep-2026): el mismo texto para todos,
// sin citar lo que escribió ni preguntar nada concreto. Es el texto de la
// plantilla qualivo_apertura aprobada por Meta, con el nombre de pila. Lo
// concreto lo pregunta el agente cuando contesta (api/_agente.js).
// En fin de semana no se propone «verlo ahora»: se propone agendar el lunes
// (Maikel, sábado 19-sep). Entre semana, la pregunta abre conversación.
//
// 24-sep-2026, Maikel: la versión anterior («he leído lo que me has contado
// de tu empresa... una cosa concreta sobre tu caso») no decía qué hacemos ni
// para qué sirve el siguiente paso. Ahora dice en una frase qué hace Qualivo
// y por qué la llamada tiene sentido: te enseño dónde está tu fuga y qué
// haría falta para cerrarla. No se da la duración aquí; cuando se da, son unos
// 30 minutos (29-sep: se decía «quince»; el calendario reserva la hora entera
// porque las reuniones se alargan).
function whatsapp1(datos) {
  const n = nombreCorto(datos.nombre);
  const dia = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Madrid', weekday: 'short' }).format(new Date());
  const finde = dia === 'Sat' || dia === 'Sun';
  // Si el lead entró de noche, el mensaje sale a las 8:00: «acabas de pedir»
  // seis horas después suena a robot. Se mira cuánto hace que entró.
  const hace = datos.entro ? (Date.now() - new Date(datos.entro).getTime()) / 60000 : 0;
  const cuando = !datos.entro || hace < 90 ? 'Acabas de pedir' : hace < 20 * 60 ? 'Has pedido hace unas horas' : 'Pediste';
  return (n ? 'Hola ' + n + ', soy' : 'Hola, soy') + ' Maikel, de Qualivo. Miramos el recorrido completo de un negocio, desde el anuncio hasta el cierre, ' +
    'y ponemos un agente de IA justo donde se está perdiendo negocio.\n\n' +
    cuando + ' el diagnóstico de crecimiento — el siguiente paso es que te enseñe, con tu caso delante, dónde está esa fuga y qué haría falta para cerrarla. ' +
    (datos.precualificar ? 'Para ir con algo preparado: ¿cuántas peticiones os entran al mes, más o menos, y cuántas acabáis cerrando?'
      : finde ? '¿Te va bien que lo agendemos para el lunes?' : '¿Te va bien que lo veamos hoy o mañana?');
}

// El primer WhatsApp de un lead que nunca nos ha escrito sale por una plantilla
// aprobada por Meta, que es fija y no admite personalización (18-sep-2026).
// En cuanto contesta se abre la ventana de 24 h y entonces sí va el mensaje de
// verdad: lo que escribió él, y la pregunta que abre la conversación.
// 19-sep-2026, Maikel: la versión que citaba su frase del formulario entre
// comillas y soltaba la pregunta calculada «queda muy robotizada». Ahora es un
// mensaje general, humano, que agradece, dice que se ha leído lo suyo y deja la
// puerta abierta sin interrogar. Lo concreto se pregunta en la llamada.
function whatsappTrasApertura(datos) {
  const n = nombreCorto(datos.nombre);
  return (n ? 'Gracias, ' + n + '. ' : 'Gracias. ') +
    'Lo he leído y me hago una idea de por dónde va. Te preparo la llamada con eso. ' +
    'Si te apetece contarme algo más por aquí, adelante; si no, lo vemos en la videollamada.';
}

function whatsapp2(datos) {
  const n = nombreCorto(datos.nombre);
  return (n ? n + ', te' : 'Te') + ' he llamado hace un rato y no he podido localizarte.\n\n' +
    'Si te va mejor por aquí, dime y lo vemos por escrito. Y si prefieres coger hueco tú: ' + AGENDA;
}

// Último WhatsApp de la cadencia (día 4), para quien no ha contestado ni a
// WhatsApp ni a llamadas. Hasta el 23-sep era «última por mi parte, que no
// quiero ser pesado» con el enlace de la agenda. Desde el 23-sep (Maikel) es
// el mensaje que le mandó él a un lead de clínica que no contestaba: «imagino
// que estarás liado, así que te cuento por aquí lo que hacemos», lo que suele
// pasar según lo que contestó en «¿dónde se te escapa?», lo que hacemos y la
// llamada con dos huecos. Plantilla: content/plantillas/plantilla-whatsapp-segun-fuga.md
const VOCABULARIO = {
  reformas: { empresas: 'empresas de reformas', peticion: 'presupuesto', paso: 'la visita no se llega a cerrar', duda: 'al que recibe el presupuesto y se lo piensa nadie le vuelve a escribir', cierre: 'obras firmadas', cierreUno: 'una obra con muchas opciones', clientes: 'clientes' },
  formacion: { empresas: 'empresas de formación', peticion: 'información', paso: 'la clase de prueba o la entrevista no se llega a hacer', duda: 'al que dice «ya te digo» nadie le vuelve a escribir', cierre: 'matrículas', cierreUno: 'un alumno con muchas opciones de matricularse', clientes: 'alumnos' },
  clinicas: { empresas: 'clínicas', peticion: 'cita', paso: 'la primera visita no se llega a cerrar', duda: 'el paciente que se lleva el presupuesto a casa dice «me lo pienso» y nadie le vuelve a llamar', cierre: 'tratamientos aceptados', cierreUno: 'un paciente con muchas opciones de aceptar', clientes: 'pacientes' },
  otro: { empresas: 'negocios como el tuyo', peticion: 'información', paso: 'la reunión no se llega a cerrar', duda: 'al que se lo piensa nadie le vuelve a escribir', cierre: 'ventas', cierreUno: 'un cliente con muchas opciones', clientes: 'clientes' }
};
function vocabularioDe(sector) {
  const s = String(sector || '').toLowerCase();
  if (/reforma|construcci|instalaci/.test(s)) return VOCABULARIO.reformas;
  if (/formaci|academia|escuela|curso/.test(s)) return VOCABULARIO.formacion;
  if (/salud|cl[ií]nica|dental|fisio|bienestar/.test(s)) return VOCABULARIO.clinicas;
  return VOCABULARIO.otro;
}
function tipoFuga(fuga) {
  const f = String(fuga || '').toLowerCase();
  if (/anuncio|captaci/.test(f)) return 'captacion';
  if (/seguimiento|presup/.test(f)) return 'seguimiento';
  if (/respuesta|tiempo/.test(f)) return 'respuesta';
  return 'nolose';
}
function ultimoMensaje(datos) {
  const n = nombreCorto(datos.nombre);
  const v = vocabularioDe(datos.sector);
  const tipo = tipoFuga(datos.fuga);
  const sinInversion = /nada|sin/.test(String(datos.inversion || '').toLowerCase());
  let medio;
  if (tipo === 'captacion' && sinInversion) {
    medio = 'Comentabas que se te escapa en la captación. Eso tiene dos caras: sacar más de lo que ya te llega (recomendaciones, gente que preguntó y no volvió) y que te encuentre gente de tu zona que todavía no sabe que existes.';
  } else if (tipo === 'captacion') {
    medio = 'Comentabas que se te escapa en los anuncios y la captación. Trabajamos mucho con ' + v.empresas + ' y muchas veces el anuncio no es el problema: el problema es no saber qué anuncio trae ' + v.cierre + ' y cuál solo trae curiosos, y que lo que el anuncio ya ha pagado se pierde si se tarda en contestar.';
  } else if (tipo === 'respuesta') {
    medio = 'Comentabas que se os escapa en el tiempo de respuesta, y con ' + v.empresas + ' es de lo que más cuesta: quien pide ' + v.peticion + ' suele preguntar en varios sitios y se queda con el primero que le contesta. Y ' + v.duda + '.';
  } else if (tipo === 'seguimiento') {
    medio = 'Comentabas que se os escapa en el seguimiento y los presupuestos. Trabajamos mucho con ' + v.empresas + ' y suele pasar lo mismo: el problema no es conseguir más ' + v.clientes + ', sino el recorrido desde que alguien pide ' + v.peticion + '. Quién le responde y cuánto tarda, cómo se consigue el siguiente paso, y quién le vuelve a escribir si se lo piensa.';
  } else {
    medio = 'En el formulario pusiste que no sabías dónde se te escapa, y es lo más habitual: casi nadie lo tiene medido. Trabajamos mucho con ' + v.empresas + ' y suele estar en uno de estos tres sitios: en lo que se tarda en contestar a quien pide ' + v.peticion + ', en que ' + v.paso + ', o en que ' + v.duda + '.';
  }
  const hacemos = (tipo === 'captacion' && sinInversion)
    ? 'Trabajamos las dos cosas: anuncios sencillos para tu zona, y agentes de IA de WhatsApp y voz que contestan por ti mientras trabajas y te dejan la cita cerrada.'
    : tipo === 'captacion'
      ? 'Lo trabajamos por los dos lados: anuncios por tipo de servicio y zona, probando varios mensajes para quedarnos con los que traen ' + v.cierre + ', y agentes de IA de WhatsApp y voz que contestan en minutos, con una puntuación de cada contacto para saber a quién atender primero.'
      : 'Ese recorrido lo trabajamos y en buena parte lo automatizamos con agentes de IA de WhatsApp y voz. Y con una puntuación de cada contacto: cuando entra ' + v.cierreUno + ', te llega un aviso y le atiendes en ese momento.';
  const h = (datos.huecos || []).filter(Boolean);
  const cierre = 'Eso es justo lo que vemos en la llamada: te enseño el recorrido que montaríamos en tu caso, tanto en la captación como en el seguimiento. ' +
    (h.length >= 2 ? '¿Te va bien el ' + h[0] + ' o el ' + h[1] + '?' : 'Si te encaja, coge tú la hora que mejor te venga: ' + agenda(datos));
  return (n ? 'Buenas ' + n : 'Buenas') + ', te escribo por aquí para contarte en pocas líneas lo que hacemos.\n\n' + medio + '\n\n' + hacemos + '\n\n' + cierre;
}

function whatsapp3(datos) {
  return ultimoMensaje(datos);
}

// Cadencia del 28-sep-2026 (Maikel): D+1 busca conversación, sin enlace; el
// enlace de la agenda llega en el D+3. Por la pasarela se reescriben con
// variar() para que nunca salga el mismo texto dos veces.
function temaCorto(datos) {
  const tipo = tipoFuga(datos.fuga);
  const s = String(datos.sector || '').toLowerCase();
  const donde = /reforma|construcci|instalaci/.test(s) ? ' en las obras'
    : /formaci|academia|escuela|curso/.test(s) ? ' en la academia'
    : /salud|cl[ií]nica|dental|fisio|bienestar/.test(s) ? ' en la clínica'
    : /asesor|despacho|abogad|consultor/.test(s) ? ' en el despacho' : '';
  if (tipo === 'seguimiento') return 'lo del seguimiento' + donde;
  if (tipo === 'respuesta') return 'lo de responder rápido' + donde;
  if (tipo === 'captacion') return 'lo de la captación' + donde;
  return 'lo de dónde se os escapan los clientes' + donde;
}
// 28-sep (Maikel: «son un poco repetitivos y no sé si tienen sentido entre ellos»): los tres
// mensajes cuentan una sola historia. El de ayer no se describe (no sabemos qué tema tocó el
// primero, que lo escribe la IA), sin «15 minutos» y sin repetir la pregunta de agenda.
// Con scoring bajo (precualificar) no se empuja la reunión: se pide un dato y luego el diagnóstico.
// 2-dic-2026 · guion v2 de Raquel y WhatsApp (Notion, aprobado por Maikel): firma «Qualivo», sin «soy Maikel».
// Fecha y hora de un hueco ISO en palabras: «el jueves 3 a las 10:00».
function huecoTexto(iso) {
  const d = new Date(iso);
  const f = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const v = function (t) { return (f.filter(function (x) { return x.type === t; })[0] || {}).value || ''; };
  return 'el ' + v('weekday') + ' ' + v('day') + ' a las ' + v('hour') + ':' + v('minute');
}
function dosHuecos(huecos) {
  const h = (huecos || []).slice(0, 2).map(huecoTexto);
  return h.length === 2 ? '¿Te va mejor ' + h[0] + ' o ' + h[1] + '?' : h.length === 1 ? '¿Te va bien ' + h[0] + '?' : '';
}
// Mensaje 2 (día laborable +2): vender la reunión con dos huecos reales.
function whatsappDia1(datos) {
  const n = nombreCorto(datos.nombre);
  const pregunta = dosHuecos(datos.huecos) || 'Si te encaja, elige tú la hora aquí: https://qualivo.io/agenda';
  return 'Hola' + (n ? ' ' + n : '') + ', la idea es revisar con Maikel cómo está funcionando vuestra captación y ventas y ver qué tendría sentido mejorar primero. ' +
    'Son 30 minutos por videollamada. ' + pregunta;
}
// Mensaje 3 (día laborable +5): cierre respetuoso.
function whatsappDia3(datos) {
  const n = nombreCorto(datos.nombre);
  return 'Hola' + (n ? ' ' + n : '') + ', cierro por aquí el seguimiento. Si más adelante queréis revisar vuestra captación y ventas, podéis escribirnos por aquí.';
}
// Mensaje 1 para encaje alto (inversión o volumen buenos al entrar): propone ya la reunión.
function whatsappAlto(datos) {
  const n = nombreCorto(datos.nombre);
  const pregunta = dosHuecos(datos.huecos);
  if (!pregunta) return '';
  return 'Hola' + (n ? ' ' + n : '') + ', te escribimos desde Qualivo. Por lo que nos contaste, creo que tiene sentido revisar vuestro caso con Maikel en una videollamada de 30 minutos. ' + pregunta;
}

// Primer WhatsApp corto (Bloque 1, aprobado por Maikel el 1-oct-2026): su único
// objetivo es conseguir una respuesta útil. 40-60 palabras, una sola pregunta
// fácil de contestar, parte de lo que marcó en el formulario, sin explicar
// Qualivo, sin vender la reunión y sin agenda. [fuga, pregunta] por vertical.
const CORTO = {
  formacion: {
    respuesta: ['el tiempo de respuesta como lo que más se os escapa', 'cuando alguien os pide información de un curso, ¿cuánto tardáis normalmente en contestarle?'],
    seguimiento: ['el seguimiento como lo que más se os escapa', 'cuando alguien pide información y no se matricula a la primera, ¿alguien le vuelve a escribir después?'],
    captacion: ['los anuncios y la captación como lo que más se os escapa', '¿sabéis qué anuncio os ha traído las últimas matrículas?'],
    web: ['la web y los formularios como lo que más se os escapa', '¿os llegan solicitudes por la web cada semana, o casi todo os llega por otros sitios?'],
    nolose: ['que todavía no tenéis claro dónde se os escapan alumnos', 'de cada 10 personas que piden información, ¿cuántas acaban matriculándose, más o menos?']
  },
  clinicas: {
    respuesta: ['el tiempo de respuesta como lo que más se os escapa', 'cuando un paciente escribe para pedir cita, ¿cuánto tardáis normalmente en contestarle?'],
    seguimiento: ['el seguimiento de los presupuestos como lo que más se os escapa', 'cuando un paciente se lleva el presupuesto y dice que se lo piensa, ¿alguien le vuelve a llamar?'],
    captacion: ['los anuncios y la captación como lo que más se os escapa', '¿sabéis qué anuncio os ha traído los últimos pacientes que han empezado tratamiento?'],
    web: ['la web y los formularios como lo que más se os escapa', '¿os llegan peticiones de cita por la web cada semana, o casi todo entra por teléfono y WhatsApp?'],
    nolose: ['que todavía no tenéis claro dónde se os escapan pacientes', 'de cada 10 personas que piden cita o precio, ¿cuántas acaban empezando tratamiento, más o menos?']
  },
  otro: {
    respuesta: ['el tiempo de respuesta como lo que más se os escapa', 'cuando os entra un contacto nuevo, ¿cuánto tardáis normalmente en contestarle?'],
    seguimiento: ['el seguimiento de los presupuestos como lo que más se os escapa', 'cuando mandáis un presupuesto y el cliente no contesta, ¿alguien le vuelve a llamar?'],
    captacion: ['los anuncios y la captación como lo que más se os escapa', '¿sabéis qué anuncio os ha traído vuestro último cliente?'],
    web: ['la web y los formularios como lo que más se os escapa', '¿os llegan contactos por la web cada semana, o casi todo entra por otros sitios?'],
    nolose: ['que todavía no tenéis claro dónde se os escapan clientes', 'de cada 10 personas que os piden información, ¿cuántas acaban comprando, más o menos?']
  }
};
function claveFugaCorta(fuga) {
  const f = String(fuga || '').toLowerCase();
  if (/web|formular/.test(f)) return 'web';
  const t = tipoFuga(f);
  return t === 'nolose' ? 'nolose' : t;
}
// ctx: { ctx: 'supervision' | 'fuera' | 'noche', cuando: 'anoche' | 'esta mañana' }
// (api/_horario.js contextoWa1). Las tres variantes cambian solo el arranque.
function arranqueCorto(ctx, fugaTxt) {
  const c = (ctx && ctx.ctx) || 'supervision';
  if (c === 'noche') {
    const cuando = (ctx && ctx.cuando) === 'esta mañana' ? 'Esta mañana' : 'Anoche';
    return cuando + ' nos dejaste tus datos y marcaste ' + fugaTxt + '. Te dejo una pregunta por aquí y me contestas cuando puedas: ';
  }
  if (c === 'fuera') return 'He visto que acabas de dejarnos tus datos y que marcaste ' + fugaTxt + '. Te dejo una pregunta por aquí y me contestas cuando puedas: ';
  return 'He visto que en el formulario marcaste ' + fugaTxt + '. Una pregunta rápida: ';
}
// Mensaje 1 (guion v2): una pregunta según lo que marcó, firmado por Qualivo.
const PRIMERA = {
  respuesta: 'Nos comentaste que queríais mejorar el tiempo de respuesta a las solicitudes. ¿Quién se encarga ahora de atenderlas?',
  seguimiento: '¿Cómo hacéis el seguimiento de quienes piden información y no se matriculan a la primera?',
  captacion: 'Nos comentaste que queríais mejorar la captación. ¿Os preocupa más el volumen de solicitudes o su calidad?',
  web: 'Nos comentaste que queríais mejorar la web y los formularios. ¿Os llegan solicitudes por la web cada semana o casi todo entra por otros sitios?',
  nolose: '¿En qué parte de vuestra captación o ventas crees que tenéis más margen de mejora?'
};
function whatsappCorto(datos, ctx) {
  const d = datos || {};
  const n = nombreCorto(d.nombre);
  return 'Hola' + (n ? ' ' + n : '') + ', te escribimos desde Qualivo. ' + PRIMERA[claveFugaCorta(d.fuga)];
}

// Variante del A/B del primer WhatsApp, fija por contacto (mitad y mitad).
function varianteWa1(contactId) {
  let h = 0;
  const s = String(contactId || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  // 2-dic-2026 (Maikel, guion v2): siempre el corto. El largo no contestó nadie (0 de 2 frente a 2 de 3).
  return h >= 0 ? 'corto' : 'largo';
}

function envoltura(cuerpo) {
  return '<div style="font-family:' + F + ';font-size:16px;line-height:1.6;color:#101319;max-width:560px">' +
    cuerpo +
    '<p style="font-size:13px;color:#7A7C82;line-height:1.5;margin-top:28px;border-top:1px solid #E6E6E6;padding-top:14px">' +
    'Maikel Echevarría · Qualivo · La Seu d\'Urgell<br>' +
    'Si no quieres que te escriba más, respóndeme «baja» y listo.</p></div>';
}

function boton(texto, datos) {
  return '<p style="margin:26px 0"><a href="' + agenda(datos) + '" style="display:inline-block;background:#101319;color:#fff;' +
    'text-decoration:none;font-weight:700;padding:14px 24px;border-radius:10px">' + texto + '</a></p>';
}

// Correo del minuto cero. No va en la cadencia del reloj: lo manda el
// formulario, a la vez que el primer WhatsApp.
//
// Existe porque hasta ahora lo unico que recibia un lead el dia que entraba
// era un WhatsApp. Si el numero estaba mal, si tenia bloqueado WhatsApp
// Business o si el mensaje caia fuera de la ventana de 24 h, se quedaba en
// silencio hasta el dia 2 sin ninguna confirmacion de que su peticion habia
// llegado. Es la unica via por la que un lead pagado se evapora sin rastro.
//
// No repite la pregunta del WhatsApp a proposito: dos preguntas a la vez por
// dos canales distintos es ruido, y ya hay una esperando respuesta.
function emailBienvenida(datos) {
  const n = nombreCorto(datos && datos.nombre);
  return {
    asunto: n ? n + ', recibido: tu diagnóstico de 30 minutos' : 'Recibido: tu diagnóstico de 30 minutos',
    html: envoltura(
      '<p>' + (n ? n + ', h' : 'H') + 'e recibido tu solicitud. Soy Maikel, de Qualivo.</p>' +
      // El WhatsApp no sale de madrugada. Prometer «en unos minutos» a alguien
      // que ha entrado a las 23:00 es quedar mal en el primer contacto.
      '<p>' + (datos && datos.waAhora === false
        ? 'Mañana por la mañana te escribo por WhatsApp con una pregunta'
        : 'Te escribo por WhatsApp en unos minutos con una pregunta') +
      ', para llegar a la llamada sabiendo algo de ti y no perder tiempo en presentaciones.</p>' +
      '<p>Si prefieres ir al grano y coger hueco tú mismo, aquí lo tienes:</p>' +
      boton('Elegir mi hora', datos) +
      '<p style="color:#5A5E66">Son 30 minutos. Repasamos los ocho puntos por donde se escapa el negocio entre el anuncio y el cierre, con tus números delante. ' +
      'Te mando el plan por escrito en 24 horas, lo hagas con nosotros o no.</p>')
  };
}

const EMAILS = [
  {
    etiqueta: 'act-email1',
    dias: 2,
    asunto: function (d) { return (nombreCorto(d.nombre) ? nombreCorto(d.nombre) + ', ' : '') + 'qué miramos en la llamada'; },
    html: function (d) {
      const n = nombreCorto(d.nombre);
      return envoltura(
        '<p>' + (n ? n + ', p' : 'P') + 'ediste el diagnóstico y todavía no hemos hablado. Te cuento en un minuto qué es exactamente, para que decidas con la información delante.</p>' +
        '<p>Son 30 minutos en los que repasamos los ocho puntos por donde se escapa el negocio entre el anuncio y el cierre:</p>' +
        '<p style="color:#3D4148">Anuncios · la web · formularios · el lead · tiempo de respuesta · seguimientos · presupuestos · el cierre.</p>' +
        '<p>La fuga casi nunca está en un solo sitio, y casi nunca está donde uno cree. De ahí sale un plan por escrito con qué arreglar primero. Es tuyo, lo hagas con nosotros o no.</p>' +
        boton('Reservar mi diagnóstico', d));
    }
  },
  {
    etiqueta: 'act-email2',
    dias: 6,
    asunto: function () { return 'Más negocio sin comprar más demanda'; },
    html: function (d) {
      const n = nombreCorto(d.nombre);
      return envoltura(
        '<p>' + (n ? 'Hola ' + n + '. Te' : 'Te') + ' dejo un caso, porque explica mejor que yo lo que hacemos.</p>' +
        '<p>Nuria Roure ya tenía tráfico y ya tenía leads. No cambiamos las campañas ni compramos más demanda: ordenamos lo que pasaba <em>después</em> de que el lead entrara. ' +
        'Resultado: <strong>6,45 veces lo invertido, sin captar un lead más</strong>.</p>' +
        '<p>En una academia de formación fue al revés: la fuga estaba antes, en cómo se medía y se captaba. Ahí salieron <strong>1.160 leads y 21 matrículas en cuatro meses</strong>, ' +
        'y las entrevistas de venta pasaron de 83 a 168 al mes.</p>' +
        '<p>Los dos empezaron igual: encontrando dónde se perdía el rendimiento antes de tocar nada.</p>' +
        boton('Ver dónde está la fuga en tu caso', d));
    }
  },
  {
    etiqueta: 'act-email3',
    dias: 9,
    asunto: function () { return 'Cierro esto por mi parte'; },
    html: function (d) {
      const n = nombreCorto(d.nombre);
      return envoltura(
        '<p>' + (n ? n + ', t' : 'T') + 'e escribí porque pediste el diagnóstico y no hemos llegado a hablar. Cierro el tema por mi parte, que no quiero ser de esos que insisten.</p>' +
        '<p>Si en algún momento te pica la duda de por dónde se te está yendo el dinero entre el anuncio y el cierre, el hueco sigue estando ahí.</p>' +
        boton('Cogerlo cuando quieras', d) +
        '<p style="color:#5A5E66">Y si lo que pasa es que no es el momento, también me vale saberlo. Responde a este correo y lo dejo apuntado.</p>');
    }
  }
];

module.exports = { huecoTexto, whatsappAlto, AGENDA, agenda, emailBienvenida, nombreCorto, pregunta, whatsapp1, whatsappCorto, varianteWa1, CORTO, whatsappTrasApertura, whatsapp2, whatsapp3, whatsappDia1, whatsappDia3, temaCorto, ultimoMensaje, vocabularioDe, tipoFuga, EMAILS };
