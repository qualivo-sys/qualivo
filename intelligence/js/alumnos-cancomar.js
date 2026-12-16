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
  let datos = null, cargando = false, sel = null, error = '', verTodas = false;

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
    fetch(API + '?accion=convocatorias', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; }); })
      .then(function (d) { datos = d; cargando = false; error = ''; if (QV.estado && QV.estado.vista === 'alumnos') QV.pintarVista(); })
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
        '<span class="gris" style="font-size:12px">Le pone este curso y su precio, y lo pasa a «Solicitud de matrícula». No le envía nada.</span></div></div>';
    }

    const pend = alumnos.filter(function (x) { return pago(x.c, x.cv).pendiente > 0; }).sort(function (a, b) { return (a.cv.inicio || 0) - (b.cv.inicio || 0); });
    const pagos = '<div class="tarjeta"><h3>' + ico('euro') + 'Pagos pendientes <span class="sub">' + eur(pendiente) + ' en total</span></h3>' +
      (pend.length ? '<div class="al-plazas">' + pend.slice(0, 30).map(function (x) {
        const p = pago(x.c, x.cv);
        return '<div class="al-plaza"><span class="al-link" data-abrir="' + esc(x.c.id) + '">' + QV.avatar(x.c) + '<span><b>' + esc(x.c.n) + '</b><span class="gris">' + esc(x.cv.curso) + ' · ' + esc(x.cv.fechas) + '</span></span></span><span style="text-align:right"><b>' + eur(p.pendiente) + '</b><br><span class="gris" style="font-size:11.5px">' + (p.matriculaPagada ? 'resto al inicio del curso' : 'falta la matrícula') + '</span></span></div>';
      }).join('') + '</div>' : '<p class="gris" style="margin-top:8px">No hay pagos pendientes de los alumnos en convocatorias.</p>') + '</div>';

    return cab + kp + tarjetas + detalle + '<div class="rejilla r-2" style="margin-top:12px">' + pagos +
      '<div class="tarjeta"><h3>' + ico('formacion') + 'Lo siguiente <span class="sub">fase 2</span></h3><p class="gris" style="font-size:13px;margin-top:8px">Profesores y aulas de cada grupo, calendario de clases, firma de la ficha en la tablet, listados de asistencia e impresos para Pesca, Capitanía y Marina Mercante.</p></div></div>';
  }

  // ---- Acciones ----
  document.addEventListener('click', function (e) {
    if (!QV.estado || !QV.estado.cfg || QV.estado.cfg.cuenta !== 'cancomar') return;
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
  document.addEventListener('change', function (e) {
    if (!QV.estado || !QV.estado.cfg || QV.estado.cfg.cuenta !== 'cancomar') return;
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
