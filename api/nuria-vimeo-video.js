// Nuria · reproducciones de un vídeo concreto de Vimeo (p. ej. el replay de un día de la masterclass).
// GET ?id=<vimeo id>. Solo recuentos. Protegido con token interno (solo se guarda su hash).
const crypto = require('crypto');
const HASH = '17c9347f6cf0b96e1de1abe15a8bf7fbadd4dfaf6b19f7be0ae3241eca30f3bf';

module.exports = async function (req, res) {
  const tok = String((req.headers.authorization || '').replace(/^Bearer\s+/, ''));
  if (crypto.createHash('sha256').update(tok).digest('hex') !== HASH) return res.status(401).json({ ok: false });
  const id = String(req.query.id || '').replace(/\D/g, '');
  const token = process.env.NURIA_VIMEO_TOKEN;
  if (!id || !token) return res.status(400).json({ ok: false, error: !id ? 'falta id' : 'sin token de Vimeo' });
  const h = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.vimeo.*+json;version=3.4' };
  const r = await fetch('https://api.vimeo.com/videos/' + id + '?fields=name,created_time,duration,stats.plays', { headers: h });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'vimeo ' + r.status });
  const v = await r.json();
  return res.json({ ok: true, nombre: v.name, creado: v.created_time, duracion: v.duration, reproducciones: v.stats && v.stats.plays });
};
