// Nuria · SEO del blog: pasa a Yoast lo que el equipo escribe en la hoja de Google «Nuria · SEO del blog (Yoast)».
// Motivo (11-dic): en el editor de WordPress los campos de Yoast se pueden tocar pero no se guardan.
// Hoja (primera pestaña): A enlace del artículo · B frase clave · C título SEO · D meta descripción · E estado (lo escribe esto).
// Solo escribe los campos con texto; lo vacío no se toca. Si WordPress ya tiene lo mismo, no hace nada.
// Cron cada 15 min (CRON_SECRET). ?dry=1 calcula sin escribir.
// Variables: NURIA_GOOGLE_SA_JSON (cuenta de servicio con acceso de edición a la hoja), NURIA_WP_USUARIO, NURIA_WP_CLAVE_APP.

const SEMANA = require('./_nuria-semana.js');

const HOJA = '1zENge0D5xkPDp8fPqfUjz30snWVXDJd0ccR-cHMAjr8';
const WP = 'https://nuriaroure.com/wp-json/wp/v2';
const CAMPOS = [['_yoast_wpseo_focuskw', 1], ['_yoast_wpseo_title', 2], ['_yoast_wpseo_metadesc', 3]];

function cabWp() {
  const u = process.env.NURIA_WP_USUARIO, c = process.env.NURIA_WP_CLAVE_APP;
  if (!u || !c) throw new Error('Faltan NURIA_WP_USUARIO / NURIA_WP_CLAVE_APP');
  return { Authorization: 'Basic ' + Buffer.from(u + ':' + c).toString('base64'), 'User-Agent': 'QualivoNuria/1.0 (+https://qualivo.io)', 'Content-Type': 'application/json' };
}

// El servidor (Imunify) a veces devuelve HTML en vez de JSON: se reintenta
async function wp(ruta, cuerpo) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(WP + ruta, { method: cuerpo ? 'POST' : 'GET', headers: cabWp(), body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    const t = await r.text();
    try { const d = JSON.parse(t); if (!r.ok) throw new Error('WP ' + r.status + ' ' + (d.message || '')); return d; } catch (e) {
      if (/^WP /.test(e.message)) throw e;
      await new Promise(function (ok) { setTimeout(ok, 3000 * (i + 1)); });
    }
  }
  throw new Error('WordPress no responde con JSON');
}

function slugDe(enlace) {
  const s = String(enlace || '').trim();
  if (!s) return '';
  try { const p = new URL(s).pathname.split('/').filter(Boolean); return p[p.length - 1] || ''; } catch (e) { return s.replace(/^\/+|\/+$/g, '').split('/').pop(); }
}

function ahora() { return new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }

async function sincronizar(dry) {
  const t = await SEMANA.tokenGoogle('https://www.googleapis.com/auth/spreadsheets');
  if (!t) throw new Error('Sin cuenta de servicio de Google');
  const G = { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
  const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + HOJA + '/values/A2:E300', { headers: G });
  if (!r.ok) throw new Error('Hoja ' + r.status);
  const filas = (await r.json()).values || [];
  const estados = [], resumen = { filas: 0, guardados: 0, sinCambios: 0, errores: 0 };
  for (let i = 0; i < filas.length; i++) {
    const f = filas[i], slug = slugDe(f[0]);
    const quiere = {}; CAMPOS.forEach(function (c) { const v = String(f[c[1]] || '').trim(); if (v) quiere[c[0]] = v; });
    if (!slug || !Object.keys(quiere).length) { estados.push([f[4] || '']); continue; }
    resumen.filas++;
    let estado;
    try {
      let L = await wp('/posts?context=edit&slug=' + encodeURIComponent(slug) + '&status=publish,draft,pending,future,private&_fields=id,meta');
      if (!L.length) L = await wp('/pages?context=edit&slug=' + encodeURIComponent(slug) + '&_fields=id,meta').then(function (x) { return x.map(function (y) { y.pagina = true; return y; }); });
      if (!L.length) { estado = '⚠️ No encuentro el artículo: revisa el enlace'; resumen.errores++; }
      else {
        const p = L[0], meta = p.meta || {}, cambia = {};
        Object.keys(quiere).forEach(function (k) { if (String(meta[k] || '') !== quiere[k]) cambia[k] = quiere[k]; });
        if (!Object.keys(cambia).length) { estado = (String(f[4] || '').indexOf('✅') === 0 ? f[4] : '✅ En Yoast · ' + ahora()); resumen.sinCambios++; }
        else {
          if (!dry) {
            const d = await wp((p.pagina ? '/pages/' : '/posts/') + p.id, { meta: cambia });
            const mal = Object.keys(cambia).filter(function (k) { return String((d.meta || {})[k] || '') !== cambia[k]; });
            if (mal.length) throw new Error('WordPress no ha guardado ' + mal.join(', '));
          }
          estado = '✅ Guardado en Yoast · ' + ahora(); resumen.guardados++;
        }
      }
    } catch (e) { estado = '⚠️ Error: ' + String(e.message || e).slice(0, 80); resumen.errores++; }
    estados.push([estado]);
  }
  if (!dry && estados.length) {
    await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + HOJA + '/values/E2:E' + (estados.length + 1) + '?valueInputOption=RAW', { method: 'PUT', headers: G, body: JSON.stringify({ values: estados }) });
  }
  return resumen;
}

async function handler(req, res) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || String(req.headers.authorization || '') !== 'Bearer ' + secreto) return res.status(401).json({ ok: false, error: 'unauthorized' });
  try {
    const dry = String((req.query && req.query.dry) || '') === '1';
    return res.status(200).json(Object.assign({ ok: true, dry: dry }, await sincronizar(dry)));
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 200) });
  }
}

module.exports = handler;
module.exports.sincronizar = sincronizar;
