// Nuria · asistencia a los directos de la masterclass «Semana del Sueño» (14, 15 y 16 de diciembre de 2026).
// Enlace de los emails y WhatsApp de cada día (las alumnas solo ven nuriaroure.com):
//   https://nuriaroure.com/directo-dia-1/?a={{contact.id}}   (páginas directo-dia-1, -2 y -3)
// Esas páginas avisan aquí por POST {d, a} y mandan al Zoom. También vale el GET directo ?d=N&a=… (redirige).
// Pone en Kliking la etiqueta «asiste masterclass día N · 2026-12-14» y redirige al Zoom de ese día.
// El Zoom se lee de los valores personalizados de Kliking «Directo Día 1/2/3» (si cambian, cambia solo);
// si Kliking no responde, se usan los de abajo. Sin contacto (sin ?a=) solo redirige.
// Si Kliking tarda más de 2,5 s, se redirige igual: la persona entra al directo aunque no se apunte la asistencia.

const GHL = 'https://services.leadconnectorhq.com';
const EDICION = '2026-12-14';
const RESERVA = {   // valores de «Directo Día N» el 9-dic-2026
  1: 'https://us02web.zoom.us/j/85403532272?pwd=TMl4mANv00a9yjSRGjsohKwlXz2NLM.1',
  2: 'https://us02web.zoom.us/j/82401979494?pwd=qUkLBfs0WSnCCF9YSHU6nDHCpYVAMM.1',
  3: 'https://us02web.zoom.us/j/85646227190?pwd=7hSKQgFFu4xEkxQps8S06mMxH0Ru9E.1'
};
const CLAVES = { 1: 'directo_da_1', 2: 'directo_da_2', 3: 'directo_da_3' };
let cache = { t: 0, v: null };
const hechos = new Map();

function clave() { return process.env.NURIA_GHL_API_KEY_ESCRITURA || process.env.NURIA_GHL_API_KEY; }
function cab() { return { Authorization: 'Bearer ' + clave(), Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'QualivoNuria/1.0 (+https://qualivo.io)' }; }

async function enlaces() {
  if (cache.v && Date.now() - cache.t < 600000) return cache.v;
  const loc = process.env.NURIA_GHL_LOCATION_ID;
  const out = Object.assign({}, RESERVA);
  if (!clave() || !loc) return out;
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 2500);
  try {
    const r = await fetch(GHL + '/locations/' + loc + '/customValues', { headers: cab(), signal: ctl.signal });
    if (r.ok) {
      const L = (await r.json()).customValues || [];
      Object.keys(CLAVES).forEach(function (d) {
        const x = L.find(function (c) { return String(c.fieldKey || '').indexOf(CLAVES[d]) >= 0; });
        if (x && /^https:\/\/[a-z0-9.-]*zoom\.us\//i.test(String(x.value || ''))) out[d] = String(x.value).trim();
      });
      cache = { t: Date.now(), v: out };
    }
  } catch (e) { /* se usan los de reserva */ } finally { clearTimeout(t); }
  return out;
}

function leerCuerpo(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') { try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve({}); } }
  return new Promise(function (ok) {
    let s = '';
    req.on('data', function (c) { s += c; if (s.length > 2000) req.destroy(); });
    req.on('end', function () { try { ok(JSON.parse(s)); } catch (e) { ok({}); } });
    req.on('error', function () { ok({}); });
  });
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Access-Control-Allow-Origin', 'https://nuriaroure.com');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  // POST desde las páginas nuriaroure.com/directo-dia-N/ (las alumnas no ven qualivo.io): solo etiqueta
  if (req.method === 'POST') {
    const b = await leerCuerpo(req);
    const d2 = String(b.d || ''), a2 = String(b.a || '');
    if (!/^[123]$/.test(d2) || !/^[A-Za-z0-9]{10,40}$/.test(a2)) return res.status(400).json({ ok: false });
    await etiquetar(d2, a2);
    return res.status(204).end();
  }
  const q = req.query || {};
  const d = String(q.d || '');
  const a = String(q.a || '');
  if (!/^[123]$/.test(d)) return res.status(404).send('Enlace no válido');
  // Etiqueta y enlace en paralelo, con tope de 2,5 s: en Vercel no se puede seguir trabajando después de responder.
  const [L] = await Promise.all([enlaces(), etiquetar(d, a)]);
  res.statusCode = 302;
  res.setHeader('Location', L[d] || RESERVA[d]);
  res.end();
}

async function etiquetar(d, a) {
  if (!/^[A-Za-z0-9]{10,40}$/.test(a) || !clave()) return;
  const tag = 'asiste masterclass día ' + d + ' · ' + EDICION, k = a + '|' + tag;
  if (hechos.has(k)) return;
  if (hechos.size > 20000) hechos.clear();
  hechos.set(k, 1);
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 2500);
  try {
    const r = await fetch(GHL + '/contacts/' + encodeURIComponent(a) + '/tags', { method: 'POST', headers: cab(), body: JSON.stringify({ tags: [tag] }), signal: ctl.signal });
    if (!r.ok) hechos.delete(k);
  } catch (e) { hechos.delete(k); } finally { clearTimeout(t); }
}

module.exports = handler;
