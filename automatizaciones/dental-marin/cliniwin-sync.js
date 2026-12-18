#!/usr/bin/env node
/*
 * Marín · Sincronización Cliniwin → CRM (GHL), lead a lead.
 *
 * Para cada lead de anuncios (etiqueta origen-meta, sin «prueba») de la sede:
 *   1. Busca su móvil (o teléfono) en Cliniwin → Listados → Pacientes, con el usuario QUALIVO (nivel limitado).
 *   2. Si tiene ficha creada el día que entró como lead o después → trato a «Cita agendada» (etiqueta cita-cliniwin).
 *      Si la ficha es anterior → ya era paciente (etiqueta ya-paciente) y no se mueve.
 *   3. Si tiene «F.1.V.» (primera visita) a partir de ese día → «Vino a primera visita» (etiqueta vino).
 *   4. Presupuestos (Listados → Presupuestos, últimos N días) de esos códigos → importe, estado y
 *      «Presupuesto entregado» / «Aceptado» (etiquetas presupuesto-pendiente / aceptado).
 * Los tratos solo avanzan, nunca retroceden. No crea contactos. De Cliniwin solo se leen código, fechas,
 * importe y aceptado: ni nombres, ni DNI, ni dirección, ni historia clínica. No se guarda ningún archivo.
 *
 *   node cliniwin-sync.js --sede torrent              # vista previa (no escribe)
 *   node cliniwin-sync.js --sede torrent --aplicar    # escribe en el CRM
 *
 * Variables: CLINIWIN_<SEDE>_URL, CLINIWIN_<SEDE>_USUARIO, CLINIWIN_<SEDE>_CLAVE y, de GHL,
 *   patraix: DENTALMARIN_GHL_API_KEY + DENTALMARIN_GHL_LOCATION_ID
 *   torrent: DENTALMARIN_TORRENT_GHL_API_KEY + DENTALMARIN_TORRENT_GHL_LOCATION_ID
 */
const API = 'https://services.leadconnectorhq.com';
const QUALIVO = 'bHGMuZEGUESZmVoNv9HT';
const ETAPAS = ['petición nueva', 'contactado', 'cita agendada', 'vino a primera visita', 'presupuesto entregado', 'aceptado'];
const DIA = 86400000;

function args() {
  const a = process.argv.slice(2), o = { dias: 120 };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--sede') o.sede = a[++i];
    else if (a[i] === '--aplicar') o.aplicar = true;
    else if (a[i] === '--dias') o.dias = Number(a[++i]);
    else if (a[i] === '--sin-presupuestos') o.sinPresupuestos = true;
    else if (a[i] === '--silencioso') o.silencioso = true; // solo totales (para registros de tareas programadas)
    else { console.error('Argumento desconocido: ' + a[i]); process.exit(2); }
  }
  if (['patraix', 'torrent'].indexOf(o.sede) < 0) { console.error('Falta --sede patraix|torrent'); process.exit(2); }
  return o;
}
const env = function (k) { const v = process.env[k]; if (!v) { console.error('Falta la variable ' + k); process.exit(2); } return v; };
const telNorm = function (v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.indexOf('0034') === 0) d = d.slice(4);
  if (d.indexOf('34') === 0 && d.length === 11) d = d.slice(2);
  return /^[6789]\d{8}$/.test(d) ? d : null;
};
// «18/12/2026» o «18/12/2026 10:30» → ms (hora de Madrid aproximada, solo para comparar días)
const fechaMs = function (v) {
  const m = String(v || '').match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
  if (!m) return null;
  const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return Date.UTC(y, Number(m[2]) - 1, Number(m[1]));
};
const iso = function (ms) { return ms ? new Date(ms).toISOString().slice(0, 10) : ''; };
const importe = function (v) {
  let s = String(v || '').replace(/[^\d,.-]/g, '');
  if (!s) return null;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s); return isFinite(n) ? Math.round(n * 100) / 100 : null;
};
const si = function (v) { return /^(s[ií]|x|1|true|aceptado)$/i.test(String(v || '').trim()); };

// ---------------- GHL ----------------
function ghlCliente(token) {
  return async function ghl(metodo, ruta, cuerpo) {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(API + ruta, { method: metodo, headers: { Authorization: 'Bearer ' + token, Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
      if (r.status === 429 || r.status >= 500) { await new Promise(function (ok) { setTimeout(ok, 2000 * (i + 1)); }); continue; }
      const t = await r.text();
      if (!r.ok) throw new Error('GHL ' + metodo + ' ' + ruta.split('?')[0] + ' → ' + r.status + ' ' + t.slice(0, 200));
      return t ? JSON.parse(t) : {};
    }
    throw new Error('GHL ' + metodo + ' ' + ruta.split('?')[0] + ': sin respuesta');
  };
}
async function leadsDeAnuncios(ghl, loc) {
  const out = [];
  for (let page = 1; page < 50; page++) {
    const r = await ghl('POST', '/contacts/search', { locationId: loc, pageLimit: 100, page: page });
    const lote = r.contacts || [];
    lote.forEach(function (c) {
      const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase(); });
      if (tags.indexOf('origen-meta') < 0 || tags.indexOf('prueba') >= 0 || /prueba/i.test((c.firstName || '') + ' ' + (c.lastName || ''))) return;
      out.push({ id: c.id, tel: telNorm(c.phone), alta: Date.parse(c.dateAdded) || null, tags: tags, campos: c.customFields || [] });
    });
    if (lote.length < 100) break;
  }
  return out;
}

// ---------------- Cliniwin ----------------
async function cliniwin(sede) {
  const S = sede.toUpperCase();
  const URL = env('CLINIWIN_' + S + '_URL').replace(/\/+$/, ''), U = env('CLINIWIN_' + S + '_USUARIO'), P = env('CLINIWIN_' + S + '_CLAVE');
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const ctx = await b.newContext({ locale: 'es-ES', timezoneId: 'Europe/Madrid', viewport: { width: 1400, height: 900 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  const alertas = function (pg) { pg.on('dialog', function (d) { d.accept().catch(function () {}); }); };
  alertas(p); ctx.on('page', alertas);
  await p.goto(URL + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.fill('#aLoginUsuario_UserName', U); await p.fill('#aLoginUsuario_Password', P);
  await Promise.all([p.waitForLoadState('domcontentloaded'), p.click('#aLoginUsuario_LoginButton')]);
  await p.waitForTimeout(4000);
  const otra = await p.$('#btnAcceptUsuCon'); if (otra && await otra.isVisible()) { await otra.click(); await p.waitForTimeout(4000); }
  const login = await p.$('#aLoginUsuario_UserName');
  if (login && await login.isVisible()) {
    // Mensaje que enseña Cliniwin en la pantalla de entrada (sin datos de pacientes: aún no se ha entrado)
    const msg = await p.evaluate(function () {
      const vis = function (x) { return x.offsetParent && (x.innerText || '').trim(); };
      const cand = Array.prototype.filter.call(document.querySelectorAll('span,div,p,label,td,li'), function (x) { return vis(x) && x.children.length === 0 && /incorrect|inv[aá]lid|bloque|no existe|error|intentos|caduc|horario|acceso|c[oó]digo|verific|sesi[oó]n/i.test(x.innerText); });
      return cand.map(function (x) { return x.innerText.trim().replace(/\s+/g, ' ').slice(0, 120); }).slice(0, 3).join(' | ');
    }).catch(function () { return ''; });
    const pista = 'usuario de ' + U.length + ' caracteres, contraseña de ' + P.length + ' caracteres' + (/^\s|\s$/.test(P) ? ' (¡con espacios al principio o al final!)' : '');
    throw new Error('Cliniwin: no se ha podido entrar · ' + (msg || 'sin mensaje en pantalla') + ' · ' + pista);
  }
  async function abrir(id) {
    const nueva = ctx.waitForEvent('page', { timeout: 20000 }).catch(function () { return null; });
    await p.evaluate(function (i) { const e = document.getElementById(i); if (!e) throw new Error('Cliniwin: no existe ' + i); e.click(); if (window.jQuery) window.jQuery(e).trigger('click'); }, id);
    const q = await nueva; if (!q) throw new Error('Cliniwin: ' + id + ' no ha abierto su ventana');
    await q.waitForLoadState('domcontentloaded'); await q.waitForTimeout(3000); q.setDefaultTimeout(30000);
    return q;
  }
  // Lee de la tabla visible SOLO las columnas pedidas (por nombre de cabecera)
  async function filas(q, cols, filtro) {
    return q.evaluate(function (a) {
      const t = document.getElementById('aTablaConsulta');
      // Cliniwin pinta las cabeceras en otra tabla (scroll de DataTables): se leen de ahí o de la configuración de columnas
      const limpia = function (h) { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').trim(); };
      let ths = Array.prototype.map.call(t.querySelectorAll('thead tr:last-child th'), function (x) { return (x.textContent || '').trim(); });
      if (!ths.some(Boolean)) {
        const cab = document.querySelector('#aTablaConsulta_wrapper .dataTables_scrollHead thead tr:last-child');
        if (cab) ths = Array.prototype.map.call(cab.children, function (x) { return (x.textContent || '').trim(); });
      }
      if (!ths.some(Boolean) && window.jQuery && window.jQuery.fn.dataTable) {
        try { ths = window.jQuery(t).dataTable().fnSettings().aoColumns.map(function (c) { return limpia(c.sTitle); }); } catch (e) {}
      }
      const idx = {}; a.cols.forEach(function (c) { idx[c] = ths.indexOf(c); });
      const out = [];
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        if (tr.cells.length < 2) return;
        const o = {}; a.cols.forEach(function (c) { const i = idx[c]; o[c] = i >= 0 && tr.cells[i] ? tr.cells[i].innerText.trim() : ''; });
        if (!a.filtro || a.filtro.indexOf(o[a.campoFiltro]) >= 0) out.push(o);
      });
      return out;
    }, { cols: cols, filtro: filtro ? filtro.lista : null, campoFiltro: filtro ? filtro.campo : null });
  }
  let pac = null;
  return {
    async paciente(tel) {
      if (!pac) pac = await abrir('aDivBtnListadosPacientes');
      for (const campo of ['movil', 'telefono']) {
        await pac.selectOption('#aSelectFiltroCampo', campo);
        await pac.fill('#aTbFiltroValor', tel);
        await pac.click('#pdivLupaRealizarBusqueda');
        await pac.waitForTimeout(3500);
        const f = (await filas(pac, ['Código', 'Teléfono', 'Móvil', 'Fecha alta', 'F.1.V.', 'F.U.V.']))
          .filter(function (x) { return telNorm(x['Móvil']) === tel || telNorm(x['Teléfono']) === tel; });
        if (f.length) return f;
      }
      return [];
    },
    async presupuestos(codigos, dias) {
      if (!codigos.length) return [];
      const q = await abrir('aDivBtnListadoPresupuestos');
      const hoy = new Date(), desde = new Date(hoy.getTime() - dias * DIA);
      const dd = function (d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
      await q.selectOption('#aSelectFiltroTipoFecha', '1').catch(function () {});
      await q.fill('#aTbFiltroFechaRangoDesde', dd(desde)); await q.dispatchEvent('#aTbFiltroFechaRangoDesde', 'change');
      await q.fill('#aTbFiltroFechaRangoHasta', dd(hoy)); await q.dispatchEvent('#aTbFiltroFechaRangoHasta', 'change');
      await q.click('#pdivLupaRealizarBusqueda');
      await q.waitForTimeout(6000);
      await q.selectOption('select[name="aTablaConsulta_length"]', '1000').catch(function () {});
      await q.waitForTimeout(3000);
      this.vistos = await q.$$eval('#aTablaConsulta tbody tr', function (xs) { return xs.filter(function (x) { return x.cells.length > 1; }).length; });
      const out = [];
      for (let pag = 0; pag < 20; pag++) {
        (await filas(q, ['Fecha', 'Código', 'Total', 'Aceptado', 'Fecha Aceptado'], { campo: 'Código', lista: codigos })).forEach(function (x) { out.push(x); });
        const sig = await q.$('#aTablaConsulta_next:not(.disabled):not(.ui-state-disabled)');
        if (!sig) break;
        await sig.click(); await q.waitForTimeout(3000);
      }
      return out;
    },
    async cerrar() { await b.close(); }
  };
}

// ---------------- Principal ----------------
async function main() {
  const o = args();
  const tok = o.sede === 'torrent' ? env('DENTALMARIN_TORRENT_GHL_API_KEY') : env('DENTALMARIN_GHL_API_KEY');
  const loc = o.sede === 'torrent' ? env('DENTALMARIN_TORRENT_GHL_LOCATION_ID') : env('DENTALMARIN_GHL_LOCATION_ID');
  if (loc === QUALIVO) { console.error('Esa es la subcuenta de Qualivo: no se toca.'); process.exit(2); }
  const ghl = ghlCliente(tok);

  const campos = {};
  ((await ghl('GET', '/locations/' + loc + '/customFields')).customFields || []).forEach(function (c) { campos[String(c.fieldKey || '').split('.').pop()] = c.id; });
  const pipes = (await ghl('GET', '/opportunities/pipelines?locationId=' + loc)).pipelines || [];
  const pipe = pipes.filter(function (p) { return /^Marín/i.test(p.name); })[0] || pipes[0];
  if (!pipe) throw new Error('La subcuenta no tiene embudo');
  const etapaId = {}, orden = pipe.stages.map(function (s) { return s.id; });
  pipe.stages.forEach(function (s) { etapaId[s.name.trim().toLowerCase()] = s.id; });

  const leads = await leadsDeAnuncios(ghl, loc);
  console.log(o.sede + ': ' + leads.length + ' leads de anuncios en el CRM (' + leads.filter(function (l) { return l.tel; }).length + ' con móvil válido).');
  const cw = await cliniwin(o.sede);
  const plan = [];
  try {
    for (const l of leads) {
      if (!l.tel) continue;
      const f = await cw.paciente(l.tel);
      if (!f.length) continue;
      const x = f[0];
      const alta = fechaMs(x['Fecha alta']), f1v = fechaMs(x['F.1.V.']), diaLead = l.alta ? Math.floor(l.alta / DIA) * DIA : null;
      const p = { lead: l, codigo: x['Código'], campos: { id_clinic: x['Código'] }, tags: ['ficha-cliniwin'], etapa: null };
      if (diaLead && alta && alta < diaLead - DIA) { p.tags.push('ya-paciente'); p.nota = 'ya era paciente (ficha de ' + iso(alta) + ')'; }
      else { p.tags.push('cita-cliniwin'); p.etapa = 'cita agendada'; p.nota = 'ficha nueva ' + iso(alta); }
      if (f1v && (!diaLead || f1v >= diaLead - DIA)) { p.tags.push('vino'); p.etapa = 'vino a primera visita'; p.nota += ' · vino el ' + iso(f1v); }
      plan.push(p);
    }
    if (!o.sinPresupuestos) {
      const porCod = {}; plan.forEach(function (p) { if (p.codigo) porCod[p.codigo] = p; });
      const pres = await cw.presupuestos(Object.keys(porCod), o.dias);
      pres.forEach(function (r) {
        const p = porCod[r['Código']]; if (!p) return;
        const ok = si(r['Aceptado']), imp = importe(r['Total']);
        const prev = p.campos.importe_presupuesto;
        if (prev != null && !ok && p.campos.estado_presupuesto === 'Aceptado') return; // ya hay uno aceptado
        p.campos.importe_presupuesto = imp != null ? imp : prev;
        p.campos.fecha_presupuesto = iso(fechaMs(r['Fecha']));
        p.campos.estado_presupuesto = ok ? 'Aceptado' : 'Pendiente';
        p.tags = p.tags.filter(function (t) { return t !== 'presupuesto-pendiente'; }).concat(ok ? ['aceptado'] : ['presupuesto-pendiente']);
        p.etapa = ok ? 'aceptado' : (ETAPAS.indexOf(p.etapa) < ETAPAS.indexOf('presupuesto entregado') ? 'presupuesto entregado' : p.etapa);
        p.nota += ' · presupuesto ' + (imp != null ? imp + ' €' : '') + (ok ? ' aceptado' : '');
      });
    }
  } finally { await cw.cerrar(); }

  let escritos = 0;
  for (const p of plan) {
    // Sin nombres ni teléfonos en pantalla: solo el id del contacto de GHL
    const ops = (await ghl('GET', '/opportunities/search?location_id=' + loc + '&pipeline_id=' + pipe.id + '&contact_id=' + p.lead.id)).opportunities || [];
    const op = ops.filter(function (x) { return x.status === 'open'; })[0] || ops[0];
    const actual = op ? orden.indexOf(op.pipelineStageId) : -1, destino = p.etapa ? orden.indexOf(etapaId[p.etapa]) : -1;
    const mover = op && destino > actual && op.status === 'open';
    const tagsNuevas = p.tags.filter(function (t) { return p.lead.tags.indexOf(t) < 0; });
    const yaCampos = {}; p.lead.campos.forEach(function (c) { yaCampos[c.id] = String(c.value != null ? c.value : ''); });
    // Comparación tolerante: fechas (texto o milisegundos) por día, importes por número
    const igual = function (ya, nuevo) {
      if (ya == null || ya === '') return false;
      const n = String(nuevo), y = String(ya);
      if (/^\d{4}-\d{2}-\d{2}$/.test(n)) { const d = /^\d{11,13}$/.test(y) ? new Date(Number(y)).toISOString().slice(0, 10) : y.slice(0, 10); return d === n; }
      if (typeof nuevo === 'number') return Math.abs(Number(y) - nuevo) < 0.005;
      return y === n;
    };
    const cf = Object.keys(p.campos).filter(function (k) { return campos[k] && p.campos[k] != null && p.campos[k] !== '' && !igual(yaCampos[campos[k]], p.campos[k]); })
      .map(function (k) { return { id: campos[k], field_value: p.campos[k] }; });
    if (!mover && !tagsNuevas.length && !cf.length) continue;
    if (!o.silencioso) console.log((o.aplicar ? '+ ' : '· haría: ') + 'contacto ' + p.lead.id + ': ' + p.nota + (mover ? ' → etapa «' + pipe.stages[destino].name + '»' : '') + (tagsNuevas.length ? ' · etiquetas ' + tagsNuevas.join(',') : '') + (cf.length ? ' · ' + cf.length + ' campos' : ''));
    if (o.aplicar) {
      if (cf.length) await ghl('PUT', '/contacts/' + p.lead.id, { customFields: cf });
      if (tagsNuevas.length) await ghl('POST', '/contacts/' + p.lead.id + '/tags', { tags: tagsNuevas });
      if (mover) await ghl('PUT', '/opportunities/' + op.id, { pipelineStageId: orden[destino] });
    }
    escritos++;
  }
  console.log(plan.length + ' leads encontrados en Cliniwin · ' + escritos + ' con cambios ' + (o.aplicar ? 'aplicados' : '(vista previa: no se ha escrito nada)') + '.');
  parte({ ok: true, leads: leads.length, enCliniwin: plan.length, cambios: escritos, aplicado: !!o.aplicar });
}
// Parte de la ejecución (sin datos de pacientes) para revisarlo sin acceso a Actions
function parte(x) {
  const f = process.env.PARTE_JSON; if (!f) return;
  const o = Object.assign({ sede: (process.argv[process.argv.indexOf('--sede') + 1] || ''), cuando: new Date().toISOString() }, x);
  try { require('fs').writeFileSync(f, JSON.stringify(o, null, 2)); } catch (e) {}
}
if (require.main === module) main().catch(function (e) { const m = String(e.message || e).split('\n')[0]; parte({ ok: false, error: m }); console.error('✘ ' + m); process.exit(1); });
module.exports = { cliniwin: cliniwin, telNorm: telNorm, fechaMs: fechaMs, importe: importe };
