const window=globalThis,parent=window,console={error:err=>logError(String(err)+' '+err?.stack)}
const performance={now:clockMs},matchMedia=()=>({matches:false}),listeners={}
let callback
const requestAnimationFrame=fn=>{callback=fn;return 1},cancelAnimationFrame=()=>{callback=null}
const localStorage={getItem:readPrefs,setItem:(k,v)=>savePrefs(v)}
class Event{constructor(type){this.type=type}}
class ResizeObserver{observe(){} disconnect(){}}
window.addEventListener=(k,f)=>listeners[k]=f
window.removeEventListener=k=>delete listeners[k]
class Node{
 constructor(){this.style={};this.dataset={};this.clientWidth=360;this.clientHeight=764}
 append(){}replaceChildren(){}dispatchEvent(){}setAttribute(){}focus(){}setPointerCapture(){}
 getBoundingClientRect(){return {left:0,top:0,width:360,height:764}}
}
class ImageData{
 constructor(data,w,h){this.data=data;this.width=w;this.height=h}
}
class Canvas extends Node {
 constructor(){super();this._w=300;this._h=150}
 get width(){return this._w} set width(v){this._w=v|0;if(this.ctx)this.ctx.resize()}
 get height(){return this._h} set height(v){this._h=v|0;if(this.ctx)this.ctx.resize()}
 getContext(){return this.ctx??=new Context(this)}
}
const document={createElement:t=>t==='canvas'?new Canvas():new Node(),hidden:false,addEventListener:window.addEventListener,removeEventListener:window.removeEventListener}
function stock(id){
 const arr=imageAsset(tex[id]),c=new Canvas()
 c.width=arr[0];c.height=arr[1];c.getContext().ref=arr[2];return c
}
function paperNative(w,h,color){
 const c=new Canvas();c.width=w;c.height=h;const ctx=c.getContext()
 ctx.fillStyle=color;ctx.fillRect(0,0,w,h);return c
}
class Gradient{
 constructor(coords){this.v=coords;this.stops=[]}
 addColorStop(t,x){this.stops.push(t,x)}
}
class Context{
 constructor(c){this.canvas=c;this.resize()}
 resize(){this.ref=makeSurface(this.canvas.width,this.canvas.height);this.alpha=1;this.fillStyle=this.strokeStyle='#000';this.stack=[]}
 save(){this.stack.push([this.fillStyle,this.strokeStyle,this.alpha]);op(this.ref,0)}
 restore(){if(this.stack.length){[this.fillStyle,this.strokeStyle,this.alpha]=this.stack.pop();op(this.ref,1)}}
 beginPath(){op(this.ref,2)}
 closePath(){op(this.ref,3)}
 moveTo(x,y){op(this.ref,4,x,y)}
 lineTo(x,y){op(this.ref,5,x,y)}
 quadraticCurveTo(...v){op(this.ref,6,...v)}
 bezierCurveTo(...v){op(this.ref,7,...v)}
 clip(){op(this.ref,8)}
 ellipse(x,y,rx,ry,r){op(this.ref,9,x,y,rx,ry,r)}
 arc(x,y,r,a,b,ccw=false){op(this.ref,10,x,y,r,a,b,+ccw)}
 rect(...v){op(this.ref,11,...v)}
 translate(x,y){op(this.ref,12,x,y)}
 rotate(r){op(this.ref,13,r)}
 scale(x,y){op(this.ref,14,x,y)}
 setTransform(...v){op(this.ref,15,...v)}
 resetTransform(){op(this.ref,16)}
 transform(...v){op(this.ref,17,...v)}
 set lineCap(v){op(this.ref,18,v==='round'?1:v==='square'?2:0)}
 set lineJoin(v){op(this.ref,19,v==='round'?1:v==='bevel'?2:0)}
 set lineWidth(v){op(this.ref,20,v)}
 set globalAlpha(v){if(Number.isFinite(v)){this.alpha=Math.max(0,Math.min(1,v));op(this.ref,21,this.alpha)}}
 get globalAlpha(){return this.alpha}
 set globalCompositeOperation(v){op(this.ref,22,({'source-in':5,'source-atop':9,'destination-out':8,'source-over':3})[v]??3)}
 paint(v){
  if(typeof v==='string')op(this.ref,23,v)
  else if(v.pattern)op(this.ref,24,v.pattern)
  else op(this.ref,v.v.length===4?25:26,...v.v,...v.stops)
 }
 createPattern(c){return {pattern:c.getContext().ref}}
 createLinearGradient(...args){return new Gradient(args)}
 createRadialGradient(...args){return new Gradient(args)}
 fill(){this.paint(this.fillStyle);op(this.ref,27)}
 stroke(){this.paint(this.strokeStyle);op(this.ref,28)}
 fillRect(...v){this.paint(this.fillStyle);op(this.ref,29,...v)}
 clearRect(...v){op(this.ref,30,...v)}
 drawImage(c,x,y,w,h,u,v,r,s){
  const ref=c.getContext().ref
  if(u===undefined)op(this.ref,31,ref,0,0,c.width,c.height,x,y,w??c.width,h??c.height)
  else op(this.ref,31,ref,x,y,w,h,u,v,r,s)
 }
 createImageData(w,h){return new ImageData(new Uint8ClampedArray(w*h*4),w,h)}
 putImageData(img,x,y,sheet=0){op(this.ref,32,img.data.buffer,img.width,img.height,x,y,img.data.byteOffset,sheet)}
 getImageData(x,y,w,h){const img=this.createImageData(w,h);op(this.ref,33,img.data.buffer,w,h,x,y,0);return img}
}
const gameEngine={}
for(const [i,n] of engineNames.entries())gameEngine[n]=(...a)=>runEngine(i,...a)
function stepFrame(time){const fn=callback;callback=null;if(fn)fn(time)}
function touchGame(e,x,y){
 const c=globalThis.playCanvas
 if(!c)return
 c[['','onpointerdown','onpointermove','onpointerup'][e]]({isPrimary:true,button:0,preventDefault(){},pointerId:1,pointerType:'touch',clientX:x,clientY:y})
}
function loseFocus(){listeners.blur?.()}
function state(){return JSON.stringify(sceneInfo.dataset)}

