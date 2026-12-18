// Reloj de Noa (cron cada 2 min): busca conversaciones de CANCOMAR cuyo último mensaje es ENTRANTE y reciente,
// de personas con «noa-auto» (o de todos si «Noa para todos» está encendido), y le pasa cada una a _cancomar-noa-auto.responder (que vuelve a comprobarlo todo).
const AUTO = require('./_cancomar-noa-auto.js');
const G = require('./_cancomar-ghl.js');
const VENTANA_MS = 30 * 60000;

module.exports = async function handler(req, res) {
  if (require('./_pausa.js').PAUSA_TOTAL) return res.status(200).json({ ok: true, pausa_total: true });
  const secreto = process.env.CRON_SECRET;
  if (!secreto || String(req.headers.authorization || '') !== 'Bearer ' + secreto) return res.status(401).json({ ok: false, error: 'unauthorized' });
  if (!G.configurada() || !process.env.ANTHROPIC_API_KEY) return res.status(200).json({ ok: false, error: 'sin_configurar' });
  const resumen = { miradas: 0, respondidas: 0, detalle: [] };
  try {
    const convs = await G.leerConversacionesRaw();
    let general = false; try { general = (await G.noaGeneral()).on; } catch (e) { general = false; }
    resumen.general = general;
    const toca = convs.filter(function (c) {
      const t = c.tags || [];
      if (t.indexOf('atencion-humana') >= 0 || t.indexOf('no-bot') >= 0 || c.prueba) return false;
      return c.contacto && c.direccion === 'inbound' && c.cuando && Date.now() - c.cuando < VENTANA_MS && (general || t.indexOf('noa-auto') >= 0);
    });
    for (const c of toca.slice(0, 8)) {
      resumen.miradas++;
      try { const r = await AUTO.responder(c.contacto, 'reloj'); if (r.hecho) resumen.respondidas++; resumen.detalle.push(r.hecho ? 'respondida' : r.por); }
      catch (e) { resumen.detalle.push('error'); console.error('[noa-reloj]', c.contacto, e.message); }
    }
  } catch (e) { console.error('[noa-reloj]', e.message); return res.status(200).json({ ok: false, error: 'lectura' }); }
  return res.status(200).json(Object.assign({ ok: true }, resumen));
};
