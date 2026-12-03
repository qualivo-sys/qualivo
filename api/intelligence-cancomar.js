// Intelligence privado de CANCOMAR: su embudo «CANCOMAR · Formación marítima» leído en directo de su subcuenta de GHL.
// Página: qualivo.io/intelligence/?cuenta=cancomar
//
//   POST /api/intelligence-cancomar/?accion=entrar   { clave }  → cookie de sesión
//   POST /api/intelligence-cancomar/?accion=salir               → borra la cookie
//   GET  /api/intelligence-cancomar/?accion=tablero[&fresco=1]  → interesados y su etapa (401 sin sesión)
//
// Variables: INTELLIGENCE_CLAVE_CANCOMAR (contraseña de la página) · CANCOMAR_GHL_API_KEY + CANCOMAR_GHL_LOCATION_ID
// Reglas: SOLO LECTURA (solo GET en GHL). Nunca teléfonos ni emails al navegador; el nombre, como «Nombre I.».

const S = require('./_intel-sesion.js').crear({ cookie: 'qi_cancomar', env: 'INTELLIGENCE_CLAVE_CANCOMAR', sal: 'cancomar-intelligence|' });
const G = require('./_cancomar-ghl.js');

const CACHE_MS = 60000;
let cache = null;

function cuerpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const accion = String((req.query && req.query.accion) || '');
  if (!S.configurada()) return res.status(503).json({ error: 'Falta INTELLIGENCE_CLAVE_CANCOMAR en Vercel.' });
  if (req.method === 'POST' && accion === 'entrar') {
    const ip = S.ipDe(req);
    if (S.bloqueada(ip)) return res.status(429).json({ error: 'Demasiados intentos. Prueba dentro de 15 minutos.' });
    if (!S.claveCorrecta(String(cuerpo(req).clave || '').slice(0, 200))) { S.fallo(ip); return res.status(401).json({ error: 'Contraseña incorrecta.' }); }
    res.setHeader('Set-Cookie', S.cookieSesion());
    return res.status(200).json({ ok: true });
  }
  if (req.method === 'POST' && accion === 'salir') { res.setHeader('Set-Cookie', S.cookieBorrar()); return res.status(200).json({ ok: true }); }
  if (!S.valida(req)) return res.status(401).json({ error: 'Sin sesión.' });
  if (!G.configurada()) return res.status(503).json({ error: 'Falta conectar la subcuenta de GHL (CANCOMAR_GHL_API_KEY y CANCOMAR_GHL_LOCATION_ID).' });
  try {
    const fresco = req.query && req.query.fresco === '1';
    if (!cache || fresco || Date.now() - cache.t > CACHE_MS) cache = { t: Date.now(), d: await G.leerTablero() };
    return res.status(200).json(cache.d);
  } catch (e) {
    console.error('[intel-cancomar]', e.message);
    return res.status(502).json({ error: 'No se han podido leer los datos de GHL. Prueba otra vez en un momento.' });
  }
};
