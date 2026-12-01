// node muestras.js <carpeta de salida> t1 t2 …  → capturas de la capa gráfica sobre un fondo gris, para revisar
const { chromium } = require('playwright');
(async () => {
  const [dir, ...ts] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/capas.html'); await p.waitForTimeout(800);
  await p.addStyleTag({ content: 'html{background:#567}' });
  let i = 0; for (const t of ts) { await p.evaluate(t => window.setT(t), +t); await p.screenshot({ path: `${dir}/m${i++}.png` }); }
  await b.close();
})();
