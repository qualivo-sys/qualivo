const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [h,hh,n] of [['',1350,'s01-45'],['#v',1920,'s01-916']]){const p=await b.newPage({viewport:{width:1080,height:hh}});await p.goto('file://'+__dirname+'/s01.html'+h);await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/'+n+'.png'});await p.close()}
await b.close()})()
