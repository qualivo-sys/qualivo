// Nuria · registro de reserva de la masterclass «Semana del Sueño» (14-16 dic 2026) desde WordPress.
// Plan B del 14-dic: GoHighLevel tiene caídas las páginas (nr.nuriaroure.com da 503), pero su API funciona.
// La página nuriaroure.com/semana-del-sueno/ manda aquí {nombre, email, telefono, acepta, utm, web} y
// se crea o actualiza el contacto en Kliking con la misma etiqueta de registro que la landing (anuncios u orgánico),
// más «registro reserva wordpress · 2026-12-14» para poder separarlos. Devuelve el id del contacto, que la
// página usa para el enlace de asistencia al directo (nuriaroure.com/directo-dia-N/?a=id).
// Solo acepta peticiones desde nuriaroure.com. «web» es un campo trampa: si viene relleno, se ignora (bots).

const GHL = 'https://services.leadconnectorhq.com';
const ETIQ = { ads: '14-12-2026 [registro webinar] ads', org: '14-12-2026 [registro webinar] org' };
const EXTRA = ['registro reserva wordpress · 2026-12-14', '[acepta políticas de privacidad]'];

function clave() { return process.env.NURIA_GHL_API_KEY_ESCRITURA || process.env.NURIA_GHL_API_KEY; }

function leerCuerpo(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') { try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve({}); } }
  return new Promise(function (ok) {
    let s = '';
    req.on('data', function (c) { s += c; if (s.length > 4000) req.destroy(); });
    req.on('end', function () { try { ok(JSON.parse(s)); } catch (e) { ok({}); } });
    req.on('error', function () { ok({}); });
  });
}

function limpia(x, n) { return String(x || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n || 120); }

function telefono(t) {
  let s = String(t || '').replace(/[^\d+]/g, '');
  if (!s) return '';
  if (s.indexOf('00') === 0) s = '+' + s.slice(2);
  if (s[0] !== '+' && /^[6789]\d{8}$/.test(s)) s = '+34' + s;   // móvil o fijo español sin prefijo
  if (s[0] !== '+') s = '+' + s;
  return /^\+\d{8,15}$/.test(s) ? s : '';
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Access-Control-Allow-Origin', 'https://nuriaroure.com');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origen = String(req.headers.origin || '');
  if (origen && !/^https:\/\/(www\.)?nuriaroure\.com$/.test(origen)) return res.status(403).json({ ok: false });

  const b = await leerCuerpo(req);
  if (b.web) return res.status(200).json({ ok: true });                       // bot
  const nombre = limpia(b.nombre, 80), email = limpia(b.email, 120).toLowerCase(), tel = telefono(b.telefono);
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ ok: false, error: 'Revisa el nombre y el email.' });
  if (!b.acepta) return res.status(400).json({ ok: false, error: 'Tienes que aceptar la política de privacidad.' });

  const utm = b.utm && typeof b.utm === 'object' ? b.utm : {};
  const deAnuncios = /meta|facebook|fb|ig|instagram|ads|cpc/i.test(String(utm.utm_source || '') + String(utm.utm_medium || ''));
  const partes = nombre.split(/\s+/);
  const cuerpo = {
    locationId: process.env.NURIA_GHL_LOCATION_ID,
    firstName: partes[0], lastName: partes.slice(1).join(' ') || undefined,
    email: email, phone: tel || undefined,
    tags: [deAnuncios ? ETIQ.ads : ETIQ.org].concat(EXTRA),
    source: deAnuncios ? 'Registro Taller ADS - Semana Sueño (reserva WordPress)' : 'Registro Taller ORG - Semana Sueño (reserva WordPress)'
  };
  try {
    const r = await fetch(GHL + '/contacts/upsert', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + clave(), Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'QualivoNuria/1.0 (+https://qualivo.io)' },
      body: JSON.stringify(cuerpo)
    });
    const d = await r.json().catch(function () { return {}; });
    if (!r.ok || !d.contact) return res.status(502).json({ ok: false, error: 'No hemos podido guardar tu plaza. Inténtalo de nuevo en un minuto.' });
    // Las etiquetas de upsert se suman a las que ya tenga; por si acaso, se añaden también aparte
    await fetch(GHL + '/contacts/' + d.contact.id + '/tags', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + clave(), Version: '2021-07-28', 'Content-Type': 'application/json', 'User-Agent': 'QualivoNuria/1.0 (+https://qualivo.io)' },
      body: JSON.stringify({ tags: cuerpo.tags })
    }).catch(function () { });
    return res.status(200).json({ ok: true, a: d.contact.id });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'No hemos podido guardar tu plaza. Inténtalo de nuevo en un minuto.' });
  }
}

module.exports = handler;
