/* CANCOMAR · Gestión de alumnos, fase 1 (16-dic), SOLO en la cuenta privada (?cuenta=cancomar).
 * Sustituye la pestaña «Alumnos» con datos reales:
 *  - Convocatorias: la convocatoria activa de cada curso (datos 2027 que envió CANCOMAR, valor privado de su GHL).
 *  - Cada convocatoria con sus alumnos (curso + etapa de matrícula en el CRM), su pago, ficha firmada y requisitos.
 *  - Registrar pagos, marcar ficha y requisitos, apuntar lo que falta y añadir alumnos a una convocatoria.
 * Todo se guarda en los campos de su GHL (api/intelligence-cancomar.js?accion=ficha). No envía nada a nadie.
 * En este archivo no hay ni un dato real. */
(function () {
  'use strict';
  const QV = window.QV;
  const esc = function (s) { return QV.esc(s); };
  const ico = QV.ico;
  const API = '/api/intelligence-cancomar/';
  const ETAPAS_ALUMNO = ['Solicitud de matrícula', 'Plaza reservada', 'Matrícula en tramitación', 'Matrícula confirmada'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  let renFiltro = '6', datos = null, cargando = false, sel = null, error = '', verTodas = false, acad = { profesores: [], aulas: [], grupos: {} };

  const norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  const num = function (v) { const n = Number(String(v == null ? '' : v).replace(/[^\d.,-]/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const eur = function (n) { return (Math.round(n * 100) / 100).toLocaleString('es-ES') + ' €'; };

  // «14 al 26 de enero» · «21, 22 y 23 de diciembre» · «25 de febrero al 11 de marzo» → fecha de inicio
  function inicio(txt) {
    const t = norm(txt);
    const m = t.match(/(\d{1,2})[^a-z]*?(?:de )?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/);
    if (!m) return null;
    const mes = MESES.indexOf(m[2]);
    const hoy = new Date();
    let anio = hoy.getFullYear();
    if (mes < hoy.getMonth() - 1) anio++;
    return new Date(anio, mes, Number(m[1]));
  }
  function cargar() {
    if (cargando) return;
    cargando = true;
    const leer = function (a) { return fetch(API + '?accion=' + a, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; }); }); };
    Promise.all([leer('convocatorias'), leer('academico').catch(function () { return null; })])
      .then(function (x) { datos = x[0]; if (x[1]) acad = x[1]; cargando = false; error = ''; if (QV.estado && QV.estado.vista === 'alumnos') QV.pintarVista(); })
      .catch(function (e) { cargando = false; error = e.message; if (QV.estado && QV.estado.vista === 'alumnos') QV.pintarVista(); });
  }
  function convocatorias() {
    return (datos && datos.cursos || []).map(function (c) {
      return { curso: c.curso, clave: norm(c.curso), fechas: c.convocatoria_activa, inicio: inicio(c.convocatoria_activa), total: num(c.precio_total), matricula: typeof c.matricula === 'number' ? c.matricula : num(c.matricula), requisitos: c.requisitos || '' };
    }).sort(function (a, b) { return (a.inicio ? a.inicio.getTime() : 9e15) - (b.inicio ? b.inicio.getTime() : 9e15); });
  }
  function campos(c) { return (c._ficha && c._ficha.campos) || {}; }
  // ¿Este contacto es de esta convocatoria? Mismo curso (sin tildes ni mayúsculas) y en una etapa de matrícula
  function deConv(c, cv) {
    if (ETAPAS_ALUMNO.indexOf(c.etapaId) < 0) return false;
    const k = norm(campos(c).curso || c.prod);
    return k && (k === cv.clave || cv.clave.indexOf(k) === 0 || k.indexOf(cv.clave) === 0);
  }
  function pago(c, cv) {
    const f = campos(c);
    const total = num(f.importe) || (cv ? cv.total : 0);
    const pagado = num(f.importe_pagado);
    return { total: total, pagado: pagado, pendiente: Math.max(0, total - pagado), matriculaPagada: cv ? pagado >= cv.matricula && cv.matricula > 0 : pagado > 0, completo: total > 0 && pagado >= total };
  }
  const si = function (v) { return String(v || '').toLowerCase() === 'sí' || String(v || '').toLowerCase() === 'si'; };

  function guardar(c, cambios, ok) {
    return fetch(API + '?accion=ficha', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contacto: c.ghl, cambios: cambios }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function () {
        const f = campos(c); Object.keys(cambios).forEach(function (k) { f[k] = cambios[k]; });
        QV.pintarVista(); if (ok) QV.aviso(ok, 'check');
        if (QV.cuentas && QV.cuentas.cancomar && QV.cuentas.cancomar.recargar) setTimeout(QV.cuentas.cancomar.recargar, 1500);
      })
      .catch(function (e) { QV.aviso('No se ha guardado: ' + e.message, 'alerta'); });
  }

  function kpi(l, v, em, clase) { return '<div class="kpi"><span>' + esc(l) + '</span><strong>' + v + '</strong><em class="' + (clase || '') + '">' + esc(em || '') + '</em></div>'; }
  function check(on, attr, txt) { return '<button type="button" class="al-check" aria-pressed="' + (on ? 'true' : 'false') + '" ' + attr + ' title="' + esc(txt) + '">' + ico('check') + '</button>'; }

  function vista() {
    const est = QV.estado;
    if (!datos && !error) cargar();
    const cab = QV.cabecera('Alumnos', '¿Qué convocatorias vienen y qué le falta a cada alumno?', 'La convocatoria activa de cada curso con sus alumnos, sus pagos, la ficha y los requisitos. Todo se guarda en vuestro CRM.');
    if (error) return cab + '<div class="tarjeta"><p class="gris">No se han podido leer las convocatorias: ' + esc(error) + '</p></div>';
    if (!datos) return cab + '<div class="tarjeta"><p class="gris">Leyendo vuestras convocatorias…</p></div>';
    const cvs = convocatorias();
    const cs = (est.contactos || []).filter(function (c) { return !(c.s && c.s.prueba) || true; });
    const enConv = function (cv) { return cs.filter(function (c) { return deConv(c, cv); }); };
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const proximas = cvs.filter(function (cv) { return cv.inicio && cv.inicio >= hoy && cv.inicio - hoy < 60 * 86400000; });
    const alumnos = cvs.reduce(function (a, cv) { return a.concat(enConv(cv).map(function (c) { return { c: c, cv: cv }; })); }, []);
    const matriculados = alumnos.filter(function (x) { return x.c.etapaId === 'Matrícula confirmada'; }).length;
    const pendiente = alumnos.reduce(function (a, x) { return a + pago(x.c, x.cv).pendiente; }, 0);
    const sinFicha = alumnos.filter(function (x) { return !si(campos(x.c).ficha_firmada); }).length;
    if (!sel && cvs.length) sel = (proximas[0] || cvs[0]).clave;
    const cv = cvs.filter(function (x) { return x.clave === sel; })[0] || cvs[0];

    const kp = '<div class="kpis al-kpis">' +
      kpi('Convocatorias en los próximos 60 días', proximas.length, 'de ' + cvs.length + ' cursos con convocatoria') +
      kpi('Alumnos en convocatorias', alumnos.length, 'con solicitud, plaza o matrícula') +
      kpi('Matriculados', matriculados, 'matrícula confirmada', 'bien') +
      kpi('Pendiente de cobro', eur(pendiente), 'de los alumnos en convocatorias', pendiente ? 'mal' : 'bien') +
      kpi('Fichas sin firmar', sinFicha, 'de los alumnos en convocatorias', sinFicha ? 'mal' : 'bien') + '</div>';

    const tarjetas = '<div class="al-seccion"><h2 class="al-h2">' + ico('calendario') + 'Convocatorias activas</h2><span class="gris" style="font-size:12.5px">Las fechas son las de vuestro calendario 2027. Pulsa una para ver sus alumnos.</span></div>' +
      '<div class="al-grupos">' + cvs.filter(function (x) { return verTodas || enConv(x).length || x.clave === (cv && cv.clave) || (x.inicio && x.inicio >= hoy && x.inicio - hoy < 75 * 86400000); }).map(function (x) {
        const al = enConv(x);
        const cobrado = al.reduce(function (a, c) { return a + pago(c, x).pagado; }, 0), debido = al.reduce(function (a, c) { return a + pago(c, x).total; }, 0);
        const dias = x.inicio ? Math.round((x.inicio - hoy) / 86400000) : null;
        return '<button type="button" class="tarjeta al-grupo' + (x.clave === (cv && cv.clave) ? ' al-sel' : '') + '" data-cc-conv="' + esc(x.clave) + '">' +
          '<span class="al-gcab">' + (dias != null && dias >= 0 && dias <= 14 ? '<span class="pill t-coral">Empieza en ' + dias + ' días</span>' : dias != null && dias < 0 ? '<span class="pill t-gris">En curso o pasada</span>' : dias == null ? '<span class="pill t-gris">Matrícula abierta</span>' : '') + '</span>' +
          '<b class="al-gtit">' + esc(x.curso) + '</b><span class="al-gmeta gris">' + esc(x.fechas) + '</span>' +
          '<span class="al-fila"><span>Alumnos</span><b>' + al.length + '</b></span>' +
          '<span class="al-fila"><span>Matriculados</span><b>' + al.filter(function (c) { return c.etapaId === 'Matrícula confirmada'; }).length + '</b></span>' +
          '<span class="al-fila"><span>Cobrado</span><b>' + eur(cobrado) + (debido ? ' de ' + eur(debido) : '') + '</b></span>' +
          '<span class="al-barra"><i class="v" style="width:' + (debido ? Math.round(cobrado / debido * 100) : 0) + '%"></i></span></button>';
      }).join('') + '</div>' +
      '<p style="margin:-4px 0 14px"><button class="btn btn-mini" type="button" data-cc-todas>' + (verTodas ? 'Ver solo las próximas' : 'Ver todas las convocatorias (' + cvs.length + ')') + '</button></p>';

    let detalle = '';
    if (cv) {
      const al = enConv(cv);
      const candidatos = cs.filter(function (c) { return c.ghl && ETAPAS_ALUMNO.indexOf(c.etapaId) < 0 && c.fin !== 'perdido' && norm(campos(c).curso || c.prod).indexOf(cv.clave.split(' ')[0]) >= 0; }).slice(0, 40);
      const otros = cs.filter(function (c) { return c.ghl && ETAPAS_ALUMNO.indexOf(c.etapaId) < 0 && c.fin !== 'perdido'; }).slice(0, 200);
      const fila = function (c) {
        const f = campos(c), p = pago(c, cv);
        return '<tr><td><span class="al-link" data-abrir="' + esc(c.id) + '">' + QV.avatar(c) + '<span><b>' + esc(c.n) + '</b><span class="gris">' + esc(c.propietarioTxt ? '👤 ' + c.propietarioTxt : 'Sin asignar') + '</span></span></span></td>' +
          '<td><select data-cc-etapa="' + esc(c.id) + '" style="height:30px;border:1px solid var(--borde);border-radius:8px;font:inherit;font-size:12.5px;max-width:170px">' + ETAPAS_ALUMNO.concat(['Interesado', 'Futura convocatoria', 'No interesado']).map(function (n) { return '<option' + (n === c.etapaId ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></td>' +
          '<td style="min-width:150px"><b>' + eur(p.pagado) + '</b> <span class="gris">de ' + eur(p.total) + '</span><span class="al-barra" style="display:block;margin:4px 0"><i class="v" style="width:' + (p.total ? Math.min(100, Math.round(p.pagado / p.total * 100)) : 0) + '%"></i></span>' +
            '<span class="gris" style="font-size:11.5px">' + (p.completo ? '✅ Pagado' : p.matriculaPagada ? 'Matrícula pagada · faltan ' + eur(p.pendiente) : 'Matrícula (' + eur(cv.matricula) + ') pendiente') + '</span><br><button class="btn btn-mini" type="button" data-cc-pago="' + esc(c.id) + '" style="margin-top:4px">' + ico('euro') + 'Registrar pago</button></td>' +
          '<td style="text-align:center">' + check(si(f.ficha_firmada), 'data-cc-si="' + esc(c.id) + '" data-campo="ficha_firmada"', 'Ficha y protección de datos firmadas') + '</td>' +
          '<td style="text-align:center">' + check(si(f.requisitos_verificados), 'data-cc-si="' + esc(c.id) + '" data-campo="requisitos_verificados"', 'Requisitos y documentación comprobados') + '</td>' +
          '<td style="max-width:240px;font-size:12.5px">' + (f.pendiente_matricula ? esc(f.pendiente_matricula) : '<span class="gris">—</span>') + '<br><button class="btn btn-mini" type="button" data-cc-falta="' + esc(c.id) + '" style="margin-top:4px">Apuntar qué falta</button></td></tr>';
      };
      detalle = '<div class="tarjeta al-detalle"><h3>' + ico('formacion') + esc(cv.curso) + ' <span class="sub">' + esc(cv.fechas) + ' · ' + eur(cv.total) + ' (matrícula ' + eur(cv.matricula) + ')</span></h3>' +
        (cv.requisitos ? '<p style="font-size:13px;margin:6px 0 10px"><b>Requisitos de este curso:</b> ' + esc(cv.requisitos) + ' <span class="gris">Además: DNI o NIE, abono de la matrícula y castellano suficiente.</span></p>' : '<p class="gris" style="font-size:13px;margin:6px 0 10px">Requisitos generales: DNI o NIE, abono de la matrícula y castellano suficiente.</p>') +
        (al.length ? '<div class="tabla-caja"><table class="tabla"><thead><tr><th>Alumno</th><th>Estado</th><th>Pago</th><th>Ficha firmada</th><th>Requisitos</th><th>Qué le falta</th></tr></thead><tbody>' + al.map(fila).join('') + '</tbody></table></div>'
          : '<p class="gris" style="margin:8px 0">Todavía no hay alumnos en esta convocatoria.</p>') +
        '<div class="al-botones" style="align-items:center"><label class="gris" style="font-size:13px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">Añadir a esta convocatoria:' +
        '<select data-cc-anadir="' + esc(cv.clave) + '" style="height:32px;border:1px solid var(--borde);border-radius:8px;font:inherit;min-width:240px"><option value="">Elige una persona…</option>' +
        (candidatos.length ? '<optgroup label="Interesados en este curso">' + candidatos.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.n) + ' · ' + esc(c.etapaId || '') + '</option>'; }).join('') + '</optgroup>' : '') +
        '<optgroup label="Todos los contactos">' + otros.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.n) + ' · ' + esc(campos(c).curso || c.prod || '') + '</option>'; }).join('') + '</optgroup></select></label>' +
        '<span class="gris" style="font-size:12px">Le pone este curso y su precio, y lo pasa a «Solicitud de matrícula». No le envía nada.</span></div>' + grupoHtml(cv, al) + '</div>';
    }

    const pend = alumnos.filter(function (x) { return pago(x.c, x.cv).pendiente > 0; }).sort(function (a, b) { return (a.cv.inicio || 0) - (b.cv.inicio || 0); });
    const pagos = '<div class="tarjeta"><h3>' + ico('euro') + 'Pagos pendientes <span class="sub">' + eur(pendiente) + ' en total</span></h3>' +
      (pend.length ? '<div class="al-plazas">' + pend.slice(0, 30).map(function (x) {
        const p = pago(x.c, x.cv);
        return '<div class="al-plaza"><span class="al-link" data-abrir="' + esc(x.c.id) + '">' + QV.avatar(x.c) + '<span><b>' + esc(x.c.n) + '</b><span class="gris">' + esc(x.cv.curso) + ' · ' + esc(x.cv.fechas) + '</span></span></span><span style="text-align:right"><b>' + eur(p.pendiente) + '</b><br><span class="gris" style="font-size:11.5px">' + (p.matriculaPagada ? 'resto al inicio del curso' : 'falta la matrícula') + '</span></span></div>';
      }).join('') + '</div>' : '<p class="gris" style="margin-top:8px">No hay pagos pendientes de los alumnos en convocatorias.</p>') + '</div>';

    return cab + kp + tarjetas + detalle + '<div class="rejilla r-2" style="margin-top:12px">' + pagos +
      ajustesHtml() + '</div>' + renovacionesHtml(cs);
  }

  // ---- Fase 2: grupo (profesor, aula, sesiones, asistencia, calendario, PDF y firma) ----
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const deIso = function (t) { const p = String(t).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const corta = function (t) { const d = deIso(t); return DIAS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const nombreDe = function (lista, id) { const x = (lista || []).filter(function (y) { return y.id === id; })[0]; return x ? x.nombre : ''; };
  function grupoDe(cv) { return (acad.grupos || {})[cv.clave] || { profesor: '', aula: '', sesiones: [], asistencia: {} }; }
  // Días de clase a partir del texto de la convocatoria: «14 al 26 de enero» (laborables), «21, 22 y 23 de diciembre», «25 de febrero al 11 de marzo»
  function diasDe(cv) {
    const t = norm(cv.fechas), ini = cv.inicio;
    if (!ini) return [];
    const r = t.match(/(\d{1,2})(?: de ([a-z]+))? al (\d{1,2}) de ([a-z]+)/);
    if (r) {
      const mesFin = MESES.indexOf(r[4]), mesIni = r[2] ? MESES.indexOf(r[2]) : mesFin;
      const a = new Date(ini.getFullYear(), mesIni, +r[1]);
      let b = new Date(ini.getFullYear(), mesFin, +r[3]); if (b < a) b = new Date(ini.getFullYear() + 1, mesFin, +r[3]);
      const out = []; for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (d.getDay() !== 0 && d.getDay() !== 6) out.push(iso(d));
      return out.slice(0, 60);
    }
    const m = t.match(/((?:\d{1,2}[ ,y]*)+) de ([a-z]+)/);
    if (m) { const mes = MESES.indexOf(m[2]); return (m[1].match(/\d{1,2}/g) || []).map(function (d) { return iso(new Date(ini.getFullYear(), mes, +d)); }); }
    return [iso(ini)];
  }
  function api(op) {
    return fetch(API + '?accion=academico', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(op) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function (j) { acad = j; QV.pintarVista(); return j; })
      .catch(function (e) { QV.aviso('No se ha guardado: ' + e.message, 'alerta'); throw e; });
  }
  function grupoHtml(cv, al) {
    const g = grupoDe(cv);
    const opt = function (lista, val, vacio) { return '<option value="">' + vacio + '</option>' + (lista || []).map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === val ? ' selected' : '') + '>' + esc(x.nombre) + '</option>'; }).join(''); };
    const sel = 'style="height:32px;border:1px solid var(--borde);border-radius:8px;font:inherit;min-width:180px"';
    const ses = g.sesiones || [];
    const presentes = function (sid) { return Object.keys((g.asistencia || {})[sid] || {}).length; };
    const tabla = ses.length ? '<div class="tabla-caja" style="max-width:100%;overflow:auto"><table class="tabla"><thead><tr><th>Alumno</th>' + ses.map(function (x) { return '<th style="text-align:center;white-space:nowrap" title="' + esc(x.inicio + '–' + x.fin + (x.tipo === 'practicas' ? ' · prácticas' : ' · teoría')) + '">' + esc(corta(x.fecha)) + (x.tipo === 'practicas' ? '<br><span class="pill t-lila" style="font-size:10px">prácticas</span>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (al.length ? al.map(function (c) { return '<tr><td style="white-space:nowrap"><b>' + esc(c.n) + '</b></td>' + ses.map(function (x) { const on = !!(((g.asistencia || {})[x.id] || {})[c.ghl]); return '<td style="text-align:center">' + check(on, 'data-cc-asis="' + esc(c.id) + '" data-sesion="' + esc(x.id) + '"', 'Asistió el ' + corta(x.fecha)) + '</td>'; }).join('') + '</tr>'; }).join('')
        : '<tr><td colspan="' + (ses.length + 1) + '" class="gris">Añade alumnos a la convocatoria para pasar lista.</td></tr>') +
      '<tr><td class="gris">Asistentes</td>' + ses.map(function (x) { return '<td style="text-align:center" class="gris">' + presentes(x.id) + '/' + al.length + '</td>'; }).join('') + '</tr></tbody></table></div>' : '';
    return '<div style="border-top:1px solid var(--borde);margin-top:16px;padding-top:14px">' +
      '<h3 style="margin-bottom:10px">' + ico('calendario') + 'Grupo y clases</h3>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px">' +
        '<label class="gris" style="display:flex;gap:8px;align-items:center">Profesor <select data-cc-gprof="' + esc(cv.clave) + '" ' + sel + '>' + opt(acad.profesores, g.profesor, 'Sin asignar') + '</select></label>' +
        '<label class="gris" style="display:flex;gap:8px;align-items:center">Aula <select data-cc-gaula="' + esc(cv.clave) + '" ' + sel + '>' + opt(acad.aulas, g.aula, 'Sin asignar') + '</select></label>' +
        '<label class="gris" style="display:flex;gap:8px;align-items:center">Grupo <input data-cc-gcod="' + esc(cv.clave) + '" value="' + esc(g.codigo || '') + '" placeholder="09MP/0426" style="height:32px;width:110px;border:1px solid var(--borde);border-radius:8px;font:inherit;padding:0 8px"></label>' +
        (!(acad.profesores || []).length || !(acad.aulas || []).length ? '<span class="gris" style="font-size:12px">Añade profesores y aulas abajo, en «Profesores y aulas».</span>' : '') + '</div>' +
      '<div style="margin:14px 0 8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:13.5px">Sesiones</b> <span class="gris" style="font-size:12.5px">' + (ses.length ? ses.length + ' · ' + corta(ses[0].fecha) + ' → ' + corta(ses[ses.length - 1].fecha) : 'todavía sin sesiones') + '</span>' +
        (!ses.length && cv.inicio ? '<button class="btn btn-mini btn-primario" type="button" data-cc-generar="' + esc(cv.clave) + '">Crear las sesiones desde «' + esc(cv.fechas) + '»</button>' : '') +
        '<button class="btn btn-mini" type="button" data-cc-sesion="' + esc(cv.clave) + '">Añadir sesión</button>' +
        (ses.length ? '<button class="btn btn-mini" type="button" data-cc-quitarses="' + esc(cv.clave) + '">Quitar una sesión</button>' : '') + '</div>' +
      tabla +
      '<div class="al-botones">' +
        (ses.length ? '<button class="btn btn-mini" type="button" data-cc-ics="' + esc(cv.clave) + '">' + ico('calendario') + 'Calendario del grupo (.ics)</button>' : '') +
        (al.length ? '<button class="btn btn-mini" type="button" data-cc-asispdf="' + esc(cv.clave) + '">' + ico('formulario') + 'Hojas de control de asistencia (PDF)</button>' : '') +
        (al.length ? '<button class="btn btn-mini btn-primario" type="button" data-cc-firmar="' + esc(cv.clave) + '">' + ico('persona') + 'Firmar fichas en la tablet</button>' : '') +
      '</div><p class="gris" style="font-size:12px;margin-top:6px">El calendario se importa en Google Calendar del profesor. La ficha y las hojas de asistencia salen con el formato de vuestras plantillas; el resto de impresos oficiales se irán añadiendo.</p></div>';
  }
  // Renovaciones (criterios de CANCOMAR, 17-dic): 6 títulos que caducan a los 5 años de la ÚLTIMA formación
  // (curso completo o actualización). Avisos a 6, 3 y 1 mes y lista de caducados. Historial por alumno.
  const TITULOS = [
    ['Formación Básica en Seguridad', /formacion basica/],
    ['Sanitario Inicial', /sanitari[ao].*inicial|inicial.*sanitari/],
    ['Avanzado en Lucha Contra Incendios', /lucha contra incendios|\balci\b/],
    ['Buques de Pasaje', /pasaje/],
    ['Operador Restringido del SMSSM', /operador restringido|\bors\b/],
    ['Operador General del SMSSM', /operador general|\bogs\b/]
  ];
  const tituloDe = function (t) { t = norm(t); for (let i = 0; i < TITULOS.length; i++) if (TITULOS[i][1].test(t)) return i; return -1; };
  const esRenov = function (t) { return /actualizacion|renovacion/.test(norm(t)); };
  const mas5 = function (d) { const x = new Date(d); x.setFullYear(x.getFullYear() + 5); return x; };
  const menos5 = function (d) { const x = new Date(d); x.setFullYear(x.getFullYear() - 5); return x; };
  // Último día de una convocatoria («14 al 26 de enero de 2026»); el año sale del texto o de la fecha de matrícula
  function finDeTexto(txt, anioRef) {
    const t = norm(txt), ms = t.match(/de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/g);
    if (!ms) return null;
    const mes = ms[ms.length - 1].slice(3), pos = t.lastIndexOf(ms[ms.length - 1]);
    const nums = (t.slice(0, pos).match(/\b\d{1,2}\b/g) || []).filter(function (n) { return +n >= 1 && +n <= 31; });
    const anio = (t.match(/\b(20\d\d)\b/) || [])[1] || anioRef;
    if (!nums.length || !anio) return null;
    return new Date(+anio, MESES.indexOf(mes), +nums[nums.length - 1]);
  }
  let renTitulo = '';
  function renovaciones(cs) {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const porClave = {};
    cs.forEach(function (c) {
      const f = campos(c), ev = [];
      const tc = Date.parse(f.certificado_caduca);
      if (!isNaN(tc)) {
        const ti = tituloDe(f.certificado || f.curso);
        if (ti >= 0) ev.push({ ti: ti, ref: menos5(new Date(tc)), tipo: esRenov(f.certificado || f.curso) ? 'Actualización' : 'Título', fuente: 'ficha' });
      }
      // terminado: matrícula confirmada o cerrado, con la convocatoria ya acabada («Cerrado» cuenta aunque el panel lo pinte como cerrado)
      const hecho = c.etapaId === 'Matrícula confirmada' || c.etapaId === 'Cerrado';
      const ti2 = tituloDe(f.curso);
      if (hecho && ti2 >= 0 && f.convocatoria) {
        const fm = Date.parse(f.fecha_matricula);
        const fin = finDeTexto(f.convocatoria, isNaN(fm) ? null : new Date(fm).getFullYear());
        if (fin && fin < hoy) ev.push({ ti: ti2, ref: fin, tipo: esRenov(f.curso) ? 'Actualización' : 'Curso completo', fuente: 'crm' });
      }
      ev.forEach(function (x) { const k = c.id + '|' + x.ti; (porClave[k] = porClave[k] || { c: c, ti: x.ti, ev: [] }).ev.push(x); });
    });
    return Object.keys(porClave).map(function (k) {
      const r = porClave[k];
      r.ev.sort(function (a, b) { return a.ref - b.ref; });
      r.ultima = r.ev[r.ev.length - 1];
      r.caduca = mas5(r.ultima.ref);
      r.dias = Math.round((r.caduca - hoy) / 86400000);
      return r;
    });
  }
  function renovacionesHtml(cs) {
    const filas = renovaciones(cs);
    const tramo = function (d) { return d < 0 ? 'caducados' : d <= 31 ? '1' : d <= 92 ? '3' : d <= 183 ? '6' : d <= 366 ? '12' : 'mas'; };
    const cuenta = function (t) { return filas.filter(function (x) { return (!renTitulo || String(x.ti) === renTitulo) && tramo(x.dias) === t; }).length; };
    const lim = { '1': 31, '3': 92, '6': 183, '12': 366 };
    const anios = Array.from(new Set(filas.map(function (x) { return x.caduca.getFullYear(); }))).sort();
    const pasa = function (x) {
      if (renTitulo && String(x.ti) !== renTitulo) return false;
      if (renFiltro === 'caducados') return x.dias < 0;
      if (/^\d{4}$/.test(renFiltro)) return x.caduca.getFullYear() === +renFiltro;
      return x.dias >= 0 && x.dias <= (lim[renFiltro] || 183);
    };
    const vis = filas.filter(pasa).sort(function (a, b) { return a.caduca - b.caduca; });
    const fmt = function (d) { return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); };
    const chip = function (v, txt, n, color) { return '<button type="button" class="btn btn-mini' + (renFiltro === v ? ' btn-primario' : '') + '" data-cc-renf="' + v + '"><b style="color:' + (renFiltro === v ? 'inherit' : color) + '">' + n + '</b>&nbsp;' + txt + '</button>'; };
    const opts = [['1', 'Caducan en el próximo mes'], ['3', 'Caducan en los próximos 3 meses'], ['6', 'Caducan en los próximos 6 meses'], ['12', 'Caducan en los próximos 12 meses'], ['caducados', 'Ya caducados']].concat(anios.map(function (a) { return [String(a), 'Caducan en ' + a]; }));
    const selSt = 'style="height:32px;border:1px solid var(--borde);border-radius:8px;font:inherit"';
    const c1 = cuenta('1'), c3 = c1 + cuenta('3'), c6 = c3 + cuenta('6');
    return '<div class="tarjeta" style="margin-top:12px"><h3>' + ico('ciclo') + 'Renovaciones <span class="sub">' + filas.length + ' títulos con fecha · validez de 5 años desde la última formación</span></h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">' + chip('caducados', 'caducados', cuenta('caducados'), '#c0392b') + chip('1', 'en 1 mes', c1, '#d35400') + chip('3', 'en 3 meses', c3, '#b7791f') + chip('6', 'en 6 meses', c6, '#2b6cb0') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><select data-cc-ren ' + selSt + '>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === renFiltro ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
        '<select data-cc-rent ' + selSt + '><option value="">Los 6 títulos</option>' + TITULOS.map(function (t, i) { return '<option value="' + i + '"' + (String(i) === renTitulo ? ' selected' : '') + '>' + esc(t[0]) + '</option>'; }).join('') + '</select></div>' +
      (vis.length ? '<div class="al-plazas">' + vis.map(function (x) {
        const d = x.dias, col = d < 0 ? '#c0392b' : d <= 31 ? '#d35400' : d <= 92 ? '#b7791f' : '#2b6cb0';
        const hist = x.ev.map(function (e) { return e.tipo + ' ' + e.ref.toLocaleDateString('es-ES', { month: '2-digit', year: 'numeric' }); }).join(' · ');
        return '<div class="al-plaza"><span class="al-link" data-abrir="' + esc(x.c.id) + '">' + QV.avatar(x.c) + '<span><b>' + esc(x.c.n) + '</b><span class="gris">' + esc(TITULOS[x.ti][0]) + '</span><span class="gris" style="display:block;font-size:11.5px">Historial: ' + esc(hist) + '</span></span></span>' +
          '<span style="text-align:right"><b>' + fmt(x.caduca) + '</b><br><span style="font-size:11.5px;font-weight:700;color:' + col + '">' + (d < 0 ? 'caducado hace ' + (-d < 60 ? -d + ' días' : Math.round(-d / 30) + ' meses') : 'en ' + (d < 60 ? d + ' días' : Math.round(d / 30) + ' meses')) + '</span></span></div>';
      }).join('') + '</div>'
        : '<p class="gris" style="font-size:13px">' + (filas.length ? 'Nadie en este filtro.' : 'Todavía no hay títulos con fecha. Se calculan solos cuando un alumno termina uno de estos 6 cursos en el panel, o desde el campo «Certificado caduca» de su ficha. Con la exportación de Ágora se completará el histórico.') + '</p>') + '</div>';
  }
  function ajustesHtml() {
    const lista = function (xs, tipo) { return xs.length ? xs.map(function (x) { return '<div class="al-plaza"><span><b>' + esc(x.nombre) + '</b>' + (x.email ? '<span class="gris" style="font-size:12px;display:block">' + esc(x.email) + '</span>' : '') + '</span><button class="btn btn-mini" type="button" data-cc-quitar="' + tipo + '" data-id="' + esc(x.id) + '">Quitar</button></div>'; }).join('') : '<p class="gris" style="font-size:13px">Ninguno todavía.</p>'; };
    return '<div class="tarjeta"><h3>' + ico('persona') + 'Profesores y aulas</h3>' +
      '<p style="font-size:13px;font-weight:700;margin:10px 0 6px">Profesores</p><div class="al-plazas">' + lista(acad.profesores || [], 'profesor') + '</div><button class="btn btn-mini" type="button" data-cc-nuevo="profesor" style="margin-top:8px">Añadir profesor</button>' +
      '<p style="font-size:13px;font-weight:700;margin:14px 0 6px">Aulas</p><div class="al-plazas">' + lista(acad.aulas || [], 'aula') + '</div><button class="btn btn-mini" type="button" data-cc-nuevo="aula" style="margin-top:8px">Añadir aula</button></div>';
  }
  function descargar(nombre, tipo, contenido) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenido], { type: tipo })); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function ics(cv) {
    const g = grupoDe(cv), aula = nombreDe(acad.aulas, g.aula), prof = nombreDe(acad.profesores, g.profesor);
    const f = function (fecha, h) { return fecha.replace(/-/g, '') + 'T' + h.replace(':', '') + '00'; };
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Qualivo//CANCOMAR//ES', 'CALSCALE:GREGORIAN'];
    (g.sesiones || []).forEach(function (x) {
      L.push('BEGIN:VEVENT', 'UID:' + x.id + '@cancomar.qualivo', 'DTSTAMP:' + f(iso(new Date()), '00:00') + 'Z', 'DTSTART;TZID=Europe/Madrid:' + f(x.fecha, x.inicio), 'DTEND;TZID=Europe/Madrid:' + f(x.fecha, x.fin),
        'SUMMARY:' + (cv.curso + (x.tipo === 'practicas' ? ' (prácticas)' : '')).replace(/[,;]/g, ' '), 'LOCATION:' + (aula || 'CANCOMAR').replace(/[,;]/g, ' '), 'DESCRIPTION:' + ('Profesor: ' + (prof || 'sin asignar')).replace(/[,;]/g, ' '), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    descargar('CANCOMAR-' + cv.clave.replace(/ /g, '-') + '.ics', 'text/calendar', L.join('\r\n'));
  }
  function conPdf(fn) {
    if (window.jspdf && window.jspdf.jsPDF) return fn(window.jspdf.jsPDF);
    const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    sc.onload = function () { fn(window.jspdf.jsPDF); }; sc.onerror = function () { QV.aviso('No se ha podido cargar el generador de PDF.', 'alerta'); };
    document.head.appendChild(sc);
  }
  // ---- Textos oficiales de CANCOMAR (17-dic) para la ficha de matrícula ----
  const EMPRESA = ['Cantábrica Consultores Marítimos S.L.', 'C/ Pedro Solís, 1', '33401 Avilés - Asturias', 'cancomar@cancomar.es', 'Teléfono: 684 658681'];
  const RGPD = [
    'Mediante la firma del presente documento, usted manifiesta su consentimiento para que, de conformidad con el Reglamento (UE) 2016/679, General de Protección de Datos (RGPD), y la Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), los datos personales solicitados y facilitados por usted sean incorporados a un fichero de titularidad privada cuyo responsable es CANTÁBRICA CONSULTORES MARÍTIMOS, S.L.',
    'Únicamente serán solicitados aquellos datos estrictamente necesarios para prestar adecuadamente los servicios solicitados. Asimismo, podrá ser necesario recoger datos de contacto de terceros, tales como representantes legales, tutores o personas designadas a cargo del interesado. Los datos recogidos serán tratados con carácter confidencial y se aplicarán las medidas de seguridad legalmente establecidas. No serán cedidos a terceros, salvo en aquellos casos en los que resulte imprescindible para la correcta prestación del servicio o exista una obligación legal.',
    'Los datos facilitados serán incluidos en el tratamiento denominado «CLIENTES» de CANTÁBRICA CONSULTORES MARÍTIMOS, S.L., con la finalidad de gestionar la actividad formativa y los servicios solicitados, emitir facturas, mantener el contacto con los alumnos y realizar las gestiones administrativas relacionadas con dicha actividad.',
    'Asimismo, se informa de que la publicación de imágenes tomadas durante las actividades formativas, sin incluir datos identificativos, requerirá la correspondiente autorización.',
    'El interesado podrá ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, mediante solicitud dirigida a: CANTÁBRICA CONSULTORES MARÍTIMOS, S.L. C/ Pedro Solís, 1 33401 Avilés (Asturias).'
  ];
  const NADAR_TIT = 'DECLARACIÓN RESPONSABLE – CONOCIMIENTO DE NATACIÓN';
  const NADAR = ['Para el desarrollo de las prácticas de «Supervivencia en la mar en caso de abandono del buque», módulo que forma parte de la acción formativa arriba indicada, es imprescindible que el alumno sepa nadar y/o mantenerse a flote en el agua.', 'Por medio de la firma del presente documento, el alumno declara que sabe nadar y/o mantenerse a flote en el agua.'];
  const IMAGENES = 'Autorizo la publicación de imágenes tomadas durante las actividades formativas, sin incluir datos identificativos.';
  const esFB = function (cv) { return norm(cv.curso).indexOf('formacion basica') >= 0; };
  const dmy = function (d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
  function fechasGrupo(cv) {
    const ses = grupoDe(cv).sesiones || [], ds = ses.length ? ses.map(function (x) { return x.fecha; }) : diasDe(cv);
    return { ini: ds.length ? dmy(deIso(ds[0])) : (cv.inicio ? dmy(cv.inicio) : ''), fin: ds.length ? dmy(deIso(ds[ds.length - 1])) : '' };
  }
  const separa = function (n) { const p = String(n || '').trim().split(/\s+/); return [p[0] || '', p.slice(1).join(' ')]; };
  // Cabecera común de los impresos (como sus plantillas)
  function cabecera(doc, titulo) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(20, 60, 140); doc.text('CANCOMAR', 15, 18);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(10); doc.text(EMPRESA[0], 195, 14, { align: 'right' });
    doc.setFontSize(8.5); EMPRESA.slice(1).forEach(function (l, i) { doc.text(l, 195, 19 + i * 4, { align: 'right' }); });
    doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text(titulo, 105, 42, { align: 'center' });
    const w = doc.getTextWidth(titulo); doc.line(105 - w / 2, 43.2, 105 + w / 2, 43.2); doc.setFont('helvetica', 'normal');
  }
  function bloqueTitulo(doc, y, txt) { doc.setFillColor(235, 235, 235); doc.rect(15, y, 180, 8, 'FD'); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(txt, 105, y + 5.6, { align: 'center' }); doc.setFont('helvetica', 'normal'); }
  function parrafos(doc, y, lista, tam) {
    doc.setFontSize(tam || 8);
    lista.forEach(function (p) {
      const ls = doc.splitTextToSize(p, 180);
      if (y + ls.length * (tam || 8) * 0.42 > 287) { doc.addPage(); y = 20; }
      doc.text(ls, 15, y); y += ls.length * (tam || 8) * 0.42 + 1.6;
    });
    return y;
  }
  // Ficha del alumno en PDF, con el formato de su plantilla. Los datos solo existen en el navegador y en el PDF.
  function fichaPdf(J, cv, d, firma) {
    const doc = new J({ unit: 'mm', format: 'a4' }), g = grupoDe(cv), fg = fechasGrupo(cv);
    cabecera(doc, 'FICHA DEL ALUMNO');
    bloqueTitulo(doc, 50, 'DATOS DEL ALUMNO');
    doc.rect(15, 58, 180, 52);
    const campo = function (x, y, lab, val, w) { doc.setFontSize(8.5); doc.setTextColor(80, 80, 80); doc.text(lab, x, y); doc.setTextColor(0, 0, 0); doc.setFontSize(10); doc.text(String(val || ''), x, y + 5); doc.setDrawColor(190, 190, 190); doc.line(x, y + 6.5, x + w, y + 6.5); doc.setDrawColor(0, 0, 0); };
    campo(19, 64, 'Nombre', d.nombre, 70); campo(100, 64, 'Apellidos', d.apellidos, 90);
    campo(19, 76, 'Dirección', d.direccion, 130); campo(160, 76, 'C.P.', d.cp, 30);
    campo(19, 88, 'Población', d.poblacion, 70); campo(100, 88, 'Provincia', d.provincia, 40); campo(150, 88, 'Nacionalidad', d.nacionalidad, 40);
    campo(19, 100, 'DNI/NIE/PAS', d.dni, 40); campo(65, 100, 'Fecha de nacimiento', d.nacimiento, 30); campo(100, 100, 'Móvil / Fijo', [d.movil, d.fijo].filter(Boolean).join(' / '), 40); campo(145, 100, 'e-mail', d.email, 45);
    bloqueTitulo(doc, 114, 'CURSO / GRUPO');
    doc.rect(15, 122, 180, 16); doc.setFontSize(8.5); doc.setTextColor(80, 80, 80);
    doc.text('Curso', 19, 127); doc.text('Grupo', 125, 127); doc.text('Inicio', 152, 127); doc.text('Fin', 176, 127);
    doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
    doc.text(doc.splitTextToSize(cv.curso.toUpperCase(), 100)[0], 19, 134); doc.text(g.codigo || '', 125, 134); doc.text(fg.ini, 152, 134); doc.text(fg.fin, 176, 134);
    doc.setFont('helvetica', 'normal');
    doc.rect(15, 142, 180, 40); doc.setFontSize(10); doc.text('Avilés a ' + dmy(new Date()), 105, 148, { align: 'center' }); doc.text('Firma', 105, 153, { align: 'center' });
    doc.addImage(firma, 'PNG', 70, 155, 70, 23);
    let y = 188;
    if (esFB(cv)) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text(NADAR_TIT, 15, y); doc.setFont('helvetica', 'normal');
      y = parrafos(doc, y + 4, NADAR, 7.6);
      doc.setFontSize(8.5); doc.text('[X] Declaro que sé nadar y/o mantenerme a flote en el agua.', 15, y); y += 6;
    }
    y = parrafos(doc, y, RGPD, 7.4);
    if (y > 287) { doc.addPage(); y = 20; }
    doc.setFontSize(8.5); doc.text((d.imagenes ? '[X] ' : '[  ] ') + IMAGENES, 15, y + 1);
    return doc;
  }
  // Hojas de control de asistencia (una por sesión), con el formato de su plantilla
  function asistenciaPdf(cv, al) {
    const g = grupoDe(cv), ses = (g.sesiones || []).length ? g.sesiones : [{ fecha: '', inicio: '', fin: '' }], fg = fechasGrupo(cv);
    const prof = nombreDe(acad.profesores, g.profesor), aula = nombreDe(acad.aulas, g.aula);
    conPdf(function (J) {
      const doc = new J({ unit: 'mm', format: 'a4' });
      ses.forEach(function (s2, n) {
        if (n) doc.addPage();
        cabecera(doc, 'CONTROL DE ASISTENCIA');
        doc.setDrawColor(170, 170, 170); doc.rect(15, 48, 180, 44); doc.setDrawColor(0, 0, 0);
        const et = function (x, y, l, v, b) { doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.text(l, x, y); doc.setFont('helvetica', 'bold'); doc.setFontSize(b || 9.5); doc.text(String(v || ''), x + doc.getTextWidth(l) + 3, y); doc.setFont('helvetica', 'normal'); };
        et(19, 56, 'CURSO:', doc.splitTextToSize(cv.curso.toUpperCase(), 120)[0], 11); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(g.codigo || '', 191, 56, { align: 'right' }); doc.setFont('helvetica', 'normal');
        et(19, 64, 'AULA:', doc.splitTextToSize(aula.toUpperCase(), 60)[0], 8.5); et(94, 64, 'FECHA DE INICIO:', fg.ini); et(150, 64, 'FECHA FIN:', fg.fin);
        et(19, 71, 'PROFESOR:', prof.toUpperCase());
        const tarde = s2.inicio && s2.inicio >= '14:00';
        et(19, 79, 'SESIÓN Nº:', s2.fecha ? String(n + 1) : ''); et(55, 79, 'FECHA:', s2.fecha ? dmy(deIso(s2.fecha)) : ''); et(95, 79, 'MAÑANA/TARDE:', s2.inicio ? (tarde ? 'TARDE' : 'MAÑANA') : ''); et(145, 79, 'HORARIO:', s2.inicio ? s2.inicio + ' a ' + s2.fin : '');
        doc.setFontSize(8.5); doc.text('FIRMADO:', 19, 86); doc.text('(profesor)', 19, 90);
        const x = [15, 50, 92, 120, 157.5, 195], y0 = 96, h = 9.5;
        doc.setFillColor(245, 245, 245); doc.rect(15, y0, 105, 6, 'FD'); doc.rect(120, y0, 37.5, 12, 'FD'); doc.rect(157.5, y0, 37.5, 12, 'FD');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('DATOS DE LOS ASISTENTES', 67.5, y0 + 4.3, { align: 'center' }); doc.text('ENTRADA', 138.75, y0 + 7.5, { align: 'center' }); doc.text('SALIDA', 176.25, y0 + 7.5, { align: 'center' });
        [['NOMBRE', 0], ['APELLIDOS', 1], ['DNI/NIE/PAS', 2]].forEach(function (c) { doc.rect(x[c[1]], y0 + 6, x[c[1] + 1] - x[c[1]], 6); doc.text(c[0], (x[c[1]] + x[c[1] + 1]) / 2, y0 + 10.3, { align: 'center' }); });
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
        const filas = al.concat([null, null]).slice(0, 18);
        filas.forEach(function (c, r) {
          const y = y0 + 12 + r * h;
          for (let k = 0; k < 5; k++) doc.rect(x[k], y, x[k + 1] - x[k], h);
          if (c) { const nm = separa(c.n); doc.text(doc.splitTextToSize(nm[0].toUpperCase(), 33)[0], x[0] + 2, y + 6); doc.text(doc.splitTextToSize(nm[1].toUpperCase(), 40)[0], x[1] + 2, y + 6); }
        });
        const yo = y0 + 12 + filas.length * h + 4;
        doc.setDrawColor(170, 170, 170); doc.rect(15, yo, 180, Math.max(14, 280 - yo)); doc.setDrawColor(0, 0, 0);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text('OBSERVACIONES GENERALES:', 19, yo + 6);
        doc.text('Hoja ' + (n + 1) + ' de ' + ses.length, 195, 291, { align: 'right' }); doc.setFont('helvetica', 'normal');
      });
      doc.save('Control-asistencia-' + cv.clave.replace(/ /g, '-') + '.pdf');
    });
  }
  // Firma en la tablet: el alumno rellena sus datos (no salen del navegador: solo van al PDF) y firma
  function firmar(cv, al) {
    let i = 0;
    const fb = esFB(cv);
    const capa = document.createElement('div');
    capa.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.6);display:grid;place-items:center;padding:16px';
    const inp = function (k, l, ph, w) { return '<label style="display:block;font-size:12.5px;flex:1 1 ' + (w || '45%') + ';min-width:140px">' + l + '<input data-f="' + k + '" value="' + esc(ph || '') + '" style="display:block;width:100%;height:38px;border:1px solid #ccd;border-radius:8px;padding:0 10px;font:inherit;margin-top:3px;box-sizing:border-box"></label>'; };
    const pinta = function () {
      const c = al[i], nm = separa(c.n);
      capa.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;max-width:680px;width:100%;max-height:94vh;overflow:auto;padding:20px">' +
        '<p style="font-size:12px;color:#667;margin:0 0 4px">Ficha del alumno · ' + (i + 1) + ' de ' + al.length + '</p><h2 style="margin:0 0 4px;font-size:20px">' + esc(cv.curso) + '</h2><p style="margin:0 0 12px;color:#556">' + esc(cv.fechas) + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px 10px">' +
          inp('nombre', 'Nombre *', nm[0]) + inp('apellidos', 'Apellidos *', nm[1]) + inp('dni', 'DNI / NIE / Pasaporte *', '', '30%') + inp('nacimiento', 'Fecha de nacimiento', '', '30%') + inp('nacionalidad', 'Nacionalidad', '', '30%') +
          inp('direccion', 'Dirección', '', '60%') + inp('cp', 'C.P.', '', '25%') + inp('poblacion', 'Población', '', '45%') + inp('provincia', 'Provincia', 'Asturias', '45%') +
          inp('movil', 'Móvil', '', '30%') + inp('fijo', 'Teléfono fijo', '', '30%') + inp('email', 'e-mail', '', '30%') + '</div>' +
        '<div style="font-size:11.5px;line-height:1.45;color:#334;background:#f5f7fa;border-radius:8px;padding:10px;margin-top:12px;max-height:150px;overflow:auto">' + RGPD.map(function (p) { return '<p style="margin:0 0 6px">' + esc(p) + '</p>'; }).join('') + '</div>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0 4px"><input type="checkbox" data-f="acepto" style="margin-top:3px"> He leído la información sobre protección de datos y doy mi consentimiento *</label>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:4px 0"><input type="checkbox" data-f="imagenes" style="margin-top:3px"> ' + esc(IMAGENES) + ' (opcional)</label>' +
        (fb ? '<div style="font-size:11.5px;line-height:1.45;background:#fff7e6;border-radius:8px;padding:10px;margin-top:8px"><b>' + esc(NADAR_TIT) + '</b><p style="margin:4px 0 0">' + esc(NADAR[0]) + '</p></div><label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:8px 0"><input type="checkbox" data-f="nadar" style="margin-top:3px"> Declaro que sé nadar y/o mantenerme a flote en el agua *</label>' : '') +
        '<p style="font-size:13px;margin:8px 0 4px">Firma</p><canvas width="560" height="180" style="width:100%;border:1px dashed #99a;border-radius:10px;touch-action:none;background:#fff"></canvas>' +
        '<div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn" data-acc="borrar">Borrar firma</button><span style="display:flex;gap:8px"><button type="button" class="btn" data-acc="cerrar">Cerrar</button>' +
        (i + 1 < al.length ? '<button type="button" class="btn" data-acc="saltar">Saltar</button>' : '') + '<button type="button" class="btn btn-primario" data-acc="ok">Firmar y guardar PDF</button></span></div></div>';
      const cv2 = capa.querySelector('canvas'), ctx = cv2.getContext('2d'); let dib = false, hay = false;
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.strokeStyle = '#111';
      const pos = function (e) { const r = cv2.getBoundingClientRect(); return [(e.clientX - r.left) * cv2.width / r.width, (e.clientY - r.top) * cv2.height / r.height]; };
      cv2.addEventListener('pointerdown', function (e) { dib = true; hay = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); cv2.setPointerCapture(e.pointerId); });
      cv2.addEventListener('pointermove', function (e) { if (!dib) return; const p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
      cv2.addEventListener('pointerup', function () { dib = false; });
      capa.querySelector('[data-acc="borrar"]').onclick = function () { ctx.clearRect(0, 0, cv2.width, cv2.height); hay = false; };
      capa.querySelector('[data-acc="cerrar"]').onclick = function () { capa.remove(); };
      const salta = capa.querySelector('[data-acc="saltar"]'); if (salta) salta.onclick = function () { i++; pinta(); };
      capa.querySelector('[data-acc="ok"]').onclick = function () {
        const d = {};
        capa.querySelectorAll('[data-f]').forEach(function (el) { d[el.getAttribute('data-f')] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
        if (!d.nombre || !d.apellidos || !d.dni) { alert('Escribe nombre, apellidos y DNI / NIE / pasaporte.'); return; }
        if (!d.acepto) { alert('Marca la casilla de protección de datos.'); return; }
        if (fb && !d.nadar) { alert('Para este curso hay que marcar la declaración de natación.'); return; }
        if (!hay) { alert('Falta la firma.'); return; }
        const img = cv2.toDataURL('image/png');
        conPdf(function (J) {
          fichaPdf(J, cv, d, img).save('Ficha-' + (d.nombre + ' ' + d.apellidos).replace(/[^\wÁÉÍÓÚÑáéíóúñ ]/g, '').replace(/ +/g, '-') + '.pdf');
          guardar(c, { ficha_firmada: 'Sí' }, 'Ficha de ' + c.n.split(' ')[0] + ' firmada. Guarda el PDF en vuestra carpeta de fichas.');
          i++; if (i < al.length) pinta(); else capa.remove();
        });
      };
    };
    document.body.appendChild(capa); pinta();
  }

  // ---- Acciones ----
  document.addEventListener('click', function (e) {
    if (!QV.estado || !QV.estado.cfg || QV.estado.cfg.cuenta !== 'cancomar') return;
    const g2 = e.target.closest && e.target.closest('[data-cc-asis],[data-cc-generar],[data-cc-sesion],[data-cc-quitarses],[data-cc-ics],[data-cc-asispdf],[data-cc-firmar],[data-cc-nuevo],[data-cc-quitar]');
    if (g2) { accionGrupo(g2); return; }
    const rf = e.target.closest && e.target.closest('[data-cc-renf]');
    if (rf) { renFiltro = rf.getAttribute('data-cc-renf'); QV.pintarVista(); return; }
    const t = e.target.closest && e.target.closest('[data-cc-conv],[data-cc-pago],[data-cc-si],[data-cc-falta],[data-cc-todas]');
    if (!t) return;
    if (t.hasAttribute('data-cc-todas')) { verTodas = !verTodas; QV.pintarVista(); return; }
    if (t.hasAttribute('data-cc-conv')) { sel = t.getAttribute('data-cc-conv'); QV.pintarVista(); return; }
    const c = QV.contacto(t.getAttribute('data-cc-pago') || t.getAttribute('data-cc-si') || t.getAttribute('data-cc-falta'));
    if (!c || !c.ghl) return;
    const cv = convocatorias().filter(function (x) { return deConv(c, x); })[0];
    if (t.hasAttribute('data-cc-pago')) {
      const p = pago(c, cv);
      const v = window.prompt('Pago de ' + c.n + '\n\nLleva pagado ' + eur(p.pagado) + ' de ' + eur(p.total) + '. ¿Cuánto ha pagado ahora? (en €)', p.matriculaPagada ? String(p.pendiente) : String(cv ? cv.matricula : ''));
      if (v == null) return;
      const n = num(v);
      if (!(n > 0)) { QV.aviso('Escribe un importe mayor que 0.', 'alerta'); return; }
      const nuevo = p.pagado + n;
      const cambios = { importe_pagado: String(nuevo) };
      if (!num(campos(c).importe) && p.total) cambios.importe = String(p.total);
      if (p.total && nuevo >= p.total) cambios.pago_confirmado = 'Sí';
      guardar(c, cambios, 'Pago de ' + eur(n) + ' registrado. ' + c.n.split(' ')[0] + ' lleva ' + eur(nuevo) + (p.total ? ' de ' + eur(p.total) : '') + '.');
      return;
    }
    if (t.hasAttribute('data-cc-si')) {
      const campo = t.getAttribute('data-campo');
      const ahora = si(campos(c)[campo]);
      const ch = {}; ch[campo] = ahora ? 'No' : 'Sí';
      guardar(c, ch, (campo === 'ficha_firmada' ? 'Ficha ' : 'Requisitos ') + (ahora ? 'marcados como pendientes' : 'marcados como hechos') + ' · ' + c.n.split(' ')[0]);
      return;
    }
    if (t.hasAttribute('data-cc-falta')) {
      const v = window.prompt('¿Qué le falta a ' + c.n + ' para formalizar la matrícula?\n(por ejemplo: foto del DNI y certificado médico). Déjalo vacío si ya no le falta nada.', campos(c).pendiente_matricula || '');
      if (v == null) return;
      guardar(c, { pendiente_matricula: v.trim() }, v.trim() ? 'Apuntado lo que falta a ' + c.n.split(' ')[0] : 'Ya no le falta nada a ' + c.n.split(' ')[0]);
    }
  });
  function cvDe(clave) { return convocatorias().filter(function (x) { return x.clave === clave; })[0]; }
  function alumnosDe(cv) { return ((QV.estado && QV.estado.contactos) || []).filter(function (c) { return deConv(c, cv); }); }
  function accionGrupo(t) {
    const at = function (n) { return t.getAttribute(n); };
    if (t.hasAttribute('data-cc-nuevo')) {
      const tipo = at('data-cc-nuevo');
      const nombre = window.prompt(tipo === 'profesor' ? 'Nombre del profesor:' : 'Nombre del aula (por ejemplo «Aula 1 · Avilés»):'); if (!nombre || !nombre.trim()) return;
      const email = tipo === 'profesor' ? (window.prompt('Su correo de Google Calendar (opcional):') || '') : '';
      api({ tipo: tipo, nombre: nombre.trim(), email: email.trim() }).then(function () { QV.aviso((tipo === 'profesor' ? 'Profesor' : 'Aula') + ' añadido', 'check'); }).catch(function () {});
      return;
    }
    if (t.hasAttribute('data-cc-quitar')) { if (window.confirm('¿Quitar de la lista?')) api({ tipo: at('data-cc-quitar') + '-quitar', id: at('data-id') }).catch(function () {}); return; }
    if (t.hasAttribute('data-cc-asis')) {
      const c = QV.contacto(at('data-cc-asis')); const cv = convocatorias().filter(function (x) { return deConv(c, x); })[0];
      if (!c || !cv) return;
      const on = t.getAttribute('aria-pressed') === 'true';
      t.setAttribute('aria-pressed', on ? 'false' : 'true');
      api({ tipo: 'asistencia', clave: cv.clave, sesion: at('data-sesion'), contacto: c.ghl, presente: !on }).catch(function () {});
      return;
    }
    const cv = cvDe(at('data-cc-generar') || at('data-cc-sesion') || at('data-cc-quitarses') || at('data-cc-ics') || at('data-cc-asispdf') || at('data-cc-firmar'));
    if (!cv) return;
    const g = grupoDe(cv);
    if (t.hasAttribute('data-cc-generar')) {
      const dias = diasDe(cv);
      if (!dias.length) { QV.aviso('No he podido sacar los días de «' + cv.fechas + '». Añádelos con «Añadir sesión».', 'alerta'); return; }
      const h = window.prompt('Se crearán ' + dias.length + ' sesiones (' + corta(dias[0]) + ' → ' + corta(dias[dias.length - 1]) + ', sin fines de semana en los rangos).\n\nHorario de las clases (hh:mm-hh:mm):', '09:00-14:00');
      if (!h) return;
      const m = h.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/); if (!m) { QV.aviso('Escribe el horario como 09:00-14:00.', 'alerta'); return; }
      const ini = m[1].padStart(2, '0') + ':' + m[2], fin = m[3].padStart(2, '0') + ':' + m[4];
      api({ tipo: 'sesiones', clave: cv.clave, sesiones: dias.map(function (d) { return { fecha: d, inicio: ini, fin: fin, tipo: 'teoria' }; }) }).then(function () { QV.aviso(dias.length + ' sesiones creadas', 'check'); }).catch(function () {});
      return;
    }
    if (t.hasAttribute('data-cc-sesion')) {
      const f = window.prompt('Fecha de la sesión (dd/mm/aaaa):'); if (!f) return;
      const m = f.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) { QV.aviso('Escribe la fecha como 21/12/2026.', 'alerta'); return; }
      const h = window.prompt('Horario (hh:mm-hh:mm):', '09:00-14:00') || ''; const mh = h.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
      const pr = window.confirm('¿Es una sesión de PRÁCTICAS? (Aceptar = prácticas · Cancelar = teoría)');
      const nueva = { fecha: m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'), inicio: mh ? mh[1].padStart(2, '0') + ':' + mh[2] : '09:00', fin: mh ? mh[3].padStart(2, '0') + ':' + mh[4] : '14:00', tipo: pr ? 'practicas' : 'teoria' };
      api({ tipo: 'sesiones', clave: cv.clave, sesiones: (g.sesiones || []).concat([nueva]) }).then(function () { QV.aviso('Sesión añadida', 'check'); }).catch(function () {});
      return;
    }
    if (t.hasAttribute('data-cc-quitarses')) {
      const ses = g.sesiones || [];
      const f = window.prompt('¿Qué sesión quitas? Escribe su fecha (dd/mm):\n' + ses.map(function (x) { return corta(x.fecha) + ' ' + x.inicio; }).join(' · '));
      if (!f) return;
      const m = f.match(/(\d{1,2})\/(\d{1,2})/); if (!m) return;
      const resto = ses.filter(function (x) { const d = deIso(x.fecha); return !(d.getDate() === +m[1] && d.getMonth() + 1 === +m[2]); });
      if (resto.length === ses.length) { QV.aviso('No hay ninguna sesión ese día.', 'alerta'); return; }
      api({ tipo: 'sesiones', clave: cv.clave, sesiones: resto }).then(function () { QV.aviso('Sesión quitada', 'check'); }).catch(function () {});
      return;
    }
    if (t.hasAttribute('data-cc-ics')) { ics(cv); return; }
    if (t.hasAttribute('data-cc-asispdf')) { asistenciaPdf(cv, alumnosDe(cv)); return; }
    if (t.hasAttribute('data-cc-firmar')) { firmar(cv, alumnosDe(cv)); return; }
  }
  document.addEventListener('change', function (e) {
    if (!QV.estado || !QV.estado.cfg || QV.estado.cfg.cuenta !== 'cancomar') return;
    const rn = e.target.closest && e.target.closest('[data-cc-ren]');
    if (rn) { renFiltro = rn.value; QV.pintarVista(); return; }
    const rt = e.target.closest && e.target.closest('[data-cc-rent]');
    if (rt) { renTitulo = rt.value; QV.pintarVista(); return; }
    const gc = e.target.closest && e.target.closest('[data-cc-gcod]');
    if (gc) { api({ tipo: 'grupo', clave: gc.getAttribute('data-cc-gcod'), codigo: gc.value.trim() }).then(function () { QV.aviso('Código de grupo guardado', 'check'); }).catch(function () {}); return; }
    const gp = e.target.closest && e.target.closest('[data-cc-gprof],[data-cc-gaula]');
    if (gp) {
      const op = { tipo: 'grupo', clave: gp.getAttribute('data-cc-gprof') || gp.getAttribute('data-cc-gaula') };
      op[gp.hasAttribute('data-cc-gprof') ? 'profesor' : 'aula'] = gp.value;
      api(op).then(function () { QV.aviso('Grupo actualizado', 'check'); }).catch(function () {});
      return;
    }
    const s = e.target.closest && e.target.closest('[data-cc-anadir]');
    if (!s || !s.value) return;
    const c = QV.contacto(s.value);
    const cv = convocatorias().filter(function (x) { return x.clave === s.getAttribute('data-cc-anadir'); })[0];
    if (!c || !c.ghl || !cv) return;
    if (!window.confirm('¿Añadir a ' + c.n + ' a ' + cv.curso + ' (' + cv.fechas + ')?\n\nSe le pone este curso y su precio (' + eur(cv.total) + ') y pasa a «Solicitud de matrícula». No se le envía nada.')) { s.value = ''; return; }
    guardar(c, { curso: cv.curso, convocatoria: cv.fechas, importe: String(cv.total) }, c.n.split(' ')[0] + ' añadido a ' + cv.curso).then(function () {
      if (QV.cuentas && QV.cuentas.cancomar && QV.cuentas.cancomar.moverEtapa) QV.cuentas.cancomar.moverEtapa(c.id, 'Solicitud de matrícula');
    });
  });

  // La pestaña Alumnos de la cuenta de CANCOMAR usa esta vista; el resto (demo) sigue igual
  const original = QV.VISTA_FN.alumnos;
  QV.VISTA_FN.alumnos = function () {
    const e = QV.estado;
    if (e && e.cfg && e.cfg.cuenta === 'cancomar') return vista();
    return original ? original() : '';
  };
})();
