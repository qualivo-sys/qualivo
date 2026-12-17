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
        (!(acad.profesores || []).length || !(acad.aulas || []).length ? '<span class="gris" style="font-size:12px">Añade profesores y aulas abajo, en «Profesores y aulas».</span>' : '') + '</div>' +
      '<div style="margin:14px 0 8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:13.5px">Sesiones</b> <span class="gris" style="font-size:12.5px">' + (ses.length ? ses.length + ' · ' + corta(ses[0].fecha) + ' → ' + corta(ses[ses.length - 1].fecha) : 'todavía sin sesiones') + '</span>' +
        (!ses.length && cv.inicio ? '<button class="btn btn-mini btn-primario" type="button" data-cc-generar="' + esc(cv.clave) + '">Crear las sesiones desde «' + esc(cv.fechas) + '»</button>' : '') +
        '<button class="btn btn-mini" type="button" data-cc-sesion="' + esc(cv.clave) + '">Añadir sesión</button>' +
        (ses.length ? '<button class="btn btn-mini" type="button" data-cc-quitarses="' + esc(cv.clave) + '">Quitar una sesión</button>' : '') + '</div>' +
      tabla +
      '<div class="al-botones">' +
        (ses.length ? '<button class="btn btn-mini" type="button" data-cc-ics="' + esc(cv.clave) + '">' + ico('calendario') + 'Calendario del grupo (.ics)</button>' : '') +
        (al.length ? '<button class="btn btn-mini" type="button" data-cc-asispdf="' + esc(cv.clave) + '">' + ico('formulario') + 'Listado de asistencia (PDF)</button>' : '') +
        (al.length ? '<button class="btn btn-mini btn-primario" type="button" data-cc-firmar="' + esc(cv.clave) + '">' + ico('persona') + 'Firmar fichas en la tablet</button>' : '') +
      '</div><p class="gris" style="font-size:12px;margin-top:6px">El calendario se importa en Google Calendar del profesor. Los impresos oficiales de Pesca, Capitanía y Marina Mercante se añadirán con vuestras plantillas.</p></div>';
  }
  // Renovaciones (Fico, 11-dic): a quién le caduca el certificado, por los próximos meses o por año
  function renovacionesHtml(cs) {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const filas = [];
    cs.forEach(function (c) {
      const f = campos(c);
      [['certificado', 'certificado_caduca']].forEach(function (k) {
        const t = Date.parse(f[k[1]]); if (isNaN(t)) return;
        filas.push({ c: c, cert: f[k[0]] || f.curso || 'Certificado', fecha: new Date(t) });
      });
    });
    const anios = Array.from(new Set(filas.map(function (x) { return x.fecha.getFullYear(); }))).sort();
    const pasa = function (x) {
      if (renFiltro === 'caducados') return x.fecha < hoy;
      if (/^\d{4}$/.test(renFiltro)) return x.fecha.getFullYear() === +renFiltro;
      const lim = new Date(hoy); lim.setMonth(lim.getMonth() + (+renFiltro || 6));
      return x.fecha >= hoy && x.fecha <= lim;
    };
    const vis = filas.filter(pasa).sort(function (a, b) { return a.fecha - b.fecha; });
    const opts = [['6', 'Caducan en los próximos 6 meses'], ['12', 'Caducan en los próximos 12 meses'], ['caducados', 'Ya caducados']].concat(anios.map(function (a) { return [String(a), 'Caducan en ' + a]; }));
    const fmt = function (d) { return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); };
    return '<div class="tarjeta" style="margin-top:12px"><h3>' + ico('ciclo') + 'Renovaciones <span class="sub">' + filas.length + ' con fecha de caducidad en el CRM</span></h3>' +
      '<div style="margin:10px 0"><select data-cc-ren style="height:32px;border:1px solid var(--borde);border-radius:8px;font:inherit">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === renFiltro ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>' +
      (vis.length ? '<div class="al-plazas">' + vis.map(function (x) {
        const dias = Math.round((x.fecha - hoy) / 86400000);
        return '<div class="al-plaza"><span class="al-link" data-abrir="' + esc(x.c.id) + '">' + QV.avatar(x.c) + '<span><b>' + esc(x.c.n) + '</b><span class="gris">' + esc(x.cert) + '</span></span></span><span style="text-align:right"><b>' + fmt(x.fecha) + '</b><br><span class="gris" style="font-size:11.5px">' + (dias < 0 ? 'caducado' : 'en ' + (dias < 60 ? dias + ' días' : Math.round(dias / 30) + ' meses')) + '</span></span></div>';
      }).join('') + '</div>'
        : '<p class="gris" style="font-size:13px">' + (filas.length ? 'Nadie en este filtro.' : 'Todavía no hay fechas de caducidad en el CRM. Se rellenan en la ficha de cada persona (campo «Certificado caduca») y se completarán al cruzar con vuestra base de alumnos.') + '</p>') + '</div>';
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
  function asistenciaPdf(cv, al) {
    const g = grupoDe(cv), ses = g.sesiones || [];
    conPdf(function (J) {
      const doc = new J({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      doc.setFontSize(14); doc.text('CANCOMAR · Listado de asistencia', 14, 16);
      doc.setFontSize(10); doc.text(cv.curso + ' · ' + cv.fechas, 14, 23);
      doc.text('Profesor: ' + (nombreDe(acad.profesores, g.profesor) || '—') + '    Aula: ' + (nombreDe(acad.aulas, g.aula) || '—'), 14, 29);
      const cols = ses.length ? ses.slice(0, 14) : [{ fecha: '' }];
      const x0 = 14, wN = 70, wC = Math.min(14, (283 - x0 - wN - 40) / cols.length), y0 = 38, h = 9;
      doc.setFontSize(8);
      doc.rect(x0, y0, wN, h); doc.text('Alumno', x0 + 2, y0 + 6);
      cols.forEach(function (c, i) { doc.rect(x0 + wN + i * wC, y0, wC, h); doc.text(c.fecha ? corta(c.fecha) : 'Fecha', x0 + wN + i * wC + 1, y0 + 6); });
      doc.rect(x0 + wN + cols.length * wC, y0, 40, h); doc.text('Firma', x0 + wN + cols.length * wC + 2, y0 + 6);
      al.forEach(function (c, r) {
        const y = y0 + h * (r + 1);
        doc.rect(x0, y, wN, h); doc.text(String(c.n), x0 + 2, y + 6);
        cols.forEach(function (s2, i) { doc.rect(x0 + wN + i * wC, y, wC, h); if (s2.id && ((g.asistencia || {})[s2.id] || {})[c.ghl]) doc.text('X', x0 + wN + i * wC + wC / 2 - 1, y + 6); });
        doc.rect(x0 + wN + cols.length * wC, y, 40, h);
      });
      doc.setFontSize(7); doc.text('Generado desde el panel de CANCOMAR · ' + new Date().toLocaleDateString('es-ES') + (ses.length > 14 ? ' · se muestran las 14 primeras sesiones' : ''), 14, 200);
      doc.save('Asistencia-' + cv.clave.replace(/ /g, '-') + '.pdf');
    });
  }
  // Firma en la tablet: el alumno escribe su nombre completo y DNI (no salen del navegador: solo van al PDF) y firma
  function firmar(cv, al) {
    let i = 0;
    const capa = document.createElement('div');
    capa.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.6);display:grid;place-items:center;padding:16px';
    const pinta = function () {
      const c = al[i];
      capa.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;max-width:640px;width:100%;max-height:94vh;overflow:auto;padding:20px">' +
        '<p style="font-size:12px;color:#667;margin:0 0 4px">Ficha de matrícula · ' + (i + 1) + ' de ' + al.length + '</p><h2 style="margin:0 0 4px;font-size:20px">' + esc(cv.curso) + '</h2><p style="margin:0 0 12px;color:#556">' + esc(cv.fechas) + '</p>' +
        '<label style="display:block;font-size:13px;margin-bottom:8px">Nombre y apellidos<input data-f="nombre" style="display:block;width:100%;height:40px;border:1px solid #ccd;border-radius:8px;padding:0 10px;font:inherit;margin-top:4px" placeholder="' + esc(c.n) + '"></label>' +
        '<label style="display:block;font-size:13px;margin-bottom:12px">DNI o NIE<input data-f="dni" style="display:block;width:100%;height:40px;border:1px solid #ccd;border-radius:8px;padding:0 10px;font:inherit;margin-top:4px"></label>' +
        '<p style="font-size:12px;line-height:1.45;color:#334;background:#f5f7fa;border-radius:8px;padding:10px">Protección de datos: sus datos se incorporan a un fichero titularidad de CANTABRICA CONSULTORES MARITIMOS S.L. para gestionar su formación, la expedición de certificados y las comunicaciones relacionadas. Puede ejercer sus derechos de acceso, rectificación, supresión y oposición en calle Puerto de Somiedo, 2 – Bajo (33207) Gijón o en cancomar@cancomar.es.</p>' +
        '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:10px 0"><input type="checkbox" data-f="acepto"> He revisado mis datos y acepto el tratamiento de mis datos</label>' +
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
        const nom = capa.querySelector('[data-f="nombre"]').value.trim(), dni = capa.querySelector('[data-f="dni"]').value.trim();
        if (!nom || !dni) { alert('Escribe el nombre completo y el DNI o NIE.'); return; }
        if (!capa.querySelector('[data-f="acepto"]').checked) { alert('Marca la casilla de aceptación.'); return; }
        if (!hay) { alert('Falta la firma.'); return; }
        const img = cv2.toDataURL('image/png');
        conPdf(function (J) {
          const doc = new J({ unit: 'mm', format: 'a4' });
          doc.setFontSize(15); doc.text('CANCOMAR · Ficha de matrícula', 15, 20);
          doc.setFontSize(11); doc.text('Curso: ' + cv.curso, 15, 32); doc.text('Convocatoria: ' + cv.fechas, 15, 39);
          doc.text('Alumno: ' + nom, 15, 50); doc.text('DNI/NIE: ' + dni, 15, 57); doc.text('Fecha de firma: ' + new Date().toLocaleString('es-ES'), 15, 64);
          doc.setFontSize(9); doc.text(doc.splitTextToSize('Protección de datos: sus datos se incorporan a un fichero titularidad de CANTABRICA CONSULTORES MARITIMOS S.L. para gestionar su formación, la expedición de certificados y las comunicaciones relacionadas. Puede ejercer sus derechos de acceso, rectificación, supresión y oposición en calle Puerto de Somiedo, 2 – Bajo (33207) Gijón o en cancomar@cancomar.es. El alumno declara haber revisado sus datos y acepta su tratamiento.', 180), 15, 76);
          doc.setFontSize(11); doc.text('Firma del alumno:', 15, 108); doc.addImage(img, 'PNG', 15, 112, 120, 38);
          doc.save('Ficha-' + nom.replace(/[^\wÁÉÍÓÚÑáéíóúñ ]/g, '').replace(/ +/g, '-') + '.pdf');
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
