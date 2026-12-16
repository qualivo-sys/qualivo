// Relleno puntual de la pestaña AGENDAS del Excel de métricas de Nuria (hueco 11-14 dic 2026).
// Copia las filas de una hoja temporal (en el Drive de Maikel) a la primera fila libre de AGENDAS,
// saltando los emails que ya estén. Por defecto solo simula; con ?go=1 escribe.
// Protegido con un token de un solo uso (solo se guarda su hash). También lo lanza la tarea programada de Vercel
// (CRON_SECRET), que escribe sin ?go=1: como salta los emails que ya están, repetirlo no duplica nada.
const crypto = require('crypto');
const { tokenGoogle } = require('./_nuria-semana');

const ORIGEN = '1SxExEy3xbWiFR-rv1nFakJc0kAEWtmC-1Pcjcd5twQQ';
const HASH = '17c9347f6cf0b96e1de1abe15a8bf7fbadd4dfaf6b19f7be0ae3241eca30f3bf';
const PESTANA = '🟡 AGENDAS';

async function leer(t, hoja, rango) {
  const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + hoja + '/values/' + encodeURIComponent(rango), { headers: { Authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('leer ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return (await r.json()).values || [];
}

module.exports = async function (req, res) {
  const tok = String((req.headers.authorization || '').replace(/^Bearer\s+/, ''));
  const cron = !!process.env.CRON_SECRET && tok === process.env.CRON_SECRET;   // tarea programada de Vercel: escribe directamente
  if (!cron && crypto.createHash('sha256').update(tok).digest('hex') !== HASH) return res.status(401).json({ ok: false });
  const destino = process.env.NURIA_VENTAS_HOJA;
  try {
    const t = await tokenGoogle('https://www.googleapis.com/auth/spreadsheets');
    if (!t || !destino) return res.status(500).json({ ok: false, error: 'sin credenciales' });
    const origen = (await leer(t, ORIGEN, 'A2:M200')).filter(function (f) { return f[0]; });
    const actual = await leer(t, destino, PESTANA + '!A:F');
    // Clave de cada fila: el email; si no hay email, el teléfono (solo dígitos). Así repetirlo no duplica nada.
    const clave = function (f) { const e = String(f[4] || '').trim().toLowerCase(); return e || String(f[5] || '').replace(/\D/g, ''); };
    const ya = new Set(actual.map(clave).filter(Boolean));
    let ultima = 0;
    actual.forEach(function (f, i) { if (String(f[0] || '').trim()) ultima = i + 1; });
    const nuevas = origen.filter(function (f) { const k = clave(f); return k && !ya.has(k); })
      .map(function (f) { const x = f.slice(0, 13); while (x.length < 13) x.push(''); return x; });
    const desde = ultima + 1, hasta = ultima + nuevas.length;
    const salida = { ok: true, origen: origen.length, nuevas: nuevas.length, repetidas: origen.length - nuevas.length, filas: nuevas.length ? desde + '-' + hasta : null };
    if ((req.query.go !== '1' && !cron) || !nuevas.length) return res.json(Object.assign(salida, { simulado: true }));
    const rango = PESTANA + '!A' + desde + ':M' + hasta;
    const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + destino + '/values/' + encodeURIComponent(rango) + '?valueInputOption=USER_ENTERED', {
      method: 'PUT', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
      body: JSON.stringify({ range: rango, values: nuevas })
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'escribir ' + r.status + ' ' + (await r.text()).slice(0, 200) });
    return res.json(Object.assign(salida, { escrito: (await r.json()).updatedRows }));
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 300) });
  }
};
