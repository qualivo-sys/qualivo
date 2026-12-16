// node render.js <carpeta de la pieza> <base.mp4> <salida.mp4>: dibuja capas.html (con el t.js de la pieza) sobre el vídeo base, 25 fps, 720 × 1280
const {chromium} = require('playwright'); const {spawn} = require('child_process');
(async () => {
  const [pieza, base, out] = process.argv.slice(2); const FPS = 25;
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 720, height: 1280}});
  p.on('pageerror', e => { console.error('ERROR en capas.html:', e.message); process.exit(1); });
  await p.goto('file://' + __dirname + '/capas.html?t=' + encodeURIComponent('file://' + pieza + '/t.js')); await p.waitForFunction('window.listo', null, {timeout: 15000});
  if (process.argv[5]) { for (const t of process.argv[5].split(',')) { await p.evaluate(t => window.setT(+t), t); await p.screenshot({path: `${out}-${t}.png`}); } await b.close(); return; }
  const D = await p.evaluate('window.DUR');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-i', base, '-f', 'image2pipe', '-r', FPS, '-c:v', 'png', '-i', '-', '-filter_complex', '[0:v][1:v]overlay=shortest=1', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-an', out], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let i = 0; i < Math.floor(D * FPS); i++) { await p.evaluate(t => window.setT(t), i / FPS); const buf = await p.screenshot({omitBackground: true}); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
