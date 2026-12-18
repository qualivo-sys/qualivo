/* Cuenta privada de CANCOMAR: /intelligence/?cuenta=cancomar
 * Pide la contraseña, lee /api/intelligence-cancomar/?accion=tablero (solo con sesión) y monta la MISMA
 * interfaz que su demo (sector «cancomar» + vista Alumnos) con los interesados reales de su subcuenta de GHL,
 * con sus conversaciones dentro de cada ficha y en el apartado Conversaciones.
 * Deja responder por WhatsApp (lo escribe y lo confirma una persona del equipo) y mover un trato de etapa (arrastrando la tarjeta en Recorrido o con el
 * selector de la ficha): solo cambia la etapa en su embudo de GHL. En el código no hay ni un dato real. */
(function () {
  'use strict';
  const QV = window.QV, M = QV.motor;
  const esc = function (s) { return QV.esc(s); };
  const $ = function (s) { return document.querySelector(s); };
  const API = '/api/intelligence-cancomar/';
  const MIN = 60000;
  let datos = null, reloj = null;
  let sesion = { admin: false, usuario: null, usuarios: [] };
  let filtroProp = (function () { try { return localStorage.getItem('qi_cc_filtro') || 'todos'; } catch (e) { return 'todos'; } })();
  const nombreUsuario = function (id) { const u = sesion.usuarios.filter(function (x) { return x.id === id; })[0]; return u ? u.nombre : ''; };
  function leerSesion() {
    return fetch(API + '?accion=yo', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (x) { if (x) sesion = x; if (sesion.admin && filtroProp === 'mios') filtroProp = 'todos'; }).catch(function () { /* sin usuarios: sigue */ });
  }

  function caja(html) {
    $('#app').hidden = true; $('#inicio').hidden = true;
    let el = $('#acceso');
    if (!el) { el = document.createElement('section'); el.id = 'acceso'; el.className = 'inicio'; document.body.insertBefore(el, document.body.firstChild); }
    el.hidden = false;
    el.innerHTML = '<div class="inicio-caja" style="max-width:420px"><img class="inicio-logo" src="/assets/img/qualivo-logo.png" alt="Qualivo" width="132" height="32">' +
      '<p class="eyebrow">Intelligence System · CANCOMAR</p>' + html + '</div>';
    return el;
  }
  function pantallaClave(mensaje) {
    if (reloj) { clearInterval(reloj); reloj = null; }
    caja('<h1 style="font-size:26px">Tus interesados y tus alumnos</h1>' +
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
  // silencioso: refresco en segundo plano (no tapa la app mientras lee)
  function cargar(fresco, silencioso) {
    if (!silencioso) caja('<h1 style="font-size:24px">Leyendo tus interesados…</h1><p class="inicio-nota">Se leen en directo de tu CRM. Tarda unos segundos.</p>');
    return fetch(API + '?accion=tablero' + (fresco ? '&fresco=1' : ''), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { pantallaClave(); return null; }
        return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('Error ' + r.status)); return d; });
      })
      .then(function (d) { return d && Promise.all([QV.cargarSector('cancomar'), silencioso && sesion.usuarios.length ? null : leerSesion()]).then(function () { montar(d, silencioso); }); })
      .catch(function (err) { if (silencioso && datos) { QV.aviso && QV.aviso('No se ha podido actualizar: ' + err.message, 'alerta'); return; } pantallaClave(err.message); });
  }

  // Etapas de GHL → recorrido del sector (0 fuente · 1 petición · 2 contactado · 3 espera · 4 plaza · 5 matrícula · 6 renovación)
  function etapaDe(r) {
    const n = String(r.etapaNombre || '').toLowerCase();
    // Etapas v2 (las de su documento)
    if (/no interesad|cerrad/.test(n) || r.estado === 'lost') return { etapa: 1, fin: 'perdido' };
    if (/confirmada/.test(n) || r.estado === 'won') return { etapa: 5, fin: 'ganado' };
    if (/solicitud de matr|plaza|tramitaci/.test(n)) return { etapa: 4 };
    if (/futura|espera|fecha/.test(n)) return { etapa: 3 };
    if (/pendiente de respuesta/.test(n)) return { etapa: 2, fin: 'perdido', luego: true };
    if (/interesado|informaci|contactad/.test(n)) return { etapa: 2 };
    if (/renovaci/.test(n)) return { etapa: 6, fin: 'ganado' };
    if (/m[aá]s adelante/.test(n)) return { etapa: 2, fin: 'perdido', luego: true };
    if (/perdid/.test(n)) return { etapa: 1, fin: 'perdido' };
    if (/matricul/.test(n)) return { etapa: 5, fin: 'ganado' };
    return { etapa: 1 };
  }
  // Origen de GHL → fuente (campaña) del sector
  function fuenteDe(o, tieneWa) {
    o = String(o || '').toLowerCase();
    if (/web|google|formul/.test(o)) return 'c1';
    if (/tel[eé]f|llam/.test(o)) return 'c2';
    if (/whats/.test(o)) return 'c3';
    if (/empresa|armador|naviera/.test(o)) return 'c4';
    if (/base|renov|antiguo/.test(o)) return 'c5';
    if (/espera/.test(o)) return 'c6';
    if (/meta|facebook|instagram|anuncio/.test(o)) return 'c7';
    return tieneWa ? 'c3' : 'c1';
  }
  const hace = function (t, ahora) { return t == null ? null : Math.max(0, Math.round((ahora - t) / MIN)); };
  const num = function (v) { const n = Number(String(v || '').replace(/[^\d.,-]/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  function caducaTxt(iso, ahora) {
    const t = Date.parse(iso); if (isNaN(t)) return '';
    const dias = Math.round((t - ahora) / 86400000);
    if (dias < 0) return 'ya caducado';
    if (dias > 365) return '';
    return dias < 45 ? 'en ' + dias + ' días' : 'en ' + Math.round(dias / 30) + ' meses';
  }
  const DE = { entra: 'c', sale: 'a' };
  // De dónde viene cada persona, en palabras del equipo
  function origenDe(tg, f, tieneWa) {
    const o = String(f.origen || '').toLowerCase(), sit = String(f.situacion || '').toLowerCase();
    const alumno = tg.indexOf('alumno') >= 0 || tg.indexOf('antiguo-alumno') >= 0 || /antiguo|ex ?alumn/.test(o + ' ' + sit);
    let base = '';
    if (tg.indexOf('pedido-web') >= 0 || /tienda|pedido|compra/.test(o)) base = '🛒 Compra en la web';
    else if (tg.indexOf('origen-web') >= 0 || /web|formul/.test(o)) base = '🌐 Formulario web';
    else if (/tel[eé]f|llam/.test(o)) base = '📞 Teléfono';
    else if (/empresa|armador|naviera/.test(o)) base = '🏢 Empresa';
    else if (/meta|facebook|instagram|anuncio/.test(o)) base = '📣 Redes sociales';
    else if (tg.indexOf('origen-whatsapp') >= 0 || /whats/.test(o) || tieneWa) base = '💬 WhatsApp';
    return alumno ? '🎓 Antiguo alumno' + (base ? ' · ' + base : '') : base;
  }
  function aContacto(r, ahora) {
    const f = r.campos || {}, e = etapaDe(r);
    const ms = (r.mensajes || []).filter(function (m) { return m.dir !== 'sistema' && (m.texto || m.adjuntos); });
    const tieneWa = ms.some(function (m) { return /whats/i.test(m.canal); });
    const salidas = ms.filter(function (m) { return m.dir === 'sale'; });
    const ult = ms[ms.length - 1];
    const cad = caducaTxt(f.certificado_caduca, ahora);
    const tg = (r.etiquetas || []).map(function (x) { return String(x).toLowerCase(); });
    const origen = origenDe(tg, f, tieneWa);
    const rol = [origen, f.situacion, f.estado_titulo].filter(Boolean).join(' · ') || (r.prueba ? 'Contacto de prueba' : 'Interesado');
    return {
      id: r.id, n: r.n + (r.prueba ? ' (PRUEBA)' : ''), rol: rol, emp: '', seg: 'persona', ciudad: '—',
      prod: f.curso || f.curso_familia || 'Curso sin indicar', orig: fuenteDe(f.origen, tieneWa), canal: tieneWa || !ms.length ? 'wa' : (ms[0].canal === 'Email' ? 'email' : 'wa'),
      etapa: e.etapa, valor: num(f.importe), tel: '', email: '', web: '',
      ghl: r.contacto || undefined,
      propietario: r.propietario || '', propietarioTxt: r.propietario ? (nombreUsuario(r.propietario) || 'Asignado') : '',
      origen: origen,
      _ficha: { campos: f, etiquetas: (r.etiquetas || []).slice(), alta: r.creado, cambio: r.cambio, etapa: r.etapa >= 0 ? r.etapaNombre : 'Sin trato en el embudo' },
      agente: (function () { const t = (r.etiquetas || []).map(function (x) { return String(x).toLowerCase(); }); return t.indexOf('no-bot') >= 0 ? 'excluido' : t.indexOf('atencion-humana') >= 0 ? 'pausado' : t.indexOf('noa-auto') >= 0 ? 'auto' : 'activo'; })(),
      etapaId: r.etapa >= 0 ? r.etapaNombre : undefined, etapaTxt: r.etapa >= 0 ? r.etapaNombre : undefined,
      creado: hace(r.creado, ahora), act: hace((ult && ult.cuando) || r.cambio || r.creado, ahora), toque: salidas.length ? hace(salidas[salidas.length - 1].cuando, ahora) : null,
      fin: e.fin || undefined,
      f: { caduca: cad || undefined },
      s: { espera: e.etapa === 3 && !e.fin ? (f.curso || 'su curso') : undefined, luego: e.luego ? 'más adelante' : undefined, prueba: r.prueba,
        convocatoria: f.convocatoria || undefined, revision: e.etapa === 6 || undefined, revisionTxt: e.etapa === 6 ? 'Renovación a 5 años' + (cad ? ' (caduca ' + cad + ')' : '') : undefined },
      conv: ms.map(function (m) { return [hace(m.cuando, ahora), m.dir === 'sale' && /persona/i.test(m.quien || '') ? 'h' : DE[m.dir], /mail/i.test(m.canal) ? 'email' : 'wa', m.texto || '(adjunto)']; }),
      _quien: ms.map(function (m) { return m.dir === 'sale' ? (m.quien || 'Envío') : null; }),
      _archivos: ms.map(function (m) { return m.archivos && m.archivos.length ? m.archivos : null; }),
      ev: [], llamadas: []
    };
  }
  function embudo(lista) {
    const n = function (f) { return lista.filter(f).length; };
    const ok = function (c, i) { return c.etapa >= i && !(c.fin === 'perdido' && c.etapa < i); };
    return { anuncio: 0, peticion: lista.length, contactado: n(function (c) { return ok(c, 2); }), espera: n(function (c) { return ok(c, 3); }),
      plaza: n(function (c) { return ok(c, 4); }), matricula: n(function (c) { return c.etapa >= 5; }), renovacion: n(function (c) { return c.etapa >= 6; }) };
  }

  function construir(d) {
    const base = window.QV_SECTORES.cancomar;
    const ahora = Date.now();
    const yoId = sesion.usuario && sesion.usuario.id;
    const filtrados = (d.contactos || []).filter(function (r) {
      if (filtroProp === 'mios') return r.propietario === yoId;
      if (filtroProp === 'sin') return !r.propietario;
      if (filtroProp.indexOf('u:') === 0) return r.propietario === filtroProp.slice(2);
      return true;
    });
    const contactos = filtrados.map(function (r) { return aContacto(r, ahora); });
    const campanas = base.campanas.map(function (c) {
      const suyos = contactos.filter(function (k) { return k.orig === c.id; });
      // Sin cuenta de anuncios conectada: inversión 0 (no se inventa)
      return Object.assign({}, c, { inversion: 0, ticket: 0, embudo: embudo(suyos) });
    });
    return Object.assign({}, base, {
      id: 'cancomarReal', nombre: 'CANCOMAR · datos reales', real: true, cuenta: 'cancomar', _ok: false,
      vozAuto: false, // sin llamadas simuladas: aquí solo lo que pasó de verdad
      prontoResponder: true, // si no hay responderHtml (contacto sin ficha en GHL), «Pronto podréis responder desde aquí»
      historias: null, historiaDefecto: null, campanas: campanas, contactos: contactos,
      vistasExtra: [{ id: 'montaje', txt: 'Lo montado', ico: 'rayo' }, { id: 'contactos', txt: 'Contactos', ico: 'persona' }].concat(base.vistasExtra || []),
      vistasOcultas: ['anuncios'].concat(base.vistasOcultas || []), // sin anuncios por ahora: solo lo que tienen
      columnasCrm: (d.etapas || []).map(function (n) { return { id: n, txt: n }; }),
      moverFichas: true,
      // Reunión 18-dic: buscador como en su WhatsApp, cambiar el nombre, menos ruido en la conversación, filtro por curso y «Noa para todos»
      convBuscador: true,
      // Como los no leídos del WhatsApp: a quién no habéis contestado, los vuestros, todos
      convFiltros: {
        pasa: function (c) { return filtroConv === 'pendientes' ? sinResponder(c) : filtroConv === 'mios' ? !!(sesion.usuario && c.propietario === sesion.usuario.id) : filtroConv === 'sinasignar' ? !c.propietario : true; },
        html: function (con) {
          const n = { pendientes: con.filter(sinResponder).length, mios: sesion.usuario ? con.filter(function (c) { return c.propietario === sesion.usuario.id; }).length : 0, sinasignar: con.filter(function (c) { return !c.propietario; }).length, todos: con.length };
          const ops = [['pendientes', 'Sin responder'], ['todos', 'Todos']].concat(sesion.usuario ? [['mios', 'Míos']] : []).concat([['sinasignar', 'Sin asignar']]);
          return '<div class="conv-filtros">' + ops.map(function (o) { return '<button type="button" class="filtro" data-cc-cfil="' + o[0] + '" aria-pressed="' + (filtroConv === o[0]) + '">' + o[1] + ' <small>' + n[o[0]] + '</small></button>'; }).join('') + '</div>';
        }
      },
      sinNba: true,
      renombrar: renombrar,
      convBarra: function () {
        const g = d.noaGeneral || { on: false };
        const cuando = g.cuando ? new Date(g.cuando).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 12px;padding:10px 14px;border:1px solid var(--borde);border-radius:12px;background:' + (g.on ? '#e9f8f0' : 'var(--superficie)') + '">' +
          '<span style="font-size:13.5px">' + (g.on ? '🤖 <b>Noa responde sola a todos</b> los mensajes nuevos, en unos minutos. No escribe a los pausados ni si vosotras habéis escrito hace menos de 10 min.' + (g.por ? ' <span class="gris">· encendido por ' + esc(g.por) + (cuando ? ', ' + esc(cuando) : '') + '</span>' : '') : '<b>Noa para todos: apagado.</b> <span class="gris">Noa solo propone respuestas (y responde sola con quien la activéis una a una).</span>') + '</span>' +
          '<span style="display:flex;gap:6px;flex-wrap:wrap">' + (sinCurso().length ? '<button class="btn btn-mini" type="button" data-cc-detectar>🎯 Detectar el curso de ' + sinCurso().length + (sinCurso().length === 1 ? ' persona' : ' personas') + '</button>' : '') +
          '<button class="btn btn-mini' + (g.on ? '' : ' btn-primario') + '" type="button" data-cc-noagen="' + (g.on ? '0' : '1') + '">' + (g.on ? 'Apagar' : '🤖 Encender Noa para todos') + '</button></span></div>';
      },
      filtroOpp: {
        pasa: function (c) { return !filtroCurso || normCurso(c.prod) === filtroCurso; },
        html: function () {
          const vistos = {};
          (QV.estado && QV.estado.contactos || []).forEach(function (c) { if (c.prod && c.prod !== 'Curso sin indicar') vistos[normCurso(c.prod)] = c.prod; });
          const ks = Object.keys(vistos).sort();
          return '<label class="gris" style="display:inline-flex;align-items:center;gap:6px;font-size:13px;margin-left:6px">Curso <select data-cc-fcurso style="height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;max-width:240px"><option value="">Todos los cursos</option>' +
            ks.map(function (k) { return '<option value="' + esc(k) + '"' + (k === filtroCurso ? ' selected' : '') + '>' + esc(vistos[k]) + '</option>'; }).join('') + '</select></label>';
        }
      },
      fichaTitulo: 'Todo lo que sabemos de esta persona',
      // Fico (11-dic): cuántas peticiones entran por cada canal, para ver si la web funciona
      resumenExtra: function (E) {
        const cs = (E.contactos || []).filter(function (c) { return !(c.s && c.s.prueba); });
        const canal = function (c) { const o = String(c.origen || '').replace(/^🎓 Antiguo alumno · ?/, ''); return o || 'Sin dato'; };
        const ahoraMs = Date.now(), MES = 30 * 86400000;
        const grupos = {}, grupos30 = {};
        cs.forEach(function (c) {
          const k = canal(c); grupos[k] = (grupos[k] || 0) + 1;
          const alta = c._ficha && c._ficha.alta;
          if (alta && ahoraMs - alta < MES) grupos30[k] = (grupos30[k] || 0) + 1;
        });
        const orden = ['💬 WhatsApp', '🌐 Formulario web', '🛒 Compra en la web', '📞 Teléfono', '🏢 Empresa', '📣 Redes sociales', 'Sin dato'];
        const total30 = Object.keys(grupos30).reduce(function (a, k) { return a + grupos30[k]; }, 0) || 0;
        const max = Math.max.apply(null, orden.map(function (k) { return grupos30[k] || 0; }).concat([1]));
        const filas = orden.filter(function (k) { return grupos[k] || k === '🌐 Formulario web' || k === '🛒 Compra en la web' || k === '📞 Teléfono'; }).map(function (k) {
          const n = grupos30[k] || 0;
          return '<div style="display:grid;grid-template-columns:170px 1fr 90px;align-items:center;gap:12px;padding:6px 0;border-bottom:1px dashed var(--borde)">' +
            '<span style="font-size:13.5px">' + esc(k) + '</span><span style="height:12px;background:var(--fondo,#eef1f5);border-radius:99px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(n / max * 100) + '%;background:#1b5a8f;border-radius:99px"></i></span>' +
            '<b style="text-align:right;font-size:14px">' + n + ' <span class="gris" style="font-weight:500;font-size:12px">' + (total30 ? Math.round(n / total30 * 100) : 0) + '%</span></b></div>';
        }).join('');
        const alumnos = cs.filter(function (c) { return /Antiguo alumno/.test(c.origen || ''); }).length;
        return '<div class="tarjeta" style="margin-top:14px"><h3>Peticiones por canal <span class="sub">Últimos 30 días · ' + total30 + ' peticiones</span></h3><div style="margin-top:8px">' + filas + '</div>' +
          '<p class="gris" style="font-size:12px;margin-top:8px">' + (alumnos ? alumnos + ' son antiguos alumnos. ' : 'Los antiguos alumnos se reconocerán al cruzar con vuestra base de alumnos. ') + 'Las llamadas aparecerán aquí cuando se registren como alta por teléfono.</p></div>';
      },
      fichaHtml: function (c) {
        const fi = c._ficha || { campos: {}, etiquetas: [] }, f = fi.campos || {};
        const fecha = function (t) { return t ? new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
        const filas = [
          ['Curso', f.curso], ['Familia de cursos', f.curso_familia], ['Situación', f.situacion], ['Convocatoria', f.convocatoria],
          ['Certificado caduca', f.certificado_caduca ? fecha(Date.parse(f.certificado_caduca)) || f.certificado_caduca : ''],
          ['Estado del título', f.estado_titulo], ['Importe', f.importe ? f.importe + ' €' : ''], ['Pagado', f.importe_pagado ? f.importe_pagado + ' €' : ''],
          ['Cómo llegó', c.origen || f.origen], ['Etapa', fi.etapa], ['Alta en el CRM', fecha(fi.alta)], ['Último cambio de etapa', fecha(fi.cambio)],
          ['Noa', c.agente === 'pausado' ? 'Pausada (la lleváis vosotras)' : c.agente === 'excluido' ? 'Excluido siempre' : c.agente === 'auto' ? 'Responde sola' : 'Propone respuestas (fase 1)']
        ];
        const tags = (fi.etiquetas || []).filter(function (t) { return !/^prueba$/i.test(t); });
        return '<div class="form-real tarjeta"><div style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px">' +
          filas.map(function (x) { return '<span class="gris">' + esc(x[0]) + '</span><b style="font-weight:600">' + (x[1] ? esc(x[1]) : '<span class="gris" style="font-weight:400">—</span>') + '</b>'; }).join('') + '</div>' +
          (tags.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' + tags.map(function (t) { return '<span class="pill" style="background:var(--fondo,#eef1f5)">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          '<p class="gris" style="font-size:11.5px;margin-top:10px">El teléfono y el email no se muestran aquí: los tenéis en el WhatsApp del centro.</p></div>';
      },
      responderHtml: function (c) {
        if (!c.ghl) return '';
        return interruptorNoa(c) + cajaRespuesta(c);
      },
      // Reunión 18-dic: conversación tipo WhatsApp: escribir arriba; etapa, propietario, curso y Noa, plegados
      accionesConv: function (c) {
        if (!c.ghl) return '';
        const g = d.noaGeneral && d.noaGeneral.on, ag = c.agente || 'activo';
        const noa = ag === 'excluido' ? 'Noa nunca le escribe' : ag === 'pausado' ? 'Noa pausada' : ag === 'auto' || g ? '🤖 Noa responde sola' : 'Noa solo propone';
        const cfg2 = QV.estado.cfg;
        return cajaRespuesta(c) +
          '<details class="cc-mas"' + (masAbierto ? ' open' : '') + '><summary>Más opciones <span class="gris">· ' + esc(c.etapaId || 'sin etapa') + ' · ' + esc(c.propietarioTxt || 'sin asignar') + ' · ' + esc(noa) + '</span></summary>' +
          '<div style="padding-top:6px">' + (cfg2.selectorEtapa ? cfg2.selectorEtapa(c) : '') + interruptorNoa(c) + '</div></details>';
      },
      // Lista de conversaciones: solo cómo llegó (icono), el curso y de quién es
      convPills: function (c) {
        const ico2 = String(c.origen || '').match(/^\S+/);
        const curso = c.prod && c.prod !== 'Curso sin indicar' ? c.prod : '';
        return (ico2 ? '<span title="' + esc(c.origen) + '">' + esc(ico2[0]) + '</span>' : '') +
          (curso ? '<span class="pill t-gris">' + esc(curso.length > 34 ? curso.slice(0, 32) + '…' : curso) + '</span>' : '') +
          (c.propietarioTxt ? '<span class="pill" style="background:#f3eefc;color:#5b3a99">👤 ' + esc(c.propietarioTxt.split(' ')[0]) + '</span>' : '');
      },
      moverEtapa: moverEtapa,
      selectorEtapa: function (c) {
        if (!c.etapaId) return '';
        const cur = (c._ficha && c._ficha.campos && c._ficha.campos.curso) || '';
        const lista = cursosLista.slice(); if (cur && lista.indexOf(cur) < 0) lista.unshift(cur);
        const selCurso = c.ghl ? '<label class="gris" style="display:flex;align-items:center;gap:8px;font-size:13px;padding:2px 0 6px">Curso de interés' +
          '<select data-cc-curso="' + esc(c.id) + '" style="flex:1;min-width:0;height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;color:var(--tinta);background:var(--superficie)">' +
          '<option value="">Sin indicar</option>' + lista.map(function (n) { return '<option' + (n === cur ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' : '';
        return '<label class="gris" style="display:flex;align-items:center;gap:8px;font-size:13px;padding:6px 0">Etapa en el CRM' +
          '<select data-cc-etapa="' + esc(c.id) + '" style="flex:1;min-width:0;height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;color:var(--tinta);background:var(--superficie)">' +
          (d.etapas || []).map(function (n) { return '<option' + (n === c.etapaId ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' +
          (sesion.usuarios.length ? '<label class="gris" style="display:flex;align-items:center;gap:8px;font-size:13px;padding:2px 0 6px">Propietario' +
          '<select data-cc-prop="' + esc(c.id) + '" style="flex:1;min-width:0;height:32px;border:1px solid var(--borde);border-radius:8px;padding:0 8px;font:inherit;color:var(--tinta);background:var(--superficie)">' +
          '<option value="">Sin asignar</option>' + sesion.usuarios.map(function (u) { return '<option value="' + esc(u.id) + '"' + (u.id === c.propietario ? ' selected' : '') + '>' + esc(u.nombre) + (sesion.usuario && u.id === sesion.usuario.id ? ' (yo)' : '') + '</option>'; }).join('') + '</select>' +
          (sesion.usuario && c.propietario !== sesion.usuario.id ? '<button class="btn btn-mini" type="button" data-cc-mio="' + esc(c.id) + '">Para mí</button>' : '') + '</label>' : '') + selCurso;
      },
      mesDatos: { respuestaAntes: 0, respuestaAhora: 0, agendadas: contactos.filter(function (c) { return c.etapa >= 4; }).length },
      t: Object.assign({}, base.t, { comercial: 'admisiones', Comercial: 'Admisiones' }),
      veredictoAnuncio: function () { return { id: 'organico', txt: 'Sin inversión', tono: 't-gris', por: 'Sin cuenta de anuncios conectada: aquí solo cuentan las peticiones reales de esta fuente.' }; },
      notaAnuncios: function () { return ['Aún sin datos suficientes: la nota de fuentes aparecerá cuando haya peticiones reales de varias fuentes.']; },
      kpiCustom: function (m, cfg, Mo, est) {
        const cs = (est && est.contactos) || [];
        // Tiempo de respuesta real: mediana entre el primer mensaje entrante y la primera respuesta
        const tiempos = cs.map(function (c) {
          const e = c.conv.filter(function (x) { return x.de === 'c'; })[0];
          const r = e && c.conv.filter(function (x) { return x.de !== 'c' && x.t >= e.t; })[0];
          return r ? (r.t - e.t) / 60000 : null;
        }).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; });
        const med = tiempos.length ? tiempos[Math.floor(tiempos.length / 2)] : null;
        return {
          respuesta: { l: 'Tiempo de respuesta', v: med == null ? '—' : med < 1 ? 'menos de 1 min' : med < 90 ? Math.round(med) + ' min' : Math.round(med / 60) + ' h', em: med == null ? 'Aún sin datos: aparecerá con las primeras conversaciones' : 'mediana de ' + tiempos.length + (tiempos.length === 1 ? ' conversación' : ' conversaciones') },
          fuera: { l: 'Sin primera respuesta', v: Mo.num(cs.filter(function (c) { return !c.fin && c.etapa <= 1 && !c.conv.some(function (x) { return x.de !== 'c'; }); }).length), em: 'peticiones nuevas aún sin contestar', clase: 'mal' },
          listaEspera: { l: 'En lista de espera', v: Mo.num(cs.filter(function (c) { return c.s.espera && !c.fin; }).length), em: 'se avisan primero al abrir convocatoria' },
          plazas: { l: 'Plazas reservadas', v: Mo.num(cs.filter(function (c) { return c.etapa === 4 && !c.fin; }).length), em: 'pendientes de matrícula y pago' },
          caducan: { l: 'Renovaciones a 5 años próximas', v: Mo.num(cs.filter(function (c) { return c.etapa === 6 || (c.f && c.f.caduca); }).length), em: 'según la fecha de caducidad del CRM', clase: 'bien' },
          ingresos: { l: 'Facturación del mes', v: '—', em: 'Aún sin datos: aparecerá al conectar la facturación' }
        };
      }
    });
  }
  // Mover un trato de etapa: se pinta al momento y se guarda en GHL; si falla, vuelve a su sitio
  let moviendo = false;
  function moverEtapa(id, etapa) {
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !etapa || c.etapaId === etapa || moviendo) return;
    const antes = { etapaId: c.etapaId, etapaTxt: c.etapaTxt };
    c.etapaId = etapa; c.etapaTxt = etapa;
    moviendo = true;
    QV.pintarTodo();
    fetch(API + '?accion=mover', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, etapa: etapa }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function () { moviendo = false; QV.aviso('Movido a «' + etapa + '»', 'check'); return cargar(true, true); })
      .catch(function (err) {
        moviendo = false;
        c.etapaId = antes.etapaId; c.etapaTxt = antes.etapaTxt;
        QV.pintarTodo();
        QV.aviso('No se ha podido mover: ' + err.message, 'alerta');
      });
  }
  // ---- Conversación: interruptor de Noa con una persona y caja para responder ----
  let masAbierto = false;
  document.addEventListener('toggle', function (e) { if (e.target && e.target.classList && e.target.classList.contains('cc-mas')) masAbierto = e.target.open; }, true);
  function interruptorNoa(c) {
        const ag = c.agente || 'activo';
        const btn = function (txt, attr, prim) { return '<button class="btn btn-mini' + (prim ? ' btn-primario' : '') + '" type="button" ' + attr + '>' + txt + '</button>'; };
        const est = {
          auto: ['🤖 <b>Noa responde sola</b> a esta persona · contesta a cada mensaje en unos minutos', '#e9f8f0', btn('Desactivar', 'data-cc-noa="' + esc(c.id) + '" data-auto="0"')],
          activo: ['<b>Noa:</b> solo propone respuestas (fase 1) · no escribe sola', '#eef5fc', btn('🤖 Activar: que responda sola', 'data-cc-noa="' + esc(c.id) + '" data-auto="1"', true) + btn('Pausar', 'data-cc-agente="' + esc(c.id) + '" data-activo="0"')],
          pausado: ['<b>Noa:</b> pausada con esta persona · la lleváis vosotras', 'var(--fondo,#f4f5f7)', btn('Reactivar', 'data-cc-agente="' + esc(c.id) + '" data-activo="1"') + btn('🤖 Que responda sola', 'data-cc-noa="' + esc(c.id) + '" data-auto="1"', true)],
          excluido: ['<b>Noa:</b> nunca escribe a este número (excluido)', 'var(--fondo,#f4f5f7)', '']
        }[ag];
        const interruptor = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px;padding:8px 10px;border:1px solid var(--borde);border-radius:10px;background:' + est[1] + '">' +
          '<span style="font-size:13px">' + est[0] + '</span><span style="display:flex;gap:6px">' + est[2] + '</span></div>';
        return interruptor;
  }
  function cajaRespuesta(c) {
        return '<div class="responder" style="margin-top:8px"><textarea data-cc-texto="' + esc(c.id) + '" rows="3" maxlength="1500" placeholder="' + (/^sin nombre/i.test(c.n) ? 'Escribe tu respuesta…' : 'Escribe a ' + esc(c.n.split(' ')[0]) + '…') + '" style="width:100%;border:1px solid var(--borde);border-radius:10px;padding:10px;font:inherit;resize:vertical"></textarea>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;flex-wrap:wrap"><span class="gris" style="font-size:12px">Noa propone, vosotras revisáis y enviáis. Sale por el WhatsApp del centro.</span>' +
          '<span style="display:flex;gap:6px"><button class="btn btn-mini" type="button" data-cc-sugerir="' + esc(c.id) + '">' + QV.ico('rayo') + 'Sugerir respuesta</button><button class="btn btn-mini btn-primario" type="button" data-cc-enviar="' + esc(c.id) + '">' + QV.ico('whatsapp') + 'Enviar por WhatsApp</button></span></div></div>';

  }
  // ---- Contactos (reunión 18-dic): todos, con teléfono y email; buscar, filtrar y exportar ----
  const ct = { lista: null, cargando: false, error: '', q: '', etapa: '', curso: '', prop: '', solo: '' };
  function cargarContactos() {
    if (ct.cargando) return; ct.cargando = true; ct.error = '';
    fetch(API + '?accion=contactos', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function (x) { ct.lista = x.contactos || []; ct.cargando = false; if (QV.estado.vista === 'contactos') QV.pintarVista(); })
      .catch(function (e) { ct.cargando = false; ct.error = e.message; if (QV.estado.vista === 'contactos') QV.pintarVista(); });
  }
  const normC = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  const nombreDe = function (c) { return c.apodo || c.nombre || 'Sin nombre'; };
  function pasaContacto(c) {
    if (ct.etapa && (c.etapa || 'Sin trato') !== ct.etapa) return false;
    if (ct.curso && (c.curso || 'Sin curso') !== ct.curso) return false;
    if (ct.prop && (c.propietario || 'nadie') !== ct.prop) return false;
    if (ct.solo === 'tel' && !c.telefono) return false;
    if (ct.solo === 'email' && !c.email) return false;
    if (ct.solo === 'sinnombre' && (c.apodo || c.nombre)) return false;
    return true;
  }
  function filaBusca(c) { return normC([nombreDe(c), c.nombre, c.telefono, String(c.telefono).replace(/\D/g, ''), c.email, c.curso, c.etapa, c.certificado, (c.etiquetas || []).join(' ')].join(' ')); }
  function vistaContactos() {
    if (!ct.lista && !ct.cargando && !ct.error) cargarContactos();
    const cab = QV.cabecera('Contactos', '¿Con quién hemos hablado?', 'Todas las personas de vuestro CRM, con su teléfono y su email. Buscad por nombre, teléfono, curso o cualquier palabra, filtrad y descargad la lista. Es la base para cruzar con Ágora.');
    if (ct.error) return cab + '<div class="tarjeta"><p>No se han podido leer los contactos: ' + esc(ct.error) + '</p><button class="btn" type="button" data-ct-recargar>Reintentar</button></div>';
    if (!ct.lista) return cab + '<div class="tarjeta"><p class="gris">Leyendo vuestros contactos…</p></div>';
    const L = ct.lista;
    const uniq = function (f) { const o = {}; L.forEach(function (c) { const v = f(c); o[v] = (o[v] || 0) + 1; }); return Object.keys(o).sort().map(function (k) { return [k, o[k]]; }); };
    const sel = function (k, vacio, ops, fmt) { return '<select data-ct-f="' + k + '" class="ct-sel"><option value="">' + vacio + '</option>' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (ct[k] === o[0] ? ' selected' : '') + '>' + esc(fmt ? fmt(o[0]) : o[0]) + ' (' + o[1] + ')</option>'; }).join('') + '</select>'; };
    const vis = L.filter(pasaContacto).sort(function (a, b) { return (b.actividad || b.alta || 0) - (a.actividad || a.alta || 0); });
    const fecha = function (t) { return t ? new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' }) : ''; };
    const filas = vis.map(function (c) {
      const tel = c.telefono, wa = String(tel).replace(/\D/g, '');
      return '<tr data-ct-busca="' + esc(filaBusca(c)) + '"' + (c.trato ? ' class="clic" data-abrir="' + esc(c.trato) + '"' : '') + '>' +
        '<td><b>' + esc(nombreDe(c)) + '</b>' + (c.apodo && c.nombre && c.apodo !== c.nombre ? '<div class="gris" style="font-size:12px">' + esc(c.nombre) + '</div>' : '') + '</td>' +
        '<td style="white-space:nowrap">' + (tel ? '<a href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener" data-ct-no>' + esc(tel) + '</a>' : '<span class="gris">—</span>') + '</td>' +
        '<td>' + (c.email ? '<a href="mailto:' + esc(c.email) + '" data-ct-no>' + esc(c.email) + '</a>' : '<span class="gris">—</span>') + '</td>' +
        '<td>' + (c.curso ? esc(c.curso) : '<span class="gris">—</span>') + '</td>' +
        '<td>' + (c.etapa ? esc(c.etapa) : '<span class="gris">Sin trato</span>') + '</td>' +
        '<td>' + esc(nombreUsuario(c.propietario) || '') + '</td>' +
        '<td style="white-space:nowrap">' + esc(fecha(c.alta)) + '</td></tr>';
    }).join('');
    return cab +
      '<div class="ct-barra"><input type="search" id="ct-busca" data-ct-busca-in placeholder="Buscar nombre, teléfono, email, curso…" value="' + esc(ct.q) + '" autocomplete="off">' +
        sel('etapa', 'Todas las etapas', uniq(function (c) { return c.etapa || 'Sin trato'; })) +
        sel('curso', 'Todos los cursos', uniq(function (c) { return c.curso || 'Sin curso'; })) +
        (sesion.usuarios.length ? sel('prop', 'Cualquier propietario', uniq(function (c) { return c.propietario || 'nadie'; }), function (v) { return v === 'nadie' ? 'Sin asignar' : nombreUsuario(v) || 'Otro'; }) : '') +
        '<select data-ct-f="solo" class="ct-sel"><option value="">Todos</option><option value="tel"' + (ct.solo === 'tel' ? ' selected' : '') + '>Con teléfono</option><option value="email"' + (ct.solo === 'email' ? ' selected' : '') + '>Con email</option><option value="sinnombre"' + (ct.solo === 'sinnombre' ? ' selected' : '') + '>Sin nombre</option></select>' +
        '<button class="btn btn-mini" type="button" data-ct-csv>Descargar (CSV)</button><button class="btn btn-mini" type="button" data-ct-recargar>Actualizar</button></div>' +
      '<p class="gris" style="font-size:12.5px;margin:6px 0 10px"><b data-ct-n>' + vis.length + '</b> de ' + L.length + ' contactos · ' + L.filter(function (c) { return c.telefono; }).length + ' con teléfono · ' + L.filter(function (c) { return c.email; }).length + ' con email. Pulsa en una persona con trato para abrir su ficha.</p>' +
      '<div class="tabla-caja"><table class="tabla ct-tabla"><thead><tr><th>Nombre</th><th>Teléfono</th><th>Email</th><th>Curso</th><th>Etapa</th><th>Propietario</th><th>Alta</th></tr></thead><tbody>' + filas + '</tbody></table>' + (vis.length ? '' : '<p class="vacio">Nadie con estos filtros.</p>') + '</div>';
  }
  function aplicarBuscaContactos() {
    const q = normC(ct.q).trim(); let n = 0;
    document.querySelectorAll('[data-ct-busca]').forEach(function (tr) { const ok = !q || tr.getAttribute('data-ct-busca').indexOf(q) >= 0; tr.hidden = !ok; if (ok) n++; });
    const el = document.querySelector('[data-ct-n]'); if (el) el.textContent = n;
  }
  QV.VISTA_FN.contactos = function () { const h = vistaContactos(); setTimeout(aplicarBuscaContactos, 0); return h; };
  document.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('[data-ct-busca-in]')) { ct.q = e.target.value; aplicarBuscaContactos(); } });
  document.addEventListener('change', function (e) { const f = e.target.closest && e.target.closest('[data-ct-f]'); if (f) { ct[f.getAttribute('data-ct-f')] = f.value; QV.pintarVista(); } });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-ct-no]')) { e.stopPropagation(); return; }
    if (e.target.closest && e.target.closest('[data-ct-recargar]')) { ct.lista = null; ct.error = ''; cargarContactos(); QV.pintarVista(); return; }
    if (!(e.target.closest && e.target.closest('[data-ct-csv]')) || !ct.lista) return;
    const q = normC(ct.q).trim();
    const vis = ct.lista.filter(pasaContacto).filter(function (c) { return !q || filaBusca(c).indexOf(q) >= 0; });
    const col = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const csv = '\ufeff' + ['Nombre;Nombre en el CRM;Teléfono;Email;Curso;Etapa;Propietario;Certificado;Caduca;Alta']
      .concat(vis.map(function (c) { return [nombreDe(c), c.nombre, c.telefono, c.email, c.curso, c.etapa, nombreUsuario(c.propietario), c.certificado, c.caduca, c.alta ? new Date(c.alta).toLocaleDateString('es-ES') : ''].map(col).join(';'); })).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'contactos-cancomar.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    QV.aviso(vis.length + ' contactos descargados', 'check');
  }, true);

  // ---- Reunión 18-dic ----
  let filtroConv = 'todos', detectando = false;
  // Sin responder: lo último que hay es suyo (no de CANCOMAR)
  const sinResponder = function (c) { const u = c.conv && c.conv[c.conv.length - 1]; return !!(u && u.de === 'c'); };
  const sinCurso = function () { return ((QV.estado && QV.estado.contactos) || []).filter(function (c) { return c.ghl && c.conv && c.conv.some(function (m) { return m.de === 'c'; }) && !(c._ficha && c._ficha.campos && c._ficha.campos.curso); }); };
  document.addEventListener('click', function (e) {
    const f = e.target.closest && e.target.closest('[data-cc-cfil]');
    if (f) { filtroConv = f.getAttribute('data-cc-cfil'); QV.pintarVista && QV.pintarVista(); return; }
    const b = e.target.closest && e.target.closest('[data-cc-detectar]');
    if (!b || detectando) return;
    const lista = sinCurso();
    if (!lista.length) return;
    if (!window.confirm('Noa va a leer las conversaciones de ' + lista.length + ' personas sin curso y les pondrá el curso que les interesa (solo si está claro). No se envía nada a nadie.\n\n¿Empezar?')) return;
    detectando = true;
    let hechos = 0, puestos = 0;
    const lotes = []; for (let i = 0; i < lista.length; i += 6) lotes.push(lista.slice(i, i + 6));
    const sig = function () {
      const lote = lotes.shift();
      if (!lote) { detectando = false; QV.aviso('Listo: curso puesto a ' + puestos + ' de ' + hechos + ' personas. El resto no habla de ningún curso concreto.', 'check'); cargar(true, true); return; }
      b.textContent = 'Leyendo conversaciones… ' + hechos + '/' + lista.length;
      postar('detectar-cursos', { contactos: lote.map(function (c) { return c.ghl; }) }).then(function (x) {
        (x.resultados || []).forEach(function (r) {
          hechos++;
          if (!r.curso) return;
          puestos++;
          const c = lote.filter(function (k) { return k.ghl === r.contacto; })[0];
          if (c) { if (c._ficha && c._ficha.campos) c._ficha.campos.curso = r.curso; c.prod = r.curso; }
        });
        sig();
      }).catch(function (err) { detectando = false; QV.aviso('Se ha parado: ' + err.message + '. Puedes volver a pulsar para seguir.', 'alerta'); QV.pintarVista && QV.pintarVista(); });
    };
    sig();
  });
  let filtroCurso = '', cursosLista = [];
  const normCurso = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };
  function leerCursos() {
    if (cursosLista.length) return;
    fetch(API + '?accion=convocatorias', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (x) { if (x && x.cursos) { cursosLista = x.cursos.map(function (k) { return k.curso; }).filter(Boolean); if (QV.estado && QV.estado.vista === 'conversaciones') QV.pintarVista(); } }).catch(function () {});
  }
  function postar(accion, cuerpo) {
    return fetch(API + '?accion=' + accion, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); });
  }
  // Nombre con el que lo reconocéis (como en el WhatsApp del centro): «Juan posible MP»
  function renombrar(id) {
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !c.ghl) return;
    const v = window.prompt('¿Cómo queréis ver a esta persona en el panel?\n(por ejemplo, el nombre que tenéis en el WhatsApp: «Juan posible MP»). Déjalo vacío para volver al nombre original.', c.n);
    if (v == null) return;
    postar('apodo', { contacto: c.ghl, apodo: v.trim() }).then(function (x) {
      QV.aviso(x.apodo ? 'Ahora se llama «' + x.apodo + '» en el panel' : 'Vuelve a su nombre original', 'check');
      cargar(true, true);
    }).catch(function (err) { QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta'); });
  }
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-noagen]');
    if (!b) return;
    const on = b.getAttribute('data-cc-noagen') === '1';
    if (on && !window.confirm('Noa responderá SOLA, por el WhatsApp del centro, a todas las personas que escriban a partir de ahora (menos a las pausadas o excluidas, y no si alguna de vosotras ha escrito hace menos de 10 minutos).\n\nPodéis apagarlo cuando queráis con este mismo botón. ¿Encender?')) return;
    b.disabled = true; b.textContent = on ? 'Encendiendo…' : 'Apagando…';
    postar('noa-general', { on: on }).then(function (x) {
      if (datos) datos.noaGeneral = x;
      QV.aviso(on ? 'Noa responde sola a todos a partir de ahora' : 'Noa ya no responde sola a todos', 'check');
      cargar(true, true);
    }).catch(function (err) { b.disabled = false; QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta'); });
  });
  document.addEventListener('change', function (e) {
    const f = e.target.closest && e.target.closest('[data-cc-fcurso]');
    if (f) { filtroCurso = f.value; QV.pintarVista && QV.pintarVista(); return; }
    const s2 = e.target.closest && e.target.closest('[data-cc-curso]');
    if (!s2) return;
    const c = QV.contacto ? QV.contacto(s2.getAttribute('data-cc-curso')) : null;
    if (!c || !c.ghl) return;
    postar('ficha', { contacto: c.ghl, cambios: { curso: s2.value } }).then(function () {
      if (c._ficha && c._ficha.campos) c._ficha.campos.curso = s2.value;
      c.prod = s2.value || 'Curso sin indicar';
      QV.aviso(s2.value ? 'Curso de ' + c.n.split(' ')[0] + ': ' + s2.value : 'Curso quitado', 'check');
    }).catch(function (err) { QV.aviso('No se ha guardado: ' + err.message, 'alerta'); });
  });

  // Noa responde sola con una persona (etiqueta noa-auto): al activarla, contesta ya si hay algo pendiente
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-noa]');
    if (!b) return;
    const c = QV.contacto ? QV.contacto(b.getAttribute('data-cc-noa')) : null;
    if (!c || !c.ghl) return;
    const auto = b.getAttribute('data-auto') === '1';
    if (auto && !window.confirm('Noa responderá sola a ' + c.n + ' por el WhatsApp del centro: ahora, si tiene algo pendiente, y a cada mensaje que escriba.\n\n¿Activar?')) return;
    b.disabled = true; b.textContent = auto ? 'Noa está leyendo la conversación…' : 'Desactivando…';
    fetch(API + '?accion=noa', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contacto: c.ghl, auto: auto }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function (x) {
        c.agente = auto ? (x.derivada ? 'pausado' : 'auto') : 'activo';
        QV.pintarVista && QV.pintarVista();
        const n = c.n.split(' ')[0];
        if (!auto) QV.aviso('Noa ya no responde sola a ' + n, 'check');
        else if (x.respondida) QV.aviso('Noa ha respondido a ' + n + (x.etapa ? ' y la ha movido a «' + x.etapa + '»' : '') + (x.derivada ? '. La ha pasado al equipo.' : '. Seguirá respondiendo.'), 'check');
        else QV.aviso('Noa activada con ' + n + '. ' + (x.por === 'lo último ya es nuestro' ? 'No hay nada pendiente: responderá cuando escriba.' : 'Responderá cuando escriba.'), 'check');
        setTimeout(function () { cargar(true, true); }, 2500);
      })
      .catch(function (err) { QV.pintarVista && QV.pintarVista(); QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta'); });
  });

  // Pausar o activar el asistente con una persona (etiqueta atencion-humana en GHL)
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-agente]');
    if (!b) return;
    const c = QV.contacto ? QV.contacto(b.getAttribute('data-cc-agente')) : null;
    if (!c || !c.ghl) return;
    const activo = b.getAttribute('data-activo') === '1';
    b.disabled = true; b.textContent = activo ? 'Activando…' : 'Pausando…';
    fetch(API + '?accion=agente', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contacto: c.ghl, activo: activo }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function () { c.agente = activo ? 'activo' : 'pausado'; QV.pintarVista && QV.pintarVista(); QV.aviso(activo ? 'Noa reactivada con ' + c.n.split(' ')[0] : 'Noa pausada con ' + c.n.split(' ')[0] + ': no recibirá nada automático', 'check'); })
      .catch(function (err) { b.disabled = false; b.textContent = activo ? 'Reactivar' : 'Pausar con esta persona'; QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta'); });
  });

  // Noa sugiere una respuesta (fase 1): rellena el cuadro, no envía nada
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-sugerir]');
    if (!b) return;
    const id = b.getAttribute('data-cc-sugerir');
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || !c.ghl) return;
    const html = b.innerHTML; b.disabled = true; b.textContent = 'Noa está escribiendo…';
    fetch(API + '?accion=sugerir', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contacto: c.ghl, etapa: c.etapaId || '' }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function (x) {
        b.disabled = false; b.innerHTML = html;
        const ta = document.querySelector('[data-cc-texto="' + id + '"]');
        if (ta) { ta.value = x.texto; ta.focus(); ta.style.height = Math.min(320, ta.scrollHeight + 4) + 'px'; }
        const caja = ta && ta.parentNode;
        const vieja = caja && caja.querySelector('.cc-propuesta'); if (vieja) vieja.remove();
        if (caja && x.etapa && x.etapa !== c.etapaId) {
          const d = document.createElement('div');
          d.className = 'cc-propuesta';
          d.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:space-between;margin-top:8px;padding:8px 10px;border-radius:10px;background:#eef5fc;border:1px solid #c9dcf0;font-size:13px';
          d.innerHTML = '<span>✨ <b>Noa propone moverla a «' + esc(x.etapa) + '»</b>' + (x.motivo ? '<br><span class="gris">' + esc(x.motivo) + '</span>' : '') + '</span>' +
            '<button class="btn btn-mini btn-primario" type="button" data-cc-aplicar="' + esc(id) + '" data-etapa="' + esc(x.etapa) + '">Aplicar</button>';
          caja.insertBefore(d, ta.nextSibling);
        }
        QV.aviso('Respuesta sugerida por Noa: revísala y edítala antes de enviar.', 'info');
      })
      .catch(function (err) { b.disabled = false; b.innerHTML = html; QV.aviso(err.message, 'alerta'); });
  });

  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-aplicar]');
    if (!b) return;
    moverEtapa(b.getAttribute('data-cc-aplicar'), b.getAttribute('data-etapa'));
  });

  // Responder por WhatsApp desde el panel: siempre con confirmación
  let enviando = false;
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-enviar]');
    if (!b || enviando) return;
    const id = b.getAttribute('data-cc-enviar');
    const c = QV.contacto ? QV.contacto(id) : null;
    const ta = document.querySelector('[data-cc-texto="' + id + '"]');
    const texto = ta ? ta.value.trim() : '';
    if (!c || !c.ghl) return;
    if (!texto) { QV.aviso('Escribe el mensaje antes de enviarlo.', 'alerta'); return; }
    if (!window.confirm('Se enviará a ' + c.n + ' por el WhatsApp del centro:\n\n«' + texto + '»\n\n¿Enviar?')) return;
    enviando = true; b.disabled = true; b.textContent = 'Enviando…';
    fetch(API + '?accion=enviar', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contacto: c.ghl, texto: texto }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function () {
        enviando = false;
        if (ta) ta.value = '';
        b.disabled = false; b.textContent = 'Enviar por WhatsApp';
        QV.aviso('Enviado a ' + c.n.split(' ')[0] + '. Aparecerá en la conversación en unos segundos.', 'check');
        setTimeout(function () { cargar(true, true); }, 3000);
      })
      .catch(function (err) { enviando = false; b.disabled = false; b.textContent = 'Enviar por WhatsApp'; QV.aviso('No se ha enviado: ' + err.message, 'alerta'); });
  });
  function cambiarPropietario(id, usuario) {
    const c = QV.contacto ? QV.contacto(id) : null;
    if (!c || c.propietario === usuario) return;
    const antes = [c.propietario, c.propietarioTxt];
    c.propietario = usuario; c.propietarioTxt = usuario ? nombreUsuario(usuario) : '';
    QV.pintarVista && QV.pintarVista();
    fetch(API + '?accion=propietario', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, usuario: usuario }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (x) { if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; }); })
      .then(function () { QV.aviso(usuario ? c.n.split(' ')[0] + ' ahora es de ' + c.propietarioTxt : c.n.split(' ')[0] + ' queda sin asignar', 'check'); cargar(true, true); })
      .catch(function (err) { c.propietario = antes[0]; c.propietarioTxt = antes[1]; QV.pintarVista && QV.pintarVista(); QV.aviso('No se ha podido cambiar: ' + err.message, 'alerta'); });
  }
  document.addEventListener('change', function (e) {
    const sp = e.target.closest && e.target.closest('[data-cc-prop]');
    if (sp) { cambiarPropietario(sp.getAttribute('data-cc-prop'), sp.value); return; }
    const sf = e.target.closest && e.target.closest('[data-cc-filtro]');
    if (sf) { filtroProp = sf.value; try { localStorage.setItem('qi_cc_filtro', filtroProp); } catch (er) { /* nada */ } if (datos) montar(datos, true); return; }
  });
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cc-mio]');
    if (b && sesion.usuario) cambiarPropietario(b.getAttribute('data-cc-mio'), sesion.usuario.id);
    const u = e.target.closest && e.target.closest('[data-cc-usuarios]');
    if (u) mostrarUsuarios();
  });
  function mostrarUsuarios() {
    fetch(API + '?accion=destinatarios-claves', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        const ds = (x.destinatarios || []);
        const lista = ds.map(function (d) { const u = sesion.usuarios.filter(function (y) { return y.id === d.id; })[0]; return '· ' + d.nombre + ' (' + (d.email || 'sin email') + ')' + (u && u.clave ? ': ' + u.clave : ''); }).join('\n');
        if (!window.confirm('Contraseñas personales del panel:\n\n' + lista + '\n\n¿Enviar ahora a cada una SU contraseña por email, en un correo aparte para cada persona?')) return;
        QV.aviso('Enviando los correos…', 'info');
        return fetch(API + '?accion=enviar-claves', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' })
          .then(function (r) { return r.json().then(function (y) { if (!r.ok) throw new Error(y.error || ('Error ' + r.status)); return y; }); })
          .then(function (y) {
            const ok = y.resultado.filter(function (z) { return z.ok; }).map(function (z) { return z.nombre; });
            const mal = y.resultado.filter(function (z) { return !z.ok; }).map(function (z) { return z.nombre; });
            QV.aviso('Enviado a: ' + (ok.join(', ') || 'nadie') + (mal.length ? '. No ha salido a: ' + mal.join(', ') : ''), mal.length ? 'alerta' : 'check');
          });
      })
      .catch(function (err) { QV.aviso('No se han podido enviar: ' + err.message, 'alerta'); });
  }
  document.addEventListener('change', function (e) {
    const s = e.target.closest && e.target.closest('[data-cc-etapa]');
    if (s) moverEtapa(s.getAttribute('data-cc-etapa'), s.value);
  });

  function montar(d, silencioso) {
    datos = d;
    leerCursos();
    QV.montajeCancomar = QV.montajeCancomar || {}; QV.montajeCancomar.datos = d;
    const cfg = construir(d);
    window.QV_SECTORES.cancomarReal = cfg;
    const acc = $('#acceso'); if (acc) acc.hidden = true;
    const est = QV.estado || {};
    const vista = silencioso && est.vista ? est.vista : 'montaje';
    const sel = silencioso ? est.convSel : null;
    return QV.iniciar({ sector: 'cancomarReal', empresa: 'CANCOMAR', objetivo: 'seguimiento', vista: vista }).then(function () {
      // Quién envió cada saliente (asistente, workflow o persona), para la ficha y Conversaciones
      const porId = {}; cfg.contactos.forEach(function (c) { porId[c.id] = c; });
      QV.estado.contactos.forEach(function (c) {
        const o = porId[c.id]; if (!o) return;
        c.conv.forEach(function (m, i) { if (o._quien[i]) m.quien = o._quien[i]; if (o._archivos && o._archivos[i]) m.archivos = o._archivos[i]; });
      });
      if (sel) QV.estado.convSel = sel;
      QV.pintarVista && QV.pintarVista();
      if (!silencioso && !d.contactos.length) QV.aviso('Aún no hay peticiones. En cuanto alguien escriba al WhatsApp del centro, aparecerá aquí.', 'info');
      if (!silencioso && d.avisoConversaciones) QV.aviso(d.avisoConversaciones, 'alerta');
      if (!reloj) reloj = setInterval(function () { if (!document.hidden && !$('#app').hidden) cargar(false, true); }, 60000);
    });
  }
  function pintarBarra() {
    const chip = $('#chipSector'); if (chip && datos) chip.textContent = 'CANCOMAR · ' + (sesion.usuario ? sesion.usuario.nombre : sesion.admin ? 'administración' : 'datos reales') + ' · ' + M.hora(datos.generado);
    const opts = [['todos', 'Todos los leads']].concat(sesion.usuario ? [['mios', 'Los míos']] : []).concat([['sin', 'Sin asignar']]).concat(sesion.usuarios.filter(function (u) { return !sesion.usuario || u.id !== sesion.usuario.id; }).map(function (u) { return ['u:' + u.id, 'De ' + u.nombre]; }));
    const filtro = sesion.usuarios.length ? '<select data-cc-filtro class="btn" style="padding:0 10px">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === filtroProp ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' : '';
    const b = $('#demoBotones'); if (b) b.innerHTML = filtro + (sesion.admin ? '<button class="btn" type="button" data-cc-usuarios>Usuarios</button>' : '') + '<button class="btn" type="button" data-cc="actualizar">Actualizar</button><button class="btn" type="button" data-cc="salir">Salir</button>';
    const sel = $('#selSector'); if (sel) sel.innerHTML = '<option value="cancomarReal" selected>CANCOMAR · datos reales</option>';
  }
  document.addEventListener('click', function (e) {
    const s = e.target.closest && e.target.closest('[data-cc]');
    if (!s) return;
    if (s.getAttribute('data-cc') === 'actualizar') { s.disabled = true; s.textContent = 'Actualizando…'; cargar(true, true); return; }
    fetch(API + '?accion=salir', { method: 'POST', credentials: 'same-origin' }).finally(function () { datos = null; pantallaClave('Has salido.'); });
  });
  QV.cuentas = QV.cuentas || {};
  QV.cuentas.cancomar = { arrancar: function () { cargar(false); }, recargar: function () { cargar(true, true); }, pintarBarra: pintarBarra, moverEtapa: moverEtapa };
})();
