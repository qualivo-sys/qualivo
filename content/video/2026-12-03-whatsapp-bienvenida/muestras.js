// node muestras.js <carpeta> t1 t2 …  → PNG transparentes de capas.html en esos segundos del ORIGINAL, para revisar
const { chromium } = require('playwright');
(async () => { const [dir, ...ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/capas.html'); await p.waitForTimeout(900); const T0 = await p.evaluate(() => window.J.T0);
  let i = 0; for (const t of ts) { await p.evaluate(t => window.setT(t), +t - T0); await p.screenshot({ path: `${dir}/m${i++}.png`, omitBackground: true }); }
  await b.close(); })();
