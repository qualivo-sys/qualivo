// Marín Clínica Dental: agenda de PRIMERAS VISITAS del panel privado (?accion=agenda). Solo lectura.
// Junta, por sede, (a) las citas de los calendarios de GHL de esa subcuenta (si los hay) y (b) los contactos con
// los campos fecha_cita / hora_cita rellenos (así apunta recepción la primera visita; la agenda clínica completa
// está en Cliniwin). Quita duplicados: mismo contacto y mismo día (gana la del calendario, que trae la hora exacta).
// Nunca devuelve teléfonos ni emails: el nombre sale como «Nombre I.».

const ZONA = 'Europe/Madrid';
const SEDES = { patraix: 'Patraix', torrent: 'Torrent' };

function partesMadrid(ms) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
  const v = {}; p.forEach(function (x) { v[x.type] = x.value; });
  return { dia: v.year + '-' + v.month + '-' + v.day, hora: v.hour + ':' + v.minute };
}
function hoyMadrid(ahora) { return partesMadrid(ahora).dia; }
function sumarDias(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
// Medianoche de ese día en Madrid, en ms
function inicioDia(iso) {
  const base = Date.parse(iso + 'T00:00:00Z');
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, hour: '2-digit', hourCycle: 'h23' }).format(new Date(base)));
  return base - h * 3600000;
}

// fecha_cita: «2026-12-20», «20/12/2026», «20-12-26» o una marca de tiempo en ms (GHL guarda así los campos de fecha)
function diaDeCampo(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return null;
  let m;
  if (/^\d{10,13}$/.test(s)) return partesMadrid(Number(s.length === 10 ? s + '000' : s)).dia;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  const t = Date.parse(s);
  return isNaN(t) ? null : partesMadrid(t).dia;
}
// hora_cita: «17:30», «9.15», «17h», «17:30h», «5:30 pm»
function horaDeCampo(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  const m = s.match(/^(\d{1,2})(?:[:.h](\d{2}))?\s*h?\s*(am|pm)?/);
  if (!m) return '';
  let h = Number(m[1]); const mi = m[2] ? Number(m[2]) : 0;
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  if (h > 23 || mi > 59) return '';
  return ('0' + h).slice(-2) + ':' + ('0' + mi).slice(-2);
}
function estadoDe(tags, estadoCal) {
  if (tags.indexOf('no-vino') >= 0 || /noshow|no_show|no-show/.test(estadoCal || '')) return 'no vino';
  if (/cancel/.test(estadoCal || '')) return 'cancelada';
  if (tags.indexOf('cita-confirmada') >= 0 || estadoCal === 'confirmed') return 'confirmada';
  return 'sin confirmar';
}

// G: api/_dentalmarin-ghl.js; tablero: el del panel (contactos de las dos sedes); desde: 'YYYY-MM-DD' (Madrid)
async function leerAgenda(G, tablero, desde, dias, ahora) {
  ahora = ahora || Date.now();
  const hoy = hoyMadrid(ahora);
  desde = /^\d{4}-\d{2}-\d{2}$/.test(String(desde || '')) ? desde : hoy;
  dias = Math.max(1, Math.min(31, Number(dias) || 14));
  const hasta = sumarDias(desde, dias); // exclusivo
  const desdeMs = inicioDia(desde), hastaMs = inicioDia(hasta);
  const porContacto = {}; // sede:contacto → datos del tablero
  (tablero.contactos || []).forEach(function (r) { if (r.contacto) { const k = r.sede + ':' + r.contacto; if (!porContacto[k] || r.etapa >= 0) porContacto[k] = r; } });
  const citas = {}, avisos = [];
  function poner(c) {
    const k = c.sede + ':' + (c.contacto || c.id) + ':' + c.dia;
    const ya = citas[k];
    if (!ya) { citas[k] = c; return; }
    // Duplicado: gana el calendario (hora exacta); se juntan lo que diga cada fuente
    const cal = ya.fuente === 'calendario' ? ya : c, otra = ya.fuente === 'calendario' ? c : ya;
    citas[k] = Object.assign({}, otra, cal, { hora: cal.hora || otra.hora, tratamiento: cal.tratamiento || otra.tratamiento, trato: cal.trato || otra.trato, fuente: 'ambas',
      estado: [cal.estado, otra.estado].indexOf('no vino') >= 0 ? 'no vino' : [cal.estado, otra.estado].indexOf('cancelada') >= 0 ? 'cancelada' : [cal.estado, otra.estado].indexOf('confirmada') >= 0 ? 'confirmada' : 'sin confirmar' });
  }
  function base(r, sede) {
    const tg = (r && r.etiquetas) || [];
    return { sede: sede, sedeNombre: SEDES[sede], contacto: r && r.contacto || null, trato: r && r.etapa >= 0 ? r.id : null, n: r ? r.n : 'Sin nombre', tratamiento: (r && r.campos && r.campos.tratamiento) || '', anuncio: tg.indexOf('origen-meta') >= 0, prueba: !!(r && r.prueba), etiquetas: tg };
  }
  // (b) campos de la ficha
  Object.keys(porContacto).forEach(function (k) {
    const r = porContacto[k], f = r.campos || {};
    const dia = diaDeCampo(f.fecha_cita);
    if (!dia || dia < desde || dia >= hasta) return;
    poner(Object.assign(base(r, r.sede), { id: 'f-' + k, dia: dia, hora: horaDeCampo(f.hora_cita), estado: estadoDe(r.etiquetas || [], ''), fuente: 'ficha' }));
  });
  // (a) calendarios de cada sede
  const sedes = G.sedesConfiguradas();
  await Promise.all(sedes.map(async function (s) {
    let lista = [];
    try { lista = await G.leerCitasCalendario(s, desdeMs, hastaMs); }
    catch (e) { console.error('[dentalmarin-agenda] calendarios', s, e.message); avisos.push('No se han podido leer los calendarios de ' + SEDES[s] + (/→ 40[13]/.test(e.message) ? ' (la integración de GHL no tiene permiso de calendarios).' : '.')); return; }
    for (const ev of lista) {
      let r = ev.contacto ? porContacto[s + ':' + ev.contacto] : null;
      if (!r && ev.contacto) { try { r = Object.assign({ contacto: ev.contacto, etapa: -1, id: null }, await G.fichaCorta(s, ev.contacto)); } catch (e) { r = null; } }
      const p = partesMadrid(ev.inicio);
      const b = base(r, s);
      poner(Object.assign(b, { id: 'c-' + ev.id, dia: p.dia, hora: p.hora, estado: estadoDe(b.etiquetas, ev.estado), fuente: 'calendario', calendario: ev.calendario, n: r ? b.n : (ev.titulo || 'Cita sin contacto') }));
    }
  }));
  const lista = Object.keys(citas).map(function (k) { const c = citas[k]; delete c.etiquetas; return c; })
    .sort(function (a, b) { return a.dia.localeCompare(b.dia) || (a.hora || '99').localeCompare(b.hora || '99') || a.n.localeCompare(b.n, 'es'); });
  return { generado: ahora, hoy: hoy, desde: desde, dias: dias, zona: ZONA, citas: lista, avisos: avisos };
}

module.exports = { leerAgenda: leerAgenda, _interno: { diaDeCampo: diaDeCampo, horaDeCampo: horaDeCampo, estadoDe: estadoDe, inicioDia: inicioDia, hoyMadrid: hoyMadrid, sumarDias: sumarDias } };
