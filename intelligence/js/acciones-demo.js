/* Acciones de la ficha y del tablero en la DEMO (28-sep): lo mismo que el modo real
 * (generar mensaje, activar el agente de WhatsApp, llamada de Raquel en directo,
 * accesos de contacto y mover de etapa arrastrando), pero simulado: no sale nada
 * ni se toca ningún CRM. En modo real, todo esto lo hace real.js. */
(function () {
  'use strict';
  const QV = window.QV, M = QV.motor;
  const esc = function (s) { return QV.esc(s); };
  const E = function () { return QV.estado; };
  const esDemo = function () { return !(E().cfg && E().cfg.real); };

  function toast(txt) {
    let t = document.getElementById('toastDemo');
    if (!t) { t = document.createElement('div'); t.id = 'toastDemo'; t.className = 'toast-demo'; document.body.appendChild(t); }
    t.textContent = txt;
    t.classList.add('visible');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('visible'); }, 2600);
  }
  function cajaDe(el) { const b = el && el.closest && el.closest('[data-bloque-real]'); return b ? b.querySelector('.accion-real-caja') : null; }
  function pintar(box, html) { if (box) box.innerHTML = html; }
  function nombre(c) { return c ? c.n.split(' ')[0] : ''; }
  function refrescar(id) {
    M.evaluarTodos(E());
    if (!document.getElementById('ficha').hidden && E().fichaId === id) QV.abrirFicha(id); else QV.pintarTodo();
  }

  function borrador(box, c, modo) {
    const b = QV.copilot && QV.copilot.borrador ? QV.copilot.borrador(c) : { texto: 'Hola ' + nombre(c) + ', ¿cómo lo llevas?' };
    const agente = modo === 'agente';
    pintar(box, '<p class="nota-ar">' + esc(agente ? 'Así empezaría el agente. Al enviarlo, contesta solo a ' + nombre(c) + ' a partir de ahora y te avisa cuando haga falta una persona.' : 'Borrador del agente con su conversación y su siguiente acción. Edítalo si quieres.') + '</p>' +
      '<textarea class="ar-texto">' + esc(b.texto) + '</textarea><div class="fila">' +
      (agente ? '<button class="btn btn-mini btn-primario" type="button" data-real="agente-enviar" data-id="' + c.id + '">Enviar y activar el agente</button>'
              : '<button class="btn btn-mini btn-primario" type="button" data-real="enviar" data-id="' + c.id + '">Enviar por WhatsApp</button>') +
      '<button class="btn btn-mini" type="button" data-real="copiar">Copiar</button><button class="btn btn-mini" type="button" data-real="cerrar">Descartar</button></div>');
  }

  // «Llamada de Raquel» en la demo (9-oct): o la simulación de siempre, o una
  // llamada DE VERDAD al móvil de quien mira la demo (api/prueba.js: Raquel hace
  // de recepcionista del negocio, y al colgar llega el correo del dueño). La web
  // del negocio puede venir en el enlace (?web=nuriaroure.com) para no pedirla, o
  // una ficha ya hecha (?preset=nuria, api/_fichas/nuria.json).
  const SECTOR_PRUEBA = { clinica: 'clinicas', cirugia: 'clinicas', nutricion: 'clinicas', osteopatia: 'clinicas', reformas: 'reformas', inmobiliaria: 'asesorias', b2b: 'asesorias', consultoria: 'asesorias', agencias: 'asesorias', marketing: 'asesorias', formacion: 'formacion', fp: 'formacion', aviacion: 'formacion', creativa: 'formacion', bsc: 'formacion', camakeup: 'formacion', phiacademy: 'formacion', gestalt: 'formacion', cancomar: 'formacion', escac: 'formacion', igma: 'formacion', dentalmarin: 'clinicas', academia: 'formacion', musica: 'formacion', masters: 'formacion', maritima: 'formacion', lanzamientos: 'formacion', sueno: 'formacion' };
  const ERR_PRUEBA = { nombre: 'Falta tu nombre.', telefono: 'Ese móvil no es válido: tiene que ser un móvil español.', email: 'Ese correo no es válido.', web: 'Falta la web del negocio.', ya_hoy: 'Ese móvil ya ha hecho hoy todas las llamadas de prueba permitidas. Mañana puedes repetir.', tope: 'Hoy ya se han hecho todas las llamadas de prueba. Mañana vuelve a estar disponible.', llamada: 'La llamada no ha podido salir. Avisamos al equipo; prueba en unos minutos.' };
  const param = function (k) { try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; } };

  function elegirLlamada(box, c) {
    pintar(box, '<p class="nota-ar">Raquel puede llamar a ' + esc(nombre(c)) + ' (simulado, sin sonido) o llamarte a ti ahora, de verdad: te llama como si fueras ' + esc(nombre(c)) + ', con lo que dice el CRM (' + esc(etapaDe(c)) + '). Tú haces de ' + esc(nombre(c)) + '.</p>' +
      '<div class="fila"><button class="btn btn-mini btn-primario" type="button" data-real="llamar-yo" data-id="' + c.id + '">Que me llame a mí</button>' +
      '<button class="btn btn-mini" type="button" data-real="llamar-sim" data-id="' + c.id + '">Ver la simulación</button>' +
      '<button class="btn btn-mini" type="button" data-real="cerrar">Cerrar</button></div>');
  }

  function formLlamada(box, c) {
    const web = param('web') || param('preset');
    const campo = function (k, ph, tipo, extra) { return '<input class="ar-campo" data-campo="' + k + '" type="' + tipo + '" placeholder="' + esc(ph) + '" ' + (extra || '') + ' style="width:100%;font:inherit;font-size:13.5px;padding:9px 10px;margin-top:6px;border:1px solid var(--borde);border-radius:8px;background:var(--superficie);color:var(--tinta)">'; };
    pintar(box, '<p class="nota-ar">Te llama Raquel en menos de un minuto desde un número español, como si fueras ' + esc(nombre(c)) + '. Al colgar te llega al correo lo que verías como dueño: ficha, resumen, grabación y siguiente paso. Hasta cinco pruebas por móvil y día, de 9:00 a 21:00.</p>' +
      campo('nombre', 'Tu nombre', 'text', 'autocomplete="given-name"') +
      campo('telefono', 'Tu móvil (6XX XXX XXX)', 'tel', 'autocomplete="tel"') +
      campo('email', 'Tu correo (te llega el resumen)', 'email', 'autocomplete="email"') +
      (web ? '' : campo('web', 'Web del negocio (de ahí saca lo que sabe)', 'text', '')) +
      '<label class="nota-ar" style="display:flex;gap:6px;align-items:flex-start;margin-top:8px"><input type="checkbox" data-campo="acepto"> Acepto recibir ahora una llamada de prueba de una agente de voz y el correo con el resumen.</label>' +
      '<p class="err-ar" data-error hidden></p>' +
      '<div class="fila"><button class="btn btn-mini btn-primario" type="button" data-real="llamar-yo-enviar" data-id="' + c.id + '">Llamadme ahora</button>' +
      '<button class="btn btn-mini" type="button" data-real="cerrar">Cancelar</button></div>');
  }

  function etapaDe(c) { return c.etapaTxt || (E().cfg.etapaTxt ? E().cfg.etapaTxt(c.etapa) : '') || ''; }
  // Lo que Raquel sabe del contacto al llamar: lo mismo que se ve en la ficha.
  function contextoDe(c) {
    if (!c) return null;
    const x = c.x || {}, nba = x.nba || {};
    let hist = [];
    try { hist = M.timeline(c, E().cfg, E().ahora).slice(-6).map(function (h) { return h.texto; }); } catch (e) { /* sin historial */ }
    const suyo = (c.conv || []).filter(function (m) { return m.de === 'c'; }).slice(-1)[0];
    return { contacto: nombre(c), etapa: etapaDe(c), interes: c.prod || '', porque: x.porque || '', accion: [nba.accion, nba.por].filter(Boolean).join(': '),
      historial: hist, escribio: suyo ? suyo.texto : '', objetivo: (E().cfg.t && E().cfg.t.objetivoPaso) || '' };
  }

  function enviarLlamada(box, b, c) {
    const v = function (k) { const el = box.querySelector('[data-campo="' + k + '"]'); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; };
    const err = box.querySelector('[data-error]');
    const fallo = function (t) { if (err) { err.textContent = t; err.hidden = false; } b.disabled = false; b.textContent = 'Llamadme ahora'; };
    if (!v('acepto')) return fallo('Marca la casilla para que podamos llamarte.');
    const datos = { nombre: v('nombre'), telefono: v('telefono'), email: v('email'), web: param('web') || v('web'), preset: param('preset'), sector: SECTOR_PRUEBA[E().cfg.id] || 'otro', agente: 'Raquel', negocio: param('empresa'), contexto: contextoDe(c) };
    b.disabled = true; b.textContent = 'Llamando…';
    fetch('/api/prueba/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.ok && j.estado === 'llamando') {
          pintar(box, '<p class="ok-ar"><span class="punto-vivo"></span>Te está llamando ' + esc(j.agente || 'Raquel') + ' de ' + esc(j.negocio || datos.negocio || 'el negocio') + '. Coge el móvil.</p>' +
            '<p class="nota-ar" style="margin-top:6px">Haz de ' + esc(datos.contexto ? datos.contexto.contacto : 'cliente') + ': Raquel ya sabe en qué punto estás. Al colgar te llega el correo con la ficha, el resumen y la grabación.</p><div class="fila"><button class="btn btn-mini" type="button" data-real="cerrar">Cerrar</button></div>');
        } else if (j.ok && j.estado === 'fuera_horario') {
          pintar(box, '<p class="ok-ar">Apuntado. Las llamadas de prueba salen de ' + (j.desde || 9) + ':00 a 21:00; vuelve a probar en ese horario.</p>');
        } else fallo(ERR_PRUEBA[j.error] || 'No se ha podido lanzar la llamada.');
      })
      .catch(function () { fallo('No hay conexión con el servidor. Prueba de nuevo.'); });
  }

  // Llamada simulada en directo: marcando → sonando → hablando → resultado
  function llamar(box, c) {
    const mmss = function (s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const quien = esc(nombre(c));
    const T = E().cfg.t;
    const agenda = (c.x && c.x.int >= 45) || c.s.noshow;
    const pasos = [[1200, 'Marcando…'], [2400, 'Sonando…']];
    let i = 0;
    function vivo(txt) { pintar(box, '<p class="ok-ar"><span class="punto-vivo"></span>Raquel · ' + quien + ' · ' + txt + '</p><p class="nota-ar">Demo: la llamada es simulada. Con tus datos, Raquel llama de verdad y el resultado queda en tu CRM.</p>'); }
    function siguiente() {
      if (!box.isConnected) return;
      if (i < pasos.length) { vivo(pasos[i][1]); setTimeout(siguiente, pasos[i++][0]); return; }
      let s = 0;
      const h = setInterval(function () {
        if (!box.isConnected) { clearInterval(h); return; }
        s += 7; vivo('<b>Hablando</b> · ' + mmss(s));
        if (s >= 84) { clearInterval(h); fin(s); }
      }, 500);
    }
    function fin(seg) {
      const res = agenda ? 'agendo' : 'hablo';
      const resumen = agenda
        ? nombre(c) + ' ha cogido y confirma que sigue interesado en ' + (c.prod || 'lo que pidió') + '. ' + (c.s.noshow ? 'Se disculpa por no haber venido. ' : '') + 'Queda ' + (T.cita || 'la cita') + ' para el jueves a las 12:00 y le llega la confirmación por WhatsApp.'
        : nombre(c) + ' ha cogido. Le interesa ' + (c.prod || 'lo que pidió') + ', pero ahora no puede decidir. Pide que le escribamos por WhatsApp con la información y volver a hablar la semana que viene.';
      c.llamadas = (c.llamadas || []).concat([{ t: E().ahora, dur: seg, res: res, resumen: resumen, dijo: [] }]);
      pintar(box, '<p class="ok-ar">Llamada terminada · ' + mmss(seg) + ' · ' + (agenda ? 'Agendó' : 'Habló') + '</p><p class="nota-ar" style="margin-top:6px">' + esc(resumen) + '</p>' +
        '<div class="fila"><button class="btn btn-mini btn-primario" type="button" data-demo-refrescar="' + c.id + '">Verlo en la ficha</button><button class="btn btn-mini" type="button" data-real="cerrar">Cerrar</button></div>');
    }
    siguiente();
  }

  document.addEventListener('click', function (e) {
    if (!esDemo()) return;
    const enl = e.target.closest && e.target.closest('[data-demo-enlace]');
    if (enl) { e.preventDefault(); toast('En la demo no se abre. Con tus datos, abre el WhatsApp, la llamada, el correo o la ficha del CRM de esa persona.'); return; }
    const rf = e.target.closest && e.target.closest('[data-demo-refrescar]');
    if (rf) { e.preventDefault(); refrescar(rf.getAttribute('data-demo-refrescar')); return; }
    const b = e.target.closest && e.target.closest('[data-real]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const accion = b.getAttribute('data-real'), id = b.getAttribute('data-id');
    const box = cajaDe(b);
    const c = id ? QV.contacto(id) : null;
    if (accion === 'cerrar') { pintar(box, ''); return; }
    if (accion === 'llamar-yo-enviar') { enviarLlamada(box, b, id ? QV.contacto(id) : null); return; }
    if (accion === 'copiar') { const t = box && box.querySelector('.ar-texto'); if (t) { try { navigator.clipboard.writeText(t.value); b.textContent = 'Copiado'; } catch (err) { t.select(); } } return; }
    if (!c) return;
    if (accion === 'redactar' || accion === 'agente') {
      pintar(box, '<p class="nota-ar">Leyendo la conversación y redactando…</p>');
      setTimeout(function () { borrador(box, c, accion); }, 650);
      return;
    }
    if (accion === 'enviar' || accion === 'agente-enviar' || accion === 'enviar-correo') {
      const t = box && box.querySelector('.ar-texto');
      const texto = t ? t.value.trim() : '';
      if (!texto) return;
      c.conv.push({ t: E().ahora, de: E().cfg.sinAgentes ? 'h' : 'a', canal: accion === 'enviar-correo' ? 'email' : 'wa', texto: texto });
      if (accion === 'agente-enviar') c.ev = (c.ev || []).concat([{ t: E().ahora, tipo: 'sistema', texto: 'Agente de WhatsApp activado: contesta solo a ' + nombre(c) }]);
      pintar(box, '<p class="ok-ar">' + (accion === 'enviar-correo' ? 'Enviado por correo.' : accion === 'enviar' ? 'Enviado por WhatsApp.' : 'Enviado y agente activado: a partir de ahora contesta solo.') + ' (Demo: no ha salido nada.)</p>' +
        '<div class="fila"><button class="btn btn-mini" type="button" data-demo-refrescar="' + c.id + '">Verlo en la conversación</button></div>');
      return;
    }
    if (accion === 'llamar') { elegirLlamada(box, c); return; }
    if (accion === 'llamar-sim') { llamar(box, c); return; }
    if (accion === 'llamar-yo') { formLlamada(box, c); }
  }, true);

  // Tablero de la demo: arrastrar una tarjeta a otra etapa
  let arrastrado = null;
  document.addEventListener('dragstart', function (e) {
    const t = e.target.closest && e.target.closest('[data-mover-demo]');
    if (!t) return;
    arrastrado = t.getAttribute('data-mover-demo');
    t.classList.add('arrastrando');
    try { e.dataTransfer.setData('text/plain', arrastrado); e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* nada */ }
  });
  document.addEventListener('dragend', function (e) {
    const t = e.target.closest && e.target.closest('[data-mover-demo]');
    if (t) t.classList.remove('arrastrando');
    document.querySelectorAll('.columna.soltar').forEach(function (c) { c.classList.remove('soltar'); });
  });
  document.addEventListener('dragover', function (e) {
    const col = arrastrado && e.target.closest && e.target.closest('[data-etapa-demo]');
    if (!col) return;
    e.preventDefault();
    document.querySelectorAll('.columna.soltar').forEach(function (c) { if (c !== col) c.classList.remove('soltar'); });
    col.classList.add('soltar');
  });
  document.addEventListener('drop', function (e) {
    const col = arrastrado && e.target.closest && e.target.closest('[data-etapa-demo]');
    if (!col) return;
    e.preventDefault();
    const c = QV.contacto(arrastrado); arrastrado = null;
    if (!c) return;
    const idx = +col.getAttribute('data-etapa-demo');
    if (c.etapa === idx) return;
    c.etapa = idx; c.etapaTxt = '';
    M.evaluarTodos(E());
    QV.pintarTodo();
    toast(nombre(c) + ' pasa a «' + (E().cfg.recorrido[idx] || {}).txt + '». Con tus datos, se mueve también en tu CRM.');
  });
})();
