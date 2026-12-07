// Intelligence de Nuria · visualizaciones de las clases (Presto Player en WordPress).
// Lee la analítica de Presto por la API REST de WordPress (solo lectura):
//   /wp-json/presto-player/v1/analytics/views y /watch-time, por día.
// Hoy Presto no sabe quién ve cada clase (la gente no inicia sesión): solo totales por día.
// Variables: NURIA_WP_USUARIO, NURIA_WP_CLAVE_APP (contraseña de aplicación).

const WP = 'https://nuriaroure.com/wp-json/presto-player/v1/';

async function leer(ruta, desde, hasta) {
  const u = process.env.NURIA_WP_USUARIO, c = process.env.NURIA_WP_CLAVE_APP;
  if (!u || !c) return null;
  const q = new URLSearchParams({ start: desde + 'T00:00:00', end: hasta + 'T23:59:59' });
  const ctl = new AbortController();
  const t = setTimeout(function () { ctl.abort(); }, 90000);   // la web de Nuria responde lento
  try {
    const r = await fetch(WP + ruta + '?' + q, { headers: { Authorization: 'Basic ' + Buffer.from(u + ':' + c).toString('base64'), 'User-Agent': 'QualivoIntelligence/1.0 (+https://qualivo.io)' }, signal: ctl.signal });
    if (!r.ok) throw new Error('Presto ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function clases(desde, hasta) {
  const [vistas, tiempo] = await Promise.all([leer('analytics/views', desde, hasta), leer('analytics/watch-time', desde, hasta)]);
  if (!vistas) return null;
  const dias = {};
  (vistas || []).forEach(function (x) { const d = String(x.date_time || '').slice(0, 10); if (d) dias[d] = { dia: d, vistas: Number(x.total || 0), segundos: 0 }; });
  ((tiempo && tiempo.data) || []).forEach(function (x) { const d = String(x.date_time || '').slice(0, 10); if (!d) return; dias[d] = dias[d] || { dia: d, vistas: 0, segundos: 0 }; dias[d].segundos = Number(x.total || 0); });
  return { desde: desde, hasta: hasta, mediaSegundos: tiempo ? Number(tiempo.average || 0) : null, dias: Object.keys(dias).sort().map(function (k) { return dias[k]; }) };
}


// Reproducciones y tiempo medio de CADA vídeo (clase 1, clase 2, audio del domingo…) en un periodo.
function aNum(t) { const m = /([\d.,]+)/.exec(String(t || '')); return m ? Number(m[1].replace(/[.,]/g, '')) : 0; }
function aSeg(t) { let s = 0; String(t || '').replace(/(\d+)\s*(hour|minute|second)/g, function (_, n, u) { s += Number(n) * (u === 'hour' ? 3600 : u === 'minute' ? 60 : 1); }); return s; }
// Las llamadas a Presto van en fila (una cada vez) y se guardan 15 min: el cortafuegos de la web corta si llegan varias a la vez.
let cola = Promise.resolve();
const memo = {};
function porVideo(desde, hasta) {
  const k = desde + '|' + hasta;
  if (memo[k] && Date.now() - memo[k].t < 900000) return memo[k].p;
  const p = cola.then(function () { return porVideoDirecto(desde, hasta); });
  cola = p.catch(function () {}).then(function () { return new Promise(function (ok) { setTimeout(ok, 300); }); });
  memo[k] = { t: Date.now(), p: p };
  p.catch(function () { delete memo[k]; });
  return p;
}
async function porVideoDirecto(desde, hasta) {
  const u = process.env.NURIA_WP_USUARIO, c = process.env.NURIA_WP_CLAVE_APP;
  if (!u || !c) return null;
  const q = new URLSearchParams({ start: desde + 'T00:00:00', end: hasta + 'T23:59:59', per_page: '30' });
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, 90000);
  try {
    // El cortafuegos de la web (Imunify) a veces responde una página HTML en vez del JSON: se reintenta dos veces
    let datos = null;
    for (let i = 0; i < 3 && !datos; i++) {
      if (i) await new Promise(function (ok) { setTimeout(ok, 2500 * i); });
      const r = await fetch(WP + 'analytics/top-videos?' + q, { headers: { Authorization: 'Basic ' + Buffer.from(u + ':' + c).toString('base64'), 'User-Agent': 'QualivoIntelligence/1.0 (+https://qualivo.io)' }, signal: ctl.signal });
      if (!r.ok) throw new Error('Presto ' + r.status);
      try { datos = JSON.parse(await r.text()); } catch (e) { datos = null; }
    }
    if (!Array.isArray(datos)) throw new Error('Presto sin JSON');
    return datos.map(function (x) {
      const st = {}; (x.stats || []).forEach(function (k) { st[k.id] = k.data; });
      return { titulo: String((x.video || {}).title || '').replace(/\.(mp4|mp3|mov)$/i, ''), vistas: aNum(st.views_count), mediaSegundos: aSeg(st.average_duration) };
    }).filter(function (v) { return v.vistas > 0; });
  } finally { clearTimeout(t); }
}

module.exports = { clases: clases, porVideo: porVideo };
