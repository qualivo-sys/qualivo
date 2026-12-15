// node render_capas.js <base.mp4> <salida.mp4>: dibuja capas.html fotograma a fotograma (25 fps, 720 × 1280) sobre el vídeo base
const {chromium}=require('playwright');const {spawn}=require('child_process');(async()=>{const [base,out]=process.argv.slice(2);const FPS=25;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});await p.goto('file://'+__dirname+'/capas.html');await p.waitForFunction('window.listo');
const D=await p.evaluate('window.DUR');
const ff=spawn('ffmpeg',['-v','error','-y','-i',base,'-f','image2pipe','-r',FPS,'-c:v','png','-i','-','-filter_complex','[0:v][1:v]overlay=shortest=1','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-an',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.floor(D*FPS);i++){await p.evaluate(t=>window.setT(t),i/FPS);const buf=await p.screenshot({omitBackground:true});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})()
