// node render.js <salida.mp4>  → vídeo mudo a 25 fps, 720 × 1280 (borrador)
const {chromium}=require('playwright');const {spawn}=require('child_process');(async()=>{const FPS=25;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/maqueta.html');await p.waitForFunction('window.listo');
const D=await p.evaluate('window.DUR');const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-r',FPS,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-vf','scale=720:1280',process.argv[2]],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<D*FPS;i++){await p.evaluate(t=>window.setT(t),i/FPS);ff.stdin.write(await p.screenshot({type:'jpeg',quality:88}))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})()
