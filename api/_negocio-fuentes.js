// Panel de negocio · fuentes de la sección 8 (3-dic): Notion, Todoist y Quipu.
// SOLO LECTURA: todo es GET (o POST de consulta en Notion, que no escribe nada).
// Sin su variable, cada fuente devuelve { sinConexion: true, falta: 'VARIABLE' } y la pantalla
// enseña «sin dato» (nunca 0). Nada de datos en el código: solo identificadores de bases.
//
// Variables (Vercel, Preview de la rama; las pone Maikel):
//   NOTION_TOKEN        integración interna «Qualivo · Panel», solo «Read content», compartida
//                       solo con: Clientes, Parte diario de clientes y agentes, Reuniones (Weekly)
//                       y la bandeja de Content Lab.
//   TODOIST_API_TOKEN   token de Todoist (el panel solo hace GET).
//   QUIPU_APP_ID, QUIPU_APP_SECRET, QUIPU_OWNER_SLUG  (api/_quipu.js; el panel solo hace GET).

const C = require('./_negocio-comun.js');

// Bases de Notion (identificadores, no datos). Se pueden cambiar sin tocar código.
const NOTION = {
  clientes: process.env.NOTION_DB_CLIENTES || '800c5da76aff479f815ab365ee92b049',
  partes: process.env.NOTION_DB_PARTES || '7903f00938ce4bef99431d4fdb858157',
  reuniones: process.env.NOTION_DB_REUNIONES || 'd9193698ae8447038ee4cc83119978d7',
  contentLab: process.env.NOTION_PAGINA_CONTENT_LAB || '41b56e1ad6ed8142ab41df91b7fa5747'
};
function urlNotion(id) { return 'https://app.notion.com/p/' + String(id).replace(/-/g, ''); }

// ---------------------------------------------------------------------------
// Notion
// ---------------------------------------------------------------------------
async function notion(metodo, ruta, cuerpo) {
  const ctl = new AbortController();
  const t = setTimeout(function () { ctl.abort(); }, 15000);
  try {
    const r = await fetch('https://api.notion.com/v1' + ruta, {
      method: metodo, signal: ctl.signal,
      headers: { Authorization: 'Bearer ' + process.env.NOTION_TOKEN, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    if (!r.ok) throw new Error('Notion ' + r.status + (r.status === 404 ? ' (¿la base está compartida con la integración?)' : ''));
    return await r.json();
  } finally { clearTimeout(t); }
}
async function consultar(db, cuerpo, max) {
  const out = [];
  let cursor;
  for (let i = 0; i < (max || 5); i++) {
    const d = await notion('POST', '/databases/' + db + '/query', Object.assign({ page_size: 100 }, cuerpo || {}, cursor ? { start_cursor: cursor } : {}));
    out.push.apply(out, d.results || []);
    if (!d.has_more) break;
    cursor = d.next_cursor;
  }
  return out;
}
// Valor plano de una propiedad de Notion
function prop(p) {
  if (!p) return null;
  switch (p.type) {
    case 'title': case 'rich_text': return (p[p.type] || []).map(function (x) { return x.plain_text; }).join('').trim() || null;
    case 'select': case 'status': return p[p.type] ? p[p.type].name : null;
    case 'multi_select': return (p.multi_select || []).map(function (x) { return x.name; });
    case 'date': return p.date ? p.date.start : null;
    case 'number': return p.number;
    case 'checkbox': return p.checkbox;
    case 'url': return p.url;
    case 'people': return (p.people || []).map(function (x) { return x.name || ''; }).filter(Boolean).join(', ') || null;
    case 'formula': return p.formula ? p.formula[p.formula.type] : null;
    default: return null;
  }
}
function props(pagina) {
  const o = { _id: pagina.id, _url: pagina.url, _editado: pagina.last_edited_time };
  Object.keys(pagina.properties || {}).forEach(function (k) { o[k] = prop(pagina.properties[k]); });
  return o;
}
function sinNotion() { return !process.env.NOTION_TOKEN; }
const SIN_NOTION = { sinConexion: true, falta: 'NOTION_TOKEN', fuente: 'Notion' };

// Semáforo de la sección 8: verde / ámbar / rojo / gris (sin datos recientes: más de 7 días)
function semaforo(servicio, actualizado) {
  const s = String(servicio || '');
  const viejo = !actualizado || Date.now() - Date.parse(actualizado) > 7 * 86400000;
  if (/🔴|riesgo/i.test(s)) return 'rojo';
  if (/🟠|desv[ií]o|dependencia/i.test(s)) return 'ambar';
  if (/🟢|objetivo/i.test(s) && !viejo) return 'verde';
  return 'gris';
}

// Clientes y ejecución: base Clientes (cartera actual) + último parte diario de cada cuenta
async function clientesEjecucion(fresco) {
  if (sinNotion()) return SIN_NOTION;
  return C.cacheado('fuentes|clientes', 10 * 60000, fresco, async function () {
    const [filas, partes] = await Promise.all([
      consultar(NOTION.clientes, { filter: { property: 'Cartera dic-2026', select: { is_not_empty: true } } }),
      consultar(NOTION.partes, { filter: { property: 'Fecha', date: { on_or_after: C.sumarDias(C.diaMadrid(Date.now()), -10) } }, sorts: [{ property: 'Fecha', direction: 'descending' }] }, 3)
    ]);
    const ultimoParte = {};
    partes.map(props).forEach(function (p) {
      const k = String(p['Cliente / Agente'] || '').toLowerCase();
      if (k && !ultimoParte[k]) ultimoParte[k] = p;
    });
    const clientes = filas.map(props).map(function (c) {
      const nombre = c.Cliente || '(sin nombre)';
      const clave = Object.keys(ultimoParte).filter(function (k) { return nombre.toLowerCase().indexOf(k) >= 0 || k.indexOf(nombre.toLowerCase()) >= 0; })[0];
      const parte = clave ? ultimoParte[clave] : null;
      return {
        cliente: nombre, cartera: c['Cartera dic-2026'], servicio: c.Servicio, semaforo: semaforo(c.Servicio, c['Estado actualizado']),
        objetivo: c['Objetivo del mes'], hecho: c['Hecho y comprobado'], queda: c['Queda esta semana'], bloqueo: c.Bloqueo,
        siguiente: c['Siguiente paso'], responsable: c['Responsable del siguiente paso'] || c.Responsable, proxima: c['Próxima fecha'],
        cobro: c.Cobro, cobroValidado: !!c['Cobro validado por CFO'], cobroDetalle: c['Cobro · detalle'],
        actualizado: c['Estado actualizado'], enlace: c._url,
        parte: parte ? { fecha: parte.Fecha, estado: parte.Estado, hecho: parte['Plan: hecho'], pendiente: parte['Plan: pendiente'], incidencias: parte.Incidencias, bloqueos: parte['Bloqueos, permisos y accesos que faltan'], necesita: parte['Necesita a Maikel'], enlace: parte._url } : null
      };
    });
    const orden = { rojo: 0, ambar: 1, gris: 2, verde: 3 };
    clientes.sort(function (a, b) { return orden[a.semaforo] - orden[b.semaforo] || String(a.proxima || '9').localeCompare(String(b.proxima || '9')); });
    return { clientes: clientes, fuente: { txt: 'Notion · base Clientes y Parte diario', enlace: urlNotion(NOTION.clientes) }, generado: Date.now() };
  });
}

// Bloques de una página → por cada encabezado, sus tablas y listas (texto plano)
async function bloques(id) {
  const out = [];
  let cursor;
  for (let i = 0; i < 10; i++) {
    const d = await notion('GET', '/blocks/' + id + '/children?page_size=100' + (cursor ? '&start_cursor=' + cursor : ''));
    out.push.apply(out, d.results || []);
    if (!d.has_more) break;
    cursor = d.next_cursor;
  }
  return out;
}
function textoBloque(b) { const x = b[b.type] || {}; return (x.rich_text || []).map(function (t) { return t.plain_text; }).join('').trim(); }
async function secciones(id) {
  const bs = await bloques(id);
  const out = [];
  let actual = { titulo: '', tablas: [], lista: [] };
  out.push(actual);
  for (const b of bs) {
    if (/^heading_/.test(b.type)) { actual = { titulo: textoBloque(b), tablas: [], lista: [] }; out.push(actual); continue; }
    if (b.type === 'bulleted_list_item' || b.type === 'numbered_list_item' || b.type === 'to_do') { const t = textoBloque(b); if (t) actual.lista.push(t); continue; }
    if (b.type === 'table' && b.has_children) {
      const filas = await bloques(b.id);
      const celdas = filas.filter(function (f) { return f.type === 'table_row'; }).map(function (f) {
        return (f.table_row.cells || []).map(function (c) { return c.map(function (t) { return t.plain_text; }).join('').trim(); });
      });
      // Enlaces de cada fila (para Contenido: permalinks)
      const enlaces = filas.filter(function (f) { return f.type === 'table_row'; }).map(function (f) {
        const urls = [];
        (f.table_row.cells || []).forEach(function (c) { c.forEach(function (t) { if (t.href) urls.push(t.href); }); });
        return urls;
      });
      if (celdas.length) actual.tablas.push({ cabecera: b.table.has_column_header ? celdas[0] : null, filas: b.table.has_column_header ? celdas.slice(1) : celdas, enlaces: b.table.has_column_header ? enlaces.slice(1) : enlaces });
    }
  }
  return out.filter(function (s) { return s.tablas.length || s.lista.length; });
}

// Weekly: la última reunión «Weekly CEO» de la base Reuniones, con sus tablas y listas
async function weekly(fresco) {
  if (sinNotion()) return SIN_NOTION;
  return C.cacheado('fuentes|weekly', 10 * 60000, fresco, async function () {
    const rs = (await consultar(NOTION.reuniones, { filter: { property: 'Tipo', select: { equals: 'Weekly CEO' } }, sorts: [{ property: 'Fecha', direction: 'descending' }] }, 1)).map(props);
    const r = rs[0];
    if (!r) return { vacia: true, fuente: { txt: 'Notion · Reuniones (Weekly CEO)', enlace: urlNotion(NOTION.reuniones) }, generado: Date.now() };
    return {
      titulo: r['Reunión'], fecha: r.Fecha, estado: r.Estado, decisiones: r.Decisiones, acuerdos: r['Acuerdos y responsables'],
      secciones: await secciones(r._id), anteriores: rs.slice(1, 6).map(function (x) { return { titulo: x['Reunión'], fecha: x.Fecha, estado: x.Estado, enlace: x._url }; }),
      fuente: { txt: 'Notion · Reuniones (Weekly CEO)', enlace: r._url }, generado: Date.now()
    };
  });
}

// Contenido: tabla «Bandeja operativa» de Content Lab (fecha, pieza, responsable, estado, enlace)
async function contentLab(fresco) {
  if (sinNotion()) return SIN_NOTION;
  return C.cacheado('fuentes|content', 15 * 60000, fresco, async function () {
    const ss = await secciones(NOTION.contentLab);
    const piezas = [];
    ss.forEach(function (s) {
      s.tablas.forEach(function (t) {
        const h = (t.cabecera || []).map(function (x) { return C.normal(x); });
        const i = function (re) { return h.findIndex(function (x) { return re.test(x); }); };
        const iP = i(/^pieza/), iE = i(/^estado/), iF = i(/^(fecha|dia)/), iR = i(/^responsable/);
        if (iP < 0 || iE < 0) return;
        t.filas.forEach(function (f, k) {
          piezas.push({ fecha: iF >= 0 ? f[iF] : '', pieza: f[iP], responsable: iR >= 0 ? f[iR] : '', estado: f[iE], seccion: s.titulo, enlaces: t.enlaces[k] || [] });
        });
      });
    });
    return { piezas: piezas, fuente: { txt: 'Notion · Bandeja de Content Lab', enlace: urlNotion(NOTION.contentLab) }, generado: Date.now() };
  });
}

// ---------------------------------------------------------------------------
// Todoist (tareas vivas)
// ---------------------------------------------------------------------------
async function todoist(fresco) {
  if (!process.env.TODOIST_API_TOKEN) return { sinConexion: true, falta: 'TODOIST_API_TOKEN', fuente: 'Todoist' };
  return C.cacheado('fuentes|todoist', 5 * 60000, fresco, async function () {
    const cab = { Authorization: 'Bearer ' + process.env.TODOIST_API_TOKEN };
    const [tareas, proyectos] = await Promise.all([
      C.getJSON('https://api.todoist.com/rest/v2/tasks', cab, 15000),
      C.getJSON('https://api.todoist.com/rest/v2/projects', cab, 15000)
    ]);
    const proy = {};
    (proyectos || []).forEach(function (p) { proy[p.id] = p.name; });
    const hoy = C.diaMadrid(Date.now());
    const lista = (tareas || []).map(function (t) {
      const etiquetas = (t.labels || []).map(function (x) { return String(x).toLowerCase(); });
      const vence = t.due ? String(t.due.date).slice(0, 10) : null;
      const estado = etiquetas.some(function (x) { return /bloque/.test(x); }) ? 'Bloqueada' : etiquetas.some(function (x) { return /en.?curso|doing|progreso/.test(x); }) ? 'En curso' : 'Pendiente';
      return { tarea: t.content, proyecto: proy[t.project_id] || '', estado: estado, vence: vence, vencida: !!vence && vence < hoy, prioridad: t.priority, enlace: t.url };
    });
    return { tareas: lista, fuente: { txt: 'Todoist · tareas activas', enlace: 'https://app.todoist.com/app/today' }, generado: Date.now() };
  });
}

// ---------------------------------------------------------------------------
// Quipu (facturas emitidas: facturado, cobrado, pendiente y vencido). Solo GET.
// ---------------------------------------------------------------------------
async function quipu(fresco) {
  if (!process.env.QUIPU_APP_ID || !process.env.QUIPU_APP_SECRET || !process.env.QUIPU_OWNER_SLUG) return { sinConexion: true, falta: 'QUIPU_APP_ID, QUIPU_APP_SECRET y QUIPU_OWNER_SLUG', fuente: 'Quipu' };
  return C.cacheado('fuentes|quipu', 10 * 60000, fresco, async function () {
    const Q = require('./_quipu.js');
    const token = await Q.obtenerToken();
    const cab = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.quipu.v1+json' };
    const desde = C.inicioMes(C.mesAnterior(C.mesAnterior(C.diaMadrid(Date.now()))));
    const out = [];
    let url = 'https://getquipu.com/' + encodeURIComponent(process.env.QUIPU_OWNER_SLUG) + '/invoices?filter[period]=' + encodeURIComponent(desde.slice(0, 7).replace('-', '-') + ':' + C.diaMadrid(Date.now()).slice(0, 7)) + '&page[size]=100';
    for (let i = 0; i < 10 && url; i++) {
      const d = await C.getJSON(url, cab, 20000);
      (d.data || []).forEach(function (x) { out.push(x); });
      url = d.links && d.links.next;
    }
    const hoy = C.diaMadrid(Date.now());
    const facturas = out.map(function (x) {
      const a = x.attributes || {};
      const total = C.num(a.total_amount), base = a.total_amount_without_taxes != null ? C.num(a.total_amount_without_taxes) : null;
      const cobrado = a.paid_amount != null ? C.num(a.paid_amount) : (/paid/.test(String(a.payment_status || '')) && !/unpaid|partial/.test(String(a.payment_status)) ? total : 0);
      const vence = a.due_date || null;
      return { numero: a.number, cliente: a.contact_name || a.recipient_name || '', emitida: a.issue_date, vence: vence, base: base, total: total, cobrado: cobrado, pendiente: Math.max(0, total - cobrado), vencida: !!vence && vence < hoy && total - cobrado > 0.01, estado: a.payment_status || '' };
    });
    return { facturas: facturas, fuente: { txt: 'Quipu · facturas emitidas', enlace: 'https://getquipu.com/' }, generado: Date.now() };
  });
}

module.exports = { clientesEjecucion, weekly, contentLab, todoist, quipu, semaforo, NOTION };
