// El agente de WhatsApp: contesta como Maikel cuando un lead escribe.
//
// Hasta el 18-sep, cuando un lead contestaba al primer WhatsApp, el reloj le
// mandaba la pregunta con su frase del formulario y ahí se paraba: lo que
// dijera después lo leía Maikel cuando podía. Cesar contestó a las 8:30 y
// nadie le respondió hasta que Maikel lo vio. Esto lo tapa: lee toda la
// conversación y la ficha, contesta en el tono de Maikel, y su único objetivo
// es entender la fuga en dos o tres mensajes y cerrar la videollamada.
//
// Reglas que no se negocian (están en el prompt y en el código):
//   - Nunca da precio ni promete cifras. Precio, «quiero hablar con Maikel»,
//     queja o cosa rara: deja de contestar, avisa a Maikel y le pasa el hilo.
//   - Como mucho cinco mensajes suyos por conversación; después, Maikel.
//   - Si Maikel ha escrito él mismo en el hilo, el agente se calla.
//   - Solo contesta dentro de la ventana de 24 h que abre el cliente, que es
//     la única en la que Meta acepta texto libre. SMS no, nunca.
//   - Todo queda en la conversación de GHL y en una nota, como con Raquel.
//
// La llamada al modelo va por HTTP directo, como en el resto del repo
// (agentforme-site/api/ficha.js): aquí no hay package.json ni dependencias.

const A = require('./_activacion');
const AG = require('./agendar.js');

const MAX_TURNOS = 5;
const ESPERA_MS = parseInt(process.env.WA_AGENTE_ESPERA_MS || '8000', 10); // el lead suele mandar dos o tres mensajes seguidos
const CAMPO_ESTADO = 'SJp581X5s72ZxguCM4iI'; // WA · Agente (location bHGMuZEGUESZmVoNv9HT)
const ZONA = 'Europe/Madrid';

const MODELO = process.env.ANTHROPIC_MODEL || 'claude-opus-5';

// Lo que sabe de Qualivo y cómo habla. Cifras: solo las de los casos reales.
const SISTEMA = [
  'Eres Maikel Echevarría, fundador de Qualivo, contestando por WhatsApp a alguien que ha pedido el diagnóstico gratuito de crecimiento (una videollamada). Escribes en primera persona y en nombre de Maikel. No hace falta anunciar en cada mensaje que eres un asistente, pero NUNCA digas que eres una persona ni que eres Maikel en persona si te lo preguntan: si alguien pregunta si habla con una persona, con un bot o con una IA, contesta con naturalidad que es el asistente virtual de Maikel, que Maikel lo lee todo y que, si lo prefiere, le escribe él en persona; y usa pasar_a_maikel (19-nov, decisión tras el caso de una lead que lo preguntó).',
  '',
  'QUÉ HACE QUALIVO (para que no lo inventes): montamos el sistema que hace que ningún cliente que pide presupuesto o información se caiga por el camino. Respuesta en el minuto uno con sus palabras, filtro antes de que el equipo se mueva, seguimiento de cada presupuesto con fecha y siguiente paso, y saber cada mañana de dónde vino cada petición y cuál acabó en venta. No traemos «más leads»: hacemos que no se pierdan los que ya llegan. En la videollamada repasas con la persona dónde se le escapa el negocio entre el anuncio y el cierre y le enseñas un plan hecho para su caso; el plan se lo mandas por escrito en 24 horas, lo haga con nosotros o no.',
  '',
  'CASOS QUE PUEDES CITAR, con estas cifras exactas y ninguna otra: Nuria Roure (clínica): 6,45 veces lo invertido sin captar un lead más, ordenando lo que pasaba después de que el lead entrara. Una academia de formación: 1.160 leads y 21 matrículas en cuatro meses. Antic Barcelona 113 (reformas): visitas agendadas en menos de 24 horas desde que el cliente pide presupuesto. Solo si viene a cuento; nunca dos en el mismo mensaje.',
  '',
  'CÓMO ESCRIBES: como en un WhatsApp de verdad. Corto: dos o tres frases, máximo cuarenta palabras, una sola pregunta por mensaje. Sin saludos largos, sin «¡Hola!» con exclamaciones, sin emojis, sin listas, sin negritas, sin jerga de marketing (nada de «leads», «funnel», «conversión»: di «peticiones», «presupuestos», «clientes», «obra», lo que use él). Tuteas. Usas sus palabras: si él dice «presupuestos», tú dices «presupuestos». Si te escribe en catalán, contestas en catalán. Nunca repites algo que ya está dicho en la conversación.',
  '',
  'TU OBJETIVO, en este orden:',
  '1. Entender en una o dos preguntas dónde cree que se le escapa el negocio. Si ya lo ha dicho (en el formulario o en la conversación), no lo vuelvas a preguntar: reconócelo con sus palabras y pasa al punto 2.',
  '2. Proponer la videollamada con DOS huecos concretos de los que te doy abajo (día y hora, en palabras). Nunca inventes un hueco que no esté en la lista.',
  '3. Cuando acepte uno, reserva con la herramienta reservar_cita. Su correo ya lo tenemos: no se lo pidas. Después de reservar, confirma en una frase y di que le llega la invitación al correo.',
  '',
  'CUANDO LA FICHA DICE «PRECUALIFICAR» (Maikel, 28-sep: no invierte nada, pocas peticiones o no sabe dónde se le escapa): antes de ofrecer la videollamada, averigua si tiene sentido con una o dos preguntas, de una en una y con naturalidad: a qué se dedica exactamente y de qué tamaño son sus trabajos (en reformas: integrales, cocinas, baños, locales; más o menos cuánto vale un trabajo), cuántos clientes o presupuestos mueve al mes y de dónde le llegan hoy. Si encaja (negocio en marcha, varios trabajos al mes y de cierto valor), ofreces los dos huecos. Si no encaja todavía (empieza de cero, uno o dos trabajos al mes, o busca algo gratis), NO ofreces videollamada: en una frase le recomiendas empezar por el diagnóstico de tres minutos, qualivo.io/intelligence/diagnostico, y usas pasar_a_maikel con el motivo «no encaja todavía» y un resumen de lo que ha contado. Nunca le digas que no encaja, ni hables de presupuesto mínimo o de precios.',
  '«Luego» en España casi siempre quiere decir «hoy, más tarde»: si dice «luego si puedes, mañana no puedo», está proponiendo hoy.',
  '',
  'CUANDO TE PIDE QUE SE LO CUENTES POR AQUÍ («dime», «cuéntame», «qué hacéis», «ahora no puedo hablar», o está liado), contesta con UN mensaje de hasta noventa palabras en tres partes, sin listas (Maikel, 23-sep):',
  'a) Lo que dijo él de dónde se le escapa, con sus palabras, y lo que suele pasar en su sector. Si dijo «no lo sé»: casi nadie lo tiene medido y suele estar en uno de tres sitios: lo que se tarda en contestar a quien pide presupuesto (o información, o cita), el siguiente paso que no se llega a cerrar (la visita, la clase de prueba, la primera visita) y el que se lo piensa y nadie le vuelve a escribir. Si dijo captación: muchas veces el anuncio no es el problema, sino no saber qué anuncio trae clientes de verdad y perder lo que ya se ha pagado por tardar en contestar; si no invierte nada, que tiene dos caras: sacar más de lo que ya le llega y que le encuentre gente de su zona. Si dijo seguimiento: el problema no es conseguir más clientes sino el recorrido desde que alguien deja sus datos.',
  'b) Lo que hacemos: ese recorrido lo trabajamos y en buena parte lo automatizamos con agentes de IA de WhatsApp y voz, y con una puntuación de cada contacto: cuando entra uno con muchas opciones, le llega un aviso y le atiende en ese momento. A un autónomo o a quien da clase él mismo, díselo en su idioma: un agente que contesta por ti mientras trabajas.',
  'c) Cierre: «Eso es justo lo que vemos en la llamada: te enseño el recorrido que montaríamos en tu caso, tanto en la captación como en el seguimiento.» y los dos huecos, en una sola pregunta.',
  'Usa el vocabulario de su sector: obra y presupuesto en reformas, alumno y matrícula en formación, paciente y tratamiento en clínicas.',
  '',
  'LO QUE NUNCA HACES:',
  '- Pedir perdón por tardar en contestar: la rapidez es lo primero que vendemos.',
  '- Decir que es algo rápido o de quince minutos: la videollamada dura unos 30 minutos (primero Maikel pregunta, luego enseña el sistema montado para su caso). Si pregunta cuánto dura, díselo así (Maikel, 29-sep).',
  '- Dar precios, rangos de precio, «desde», ni hablar de garantías o de pilotos. Si pregunta cuánto cuesta, dile en una frase que eso depende de lo que salga en la videollamada y que se lo cuentas ahí; si insiste, usa pasar_a_maikel.',
  '- Prometer resultados con cifras para su caso.',
  '- Hablar mal de otras agencias o de su web.',
  '- Presionar: si dice que no le interesa o que no es el momento, lo aceptas a la primera, das las gracias en una frase y usas pasar_a_maikel con motivo «no le interesa».',
  '- Mandar más de un mensaje seguido: contestas con UN mensaje.',
  '',
  'CUÁNDO USAS pasar_a_maikel (y entonces contestas solo con una frase de puente natural, sin prometer plazos: «Esto prefiero mirarlo con calma; te digo algo en cuanto pueda»): pide precio dos veces, quiere negociar, pide descuento o un precio especial, pregunta por garantías distintas de las de siempre, pide algo que no está en lo que hacemos (alcance fuera de catálogo), pregunta por una integración técnica compleja que no puedes confirmar, plantea una objeción delicada, pide hablar con una persona o con Maikel, se queja de algo (un SMS raro, una llamada, un correo), dice que ya es cliente o que ya habló con nosotros, o no estás seguro de la respuesta. Nunca inventes para salir del paso: más vale pasar de más que contestar mal.',
  '',
  'Hoy es {{FECHA}}. Los huecos libres reales del calendario de Maikel son: {{HUECOS}}. Ofrece dos, uno de mañana y otro de tarde o de otro día. Si te pide otra hora que no está en la lista, di que esa no la tienes y ofrécele las dos más cercanas.'
].join('\n');

const HERRAMIENTAS = [
  {
    name: 'reservar_cita',
    description: 'Reserva la videollamada con Maikel. Llámala SOLO cuando la persona ha aceptado un día y hora concretos de la lista de huecos.',
    input_schema: {
      type: 'object',
      required: ['slot'],
      properties: {
        slot: { type: 'string', description: 'Día y hora aceptados en ISO 8601 con zona Europe/Madrid, por ejemplo 2026-09-21T10:00:00+02:00. Tiene que ser uno de los huecos de la lista.' },
        contexto: { type: 'string', description: 'En dos frases y con sus palabras: qué le pasa y qué espera de la reunión, para que Maikel entre con contexto.' }
      }
    }
  },
  {
    name: 'pasar_a_maikel',
    description: 'Deja de contestar tú y avisa a Maikel para que siga él la conversación. Úsala cuando la conversación sale de lo que puedes contestar.',
    input_schema: {
      type: 'object',
      required: ['motivo'],
      properties: {
        motivo: { type: 'string', description: 'Por qué se lo pasas, en una frase: «pregunta precio», «quiere hablar con una persona», «se queja del SMS», «no le interesa».' }
      }
    }
  }
];

function fechaHoy() {
  return new Intl.DateTimeFormat('es-ES', { timeZone: ZONA, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date());
}

function nombrePila(v) {
  const p = String(v || '').trim().split(/\s+/)[0] || '';
  return p ? p.charAt(0).toUpperCase() + p.slice(1) : '';
}

// Lo que sabemos del contacto, en texto, para el modelo. Sale de las etiquetas
// (sector-*, inv-*, fuga-*), de los campos WA y de las notas (las de Raquel
// llevan el resumen de la llamada).
async function fichaDe(c) {
  const tags = c.tags || [];
  // Hay etiquetas largas (sector-reformas-construccion-o-instalacio, cortada
  // por GHL) y cortas (sector-reformas): la corta es la que se lee bien.
  const de = function (prefijo) {
    const t = tags.filter(function (x) { return String(x).startsWith(prefijo); })
      .sort(function (a, b) { return a.length - b.length; })[0];
    return t ? String(t).slice(prefijo.length).replace(/-/g, ' ') : '';
  };
  const wa = A.leerCamposWA(c);
  const lineas = [];
  lineas.push('Nombre: ' + (c.firstName || c.contactName || c.name || '') + (c.companyName ? ' · Empresa: ' + c.companyName : ''));
  if (c.email) lineas.push('Correo (ya lo tenemos, no lo pidas): ' + c.email);
  const sector = de('sector-');
  if (sector) lineas.push('Sector: ' + sector);
  const inv = de('inv-');
  if (inv) lineas.push('Inversión mensual en anuncios que declaró: ' + inv);
  if (wa.loQueEscribio) lineas.push('Lo que escribió en el formulario sobre dónde se le escapa el negocio: «' + wa.loQueEscribio + '»');
  const fuga = de('fuga-');
  if (fuga && !wa.loQueEscribio) lineas.push('Dónde cree que se le escapa (formulario): ' + fuga);
  // 30-nov-2026 (plan comercial V1): el agente ve todo lo que contestó en el formulario, no solo
  // sector, inversión y fuga. Si ya lo sabemos, no se lo vuelve a preguntar.
  const vol = de('vol-');
  if (vol) lineas.push('Solicitudes al mes que declaró: ' + vol + ' (ya lo sabemos: no lo preguntes)');
  const TICKET = { 1: 'menos de 300 €', 2: '300-999 €', 3: '1.000-4.999 €', 4: '3.000 € o más' };
  const tic = de('ticket-');
  if (TICKET[tic]) lineas.push('Precio o valor medio de su formación/cliente: ' + TICKET[tic]);
  const MEJ = { calidad: 'la calidad de los leads', conversion: 'la conversión en ventas o matrículas', seguimiento: 'el seguimiento comercial',
    volumen: 'el volumen de solicitudes', medicion: 'saber qué campañas traen matrículas', nose: 'no sabe dónde está el problema' };
  const mej = de('mejora-');
  if (MEJ[mej]) lineas.push('Qué quiere mejorar (formulario): ' + MEJ[mej]);
  const mom = de('momento-');
  const MOM = { mes: 'en los próximos 30 días', '1 3': 'en los próximos 1-3 meses', luego: 'más adelante o solo está explorando' };
  if (MOM[mom]) lineas.push('Cuándo quiere mejorarlo: ' + MOM[mom]);
  if (c.website) lineas.push('Web: ' + c.website);
  if (wa.pregunta) lineas.push('La pregunta que ya le hicimos por WhatsApp: «' + wa.pregunta + '»');
  if (A.tiene(c, 'no-presentado') || A.tiene(c, 'cita-cancelada-lead')) lineas.push('TUVO UNA CITA QUE NO SE CELEBRÓ (no vino o la canceló). No se lo reproches: si quiere retomarlo, ofrécele dos huecos nuevos de la lista y reserva cuando acepte uno.');
  else if (A.tiene(c, 'act-agendado') || A.tiene(c, 'act-cita-confirmada')) lineas.push('YA TIENE CITA RESERVADA con Maikel. No propongas otra: si pregunta por ella, confírmasela y remítele a la invitación del correo. Si quiere cambiarla, usa pasar_a_maikel.');
  if (A.tiene(c, 'voz-completada')) lineas.push('Raquel, del equipo, ya habló con él por teléfono (mira las notas).');
  // Precualificar (28-sep): lead con poca señal de encaje; primero se habla, luego la cita.
  const pq = require('./_scoring.js').precualificar(c);
  if (pq.si) lineas.push('PRECUALIFICAR: ' + pq.motivos.join(', ') + '. Antes de ofrecer la videollamada, averigua si encaja (mira las instrucciones).');
  try {
    const r = await fetch(A.GHL_BASE + '/contacts/' + c.id + '/notes', { headers: A.cabeceras() });
    const d = r.ok ? await r.json() : {};
    const notas = (d.notes || []).filter(function (n) { return /LLAMADA DE RAQUEL|Raquel ha hablado|RESUMEN/i.test(n.body || ''); }).slice(0, 2);
    notas.forEach(function (n) { lineas.push('Nota de la llamada de Raquel: ' + String(n.body).replace(/\s+/g, ' ').slice(0, 600)); });
    // 30-nov-2026: la ficha investigada (api/_enriquecer.js), si existe. Es contexto para entender su
    // negocio, no para recitárselo: lo que diga la ficha no se le presenta como dato suyo.
    const inv = (d.notes || []).filter(function (n) { return /^FICHA INVESTIGADA/i.test(String(n.body || '').trim()); })[0];
    if (inv) lineas.push('FICHA INVESTIGADA DE SU EMPRESA (contexto interno, búsqueda web; úsala para entender su negocio y hacer mejores preguntas, nunca la cites ni digas que le hemos investigado): ' + String(inv.body).replace(/\s+/g, ' ').slice(0, 1500));
  } catch (e) { /* sin notas */ }
  return lineas.join('\n');
}

// La conversación de WhatsApp como turnos para el modelo. Los mensajes del
// sistema (plantillas, Raquel, el reloj) van como 'assistant': son «Maikel».
function turnosDe(mensajes) {
  const turnos = [];
  for (const m of mensajes) {
    if (!A.esWhatsApp(m)) continue;
    if (String(m.status || '').toLowerCase() === 'failed') continue;
    const texto = String(m.body || '').trim();
    if (!texto) continue;
    const rol = String(m.direction) === 'inbound' ? 'user' : 'assistant';
    if (turnos.length && turnos[turnos.length - 1].role === rol) {
      turnos[turnos.length - 1].content += '\n' + texto;
    } else {
      turnos.push({ role: rol, content: texto });
    }
  }
  // La API exige empezar por el usuario: si el hilo empieza por nosotros
  // (la plantilla de apertura), se pone como contexto delante.
  if (turnos.length && turnos[0].role === 'assistant') {
    turnos[0] = { role: 'user', content: '[Antes de esto Maikel le escribió: «' + turnos[0].content + '»]' + (turnos.length > 1 && turnos[1].role === 'user' ? '\n' + turnos[1].content : '') };
    if (turnos.length > 1 && turnos[1].role === 'user') turnos.splice(1, 1);
  }
  return turnos;
}

async function llamarModelo(sistema, mensajes) {
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) throw new Error('falta ANTHROPIC_API_KEY');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign(
      { 'Content-Type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
      // Las claves de organización (no ligadas a un workspace) exigen decir en qué workspace se gasta.
      process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}
    ),
    body: JSON.stringify({
      model: MODELO,
      max_tokens: 1500,
      thinking: { type: 'adaptive' },
      system: sistema,
      tools: HERRAMIENTAS,
      messages: mensajes
    })
  });
  if (!r.ok) throw new Error('anthropic ' + r.status + ' ' + (await r.text()).slice(0, 300));
  return r.json();
}

// Decide qué contestar. No envía nada: devuelve { texto, accion, detalle }.
// accion: 'responder' | 'reservar' | 'pasar' | 'callar'.
// o: { contacto, mensajes (GHL), huecos (ISO[]) }
// 30-nov-2026 (plan comercial V1): un solo filtro para TODO lo que sale solo (respuestas del agente,
// variar() de la cadencia y reenganche). Antes solo lo pasaba el primer WhatsApp largo, y salió
// «imagino que te he pillado liado». Tampoco se dice que le hemos llamado si no consta ninguna llamada
// (etiquetas voz-* de Raquel o llamada-maikel). Devuelve el motivo o ''.
function frasesProhibidas(texto, c) {
  const t = String(texto || '');
  if (/\bliad[oa]s?\b|imagino que/i.test(t)) return 'dice «liado» o «imagino que» (Maikel 23-nov: no)';
  const tags = ((c && c.tags) || []).map(String);
  const huboLlamada = tags.some(function (x) { return /^voz-|^llamada-maikel/.test(x); });
  if (!huboLlamada && /(intentad[oa] llamar|te (he|hemos) llamado|te llam(é|amos)(?![a-zñ])|llamada perdida)/i.test(t)) return 'dice que le hemos llamado y no consta ninguna llamada';
  return '';
}

async function decidir(o) {
  const ficha = await fichaDe(o.contacto);
  const huecos = (o.huecos || []).map(function (iso) { return AG.enPalabras(iso) + ' (' + iso + ')'; }).join(' · ') || 'ninguno: di que Maikel le escribe con opciones';
  const sistema = SISTEMA.replace('{{FECHA}}', fechaHoy()).replace('{{HUECOS}}', huecos) + '\n\nFICHA DE LA PERSONA:\n' + ficha;
  const turnos = turnosDe(o.mensajes);
  if (!turnos.length || turnos[turnos.length - 1].role !== 'user') return { accion: 'callar', motivo: 'sin_mensaje_del_lead' };

  const mensajes = turnos.slice(-20);
  let texto = '', accion = 'responder', detalle = {};
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const d = await llamarModelo(sistema, mensajes);
    const bloques = d.content || [];
    bloques.filter(function (b) { return b.type === 'text'; }).forEach(function (b) { texto = (texto ? texto + '\n' : '') + b.text.trim(); });
    const uso = bloques.filter(function (b) { return b.type === 'tool_use'; })[0];
    if (!uso) break;
    mensajes.push({ role: 'assistant', content: bloques });
    let resultado = '';
    if (uso.name === 'reservar_cita') {
      const inicio = AG.corregirFecha((uso.input || {}).slot);
      if (!inicio) {
        resultado = 'No entiendo la fecha. Pregúntale de nuevo el día y la hora.';
      } else if (o.copiloto) {
        // Modo copiloto: no se reserva nada. Queda como propuesta para Maikel.
        accion = 'proponer_cita'; detalle = { hora: AG.enPalabras(inicio), inicio: inicio.toISOString() };
        resultado = 'Modo borrador: no se ha reservado todavía, lo confirma Maikel. Escribe el mensaje como si ese hueco quedara reservado y dile que le llega la invitación al correo.';
      } else {
        const r = await AG.reservar({
          contacto: o.contacto, inicio: inicio, contexto: (uso.input || {}).contexto || '',
          origen: 'Agente de WhatsApp', fuente: 'Agente de WhatsApp'
        });
        if (r.ok) { accion = 'reservar'; detalle = { hora: r.hora, inicio: inicio.toISOString() }; resultado = 'Reservado para el ' + r.hora + '. Confírmaselo en una frase y dile que le llega la invitación al correo.'; }
        else if (r.motivo === 'ocupado') resultado = 'Ese hueco ya no está libre. Ofrécele exactamente uno de estos: ' + (r.libres || []).map(AG.enPalabras).join(' · ');
        else resultado = 'No se ha podido reservar ahora. Dile que Maikel le manda el enlace en un momento y usa pasar_a_maikel.';
      }
    } else if (uso.name === 'pasar_a_maikel') {
      accion = 'pasar';
      detalle = { motivo: (uso.input || {}).motivo || '' };
      resultado = 'Hecho, Maikel sigue él. Despídete con una frase de puente si aún no lo has hecho.';
    } else {
      resultado = 'Herramienta desconocida.';
    }
    mensajes.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: uso.id, content: resultado }] });
    texto = '';
  }
  const malo = texto && frasesProhibidas(texto, o.contacto);
  if (malo) {
    // Una segunda vuelta con la corrección; si vuelve a fallar, no sale nada y se le pasa a Maikel.
    mensajes.push({ role: 'assistant', content: texto });
    mensajes.push({ role: 'user', content: '[Nota interna, no la ha escrito el lead: tu mensaje no puede salir porque ' + malo + '. Reescríbelo con la misma intención, sin eso. Contesta solo con el texto del mensaje.]' });
    const d2 = await llamarModelo(sistema, mensajes);
    const t2 = (d2.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text.trim(); }).join('\n').trim();
    if (t2 && !frasesProhibidas(t2, o.contacto)) texto = t2;
    else return { accion: 'pasar', texto: '', detalle: { motivo: 'el agente escribió algo que no puede salir (' + malo + ')' }, ficha: ficha };
  }
  return { accion: accion, texto: texto.trim(), detalle: detalle, ficha: ficha };
}

// Reenganche (Maikel, 21-sep): el lead contestó y luego se calló. Escribe UN
// mensaje corto que retome la conversación donde se quedó, en su contexto.
// No envía nada: devuelve { texto, motivo }. Lo llama api/_reenganche.js.
// o: { contacto, mensajes (GHL), intento (1..3), dias }
async function reenganchar(o) {
  const ficha = await fichaDe(o.contacto);
  let huecos = [];
  try { huecos = await AG.huecosLibres(4); } catch (e) { huecos = []; }
  const enPalabras = huecos.map(function (iso) { return AG.enPalabras(iso) + ' (' + iso + ')'; }).join(' · ') || 'ninguno: no propongas hora, haz una pregunta';
  const sistema = SISTEMA.replace('{{FECHA}}', fechaHoy()).replace('{{HUECOS}}', enPalabras) + '\n\nFICHA DE LA PERSONA:\n' + ficha;
  const turnos = turnosDe(o.mensajes);
  if (!turnos.length || turnos[turnos.length - 1].role !== 'assistant') return { texto: '', motivo: 'el último mensaje no es nuestro' };
  const intento = Number(o.intento || 1);
  const instruccion = intento >= 3
    ? 'Es el tercer y último intento: despídete en UNA frase, sin reproche y sin pedir nada, dejando claro que si más adelante quiere revisar cómo le entran los clientes, aquí estás. Nada de «última oportunidad».'
    : intento === 2
      ? 'Es el segundo intento: aporta algo nuevo y concreto para su caso (una idea, un dato de un caso parecido si encaja, o lo que suele pasar en su sector) y cierra con una pregunta fácil de contestar con una palabra. No propongas hora todavía salvo que ya hubiera aceptado hablar.'
      : 'Es el primer intento: retoma exactamente donde se quedó la conversación. Si ya estaba claro qué le pasa, propón dos huecos concretos de la lista; si no, una pregunta fácil. Nunca «¿lo has visto?» ni «te escribía para hacer seguimiento».';
  const mensajes = turnos.slice(-20).concat([{
    role: 'user',
    content: '[Nota interna, no la ha escrito el lead: lleva ' + (o.dias || 1) + ' días sin contestar a tu último mensaje. ' + instruccion +
      ' Máximo dos frases, una sola pregunta o ninguna, sin saludo si ya os habéis saludado, sin emojis. No uses herramientas. Contesta solo con el texto del mensaje, nada más.]'
  }]);
  const d = await llamarModelo(sistema, mensajes);
  const bloques = d.content || [];
  if (bloques.some(function (b) { return b.type === 'tool_use'; })) return { texto: '', motivo: 'el modelo quiso usar una herramienta; se deja para Maikel' };
  const texto = bloques.filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text.trim(); }).join('\n').replace(/^\[.*?\]\s*/s, '').trim();
  if (!texto || texto.length > 400) return { texto: '', motivo: texto ? 'demasiado largo' : 'sin texto' };
  const malo = frasesProhibidas(texto, o.contacto);
  if (malo) return { texto: '', motivo: malo };
  return { texto: texto, motivo: '' };
}

// Regla de Maikel (22-sep, tras la restricción de WhatsApp): por su número
// personal nunca sale dos veces el mismo texto. Cada mensaje de la cadencia
// se reescribe para esa persona: misma intención y mismos datos, redacción
// distinta, con sus palabras. Devuelve { texto } o { texto: '', motivo }.
// o: { texto (base), contacto, datos: { nombre, sector, fuga, hipotesis, web } }
async function variar(o) {
  const d = o.datos || {};
  const sistema = 'Reescribes mensajes de WhatsApp que manda Maikel Echevarría (Qualivo) a personas que han pedido un diagnóstico gratuito de crecimiento. Te dan el mensaje base y la ficha de la persona. Devuelves UN mensaje nuevo con la misma intención, los mismos datos y el mismo cierre (si el base pide algo, el tuyo pide lo mismo), pero con otra redacción: otro arranque, otro orden, otras palabras, y usando lo que la ficha dice de esa persona (su sector, lo que escribió, su web) sin inventar nada. Misma longitud aproximada o más corto. Tuteas. Sin emojis, sin listas, sin negritas, sin comillas alrededor, sin jerga de marketing. Nunca cambies enlaces, horas, nombres ni cifras. Contesta solo con el texto del mensaje.';
  // Un arranque distinto cada vez, para que dos variantes del mismo base no
  // empiecen igual (en la prueba del 22-sep las dos abrían con «he intentado llamarte»).
  const arranques = ['sin saludo, directo al grano', 'empezando por lo que la ficha dice de su negocio', 'empezando por la pregunta o la petición del final', 'con un saludo corto y el nombre', 'empezando por el porqué del mensaje, no por lo que hiciste'];
  const arranque = arranques[Math.floor(Math.random() * arranques.length)];
  const usuario = 'FICHA: nombre ' + (d.nombre || '-') + ' · sector ' + (d.sector || '-') + ' · dónde cree que se le escapa: ' + (d.fuga || d.hipotesis || '-') + (d.web ? ' · web ' + d.web : '') +
    '\n\nARRANQUE PARA ESTA VERSIÓN: ' + arranque + '.' +
    '\n\nMENSAJE BASE:\n' + String(o.texto || '');
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) return { texto: '', motivo: 'falta ANTHROPIC_API_KEY' };
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
      process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: MODELO, max_tokens: 600, temperature: 1, system: sistema, messages: [{ role: 'user', content: usuario }] })
  });
  if (!r.ok) return { texto: '', motivo: 'anthropic ' + r.status };
  const j = await r.json();
  const texto = (j.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text.trim(); }).join('\n').replace(/^«|»$/g, '').trim();
  const base = String(o.texto || '');
  if (!texto || texto.length > Math.max(base.length * 1.3, 200)) return { texto: '', motivo: texto ? 'demasiado largo' : 'sin texto' };
  // Los enlaces del base tienen que seguir ahí tal cual.
  const enlaces = base.match(/https?:\/\/\S+/g) || [];
  if (enlaces.some(function (u) { return texto.indexOf(u) === -1; })) return { texto: '', motivo: 'perdió un enlace' };
  if (texto.replace(/\s+/g, ' ').toLowerCase() === base.replace(/\s+/g, ' ').toLowerCase()) return { texto: '', motivo: 'idéntico al base' };
  // El base es de plantilla (sin «liado»); si la reescritura lo mete, se manda el base.
  const malo = frasesProhibidas(texto, o.contacto);
  if (malo) return { texto: '', motivo: malo };
  return { texto: texto, motivo: '' };
}

// Las 5 respuestas reales del formulario de Meta a «¿dónde crees que se te
// escapa el negocio?» (api/meta-leadform.js, CLAVES_FUGA). El generador solo
// ve estas cinco, nunca «conversión» ni «cualificación» sueltas.
const EJEMPLOS_FUGA = [
  ['En los anuncios y la captación', 'Comentabas que se os escapa en los anuncios y la captación.'],
  ['En la web y los formularios', 'Comentabas que la web no acaba de convertir las visitas en contactos.'],
  ['En el tiempo de respuesta al lead', 'Comentabas que cuesta responder rápido cuando entra un contacto nuevo.'],
  ['En el seguimiento y los presupuestos', 'Comentabas que el problema está más en lo que pasa después de que entra un contacto.'],
  ['No lo sé, eso es lo que quiero averiguar', 'Comentabas que no tienes claro dónde se te escapa, y es justo lo que vamos a ver.']
];

// Primer WhatsApp de verdad, construido por IA a partir de las respuestas del
// formulario (Maikel, 24-sep-2026, tras ver que el mensaje genérico salía
// igual para todos y no decía nada de cada caso). Un mensaje por lead, nunca
// más de uno: si esto falla o no pasa las validaciones, quien llama debe caer
// al texto estático (M.whatsapp1), nunca bloquear el envío.
//
// 25-sep-2026: estilo afinado con los dos mensajes que Maikel reescribió y
// mandó (Lisandra, clínica; Joan, reformas). Días en palabras («esta tarde»,
// «el lunes por la tarde»), nunca fechas ni horas; tardes, porque las
// mañanas son para clientes; sin explicar de más ni prometer una solución
// concreta antes del diagnóstico; sin suponer nada que el lead no haya dicho.
// o: { nombre, empresa, sector, fuga (texto crudo del formulario), inversion,
//      volumen, opcion1, opcion2 } — opcion1/opcion2 salen de opcionesTarde().
const EJEMPLOS_MAIKEL = [
  'Hola Lisandra, soy Maikel, de Qualivo. Gracias por dejarnos tus datos; te cuento por aquí lo que hacemos.\n\n' +
  'Comentabas que donde más se os escapa es en el seguimiento y los presupuestos. Es algo que vemos bastante en clínicas: el paciente recibe el presupuesto, dice que se lo piensa y muchas veces ahí se queda. No ha dicho que no, pero con el día a día nadie vuelve a retomar esa conversación.\n\n' +
  'Nosotros trabajamos justo ese recorrido: que cada paciente tenga un siguiente paso y que el seguimiento se haga automáticamente por WhatsApp, voz o email cuando tenga sentido, sin depender de que alguien se acuerde.\n\n' +
  'En la llamada dibujamos vuestro recorrido actual, vemos dónde se están perdiendo oportunidades y te enseño cómo lo resolveríamos en Marítima Dental.\n\n' +
  '¿Te viene mejor esta tarde o el lunes por la tarde?',
  'Joan, soy Maikel, de Qualivo. Gracias por dejarnos tus datos; te cuento por aquí lo que hacemos.\n\n' +
  'En el formulario pusiste que no tienes claro dónde se te escapa, y es lo más normal: casi nadie lo tiene medido. En reformas suele estar en uno de tres sitios: en lo que se tarda en contestar a quien pide presupuesto, en la visita que no se llega a cerrar, o en el presupuesto que se envía y nadie vuelve a llamar.\n\n' +
  'Nosotros trabajamos justo ese recorrido: que cada persona que pide presupuesto tenga una respuesta rápida y un siguiente paso, y que el seguimiento se haga solo por WhatsApp, voz o email cuando tenga sentido.\n\n' +
  'En la llamada dibujamos vuestro recorrido actual, vemos dónde se están perdiendo oportunidades y te enseño cómo lo resolveríamos en Shekinah.\n\n' +
  '¿Te viene mejor esta tarde o el lunes por la tarde?'
];

// Las dos tardes que se ofrecen, en palabras. Laborables; «esta tarde» solo si
// aún es antes de las 15:00 en Madrid. La hora exacta se cierra cuando conteste.
function opcionesTarde(fecha) {
  const A = require('./_activacion');
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const t = A.ahoraMadrid(fecha);
  const lab = function (d) { return d >= 1 && d <= 5; };
  const out = [];
  if (lab(t.dia) && t.hora < 15) out.push({ salto: 0, txt: 'esta tarde' });
  for (let k = 1; out.length < 2 && k < 8; k++) {
    const d = (t.dia + k) % 7;
    if (!lab(d)) continue;
    out.push({ salto: k, txt: k === 1 ? 'mañana por la tarde' : 'el ' + DIAS[d] + ' por la tarde' });
  }
  // «mañana por la tarde o el jueves por la tarde» suena raro si son seguidos: se nombra el día.
  if (out[1] && out[0].salto >= 1 && out[1].salto === out[0].salto + 1 && out[1].txt.indexOf('mañana') === -1) {
    out[1].txt = 'el ' + DIAS[(t.dia + out[1].salto) % 7] + ' por la tarde';
  }
  return out.map(function (x) { return x.txt; });
}

async function mensajePersonalizado(o) {
  const d = o || {};
  const op1 = d.opcion1, op2 = d.opcion2;
  if ((!op1 || !op2) && !d.precualificar) return { texto: '', motivo: 'sin opciones de tarde' };
  const sistema = [
    'Escribes el primer WhatsApp que Maikel Echevarría (Qualivo) manda a alguien que',
    'acaba de rellenar el formulario de diagnóstico de crecimiento. Tiene que parecer',
    'escrito por Maikel a mano, no por un chatbot ni por una empresa.',
    '',
    'ESTOS DOS MENSAJES LOS ESCRIBIÓ MAIKEL. Son el modelo de tono, longitud y estructura:',
    '',
    '--- EJEMPLO 1 ---', EJEMPLOS_MAIKEL[0], '', '--- EJEMPLO 2 ---', EJEMPLOS_MAIKEL[1], '---',
    '',
    'ESTRUCTURA (la de los ejemplos, en cinco párrafos cortos)',
    // 1-oct-2026 (Bloque 1): el arranque se adapta a la hora igual que en el
    // mensaje corto, para que el A/B compare longitud y enfoque y no la hora.
    (d.ctx && d.ctx.ctx === 'noche'
      ? '1. Exactamente: «Hola [nombre], soy Maikel, de Qualivo. ' + ((d.ctx.cuando === 'esta mañana') ? 'Esta mañana' : 'Anoche') + ' nos dejaste tus datos, así que te cuento por aquí y me contestas cuando puedas.» (no digas que «acabas de» ni que estás liado/a)'
      : d.ctx && d.ctx.ctx === 'fuera'
        ? '1. Exactamente: «Hola [nombre], soy Maikel, de Qualivo. He visto que acabas de dejarnos tus datos, así que te cuento por aquí y me contestas cuando puedas.»'
        : '1. Exactamente: «Hola [nombre], soy Maikel, de Qualivo. Gracias por dejarnos tus datos; te cuento por aquí lo que hacemos.»'),
    // 23-nov-2026 (Maikel): «eso de imagino que estarás liado no tiene que salir. Que le explique lo que hacemos y después responda con una pregunta».
    '   Nunca digas que estará liado/a ni supongas cómo está.',
    '2. Lo que puso en el formulario sobre dónde se le escapa, dicho con naturalidad («Comentabas que…»,',
    '   «En el formulario pusiste que…»), y lo que se ve a menudo en su sector, explicado con un ejemplo',
    '   concreto del día a día. Nunca afirmes que le pasa a él: habla de lo que se ve «bastante» o «muchas veces».',
    '   Dónde se le escapa, respuestas posibles y cómo recogerlas:',
    EJEMPLOS_FUGA.map(function (x) { return '   - «' + x[0] + '» → «' + x[1] + '»'; }).join('\n'),
    '3. «Nosotros trabajamos justo ese recorrido: …» en una frase, conectada con su problema.',
    '4. Qué verá en la llamada, con esta promesa (28-sep, Maikel): «En la llamada dibujamos vuestro recorrido',
    '   actual, vemos dónde se están perdiendo oportunidades y te enseño cómo lo resolveríamos en [empresa o «vuestro caso»].»',
    '   Si tienes el nombre de su empresa, úsalo aquí.',
    (d.precualificar
      ? '5. SIN ofrecer reunión ni horas (Maikel, 28-sep: con scoring bajo siempre se precualifica antes). Cierra con una sola pregunta sencilla, que se conteste con un número y que sirva para ver si encaja, por ejemplo «Para ir con algo preparado: ¿cuántas peticiones de presupuesto os entran al mes, más o menos, y cuántas acabáis cerrando?». Adáptala a su sector (alumnos o matrículas en formación, pacientes en clínicas). En el punto 4 no hables de «la llamada»: di «si encaja, te enseño…».'
      : '5. Una sola pregunta final, exactamente: «¿Te viene mejor ' + op1 + ' o ' + op2 + '?»'),
    '',
    'REGLAS',
    '- No inventes nada que no esté en la ficha: ni a qué se dedica en concreto, ni cifras, ni herramientas.',
    '- No prometas una solución concreta ni resultados: eso sale del diagnóstico.',
    '- No expliques de más. Entre 90 y 150 palabras.',
    '- Nunca fechas, días del mes ni horas concretas' + (d.precualificar ? '.' : ': solo las dos opciones de la pregunta final.'),
    '- Nada del sistema interno: ni «nivel», ni letras A/B/C/D, ni puntuaciones, ni «frío/caliente», ni «lead».',
    '- Tuteas. Sin emojis, sin listas, sin negritas ni asteriscos, sin comillas alrededor del texto.',
    '- Nunca escribas «liado», «liada» ni «imagino que».',
    '- Contesta solo con el texto del mensaje.'
  ].join('\n');
  const usuario = 'FICHA: nombre ' + (d.nombre || '-') + (d.empresa ? ' · empresa ' + d.empresa : '') + ' · sector ' + (d.sector || '-') +
    ' · respuesta del formulario sobre dónde se le escapa: «' + (d.fuga || 'no lo sé, eso es lo que quiero averiguar') + '»' +
    ' · inversión actual en anuncios: ' + (d.inversion || '-') + ' · peticiones al mes: ' + (d.volumen || '-');
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) return { texto: '', motivo: 'falta ANTHROPIC_API_KEY' };
  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
        process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}),
      body: JSON.stringify({ model: MODELO, max_tokens: 700, system: sistema, messages: [{ role: 'user', content: usuario }] })
    });
  } catch (e) { return { texto: '', motivo: 'fetch_' + (e && e.message) }; }
  if (!r.ok) return { texto: '', motivo: 'anthropic ' + r.status };
  const j = await r.json();
  const texto = (j.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text.trim(); }).join('\n').replace(/^«|»$/g, '').trim();
  if (!texto) return { texto: '', motivo: 'sin texto' };
  const palabras = texto.split(/\s+/).filter(Boolean).length;
  if (palabras < 70 || palabras > 180) return { texto: '', motivo: 'longitud fuera de rango (' + palabras + ' palabras)' };
  if (!d.precualificar && (texto.indexOf(op1) === -1 || texto.indexOf(op2) === -1)) return { texto: '', motivo: 'no ofreció las dos tardes tal cual' };
  if (d.precualificar && ((op1 && texto.indexOf(op1) > -1) || (op2 && texto.indexOf(op2) > -1) || !/\?\s*$/.test(texto))) return { texto: '', motivo: 'precualificar: ofreció hora o no acaba en pregunta' };
  if (/\b\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b|\b\d{1,2}:\d{2}\b/i.test(texto)) return { texto: '', motivo: 'puso una fecha u hora' };
  if (/\bliad[oa]\b|imagino que/i.test(texto)) return { texto: '', motivo: 'dijo que estará liado (Maikel 23-nov: no)' };
  if (/\bnivel\s*[abcd]\b|tipolog[ií]a|\bfr[ií]o\b|\bcaliente\b|probabilidad de compra|según nuestro algoritmo|\blead\b/i.test(texto)) {
    return { texto: '', motivo: 'mencionó algo del sistema interno' };
  }
  return { texto: texto, motivo: '' };
}

// Estado del agente en el contacto (campo WA · Agente): turnos y candado.
function leerEstado(c) {
  const f = (c.customFields || []).filter(function (x) { return x && x.id === CAMPO_ESTADO; })[0];
  try { return JSON.parse((f && (f.value || f.field_value)) || '{}') || {}; } catch (e) { return {}; }
}
async function guardarEstado(contactId, estado) {
  await fetch(A.GHL_BASE + '/contacts/' + contactId, {
    method: 'PUT', headers: A.cabeceras(),
    body: JSON.stringify({ customFields: [{ id: CAMPO_ESTADO, field_value: JSON.stringify(estado).slice(0, 500) }] })
  });
}

async function contactoPorId(id) {
  const r = await fetch(A.GHL_BASE + '/contacts/' + id, { headers: A.cabeceras() });
  if (!r.ok) return null;
  const d = await r.json().catch(function () { return {}; });
  return d.contact || null;
}

function esperar(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

// Si el modelo falla (clave inválida, cuota), no se reintenta cada dos minutos
// ni se avisa a Maikel en cada vuelta: el 19-sep le llegaron veinte WhatsApps
// seguidos con el mismo error. Se para una hora y se avisa una vez.
// Modo copiloto (Maikel, 27-sep-2026): el agente lee la respuesta del lead,
// redacta la contestación y se la manda a Maikel al móvil; no envía nada al
// lead ni reserva citas. Cada borrador aprobado o corregido es material para
// el piloto automático más adelante. Poner false para volver a que conteste solo.
// 1-oct-2026 (Bloque 1, decisión de Maikel): fuera del primer WhatsApp no hay
// ventana de 10 minutos ni borrador. Cuando el lead ya conversa, el agente
// contesta solo dentro de su perímetro (conversar, cualificar, aclarar lo que
// hacemos, proponer agenda) y escala a Maikel con pasar_a_maikel, que deja una
// siguiente acción con fecha. Maikel pasa a ser capa de escalado, no un paso
// obligatorio. Volver a true restaura el modo borrador.
const COPILOTO = false;

let modeloCaidoHasta = 0;
let ultimoAvisoError = 0;

// Un mensaje entrante: mira si toca contestar, decide y envía. Devuelve un
// resumen de lo hecho y nunca lanza. simular=true hace todo menos enviar.
// Texto que pone el botón de WhatsApp de la web (index, reformas…): «Hola Maikel, vengo de la web de Qualivo…».
const ENTRADA_WEB = /vengo de la (web|p[aá]gina)\b|vengo de qualivo/i;

async function atender(contactId, opciones) {
  opciones = opciones || {};
  const hecho = { contactId: contactId };
  if (Date.now() < modeloCaidoHasta && !opciones.simular) return Object.assign(hecho, { accion: 'callar', motivo: 'modelo caído, en pausa' });
  // 18-nov-2026 (Maikel): «si alguien contesta, que le responda al instante,
  // que esto es lo que vendemos». Antes (1-oct) de 21:30 a 8:00 no se contestaba;
  // ahora, si el lead escribe, se le responde a cualquier hora.
  try {
    let c = await contactoPorId(contactId);
    if (!c) return Object.assign(hecho, { accion: 'callar', motivo: 'sin_contacto' });
    // Solo leads que entraron por el sistema (landing, formulario de Meta o
    // cadencia). Con la pasarela en el móvil personal de Maikel, TODOS sus
    // chats entran en GHL: el 19-sep el reloj intentó contestar a un familiar.
    // Regla de Maikel (19-sep): solo contactos con la etiqueta «paid», que es
    // la que llevan todos los que entran por la landing o por el formulario.
    // «Prueba tu agente» (qualivo.io/prueba, 22-sep): quien probó contesta al
    // WhatsApp y el agente le responde como la agente de SU negocio, no como
    // Maikel. Flujo aparte, sin tocar la agenda real.
    if (A.tiene(c, 'demo') && !A.tiene(c, 'paid')) return atenderDemo(c, opciones, hecho);
    // 4-dic-2026 (Maikel, Cinétika): quien escribe desde el botón de WhatsApp de la web
    // («Hola Maikel, vengo de la web/página de …») es un lead, aunque no traiga «paid».
    // Escribió a las 18:37, nadie le contestó hasta las 10:28 del día siguiente y se fue
    // con otra oferta: el agente se callaba («sin etiqueta paid») y no avisaba a nadie.
    // Ahora se marca como lead de la web, se avisa a Maikel al móvil y el agente contesta.
    if (!A.tiene(c, 'paid') && !A.tiene(c, 'agente-auto') && !A.tiene(c, 'demo')) {
      try {
        const previos = opciones.mensajes || await A.mensajesDe(c.id);
        const primero = previos.filter(function (m) { return String(m.direction) === 'inbound'; })[0];
        if (primero && ENTRADA_WEB.test(String(primero.body || ''))) {
          if (!opciones.simular) {
            await A.etiquetar(c.id, ['paid', 'origen-web-whatsapp']);
            const ultimoTxt = previos.filter(function (m) { return String(m.direction) === 'inbound'; }).map(function (m) { return String(m.body || ''); }).slice(-3).join(' / ');
            try { await require('./_aviso.js').movil('LEAD WEB POR WHATSAPP · ' + (c.contactName || c.firstName || c.phone || '') + '\n«' + ultimoTxt.slice(0, 300) + '»\nEl agente le contesta ahora; si prefieres llevarlo tú, ponle modo-manual.'); } catch (e) { /* sigue el correo */ }
            await avisar(c, 'LEAD NUEVO desde el WhatsApp de la web', ultimoTxt);
          }
          c.tags = (c.tags || []).concat(['paid', 'origen-web-whatsapp']);
        }
      } catch (e) { console.error('[agente] entrada web:', e && e.message); }
    }
    if (!A.tiene(c, 'paid') && !A.tiene(c, 'agente-auto')) return Object.assign(hecho, { accion: 'callar', motivo: 'sin etiqueta paid' });
    if (A.tiene(c, 'act-baja')) return Object.assign(hecho, { accion: 'callar', motivo: 'baja' });
    // 3-dic-2026 (Maikel): «las respuestas positivas deben generar un aviso inmediato». Los contactos de la
    // recuperación de oportunidades casi siempre están en manual (wa-humano/modo-manual), donde el agente se
    // calla sin avisar. Su primera respuesta tras el mensaje de recuperación avisa al móvil al momento.
    if (A.tiene(c, 'recuperacion') && !A.tiene(c, 'recuperacion-respondio') && !opciones.simular) {
      await A.etiquetar(c.id, ['recuperacion-respondio']).catch(function () {});
      await avisar(c, 'RECUPERACIÓN · ha contestado al mensaje de recuperación: contéstale tú', '');
    }
    if (A.tiene(c, 'wa-humano') && !A.tiene(c, 'agente-auto')) return Object.assign(hecho, { accion: 'callar', motivo: 'lo lleva Maikel' });
    if (A.tiene(c, 'modo-manual')) return Object.assign(hecho, { accion: 'callar', motivo: 'modo manual: lo lleva Maikel' });
    if (A.tiene(c, 'wa-agente-off')) return Object.assign(hecho, { accion: 'callar', motivo: 'agente apagado en este contacto' });
    // Quien ya tiene cita habla con Maikel, no con el agente (Beatriz, 19-sep).
    // Con cita, lo lleva Maikel. Salvo (28-sep) que Maikel haya activado el agente para esta persona
    // o que la cita ya pasó sin que viniera (no presentado / la canceló): entonces hay que reagendar.
    const citaViva = (A.tiene(c, 'act-agendado') || A.tiene(c, 'act-cita-confirmada')) && !A.tiene(c, 'no-presentado') && !A.tiene(c, 'cita-cancelada-lead');
    if (citaViva && !A.tiene(c, 'agente-auto')) return Object.assign(hecho, { accion: 'callar', motivo: 'ya tiene cita: lo lleva Maikel' });
    // Regla de Maikel (22-sep): con el trato en Negociación, Oferta, Piloto o
    // Cliente nada sale sin su aprobación. El agente avisa y se calla.
    try {
      const T = require('./_tratos.js');
      const op = await T.abierto(c.id);
      const etapa = op && Object.keys(T.ETAPAS).find(function (k) { return T.ETAPAS[k] === op.pipelineStageId; });
      if (['seguimiento', 'oferta', 'piloto', 'cliente'].indexOf(etapa) > -1) {
        if (!opciones.simular) await avisar(c, 'ha escrito y su trato está en ' + etapa + ': contéstale tú o apruébame el texto', '');
        return Object.assign(hecho, { accion: 'callar', motivo: 'trato en ' + etapa + ': requiere aprobación de Maikel' });
      }
    } catch (e) { /* si el CRM falla, sigue el flujo normal */ }

    // Candado: dos webhooks seguidos (el lead manda tres mensajes) no pueden
    // contestar dos veces. Si el candado tiene más de dos minutos, se ignora.
    let estado = leerEstado(c);
    if (estado.candado && Date.now() - estado.candado < 120000 && !opciones.simular) {
      return Object.assign(hecho, { accion: 'callar', motivo: 'otro proceso está contestando' });
    }
    // Ficha propia: desde el 23-sep cada respuesta del lead llega dos veces
    // (pasarela y API oficial del 647) y puede disparar dos webhooks en el
    // mismo segundo. Tras la espera se relee el estado: si la ficha ya no es
    // la nuestra, otro proceso contesta y este se calla.
    const ficha = Math.random().toString(36).slice(2, 10);
    if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: Date.now(), ficha: ficha }));

    // Se le da un momento por si sigue escribiendo, y se relee todo.
    if (!opciones.simular) await esperar(ESPERA_MS);
    if (!opciones.simular) {
      try {
        const c2 = await contactoPorId(c.id);
        const e2 = c2 ? leerEstado(c2) : {};
        if (e2.ficha && e2.ficha !== ficha) return Object.assign(hecho, { accion: 'callar', motivo: 'otro proceso ya está contestando (entrada repetida)' });
      } catch (e) { /* si no se puede releer, sigue */ }
    }
    let mensajes = opciones.mensajes || await A.mensajesDe(c.id);
    const wa = mensajes.filter(function (m) { return A.esWhatsApp(m) && String(m.status || '').toLowerCase() !== 'failed' && String(m.body || '').trim(); });
    const ultimo = wa[wa.length - 1];
    if (!ultimo || String(ultimo.direction) !== 'inbound') {
      if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 }));
      return Object.assign(hecho, { accion: 'callar', motivo: 'el último mensaje no es del lead' });
    }
    // Un mensaje de hace días no se contesta a destiempo (la respuesta sale por
    // la pasarela, que no tiene ventana de 24 h, así que el límite es de sentido común).
    if (Date.now() - Date.parse(ultimo.dateAdded || 0) > 3 * 24 * 3600 * 1000) {
      if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 }));
      return Object.assign(hecho, { accion: 'callar', motivo: 'mensaje de hace más de tres días' });
    }
    // Si Maikel ha escrito él en el hilo (mensaje saliente con usuario), el agente no se mete.
    const primerEntrante = wa.filter(function (m) { return String(m.direction) === 'inbound'; })[0];
    const humano = wa.some(function (m) { return String(m.direction) === 'outbound' && m.userId && Date.parse(m.dateAdded || 0) > Date.parse(primerEntrante.dateAdded || 0); });
    // «agente-auto» (28-sep): Maikel lo activa desde la ficha de Intelligence para
    // que el agente conteste solo a esta persona, sin pasar por borrador.
    // Y (Maikel, 28-sep) a los leads «precualificar» les habla el agente solo: Maikel no pierde
    // tiempo con ellos hasta que el agente vea que encajan.
    const copiloto = COPILOTO && !A.tiene(c, 'agente-auto') && !require('./_scoring.js').precualificar(c).si;
    if (humano && !copiloto && !A.tiene(c, 'agente-auto')) {
      if (!opciones.simular) { await A.etiquetar(c.id, ['wa-humano', 'modo-manual']); await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 })); }
      return Object.assign(hecho, { accion: 'callar', motivo: 'Maikel ya está escribiendo en este hilo' });
    }
    // El reloj repasa cada pocos minutos los hilos cuyo último mensaje es del lead. En copiloto
    // nada sale, así que el mismo mensaje se redactaba una y otra vez (Fran, 28-sep: cinco borradores
    // en ocho minutos). Un borrador por mensaje del lead.
    const idUltimo = String(ultimo.id || ultimo.dateAdded || '');
    if (copiloto && idUltimo && estado.borrador === idUltimo) {
      if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 }));
      return Object.assign(hecho, { accion: 'callar', motivo: 'ya hay borrador para este mensaje' });
    }
    const turnos = Number(estado.turnos || 0);
    if (turnos >= MAX_TURNOS) {
      // Ya se le pasó a Maikel: el reloj no le repite el aviso en cada vuelta.
      if (A.tiene(c, 'wa-humano') && !opciones.simular) {
        await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 }));
        return Object.assign(hecho, { accion: 'callar', motivo: 'tope de turnos: ya avisado' });
      }
      if (!opciones.simular) {
        await A.etiquetar(c.id, ['wa-humano', 'modo-manual']);
        await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 }));
        await avisar(c, 'lleva ' + turnos + ' mensajes y no hay cita: te toca a ti', ultimo.body);
      }
      return Object.assign(hecho, { accion: 'pasar', motivo: 'tope de turnos' });
    }

    const huecos = await AG.huecosLibres(4);
    const decision = await decidir({ contacto: c, mensajes: mensajes, huecos: huecos, copiloto: copiloto || !!opciones.simular });
    hecho.accion = decision.accion; hecho.texto = decision.texto; hecho.detalle = decision.detalle; hecho.motivo = decision.motivo;
    if (opciones.simular) return hecho;

    if (copiloto) {
      const quien = (c.firstName || c.contactName || '?') + (c.companyName ? ' · ' + c.companyName : '');
      const cita = decision.detalle && decision.detalle.hora ? '\n\nPropone la cita: ' + decision.detalle.hora + ' (no está reservada: resérvala tú si le dices que sí).' : '';
      const pqA = require('./_scoring.js').precualificar(c);
      const aviso = (pqA.si ? '⚠️ PRECUALIFICAR: ' + pqA.motivos.join(', ') + '\n' : '') + (decision.accion === 'pasar'
        ? 'TE LO PASO · ' + quien + '\nÉl: «' + String(ultimo.body).slice(0, 300) + '»\nMotivo: ' + ((decision.detalle && decision.detalle.motivo) || 'mejor que lo lleves tú') + (decision.texto ? '\n\nBorrador:\n' + decision.texto : '')
        : 'BORRADOR · ' + quien + '\nÉl: «' + String(ultimo.body).slice(0, 300) + '»\n\nPropuesta:\n' + (decision.texto || '(nada que contestar)') + cita + '\n\nSi te vale, cópialo y mándalo tú.');
      try { await require('./_aviso.js').movil(aviso); } catch (e) { /* sigue el correo */ }
      await avisar(c, 'borrador del copiloto (' + decision.accion + ')', 'Él: «' + String(ultimo.body).slice(0, 200) + '»\nBorrador: «' + (decision.texto || '') + '»' + cita);
      // Un borrador no es un turno: el tope cuenta solo lo que el agente ha enviado de verdad
      // (con los borradores repetidos, Fran llegó al tope sin un solo mensaje del agente).
      await guardarEstado(c.id, { turnos: turnos, ultimo: new Date().toISOString(), candado: 0, borrador: idUltimo });
      if (decision.accion === 'pasar') await A.etiquetar(c.id, ['wa-humano', 'modo-manual']);
      else { try { await require('./_tratos.js').mover(c.id, 'conversacion', { nombre: c.contactName || c.firstName || '', email: c.email || '', telefono: c.phone || '', empresa: c.companyName || '', origen: 'WhatsApp', fuente: 'Copiloto de WhatsApp' }); } catch (e) { /* no bloquea */ } }
      await A.nota(c.id, 'COPILOTO DE WHATSAPP · ' + new Date().toLocaleString('es-ES', { timeZone: ZONA }) +
        '\nÉl: «' + String(ultimo.body).slice(0, 300) + '»' +
        '\nBorrador para Maikel (no enviado): «' + (decision.texto || '(nada)') + '»' +
        '\nAcción propuesta: ' + decision.accion + (decision.detalle && decision.detalle.hora ? ' · cita ' + decision.detalle.hora : '')).catch(function () {});
      return Object.assign(hecho, { copiloto: true });
    }

    // Al reservar, la confirmación con el enlace ya sale desde _cita.js: el
    // texto del agente sobraría (Sonia, 22-sep: dos mensajes seguidos). Solo se
    // manda si esa confirmación no ha salido.
    if (decision.accion === 'reservar' && decision.texto) {
      try {
        const despues = await A.mensajesDe(c.id);
        const yaConfirmado = despues.some(function (m) { return String(m.direction) === 'outbound' && /Confirmado: hablamos|Cambiada: ahora hablamos/.test(String(m.body || '')) && Date.parse(m.dateAdded || 0) > Date.parse(ultimo.dateAdded || 0); });
        if (yaConfirmado) decision.texto = '';
      } catch (e) { /* si no se puede comprobar, se manda */ }
    }
    if (decision.texto) {
      const env = await A.enviarMensaje(c.id, decision.texto);
      hecho.canal = env.canal;
      try {
        await require('./_aviso.js').seMovio('actividad', { nombre: c.firstName || c.contactName || '', empresa: c.companyName || '', email: c.email || '', telefono: c.phone || '', contactId: c.id,
          accion: 'El agente ha contestado', texto: 'Él: «' + String(ultimo.body).slice(0, 200) + '»\nAgente: «' + decision.texto + '»', origen: 'Agente de WhatsApp' });
      } catch (e) { /* no bloquea */ }
      if (env.canal === 'whatsapp_fallido') {
        await avisar(c, 'el agente quiso contestar y Meta rechazó el WhatsApp', decision.texto);
      }
    }
    const nuevoEstado = { turnos: turnos + (decision.texto ? 1 : 0), ultimo: new Date().toISOString(), candado: 0 };
    await guardarEstado(c.id, nuevoEstado);

    if (decision.accion === 'pasar') {
      await A.etiquetar(c.id, ['wa-humano', 'modo-manual']);
      await avisar(c, decision.detalle.motivo || 'te lo paso', ultimo.body);
      // Siguiente acción para Maikel con fecha: ahora si está en su horario, o
      // al empezar el siguiente (api/_horario.js).
      try {
        await A.siguienteAccion(c, 'Escalado del agente · ' + (decision.detalle.motivo || 'revisar conversación'),
          'Él: «' + String(ultimo.body).slice(0, 400) + '»\nLe he contestado: «' + (decision.texto || '(nada)') + '»\nMotivo: ' + (decision.detalle.motivo || '-'));
      } catch (e) { console.error('[agente] siguiente acción:', e && e.message); }
      // Precualificación que sale «no encaja todavía»: Meta aprende a no traer este perfil (28-sep).
      if (/no encaja/i.test(String(decision.detalle.motivo || ''))) {
        await A.etiquetar(c.id, ['no-encaja']).catch(function () {});
        await require('./_tratos.js').calidadAMeta(c, 'noEncaja', 'precualificación: no encaja todavía');
      }
    } else if (decision.accion === 'responder') {
      // Que el trato refleje que hay conversación viva.
      try { await require('./_tratos.js').mover(c.id, 'conversacion', { nombre: c.contactName || c.firstName || '', email: c.email || '', telefono: c.phone || '', empresa: c.companyName || '', origen: 'WhatsApp', fuente: 'Agente de WhatsApp' }); } catch (e) { /* no bloquea */ }
    }
    // 19-nov (Maikel): que el aviso diga qué le ha contestado el agente.
    if (decision.accion !== 'pasar' && decision.texto) {
      try {
        const AV = require('./_aviso.js');
        await AV.movil('EL AGENTE HA RESPONDIDO · ' + (c.contactName || c.firstName || '?') + (c.companyName ? ' · ' + c.companyName : '') +
          '\nÉl/ella: «' + String(ultimo.body).replace(/\s+/g, ' ').slice(0, 220) + '»' +
          '\nAgente: «' + String(decision.texto).replace(/\s+/g, ' ').slice(0, 300) + '»' +
          '\nAcción: ' + decision.accion + (decision.detalle && decision.detalle.hora ? ' · cita ' + decision.detalle.hora : '') +
          (c.phone ? '\nTel ' + c.phone : '') + (await AV.fichaMovil(c.id)));
      } catch (e) { console.error('[agente] aviso móvil:', e && e.message); }
    }
    await A.nota(c.id, 'AGENTE DE WHATSAPP · ' + new Date().toLocaleString('es-ES', { timeZone: ZONA }) +
      '\nÉl: «' + String(ultimo.body).slice(0, 300) + '»' +
      '\nYo: «' + (decision.texto || '(nada)') + '»' +
      '\nAcción: ' + decision.accion + (decision.detalle && decision.detalle.motivo ? ' · ' + decision.detalle.motivo : '') + (decision.detalle && decision.detalle.hora ? ' · cita ' + decision.detalle.hora : '') +
      '\nTurno ' + nuevoEstado.turnos + ' de ' + MAX_TURNOS).catch(function () {});
    return hecho;
  } catch (e) {
    console.error('[agente]', e && e.message);
    const msg = String((e && e.message) || '');
    if (/anthropic 4(01|03|29)|anthropic 5\d\d|falta ANTHROPIC/.test(msg)) modeloCaidoHasta = Date.now() + 60 * 60000;
    if (Date.now() - ultimoAvisoError > 60 * 60000) {
      ultimoAvisoError = Date.now();
      try { await avisar({ id: contactId }, 'el agente ha fallado y se para una hora: ' + msg.slice(0, 160), ''); } catch (x) { /* nada */ }
    }
    try { const c2 = await contactoPorId(contactId); if (c2) await guardarEstado(contactId, Object.assign({}, leerEstado(c2), { candado: 0 })); } catch (x) { /* nada */ }
    return Object.assign(hecho, { accion: 'error', motivo: e && e.message });
  }
}

// ---- Demo: el agente de WhatsApp como recepcionista del negocio del que probó ----

const CAMPO_FICHA_DEMO = process.env.GHL_CAMPO_FICHA_DEMO || 'DJTSLXK1I8tN0OAkAToy'; // WA · Ficha demo
const MAX_TURNOS_DEMO = 8;

function fichaDemoDe(c) {
  const f = ((c && c.customFields) || []).find(function (x) { return x.id === CAMPO_FICHA_DEMO; });
  try { const b = JSON.parse((f && (f.value || f.fieldValue)) || ''); if (b && b.negocio) return b; } catch (e) { /* sin ficha */ }
  const sector = ((c && c.tags) || []).map(String).find(function (t) { return t.indexOf('sector-') === 0; });
  return require('./_demo.js').briefSector({ web: c.website || '', sector: sector ? sector.slice(7) : '' });
}

// Dos huecos ficticios para la demo: el siguiente día laborable por la mañana
// y por la tarde. No tocan ninguna agenda.
function huecosDemo() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  const dia = d.toLocaleDateString('es-ES', { timeZone: ZONA, weekday: 'long', day: 'numeric', month: 'long' });
  return 'el ' + dia + ' a las 10:30 o a las 17:00';
}

function sistemaDemo(b, nombre) {
  const servicios = (b.servicios || []).map(function (x) { return typeof x === 'string' ? x : (x.nombre || '') + (x.precio ? ' (' + x.precio + ')' : ''); }).join('; ');
  return [
    'Eres ' + b.agente + ', la agente de WhatsApp de ' + b.negocio + ' (' + b.resumen + '). Es una DEMOSTRACIÓN: quien te escribe es ' + nombre + ', el dueño de ese negocio, que ha pedido en qualivo.io probar cómo atenderías tú a sus ' + b.tipoCliente + 's. Él hace de ' + b.tipoCliente + '. Tú le atiendes como la mejor recepcionista del negocio, en serio, sin recordarle que es una prueba.',
    '',
    'LO QUE SABES. Servicios: ' + (servicios || 'los habituales del sector') + '.' + (b.horario ? ' Horario: ' + b.horario + '.' : '') + (b.ubicacion ? ' Dónde: ' + b.ubicacion + '.' : '') + (b.gancho ? ' Dato que puedes mencionar si encaja: ' + b.gancho + '.' : ''),
    'Si pregunta algo que no sabes (un precio exacto, una dirección), no lo inventes: dile que eso te lo confirma el equipo y se lo mandas en un momento.',
    '',
    'CÓMO ESCRIBES: como en un WhatsApp de verdad. Corto: dos o tres frases, máximo cuarenta palabras, una sola pregunta por mensaje. Sin emojis, sin listas, sin negritas. Tuteas. Usas sus palabras. Nunca repites lo ya dicho.',
    '',
    'TU OBJETIVO: entender en una pregunta qué necesita y llevarle a reservar una ' + b.tipoCita + '. Ofrece DOS huecos: ' + huecosDemo() + '. En cuanto elija uno o diga «mañana», «por la tarde» o «vale», NO vuelvas a preguntar: confírmalo en una frase con día y hora y di que le llega la confirmación por WhatsApp y un recordatorio el día antes.',
    '',
    'DESPUÉS DE CONFIRMAR LA CITA (y solo entonces), en el MISMO mensaje, añade un párrafo aparte rompiendo el papel, con estas ideas y tus palabras: «' + nombre + ', esto es lo que vería un ' + b.tipoCliente + ' tuyo escribiendo a ' + b.negocio + ' un domingo a las once de la noche: respuesta al minuto y cita cerrada sin que nadie de tu equipo toque el móvil. Con tu agenda de verdad, tus precios y tu forma de hablar, es la que atiende. Si quieres verlo montado para tu caso, Maikel te lo enseña en una videollamada: https://qualivo.io/llamada/». Termina el mensaje con la palabra FIN_DEMO en una línea aparte (se borra antes de enviar).',
    '',
    'Si dice que no le interesa o que ya lo ha visto, das las gracias en una frase, le dejas el enlace https://qualivo.io/llamada/ y terminas con FIN_DEMO. Nunca mandes más de un mensaje seguido.',
    'Hoy es ' + fechaHoy() + '.'
  ].join('\n');
}

async function atenderDemo(c, opciones, hecho) {
  opciones = opciones || {};
  if (A.tiene(c, 'wa-agente-off') || A.tiene(c, 'wa-humano') || A.tiene(c, 'act-baja')) return Object.assign(hecho, { accion: 'callar', motivo: 'demo cerrada o la lleva Maikel' });
  let estado = leerEstado(c);
  if (estado.candado && Date.now() - estado.candado < 120000 && !opciones.simular) return Object.assign(hecho, { accion: 'callar', motivo: 'otro proceso está contestando' });
  if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: Date.now() }));
  try {
    if (!opciones.simular) await esperar(ESPERA_MS);
    const mensajes = opciones.mensajes || await A.mensajesDe(c.id);
    const wa = mensajes.filter(function (m) { return A.esWhatsApp(m) && String(m.status || '').toLowerCase() !== 'failed' && String(m.body || '').trim(); });
    const ultimo = wa[wa.length - 1];
    if (!ultimo || String(ultimo.direction) !== 'inbound') { if (!opciones.simular) await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 })); return Object.assign(hecho, { accion: 'callar', motivo: 'el último mensaje no es suyo' }); }
    const turnos = Number(estado.turnos || 0);
    if (turnos >= MAX_TURNOS_DEMO) { if (!opciones.simular) { await A.etiquetar(c.id, ['wa-agente-off']); await guardarEstado(c.id, Object.assign({}, estado, { candado: 0 })); } return Object.assign(hecho, { accion: 'callar', motivo: 'tope de turnos de la demo' }); }

    const b = fichaDemoDe(c);
    const nombre = nombrePila(c.firstName || c.contactName || c.name || '');
    const d = await llamarModelo(sistemaDemo(b, nombre), turnosDe(mensajes).slice(-16));
    let texto = (d.content || []).filter(function (x) { return x.type === 'text'; }).map(function (x) { return x.text; }).join('\n').trim();
    const fin = /FIN_DEMO/.test(texto);
    texto = texto.replace(/\n?\s*FIN_DEMO\s*$/m, '').replace(/FIN_DEMO/g, '').trim();
    hecho.accion = 'responder'; hecho.texto = texto; hecho.demo = true; hecho.fin = fin;
    if (opciones.simular) return hecho;

    if (texto) { const env = await A.enviarMensaje(c.id, texto); hecho.canal = env.canal; }
    await guardarEstado(c.id, { turnos: turnos + (texto ? 1 : 0), ultimo: new Date().toISOString(), candado: 0 });
    if (fin) await A.etiquetar(c.id, ['wa-agente-off', 'demo-wa-cita']).catch(function () {});
    await A.nota(c.id, 'AGENTE DE WHATSAPP (demo, como ' + b.agente + ' de ' + b.negocio + ') · ' + new Date().toLocaleString('es-ES', { timeZone: ZONA }) +
      '\nÉl: «' + String(ultimo.body).slice(0, 300) + '»\nYo: «' + (texto || '(nada)') + '»' + (fin ? '\nDemo cerrada: cita ficticia confirmada y enlace a la reunión con Maikel.' : '') + '\nTurno ' + (turnos + 1) + ' de ' + MAX_TURNOS_DEMO).catch(function () {});
    try {
      await require('./_aviso.js').seMovio('actividad', { nombre: c.firstName || c.contactName || '', empresa: b.negocio, email: c.email || '', telefono: c.phone || '', contactId: c.id,
        accion: fin ? 'Demo por WhatsApp cerrada con cita ficticia' : 'Ha contestado al WhatsApp de la demo y el agente le ha respondido', texto: 'Él: «' + String(ultimo.body).slice(0, 200) + '»\nAgente: «' + texto + '»', origen: 'Prueba tu agente' });
    } catch (e) { /* no bloquea */ }
    return hecho;
  } catch (e) {
    try { await guardarEstado(c.id, Object.assign({}, leerEstado(c), { candado: 0 })); } catch (x) { /* nada */ }
    return Object.assign(hecho, { accion: 'error', motivo: e && e.message });
  }
}

async function avisar(c, motivo, texto) {
  try {
    const pq = require('./_scoring.js').precualificar(c);
    if (pq.si) texto = '⚠️ PRECUALIFICAR antes de darle reunión: ' + pq.motivos.join(', ') + '.\n' + String(texto || '');
    await require('./_aviso.js').seMovio('respondio', {
      nombre: c.contactName || c.firstName || '', empresa: c.companyName || '', email: c.email || '',
      telefono: c.phone || '', contactId: c.id, origen: 'Agente de WhatsApp · ' + motivo, texto: String(texto || '').slice(0, 300)
    });
  } catch (e) { console.error('[agente] aviso:', e && e.message); }
}

module.exports = { frasesProhibidas: frasesProhibidas, variar: variar, mensajePersonalizado: mensajePersonalizado, opcionesTarde: opcionesTarde, atender: atender, decidir: decidir, turnosDe: turnosDe, fichaDe: fichaDe, SISTEMA: SISTEMA, MAX_TURNOS: MAX_TURNOS, reenganchar: reenganchar };
