/* CANCOMAR · vista «Lo montado» (solo en la cuenta privada ?cuenta=cancomar).
 * Enseña en una pantalla todo lo que está montado: entradas conectadas, el embudo con los números
 * reales de hoy, los mensajes de WhatsApp con sus textos (los de su documento), las automatizaciones,
 * las fases de Noa, el calendario y lo que falta.
 * Los números salen del tablero real (QV.montajeCancomar.datos, lo rellena real-cancomar.js).
 * Los mensajes llevan datos de EJEMPLO (no hay ni un dato real de alumnos en este archivo). */
(function () {
  'use strict';
  const QV = window.QV;
  const esc = function (s) { return QV.esc(s); };
  const ico = QV.ico;

  // Datos de ejemplo para rellenar las variables de los textos
  const EJ = {
    first_name: 'Laura', curso: 'Formación Básica en Seguridad Marítima', convocatoria: 'del 12 al 16 de enero',
    conv_horario: 'de 8:00 a 15:00', conv_lugar: 'Avilés', conv_precio: '200 €', conv_duracion: '5 días',
    certificado: 'Formación Básica en Seguridad Marítima', certificado_caduca: '15 de mayo de 2027',
    pendiente_matricula: 'enviarnos la foto del DNI y el justificante de pago'
  };
  function rellenar(t) {
    return esc(t).replace(/\{\{contact\.([a-z_]+)\}\}/g, function (m, k) { return '<b class="mj-var">' + esc(EJ[k] || k) + '</b>'; }).replace(/\n/g, '<br>');
  }

  // Los 7 supuestos de su documento, con sus textos (v2)
  const MENSAJES = [
    { t: 'Primer contacto', quien: 'W1 · Entrada', burbujas: [
      ['c', 'Hola, buenas. Quería información sobre los cursos.'],
      ['a', '¡Hola, {{contact.first_name}}! Soy Noa, la asistente virtual de CANCOMAR. Muchas gracias por contactar con nosotros. Cuéntame, ¿en qué podemos ayudarte? ¿Estás interesado en alguna formación en concreto o necesitas que te asesoremos?', 'En horario · lo propone Noa y lo envía el equipo'],
      ['n', 'Fuera de horario'],
      ['a', '¡Hola, {{contact.first_name}}! Muchas gracias por contactar con CANCOMAR. Soy Noa, la asistente virtual del centro. Aunque en estos momentos nuestro equipo de Formación no está disponible, puedo ayudarte con información sobre nuestros cursos y próximas convocatorias. Cuéntame, ¿qué necesitas?', 'Fuera de horario']
    ] },
    { t: 'Información del curso', quien: 'W2 · W8 · ficha de convocatoria', burbujas: [
      ['c', 'Necesito hacer la Formación Básica.'],
      ['a', '¡Perfecto, {{contact.first_name}}! Te paso la información de nuestra próxima convocatoria: {{contact.curso}}\nFechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}\nDuración: {{contact.conv_duracion}} | Lugar: {{contact.conv_lugar}}\nPrecio: {{contact.conv_precio}}\n¿Te encajan estas fechas? Si estás interesado, te explico cómo formalizar tu matrícula.', 'Si hay convocatoria abierta'],
      ['n', 'Si aún no hay fecha'],
      ['a', 'Actualmente estamos organizando las próximas convocatorias de {{contact.curso}}, aunque todavía no tenemos una fecha confirmada. Si te parece, podemos registrar tu interés y avisarte en cuanto tengamos nueva fecha. ¿Tienes alguna preferencia de fechas que debamos tener en cuenta?', 'Pasa a «Futura convocatoria»']
    ] },
    { t: 'No contesta', quien: 'W3 · Seguimientos (3 como máximo)', burbujas: [
      ['n', '1.er recordatorio'],
      ['a', '¡Hola, {{contact.first_name}}! ¿Has podido revisar la información que te enviamos sobre {{contact.curso}}? Si tienes alguna duda sobre la formación, las fechas o el proceso de matrícula, estaremos encantados de ayudarte.'],
      ['n', '2.º recordatorio · por la mañana'],
      ['a', 'Buenos días, {{contact.first_name}}. Nos gustaría saber si sigues interesado en realizar la formación de {{contact.curso}} o si necesitas que valoremos otras opciones que se adapten mejor a tu disponibilidad.'],
      ['n', 'Último'],
      ['a', 'Hola, {{contact.first_name}}. Dejamos por el momento pendiente tu consulta sobre {{contact.curso}}. Si más adelante decides realizar esta formación o necesitas asesoramiento sobre otras certificaciones marítimas, estaremos encantados de ayudarte. ¡Gracias por contar con CANCOMAR!', 'Pasa a «Pendiente de respuesta»']
    ] },
    { t: 'Nueva convocatoria', quien: 'W4 · Apertura de convocatoria', burbujas: [
      ['n', 'A la lista de espera, por tandas y por la mañana'],
      ['a', '¡Buenos días, {{contact.first_name}}! Hace un tiempo contactaste con nosotros porque estabas interesado en realizar la formación de {{contact.curso}}. ¡Ya tenemos nueva convocatoria!\nFechas: {{contact.convocatoria}} | Horario: {{contact.conv_horario}}\nLugar: {{contact.conv_lugar}} | Precio: {{contact.conv_precio}}\n¿Te encajan estas fechas? Si sigues interesado, podemos ayudarte a gestionar tu matrícula.'],
      ['c', '¡Sí! Me apunto.']
    ] },
    { t: 'Quiere hablar con una persona', quien: 'W5 · Derivación · W9 · Noa se calla', burbujas: [
      ['c', '¿Puedo hablar con alguien del centro?'],
      ['a', '¡Por supuesto, {{contact.first_name}}! Traslado tu consulta a nuestro equipo de Formación para que puedan atenderte personalmente y asesorarte con más detalle. Se pondrán en contacto contigo lo antes posible dentro de nuestro horario de atención.'],
      ['n', 'El equipo recibe un aviso con el nombre, el curso y el resumen. Noa deja de escribir hasta que se le devuelva la conversación.']
    ] },
    { t: 'Reserva y matrícula', quien: 'W6 · Solicitud, reserva y matrícula', burbujas: [
      ['a', '¡Estupendo, {{contact.first_name}}! Hemos registrado tu interés en matricularte en la próxima convocatoria de {{contact.curso}}, {{contact.convocatoria}}. Te facilitaremos los pasos necesarios para formalizar tu matrícula y la documentación que debes aportar. ¡Muchas gracias por elegir CANCOMAR!', 'Solicitud de matrícula'],
      ['a', '¡Perfecto, {{contact.first_name}}! Te confirmamos que tienes una plaza reservada en la próxima convocatoria de {{contact.curso}}. Para formalizar definitivamente tu matrícula, queda pendiente {{contact.pendiente_matricula}}. Si necesitas ayuda durante el proceso, estamos a tu disposición.', 'Plaza reservada'],
      ['a', '¡Bienvenido/a a CANCOMAR, {{contact.first_name}}! Te confirmamos que tu matrícula está formalizada.\nFormación: {{contact.curso}} | Fechas: {{contact.convocatoria}}\nLugar de impartición: {{contact.conv_lugar}}\nUnos días antes del inicio del curso nos pondremos en contacto de nuevo contigo para darte toda la información detallada. ¡Gracias por confiar en CANCOMAR!', 'Matrícula confirmada · + PDF del curso']
    ] },
    { t: 'Su certificado caduca', quien: 'W7 · Caducidad a 5, 3 y 1 mes', burbujas: [
      ['n', '5 meses antes'],
      ['a', '¡Hola, {{contact.first_name}}! ¿Qué tal? Desde CANCOMAR queremos ayudarte a mantener al día tus certificaciones profesionales. Según los datos que tenemos registrados, tu certificado de {{contact.certificado}} caduca el {{contact.certificado_caduca}}. ¿Quieres que te facilitemos información sobre nuestras próximas convocatorias para que puedas planificar su renovación con tiempo?'],
      ['n', '3 meses antes'],
      ['a', 'Hola, {{contact.first_name}}. Nos ponemos de nuevo en contacto contigo porque se aproxima la fecha de caducidad de tu certificado de {{contact.certificado}}. Si todavía no lo has renovado, podemos ayudarte a organizar la formación necesaria según tu disponibilidad.'],
      ['n', '1 mes antes · por la mañana'],
      ['a', 'Buenos días, {{contact.first_name}}. Te recordamos que, según nuestros registros, tu certificado de {{contact.certificado}} tiene fecha de caducidad el {{contact.certificado_caduca}}. Si todavía tienes pendiente su renovación, ponte en contacto con nosotros y valoraremos las opciones disponibles.']
    ] }
  ];

  const AUTOS = [
    ['W0', 'Cada WhatsApp nuevo, a su ficha', 'Quien escribe por primera vez entra en «Nuevo contacto» con su ficha.'],
    ['W1', 'Entrada', 'Bienvenida de Noa, con su versión fuera de horario.'],
    ['W2', 'Futura convocatoria', 'Si aún no hay fecha, queda en lista de espera de su curso.'],
    ['W3', 'Seguimientos', 'Si no contesta: 3 recordatorios como máximo, siempre en horario.'],
    ['W4', 'Nueva convocatoria', 'Aviso a la lista de espera por tandas, para cuidar el número.'],
    ['W5', 'Pasar al equipo', 'Aviso a Formación con nombre, curso y resumen.'],
    ['W6', 'Reserva y matrícula', 'Solicitud, plaza reservada y matrícula confirmada, con tareas para el equipo.'],
    ['W7', 'Caducidad del certificado', 'Avisos a 5, 3 y 1 mes de la caducidad, con autorización.'],
    ['W8', 'Ficha de convocatoria', 'Fechas, horario, lugar, precio y plazas de cada convocatoria.'],
    ['W9', 'Atención humana', 'Cuando escribís vosotras, Noa se calla hasta que se lo devolváis.'],
    ['W10', 'Cierre y baja', 'No interesado, cerrado o «no me escribáis más»: deja de recibir avisos.'],
    ['Web', 'Formularios y tienda', 'Cada formulario y cada pedido de cancomar.es entra solo en el CRM.']
  ];

  // Grupo visual de cada etapa del embudo (por nombre)
  function grupo(n) {
    n = String(n || '').toLowerCase();
    if (/no interesado|cerrado/.test(n)) return 'fin';
    if (/futura|pendiente de respuesta/.test(n)) return 'pausa';
    if (/confirmada/.test(n)) return 'ok';
    if (/matr[ií]cula|plaza/.test(n)) return 'mat';
    return 'ent';
  }

  let sel = 0;

  function vista() {
    const d = (QV.montajeCancomar && QV.montajeCancomar.datos) || { contactos: [], etapas: [] };
    const reales = (d.contactos || []).filter(function (c) { return !c.prueba; });
    const conWa = d.totalConversaciones || reales.filter(function (c) { return (c.mensajes || []).some(function (m) { return m.dir !== 'sistema'; }); }).length;
    const etapas = d.etapas || [];
    const porEtapa = etapas.map(function (n) { return { n: n, k: reales.filter(function (c) { return c.etapaNombre === n; }).length }; });
    const maxE = Math.max.apply(null, porEtapa.map(function (e) { return e.k; }).concat([1]));
    const m = MENSAJES[sel];

    const kpi = function (v, l, s) { return '<div class="mj-kpi"><b>' + v + '</b><span>' + l + '</span>' + (s ? '<em>' + s + '</em>' : '') + '</div>'; };
    const ok = '<span class="mj-ok">' + ico('check') + ' Conectado</span>';

    return '<style>' + CSS + '</style><div class="mj">' +
      '<div class="mj-hero">' +
        '<p class="mj-eyebrow">CANCOMAR × Qualivo · ' + new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p>' +
        '<h1>Vuestro sistema comercial, ya montado</h1>' +
        '<p class="mj-sub">Todo lo que entra por WhatsApp y por la web queda en un solo sitio, con su ficha y su etapa. Los mensajes ya llevan vuestros textos. Y nadie recibe nada automático hasta que lo aprobéis.</p>' +
        '<div class="mj-kpis">' +
          kpi(reales.length, 'personas en el CRM', 'en directo') +
          kpi(conWa, 'conversaciones guardadas', 'WhatsApp y web') +
          kpi(etapas.length || 11, 'etapas, las vuestras', '') +
          kpi(12, 'automatizaciones montadas', 'en pruebas') +
          kpi(0, 'mensajes automáticos a alumnos', 'hasta que lo aprobéis') +
        '</div>' +
      '</div>' +

      '<h2 class="mj-h2">1 · Cómo entra cada persona</h2>' +
      '<div class="mj-flujo">' +
        '<div class="mj-col">' +
          '<div class="mj-ent">' + ico('whatsapp') + '<div><b>WhatsApp del centro</b><span>684 658 681 · seguís contestando desde el móvil</span></div>' + ok + '</div>' +
          '<div class="mj-ent">' + ico('formulario') + '<div><b>Formularios de la web</b><span>cancomar.es · el email os sigue llegando igual</span></div>' + ok + '</div>' +
          '<div class="mj-ent">' + ico('euro') + '<div><b>Pedidos de la tienda</b><span>cada compra crea o actualiza su ficha</span></div>' + ok + '</div>' +
          '<div class="mj-ent">' + ico('web') + '<div><b>Botón de WhatsApp de la web</b><span>ahora lleva al número del centro</span></div>' + ok + '</div>' +
        '</div>' +
        '<div class="mj-flecha">' + ico('flecha') + '</div>' +
        '<div class="mj-col mj-centro"><div class="mj-crm">' + ico('persona') + '<b>Una ficha por persona</b><span>curso, origen, etapa, convocatoria, caducidad del certificado y toda la conversación</span></div></div>' +
        '<div class="mj-flecha">' + ico('flecha') + '</div>' +
        '<div class="mj-col">' +
          '<div class="mj-sal"><b>' + ico('chat') + ' Noa propone</b><span>la respuesta con vuestros textos y vuestra base de conocimiento</span></div>' +
          '<div class="mj-sal"><b>' + ico('persona') + ' Vosotras enviáis</b><span>revisáis y enviáis desde el móvil o el CRM</span></div>' +
          '<div class="mj-sal"><b>' + ico('resumen') + ' Este panel</b><span>quién ha escrito y en qué etapa está; aquí movéis cada ficha de etapa</span></div>' +
        '</div>' +
      '</div>' +

      '<h2 class="mj-h2">2 · Vuestro embudo, hoy <small>datos reales en directo</small></h2>' +
      '<div class="mj-embudo">' + porEtapa.map(function (e) {
        return '<div class="mj-et g-' + grupo(e.n) + '"><span class="mj-et-n">' + esc(e.n) + '</span><span class="mj-barra"><i style="width:' + Math.max(e.k ? 4 : 0, Math.round(e.k / maxE * 100)) + '%"></i></span><b>' + e.k + '</b></div>';
      }).join('') + '</div>' +
      '<p class="mj-nota">Las etapas son las de vuestro documento. Los colores: '+['#1b5a8f entrada','#3c8dd6 matrícula','#1f9d6b confirmada','#e0a23b en pausa','#a7b0bb cerrado'].map(function(x){const i=x.indexOf(' ');return '<span class="mj-dot" style="background:'+x.slice(0,i)+'"></span> '+x.slice(i+1);}).join(' · ')+'.</p>' +

      '<h2 class="mj-h2">3 · Los mensajes, con vuestros textos <small>ejemplo con datos ficticios</small></h2>' +
      '<div class="mj-msgs">' +
        '<div class="mj-tabs">' + MENSAJES.map(function (x, i) {
          return '<button type="button" data-mj="' + i + '" class="mj-tab"' + (i === sel ? ' aria-pressed="true"' : '') + '><span>' + (i + 1) + '</span>' + esc(x.t) + '</button>';
        }).join('') + '</div>' +
        '<div class="mj-movil"><div class="mj-movil-top">' + ico('whatsapp') + '<div><b>CANCOMAR</b><span>' + esc(m.quien) + '</span></div></div><div class="mj-chat">' +
          m.burbujas.map(function (b) {
            if (b[0] === 'n') return '<p class="mj-sep">' + esc(b[1]) + '</p>';
            return '<div class="mj-b mj-b-' + b[0] + '">' + rellenar(b[1]) + (b[2] ? '<small>' + esc(b[2]) + '</small>' : '') + '</div>';
          }).join('') +
        '</div></div>' +
      '</div>' +

      '<h2 class="mj-h2">4 · Las automatizaciones <small>montadas y en pruebas con un número interno</small></h2>' +
      '<div class="mj-autos">' + AUTOS.map(function (a) {
        return '<div class="mj-auto"><span class="mj-w">' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b><p>' + esc(a[2]) + '</p></div>';
      }).join('') + '</div>' +

      '<h2 class="mj-h2">5 · Noa, por fases</h2>' +
      '<div class="mj-fases">' +
        '<div class="mj-fase mj-fase-on"><span class="mj-pill">Del 14 al 18 de diciembre</span><b>Fase 1 · Noa propone, vosotras enviáis</b><p>Cada respuesta llega preparada con vuestros textos. La revisáis, la cambiáis si queréis y la enviáis.</p></div>' +
        '<div class="mj-fase"><span class="mj-pill">Cuando estéis contentas</span><b>Fase 2 · Noa responde sola lo sencillo</b><p>Fechas, precios, requisitos y horarios. Lo difícil, y quien pida una persona, os llega a vosotras.</p></div>' +
      '</div>' +

      '<div class="mj-dos">' +
        '<div><h2 class="mj-h2">6 · Gestión de alumnos <small>nuevo · pestaña «Alumnos»</small></h2><ol class="mj-lista">' +
          '<li><b>Convocatorias activas</b> con sus alumnos, sus fechas y lo cobrado.</li>' +
          '<li><b>Pagos:</b> matrícula y resto de cada alumno, con «Registrar pago» y la lista de pendientes.</li>' +
          '<li><b>Ficha del alumno firmada en la tablet</b>, con vuestro formato y vuestro texto de protección de datos (y la declaración de natación en Formación Básica).</li>' +
          '<li><b>Grupo:</b> vuestros 45 profesores y 7 aulas, código de grupo, sesiones, pasar lista, calendario para Google y <b>hojas de control de asistencia</b> con vuestro formato.</li>' +
          '<li><b>Renovaciones:</b> los 6 títulos, 5 años desde la última formación, avisos a 6, 3 y 1 mes, caducados e historial de cada alumno.</li>' +
        '</ol></div>' +
        '<div><h2 class="mj-h2">7 · Lo que nos falta de vosotras</h2><ul class="mj-check">' +
          '<li class="hecho">Tarifas, requisitos y convocatorias 2027 (ya en Noa y en la web)</li>' +
          '<li>Contrato firmado</li>' +
          '<li class="hecho">Profesores, aulas, texto de protección de datos, alojamientos y criterios de renovaciones</li>' +
          '<li class="hecho">Primeras plantillas (ficha del alumno y control de asistencia ya en el panel)</li>' +
          '<li>Resto de plantillas de Ágora (listados, aptos, solicitudes, representación)</li>' +
          '<li>Acceso a la carpeta de fichas en Drive (Fico)</li>' +
          '<li>Exportación de Ágora para la prueba</li>' +
        '</ul></div>' +
      '</div>' +

      '<h2 class="mj-h2">8 · Calendario</h2>' +
      '<div class="mj-tl">' +
        tl('mj-hecho', '27 nov', 'Arranque y decisiones') +
        tl('mj-hecho', '30 nov – 10 dic', 'WhatsApp, CRM, web y vuestros textos') +
        tl('mj-hecho', '11 dic', 'Panel, usuarios y propietarios') +
        tl('mj-hecho', '15 – 16 dic', 'Tarifas y convocatorias 2027 en Noa y en la web') +
        tl('mj-hoy', 'Hoy, 18 dic', 'Gestión de alumnos') +
        tl('', 'Enero', 'Primeras convocatorias en el sistema') +
        tl('', 'Marzo', 'Prueba real junto a Ágora') +
      '</div>' +
      '<p class="mj-nota" style="margin-top:18px">Reunión de seguimiento todos los viernes a las 11:00.</p>' +
    '</div>';
  }
  function tl(est, f, t) { return '<div class="mj-tl-i ' + est + '"><i></i><b>' + esc(f) + '</b><span>' + esc(t) + '</span></div>'; }

  const CSS = [
    '.mj{max-width:1180px;margin:0 auto;padding:4px 2px 60px}',
    '.mj-hero{background:linear-gradient(135deg,#0b2a4a 0%,#123e6b 60%,#1b5a8f 100%);color:#fff;border-radius:18px;padding:30px 30px 24px;position:relative;overflow:hidden}',
    '.mj-hero:after{content:"";position:absolute;right:-60px;bottom:-80px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.12),transparent 70%)}',
    '.mj-eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin:0 0 6px}',
    '.mj-hero h1{font-size:30px;line-height:1.15;margin:0 0 10px;color:#fff}',
    '.mj-sub{max-width:720px;opacity:.9;margin:0 0 20px;font-size:15px}',
    '.mj-kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;position:relative;z-index:1}',
    '.mj-kpi{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px 14px}',
    '.mj-kpi b{display:block;font-size:28px;line-height:1.1}',
    '.mj-kpi span{display:block;font-size:12.5px;opacity:.9}',
    '.mj-kpi em{display:block;font-style:normal;font-size:11px;opacity:.65;margin-top:2px}',
    '.mj-h2{font-size:18px;margin:34px 0 12px;color:var(--tinta)}',
    '.mj-h2 small{font-size:12px;font-weight:500;color:var(--gris);margin-left:8px}',
    '.mj-flujo{display:grid;grid-template-columns:1.5fr 28px 1fr 28px 1fr;align-items:center;gap:8px}',
    '.mj-col{display:flex;flex-direction:column;gap:8px}',
    '.mj-ent,.mj-sal{background:var(--superficie);border:1px solid var(--borde);border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px}',
    '.mj-ent svg,.mj-crm svg{width:22px;height:22px;flex:none;color:#1b5a8f}',
    '.mj-ent div{flex:1;min-width:0}',
    '.mj-ent b,.mj-sal b{display:block;font-size:13.5px}',
    '.mj-ent span,.mj-sal span{display:block;font-size:12px;color:var(--gris)}',
    '.mj-sal{flex-direction:column;align-items:flex-start;gap:2px}',
    '.mj-sal b{display:flex;align-items:center;gap:6px}.mj-sal b svg{width:16px;height:16px;color:#1b5a8f}',
    '.mj-ok{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--verde-txt);background:var(--verde-bg);border-radius:999px;padding:3px 8px;white-space:nowrap}',
    '.mj-ok svg{width:12px;height:12px}',
    '.mj-flecha{display:flex;justify-content:center;color:var(--gris-2)}.mj-flecha svg{width:24px;height:24px}',
    '.mj-crm{background:linear-gradient(180deg,#eef5fc,#fff);border:2px solid #1b5a8f;border-radius:16px;padding:22px 18px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}',
    '.mj-crm svg{width:34px;height:34px}.mj-crm b{font-size:16px}.mj-crm span{font-size:12.5px;color:var(--gris)}',
    '.mj-embudo{background:var(--superficie);border:1px solid var(--borde);border-radius:14px;padding:12px 16px}',
    '.mj-et{display:grid;grid-template-columns:200px 1fr 40px;align-items:center;gap:12px;padding:6px 0;border-bottom:1px dashed var(--borde)}',
    '.mj-et:last-child{border-bottom:0}',
    '.mj-et-n{font-size:13.5px}.mj-et b{text-align:right;font-size:15px}',
    '.mj-barra{height:14px;background:var(--fondo,#f2f4f7);border-radius:999px;overflow:hidden}',
    '.mj-barra i{display:block;height:100%;border-radius:999px;background:#1b5a8f}',
    '.mj-et.g-mat .mj-barra i{background:#3c8dd6}',
    '.mj-et.g-ok .mj-barra i{background:#1f9d6b}',
    '.mj-et.g-pausa .mj-barra i{background:#e0a23b}',
    '.mj-et.g-fin .mj-barra i{background:#a7b0bb}',
    '.mj-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#1b5a8f;vertical-align:middle}',
    '.mj-nota{font-size:12.5px;color:var(--gris);margin:8px 2px 0}',
    '.mj-msgs{display:grid;grid-template-columns:260px 1fr;gap:18px;align-items:start}',
    '.mj-tabs{display:flex;flex-direction:column;gap:6px}',
    '.mj-tab{display:flex;align-items:center;gap:10px;text-align:left;background:var(--superficie);border:1px solid var(--borde);border-radius:10px;padding:10px 12px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--tinta)}',
    '.mj-tab span{width:22px;height:22px;border-radius:50%;background:var(--fondo,#eef1f5);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none}',
    '.mj-tab[aria-pressed="true"]{border-color:#1b5a8f;background:#eef5fc;font-weight:600}',
    '.mj-tab[aria-pressed="true"] span{background:#1b5a8f;color:#fff}',
    '.mj-movil{max-width:440px;border-radius:26px;border:8px solid #1d2733;background:#e9e1d6;overflow:hidden;box-shadow:0 14px 40px rgba(16,24,40,.18)}',
    '.mj-movil-top{display:flex;align-items:center;gap:10px;background:#075e54;color:#fff;padding:10px 14px}',
    '.mj-movil-top svg{width:26px;height:26px}.mj-movil-top b{display:block;font-size:14px}.mj-movil-top span{display:block;font-size:11.5px;opacity:.85}',
    '.mj-chat{padding:14px 12px 18px;display:flex;flex-direction:column;gap:8px;min-height:380px}',
    '.mj-b{max-width:86%;padding:8px 10px 6px;border-radius:10px;font-size:13.5px;line-height:1.4;color:#111;box-shadow:0 1px 1px rgba(0,0,0,.08)}',
    '.mj-b-c{background:#fff;align-self:flex-start;border-top-left-radius:2px}',
    '.mj-b-a{background:#d9fdd3;align-self:flex-end;border-top-right-radius:2px}',
    '.mj-b small{display:block;font-size:10.5px;color:#557;margin-top:4px;text-align:right}',
    '.mj-var{background:rgba(27,90,143,.12);border-radius:4px;padding:0 3px;font-weight:600}',
    '.mj-sep{align-self:center;background:#fff8d6;color:#6b5a14;font-size:11.5px;border-radius:8px;padding:4px 10px;margin:4px 0;text-align:center;max-width:90%}',
    '.mj-autos{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}',
    '.mj-auto{background:var(--superficie);border:1px solid var(--borde);border-radius:12px;padding:12px 14px;position:relative}',
    '.mj-auto b{display:block;font-size:14px;margin:6px 0 4px}.mj-auto p{font-size:12.5px;color:var(--gris);margin:0}',
    '.mj-w{display:inline-block;font-size:11px;font-weight:800;color:#1b5a8f;background:#eef5fc;border-radius:6px;padding:2px 7px}',
    '.mj-auto:after{content:"en pruebas";position:absolute;top:12px;right:12px;font-size:10.5px;font-weight:700;color:#8a5a00;background:#fff1d6;border-radius:999px;padding:2px 7px}',
    '.mj-fases{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.mj-fase{background:var(--superficie);border:1px solid var(--borde);border-radius:14px;padding:16px 18px}',
    '.mj-fase-on{border:2px solid #1f9d6b;background:linear-gradient(180deg,#effaf5,#fff)}',
    '.mj-fase b{display:block;font-size:16px;margin:8px 0 4px}.mj-fase p{margin:0;font-size:13.5px;color:var(--gris)}',
    '.mj-pill{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 9px;background:#eef1f5;color:var(--tinta)}',
    '.mj-fase-on .mj-pill{background:#1f9d6b;color:#fff}',
    '.mj-dos{display:grid;grid-template-columns:1fr 1fr;gap:20px}',
    '.mj-lista{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:14px}',
    '.mj-check{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:14px}',
    '.mj-check li{padding-left:28px;position:relative}',
    '.mj-check li:before{content:"";position:absolute;left:0;top:1px;width:18px;height:18px;border-radius:5px;border:2px solid #c3cad3}',
    '.mj-check li.hecho{color:var(--gris)}.mj-check li.hecho:before{background:#1f9d6b;border-color:#1f9d6b}',
    '.mj-check li.hecho:after{content:"";position:absolute;left:6px;top:4px;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}',
    '.mj-tl{display:grid;grid-template-columns:repeat(7,1fr);position:relative}',
    '.mj-tl:before{content:"";position:absolute;left:0;right:0;top:9px;height:3px;background:#dde3ea}',
    '.mj-tl-i{position:relative;padding:0 6px}',
    '.mj-tl-i i{display:block;width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid #c3cad3;position:relative;z-index:1}',
    '.mj-tl-i.mj-hecho i{background:#1f9d6b;border-color:#1f9d6b}',
    '.mj-tl-i.mj-hoy i{background:#e8613f;border-color:#e8613f;box-shadow:0 0 0 5px rgba(232,97,63,.2)}',
    '.mj-tl-i b{display:block;font-size:13px;margin-top:8px}.mj-tl-i span{display:block;font-size:12px;color:var(--gris)}',
    '.mj-tl-i.mj-hoy b{color:#e8613f}',
    '@media (max-width:900px){.mj-kpis{grid-template-columns:repeat(2,1fr)}.mj-flujo{grid-template-columns:1fr}.mj-flecha{transform:rotate(90deg)}.mj-msgs,.mj-fases,.mj-dos{grid-template-columns:1fr}.mj-autos{grid-template-columns:1fr 1fr}.mj-tl{grid-template-columns:1fr;gap:12px}.mj-tl:before{display:none}.mj-et{grid-template-columns:130px 1fr 30px}.mj-hero h1{font-size:24px}}'
  ].join('');

  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-mj]');
    if (!b) return;
    sel = Number(b.getAttribute('data-mj')) || 0;
    QV.pintarVista && QV.pintarVista();
  });

  QV.montajeCancomar = QV.montajeCancomar || { datos: null };
  QV.VISTA_FN.montaje = vista;
})();
