// Specialize only the web painter. Keep original HUD paths, layout and labels.
// Fail at build time if the web source changes under an adapter.
function cut(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i+1)
 if(i<0||j<0)throw Error('Web painter changed at '+a)
 return s.slice(i,j)
}
function edit(s,a,b){
 if(!s.includes(a))throw Error('Missing web hook '+a)
 return s.replace(a,()=>b)
}
// Keep the original touch grid and camera scale. Violet draws its own
// indicators over the top 72 pixels on the handset. Only art goes there.
const inset=72, viewHeight=1600-inset
const bleed=Math.ceil(inset*800/viewHeight)
exports.edge=function(s){
 s=edit(s,'canvas.height===Math.round(h*scale)','canvas.height===1600')
 s=edit(s,'canvas.height=Math.round(h*scale)','canvas.height=1600')
 return edit(s,'canvas.height/h,0,0)',viewHeight+'/h,0,'+inset+')')
}
exports.press=function(s){
 // Night and Dusk have spare sky in the original title plate. Nightmare
 // uses the whole illustration. Extend its sky above the title crop.
 s=edit(s,'c.fillRect(0,0,360,800)','c.fillRect(0,-'+bleed+',360,800+'+bleed+')')
 s=edit(s,'for(let i=0;i<4;i++){','for(let i=-1;i<4;i++){')
 return edit(s,'if(ridge)c.drawImage(image.canvas,-10,0,380,800)',
  'if(ridge)c.drawImage(image.canvas,-10,-'+bleed+',380,800+'+bleed+')')
}
exports.field=function(field){
 // Only the world tilts. Preserve the original painter for reduced
 // motion and devices without room for the lens.
 field=edit(field,'    if(!reduced){\n      c.translate(g.shakeX,g.shakeY)',`
    const tilt=g.haze>0&&!p.down&&!reduced&&op(c.ref,64)
    if(!reduced){
      c.translate(g.shakeX,g.shakeY)`)
 field=edit(field,'if(g.haze>0&&!p.down){','if(g.haze>0&&!p.down&&!tilt){')
 field=edit(field,'    effectScreen(c,g,w,h,shade,reduced)',`
    if(tilt){
      // A second pickup can flash while the field is still swaying.
      if(g.rush>7.25)effectScreen(c,{player:p,time:t,rush:g.rush,haze:0},w,h,shade,reduced)
      op(c.ref,65,t,clamp(g.haze*1.55)*clamp((5-g.haze)*3.7),g.shakeX,g.shakeY)
    }else effectScreen(c,g,w,h,shade,reduced)`)
 const top=cut(field,'  for(let i=0;i<5;i++){\n    const restored','  const age=g.time-g.waveBegan')
 const points=cut(field,'  c.strokeStyle=ink;c.lineWidth=1.5','  // Stamped rounded noses')
 const ammo=cut(field,'  // Stamped rounded noses','\n}\n// Print only')
 const active='  const active=g.held||g.hover'
 const reserve=cut(field,'  // Fade the reserve','  for(let i=0;i<5;i++){')
 field=edit(field,reserve,'  const tint=__PRINT__?.72:night?.48:Math.round((.79-.55*clamp((g.dark-.19)/.34))*255)/255\n')
 const panels=[
  active,
  // The paper halos and switch icons do not change as bullets are fired.
  // Keep a clean copy at native display size and restore it before drawing.
  "const coatKey=[night,tint].join('/')",
  'if(shade.coatKey!==coatKey){',
  'const c=shade.topPaper??=paper(720,188)',
  'c.clearRect(0,0,720,188)',
  'c.save();c.scale(720/w,1528/h);c.globalAlpha=tint;c.drawImage(backing,0,0,w,98,0,0,w,98);c.restore()',
  'shade.coatKey=coatKey',
  '}',
  "const topKey=[night,tint,p.hp,g.earned,p.slot,active===4,active===2,g.healed,g.haze>4.57?g.haze:0].join('/')",
  'if(shade.topKey!==topKey){',
  'const c=shade.hudTop??=paper(720,188)',
  'op(c.ref,61,shade.topPaper.ref)',
  'c.save();c.scale(720/w,1528/h)',
  top.replace(active,''),points,
  'c.restore();shade.topKey=topKey',
  '}',
  "const trayKey=[night,tint,p.slot,active>=20?active:0].join('/')",
  'if(shade.trayKey!==trayKey){',
  'const c=shade.tray??=paper(720,204)',
  'c.clearRect(0,0,720,204)',
  'c.save();c.translate(0,204-1528);c.scale(720/w,1528/h);c.globalAlpha=tint;c.drawImage(backing,0,98,w,94,0,h-94,w,94);c.globalAlpha=1',
  ammo.slice(0,ammo.indexOf('  if(active===7)')),
  'c.restore();shade.trayKey=trayKey',
  '}',
  "const botKey=[trayKey,p.cap,p.shown,p.spin>0,!!g.rush,active===7].join('/')",
  'if(shade.botKey!==botKey){',
  'const c=shade.hudBottom??=paper(720,204)',
  'op(c.ref,61,shade.tray.ref)',
  'c.save();c.translate(0,204-1528);c.scale(720/w,1528/h)',
  ammo.slice(ammo.indexOf('  if(active===7)')),
  'c.restore();shade.botKey=botKey',
  '}',
  'op(c.ref,47,shade.hudTop.ref,shade.hudBottom.ref)\n'
 ].join('\n')
 field=edit(edit(edit(field,ammo,''),points,''),top,panels)
 // Cache world coordinates, never the live pose. Retain the web order of
 // layers, including the case where the player pushes through a burning row.
 const grid=cut(field,'    for(let i=x0-1;','      if(visible(a.x,a.y,440))')
 field=edit(field,grid,[
  '    if(x0!==lastX||y0!==lastY){',
  '      blocks=[];lastX=x0;lastY=y0',
  '      for(let i=x0-1;i<=x0+2;i++)for(let j=y0-1;j<=y0+5;j++){',
  '        const rows=new Float32Array(api.crop_rows(i,j)),lines=[]',
  '        const seedNum=(i+3122)*8275+(j+101)*3105',
  '        for(let k=0;k<10;k++){',
  '          const x=rows[k*3],y=rows[k*3+1],wide=rows[k*3+2]',
  "          if(wide)lines.push({x,y,wide,k,key:'c'+i+','+j+','+k,n:(seedNum+k*4099)>>>0,rPhase:k*.618+((seedNum%31)/31)})",
  '        }',
  '        blocks.push({i,j,a:pole(i,j),b:pole(i,j+1),lines})',
  '      }',
  '    }',
  '    for(const {i,j,a,b,lines} of blocks){',''
 ].join('\n'))
 field=edit(field,'posts.push([a,pole(i,j+1)])','posts.push([a,b])')
 const init=cut(field,'      const seedNum=(i+3122)*8275+(j+101)*3105,r=seed(seedNum)','        if(!wide||x>left')
 field=edit(field,init,'      for(const {x,y,wide,k,key,n,rPhase} of lines){\n')
 field=edit(field,'        const n=(seedNum+k*4099)>>>0,rPhase=k*.618+((seedNum%31)/31)','')
 field=edit(field,"surface(cache,'c'+i+','+j+','+k,392","surface(cache,key,392")
 field=edit(field,'const char=g.scars.find','const char=g.scars.length&&g.scars.find')
 field=edit(field,'  const shade={},drawActor','  let blocks,lastX,lastY\n  const shade={},drawActor')
 field=edit(field,'      op(c.ref,45,i,j,t,left,top,w,h,XSTEP,YSTEP)','      if(i*XSTEP<left+w+21&&(i+1)*XSTEP>left-21&&j*YSTEP<top+h+21&&(j+1)*YSTEP>top-21)op(c.ref,45,i,j,t,left,top,w,h,XSTEP,YSTEP)')
 field=edit(field,'      c.globalAlpha=(dark-.2)*.044\n      c.fillStyle=\'#5e7194\';c.fillRect(left-25,top-25,w+50,h+50);c.globalAlpha=1','      op(c.ref,51,(dark-.2)*.044)')
 // Skip only wires whose entire curve (including the handle) is offscreen.
 field=edit(field,'    for(const [a,b] of posts)wire(c,g,a,b)',
 '    for(const [a,b] of posts){const u=tip(g,a),v=tip(g,b);if(max(u.x,v.x)>left-75&&min(u.x,v.x)<left+w+48&&max(u.y,v.y)>top-86&&min(u.y,v.y)<top+h+60)wire(c,g,a,b)}')
 const tracks=cut(field,'    for(const f of g.prints){','    // Once grounded')
 field=edit(field,tracks,'    blood(c,g,visible)\n')
 // The two introductory trail marks use fixed seeds and never animate.
 // Paint each once at the web's resolution, retain the original depth order.
 field=edit(field,'    evidence(c,g,drawActor,visible)',`
    for(let id=0;id<2;id++){
      const x=id?267:52,y=id?285:-136
      if(!visible(x,y,170))continue
      let mark=shade['trail'+id]
      if(!mark){
        mark=paper(296,300,2)
        mark.translate(148-x,150-y)
        evidence(mark,g,drawActor,(u,v)=>u===x&&v===y)
        op(mark.ref,52)
        shade['trail'+id]=mark
      }
      c.drawImage(mark.canvas,x-148,y-150,296,300)
    }`)
 field=edit(field,'      graveSoil(c,g,a)',`
      const soilKey='soil'+a.x+','+a.y+','+a.r
      let soil=shade[soilKey]
      if(!soil){
        soil=paper(80,96,2);soil.translate(40-a.x,40-a.y)
        graveSoil(soil,g,a);op(soil.ref,52);shade[soilKey]=soil
      }
      c.drawImage(soil.canvas,a.x-40,a.y-40,80,96)`)
 // A single burned row used to switch the whole field back to the web
 // painter. Keep the original fire drawing and sort it among native rows.
 // The packet stores the row's width in world units (120 times "wide").
 const land=cut(field,'    for(let i=Math.floor(left/192);','    for(const a of g.graves){')
 const strip=cut(land,'        if((!char||t-char.start<1.7)', '\n      }\n      if(i*XSTEP')
 const burn=edit(strip,cut(strip,'          const frame=','          const strip='),
   '          const frame=age>2.4?-2:-3-Math.floor(age*14)\n')
 field=edit(field,land,`    const flat=tilt||p.down||!(g.haze>0)
    if(flat){
      inCorn=op(c.ref,53,left,top,w,h,t,p.x,p.y,dark,g.serial,+g.nightmare,g.effects,g.scarsAt)
      for(const char of g.scars){
        const {x,y,i,j,k}=char,wide=char.width/120
        if(t<char.start||x>left+w+54||x+178*wide<left-20||y<top-20||y>top+h+104)continue
        const key='c'+i+','+j+','+k,n=((i+3122)*8275+(j+101)*3105+k*4099)>>>0
${burn}
      }
    }else{
${land}    }
`)
 const z=cut(field,'    layer.sort((a,b)=>a[0]-b[0])','    for(const [key,patch] of cache)')
 field=edit(field,z,'    if(flat){layer.sort((a,b)=>a[0]-b[0]);for(let n=0;n<layer.length;n++){const item=layer[n];op(c.ref,54,item[0]);item[1]()}op(c.ref,55,left,top,w,h)}else{\n'+z+'    }\n')
 field=edit(field,'    for(const [a] of posts){','    if(flat)op(c.ref,56,left,top,w,h);else for(const [a] of posts){')
 field=edit(field,'        drawActor(c,g.cast.api,e.id,e.x,e.y,e.dead,1,null,',
  '        if(!(!e.burn&&op(c.ref,58,e.id,e.dead,e.x,e.y,+(e.dead>1.1),e.hits,g.serial)))drawActor(c,g.cast.api,e.id,e.x,e.y,e.dead,1,null,')
 // Start the creature and terrain together once the camera is set.
 const monster=cut(field,'    const boss=g.boss\n    if(boss){\n      if(!boss.dead)shadow','      layer.push([depth,()=>{')
 const occlusion=cut(monster,'      const depth=', 'abs(boss.x-p.x)<132')+'abs(boss.x-p.x)<132'
 field=edit(field,'    if(flat){',`    if(flat&&g.boss&&g.boss.x>left-203&&g.boss.x<left+w+203&&g.boss.y>top-174&&g.boss.y<top+h+370){
      const boss=g.boss
${occlusion}
      op(c.ref,63,boss.dead,boss.x,boss.y,+behind,boss.life,g.serial,+!!(boss.burn||boss.prey!==-3||boss.wind))
    }
    if(flat){`)
 // Cull a completely hidden hunter. The sheet is 332 x 464 game units
 // and extends 329.5 units above its feet. Allow for shake and zoom.
 field=edit(field,'    if(boss){\n      if(!boss.dead)shadow',`    const inFrame=boss&&(!flat||(
     boss.x>left-203&&boss.x<left+w+203&&boss.y>top-174&&boss.y<top+h+370))
    if(inFrame){
      if(!boss.dead)shadow`)
 field=edit(field,'        drawActor(c,api,-2,boss.x,boss.y,boss.dead,1,behind?p:null)',
   '        if(!(!behind&&op(c.ref,58,-2,boss.dead,boss.x,boss.y,0,boss.life,g.serial,+!!(boss.burn||boss.prey!==-3||boss.wind))))drawActor(c,api,-2,boss.x,boss.y,boss.dead,1,behind?p:null)')
 field=edit(field,'if(dim>0&&boss&&!boss.dead)','if(dim>0&&inFrame&&!boss.dead)')
 // The web painter needs the rider sheet as a mask if a hunter
 // overlaps him. Otherwise draw the original strokes at their final size.
 field=edit(field,'    if(inFrame){','    let needRiderMask=false; if(inFrame){')
 field=edit(field,'      layer.push([depth,()=>{','      needRiderMask=behind;layer.push([depth,()=>{')
 const rider='drawActor(c,api,-1,p.x,p.y,feeding?0:p.down,1.11+.09*p.hit/.4)'
 field=edit(field,rider,'(!needRiderMask&&op(c.ref,58,-1,feeding?0:p.down,p.x,p.y,0,1.11+.09*p.hit/.4,g.serial))||'+rider)
 // Each engraving is deterministic. A shift of eight game units changes
 // the tip of a stone by at most 0.28 pixel. Keep its flame live.
 field=edit(field,'if(!visible(a.x,a.y,125))continue',`if(!visible(a.x,a.y,125))continue
      if(flat&&(a.x<left-54||a.x>left+w+54||a.y<top-24||a.y>top+h+104))continue`)
 field=edit(field,'        stone(c,g,a);c.globalAlpha=1',`
        const idx='grave'+a.x+','+a.y+','+a.r+','+a.k
        let s=shade[idx]
        if(!s||abs(p.x-s.ox)>8||abs(p.y-s.oy)>8){
          s??=paper(116,128,2)
          s.clearRect(0,0,116,128)
          s.save();s.translate(58-a.x,104-a.y)
          stone(s,g,a);s.restore();op(s.ref,52)
          s.ox=p.x;s.oy=p.y;shade[idx]=s
        }
        c.drawImage(s.canvas,a.x-58,a.y-104,116,128)
        if(a.k===3)stoneFlame(c,g,a)
        c.globalAlpha=1`)
 field=edit(field,'shadow,stone,graveSoil','shadow,stone,stoneFlame,graveSoil')
 field=edit(field,"if(p.hit>.015){c.fillStyle='rgba(110,8,20,'+p.hit*.7+')';c.fillRect(0,0,w,h)}",
  'if(p.hit>.015)op(c.ref,51,p.hit*.7,1)')
 const tint='!__PRINT__&&!g.nightmare&&dark>.2'
 field=edit(field,'    veil.putImageData(new ImageData(__PRINT__?stainLight(light):light,nx,ny),0,0)',
  '    if(flat)op(veil.ref,57,light.buffer,'+tint+'?(dark-.2)*.044:0);else veil.putImageData(new ImageData(__PRINT__?stainLight(light):light,nx,ny),0,0)')
 field=edit(field,'if('+tint+'){','if('+tint+'&&!flat){')
 if(process.env.MARKS){
  for(const [i,pos] of ['const step=limited','for(const a of g.graves){','fragments(c,g,drawActor,visible,layer)','cases(c,g,visible,layer)','if(flat){layer.sort','for(const b of g.birds)','const ptr=api.lightmap','if(!__PRINT__&&!g.nightmare&&dark>.2&&!flat)','exposure(c,g,reduced)','effectScreen(c,g,w,h,shade,reduced)','if(!p.down){coat'].entries())
   field=edit(field,'    '+pos,'    op(c.ref,60,'+i+');'+pos)
 }
 // Expand the region queried from the world, including animated lights
 // and the fallback painter for fire. Zoom and shake pivot at the rider.
 field=edit(field,'export function fieldArt(w,h){','export function fieldArt(w,h){const bleed='+bleed+', fullHeight=h+bleed')
 field=edit(field,'ny=Math.ceil((h+66)/pitch)','ny=Math.ceil((fullHeight+66)/pitch)')
 field=edit(field,'top=cam.y-h/2','top=cam.y-h/2-bleed')
 field=edit(field,'c.translate(-left,-top)','c.translate(-left,-top-bleed)')
 field=field.replaceAll('top+h','top+fullHeight').replaceAll('left,top,w,h','left,top,w,fullHeight')
 field=edit(field,"c.fillStyle='rgba(9,9,11,'+fade+')';c.fillRect(0,0,w,h)",
  "c.fillStyle='rgba(9,9,11,'+fade+')';c.fillRect(0,-bleed,w,fullHeight)")
 return field
}
exports.night=function(source){
 const fire=cut(source,'      oval(c,W,x+17,y-15','\n    }\n  }else{\n    const h=k===0')
 return edit(source,fire,'')+'\nexport function stoneFlame(c,g,{x,y}){const t=g.time;\n'+fire+'\n}\n'
}
exports.packet=function(game){
 const lists=cut(game,"    for(const key of ['stains','prints'])","    list('scars'")
 return edit(game,lists,
  '    g.effects=data.buffer;g.stainsAt=i;i+=1+5*data[i];i+=1+5*data[i];g.dropsAt=i;i+=1+7*data[i];g.scarsAt=i\n')
}
exports.brass=function(s){
 s=edit(s,'    c.globalAlpha=alpha*.68',`
    if(w===1&&op(c.ref,62,x,y,angle,alpha,q.length*(.77+.23*Math.abs(shine)),shine))continue
    c.globalAlpha=alpha*.68`)
 return edit(s,cut(s,'    const draw=()=>{','    if(z>1)layer.push'),
  '    const draw=()=>op(c.ref,59,x,y,z,angle,alpha,q.length*(.77+.23*Math.abs(shine)),shine,+(t<q.flight))\n')
}
exports.effects=function(){
 return "export function bleeds(){const stamps=Array.from({length:9},(_,i)=>stock('stamp'+i).getContext().ref);return (c,g)=>op(c.ref,48,g.effects,g.stainsAt,...stamps)}\nexport function spray(c,g){op(c.ref,49,g.effects,g.dropsAt)}"
}
