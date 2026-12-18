/* Cuenta privada de Marín Clínica Dental: /intelligence/?cuenta=dentalmarin
 * Pide la contraseña, lee /api/intelligence-dentalmarin/?accion=tablero (solo con sesión) y monta la MISMA
 * interfaz que su demo (sector «dentalmarin») con los pacientes reales de sus DOS subcuentas de GHL juntas
 * (Patraix y Torrent), con un filtro de sede arriba: Todas / Patraix / Torrent.
 * Cada paciente lleva su sede, y todo lo que se hace con él (mover de etapa, enviar un WhatsApp) va a SU subcuenta.
 * Fase 1, sin IA: deja responder por WhatsApp (lo escribe y lo confirma una persona del equipo) y mover un trato
 * de etapa (arrastrando la tarjeta en Recorrido o con el selector de la ficha), además de las acciones de recepción de abajo.
 * Pestaña «Agenda» (solo lectura): primeras visitas por día (?accion=agenda), de los calendarios de GHL y de los
 * campos fecha_cita / hora_cita. La agenda clínica completa sigue en Cliniwin.
 * Pestaña «Campañas» (solo lectura): Meta × CRM por campaña y sede (?accion=campanas), con el mismo filtro de sede.
 * Ficha: «Acciones de recepción» (apuntar o quitar la cita, no vino, vino, presupuesto entregado y aceptado), para
 * que la clínica trabaje solo desde el panel. Siempre con confirmación; algunas disparan workflows de WhatsApp en GHL.
 * En el código no hay ni un dato real. */
(function () {
  'use strict';
  const QV = window.QV, M = QV.motor;
  const esc = function (s) { return QV.esc(s); };
  const $ = function (s) { return document.querySelector(s); };
  const API = '/api/intelligence-dentalmarin/';
  const MIN = 60000;
  const SEDES = [['patraix', 'Patraix'], ['torrent', 'Torrent']];
  const leer = function (k, def) { try { return localStorage.getItem(k) || def; } catch (e) { return def; } };
  const guardar = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* nada */ } };
  let datos = null, reloj = null;
  let sesion = { admin: false, usuario: null, usuarios: [], sugerencias: false };
  let filtroSede = leer('qi_dm_sede', 'todas');
  let filtroProp = leer('qi_dm_filtro', 'todos');
  const nombreUsuario = function (id) { const u = sesion.usuarios.filter(function (x) { return x.id === id; })[0]; return u ? u.nombre : ''; };
  const nombreSede = function (s) { return (SEDES.filter(function (x) { return x[0] === s; })[0] || [s, s])[1]; };
  function leerSesion() {
    return fetch(API + '?accion=yo', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (x) { if (x) sesion = { admin: !!x.admin, usuario: x.usuario || null, usuarios: x.usuarios || [], sugerencias: !!x.sugerencias }; if (!sesion.usuario && filtroProp === 'mios') filtroProp = 'todos'; })
      .catch(function () { /* sin usuarios: sigue con la contraseña general */ });
  }
  function postJson(accion, cuerpo) {
    return fetch(API + '?accion=' + accion, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); });
  }

  function caja(html) {
    $('#app').hidden = true; $('#inicio').hidden = true;
    let el = $('#acceso');
    if (!el) { el = document.createElement('section'); el.id = 'acceso'; el.className = 'inicio'; document.body.insertBefore(el, document.body.firstChild); }
    el.hidden = false;
    el.innerHTML = '<div class="inicio-caja" style="max-width:420px"><img class="inicio-logo" src="/assets/img/qualivo-logo.png" alt="Qualivo" width="132" height="32">' +
      '<p class="eyebrow">Intelligence System · Marín Clínica Dental</p>' + html + '</div>';
    return el;
  }
  function pantallaClave(mensaje) {
    if (reloj) { clearInterval(reloj); reloj = null; }
    caja('<h1 style="font-size:26px">Tus pacientes de Patraix y Torrent</h1>' +
      '<form id="formClave" class="inicio-empresa" style="margin-top:8px" autocomplete="on">' +
        '<label for="clave">Contraseña</label><input id="clave" name="password" type="password" autocomplete="current-password" required>' +
        '<p id="claveError" style="color:var(--coral);font-size:13px;min-height:20px;margin-top:8px">' + esc(mensaje || '') + '</p>' +
        '<button class="btn btn-primario btn-grande" type="submit" style="width:100%">Entrar</button></form>' +
      '<p class="inicio-nota">Desde aquí solo se envían los WhatsApp que escribáis y confirméis, y se cambia la etapa de un paciente. Nada sale solo.</p>');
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
  // silencioso: refresco en segundo plano (no tapa la app mientras lee)
  function cargar(fresco, silencioso) {
    if (!silencioso) caja('<h1 style="font-size:24px">Leyendo tus pacientes…</h1><p class="inicio-nota">Se leen en directo de las dos sedes. Tarda unos segundos.</p>');
    return fetch(API + '?accion=tablero' + (fresco ? '&fresco=1' : ''), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { pantallaClave(); return null; }
        return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; });
      })
      .then(function (d) { return d && Promise.all([QV.cargarSector('dentalmarin'), silencioso && sesion.usuarios.length ? null : leerSesion()]).then(function () { montar(d, silencioso); }); })
      .catch(function (err) { if (silencioso && datos) { QV.aviso && QV.aviso('No se ha podido actualizar: ' + err.message, 'alerta'); return; } pantallaClave(err.message); });
  }

  // Etapas de GHL (las mismas 8 en las dos sedes) → recorrido del sector
  // (0 anuncio · 1 petición · 2 contactado · 3 visita agendada · 4 visita hecha · 5 presupuesto · 6 aceptado)
  function etapaDe(r) {
    const n = String(r.etapaNombre || '').toLowerCase();
    const f = r.campos || {};
    if (/perdid/.test(n) || r.estado === 'lost') return { etapa: 1, fin: 'perdido' };
    if (/acept/.test(n) || r.estado === 'won') return { etapa: 6, fin: 'ganado' };
    if (/m[aá]s adelante/.test(n)) return { etapa: f.estado_presupuesto || f.importe_presupuesto ? 5 : 2, luego: true };
    if (/presupuesto/.test(n)) return { etapa: 5 };
    if (/vino|primera visita/.test(n)) return { etapa: 4 };
    if (/cita|agendad/.test(n)) return { etapa: 3 };
    if (/contactad/.test(n)) return { etapa: 2 };
    return { etapa: 1 };
  }
  // De dónde viene cada paciente, en palabras del equipo
  function origenDe(tg, f, tieneWa) {
    const o = String(f.origen || '').toLowerCase();
    if (tg.indexOf('origen-meta') >= 0 || /meta|facebook|instagram|anuncio/.test(o)) return '📣 Formulario de Meta';
    if (tg.indexOf('origen-web') >= 0 || /web/.test(o)) return '🌐 Web';
    if (tg.indexOf('origen-telefono') >= 0 || /tel[eé]f|llam/.test(o)) return '📞 Teléfono';
    if (tg.indexOf('origen-reactivacion') >= 0 || /reactiv/.test(o)) return '🔁 Reactivación';
    if (/recomend/.test(o)) return '🤝 Recomendación';
    if (tg.indexOf('origen-whatsapp') >= 0 || /whats/.test(o) || tieneWa) return '💬 WhatsApp';
    return '';
  }
  // Etiquetas que se destacan en las listas
  const MARCAS = [['prioridad-alta', '🔴 Prioridad alta'], ['solo-info', 'ℹ️ Solo info'], ['lejos', '📍 Lejos'], ['prueba', '🧪 Prueba']];
  const marcasDe = function (tg) { return MARCAS.filter(function (m) { return tg.indexOf(m[0]) >= 0; }).map(function (m) { return m[1]; }); };
  // Prioridad que se ve en la tarjeta: la del formulario (etiquetas del puente), no la del motor genérico
  function prioDe(tg) {
    if (tg.indexOf('prioridad-alta') >= 0) return { txt: '🔴 Prioridad alta', bg: '#fde8e8', fg: '#a11' };
    if (tg.indexOf('lejos') >= 0) return { txt: '📍 Lejos', bg: '#eef1f5', fg: '#555' };
    if (tg.indexOf('solo-info') >= 0) return { txt: 'ℹ️ Solo info', bg: '#eef5fc', fg: '#1d5b9a' };
    if (tg.indexOf('origen-meta') >= 0) return { txt: 'Sin clasificar', bg: '#f4f5f7', fg: '#666' };
    return null;
  }
  // La prioridad de la cabecera de la ficha sigue a la del formulario (si no, el motor genérico la ponía siempre «Baja»)
  function forzarDe(tg, ult, f) {
    const espera = !!(ult && ult.dir === 'entra');
    const trat = f.tratamiento ? ' (' + String(f.tratamiento).toLowerCase() + ')' : '';
    if (tg.indexOf('prioridad-alta') >= 0) return { prio: espera ? 'urgente' : 'alta', porque: 'Prioridad ' + (espera ? 'urgente' : 'alta') + ': en el formulario pidió un tratamiento de los que buscamos' + trat + ', quiere empezar pronto y le queda cerca' + (espera ? ', y está esperando respuesta' : '') + '.' };
    if (tg.indexOf('lejos') >= 0) return { prio: 'baja', porque: 'Prioridad baja: en el formulario dijo que la clínica le queda lejos.' };
    if (tg.indexOf('solo-info') >= 0) return { prio: espera ? 'media' : 'baja', porque: 'Prioridad ' + (espera ? 'media' : 'baja') + ': en el formulario dijo que de momento solo quiere información' + (espera ? ', pero está esperando respuesta' : '') + '.' };
    return null;
  }
  const horaEntrada = function (t) { return t ? new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; };
  // Tarjeta del tablero de Recorrido: nombre, prioridad, tratamiento, sede, cuándo entró y si espera respuesta
  function tarjetaCrm(c) {
    const f = (c._ficha && c._ficha.campos) || {};
    const p = c.prioMarca;
    const pill = p ? '<span class="pill" style="background:' + p.bg + ';color:' + p.fg + ';font-weight:600;font-size:11px">' + esc(p.txt) + '</span>' : '';
    const linea = [f.tratamiento, c.sede].filter(Boolean).join(' · ');
    return '<b>' + esc(c.n) + '</b>' +
      '<span style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">' + pill + (c.valor ? '<em style="font-style:normal">' + esc(Mo2(c.valor)) + '</em>' : '') + '</span>' +
      (linea ? '<small style="display:block;color:var(--gris,#666);font-size:11.5px;margin-top:4px">' + esc(linea) + '</small>' : '') +
      '<small style="display:block;color:var(--gris,#666);font-size:11px">Entró ' + esc(horaEntrada(c._entro)) + (c.persona ? ' · 👤 lo lleva una persona' : '') + '</small>' +
      (c._espera ? '<small style="display:block;color:#a11;font-weight:600;font-size:11px;margin-top:2px">💬 Espera respuesta</small>' : '');
  }
  // Fuente (campaña) del sector: Meta o el resto, por sede
  function fuenteDe(sede, origen) { return (sede === 'torrent' ? 2 : 1) + (/Meta/.test(origen) ? 0 : 2); }
  const hace = function (t, ahora) { return t == null ? null : Math.max(0, Math.round((ahora - t) / MIN)); };
  const num = function (v) { const n = Number(String(v || '').replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const fecha = function (v) {
    if (!v) return '';
    const t = /^\d{10,13}$/.test(String(v)) ? Number(v) : Date.parse(v);
    return isNaN(t) ? String(v) : new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const DE = { entra: 'c', sale: 'a' };
  function aContacto(r, ahora) {
    const f = r.campos || {}, e = etapaDe(r);
    const ms = (r.mensajes || []).filter(function (m) { return m.dir !== 'sistema' && (m.texto || m.adjuntos); });
    const tieneWa = ms.some(function (m) { return /whats|sms/i.test(m.canal); });
    const salidas = ms.filter(function (m) { return m.dir === 'sale'; });
    const ult = ms[ms.length - 1];
    const tg = (r.etiquetas || []).map(function (x) { return String(x).toLowerCase(); });
    const origen = origenDe(tg, f, tieneWa);
    const marcas = marcasDe(tg);
    const sedeTxt = r.sedeNombre || nombreSede(r.sede);
    const valor = num(f.importe_presupuesto) || Number(r.valor) || 0;
    // Respuestas automáticas: la etiqueta no-bot las para (la lleva una persona)
    const persona = tg.indexOf('no-bot') >= 0;
    return {
      persona: persona,
      forzar: forzarDe(tg, ult, f), id: r.id, n: (r.nc || r.n) + (r.prueba ? ' (PRUEBA)' : ''), prioMarca: prioDe(tg), _entro: r.creado, _espera: !!(ult && ult.dir === 'entra'), sede: sedeTxt, _sede: r.sede,
      rol: [sedeTxt, f.tratamiento, origen].concat(marcas.filter(function (m) { return !/Prueba/.test(m); })).filter(Boolean).join(' · '),
      emp: '', seg: 'nuevo', ciudad: '—',
      prod: f.tratamiento || 'Tratamiento sin indicar', orig: 'c' + fuenteDe(r.sede, origen), canal: 'wa',
      etapa: e.etapa, valor: valor, tel: '', email: '', web: '',
      ghl: r.contacto || undefined,
      propietario: r.propietario || '', propietarioTxt: r.propietario ? (nombreUsuario(r.propietario) || 'Asignado') : '',
      // Pastilla de la lista de Conversaciones: sede, cómo llegó y lo que hay que ver de un vistazo
      // «👤 Persona» delante: tiene las respuestas automáticas pausadas (etiqueta no-bot)
      origen: (persona ? ['👤 Persona'] : []).concat([sedeTxt, origen]).concat(marcas).filter(Boolean).join(' · '),
      _ficha: { campos: f, etiquetas: (r.etiquetas || []).slice(), marcas: marcas, alta: r.creado, cambio: r.cambio, etapa: r.etapa >= 0 ? r.etapaNombre : 'Sin trato en el embudo', origen: origen },
      etapaId: r.etapa >= 0 ? r.etapaNombre : undefined, etapaTxt: r.etapa >= 0 ? r.etapaNombre : undefined,
      creado: hace(r.creado, ahora), act: hace((ult && ult.cuando) || r.cambio || r.creado, ahora), toque: salidas.length ? hace(salidas[salidas.length - 1].cuando, ahora) : null,
      fin: e.fin || undefined,
      f: { lejos: tg.indexOf('lejos') >= 0 ? 'según su ficha' : undefined },
      s: { prueba: r.prueba, luego: e.luego ? 'más adelante' : undefined, luegoTxt: e.luego ? 'lo retomaría más adelante' : undefined,
        financia: /^s[ií]/i.test(String(f.interes_financiacion || '')) || tg.indexOf('pregunta-financiacion') >= 0 || undefined,
        prop: e.etapa === 5 && !e.fin ? hace(r.cambio || r.creado, ahora) : undefined },
      conv: ms.map(function (m) { return [hace(m.cuando, ahora), m.dir === 'sale' && /persona/i.test(m.quien || '') ? 'h' : DE[m.dir], /mail/i.test(m.canal) ? 'email' : 'wa', m.texto || '(adjunto)']; }),
      _quien: ms.map(function (m) { return m.dir === 'sale' ? (m.quien || 'Envío') : null; }),
      ev: [], llamadas: []
    };
  }
  function embudo(lista) {
    const n = function (f) { return lista.filter(f).length; };
    const ok = function (c, i) { return c.etapa >= i && !(c.fin === 'perdido' && c.etapa < i); };
    return { anuncio: 0, peticion: lista.length, contactado: n(function (c) { return ok(c, 2); }), agendada: n(function (c) { return ok(c, 3); }),
      hecha: n(function (c) { return ok(c, 4); }), presupuesto: n(function (c) { return ok(c, 5); }), aceptado: n(function (c) { return c.etapa >= 6; }) };
  }
  // Siguiente paso, siempre de una persona: en esta fase no hay asistente que escriba solo
  function nba(c, k, x, T, Mo) {
    const sedeRec = 'Recepción · ' + (c.sede || 'sede');
    const um = c.conv[c.conv.length - 1];
    if (c.fin === 'perdido') return { id: 'nada', accion: 'No hacer nada', quien: 'Nadie', tipo: 'nada', estado: 'cerrado', por: 'Está en «Perdido». Si vuelve a escribir, aparecerá arriba en Conversaciones.' };
    if (c.fin === 'ganado') return { id: 'nada', accion: 'Nada que hacer ahora', quien: 'Nadie', tipo: 'nada', estado: 'vigilando', por: 'Ha aceptado el presupuesto.' };
    if (um && um.de === 'c') return { id: 'contestar', accion: 'Contestar por WhatsApp', quien: sedeRec, tipo: 'humano', estado: 'humano', por: 'Escribió ' + Mo.hace(Mo.desde(um.t, k.ahora)) + ' y aún no tiene respuesta.' };
    if (c.etapa <= 1 && !c.conv.some(function (m) { return m.de !== 'c'; })) return { id: 'primera', accion: 'Primera respuesta', quien: sedeRec, tipo: 'humano', estado: 'humano', por: 'Petición nueva sin ningún mensaje nuestro todavía.' };
    if (c.s.luego) return { id: 'luego', accion: 'Volver a escribir más adelante', quien: sedeRec, tipo: 'humano', estado: 'esperando', por: 'Dijo que lo retomaría más adelante.' };
    if (c.etapa === 5) return { id: 'presupuesto', accion: 'Seguimiento del presupuesto', quien: sedeRec, tipo: 'humano', estado: 'humano', por: 'Tiene el presupuesto entregado' + (c.s.financia ? ' y le interesa la financiación' : '') + ': conviene llamarle o escribirle.' };
    if (c.etapa === 3) return { id: 'cita', accion: 'Confirmar la primera visita', quien: sedeRec, tipo: 'humano', estado: 'esperando', por: 'Tiene la primera visita agendada.' };
    if (c.etapa === 4) return { id: 'ppto', accion: 'Entregar el presupuesto', quien: sedeRec, tipo: 'humano', estado: 'humano', por: 'Vino a la primera visita y aún no tiene el presupuesto en el CRM.' };
    return { id: 'esperar', accion: 'Esperar su respuesta', quien: sedeRec, tipo: 'humano', estado: 'esperando', por: 'Lo último es un mensaje nuestro.' };
  }

  function construir(d) {
    const base = window.QV_SECTORES.dentalmarin;
    const ahora = Date.now();
    const yoId = sesion.usuario && sesion.usuario.id;
    const filtrados = (d.contactos || []).filter(function (r) {
      if (filtroSede !== 'todas' && r.sede !== filtroSede) return false;
      if (filtroProp === 'mios') return r.propietario === yoId;
      if (filtroProp === 'sin') return !r.propietario;
      if (filtroProp.indexOf('u:') === 0) return r.propietario === filtroProp.slice(2);
      return true;
    });
    const contactos = filtrados.map(function (r) { return aContacto(r, ahora); });
    const campanas = [];
    SEDES.forEach(function (s, i) {
      if (filtroSede !== 'todas' && filtroSede !== s[0]) return;
      [['Formulario de Meta', 'Meta'], ['WhatsApp, web y otros', 'Otros']].forEach(function (x, j) {
        const id = 'c' + (i + 1 + j * 2);
        const suyos = contactos.filter(function (k) { return k.orig === id; });
        // Sin cuenta de anuncios conectada: inversión 0 (no se inventa)
        campanas.push({ id: id, sede: s[1], canal: x[1], nombre: x[0] + ' · ' + s[1], inversion: 0, ticket: 0, embudo: embudo(suyos) });
      });
    });
    const porSede = function (s) { return contactos.filter(function (c) { return c._sede === s && !(c.s && c.s.prueba); }).length; };
    return Object.assign({}, base, {
      id: 'dentalmarinReal', nombre: 'Marín Clínica Dental · datos reales', real: true, cuenta: 'dentalmarin', _ok: false,
      vozAuto: false, // sin llamadas simuladas: aquí solo lo que pasó de verdad
      prontoResponder: true,
      historias: null, historiaDefecto: null, campanas: campanas, contactos: contactos,
      // Fase 1: sin anuncios conectados, sin agenda de demo y sin agentes de IA
      vistasOcultas: ['anuncios', 'agenda', 'agentes'].concat(base.vistasOcultas || []),
      columnasCrm: (d.etapas || []).map(function (n) { return { id: n, txt: n }; }),
      moverFichas: true,
      tarjetaCrm: tarjetaCrm,
      fichaTitulo: 'Todo lo que sabemos de este paciente',
      nba: nba,
      // Preguntas del Copilot (responde el motor, nada sale hacia la IA): las de la demo, sin las que hablan de
      // importes de ejemplo o de recordatorios automáticos
      preguntas: (base.preguntas || []).filter(function (p) { return !/riesgo de no venir/.test(p.q); }).map(function (p) {
        if (!/presupuestos deber[ií]amos recuperar/.test(p.q)) return p;
        return Object.assign({}, p, { intro: function (l, T, Mo) { return 'Hay ' + l.length + ' presupuestos abiertos (' + Mo.euros(l.reduce(function (a, c) { return a + c.valor; }, 0)) + ' según el CRM). Estos son los que más probabilidad tienen de aceptarse si alguien los trabaja hoy.'; } });
      }),
      remedioFuga: {
        contactado: 'Contestar cada petición el mismo día por WhatsApp, desde su sede, proponiendo huecos reales.',
        hecha: 'Recordar la primera visita el día antes con la dirección de su sede y, a quien no viene, proponerle otro hueco.',
        aceptado: 'Hacer seguimiento de cada presupuesto con fecha y resolver la financiación con una persona de su sede.'
      },
      kpis: ['interesados', 'respuesta', 'sedes', 'cualificados', 'presupuestos', 'aceptados', 'pptoAbierto', 'ventas'],
      mesDatos: { respuestaAntes: 0, respuestaAhora: 0, agendadas: contactos.filter(function (c) { return c.etapa >= 3; }).length },
      veredictoAnuncio: function () { return { id: 'organico', txt: 'Sin inversión', tono: 't-gris', por: 'Sin cuenta de anuncios conectada: aquí solo cuentan las peticiones reales de esta fuente.' }; },
      notaAnuncios: function () { return ['Aún sin datos de anuncios: aquí solo cuentan las peticiones reales que han entrado en cada sede.']; },
      kpiCustom: function (m, cfg, Mo, est) {
        const cs = ((est && est.contactos) || []).filter(function (c) { return !(c.s && c.s.prueba); });
        // Tiempo de respuesta real: mediana entre el primer mensaje entrante y la primera respuesta
        const tiempos = cs.map(function (c) {
          const e = c.conv.filter(function (x) { return x.de === 'c'; })[0];
          const r = e && c.conv.filter(function (x) { return x.de !== 'c' && x.t >= e.t; })[0];
          return r ? (r.t - e.t) / 60000 : null;
        }).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; });
        const med = tiempos.length ? tiempos[Math.floor(tiempos.length / 2)] : null;
        const ppto = cs.filter(function (c) { return c.etapa >= 5; });
        const abiertos = cs.filter(function (c) { return c.etapa === 5 && !c.fin; });
        return {
          interesados: { l: 'Peticiones', v: Mo.num(cs.length), em: filtroSede === 'todas' ? 'de las dos sedes' : 'en ' + nombreSede(filtroSede) },
          respuesta: { l: 'Tiempo de respuesta', v: med == null ? '—' : med < 1 ? 'menos de 1 min' : med < 90 ? Math.round(med) + ' min' : Math.round(med / 60) + ' h', em: med == null ? 'Aún sin datos: aparecerá con las primeras conversaciones' : 'mediana de ' + tiempos.length + (tiempos.length === 1 ? ' conversación' : ' conversaciones') },
          sedes: { l: 'Peticiones · Patraix / Torrent', v: Mo.num(porSede('patraix')) + ' / ' + Mo.num(porSede('torrent')), em: filtroSede === 'todas' ? 'las dos sedes juntas' : 'filtrado por ' + nombreSede(filtroSede) },
          cualificados: { l: 'Primeras visitas agendadas', v: Mo.num(cs.filter(function (c) { return c.etapa >= 3 && !(c.fin === 'perdido'); }).length), em: 'incluye las que ya vinieron' },
          presupuestos: { l: 'Presupuestos entregados', v: Mo.num(ppto.length), em: 'en el CRM' },
          aceptados: { l: 'Presupuestos aceptados', v: ppto.length ? Mo.pct(cs.filter(function (c) { return c.etapa >= 6; }).length / ppto.length) : '—', em: ppto.length ? 'de los entregados' : 'Aún sin presupuestos entregados', clase: 'mal' },
          pptoAbierto: { l: 'En presupuestos abiertos', v: Mo.euros(abiertos.reduce(function (a, c) { return a + (c.valor || 0); }, 0)), em: abiertos.length + (abiertos.length === 1 ? ' presupuesto' : ' presupuestos') + ' por cerrar', clase: 'mal' },
          ventas: { l: 'Presupuestos aceptados', v: Mo.num(cs.filter(function (c) { return c.etapa >= 6; }).length), em: 'en «Aceptado»', clase: 'bien' }
        };
      },
      // Datos de la ficha y, debajo, las acciones de recepción (cada bloque se repinta solo, sin tocar el resto)
      fichaHtml: function (c) { return datosFichaHtml(c) + recepcionHtml(c); },
      responderHtml: function (c) {
        if (!c.ghl) return '';
        const interruptor = interruptorHtml(c);
        const sugerir = sesion.sugerencias
          ? '<button class="btn btn-mini" type="button" data-dm-sugerir="' + esc(c.id) + '">' + QV.ico('rayo') + 'Sugerir respuesta</button>'
          : '<button class="btn btn-mini" type="button" disabled title="Falta la clave del modelo">Sugerencias no disponibles</button>';
        return interruptor + '<div class="responder" style="margin-top:8px"><textarea data-dm-texto="' + esc(c.id) + '" rows="3" maxlength="1500" placeholder="Escribe a ' + esc(c.n.split(' ')[0]) + '…" style="width:100%;border:1px solid var(--borde);border-radius:10px;padding:10px;font:inherit;resize:vertical"></textarea>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;flex-wrap:wrap"><span class="gris" style="font-size:12px">Sale por el WhatsApp de ' + esc(c.sede) + ', después de que confirméis.</span>' +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' + sugerir + '<button class="btn btn-mini btn-primario" type="button" data-dm-enviar="' + esc(c.id) + '">' + QV.ico('whatsapp') + 'Enviar por WhatsApp</button></span></div></div>';
      },
      moverEtapa: moverEtapa,
      selectorEtapa: function (c) {
        if (!c.etapaId) return '';
        return '<label class="gris" style="display:flex;align-items:center;gap:8px;font-size:13px;padding:6px 0">Etapa en ' + esc(c.sede) +
          '<select data-dm-etapa="' + esc(c.id) + '" style="flex:1;min-width:0;height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;color:var(--tinta);background:var(--superficie)">' +
          (d.etapas || []).map(function (n) { return '<option' + (n === c.etapaId ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>';
      }
    });
  }
  // Interruptor de respuestas automáticas de una persona (etiqueta no-bot en su sede)
  function interruptorHtml(c) {
    const btnA = function (txt, activo, primario) { return '<button class="btn btn-mini' + (primario ? ' btn-primario' : '') + '" type="button" data-dm-auto="' + esc(c.id) + '" data-activo="' + (activo ? '1' : '0') + '">' + txt + '</button>'; };
    return '<div data-dm-interruptor="' + esc(c.id) + '" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px;padding:8px 10px;border:1px solid var(--borde);border-radius:10px;background:' + (c.persona ? '#fff4e5' : '#eef5fc') + '">' +
          '<span style="font-size:13px">' + (c.persona ? '👤 <b>Respuestas automáticas: pausadas</b> · lo lleva una persona' : '⚙️ <b>Respuestas automáticas: activadas</b> · los mensajes automáticos de ' + esc(c.sede) + ' le llegan') + '</span>' +
          (c.persona ? btnA('Reactivar', true) : btnA('Pausar: lo llevo yo', false)) + '</div>';
  }
  function Mo2(n) { return M.euros ? M.euros(n) : n + ' €'; }

  // Datos de la ficha (se repinta solo este bloque tras una acción de recepción)
  function datosFichaHtml(c) {
    const fi = c._ficha || { campos: {}, etiquetas: [] }, f = fi.campos || {};
    const fechaMs = function (t) { return t ? new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
    const cita = [fecha(f.fecha_cita), f.hora_cita].filter(Boolean).join(' · ');
    const filas = [
      ['Nombre', c.n], ['Prioridad', c.prioMarca ? c.prioMarca.txt : ''], ['Entró', horaEntrada(fi.alta)],
      ['Sede', c.sede + (f.sede && f.sede !== c.sede ? ' (en la ficha pone ' + f.sede + ')' : '')], ['Tratamiento', f.tratamiento],
      ['Interés en financiación', f.interes_financiacion], ['Primera visita', cita],
      ['Importe del presupuesto', f.importe_presupuesto ? Mo2(num(f.importe_presupuesto)) : ''], ['Estado del presupuesto', f.estado_presupuesto],
      ['Fecha del presupuesto', fecha(f.fecha_presupuesto)],
      ['Cómo llegó', fi.origen || f.origen], ['Campaña', f.campana], ['Etapa', fi.etapa],
      ['Propietario', c.propietarioTxt], ['Alta en el CRM', fechaMs(fi.alta)], ['Último cambio de etapa', fechaMs(fi.cambio)]
    ].filter(function (x) { return x[0] !== 'Fecha del presupuesto' || x[1]; });
    const tags = (fi.etiquetas || []).filter(function (t) { return !/^prueba$/i.test(t); });
    const destacada = function (t) { return MARCAS.some(function (m) { return m[0] === String(t).toLowerCase(); }); };
    return '<div class="form-real tarjeta" data-dm-datos="' + esc(c.id) + '">' +
      (fi.marcas && fi.marcas.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' + fi.marcas.map(function (m) { return '<span class="pill" style="background:#fff4e5;color:#8a5a00;font-weight:600">' + esc(m) + '</span>'; }).join('') + '</div>' : '') +
      '<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px">' +
      filas.map(function (x) { return '<span class="gris">' + esc(x[0]) + '</span><b style="font-weight:600">' + (x[1] ? esc(x[1]) : '<span class="gris" style="font-weight:400">—</span>') + '</b>'; }).join('') + '</div>' +
      (f.comentarios ? '<p class="gris" style="font-size:12px;margin:12px 0 4px">Lo que contestó en el formulario</p><div style="white-space:pre-wrap;font-size:13px;line-height:1.45;background:var(--fondo,#f4f5f7);border-radius:10px;padding:10px 12px">' + esc(f.comentarios) + '</div>' : '') +
      (tags.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' + tags.map(function (t) { return '<span class="pill" style="background:' + (destacada(t) ? '#fff4e5;color:#8a5a00' : 'var(--fondo,#eef1f5)') + '">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '<p class="gris" style="font-size:11.5px;margin-top:10px">El teléfono y el email no se muestran aquí: los tenéis en el WhatsApp de la sede.</p></div>';
  }

  // ── Acciones de recepción ──────────────────────────────────────────────────
  // Día de un campo de fecha (texto «YYYY-MM-DD», «dd/mm/aaaa» o marca de tiempo de GHL) → 'YYYY-MM-DD' en Madrid
  function diaIso(v) {
    const t = String(v == null ? '' : v).trim();
    if (!t) return '';
    let m;
    if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    const ms = /^\d{10,13}$/.test(t) ? Number(t.length === 10 ? t + '000' : t) : Date.parse(t);
    return isNaN(ms) ? '' : new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' });
  }
  const hoyIso = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' }); };
  const diaLargo = function (iso) { return iso ? new Date(iso + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) : ''; };
  function recepcionHtml(c) {
    if (!c.ghl) return '';
    const f = (c._ficha && c._ficha.campos) || {};
    const dia = diaIso(f.fecha_cita), hora = String(f.hora_cita || '').slice(0, 5);
    const hayCita = !!(dia || f.hora_cita);
    const estado = '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin-bottom:10px">' +
      '<span>📅 Cita: <b>' + (hayCita ? esc([diaLargo(dia) || f.fecha_cita, f.hora_cita].filter(Boolean).join(' · ')) : '<span class="gris" style="font-weight:400">sin cita apuntada</span>') + '</b></span>' +
      '<span>💶 Presupuesto: <b>' + (f.importe_presupuesto || f.estado_presupuesto ? esc([f.importe_presupuesto ? Mo2(num(f.importe_presupuesto)) : '', f.estado_presupuesto].filter(Boolean).join(' · ')) : '<span class="gris" style="font-weight:400">sin presupuesto</span>') + '</b></span></div>';
    const campo = 'height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;color:var(--tinta);background:var(--superficie)';
    const btn = function (acc, txt, primario, extra) { return '<button class="btn btn-mini' + (primario ? ' btn-primario' : '') + '" type="button" data-dm-rec="' + acc + '" data-id="' + esc(c.id) + '"' + (extra || '') + '>' + txt + '</button>'; };
    const fila = function (html) { return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px">' + html + '</div>'; };
    const sinTrato = !c.etapaId ? ' disabled title="Sin trato en el embudo de ' + esc(c.sede) + '"' : '';
    return '<div class="tarjeta" data-dm-recepcion="' + esc(c.id) + '" style="margin-top:10px;padding:12px 14px">' +
      '<p class="bloque-t" style="margin:0 0 8px">Acciones de recepción · ' + esc(c.sede) + '</p>' + estado +
      fila('<input type="date" data-dm-fecha="' + esc(c.id) + '" value="' + esc(dia) + '" min="' + hoyIso() + '" aria-label="Fecha de la cita" style="' + campo + '">' +
        '<input type="time" data-dm-hora="' + esc(c.id) + '" value="' + esc(hora) + '" step="300" aria-label="Hora de la cita" style="' + campo + '">' +
        btn('cita', hayCita ? 'Cambiar cita' : 'Apuntar cita', true) + (hayCita ? btn('quitar-cita', 'Quitar cita') : '')) +
      fila(btn('novino', 'No vino') + btn('vino', 'Vino a la primera visita', false, sinTrato)) +
      fila('<input type="number" data-dm-importe="' + esc(c.id) + '" min="1" step="1" inputmode="decimal" placeholder="Importe €" value="' + esc(f.importe_presupuesto ? String(num(f.importe_presupuesto)) : '') + '" aria-label="Importe del presupuesto en euros" style="' + campo + ';width:120px">' +
        btn('presupuesto', 'Presupuesto entregado') + btn('aceptado', 'Aceptado')) +
      '<p class="gris" style="font-size:11.5px;margin:10px 0 0">«Apuntar cita», «No vino» y «Presupuesto entregado» ponen en marcha mensajes automáticos por el WhatsApp de ' + esc(c.sede) + '. Siempre se pide confirmación antes.</p></div>';
  }
  // Texto de confirmación de cada acción (avisa si se le escribirá al paciente)
  function confirmacion(acc, c, x) {
    const n = c.n.replace(/ \(PRUEBA\)$/, '');
    if (acc === 'cita') return 'Se apuntará la primera visita de ' + n + ' el ' + diaLargo(x.fecha) + ' a las ' + x.hora + ' (' + c.sede + ') y su trato pasará a «Cita agendada».\n\nSe enviará al paciente la confirmación de la cita por WhatsApp. ¿Seguro?';
    if (acc === 'quitar-cita') return 'Se borrará la cita apuntada de ' + n + ' (fecha y hora). El trato no cambia de etapa.\n\n¿Seguro?';
    if (acc === 'novino') return 'Se marcará que ' + n + ' no vino a la primera visita.\n\nEl WhatsApp de ' + c.sede + ' le escribirá automáticamente para buscarle otro día. ¿Seguro?';
    if (acc === 'vino') return n + ' pasará a «Vino a primera visita». No se envía ningún mensaje.\n\n¿Seguro?';
    if (acc === 'presupuesto') return 'Se apuntará el presupuesto de ' + n + ': ' + Mo2(x.importe) + ' (pendiente, con fecha de hoy) y pasará a «Presupuesto entregado».\n\nEsto pone en marcha el seguimiento automático del presupuesto por WhatsApp. ¿Seguro?';
    if (acc === 'aceptado') return n + ' pasará a «Aceptado» (presupuesto aceptado).\n\nSe paran los recordatorios del presupuesto y puede llegarle un mensaje automático de la clínica por WhatsApp. ¿Seguro?';
    return '¿Seguro?';
  }
  const HECHO = { cita: 'Cita apuntada', 'quitar-cita': 'Cita quitada', novino: 'Marcado como «no vino»', vino: 'Marcado como «vino a la primera visita»', presupuesto: 'Presupuesto apuntado', aceptado: 'Presupuesto aceptado' };
  // Refleja en los datos lo que ha cambiado y repinta SOLO los bloques de la ficha (no se pierde lo escrito en el WhatsApp)
  function aplicarRecepcion(c, x) {
    const filas = (datos && datos.contactos || []).filter(function (r) { return r.contacto === c.ghl && r.sede === c._sede; });
    filas.forEach(function (r) {
      r.campos = Object.assign({}, r.campos || {}, x.campos || {});
      let tg = (r.etiquetas || []).filter(function (t) { return (x.etiquetasQuitadas || []).indexOf(t) < 0; });
      (x.etiquetasPuestas || []).forEach(function (t) { if (tg.indexOf(t) < 0) tg.push(t); });
      r.etiquetas = tg;
      if (x.trato && r.id === x.trato && x.etapa) {
        if (r.etapaNombre !== x.etapa) r.cambio = Date.now();
        r.etapaNombre = x.etapa; r.etapa = (datos.etapas || []).indexOf(x.etapa); if (x.estado) r.estado = x.estado;
      }
    });
    (QV.estado.contactos || []).forEach(function (k) {
      if (k.ghl !== c.ghl || k._sede !== c._sede) return;
      const r = filas.filter(function (y) { return y.id === k.id; })[0];
      if (!r) return;
      const n = aContacto(r, Date.now());
      ['_ficha', 'etapaId', 'etapaTxt', 'etapa', 'fin', 'valor', 'rol'].forEach(function (p) { k[p] = n[p]; });
      Object.assign(k.s || (k.s = {}), { luego: n.s.luego, luegoTxt: n.s.luegoTxt, prop: n.s.prop });
      document.querySelectorAll('[data-dm-datos="' + k.id + '"]').forEach(function (el) { el.outerHTML = datosFichaHtml(k); });
      document.querySelectorAll('[data-dm-recepcion="' + k.id + '"]').forEach(function (el) { el.outerHTML = recepcionHtml(k); });
      if (k.etapaId) document.querySelectorAll('select[data-dm-etapa="' + k.id + '"]').forEach(function (el) { el.value = k.etapaId; });
      // La etapa de la cabecera de la ficha abierta
      if (k.etapaTxt && QV.estado.fichaId === k.id) document.querySelectorAll('#ficha .ficha-cab .datos span').forEach(function (el) { if (/^Etapa:/.test(el.textContent)) el.innerHTML = 'Etapa: <b>' + esc(k.etapaTxt) + '</b>'; });
    });
  }
  let enRecepcion = false;
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-rec]');
    if (!b || b.disabled || enRecepcion) return;
    const acc = b.getAttribute('data-dm-rec'), id = b.getAttribute('data-id');
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !c.ghl || !c._sede) return;
    const caja = b.closest('[data-dm-recepcion]') || document;
    const cuerpo = { contacto: c.ghl, sede: c._sede };
    if (acc === 'cita') {
      const fe = caja.querySelector('[data-dm-fecha]'), ho = caja.querySelector('[data-dm-hora]');
      cuerpo.fecha = fe ? fe.value : ''; cuerpo.hora = ho ? String(ho.value || '').slice(0, 5) : '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cuerpo.fecha) || !/^\d{2}:\d{2}$/.test(cuerpo.hora)) { QV.aviso('Elige la fecha y la hora de la cita.', 'alerta'); return; }
      if (cuerpo.fecha < hoyIso()) { QV.aviso('Esa fecha ya ha pasado.', 'alerta'); return; }
    }
    if (acc === 'presupuesto') {
      const im = caja.querySelector('[data-dm-importe]');
      cuerpo.importe = Number(String(im ? im.value : '').replace(',', '.'));
      if (!(cuerpo.importe > 0)) { QV.aviso('Escribe el importe del presupuesto (en euros).', 'alerta'); return; }
    }
    if (!window.confirm(confirmacion(acc, c, cuerpo))) return;
    enRecepcion = true;
    const html = b.innerHTML; b.disabled = true; b.textContent = 'Guardando…';
    postJson(acc, cuerpo)
      .then(function (x) {
        enRecepcion = false;
        aplicarRecepcion(c, x);
        const nota = x.sinTrato ? ' (No tiene trato en el embudo: no se ha movido de etapa.)' : x.trato && !x.movido && x.etapa ? ' El trato ya estaba en «' + x.etapa + '»: no se ha movido.' : '';
        const extra = acc === 'cita' ? ': ' + diaLargo(cuerpo.fecha) + ' a las ' + cuerpo.hora + '. Le llegará la confirmación por WhatsApp.' : acc === 'novino' ? (x.igual ? ' (ya lo estaba).' : '. El WhatsApp de ' + c.sede + ' le escribirá para reprogramar.') : acc === 'presupuesto' ? ': ' + Mo2(cuerpo.importe) + '.' : '.';
        QV.aviso(HECHO[acc] + ' · ' + c.n.split(' ')[0] + extra + nota, 'check');
      })
      .catch(function (err) {
        enRecepcion = false;
        b.disabled = false; b.innerHTML = html;
        QV.aviso('No se ha hecho: ' + err.message, 'alerta');
      });
  });

  // Mover un trato de etapa (en el embudo de SU sede): se pinta al momento y se guarda en GHL; si falla, vuelve a su sitio
  let moviendo = false;
  function moverEtapa(id, etapa) {
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !etapa || c.etapaId === etapa || moviendo || !c._sede) return;
    const antes = { etapaId: c.etapaId, etapaTxt: c.etapaTxt };
    c.etapaId = etapa; c.etapaTxt = etapa;
    moviendo = true;
    QV.pintarTodo();
    postJson('mover', { id: id, sede: c._sede, etapa: etapa })
      .then(function () { moviendo = false; QV.aviso('Movido a «' + etapa + '» en ' + c.sede, 'check'); return cargar(true, true); })
      .catch(function (err) {
        moviendo = false;
        c.etapaId = antes.etapaId; c.etapaTxt = antes.etapaTxt;
        QV.pintarTodo();
        QV.aviso('No se ha podido mover: ' + err.message, 'alerta');
      });
  }
  document.addEventListener('change', function (e) {
    const s = e.target.closest && e.target.closest('[data-dm-etapa]');
    if (s) moverEtapa(s.getAttribute('data-dm-etapa'), s.value);
  });

  // Responder por WhatsApp desde el panel: siempre con confirmación, por el WhatsApp de su sede
  let enviando = false;
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-enviar]');
    if (!b || enviando) return;
    const id = b.getAttribute('data-dm-enviar');
    const c = QV.contacto ? QV.contacto(id) : null;
    const ta = document.querySelector('[data-dm-texto="' + id + '"]');
    const texto = ta ? ta.value.trim() : '';
    if (!c || !c.ghl || !c._sede) return;
    if (!texto) { QV.aviso('Escribe el mensaje antes de enviarlo.', 'alerta'); return; }
    if (!window.confirm('Se enviará a ' + c.n + ' por el WhatsApp de ' + c.sede + ':\n\n«' + texto + '»\n\n¿Enviar?')) return;
    enviando = true; b.disabled = true; b.textContent = 'Enviando…';
    postJson('enviar', { contacto: c.ghl, sede: c._sede, texto: texto })
      .then(function () {
        enviando = false;
        if (ta) ta.value = '';
        b.disabled = false; b.innerHTML = QV.ico('whatsapp') + 'Enviar por WhatsApp';
        QV.aviso('Enviado a ' + c.n.split(' ')[0] + '. Aparecerá en la conversación en unos segundos.', 'check');
        setTimeout(function () { cargar(true, true); }, 3000);
      })
      .catch(function (err) { enviando = false; b.disabled = false; b.innerHTML = QV.ico('whatsapp') + 'Enviar por WhatsApp'; QV.aviso('No se ha enviado: ' + err.message, 'alerta'); });
  });

  // Respuestas automáticas por persona (etiqueta no-bot en SU sede): no envía nada
  let cambiandoAuto = false;
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-auto]');
    if (!b || cambiandoAuto) return;
    const c = QV.contacto ? QV.contacto(b.getAttribute('data-dm-auto')) : null;
    if (!c || !c.ghl || !c._sede) return;
    const activo = b.getAttribute('data-activo') === '1';
    cambiandoAuto = true; b.disabled = true; b.textContent = 'Guardando…';
    postJson('automatico', { contacto: c.ghl, sede: c._sede, activo: activo })
      .then(function () {
        cambiandoAuto = false;
        // Se refleja al momento (en la ficha, la conversación y la lista) y en los datos para el siguiente repintado
        (datos && datos.contactos || []).forEach(function (r) {
          if (r.contacto !== c.ghl || r.sede !== c._sede) return;
          r.etiquetas = (r.etiquetas || []).filter(function (t) { return t !== 'no-bot'; }).concat(activo ? [] : ['no-bot']);
        });
        (QV.estado.contactos || []).forEach(function (k) {
          if (k.ghl !== c.ghl || k._sede !== c._sede) return;
          k.persona = !activo;
          k.origen = (activo ? '' : '👤 Persona · ') + String(k.origen || '').replace(/^👤 Persona · /, '');
        });
        // Solo se cambia el interruptor (no se repinta: así no se pierde lo que se esté escribiendo)
        document.querySelectorAll('[data-dm-interruptor="' + c.id + '"]').forEach(function (el) { el.outerHTML = interruptorHtml(c); });
        QV.aviso(activo ? 'Respuestas automáticas reactivadas con ' + c.n.split(' ')[0] : 'Respuestas automáticas pausadas con ' + c.n.split(' ')[0] + ': lo lleva una persona', 'check');
      })
      .catch(function (err) {
        cambiandoAuto = false;
        document.querySelectorAll('[data-dm-interruptor="' + c.id + '"]').forEach(function (el) { el.outerHTML = interruptorHtml(c); });
        QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta');
      });
  });

  // Sugerir respuesta: rellena el cuadro con una propuesta EDITABLE. Nunca envía (el envío sigue pidiendo confirmación)
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-sugerir]');
    if (!b || b.disabled) return;
    const id = b.getAttribute('data-dm-sugerir');
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !c.ghl || !c._sede) return;
    const html = b.innerHTML; b.disabled = true; b.textContent = 'Preparando…';
    postJson('sugerir', { contacto: c.ghl, sede: c._sede, etapa: c.etapaId || '' })
      .then(function (x) {
        b.disabled = false; b.innerHTML = html;
        const ta = document.querySelector('[data-dm-texto="' + id + '"]');
        if (ta) { ta.value = x.texto; ta.focus(); ta.style.height = Math.min(320, ta.scrollHeight + 4) + 'px'; }
        const caja = ta && ta.parentNode;
        const vieja = caja && caja.querySelector('.dm-aviso-sug'); if (vieja) vieja.remove();
        if (caja && x.aviso && x.aviso !== 'no') {
          const d = document.createElement('div');
          d.className = 'dm-aviso-sug';
          d.style.cssText = 'margin-top:8px;padding:8px 10px;border-radius:10px;background:#fff4e5;border:1px solid #f0d9b5;font-size:13px';
          d.innerHTML = (x.aviso === 'urgencia' ? '🚨 <b>Posible urgencia o dolor:</b> avisad al equipo de ' + esc(c.sede) + ' para buscarle hueco cuanto antes.' : '📞 <b>Pide una persona o es una queja:</b> mejor que le llame alguien del equipo.') + (x.motivo ? '<br><span class="gris">' + esc(x.motivo) + '</span>' : '');
          caja.insertBefore(d, ta.nextSibling);
        }
        QV.aviso('Respuesta sugerida: revísala y edítala antes de enviar. No se ha enviado nada.', 'info');
      })
      .catch(function (err) {
        b.disabled = false; b.innerHTML = html;
        if (/no disponibles/i.test(err.message)) { sesion.sugerencias = false; QV.pintarVista(); }
        QV.aviso(err.message, 'alerta');
      });
  });

  // Filtros de la barra: sede y, si hay usuarios, de quién es cada paciente
  document.addEventListener('change', function (e) {
    const ss = e.target.closest && e.target.closest('[data-dm-sede]');
    if (ss) { filtroSede = ss.value; guardar('qi_dm_sede', filtroSede); if (datos) montar(datos, true); return; }
    const sf = e.target.closest && e.target.closest('[data-dm-filtro]');
    if (sf) { filtroProp = sf.value; guardar('qi_dm_filtro', filtroProp); if (datos) montar(datos, true); }
  });

  // Administración: ver las contraseñas personales y mandarlas por email
  function mostrarUsuarios() {
    if (!sesion.usuarios.length) { window.alert('Aún no hay usuarios en las subcuentas de GHL. Mientras tanto se entra con la contraseña general.'); return; }
    fetch(API + '?accion=destinatarios-claves', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        const ds = (x.destinatarios || []);
        const lista = ds.map(function (d) { const u = sesion.usuarios.filter(function (y) { return y.id === d.id; })[0]; return '· ' + d.nombre + (u && u.sedes ? ' [' + u.sedes.map(nombreSede).join(' y ') + ']' : '') + ' (' + (d.email || 'sin email') + ')' + (u && u.clave ? ': ' + u.clave : ''); }).join('\n');
        if (!window.confirm('Contraseñas personales del panel:\n\n' + lista + '\n\n¿Enviar ahora a cada persona SU contraseña por email, en un correo aparte para cada una?')) return;
        QV.aviso('Enviando los correos…', 'info');
        return postJson('enviar-claves', {}).then(function (y) {
          const ok = y.resultado.filter(function (z) { return z.ok; }).map(function (z) { return z.nombre; });
          const mal = y.resultado.filter(function (z) { return !z.ok; }).map(function (z) { return z.nombre; });
          QV.aviso('Enviado a: ' + (ok.join(', ') || 'nadie') + (mal.length ? '. No ha salido a: ' + mal.join(', ') : ''), mal.length ? 'alerta' : 'check');
        });
      })
      .catch(function (err) { QV.aviso('No se han podido enviar: ' + err.message, 'alerta'); });
  }

  function montar(d, silencioso) {
    datos = d;
    const cfg = construir(d);
    window.QV_SECTORES.dentalmarinReal = cfg;
    const acc = $('#acceso'); if (acc) acc.hidden = true;
    const est = QV.estado || {};
    const vista = silencioso && est.vista ? est.vista : 'recorrido';
    const sel = silencioso ? est.convSel : null;
    return QV.iniciar({ sector: 'dentalmarinReal', empresa: 'Marín Clínica Dental', objetivo: 'seguimiento', vista: vista }).then(function () {
      // Quién envió cada saliente (automático o persona), para la ficha y Conversaciones
      const porId = {}; cfg.contactos.forEach(function (c) { porId[c.id] = c; });
      QV.estado.contactos.forEach(function (c) {
        const o = porId[c.id]; if (!o) return;
        c.conv.forEach(function (m, i) { if (o._quien[i]) m.quien = o._quien[i]; });
      });
      if (sel) QV.estado.convSel = sel;
      // Sin asistente en esta fase: textos de «automático» en lugar de «agente» (Conversaciones, actividad)
      QV.estado.sinTecno = true;
      QV.pintarVista && QV.pintarVista();
      if (!silencioso && !d.contactos.length) QV.aviso('Aún no hay peticiones. En cuanto alguien escriba al WhatsApp de una de las sedes, aparecerá aquí.', 'info');
      if (!silencioso) (d.avisos || []).forEach(function (a) { QV.aviso(a, 'alerta'); });
      if (!reloj) reloj = setInterval(function () { if (!document.hidden && !$('#app').hidden) cargar(false, true); }, 60000);
    });
  }
  function pintarBarra() {
    const chip = $('#chipSector'); if (chip && datos) chip.textContent = 'Marín · ' + (filtroSede === 'todas' ? 'las dos sedes' : nombreSede(filtroSede)) + ' · ' + (sesion.usuario ? sesion.usuario.nombre : sesion.admin ? 'administración' : 'datos reales') + ' · ' + M.hora(datos.generado);
    const conectadas = datos && datos.sedes ? datos.sedes.filter(function (s) { return s.ok; }).map(function (s) { return s.id; }) : SEDES.map(function (s) { return s[0]; });
    const optsSede = [['todas', 'Todas las sedes']].concat(SEDES.map(function (s) { return [s[0], s[1] + (conectadas.indexOf(s[0]) < 0 ? ' (sin conectar)' : '')]; }));
    const fSede = '<select data-dm-sede class="btn" style="padding:0 10px" aria-label="Sede">' + optsSede.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === filtroSede ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    const opts = [['todos', 'Todos los pacientes']].concat(sesion.usuario ? [['mios', 'Los míos']] : []).concat([['sin', 'Sin asignar']]).concat(sesion.usuarios.filter(function (u) { return !sesion.usuario || u.id !== sesion.usuario.id; }).map(function (u) { return ['u:' + u.id, 'De ' + u.nombre]; }));
    const fProp = sesion.usuarios.length ? '<select data-dm-filtro class="btn" style="padding:0 10px" aria-label="Propietario">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === filtroProp ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' : '';
    const b = $('#demoBotones'); if (b) b.innerHTML = fSede + fProp + (sesion.admin ? '<button class="btn" type="button" data-dm-usuarios>Usuarios</button>' : '') + '<button class="btn" type="button" data-dm="actualizar">Actualizar</button><button class="btn" type="button" data-dm="salir">Salir</button>';
    const sel = $('#selSector'); if (sel) sel.innerHTML = '<option value="dentalmarinReal" selected>Marín Clínica Dental · datos reales</option>';
  }
  document.addEventListener('click', function (e) {
    const u = e.target.closest && e.target.closest('[data-dm-usuarios]');
    if (u) { mostrarUsuarios(); return; }
    const s = e.target.closest && e.target.closest('[data-dm]');
    if (!s) return;
    if (s.getAttribute('data-dm') === 'actualizar') { s.disabled = true; s.textContent = 'Actualizando…'; cargar(true, true); return; }
    fetch(API + '?accion=salir', { method: 'POST', credentials: 'same-origin' }).finally(function () { datos = null; pantallaClave('Has salido.'); });
  });
  // ── Campañas: Meta × CRM (solo lectura) ─────────────────────────────────────
  // Lee ?accion=campanas&dias=7|30|90. Mide pacientes que vinieron y presupuestos aceptados, no formularios.
  const camp = { dias: Number(leer('qi_dm_dias', '30')) || 30, datos: {}, error: '', cargando: false };
  if ([7, 30, 90].indexOf(camp.dias) < 0) camp.dias = 30;
  function cargarCampanas(fresco) {
    if (camp.cargando) return;
    camp.cargando = true; camp.error = '';
    const dias = camp.dias;
    fetch(API + '?accion=campanas&dias=' + dias + (fresco ? '&fresco=1' : ''), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { pantallaClave(); return null; }
        return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; });
      })
      .then(function (d) { if (d) camp.datos[dias] = d; })
      .catch(function (e) { camp.error = e.message || String(e); })
      .then(function () { camp.cargando = false; if (QV.estado && QV.estado.vista === 'campanas' && !$('#app').hidden) QV.pintarVista(); });
  }
  const eurC = function (v) { return v == null ? '—' : M.num(v, v % 1 ? 2 : 0) + ' €'; };
  const pctC = function (v) { return v == null ? '—' : M.pct(v); };
  const numC = function (v) { return M.num(v || 0); };
  function kpiC(l, v, em, cls) { return '<div class="kpi"><span title="' + esc(l) + '">' + esc(l) + '</span><strong>' + v + '</strong><em class="' + (cls || '') + '">' + esc(em || '') + '</em></div>'; }
  const fechaC = function (iso) { const p = String(iso || '').split('-'); return p.length === 3 ? Number(p[2]) + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(p[1]) - 1] : ''; };
  function vistaCampanas() {
    const d = camp.datos[camp.dias];
    const sedeTxt = filtroSede === 'todas' ? 'las dos sedes' : nombreSede(filtroSede);
    const selDias = '<div class="filtros" style="margin:0">' + [7, 30, 90].map(function (n) { return '<button class="filtro" type="button" data-dm-dias="' + n + '" aria-pressed="' + (camp.dias === n) + '">' + n + ' días</button>'; }).join('') +
      '<button class="filtro" type="button" data-dm-camp-recargar' + (camp.cargando ? ' disabled' : '') + '>' + (camp.cargando ? 'Leyendo…' : 'Volver a leer') + '</button></div>';
    const cab = '<div class="titulo-vista"><div><p class="pregunta-guia">¿Qué campañas traen pacientes, no solo formularios?</p><h1>Campañas</h1>' +
      '<p><b>Medimos pacientes y presupuestos aceptados, no formularios.</b> ' + (d ? 'Del ' + esc(fechaC(d.desde)) + ' al ' + esc(fechaC(d.hasta)) + ' · ' : '') + esc(sedeTxt) + '.</p></div>' + selDias + '</div>';
    if (!d && !camp.error) { cargarCampanas(false); return cab + '<div class="tarjeta"><p class="gris">Leyendo Meta y el CRM de las dos sedes…</p></div>'; }
    if (!d) return cab + '<div class="tarjeta"><p class="gris">No se han podido leer las campañas: ' + esc(camp.error) + '</p></div>';

    const t = (d.totales || {})[filtroSede] || (d.totales || {}).todas || {};
    const filas = (d.filas || []).filter(function (f) { return filtroSede === 'todas' || f.sede === filtroSede; });
    const metaOk = d.meta && d.meta.ok;
    const sinGasto = metaOk && !(t.gasto > 0);
    let aviso = '';
    if (!metaOk) aviso = '<div class="tarjeta" style="margin-bottom:14px;border-color:var(--ambar)"><h3>' + QV.ico('alerta') + esc(d.meta && d.meta.mensaje || 'Sin acceso a la cuenta publicitaria') + '</h3><p class="gris" style="margin-top:6px">' +
      (d.meta && d.meta.motivo === 'error' ? 'Meta no ha respondido. Prueba a volver a leer en unos minutos.' : 'La inversión y los costes no se pueden calcular hasta que Qualivo tenga permiso de lectura en la cuenta publicitaria de la clínica.') +
      ' Lo que viene del CRM (citas, pacientes que vinieron, presupuestos) sí está al día.</p></div>';
    else if (sinGasto) aviso = '<div class="tarjeta" style="margin-bottom:14px"><h3>' + QV.ico('pausa') + (d.meta.enPausa ? 'Aún sin datos: las campañas están en pausa' : 'Aún sin gasto en estos ' + d.dias + ' días') + '</h3><p class="gris" style="margin-top:6px">Cuando se activen, aquí verás cuánto cuesta cada paciente que viene a la clínica y cada presupuesto aceptado, por campaña y por sede.</p></div>';
    if (d.crm && !d.crm.ok) aviso += '<div class="tarjeta" style="margin-bottom:14px"><p class="gris">No se ha podido leer el CRM ahora mismo: los pacientes, citas y presupuestos salen a cero. Prueba a volver a leer.</p></div>';

    const gastoTxt = metaOk ? eurC(t.gasto || 0) : '—';
    const leadsTxt = numC(t.leads) + (t.leads === 1 ? ' lead' : ' leads') + ' en el CRM' + (t.costes && t.costes.lead != null ? ' · ' + eurC(t.costes.lead) + ' por lead' : '');
    const kpis = '<style>.kpis.dm-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}@media (max-width:760px){.kpis.dm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>' +
      '<div class="kpis fin-kpis dm-kpis">' +
      kpiC('Inversión en Meta', gastoTxt, leadsTxt) +
      kpiC('Pacientes que vinieron', numC(t.vinieron), t.citas ? numC(t.citas) + ' con cita agendada' : 'a la primera visita', 'bien') +
      kpiC('Presupuestos aceptados', numC(t.aceptados), t.presupuestos ? 'de ' + numC(t.presupuestos) + ' entregados' : 'aún sin presupuestos', 'bien') +
      kpiC('Coste por paciente que vino', eurC(t.costes && t.costes.vino), t.costes && t.costes.aceptado != null ? eurC(t.costes.aceptado) + ' por presupuesto aceptado' : 'inversión ÷ pacientes que vinieron') +
      '</div>';

    const cab2 = [['Campaña'], ['Sede'], ['Inversión', 1], ['Leads Meta', 1], ['Leads CRM', 1], ['% prioridad alta', 1], ['% solo info', 1], ['% lejos', 1], ['Citas', 1], ['Vinieron', 1], ['Presupuestos', 1], ['Aceptados', 1], ['Coste por lead', 1], ['Coste por cita', 1], ['Coste por paciente que vino', 1], ['Coste por presupuesto aceptado', 1]];
    const celdas = function (f, total) {
      const est = f.estado ? ' <span class="pill ' + (f.estado === 'Activa' ? 't-teal' : 't-gris') + '" style="height:18px;font-size:10.5px">' + esc(f.estado) + '</span>' : '';
      return '<tr' + (total ? ' class="fin-total"' : '') + '>' +
        '<td style="white-space:nowrap">' + esc(f.campana) + (total ? '' : est) + (f.pruebas ? ' <span class="gris" style="font-size:11px">(+' + f.pruebas + ' de prueba)</span>' : '') + '</td><td style="white-space:nowrap">' + esc(f.sedeNombre) + '</td>' +
        [metaOk ? eurC(f.gasto) : '—', metaOk ? numC(f.leadsMeta) : '—', numC(f.leads), pctC(f.pct && f.pct.prioridadAlta), pctC(f.pct && f.pct.soloInfo), pctC(f.pct && f.pct.lejos), numC(f.citas), numC(f.vinieron), numC(f.presupuestos), numC(f.aceptados),
          eurC(f.costes.lead), eurC(f.costes.cita), '<b>' + eurC(f.costes.vino) + '</b>', '<b>' + eurC(f.costes.aceptado) + '</b>']
          .map(function (h) { return '<td class="num">' + h + '</td>'; }).join('') + '</tr>';
    };
    const tabla = '<div class="tarjeta fin-bloque" style="margin-top:14px"><h3>Por campaña y sede<span class="sub">coste = inversión ÷ cada uno; «—» si aún no hay ninguno</span></h3>' +
      '<div class="tabla-caja" style="margin-top:10px;border:0"><table class="tabla" data-dm-tabla-campanas><thead><tr>' + cab2.map(function (c) { return '<th' + (c[1] ? ' class="num"' : '') + '>' + esc(c[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (filas.length ? filas.map(function (f) { return celdas(f); }).join('') + (filas.length > 1 ? celdas(Object.assign({}, t, { campana: 'Total', sedeNombre: filtroSede === 'todas' ? 'Las dos' : nombreSede(filtroSede) }), true) : '') : '<tr><td colspan="16" class="gris">Aún sin campañas en ' + esc(sedeTxt) + '.</td></tr>') +
      '</tbody></table></div></div>';

    const ads = (d.anuncios || []).filter(function (a) { return filtroSede === 'todas' || a.sede === filtroSede; }).sort(function (a, b) { return b.gasto - a.gasto; });
    const tablaAds = metaOk && ads.length ? '<div class="tarjeta fin-bloque" style="margin-top:14px"><h3>Por anuncio<span class="sub">solo lo que cuenta Meta</span></h3>' +
      '<div class="tabla-caja" style="margin-top:10px;border:0"><table class="tabla"><thead><tr><th>Anuncio</th><th>Conjunto</th><th class="num">Inversión</th><th class="num">Impresiones</th><th class="num">Clics</th><th class="num">CPM</th><th class="num">Leads Meta</th><th class="num">Coste por lead (Meta)</th></tr></thead><tbody>' +
      ads.map(function (a) { return '<tr><td style="white-space:nowrap">' + esc(a.anuncio) + '</td><td style="white-space:nowrap">' + esc(a.conjunto) + '</td><td class="num">' + eurC(a.gasto) + '</td><td class="num">' + numC(a.impresiones) + '</td><td class="num">' + numC(a.clics) + '</td><td class="num">' + eurC(a.cpm == null ? null : Math.round(a.cpm * 100) / 100) + '</td><td class="num">' + numC(a.leadsMeta) + '</td><td class="num">' + eurC(a.costeLeadMeta) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>' : '';

    const notas = [];
    if (t.pruebas) notas.push(t.pruebas + (t.pruebas === 1 ? ' contacto de prueba no cuenta' : ' contactos de prueba no cuentan') + ' en las cifras.');
    if (d.crm && d.crm.sinCampana) notas.push(d.crm.sinCampana + (d.crm.sinCampana === 1 ? ' paciente llegó' : ' pacientes llegaron') + ' de Meta sin la campaña en la ficha: van en «Sin campaña en la ficha».');
    notas.push('Leads del CRM: los que entraron desde Meta en el periodo (etiqueta origen-meta o campo «campana»). Cita, vino y presupuesto cuentan la etapa más avanzada a la que llegó cada paciente.');
    notas.push('Meta se lee cada 5 minutos como mucho' + (d.meta && d.meta.leido ? ' (última lectura a las ' + M.hora(d.meta.leido) + ')' : '') + '. Aquí no se cambia nada: es solo lectura.');
    return cab + aviso + kpis + tabla + tablaAds + '<p class="gris fin-pie" style="margin-top:12px">' + notas.map(esc).join(' ') + '</p>';
  }
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-dias],[data-dm-camp-recargar]');
    if (!b) return;
    if (b.hasAttribute('data-dm-dias')) { camp.dias = Number(b.getAttribute('data-dm-dias')); guardar('qi_dm_dias', String(camp.dias)); if (!camp.datos[camp.dias]) cargarCampanas(false); QV.pintarVista(); return; }
    camp.datos = {}; cargarCampanas(true); QV.pintarVista();
  });
  // Pestaña «Campañas» solo en la cuenta de Marín, después de Recorrido
  const navPrevia = QV.navExtra;
  QV.navExtra = function (estado) {
    const l = navPrevia ? navPrevia(estado) : [];
    if (estado && estado.cfg && estado.cfg.cuenta === 'dentalmarin') {
      l.push({ id: 'agendaReal', txt: 'Agenda', ico: 'calendario', tras: 'oportunidades' });
      l.push({ id: 'campanas', txt: 'Campañas', ico: 'anuncio', tras: 'recorrido' });
    }
    return l;
  };
  QV.VISTA_FN.campanas = vistaCampanas;

  // ── Agenda de primeras visitas (solo lectura) ───────────────────────────────
  const ag = { datos: null, error: '', cargando: false };
  function cargarAgenda(fresco) {
    if (ag.cargando) return;
    ag.cargando = true; ag.error = '';
    fetch(API + '?accion=agenda&dias=14' + (fresco ? '&fresco=1' : ''), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { pantallaClave(); return null; }
        return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; });
      })
      .then(function (d) { if (d) ag.datos = d; })
      .catch(function (e) { ag.error = e.message || String(e); })
      .then(function () { ag.cargando = false; if (QV.estado && QV.estado.vista === 'agendaReal' && !$('#app').hidden) QV.pintarVista(); });
  }
  const DIAS_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const masDias = function (iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const nombreDia = function (iso) { const d = new Date(iso + 'T12:00:00Z'); return DIAS_SEM[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MESES[d.getUTCMonth()]; };
  const ESTADO_CITA = { confirmada: ['Confirmada', 't-teal'], 'no vino': ['No vino', 't-coral'], cancelada: ['Cancelada', 't-gris'], 'sin confirmar': ['Sin confirmar', 't-amber'] };
  function vistaAgenda() {
    const d = ag.datos;
    const sedeTxt = filtroSede === 'todas' ? 'las dos sedes' : nombreSede(filtroSede);
    const cab = '<div class="titulo-vista"><div><p class="pregunta-guia">¿Quién viene a su primera visita?</p><h1>Agenda</h1>' +
      '<p><b>Primeras visitas de pacientes nuevos. La agenda completa de la clínica sigue en Cliniwin.</b> Hoy, mañana y los próximos 14 días · ' + esc(sedeTxt) + '.</p></div>' +
      '<div class="filtros" style="margin:0"><button class="filtro" type="button" data-dm-agenda-recargar' + (ag.cargando ? ' disabled' : '') + '>' + (ag.cargando ? 'Leyendo…' : 'Volver a leer') + '</button></div></div>';
    if (!d && !ag.error) { cargarAgenda(false); return cab + '<div class="tarjeta"><p class="gris">Leyendo las primeras visitas de las dos sedes…</p></div>'; }
    if (!d) return cab + '<div class="tarjeta"><p class="gris">No se ha podido leer la agenda: ' + esc(ag.error) + '</p></div>';
    const citas = (d.citas || []).filter(function (c) { return filtroSede === 'todas' || c.sede === filtroSede; });
    const manana = masDias(d.hoy, 1);
    const de = function (dia) { return citas.filter(function (c) { return c.dia === dia; }); };
    const vivas = citas.filter(function (c) { return c.estado !== 'cancelada' && !c.prueba; });
    const kpis = '<div class="kpis fin-kpis dm-kpis"><style>.kpis.dm-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}@media (max-width:760px){.kpis.dm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>' +
      kpiC('Hoy', numC(vivas.filter(function (c) { return c.dia === d.hoy; }).length), nombreDia(d.hoy)) +
      kpiC('Mañana', numC(vivas.filter(function (c) { return c.dia === manana; }).length), nombreDia(manana)) +
      kpiC('Próximos 14 días', numC(vivas.length), 'primeras visitas') +
      kpiC('Confirmadas', numC(vivas.filter(function (c) { return c.estado === 'confirmada'; }).length), 'con la etiqueta cita-confirmada', 'bien') + '</div>';
    const avisos = (d.avisos || []).map(function (a) { return '<div class="tarjeta" style="margin-top:14px;border-color:var(--ambar)"><p class="gris">' + QV.ico('alerta') + ' ' + esc(a) + '</p></div>'; }).join('');
    const enEstado = function (id) { return id && QV.contacto && QV.contacto(id); };
    const fila = function (c) {
      const e = ESTADO_CITA[c.estado] || ESTADO_CITA['sin confirmar'];
      const abre = enEstado(c.trato);
      return '<tr' + (abre ? ' class="clic" data-abrir="' + esc(c.trato) + '"' : '') + ' data-dm-cita>' +
        '<td style="white-space:nowrap;font-weight:700">' + esc(c.hora || 'Sin hora') + '</td>' +
        '<td style="white-space:nowrap"><b>' + esc(c.n) + '</b>' + (c.prueba ? ' <span class="gris" style="font-size:11px">(prueba)</span>' : '') + '</td>' +
        '<td>' + esc(c.tratamiento || '—') + '</td>' +
        '<td><span class="pill" style="background:#eef5fc;color:#1b5a8f">' + esc(c.sedeNombre) + '</span></td>' +
        '<td><span class="pill ' + e[1] + '">' + esc(e[0]) + '</span></td>' +
        '<td style="white-space:nowrap">' + (c.anuncio ? '📣 Anuncio de Meta' : '<span class="gris">—</span>') + '</td>' +
        '<td class="gris" style="font-size:12px;white-space:nowrap">' + (c.fuente === 'ficha' ? 'Ficha' : c.fuente === 'ambas' ? 'Calendario y ficha' : 'Calendario') + '</td></tr>';
    };
    const bloque = function (titulo, lista, siempre) {
      if (!lista.length && !siempre) return '';
      return '<div class="tarjeta fin-bloque" style="margin-top:14px" data-dm-dia><h3>' + esc(titulo) + '<span class="sub">' + (lista.length === 1 ? '1 primera visita' : lista.length + ' primeras visitas') + '</span></h3>' +
        (lista.length ? '<div class="tabla-caja" style="margin-top:10px;border:0"><table class="tabla" style="table-layout:fixed;min-width:760px"><colgroup><col style="width:80px"><col style="width:22%"><col><col style="width:100px"><col style="width:130px"><col style="width:160px"><col style="width:150px"></colgroup><thead><tr><th>Hora</th><th>Paciente</th><th>Tratamiento</th><th>Sede</th><th>Estado</th><th>Origen</th><th>Apuntada en</th></tr></thead><tbody>' + lista.map(fila).join('') + '</tbody></table></div>'
          : '<p class="gris" style="margin-top:8px;font-size:13px">Sin primeras visitas apuntadas.</p>') + '</div>';
    };
    let dias = '';
    for (let i = 2; i < (d.dias || 14); i++) { const dia = masDias(d.hoy, i); dias += bloque(nombreDia(dia).charAt(0).toUpperCase() + nombreDia(dia).slice(1), de(dia)); }
    const resto = citas.filter(function (c) { return c.dia !== d.hoy && c.dia !== manana; }).length;
    return cab + kpis + avisos + bloque('Hoy · ' + nombreDia(d.hoy), de(d.hoy), true) + bloque('Mañana · ' + nombreDia(manana), de(manana), true) +
      (dias || (resto ? '' : '<div class="tarjeta" style="margin-top:14px"><p class="gris">Sin más primeras visitas en los próximos 14 días.</p></div>')) +
      '<p class="gris fin-pie" style="margin-top:12px">Salen de los calendarios de GHL de cada sede y de los campos «fecha de cita» y «hora de cita» de la ficha; si están en los dos, se ven una vez. «Confirmada» y «No vino» salen de las etiquetas cita-confirmada y no-vino. Aquí no se cambia nada: es solo lectura.</p>';
  }
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-dm-agenda-recargar]');
    if (!b) return;
    ag.datos = null; cargarAgenda(true); QV.pintarVista();
  });
  QV.VISTA_FN.agendaReal = vistaAgenda;

  QV.cuentas = QV.cuentas || {};
  QV.cuentas.dentalmarin = { arrancar: function () { cargar(false); }, recargar: function () { cargar(true, true); }, pintarBarra: pintarBarra };
})();
