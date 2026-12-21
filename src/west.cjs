// Compile original lettering and layers separately. No gameplay frames recorded.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),esbuild=require('esbuild')
const source=path.resolve(process.env.GAMES,'dead-west','web')
const text=n=>fs.readFileSync(n,'utf8')
const read=n=>text(path.join(source,n+'.js'))
// The portable source pack substitutes synthetic title strokes and blank plates.
// Use the four original scanned sheets from the matching Violet web edition.
const artRoot=path.resolve('originals/edition')
const scan=text(path.join(artRoot,'lettering.js'))
const tmp='build/'
const run=(cmd,args)=>require('child_process').execFileSync(cmd,args,{stdio:'inherit'})
async function bundle(input,replacements={}){
 const build=await esbuild.build({stdin:{contents:input,resolveDir:source},bundle:true,loader:{'.png':'base64','.webp':'base64'},define:{__PRINT__:'false',__PRINT_NAME__:'"veil"'},format:'iife',write:false,target:'es2020',
 plugins:[{name:'violet',setup(b){
 b.onResolve({filter:/\.(png|webp)$/},a=>({path:path.join(artRoot,path.basename(a.path))}))
 b.onLoad({filter:/\.js$/},a=>{let n=path.basename(a.path,'.js')
 if(n in replacements)return {contents:replacements[n],resolveDir:source,loader:'js'}
 })
 }}]})
 return build.outputFiles[0].text.replace(/^  \/\/ .*?\/dead-west\/web\//gm,"  // dead-west/web/")
}
async function assets(){
 const script=await bundle("import {extract} from './lettering.js';globalThis.extract=extract",{
  press:read('press')+'\nexport {perks}',
  bleed:read('bleed')+'\nexport {print}',
  lettering:scan+'\n'+text('src/atlas.js')+'\n'+text('src/brushes.js'),
  widow:read('widow').replace('return far?ridge(base.canvas,ink.canvas):overhead(base.canvas,ink.canvas,moon)',"parts[edition+'Base']=base.canvas;parts[edition+'Ink']=ink.canvas;return null")
 })
 const browser=await require('playwright').chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
 const p=await browser.newPage()
 await p.addScriptTag({content:script})
 const names=await p.evaluate(()=>extract())
 const dir=tmp+'west-art';fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/brushes.json',JSON.stringify(await p.evaluate(()=>brushes)))
 const list=[]
 for(let name of names){
  const b=await p.evaluate(k=>parts[k].toDataURL().split(',')[1],name)
  fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(b,'base64'));list.push([name,0,0])
 }
 fs.writeFileSync(dir+'/list.json',JSON.stringify(list))
 fs.writeFileSync(tmp+'timing.z',zlib.deflateSync(Buffer.from(await p.evaluate(()=>timing),'base64')))
 console.log('Textures',names.length)
 }finally{await browser.close()}
 run('python3',['art.py','west'])
 const samples=read('samples')
 fs.writeFileSync(tmp+'bank.mp3',Buffer.from(samples.split('mp3="')[1].split('"')[0],'base64'))
 run('ffmpeg',['-v','error','-y','-i',tmp+'bank.mp3','-ac','1','-ar','24000','-f','mulaw',tmp+'bank.ul'])
}
async function main(){
 if(process.argv.includes('--assets'))await assets()
 if(process.argv.includes('--reference')){
  const game=await bundle("import {highmoon} from './index.js'; const app=highmoon(document.body);app.onOpen()",{lettering:scan})
  fs.writeFileSync(tmp+'reference.js',game)
 }
 const art=JSON.parse(text(tmp+'west-art/list.json'))
 fs.writeFileSync(tmp+'textures.h','static Art *images[]={'+art.map(([name])=>'&art_'+name).join(',')+'};\n')
 let f=read('figures')
 f="export function prepare(){return Promise.resolve()} \n"+f.slice(f.indexOf('export function actors')).replace('new WebAssembly.Instance(module).exports','gameEngine')
 let letter=scan
 letter="export const edition='veil',plate=stock('menuPaper'),ridgePlate=null,buttons=stock('buttons');\n"+
 "export function loadLettering(){return Promise.resolve()}\n"+letter.slice(letter.indexOf('function surface'))
 letter=letter.slice(0,letter.indexOf('function prepare()'))+
 "for(const k of Object.keys(tex))if(k.startsWith('char'))atlas.set(String.fromCharCode(+k.slice(4)),stock(k));\n"+
 "export function signature(){const ink=stock('title'),draw=surface(1100,810);return(c,x,y,width,t)=>{let h=width*810/1100;if(t<2.675)op(draw.ref,40,ink.getContext('2d').ref,t);c.drawImage(t<2.675?draw.canvas:ink,x-width/2,y-h/2,width,h)}}\n"+
 letter.slice(letter.indexOf('const units='))
 if(!letter.includes('export function write'))throw Error('Letter layout changed')
 let widow=read('widow').split('export function puppet')[0]+"export function puppet(edition){const a=stock(edition+'Base'),b=stock(edition+'Ink');return edition==='ridge'?ridge(a,b):overhead(a,b,false)}"
 // Use the original fixed 120 Hz simulation. Slower frames may cover up to
 // the original 100 ms delta bound. The web cap of four ticks assumed 30+ fps.
 const tune=require('./tune.cjs')
 const entry=read('index')
 .replace("if(limited){limited=false;resize()}","")
 .replace("if(before!==scene()){","if(before!==scene()){limited=scene()==='play';resize();")
 .replace("if(scene()!=='play'){\n        resetInputs()", "if(scene()!=='play'){\n        limited=false;resize();resetInputs()")
 .replace('acc+=Math.min(dt,4/120)','acc+=dt')
 .replace('lastDraw=g.time;draw()', "lastDraw=g.time;draw();show(c.ref,+(scene()!=='play'))")
 .replace("frame.append(canvas);host.replaceChildren(frame)","frame.append(canvas);host.replaceChildren(frame);globalThis.playCanvas=canvas;globalThis.sceneInfo=frame").replace('scale=Math.min(limited?1.4:2,Math.max(1.15,fitted*window.devicePixelRatio/h))','scale=limited?fitted/h:720/w')
 // Consume each native actor view before the next call can replace its pixels.
 f=f.replace('const pixels=ctx.createImageData(w,h)','let pixels')
    .replace('pixels.data.set(new Uint8ClampedArray(api.memory.buffer,ptr,w*h*4))',
     'pixels=new ImageData(new Uint8ClampedArray(api.memory.buffer,ptr,w*h*4),w,h)')
 f=f.replace('ctx.putImageData(pixels,0,0)','ctx.putImageData(pixels,0,0,1)')
 // Draw live hunters at the field scale. Keep the source dimensions
 // for projection, occlusion and all game geometry.
 f=f.replace('surface.width=w;surface.height=h','const ratio=w===664?.5:1;surface.width=w*ratio;surface.height=h*ratio')
    .replace('w*h*4),w,h)','surface.width*surface.height*4),surface.width,surface.height)')
    .replace('ctx.save()', 'ctx.save();ctx.scale(ratio,ratio)')
 let ink=read('ink')
 ink=ink.slice(0,ink.indexOf('export function line('))+
 `export function line(c,v,w,...a){if(typeof v!=="string")return pathLine(c,v,w,...a);c.strokeStyle=v;op(c.ref,43,v,w,...a)}
 export function fill(c,v,...a){if(typeof v!=="string")return pathFill(c,v,...a);c.fillStyle=v;op(c.ref,44,v,...a)}
 export function oval(c,v,x,y,w,h=w,r=0){if(typeof v!=="string")return pathOval(c,v,x,y,w,h,r);c.fillStyle=v;op(c.ref,42,v,x,y,w,h,r)}
 export function stroke(c,v,x,y,X,Y,a,b){if(typeof v!=="string")return pathStroke(c,v,x,y,X,Y,a,b);c.fillStyle=v;op(c.ref,41,v,x,y,X,Y,a,b)}
 `+ink.slice(ink.indexOf('export function line(')).replace('export function line(', 'function pathLine(').replace('export function fill(', 'function pathFill(').replace('export function oval(', 'function pathOval(').replace('export function stroke(', 'function pathStroke(')
 let field=read('field')
 const states=field.indexOf("      let l=w,r=0,t=h,b=0"),base=field.indexOf("      const base=h===hunterSheet")
 if(states<0||base<states)throw Error('Actor sheet changed')
 field=field.slice(0,states)+'      const [l,r,t,b]=inkBounds(pixels.buffer,w,h,16,-1)\n'+field.slice(base)
 const gun=field.indexOf('  let l=272,h=0,u=288,b=0'),icon=field.indexOf('  s.putImageData(new ImageData(data,272,288)')
 if(gun<0||icon<gun)throw Error('Weapon sheet changed')
 field=field.slice(0,gun)+'  const [l,h,u,b]=inkBounds(data.buffer,272,288,8,+light)\n'+field.slice(icon)
 const grass=field.indexOf('      for(let k=0;k<14;k++){')
 if(grass<0)throw Error('Field layout changed')
 field=field.slice(0,grass)+'      op(c.ref,45,i,j,t,left,top,w,h,XSTEP,YSTEP)\n'+field.slice(field.indexOf('    }\n    for(const a of g.graves)',grass))
 field=field.replace('pixels,w,h),0,0)','pixels,w,h),0,0,+(key[0]!=="d"))')
 field=tune.field(field)
 ink=ink.replace("  if(native)c.resetTransform()", "  if(native){c.restore();op(c.ref,50,noise.getContext().ref,(t*9|0)*71%342,(t*9|0)*47%397);return}")
 let night=tune.night(read('night'))
 night=night.slice(0,night.indexOf('export function shadow('))+`export function shadow(c,x,y,r,weight=1,phase=null){op(c.ref,46,x,y,r*weight,Math.floor(phase),+(phase!==null))}\n`+night.slice(night.indexOf('export function bat('))
 const js=await bundle("import {highmoon} from './index.js';const app=highmoon(new Node());app.onOpen();globalThis.closeWest=app.onClose",{
 buttons:require('./brushes.cjs').apply(read('buttons'),JSON.parse(text(tmp+'west-art/brushes.json'))),brass:tune.brass(read('brass')),bleed:tune.effects(),game:tune.packet(read('game')),ink,field,night,figures:f,lettering:letter,widow,index:entry,sound:read('samples').split(',mp3=')[0]+'\n'+text('src/mixer.js')})
 fs.writeFileSync(tmp+'west.js',"const tex="+JSON.stringify(Object.fromEntries(art.map(([name],i)=>[name,i])))+";\n"+text('src/canvas.js')+"\n"+js.replace(/api\.memory\.buffer, (api\.markers\(\)|\w+)/g,"$1, 0")+"\n")
}
main().catch(e=>{console.error(e);process.exitCode=1})

