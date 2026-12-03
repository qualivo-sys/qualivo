// Intelligence de Nuria · reproducciones del replay del directo («El Círculo · La vuelta — en directo… AAAA-MM-DD») en Vimeo.
// Con NURIA_VIMEO_TOKEN (token de solo lectura en Vercel) lee Vimeo en directo; sin él, usa la última foto guardada
// (api/_nuria-vimeo-foto.json). Solo recuentos.
const FOTO = require('./_nuria-vimeo-foto.json');

async function replays() {
  const token = process.env.NURIA_VIMEO_TOKEN;
  if (!token) return { fuente: 'foto', fecha: FOTO.fecha, replays: FOTO.replays };
  const out = {};
  let url = 'https://api.vimeo.com/me/videos?per_page=100&sort=date&query=' + encodeURIComponent('La vuelta') + '&fields=name,stats.plays';
  for (let i = 0; url && i < 5; i++) {
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.vimeo.*+json;version=3.4' } });
    if (!r.ok) return { fuente: 'foto', fecha: FOTO.fecha, replays: FOTO.replays };
    const d = await r.json();
    (d.data || []).forEach(function (v) {
      const m = /(\d{4}-\d{2}-\d{2})/.exec(v.name || '');
      if (m && /vuelta/i.test(v.name)) out[m[1]] = (out[m[1]] || 0) + Number((v.stats && v.stats.plays) || 0);
    });
    url = d.paging && d.paging.next ? 'https://api.vimeo.com' + d.paging.next : null;
  }
  return { fuente: 'vimeo', fecha: new Date().toISOString(), replays: out };
}

module.exports = { replays: replays };
