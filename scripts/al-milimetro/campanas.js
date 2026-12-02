// Al Milímetro: crea las campañas de Meta de una vez, TODO EN PAUSA. Sin --aplicar solo enseña el plan.
//
//   node scripts/al-milimetro/campanas.js --piezas <carpeta con los PNG de Creative> --mes 600
//   node scripts/al-milimetro/campanas.js --piezas <carpeta> --mes 600 --aplicar
//
// Con --aplicar hacen falta: META_ADS_TOKEN · AM_META_AD_ACCOUNT (act_…) · AM_META_PAGE_ID · AM_META_PIXEL_ID.
// Nada se activa: campaña, conjuntos y anuncios quedan en PAUSED. Activar es decisión de Maikel y de la clienta.
// Las piezas son las de Creative (rama claude/qualivo-creative-performance,
// content/clientes/al-milimetro/anuncios-2026-10-30/png-v2): A2, A-story, B1, B-story, C1, C-portal, C-story.
// Los textos siguen lo que pidió la clienta el 2-nov: precios «desde» 25.000 / 10.000 / 80.000 €, primer presupuesto
// por partidas en 7 días que se ajusta juntos, sin «hago pocas obras» y sin revisar instalaciones en la primera visita.
'use strict';
const fs = require('fs');
const path = require('path');

const GRAPH = 'https://graph.facebook.com/v21.0';
const LANDING = 'https://qualivo.io/propuestas/al-milimetro/landing-v2/';
const IG_ID = '17841450840102444';   // @tureformasinagobios, ya en el Business de Qualivo
const UTM = 'utm_source=meta&utm_medium=paid&utm_campaign=am_lanzamiento';

// Públicos por código postal, según las zonas que dio la clienta el 2-nov [E: la equivalencia barrio → CP es nuestra]:
// dentro de la M-30 (sin 28011, que es dudoso), Moncloa, Fuencarral y Moratalaz entre M-30 y M-40, y de Ciudad Lineal
// solo Ventas, Pueblo Nuevo, Quintana y La Concepción. Fuera: Latina, Carabanchel, Usera, Puente de Vallecas, 28043 y 28037.
const CP_PISOS = ['28001', '28002', '28003', '28004', '28005', '28006', '28007', '28008', '28009', '28010', '28012', '28013', '28014', '28015', '28016',
  '28020', '28028', '28036', '28039', '28045', '28046', '28040', '28029', '28034', '28035', '28030', '28017', '28027'];
// Chalets: Pozuelo, Majadahonda, Las Rozas, Boadilla, Villaviciosa, Aravaca, La Moraleja / El Soto / El Encinar y Puerta de Hierro-Mirasierra
const CP_CHALETS = ['28223', '28224', '28220', '28221', '28222', '28230', '28231', '28232', '28660', '28669', '28670', '28023', '28109', '28035'];

const CONJUNTOS = [
  { clave: 'pisos', nombre: 'AM · Pisos Madrid · M-30 y M-40', reparto: 0.65, cps: CP_PISOS, edadMin: 35, edadMax: 65,
    anuncios: [
      { clave: 'pared', nombre: 'A · Que acabe costando el doble', feed: 'A2.png', story: 'A-story.png',
        texto: 'Reformar no debería ser una caja de sorpresas. Voy a tu casa, mido y en 7 días tienes un primer presupuesto por partidas, que ajustamos juntos antes de empezar.\n\nReformas integrales de pisos en Madrid, desde 25.000 €. Lo proyecto y lo coordino yo: una arquitecta, una sola persona al otro lado.',
        titular: 'Tu reforma, sin sorpresas', descripcion: 'Primer presupuesto en 7 días' },
      { clave: 'precio', nombre: 'C · ¿Cuánto cuesta reformar?', feed: 'C1.png', story: 'C-story.png',
        texto: '¿Cuánto cuesta reformar tu casa en Madrid? Contesta 4 preguntas y te digo desde cuánto sale, antes de cualquier visita.\n\nPisos completos desde 25.000 €. Cocina y baño desde 10.000 €. La cifra buena, por partidas, después de ver tu casa.',
        titular: 'Calcula tu reforma en 2 minutos', descripcion: '4 preguntas, sin compromiso' },
      { clave: 'portal', nombre: 'C · Tus datos no van a cuatro empresas', feed: 'C-portal.png', story: 'C-story.png',
        texto: 'En un portal, tu teléfono pasa a varias empresas que no conoces. Aquí, lo que me cuentas lo leo yo, la arquitecta que hará tu obra.\n\nTe escribo por WhatsApp y, si tu obra encaja, voy a verla.',
        titular: 'Sin portales: hablas con la arquitecta', descripcion: 'Reformas integrales en Madrid' }
    ] },
  { clave: 'chalets', nombre: 'AM · Chalets noroeste', reparto: 0.35, cps: CP_CHALETS, edadMin: 40, edadMax: 65,
    anuncios: [
      { clave: 'chalet', nombre: 'B · ¿Tu chalet necesita una reforma de verdad?', feed: 'B1.png', story: 'B-story.png',
        texto: '¿Tu chalet necesita una reforma de verdad? Instalaciones, cocina, baños, distribución y, si hace falta, ventanas.\n\nLo proyecto y lo coordino yo, de principio a fin. Chalets completos desde 80.000 €, en Pozuelo, Majadahonda, Las Rozas, Boadilla, Villaviciosa y Aravaca.',
        titular: 'Tu chalet, de principio a fin', descripcion: 'Una arquitecta, una sola persona' }
    ] }
];

function args() {
  const a = process.argv.slice(2), o = { aplicar: a.indexOf('--aplicar') > -1 };
  const v = function (k) { const i = a.indexOf(k); return i > -1 ? a[i + 1] : null; };
  o.piezas = v('--piezas'); o.mes = Number(v('--mes') || 0);
  return o;
}
function url(an) { return LANDING + '?a=' + an.clave + '&' + UTM + '&utm_content=' + an.clave; }

// Plan legible y comprobable, sin llamar a nada
function plan(o) {
  if (!(o.mes > 0)) throw new Error('Falta --mes con la cifra del primer mes en euros');
  const faltan = [];
  CONJUNTOS.forEach(function (c) { c.anuncios.forEach(function (an) { [an.feed, an.story].forEach(function (f) { if (!o.piezas || !fs.existsSync(path.join(o.piezas, f))) faltan.push(f); }); }); });
  if (faltan.length) throw new Error('Faltan piezas en ' + (o.piezas || '(sin --piezas)') + ': ' + Array.from(new Set(faltan)).join(', '));
  return {
    campana: { nombre: 'AM · Captación · Formulario web', objetivo: 'OUTCOME_LEADS', estado: 'PAUSED' },
    conjuntos: CONJUNTOS.map(function (c) {
      return { nombre: c.nombre, diario: Math.max(5, Math.round(o.mes * c.reparto / 30)), cps: c.cps.length, edad: c.edadMin + '-' + c.edadMax, estado: 'PAUSED',
        anuncios: c.anuncios.map(function (an) { return { nombre: an.nombre, url: url(an), feed: an.feed, story: an.story, estado: 'PAUSED' }; }) };
    })
  };
}

async function graph(metodo, ruta, campos) {
  const cuerpo = new URLSearchParams(); cuerpo.set('access_token', process.env.META_ADS_TOKEN);
  Object.keys(campos || {}).forEach(function (k) { cuerpo.set(k, typeof campos[k] === 'string' ? campos[k] : JSON.stringify(campos[k])); });
  const r = await fetch(GRAPH + ruta, { method: metodo, body: cuerpo });
  const d = await r.json();
  if (!r.ok || d.error) throw new Error('Meta ' + ruta + ' → ' + JSON.stringify(d.error || d).slice(0, 300));
  return d;
}

async function aplicar(o) {
  const cuenta = process.env.AM_META_AD_ACCOUNT, pagina = process.env.AM_META_PAGE_ID, pixel = process.env.AM_META_PIXEL_ID;
  const falta = [['META_ADS_TOKEN', process.env.META_ADS_TOKEN], ['AM_META_AD_ACCOUNT', cuenta], ['AM_META_PAGE_ID', pagina], ['AM_META_PIXEL_ID', pixel]].filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
  if (falta.length) throw new Error('Faltan variables: ' + falta.join(', '));
  if (!/^act_\d+$/.test(cuenta)) throw new Error('AM_META_AD_ACCOUNT tiene que ser act_…');
  const hechos = [];
  const hashes = {};
  for (const c of CONJUNTOS) for (const an of c.anuncios) for (const f of [an.feed, an.story]) {
    if (hashes[f]) continue;
    const d = await graph('POST', '/' + cuenta + '/adimages', { bytes: fs.readFileSync(path.join(o.piezas, f)).toString('base64') });
    hashes[f] = d.images[Object.keys(d.images)[0]].hash;
  }
  const camp = await graph('POST', '/' + cuenta + '/campaigns', { name: 'AM · Captación · Formulario web', objective: 'OUTCOME_LEADS', status: 'PAUSED', special_ad_categories: [] });
  hechos.push('campaña ' + camp.id);
  for (const c of CONJUNTOS) {
    const set = await graph('POST', '/' + cuenta + '/adsets', {
      name: c.nombre, campaign_id: camp.id, status: 'PAUSED', daily_budget: String(Math.max(5, Math.round(o.mes * c.reparto / 30)) * 100),
      billing_event: 'IMPRESSIONS', optimization_goal: 'OFFSITE_CONVERSIONS', bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
      promoted_object: { pixel_id: pixel, custom_event_type: 'LEAD' },
      targeting: { geo_locations: { zips: c.cps.map(function (z) { return { key: 'ES:' + z }; }) }, age_min: c.edadMin, age_max: c.edadMax,
        publisher_platforms: ['facebook', 'instagram'], targeting_automation: { advantage_audience: 0 } }
    });
    hechos.push('conjunto ' + set.id + ' · ' + c.nombre);
    for (const an of c.anuncios) {
      const creat = await graph('POST', '/' + cuenta + '/adcreatives', {
        name: an.nombre, instagram_user_id: IG_ID,
        object_story_spec: { page_id: pagina, instagram_user_id: IG_ID },
        asset_feed_spec: {
          images: [{ hash: hashes[an.feed], adlabels: [{ name: 'feed' }] }, { hash: hashes[an.story], adlabels: [{ name: 'story' }] }],
          bodies: [{ text: an.texto }], titles: [{ text: an.titular }], descriptions: [{ text: an.descripcion }],
          link_urls: [{ website_url: url(an) }], call_to_action_types: ['GET_QUOTE'], ad_formats: ['AUTOMATIC_FORMAT'],
          asset_customization_rules: [
            { customization_spec: { publisher_platforms: ['facebook', 'instagram'], facebook_positions: ['feed'], instagram_positions: ['stream'] }, image_label: { name: 'feed' } },
            { customization_spec: { publisher_platforms: ['facebook', 'instagram'], facebook_positions: ['story'], instagram_positions: ['story', 'reels'] }, image_label: { name: 'story' } }
          ]
        }
      });
      const ad = await graph('POST', '/' + cuenta + '/ads', { name: an.nombre, adset_id: set.id, creative: { creative_id: creat.id }, status: 'PAUSED' });
      hechos.push('anuncio ' + ad.id + ' · ' + an.nombre);
    }
  }
  return hechos;
}

if (require.main === module) {
  (async function () {
    const o = args();
    const p = plan(o);
    console.log(JSON.stringify(p, null, 2));
    if (!o.aplicar) { console.log('\nSolo plan. Para crearlo todo EN PAUSA: --aplicar (con las variables de Meta).'); return; }
    (await aplicar(o)).forEach(function (l) { console.log('✓ ' + l); });
    console.log('Todo creado EN PAUSA. Nada se ha activado.');
  })().catch(function (e) { console.error('✗ ' + e.message); process.exit(1); });
}
module.exports = { plan: plan, aplicar: aplicar, CONJUNTOS: CONJUNTOS, url: url };
