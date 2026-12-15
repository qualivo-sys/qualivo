const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});await p.goto('file://'+__dirname+'/capas.html');await p.waitForFunction('window.listo');
await p.addStyleTag({content:'body{background:#555!important}'});
for(const t of process.argv[2].split(',')){await p.evaluate(t=>window.setT(+t),t);await p.screenshot({path:`${process.argv[3]}/m-${t}.png`})}await b.close()})()
