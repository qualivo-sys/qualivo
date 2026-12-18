#!/usr/bin/env node
/*
 * Robot Cliniwin → CRM (Marín). Entra en Cliniwin con el usuario «Qualivo» (solo agenda, citas y presupuestos),
 * descarga los listados de «Citas pendientes» y «Presupuestos» y se los pasa a cliniwin-a-ghl.py, que actualiza
 * SOLO a los leads de anuncios (origen-meta) que ya están en el CRM: fecha y hora de la cita y trato a «Cita agendada».
 *
 *   node cliniwin-robot.js --sede torrent                       # descarga + vista previa (no escribe en el CRM)
 *   node cliniwin-robot.js --sede torrent --aplicar             # descarga + escribe en el CRM
 *   node cliniwin-robot.js --sede torrent --solo-descargar      # para comprobar los pasos (dice qué ha bajado, sin abrirlo)
 *
 * Pasos de pantalla: cliniwin-pasos.json (se rellenan una vez con Chrome; ver cliniwin-robot.md).
 * Credenciales, nunca en el repo: CLINIWIN_<SEDE>_URL, CLINIWIN_<SEDE>_USUARIO, CLINIWIN_<SEDE>_CLAVE.
 * Los Excel se guardan en una carpeta temporal y se borran al acabar, salga bien o mal. No se hacen capturas
 * de pantalla ni se guarda HTML: en la pantalla salen pacientes. Si falla, solo dice en qué paso.
 */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');

function args() {
  const a = process.argv.slice(2), o = { pasos: path.join(__dirname, 'cliniwin-pasos.json') };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--sede') o.sede = a[++i];
    else if (a[i] === '--pasos') o.pasos = a[++i];
    else if (a[i] === '--dias') o.dias = Number(a[++i]);
    else if (a[i] === '--aplicar') o.aplicar = true;
    else if (a[i] === '--solo-descargar') o.soloDescargar = true;
    else if (a[i] === '--ver') o.ver = true;
    else { console.error('Argumento desconocido: ' + a[i]); process.exit(2); }
  }
  if (['patraix', 'torrent'].indexOf(o.sede) < 0) { console.error('Falta --sede patraix|torrent'); process.exit(2); }
  return o;
}
const dd = function (d) { return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };

async function main() {
  const o = args(), S = o.sede.toUpperCase();
  const env = function (k) { const v = process.env['CLINIWIN_' + S + '_' + k]; if (!v) { console.error('Falta CLINIWIN_' + S + '_' + k); process.exit(2); } return v; };
  const cfg = JSON.parse(fs.readFileSync(o.pasos, 'utf8'));
  const pasos = cfg[o.sede] || cfg.comun || cfg;
  const hoy = new Date(), hasta = new Date(hoy.getTime() + (o.dias || cfg.dias || 60) * 86400000);
  const VAR = { $URL: env('URL'), $USUARIO: env('USUARIO'), $CLAVE: env('CLAVE'), $HOY: dd(hoy), $DESDE: dd(new Date(hoy.getTime() - 7 * 86400000)), $HASTA: dd(hasta) };
  const val = function (x) { return String(x).replace(/\$[A-Z]+/g, function (k) { return VAR[k] != null ? VAR[k] : k; }); };

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cliniwin-'));
  const { chromium } = require('playwright');
  const b = await chromium.launch({ headless: !o.ver });
  const bajados = {};
  let codigo = 0;
  try {
    const ctx = await b.newContext({ acceptDownloads: true, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
    let p = await ctx.newPage();
    p.setDefaultTimeout(cfg.espera || 30000);
    async function correr(lista, nombre) {
      for (let i = 0; i < (lista || []).length; i++) {
        const s = lista[i], donde = nombre + ' paso ' + (i + 1);
        try {
          if (s.ir) await p.goto(val(s.ir), { waitUntil: 'domcontentloaded' });
          else if (s.rellenar) await p.fill(s.rellenar, val(s.con));
          else if (s.elegir) await p.selectOption(s.elegir, val(s.valor));
          else if (s.clic) await p.click(s.clic);
          else if (s.siVisible) { const e = await p.$(s.siVisible); if (e && await e.isVisible()) await e.click(); }
          else if (s.mosaico) {
            // Los mosaicos del menú de Cliniwin están ocultos hasta pasar por su grupo y abren otra ventana
            const nueva = ctx.waitForEvent('page', { timeout: 15000 }).catch(function () { return null; });
            await p.evaluate(function (id) { const e = document.getElementById(id.replace('#', '')); if (!e) throw new Error('no existe ' + id); e.click(); if (window.jQuery) window.jQuery(e).trigger('click'); }, s.mosaico);
            const np = await nueva;
            if (np) { p = np; p.setDefaultTimeout(cfg.espera || 30000); await p.waitForLoadState('domcontentloaded'); }
          }
          else if (s.esperar) await p.waitForSelector(s.esperar);
          else if (s.pausa) await p.waitForTimeout(s.pausa);
          else if (s.descargar) {
            const [d] = await Promise.all([p.waitForEvent('download'), p.click(s.descargar)]);
            const ext = path.extname(d.suggestedFilename() || '') || '.xlsx';
            const ruta = path.join(tmp, (s.como || nombre) + ext);
            await d.saveAs(ruta);
            bajados[s.como || nombre] = ruta;
          } else throw new Error('paso sin acción conocida');
        } catch (e) {
          // Sin capturas ni HTML: la pantalla puede tener datos de pacientes
          throw new Error(donde + ' (' + JSON.stringify(Object.keys(s)) + '): ' + String(e.message).split('\n')[0]);
        }
      }
    }
    await correr(pasos.login, 'login');
    await correr(pasos.citas, 'citas');
    if (pasos.presupuestos && pasos.presupuestos.length) await correr(pasos.presupuestos, 'presupuestos');
    await correr(pasos.salir, 'salir').catch(function () {});

    Object.keys(bajados).forEach(function (k) { console.log('Descargado ' + k + ' (' + fs.statSync(bajados[k]).size + ' bytes)'); });
    if (!bajados.citas) throw new Error('No se ha descargado el listado de citas');
    if (!o.soloDescargar) {
      const py = [path.join(__dirname, 'cliniwin-a-ghl.py'), '--sede', o.sede, '--citas', bajados.citas];
      if (bajados.presupuestos) py.push('--presupuestos', bajados.presupuestos);
      if (o.sede === 'torrent') py.push('--env-token', 'DENTALMARIN_TORRENT_GHL_API_KEY', '--env-location', 'DENTALMARIN_TORRENT_GHL_LOCATION_ID');
      if (o.aplicar) py.push('--aplicar');
      const r = spawnSync('python3', py, { stdio: 'inherit' });
      codigo = r.status || 0;
    }
  } catch (e) {
    console.error('✘ ' + e.message); codigo = 1;
  } finally {
    await b.close();
    fs.rmSync(tmp, { recursive: true, force: true }); // los Excel no se quedan en ningún sitio
  }
  process.exit(codigo);
}
main();
