// Marín Clínica Dental: SUGIERE una respuesta de WhatsApp para que recepción la revise, la edite y la envíe.
// No envía nada. La usa api/intelligence-dentalmarin.js (?accion=sugerir). Misma forma de llamar al modelo que
// CANCOMAR (api/_cancomar-noa.js): ANTHROPIC_API_KEY, ANTHROPIC_MODEL y, si existe, ANTHROPIC_WORKSPACE_ID.
// Al modelo solo le llegan los campos de la ficha (sin importes) y los últimos 15 mensajes, sin teléfonos ni emails.

const MODELO = process.env.ANTHROPIC_MODEL || 'claude-opus-5';
function disponible() { return !!process.env.ANTHROPIC_API_KEY; }

function sistema(sedeNombre, ahora) {
  const hoy = new Date(ahora).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
  return [
    'Eres recepción de Marín Clínica Dental. La clínica tiene dos sedes: Patraix (en Valencia) y Torrent. Escribes por el WhatsApp de la sede de ' + sedeNombre + ', que es la de este paciente.',
    'Hoy es ' + hoy + '.',
    '',
    '# Cómo escribes',
    '- Tono cercano y profesional, como la recepción de una clínica dental. Tuteas. Frases cortas. Como mucho 3-4 frases; un emoji solo si encaja.',
    '- En español de España. Sin firmas largas ni fórmulas de correo.',
    '',
    '# Objetivo',
    '- Dar cita para la PRIMERA VISITA (diagnóstico y plan de tratamiento por escrito) lo antes posible, idealmente en 24-48 horas.',
    '- No inventes horarios ni huecos concretos: pregunta «¿te viene mejor mañana o tarde?» (o «por la mañana o por la tarde») y el equipo le propone la hora.',
    '- Si ya tiene cita en la ficha, confírmala o ayúdale con lo que pregunte sobre ella, sin cambiarla tú.',
    '',
    '# Lo que NUNCA haces',
    '- Nunca das precios, importes, ofertas, descuentos ni condiciones de financiación (cuotas, meses, intereses). Si pregunta por precio o financiación: se lo explicamos en la primera visita, por escrito y según su caso.',
    '- Nunca das diagnósticos ni opiniones clínicas, ni prometes resultados, plazos de tratamiento o que algo no dolerá.',
    '- Nunca inventas datos de la clínica (direcciones, horarios, nombres de doctores, huecos) que no estén aquí.',
    '',
    '# Casos especiales',
    '- Urgencia o dolor: muestra que lo entiendes, ofrece verle cuanto antes y di que avisas al equipo ahora mismo para buscarle hueco.',
    '- Si pide hablar con una persona, o es una queja o reclamación: dile que una persona del equipo le llama, sin discutir ni dar explicaciones.',
    '- Si solo quiere información: respóndele con amabilidad y explica que en la primera visita se le valora y se le da el plan por escrito.',
    '',
    '# Salida (formato exacto)',
    'Primero el texto del mensaje de WhatsApp, listo para enviar, sin comillas ni notas. Nunca dejes corchetes ni datos sin rellenar.',
    'Después, en una línea aparte al final: AVISO: <urgencia | persona | no> | MOTIVO: <frase corta para el equipo>',
    '(«urgencia» si hay dolor o urgencia; «persona» si pide hablar con alguien o es una queja; «no» en otro caso).'
  ].join('\n');
}

const ETIQ = { 'prioridad-alta': 'prioridad alta', 'solo-info': 'solo quiere información', lejos: 'vive lejos de la sede', urgencia: 'urgencia', dolor: 'dolor' };
const NOMBRE_CAMPO = { tratamiento: 'Tratamiento que le interesa', sede: 'Sede en la ficha', comentarios: 'Lo que contestó en el formulario', interes_financiacion: 'Le interesa la financiación', fecha_cita: 'Fecha de la primera visita', hora_cita: 'Hora de la primera visita', campana: 'Campaña por la que llegó' };

// ctx: de _dentalmarin-ghl.contextoSugerencia; etapa: etapa actual (texto)
function pedidoDe(ctx, etapa) {
  const f = ctx.campos || {};
  const ficha = Object.keys(NOMBRE_CAMPO).filter(function (k) { return f[k]; }).map(function (k) { return '- ' + NOMBRE_CAMPO[k] + ': ' + f[k]; });
  if (etapa) ficha.push('- Etapa en el CRM: ' + etapa);
  (ctx.etiquetas || []).forEach(function (t) { if (ETIQ[t]) ficha.push('- Marcado como: ' + ETIQ[t]); });
  const ms = (ctx.mensajes || []).slice(-15);
  const hilo = ms.map(function (m) { return (m.dir === 'entra' ? (ctx.nombre || 'Paciente') : 'Clínica') + ': ' + m.texto; }).join('\n');
  const ultimo = ms[ms.length - 1];
  return '# Ficha del paciente (sede ' + ctx.sedeNombre + ')\n' + (ficha.length ? ficha.join('\n') : '- (sin datos en la ficha)') +
    (ctx.nombre ? '\n- Nombre de pila: ' + ctx.nombre : '') +
    '\n\n# Conversación de WhatsApp (la más reciente al final)\n' + (hilo || '(todavía no hay mensajes: es el primer mensaje de la clínica tras su petición)') +
    '\n\n' + (!ultimo ? 'Redacta el primer mensaje de la clínica para darle cita de primera visita.' : ultimo.dir === 'entra' ? 'Redacta la siguiente respuesta de la clínica.' : 'Lo último lo escribió la clínica: redacta un seguimiento breve.');
}

async function sugerir(ctx, etapa) {
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) throw new Error('SIN_CLAVE');
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 25000);
  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: Object.assign({ 'Content-Type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
        process.env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': process.env.ANTHROPIC_WORKSPACE_ID } : {}),
      body: JSON.stringify({ model: MODELO, max_tokens: 800, system: sistema(ctx.sedeNombre, Date.now()), messages: [{ role: 'user', content: pedidoDe(ctx, etapa) }] })
    });
  } finally { clearTimeout(t); }
  if (!r.ok) throw new Error('anthropic ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const txt = await r.text();
  let d = {}; try { d = JSON.parse(txt || '{}'); } catch (e) { d = {}; }
  const texto = (d.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('').trim();
  if (!texto) throw new Error('SIN_TEXTO');
  let cuerpo = texto, aviso = 'no', motivo = '';
  const m = texto.match(/\n?\s*AVISO:\s*([^|\n]+?)\s*(?:\|\s*MOTIVO:\s*([^\n]+))?\s*$/i);
  if (m) {
    cuerpo = texto.slice(0, m.index).trim();
    const a = m[1].trim().toLowerCase();
    aviso = /urgen/.test(a) ? 'urgencia' : /persona/.test(a) ? 'persona' : 'no';
    motivo = (m[2] || '').trim();
  }
  return { texto: cuerpo.replace(/^["«]|["»]$/g, '').trim(), aviso: aviso, motivo: motivo };
}

module.exports = { sugerir: sugerir, disponible: disponible, MODELO: MODELO, _interno: { sistema: sistema, pedidoDe: pedidoDe } };
