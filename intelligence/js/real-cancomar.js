/* Cuenta privada de CANCOMAR: /intelligence/?cuenta=cancomar
 * Pide la contraseña, lee /api/intelligence-cancomar/?accion=tablero (solo con sesión) y pinta una vista
 * sencilla del embudo «CANCOMAR · Formación marítima» con los datos reales de su subcuenta de GHL:
 * interesados por etapa, quién necesita atención y la lista de interesados.
 * Solo lectura: no envía mensajes ni mueve oportunidades. En el código no hay ni un dato real. */
(function () {
  'use strict';
  const QV = window.QV;
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const $ = function (s) { return document.querySelector(s); };
  const API = '/api/intelligence-cancomar/';
  const DIA = 86400000;
  let datos = null, reloj = null;

  function estilos() {
    if ($('#ccStyle')) return;
    const st = document.createElement('style'); st.id = 'ccStyle';
    st.textContent =
      '#cc{min-height:100vh;background:var(--fondo);padding:20px 16px 48px}' +
      '#cc *{box-sizing:border-box}' +
      '.cc-caja{max-width:1180px;margin:0 auto}' +
      '.cc-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}' +
      '.cc-top h1{font-size:22px;line-height:1.2;margin:4px 0 0}' +
      '.cc-top .gris{font-size:12.5px;color:var(--gris-2)}' +
      '.cc-bot{display:flex;gap:8px;flex-wrap:wrap}' +
      '.cc-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}' +
      '.cc-k{background:var(--superficie);border:1px solid var(--borde);border-radius:12px;padding:14px}' +
      '.cc-k b{display:block;font-size:26px;line-height:1.1}' +
      '.cc-k span{font-size:12px;color:var(--gris)}' +
      '.cc-k.alerta{border-color:var(--coral);background:var(--coral-bg)}' +
      '.cc-sec{background:var(--superficie);border:1px solid var(--borde);border-radius:12px;padding:16px;margin-bottom:14px}' +
      '.cc-sec h2{font-size:15px;margin:0 0 12px}' +
      '.cc-etapas{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}' +
      '.cc-et{border:1px solid var(--borde-2);border-radius:10px;padding:10px;min-width:0}' +
      '.cc-et b{display:block;font-size:22px}' +
      '.cc-et span{display:block;font-size:12px;color:var(--gris);overflow-wrap:anywhere}' +
      '.cc-et.si{border-color:var(--verde);background:var(--verde-bg)}' +
      '.cc-lista{display:flex;flex-direction:column;gap:8px}' +
      '.cc-fila{display:grid;grid-template-columns:1.2fr 2fr 1.3fr .9fr .8fr;gap:10px;align-items:center;border:1px solid var(--borde-2);border-radius:10px;padding:10px 12px}' +
      '.cc-fila.cab{border:0;padding:0 12px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gris-2)}' +
      '.cc-fila>div{min-width:0;overflow-wrap:anywhere}' +
      '.cc-fila small{display:block;color:var(--gris-2);font-size:12px}' +
      '.cc-l{display:none;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gris-2)}' +
      '.cc-badge{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.05em;padding:2px 6px;border-radius:6px;margin-left:6px;vertical-align:1px}' +
      '.cc-badge.prueba{background:#FFF3C4;color:#7A5B00}' +
      '.cc-badge.at{background:var(--coral-bg);color:var(--coral)}' +
      '.cc-vacio{text-align:center;padding:28px 12px;color:var(--gris)}' +
      '.cc-vacio b{display:block;color:var(--tinta);font-size:16px;margin-bottom:6px}' +
      '.cc-nota{font-size:12px;color:var(--gris-2);margin-top:10px}' +
      '@media (max-width:1000px){.cc-etapas{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
      '@media (max-width:720px){.cc-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.cc-etapas{grid-template-columns:repeat(2,minmax(0,1fr))}' +
      '.cc-fila{grid-template-columns:1fr 1fr}.cc-fila.cab{display:none}.cc-fila>div:first-child,.cc-fila>div:nth-child(2){grid-column:1/-1}.cc-l{display:block}}';
    document.head.appendChild(st);
  }

  function pantalla() {
    estilos();
    ['#app', '#inicio', '#acceso'].forEach(function (s) { const e = $(s); if (e) e.hidden = true; });
    let el = $('#cc');
    if (!el) { el = document.createElement('section'); el.id = 'cc'; document.body.insertBefore(el, document.body.firstChild); }
    el.hidden = false;
    return el;
  }
  function caja(html) {
    const el = pantalla();
    el.className = 'inicio';
    el.innerHTML = '<div class="inicio-caja" style="max-width:420px"><img class="inicio-logo" src="/assets/img/qualivo-logo.png" alt="Qualivo" width="132" height="32">' +
      '<p class="eyebrow">Intelligence System · CANCOMAR</p>' + html + '</div>';
    return el;
  }
  function pantallaClave(mensaje) {
    if (reloj) { clearInterval(reloj); reloj = null; }
    caja('<h1 style="font-size:26px">Tus alumnos y tus cursos</h1>' +
      '<form id="formClave" class="inicio-empresa" style="margin-top:8px" autocomplete="on">' +
        '<label for="clave">Contraseña</label><input id="clave" name="password" type="password" autocomplete="current-password" required>' +
        '<p id="claveError" style="color:var(--coral);font-size:13px;min-height:20px;margin-top:8px">' + esc(mensaje || '') + '</p>' +
        '<button class="btn btn-primario btn-grande" type="submit" style="width:100%">Entrar</button></form>' +
      '<p class="inicio-nota">Solo lectura: desde aquí no se envía nada a nadie ni se cambia nada.</p>');
    $('#clave').focus();
    $('#formClave').addEventListener('submit', function (e) {
      e.preventDefault();
      const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Entrando…';
      fetch(API + '?accion=entrar', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clave: $('#clave').value }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (x) { if (!x.ok) { b.disabled = false; b.textContent = 'Entrar'; $('#claveError').textContent = x.d.error || 'No se ha podido entrar.'; return; } cargar(false); })
        .catch(function () { b.disabled = false; b.textContent = 'Entrar'; $('#claveError').textContent = 'Sin conexión. Prueba otra vez.'; });
    });
  }
  function cargar(fresco, silencioso) {
    if (!silencioso) caja('<h1 style="font-size:24px">Leyendo tus contactos…</h1><p class="inicio-nota">Se leen en directo de tu CRM. Tarda unos segundos.</p>');
    return fetch(API + '?accion=tablero' + (fresco ? '&fresco=1' : ''), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { pantallaClave(); return null; }
        return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; });
      })
      .then(function (d) { if (d) pintar(d); })
      .catch(function (err) { if (silencioso && datos) return; pantallaClave(err.message); });
  }

  const hora = function (t) { const d = new Date(t); return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); };
  function dias(t) {
    if (!t) return '—';
    const n = Math.floor((Date.now() - t) / DIA);
    if (n <= 0) { const h = Math.floor((Date.now() - t) / 3600000); return h <= 0 ? 'hace un momento' : 'hace ' + h + ' h'; }
    return n === 1 ? 'hace 1 día' : 'hace ' + n + ' días';
  }
  function fecha(s) {
    if (!s) return '';
    const t = Date.parse(s); if (isNaN(t)) return s;
    return new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const atencion = function (c) { return c.estado === 'open' && c.etapa <= 0; };

  function fila(c) {
    const f = c.campos || {};
    const curso = f.curso || f.curso_familia || 'Curso sin indicar';
    const extra = [f.curso && f.curso_familia ? f.curso_familia : '', f.convocatoria ? 'Convocatoria: ' + f.convocatoria : ''].filter(Boolean).join(' · ');
    return '<div class="cc-fila">' +
      '<div><b>' + esc(c.n) + '</b>' + (c.prueba ? '<span class="cc-badge prueba">PRUEBA</span>' : '') + (atencion(c) ? '<span class="cc-badge at">Por contactar</span>' : '') +
        (f.situacion ? '<small>' + esc(f.situacion) + '</small>' : '') + '</div>' +
      '<div><span class="cc-l">Curso</span>' + esc(curso) + (extra ? '<small>' + esc(extra) + '</small>' : '') + '</div>' +
      '<div><span class="cc-l">Etapa</span>' + esc(c.etapaNombre) + (f.certificado_caduca ? '<small>Certificado caduca: ' + esc(fecha(f.certificado_caduca)) + '</small>' : '') + '</div>' +
      '<div><span class="cc-l">Origen</span>' + esc(f.origen || '—') + '</div>' +
      '<div><span class="cc-l">Entró</span>' + esc(dias(c.creado)) + '</div>' +
    '</div>';
  }

  function pintar(d) {
    datos = d;
    const el = pantalla(); el.className = '';
    const cs = (d.contactos || []).slice().sort(function (a, b) { return (b.creado || 0) - (a.creado || 0); });
    const reales = cs.filter(function (c) { return !c.prueba; });
    const at = cs.filter(atencion);
    const etapas = d.etapas || [];
    const nEt = etapas.map(function (_, i) { return cs.filter(function (c) { return c.etapa === i; }).length; });
    const sinEmbudo = cs.filter(function (c) { return c.etapa < 0; }).length;
    const iMat = etapas.findIndex(function (e) { return /matriculad/i.test(e); });
    const vacio = '<div class="cc-vacio"><b>Aún no hay peticiones.</b>En cuanto alguien escriba al WhatsApp del centro, aparecerá aquí.</div>';
    el.innerHTML = '<div class="cc-caja">' +
      '<div class="cc-top"><div><img src="/assets/img/qualivo-logo.png" alt="Qualivo" width="104" height="25"><p class="eyebrow" style="margin-top:10px">Intelligence System · CANCOMAR</p>' +
        '<h1>¿Quién ha pedido información y en qué punto está?</h1>' +
        '<span class="gris">Datos reales de tu CRM · ' + esc(d.embudo || '') + ' · actualizado a las ' + esc(hora(d.generado)) + '</span></div>' +
        '<div class="cc-bot"><button class="btn btn-verde" type="button" data-cc="actualizar">Actualizar</button><button class="btn" type="button" data-cc="salir">Salir</button></div></div>' +
      '<div class="cc-kpis">' +
        '<div class="cc-k"><b>' + cs.length + '</b><span>Interesados en total' + (cs.length - reales.length ? ' (' + (cs.length - reales.length) + ' de prueba)' : '') + '</span></div>' +
        '<div class="cc-k' + (at.length ? ' alerta' : '') + '"><b>' + at.length + '</b><span>Necesitan atención: aún sin contactar</span></div>' +
        '<div class="cc-k"><b>' + (iMat > -1 ? nEt[iMat] : 0) + '</b><span>Matriculados y pagados</span></div>' +
        '<div class="cc-k"><b>' + cs.filter(function (c) { return c.creado && Date.now() - c.creado < 7 * DIA; }).length + '</b><span>Entraron en los últimos 7 días</span></div>' +
      '</div>' +
      '<div class="cc-sec"><h2>Interesados por etapa</h2><div class="cc-etapas">' +
        etapas.map(function (e, i) { return '<div class="cc-et' + (nEt[i] ? ' si' : '') + '"><b>' + nEt[i] + '</b><span>' + esc(e) + '</span></div>'; }).join('') + '</div>' +
        (sinEmbudo ? '<p class="cc-nota">' + sinEmbudo + ' contacto' + (sinEmbudo > 1 ? 's' : '') + ' aún sin oportunidad en el embudo (aparece' + (sinEmbudo > 1 ? 'n' : '') + ' en la lista).</p>' : '') + '</div>' +
      '<div class="cc-sec"><h2>Necesitan atención <span class="gris" style="font-weight:500;font-size:13px">· en «Petición nueva» y aún sin pasar a «Contactado»</span></h2>' +
        (at.length ? '<div class="cc-lista">' + at.map(fila).join('') + '</div>' : '<div class="cc-vacio"><b>Nadie esperando.</b>Todas las peticiones ya están contactadas.</div>') + '</div>' +
      '<div class="cc-sec"><h2>Todos los interesados</h2>' +
        (cs.length ? '<div class="cc-lista"><div class="cc-fila cab"><div>Nombre</div><div>Curso</div><div>Etapa</div><div>Origen</div><div>Entró</div></div>' + cs.map(fila).join('') + '</div>' : vacio) +
        '<p class="cc-nota">Se actualiza solo cada minuto. Sin teléfonos ni correos: los nombres salen abreviados. Las etapas se cambian en el CRM.</p></div>' +
    '</div>';
    if (!reloj) reloj = setInterval(function () { if (!document.hidden) cargar(false, true); }, 60000);
  }

  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc]');
    if (!b) return;
    if (b.getAttribute('data-cc') === 'actualizar') { b.disabled = true; b.textContent = 'Actualizando…'; cargar(true, true); return; }
    fetch(API + '?accion=salir', { method: 'POST', credentials: 'same-origin' }).finally(function () { datos = null; pantallaClave('Has salido.'); });
  });
  QV.cuentas = QV.cuentas || {};
  QV.cuentas.cancomar = { arrancar: function () { cargar(false); }, recargar: function () { cargar(true); }, pintarBarra: function () {} };
})();
