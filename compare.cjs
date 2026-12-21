const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
 try {
 const p=await b.newPage({viewport:{width:360,height:764},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 p.on('pageerror',e=>console.error(String(e)))
 await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style>')
 await p.addScriptTag({path:'build/reference.js'})
 await p.waitForSelector('[data-state=title]')
 for(const [name,x,y,ms] of [['cover',0,0,3600],['nightmare',264,598,660],['night',158,596,500],['pressed',0,0,260],['ride',0,0,1180],['pause',336,43,510],['rack',180,315,520]]){
  if(name==='pressed'){await p.mouse.move(180,664);await p.mouse.down()}
  if(name==='ride')await p.mouse.up()
  if(x)await p.touchscreen.tap(x,y)
  await p.waitForTimeout(ms)
  console.log(name,await p.locator('.high-moon').getAttribute('data-state'))
  await p.screenshot({path:'tests/original-'+name+'.png',scale:'css'})
 }
 }finally{await b.close()}
})()
