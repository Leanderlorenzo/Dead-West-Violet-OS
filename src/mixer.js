export function track(){
 let on=true,wind=0
 const recent={},last={}
 function cue(name,volume=1,pan=0,pitch=1,kind=0,slot=-1){
  if(!on)return
  if(name==='fire7')name='roar'
  if(name==='fire8')name='boom'
  if(name==='load8'||name==='set8')name=name.slice(0,-1)+'3'
  if(name==='gulpSip')name='gulp'
  const list=times[name]
  if(!list)return
  const t=performance.now(),floor=['wet','hit'].includes(name)?76:name==='case'?74:name==='skitter'?128:name==='trot'?109:39
  if(t-(recent[name]??-999)<floor)return
  recent[name]=t
  const specific=kind>=3&&kind<=9&&['warning','howl','angry','die'].includes(name)
  const count=specific?list.length/7:list.length,key=specific?name+kind:name
  const prev=last[key],next=prev===undefined?Math.floor(Math.random()*count):(prev+1+Math.floor(Math.random()*Math.max(1,count-1)))%count
  last[key]=next
  const i=(specific?(kind-3)*count:0)+next
  const [start,duration]=list[i],gun=name.startsWith('fire')?+name.slice(4):-1
  const rate=pitch*(.964+.072*Math.random())*([.973,.84,1.156,.94,.911,i%2?.931:.996,1.07][gun]??1)
  const level=volume*(['skitter','trot'].includes(name)?.79:([.97,.81,.89,.86,.92,.88,.85][gun]??1))
  hear(start,duration,rate,level)
  if(gun===6)hear(times.rotor[0][0],.18,.97,.32)
 }
 return {cue,enable(v){on=v;hear(-1,v?wind:0)},unlock(){},wind(v){wind=v;hear(-1,on?v:0)},night(v){if(on)hear(-2,v)},quiet(){wind=0;hear(-1,0)},close(){hear(-1,0)}}
}
