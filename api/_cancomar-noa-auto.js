// CANCOMAR · Noa responde sola (fase 2), SOLO con las personas que el equipo activa desde el panel
// (etiqueta «noa-auto») o con todos si el equipo enciende «Noa para todos» (valor privado noa_general_cancomar).
// Apagado por defecto para todo el mundo.
//
// responder(contactId): lee su conversación y, si lo último es un mensaje de la persona sin contestar,
// Noa redacta (mismo prompt que la sugerencia) y lo ENVÍA por el WhatsApp del centro. Mueve la etapa si
// procede (nunca a plaza/matrícula) y, si la conversación debe pasar al equipo, la pausa (atencion-humana).
// Nunca escribe si: no tiene «noa-auto», tiene «atencion-humana» o «no-bot», o el equipo escribió hace menos
// de 10 minutos.

const G = require('./_cancomar-ghl.js');
const NOA = require('./_cancomar-noa.js');
const PAUSA_EQUIPO_MS = 10 * 60000;

async function responder(contactId, motivo) {
  const h = await G.mensajesDeContacto(contactId);
  const ms = (h.mensajes || []).filter(function (m) { return m.dir !== 'sistema' && (m.texto || m.adjuntos); });
  if (!ms.length) return { hecho: false, por: 'sin mensajes' };
  const ultimo = ms[ms.length - 1];
  if (ultimo.dir !== 'entra') return { hecho: false, por: 'lo último ya es nuestro' };
  const salidas = ms.filter(function (m) { return m.dir === 'sale'; });
  const ultSale = salidas[salidas.length - 1];
  if (ultSale && Date.now() - (ultSale.cuando || 0) < PAUSA_EQUIPO_MS && motivo !== 'activar') return { hecho: false, por: 'el equipo escribió hace poco' };
  // Etiquetas al momento (por si alguien la ha pausado entre medias)
  const tags = await G.etiquetas(contactId, [], []);
  // Con «Noa para todos» encendido no hace falta la etiqueta; la pausa y la exclusión mandan siempre
  let general = false;
  if (tags.indexOf('noa-auto') < 0) { try { general = (await G.noaGeneral()).on; } catch (e) { general = false; } }
  if (tags.indexOf('noa-auto') < 0 && !general) return { hecho: false, por: 'Noa no está activada con esta persona' };
  if (tags.indexOf('prueba') >= 0 && general && tags.indexOf('noa-auto') < 0) return { hecho: false, por: 'contacto de prueba' };
  if (tags.indexOf('atencion-humana') >= 0 || tags.indexOf('no-bot') >= 0) return { hecho: false, por: 'pausada o excluida' };
  const trato = await G.tratoDe(contactId).catch(function () { return null; });
  const sg = await NOA.sugerir(h.mensajes, h.nombre, trato ? trato.etapa : '');
  if (!sg.texto) return { hecho: false, por: 'sin texto' };
  await G.enviarWhatsApp(contactId, sg.texto);
  const r = { hecho: true, caracteres: sg.texto.length };
  if (trato && sg.etapa && sg.etapa !== trato.etapa) { try { await G.moverTrato(trato.id, sg.etapa); r.etapa = sg.etapa; } catch (e) { r.etapaError = e.message; } }
  if (sg.derivar) { try { await G.etiquetas(contactId, ['atencion-humana'], []); r.derivada = true; } catch (e) { r.derivarError = e.message; } }
  console.log('[noa-auto]', motivo || 'reloj', contactId, JSON.stringify(r));
  return r;
}

module.exports = { responder: responder };
