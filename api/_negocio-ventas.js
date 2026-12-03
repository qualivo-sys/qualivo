// Panel de negocio · Ventas (sección 8 del plan de producto, 3-dic): el embudo comercial por
// cohortes del mes de entrada del lead, con los mismos pasos que el embudo real de Growth (2-dic):
//   entró → primer WhatsApp → contestó (mensaje humano del lead, sin respuestas automáticas) →
//   reservó reunión → celebrada (con «no vino» aparte) → propuesta enviada → ganado / perdido
// Cada paso lleva su fecha cuando GHL la da. Lo que sale del estado del trato (GHL no guarda el
// historial de etapas) va marcado como aproximado. SOLO LECTURA. Sin datos en el código.

const C = require('./_negocio-comun.js');
const G = require('./_negocio-ghl.js');

const AUTO = /respuesta autom|auto-?reply|automatic reply|fuera de (la )?oficina|out of office|gracias por (contactar|tu mensaje|escribir)|te responderemos|en breve te|horario de atenci/i;

function fecha(x) { const t = x ? Date.parse(x) : NaN; return isNaN(t) ? null : t; }

// Mensajes de un contacto → primer saliente por WhatsApp y primera respuesta humana del lead
async function conversacion(contacto) {
  const cs = await G.leer('/conversations/search?locationId=' + encodeURIComponent(process.env.GHL_LOCATION_ID || '') + '&contactId=' + encodeURIComponent(contacto));
  let primerWa = null, respuesta = null, nuestraHumana = null;
  for (const cv of (cs.conversations || []).slice(0, 3)) {
    const d = await G.leer('/conversations/' + encodeURIComponent(cv.id) + '/messages?limit=100');
    const lista = (d.messages && d.messages.messages) || d.messages || [];
    (Array.isArray(lista) ? lista : []).forEach(function (m) {
      const tipo = String(m.messageType || ''), t = fecha(m.dateAdded);
      if (!t || /ACTIVITY/i.test(tipo)) return;
      if (m.direction === 'outbound') {
        if (/WHATSAPP|CUSTOM_SMS/i.test(tipo) && (!primerWa || t < primerWa)) primerWa = t;
        // Saliente escrito a mano en la app (no por workflow ni API)
        if (m.source === 'app' && (!nuestraHumana || t < nuestraHumana)) nuestraHumana = t;
      } else if (m.direction === 'inbound' && !AUTO.test(String(m.body || ''))) {
        if (!respuesta || t < respuesta) respuesta = t;
      }
    });
  }
  return { primerWa: primerWa, respuesta: respuesta, humana: nuestraHumana };
}

async function ventas(fresco) {
  return C.cacheado('ventas', 15 * 60000, fresco, async function () {
    const ahora = Date.now();
    const hoy = C.diaMadrid(ahora);
    const desde = C.inicioMes(C.mesAnterior(C.mesAnterior(C.mesAnterior(hoy)))); // 4 meses de cohortes
    const [b, l, ev] = await Promise.all([
      G.base(fresco), G.leads({ desde: desde }, fresco),
      G.citas(Date.parse(desde + 'T00:00:00Z') - 86400000, ahora + 60 * 86400000, fresco).catch(function () { return []; })
    ]);
    const etapa = {};
    b.embudos.forEach(function (e) { e.etapas.forEach(function (s) { etapa[s.id] = { nombre: s.nombre, embudo: e.nombre }; }); });
    const cPorId = {};
    b.contactos.forEach(function (c) { cPorId[c.id] = c; });
    // Oportunidades por contacto (todas, para no perder la ganada si hay otra abierta)
    const opsDe = {};
    b.oportunidades.forEach(function (o) { const cid = o.contactId || (o.contact && o.contact.id); if (cid) (opsDe[cid] = opsDe[cid] || []).push(o); });
    const citasDe = {};
    ev.forEach(function (e) { if (e.contacto) (citasDe[e.contacto] = citasDe[e.contacto] || []).push(e); });

    const conv = await C.enParalelo(l.filas, 6, function (f) { return conversacion(f.id); });
    const avisos = [];
    if (conv.some(function (x) { return x && x._error; })) avisos.push('Algunas conversaciones no se han podido leer: esos leads cuentan como «sin dato» en WhatsApp y respuesta.');

    const filas = l.filas.map(function (f, i) {
      const c = cPorId[f.id] || {};
      const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase(); });
      const tiene = function (t) { return tags.indexOf(t) >= 0; };
      const ops = opsDe[f.id] || [];
      const nombres = ops.map(function (o) { return String((etapa[o.pipelineStageId] || {}).nombre || '').toLowerCase(); });
      const ganada = ops.filter(function (o) { return o.status === 'won'; })[0];
      const perdida = !ganada && ops.length && ops.every(function (o) { return o.status === 'lost' || o.status === 'abandoned'; });
      const cs = citasDe[f.id] || [];
      const cv = conv[i] && !conv[i]._error ? conv[i] : null;
      const etapaEn = function (re) { return nombres.some(function (n) { return re.test(n); }); };
      const propuesta = etapaEn(/oferta|propuesta|segunda|negociaci|piloto|^cliente/) || !!ganada || tiene('propuesta-enviada');
      const showed = cs.filter(function (e) { return /showed/.test(e.estado); })[0];
      const celebrada = !!showed || tiene('reunion-celebrada') || propuesta;
      const noVino = !celebrada && (cs.some(function (e) { return /noshow|no_show/.test(e.estado); }) || etapaEn(/no presentad/));
      const reserva = celebrada || noVino || cs.length > 0 || tiene('act-agendado') || tiene('reunion-agendada') || etapaEn(/reuni|confirmad|call agendada/);
      const primeraCita = cs.length ? Math.min.apply(null, cs.map(function (e) { return e.inicio; })) : null;
      return {
        cohorte: f.fecha.slice(0, 7), nivel: f.nivel, canal: f.canal,
        entro: f.alta,
        wa: cv ? cv.primerWa : undefined,
        contesto: cv ? cv.respuesta : undefined,
        reserva: reserva ? (primeraCita || true) : null,
        celebrada: celebrada ? (showed ? showed.inicio : true) : null,
        noVino: noVino,
        encaje: tiene('reunion-encaja') || tiene('rc'),
        propuesta: propuesta ? true : null,
        ganada: ganada ? (fecha(ganada.lastStatusChangeAt) || true) : null,
        perdida: !!perdida
      };
    });

    const PASOS = [
      { k: 'entro', t: 'Entraron' },
      { k: 'wa', t: 'Primer WhatsApp' },
      { k: 'contesto', t: 'Contestaron (humano)' },
      { k: 'reserva', t: 'Reservaron reunión' },
      { k: 'celebrada', t: 'Reunión celebrada', aprox: true },
      { k: 'propuesta', t: 'Propuesta enviada', aprox: true },
      { k: 'ganada', t: 'Ganado' }
    ];
    const cohortes = {};
    filas.forEach(function (f) { (cohortes[f.cohorte] = cohortes[f.cohorte] || []).push(f); });
    const tabla = Object.keys(cohortes).sort().reverse().map(function (m) {
      const xs = cohortes[m];
      const pasos = PASOS.map(function (p) {
        const conDato = xs.filter(function (x) { return x[p.k] !== undefined; });
        const n = xs.filter(function (x) { return x[p.k]; }).length;
        return { k: p.k, t: p.t, n: n, de: xs.length, sinDato: xs.length - conDato.length, aprox: !!p.aprox };
      });
      return {
        mes: m, entradas: xs.length, pasos: pasos,
        noVino: xs.filter(function (x) { return x.noVino; }).length,
        encaje: xs.filter(function (x) { return x.encaje; }).length,
        perdidos: xs.filter(function (x) { return x.perdida; }).length,
        porNivel: ['A', 'B', 'C', 'D', 'Sin nivel'].map(function (nv) {
          const ys = xs.filter(function (x) { return x.nivel === nv; });
          return { nivel: nv, leads: ys.length, contestaron: ys.filter(function (x) { return x.contesto; }).length, reservaron: ys.filter(function (x) { return x.reserva; }).length, celebradas: ys.filter(function (x) { return x.celebrada; }).length };
        }).filter(function (r) { return r.leads; })
      };
    });

    // Cierres por fecha real (mes en curso y anterior), según cuándo entró el lead
    const leadPorContacto = {};
    l.filas.forEach(function (f) { leadPorContacto[f.id] = f; });
    const cierresDe = function (mes) {
      const r = { mes: mes, mismoMes: 0, mesesAnteriores: 0, origenDesconocido: 0, lista: [] };
      b.oportunidades.forEach(function (o) {
        if (o.status !== 'won') return;
        const t = fecha(o.lastStatusChangeAt);
        if (!t || C.diaMadrid(t).slice(0, 7) !== mes) return;
        const cid = o.contactId || (o.contact && o.contact.id);
        const lead = leadPorContacto[cid];
        const origen = !lead ? 'origenDesconocido' : lead.fecha.slice(0, 7) === mes ? 'mismoMes' : 'mesesAnteriores';
        r[origen]++;
        r.lista.push({ nombre: String((o.contact && o.contact.companyName) || o.name || '').trim(), dia: C.diaMadrid(t), origen: origen, entrada: lead ? lead.fecha : null, canal: lead ? lead.canal : 'desconocido', valor: C.num(o.monetaryValue) });
      });
      return r;
    };
    const cierres = [cierresDe(hoy.slice(0, 7)), cierresDe(C.mesAnterior(hoy).slice(0, 7))];

    // Valor abierto por etapa (importe del trato en GHL; base sin IVA si así se apunta)
    const valor = {};
    b.oportunidades.forEach(function (o) {
      if (o.status !== 'open') return;
      const e = etapa[o.pipelineStageId] || { nombre: '?', embudo: '?' };
      const k = e.embudo + ' · ' + e.nombre;
      valor[k] = valor[k] || { embudo: e.embudo, etapa: e.nombre, n: 0, valor: 0, sinImporte: 0 };
      valor[k].n++; valor[k].valor += C.num(o.monetaryValue); if (!C.num(o.monetaryValue)) valor[k].sinImporte++;
    });

    return {
      pasos: PASOS.map(function (p) { return { k: p.k, t: p.t, aprox: !!p.aprox }; }),
      cohortes: tabla, cierres: cierres,
      valorAbierto: Object.keys(valor).map(function (k) { return valor[k]; }).filter(function (v) { return v.n; }),
      definicion: 'Leads de captación propia (Meta y web), sin pruebas ni descartados, por mes de entrada. «Contestaron» = primer mensaje entrante que no es una respuesta automática. «Reservaron» = cita en un calendario de GHL o trato en una etapa de reunión. «Celebrada» y «Propuesta» salen de la cita marcada como celebrada, de las etiquetas y de la etapa del trato: GHL no guarda el historial de etapas, por eso van marcadas como aproximadas.',
      avisos: avisos, generado: Date.now()
    };
  });
}

module.exports = { ventas };
