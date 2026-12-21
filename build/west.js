const tex={"buttons":0,"title":1,"menuPaper":2,"char68":3,"char69":4,"char65":5,"char87":6,"char83":7,"char84":8,"char48":9,"char49":10,"char50":11,"char51":12,"char52":13,"char53":14,"char54":15,"char55":16,"char56":17,"char57":18,"char66":19,"char67":20,"char70":21,"char71":22,"char72":23,"char73":24,"char74":25,"char75":26,"char76":27,"char77":28,"char78":29,"char79":30,"char80":31,"char81":32,"char82":33,"char85":34,"char86":35,"char88":36,"char89":37,"char90":38,"char37":39,"char47":40,"char45":41,"char43":42,"stamp0":43,"stamp1":44,"stamp2":45,"stamp3":46,"stamp4":47,"stamp5":48,"stamp6":49,"stamp7":50,"stamp8":51,"brush0":52,"brush1":53,"brush2":54,"brush3":55,"brush4":56,"brush5":57,"brush6":58,"brush7":59,"brush8":60,"brush9":61,"brush10":62,"brush11":63,"brush12":64,"brush13":65,"brush14":66,"brush15":67,"brush16":68,"brush17":69,"brush18":70,"brush19":71,"brush20":72,"brush21":73,"brush22":74,"brush23":75,"brush24":76,"brush25":77,"brush26":78,"brush27":79,"brush28":80,"brush29":81,"brush30":82,"brush31":83,"brush32":84,"brush33":85,"brush34":86,"brush35":87,"brush36":88,"brush37":89,"brush38":90,"brush39":91,"brush40":92,"veilBase":93,"veilInk":94,"ridgeBase":95,"ridgeInk":96};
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


(() => {
  // dead-west/web/lettering.js
  var edition = "veil";
  var plate = stock("menuPaper");
  var ridgePlate = null;
  var buttons = stock("buttons");
  function loadLettering() {
    return Promise.resolve();
  }
  function surface(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d", { willReadFrequently: true });
  }
  var ice = false ? "#f7f0df" : "#f6f6f6";
  var coal = "#141315";
  var red = false ? "#dc6249" : "#fff";
  var atlas = /* @__PURE__ */ new Map();
  for (const k of Object.keys(tex)) if (k.startsWith("char")) atlas.set(String.fromCharCode(+k.slice(4)), stock(k));
  function signature() {
    const ink = stock("title"), draw = surface(1100, 810);
    return (c, x, y, width, t) => {
      let h = width * 810 / 1100;
      if (t < 2.675) op(draw.ref, 40, ink.getContext("2d").ref, t);
      c.drawImage(t < 2.675 ? draw.canvas : ink, x - width / 2, y - h / 2, width, h);
    };
  }
  var units = (l) => l === " " ? 0.32 : "IWMT1/".includes(l) ? { I: 0.16, W: 0.64, M: 0.62, T: 0.47, 1: 0.31, "/": 0.32 }[l] : 0.455;
  var cache = /* @__PURE__ */ new Map();
  function write(c, txt, x, y, h, tint = ice, max7 = 350, gap = 0.084) {
    const key = [txt, h, tint, max7, gap].join(";");
    let photo = cache.get(key);
    if (!photo) {
      const chars = Array.from(String(txt).toUpperCase()), len = chars.reduce((a, k) => a + units(k) + gap, -gap);
      const span = Math.min(len * h, max7);
      const s = surface(Math.ceil(span * 3 + 6), Math.ceil(h * 3.48 + 4));
      s.translate(3, s.canvas.height * 0.5);
      s.scale(span * 3 / len, h * 3);
      for (let i = 0; i < chars.length; i++) {
        const k = chars[i], w = units(k), glyph = atlas.get(k);
        if (glyph) {
          const size = (k === "W" || k === "D" || k === "T" ? 1.127 : 0.96) + 0.053 * Math.sin(i * 2.24 + k.charCodeAt(0));
          s.drawImage(glyph, 0, -size / 2 + 0.018 * Math.cos(i * 8), w, size);
        }
        s.translate(w + gap, 0);
      }
      s.resetTransform();
      if (tint !== ice && tint !== "#f5f4f0") {
        s.globalCompositeOperation = "source-atop";
        s.fillStyle = tint;
        s.globalAlpha = 0.96;
        s.fillRect(0, 0, s.canvas.width, s.canvas.height);
      }
      photo = s.canvas;
      if (cache.size > 180) cache.delete(cache.keys().next().value);
      cache.set(key, photo);
    }
    c.drawImage(photo, x - photo.width / 6, y - photo.height / 6, photo.width / 3, photo.height / 3);
  }

  // dead-west/web/ink.js
  var K = "#09090b";
  var W = "#f5f4f0";
  var TAU = 2 * Math.PI;
  var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  function seed(n) {
    return () => {
      n = Math.imul(n, 1664525) + 1013904223 >>> 0;
      return n / 4294967296;
    };
  }
  function paper(w, h, scale = 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const c = canvas.getContext("2d");
    c.scale(scale, scale);
    c.lineCap = "round";
    c.lineJoin = "round";
    return c;
  }
  function line(c, v, w, ...a) {
    if (typeof v !== "string") return pathLine(c, v, w, ...a);
    c.strokeStyle = v;
    op(c.ref, 43, v, w, ...a);
  }
  function fill(c, v, ...a) {
    if (typeof v !== "string") return pathFill(c, v, ...a);
    c.fillStyle = v;
    op(c.ref, 44, v, ...a);
  }
  function oval(c, v, x, y, w, h = w, r = 0) {
    if (typeof v !== "string") return pathOval(c, v, x, y, w, h, r);
    c.fillStyle = v;
    op(c.ref, 42, v, x, y, w, h, r);
  }
  function stroke(c, v, x, y, X, Y, a, b) {
    if (typeof v !== "string") return pathStroke(c, v, x, y, X, Y, a, b);
    c.fillStyle = v;
    op(c.ref, 41, v, x, y, X, Y, a, b);
  }
  function pathLine(c, color, width, ...pts) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  }
  function pathFill(c, color, ...pts) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fill();
  }
  function pathOval(c, color, x, y, w, h = w, r = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(w), Math.abs(h), r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function pathStroke(c, ink, x, y, X, Y, a, b) {
    const dx = X - x, dy = Y - y, h = Math.hypot(dx, dy) || 1, p = dy / h, q = -dx / h;
    fill(c, ink, x + p * a, y + q * a, X + p * b, Y + q * b, X - p * b, Y - q * b, x - p * a, y - q * a);
  }
  function mist(c, x, y, r, colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, s] of colors) g.addColorStop(at, s);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function grain() {
    const c = paper(342, 397), img = c.createImageData(342, 397), d = img.data, r = seed(46);
    for (let i = 0; i < d.length; i += 4) {
      const v = r() < 0.49 ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = r() ** 1.6 * 44;
    }
    c.putImageData(img, 0, 0);
    for (let i = 0; i < 130; i++) {
      let x = r() * 342, y = r() * 397;
      line(c, r() < 0.5 ? "#0002" : "#fff2", 0.4 + r(), x, y, x + r() * 7, y + r() * 3);
    }
    return c.canvas;
  }
  function texture(c, noise, w, h, t, alpha = 0.82, native = false) {
    c.save();
    c.globalAlpha = alpha;
    if (native) {
      c.restore();
      op(c.ref, 50, noise.getContext().ref, (t * 9 | 0) * 71 % 342, (t * 9 | 0) * 47 % 397);
      return;
    } else c.scale(0.79, 0.79);
    const x = (t * 9 | 0) * 71 % 342, y = (t * 9 | 0) * 47 % 397;
    c.translate(-x, -y);
    c.fillStyle = c.createPattern(noise, "repeat");
    c.fillRect(x, y, native ? c.canvas.width : w / 0.79, native ? c.canvas.height : h / 0.79);
    c.restore();
  }

  // dead-west/web/widow.js
  var { cos, sin, PI, exp, hypot, min, max } = Math;
  var beat = (t, at, d) => exp(-(((t - at) / d) ** 2));
  function part(source, pts) {
    const xs = pts.filter((_, i) => i % 2 === 0), ys = pts.filter((_, i) => i % 2);
    const x = Math.floor(min(...xs)), y = Math.floor(min(...ys)), s = paper(Math.ceil(max(...xs)) - x, Math.ceil(max(...ys)) - y, 2);
    s.translate(-x, -y);
    s.beginPath();
    for (let i = 0; i < pts.length; i += 2) s.lineTo(pts[i], pts[i + 1]);
    s.closePath();
    s.clip();
    s.drawImage(source, 0, 0, 380, 800);
    return (c) => c.drawImage(s.canvas, x, y, s.canvas.width / 2, s.canvas.height / 2);
  }
  function hinge(c, art, x, y, a) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.translate(-x, -y);
    art(c);
    c.restore();
  }
  function limb(source, [x, y], [u, v], r) {
    const L = hypot(u - x, v - y), a = (u - x) / L, b = (v - y) / L, over = min(3, r * 0.52);
    const pair = (x2, y2, q) => [x2 + a * q + b * r, y2 + b * q - a * r, x2 + a * q - b * r, y2 + b * q + a * r];
    const [m, n, j, k] = pair(u, v, over);
    const art = part(source, [...pair(x, y, -over), j, k, m, n]);
    return (c, [X, Y], [U, V]) => {
      const angle = Math.atan2(V - Y, U - X) - Math.atan2(b, a);
      c.save();
      c.translate(X, Y);
      c.rotate(angle);
      const delta = hypot(U - X, V - Y) / L - 1;
      c.transform(1 + a * a * delta, b * a * delta, a * b * delta, 1 + b * b * delta, 0, 0);
      c.translate(-x, -y);
      art(c);
      c.restore();
    };
  }
  function ridge(base, ink) {
    const body = part(ink, [126, 362, 130, 337, 165, 303, 222, 310, 238, 352, 233, 370, 229, 386, 214, 394, 183, 397, 159, 386, 132, 378]);
    const head = part(ink, [207, 355, 236, 362, 246, 371, 246, 382, 250, 386, 231, 388, 214, 395]);
    const jawL = part(ink, [228, 384, 237, 383, 240, 402, 228, 398]);
    const jawR = part(ink, [237, 380, 253, 383, 252, 401, 242, 399, 240, 386]);
    const chains = [
      [[140, 372], [132, 454], [119, 505], [117, 536]],
      [[169, 379], [162, 456], [154, 510], [153, 534]],
      [[200, 387], [198, 454], [205, 504], [207, 534]],
      [[219, 381], [224, 441], [228, 501], [232, 535]],
      [[234, 371], [257, 350], [272, 436], [277, 492], [283, 541]]
    ];
    const stems = chains.map((p, i) => p.slice(1).map((pt, j) => limb(ink, p[j], pt, i === 4 && j < 2 ? 7 : 5.4)));
    return (c, t) => {
      c.drawImage(base, 0, 0, 380, 800);
      const phase = t % 9, look = beat(phase, 3.72, 0.45) + 0.55 * beat(phase, 6.98, 0.89);
      const dx = 4.6 * sin(t * 1.02) + 3.6 * look, dy = 3.3 * sin(t * 1.52) + 3.6 * look;
      const angle = 0.052 * sin(t * 1.26) + 0.085 * look;
      const hx = dx + 52 * (cos(angle) - 1) - 13 * sin(angle), hy = dy + 52 * sin(angle) + 13 * (cos(angle) - 1);
      chains.forEach((p, i) => {
        const lift = beat(phase, 1.65 + i * 0.36, 0.23);
        const m = p.map(([x, y], j) => {
          const s = (p.at(-1)[1] - y) / (p.at(-1)[1] - p[0][1]);
          const bend = (j === 1 ? 1 : j === 2 ? 0.56 : 0) * (3.8 * sin(t * 1.57 - i) + lift * 7);
          return [x + dx * s - (y - 355) * angle * s + bend, y + dy * s + (x - 180) * angle * s - 1.25 * Math.abs(bend)];
        });
        stems[i].forEach((f, j) => f(c, m[j], m[j + 1]));
      });
      c.save();
      c.translate(dx, dy);
      hinge(c, body, 180, 355, angle);
      c.restore();
      c.save();
      c.translate(hx, hy);
      c.translate(226, 370);
      c.rotate(angle * 1.38);
      c.translate(-226, -370);
      const gape = 0.09 + 0.3 * look + 0.07 * sin(t * 4.7);
      hinge(c, jawL, 234, 386, gape);
      hinge(c, jawR, 242, 386, -gape);
      head(c);
      c.restore();
    };
  }
  function overhead(base, ink, moon) {
    const [px, py] = moon ? [202, 391] : [199, 270];
    const eyes = moon ? [[190.7, 430.4, 8], [210.5, 428.4, 8]] : [[192.9, 296.3, 5.3], [211.45, 297, 5.3]];
    const pupils = eyes.map(([x, y, r]) => part(ink, Array.from({ length: 24 }, (_, i) => [x + r * 0.84 * cos(i * PI / 12), y + r * 0.84 * sin(i * PI / 12)]).flat()));
    const body = ink.getContext("2d");
    for (const [x, y, r] of eyes) body.drawImage(ink, (x - r) * 2, (y - r - 15) * 2, 4 * r, 4 * r, (x - r) * 2, (y - r) * 2, 4 * r, 4 * r);
    const face = part(ink, moon ? [175, 375, 223, 375, 231, 399, 245, 421, 236, 440, 229, 447, 215, 449, 193, 451, 175, 445, 162, 428, 168, 403] : [156, 248, 217, 248, 225, 285, 219, 304, 216, 310, 206, 311, 197, 312, 187, 310, 171, 300, 153, 285]);
    const fangs = moon ? [
      [191, 444, 1, [182, 437, 201, 443, 200, 477, 182, 484, 179, 461]],
      [221, 445, -1, [214, 441, 229, 439, 233, 469, 215, 487, 211, 479]],
      [236, 433, -0.82, [231, 428, 250, 428, 252, 477, 237, 478, 235, 446, 230, 439]],
      [180, 439, 0.77, [171, 433, 183, 434, 183, 459, 171, 459]]
    ] : [
      [190, 306, 1, [181, 301, 201, 301, 202, 329, 181, 326]],
      [212, 306, -1, [202, 300, 221, 301, 220, 327, 204, 330]]
    ];
    const jaws = fangs.map(([x, y, d, shape]) => [x, y, d, part(ink, shape)]);
    const bends = moon ? [[42, 129, 402, 460, 546], [289, 361, 404, 497, 585]] : [[19, 103, 261, 411, 552], [229, 292, 308, 423, 551], [296, 380, 258, 392, 621]];
    return (c, t) => {
      c.drawImage(base, 0, 0, 380, 800);
      const q = t % 8.92, shift = beat(q, 3.41, 0.55) + 0.63 * beat(q, 6.68, 0.34);
      const sway = sin(t * 0.94), breath = sin(t * 1.65);
      const x = 3.5 * sway - 3.5 * shift, y = 3 * breath + (moon ? 11 : 8) * shift;
      bends.forEach(([l, r, top, joint, end], k) => {
        const bend = sin(t * 1.38 + k * 2) + 1.6 * beat(q, 2.1 + k * 0.39, 0.32);
        const dx = bend * (moon ? 1.45 : 2.8);
        for (const [a, b, offset, slope] of [[top, joint, 0, dx / (joint - top)], [joint, end, dx, -dx / (end - joint)]]) {
          c.save();
          c.translate(l + offset, a);
          c.transform(1, 0, slope, 1, 0, 0);
          c.drawImage(base, l * 2, a * 2, (r - l) * 2, (b - a) * 2, 0, 0, r - l, b - a);
          c.restore();
        }
      });
      if (moon) {
        c.save();
        c.beginPath();
        c.moveTo(168, 389);
        c.quadraticCurveTo(192, 395, 234, 388);
        c.quadraticCurveTo(229, 399, 225 + x, 413 + y);
        c.lineTo(176 + x, 413 + y);
        c.closePath();
        c.clip();
        c.drawImage(base, 319, 714, 140, 66, 167, 385, 70, 44);
        c.restore();
      }
      c.save();
      c.translate(px + x, py + y);
      c.rotate(sway * 0.069 + 0.13 * shift - 0.095 * beat(q, 5.09, 0.31));
      c.translate(-px, -py);
      const gape = 0.041 + 0.042 * sin(t * 3.75) + 0.29 * shift + 0.14 * beat(q, 4.18, 0.09);
      for (const [a, b, d, f] of jaws) hinge(c, f, a, b, d * gape);
      face(c);
      eyes.forEach(([a, b], i) => {
        const blink = 1 - 0.985 * beat(q, 1.84 + i * 0.028, 0.085) - 0.965 * beat(q, 5.84, 0.112);
        c.save();
        c.translate(a, b);
        c.scale(1, blink);
        c.translate(-a, -b);
        pupils[i](c);
        c.restore();
      });
      c.restore();
    };
  }
  function puppet(edition2) {
    const a = stock(edition2 + "Base"), b = stock(edition2 + "Ink");
    return edition2 === "ridge" ? ridge(a, b) : overhead(a, b, false);
  }

  // dead-west/web/brass.js
  function eject(g, x, y, mx, my) {
    const slot = g.player.slot;
    if (slot >= 7) return;
    const n = ++g.ejected, r = seed(Math.imul(n, 2654435769));
    const hand = slot === 5 ? n % 2 ? 1 : -1 : mx < 0 ? -1 : 1;
    const h = g.player.pony ? 42 : 26;
    const height = Math.max(13, Math.min(h + 12, 0.53 * h - 0.47 * my));
    const a = -hand * (65 + 48 * r()), b = (r() - 0.36) * 54;
    const v = 74 + r() * 43, gravity = 765, arrival = Math.sqrt(v * v + 2 * gravity * height);
    const flight = (v + arrival) / gravity;
    const rebound = arrival * (0.32 + 0.075 * r());
    const hop = 2 * rebound / gravity;
    const tAngle = r() * 3, spin = hand * (19 + 15 * r());
    g.cases.push({
      x: x + mx * 0.48,
      y,
      height,
      gravity,
      flight,
      hop,
      rebound,
      v,
      a,
      b,
      tAngle,
      spin,
      stamp: g.time,
      length: slot === 3 ? 1.28 : slot === 6 ? 0.82 : 1,
      rate: 0.88 + 0.19 * r(),
      stage: 0
    });
    if (g.cases.length > 48) g.cases.shift();
  }
  function settle(g, play) {
    while (g.cases.length && g.time - g.cases[0].stamp > 5.2) g.cases.shift();
    for (const q of g.cases) {
      if (q.stage === 3) continue;
      const t = g.time - q.stamp, after = t - q.flight;
      const next = after < 0 ? 0 : after < q.hop ? 1 : after < q.hop * 1.39 ? 2 : 3;
      if (next > q.stage && next < 3) {
        const pan = (q.x + q.a * q.flight - g.player.x) / 142;
        play("case", (next === 1 ? 0.235 : 0.085) * (q.length < 1 ? 0.58 : 1), pan, q.rate * (next === 2 ? 1.14 : 1));
      }
      q.stage = next;
    }
  }
  function cases(c, g, visible, layer) {
    for (const q of g.cases) {
      const t = g.time - q.stamp, f = Math.min(t, q.flight);
      const u = clamp((t - f) / q.hop), w = clamp((t - f - q.hop) / (0.39 * q.hop));
      const dx = f + q.hop * (0.61 * u + 0.13 * w);
      const x = q.x + dx * q.a, y = q.y + dx * q.b;
      if (!visible(x, y, 70)) continue;
      const z = Math.max(0, q.height + q.v * f - 0.5 * q.gravity * f * f) + q.rebound * q.hop * (u * (1 - u) + 0.1521 * w * (1 - w));
      const angle = q.tAngle + dx * q.spin, shine = Math.sin(angle * 1.93);
      const alpha = clamp((5.2 - t) / 1.65) * (t < 0.83 ? 1 : 0.69);
      if (w === 1 && op(c.ref, 62, x, y, angle, alpha, q.length * (0.77 + 0.23 * Math.abs(shine)), shine)) continue;
      c.globalAlpha = alpha * 0.68;
      stroke(c, "#140f1694", x - 3, y + 1, x + 4.8, y, 0.82, 0.14);
      c.globalAlpha = 1;
      const draw = () => op(c.ref, 59, x, y, z, angle, alpha, q.length * (0.77 + 0.23 * Math.abs(shine)), shine, +(t < q.flight));
      if (z > 1) layer.push([y + 24, draw]);
      else draw();
    }
  }

  // dead-west/web/figures.js
  function prepare() {
    return Promise.resolve();
  }
  function actors(seed2) {
    const api = gameEngine;
    api.begin(seed2);
    const read2 = (offset, n) => new Float32Array(offset, 0, n);
    return {
      api,
      move: (...args) => read2(api.chase(...args), 6),
      fire: (gap) => read2(api.fire(gap), 2)
    };
  }
  var hunterSheet = [664, 928, 659];
  function painter() {
    let rider;
    function layer(w, h, base) {
      const surface3 = document.createElement("canvas");
      surface3.width = w;
      surface3.height = h;
      const ctx = surface3.getContext("2d");
      let pixels;
      let complete = false;
      return (c, api, id, x, y, age, scale, behind, underpaint) => {
        if (id > -10 || !complete) {
          const ptr = api.frame(id, age);
          pixels = new ImageData(new Uint8ClampedArray(ptr, 0, w * h * 4), w, h);
          ctx.putImageData(pixels, 0, 0, 1);
          complete = true;
        }
        if (id === -1) rider = { surface: surface3, scale };
        if (behind && rider) {
          const s = rider.scale;
          const x0 = Math.round(w * 0.5 + (behind.x - x) * 2 - 216 * s);
          const y0 = Math.round(base + (behind.y - y) * 2 - 261 * s);
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          const pass = (u, v) => ctx.drawImage(rider.surface, x0 + u, y0 + v, 432 * s, 404 * s);
          ctx.globalAlpha = 0.35;
          pass(3, 0);
          pass(-3, 0);
          pass(0, -3);
          pass(0, 3);
          ctx.globalAlpha = 0.61;
          pass(0, 0);
          ctx.restore();
        }
        if (underpaint) underpaint(pixels.data, w, base);
        c.drawImage(surface3, x - w * scale / 4, y - base * scale / 2, w * scale / 2, h * scale / 2);
      };
    }
    const people = /* @__PURE__ */ new Map(), hero = layer(432, 404, 261);
    let hunter;
    function person(id) {
      if (!people.has(id)) people.set(id, layer(272, 288, 171));
      return people.get(id);
    }
    return (c, api, id, x, y, age = 0, scale = 1, behind = null, underpaint = null) => (id === -2 ? hunter ?? (hunter = layer(...hunterSheet)) : id === -1 ? hero : person(id))(c, api, id, x, y, age, scale, behind, underpaint);
  }

  // dead-west/web/game.js
  var { sin: sin2, cos: cos2, hypot: hypot2, abs, max: max2, min: min2 } = Math;
  var switchWidth = (w) => min2(84, Math.floor(w * 0.205));
  var XSTEP = 536;
  var YSTEP = 284;
  function pole(i, j) {
    return {
      x: i * XSTEP - 121 + sin2(j * 1.37 + i * 4) * 39 + sin2(j * 0.49 + i) * 21,
      y: j * YSTEP - 55 + sin2(i * 2.7) * 33 + sin2(i * 0.72 + j * 2.38) * 39,
      height: 380 + 24 * cos2(i * 44 + j * 1.91) + 18 * sin2(i + 7 * j)
    };
  }
  var names = ["MAGNUM", "TOMMY GUN", "R5", "BLUNDERBUSS", "BAR", "TWIN REVOLVERS", "MINIGUN", "FLAMETHROWER", "ROCKET LAUNCHER"];
  var nextSlot = (slot, dir) => (slot + dir + names.length) % names.length;
  var sounds = [
    "",
    "hit",
    "drop",
    "land",
    "trot",
    "cry",
    "",
    "",
    "click",
    "damage",
    "clear",
    "gift",
    "fail",
    "call",
    "hoof",
    "crit",
    "warning",
    "skitter",
    "howl",
    "wet",
    "angry",
    "gulp",
    "die",
    "crash",
    ...["fire", "load", "set"].flatMap((key) => names.slice(0, 8).map((_, i) => key + i)),
    "bundle",
    "ember",
    "bottle",
    "lob",
    "boom",
    "gulpSip",
    "scald",
    "flareCry",
    "brushFire",
    "snarl"
  ];
  var states = ["title", "play", "pause", "rack", "pick", "lost", "won"];
  var fullBeast = { left: -180, right: 180, top: -hunterSheet[2] / 2 - 14, bottom: 148 };
  var fullRunner = { left: -82, right: 82, top: -99, bottom: 74 };
  function flock(g, x, y) {
    const r = g.random;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const u = Math.round((x + 121) / XSTEP) + i, v = Math.round((y + 55) / YSTEP) + j;
      const o = pole(u, v), key = u + "," + v;
      if (hypot2(x - o.x, y - o.y) > 204 || g.flew.has(key)) continue;
      if (g.dark < 0.42) continue;
      g.flew.set(key, g.time);
      for (let k = 0; k < 2; k++) {
        const side = k === 0 ? -1 : 1;
        g.birds.push({
          x: o.x + (o.x - x) * 0.08 + side * 12,
          y: o.y - 148 + (o.y - y + 28.4) * 0.08,
          z: 0,
          phase: 2.4 * k,
          s: side * (42 + r() * 49),
          v: 52 + r() * 36,
          bat: true
        });
      }
    }
  }
  function session(play = () => {
  }) {
    const cast = actors(17), api = cast.api;
    const g = { cast, perks: [], offer: 0, viewWidth: 360, wake: [], cases: [], ejected: 0, random: seed(932), player: {}, cam: {}, time: 0, birds: [], flew: /* @__PURE__ */ new Map(), serial: 0 };
    const gravestones = new Float32Array(api.markers(), 0, 4 * api.count_markers());
    g.graves = [];
    for (let i = 0; i < gravestones.length; i += 4) {
      const [x, y, r, k] = gravestones.subarray(i, i + 4);
      g.graves.push({ x, y, r, k });
    }
    function sync() {
      const start = api.packet(), data = new Float32Array(start, 0);
      let i = 0;
      const n = () => data[i++];
      const list = (key, fn) => {
        const a = g[key] ?? (g[key] = []), length = n();
        for (let k = 0; k < length; k++) fn(a[k] ?? (a[k] = {}));
        a.length = length;
        g[key] = a;
      };
      const past = g.time, oldWave = g.wave, oldSip = g.sip;
      g.mode = states[n()];
      g.time = n();
      g.wave = n();
      if (g.mode === "pick") g.offer = Math.max(0, [1, 3, 6, 9].indexOf(g.wave)) * 3;
      if (oldWave !== g.wave || past > g.time) g.waveBegan = g.time;
      const p = g.player;
      p.x = n();
      p.y = n();
      g.cam.x = n();
      g.cam.y = n();
      p.hp = n();
      p.hit = n();
      p.down = n();
      p.pony = n();
      p.slot = n();
      p.ammo = n();
      p.shown = n();
      p.cap = n();
      p.spin = n();
      g.dark = n();
      g.shakeX = n();
      g.shakeY = n();
      g.earned = n();
      g.dead = n();
      g.taken = n();
      g.issued = n();
      g.night = n();
      g.eaten = n();
      g.arrival = n();
      g.nightmare = n();
      g.rest = n();
      g.aim = n();
      if (abs(cos2(g.aim)) > 0.175) g.hand = cos2(g.aim) < 0 ? -1 : 1;
      g.boss = n() ? { x: n(), y: n(), kind: n(), life: n(), dead: n(), prey: n(), age: n(), wind: n(), burn: n(), full: n(), rage: n(), backX: n(), backY: n() } : null;
      const previous = /* @__PURE__ */ new Map();
      for (const r of g.piles || []) if (r.bare || r.bounds)
        previous.set(r.born + "," + r.x + "," + r.y, { bare: r.bare, bounds: r.bounds });
      function remains(r, hunter) {
        const born = r.born;
        r.x = n();
        r.y = n();
        r.born = n();
        r.charred = !hunter && n() === 1;
        const old = hunter ? born === r.born ? r : null : previous.get(r.born + "," + r.x + "," + r.y);
        r.bounds = old?.bounds;
        const x = r.x - g.cam.x, y = r.y - g.cam.y, w = g.viewWidth * 0.5;
        const b = r.bounds || (hunter ? fullBeast : fullRunner);
        r.bare = !!old?.bare || x + b.right < -w || x + b.left > w || y + b.bottom < -400 || y + b.top > 400;
      }
      list("husks", (r) => remains(r, true));
      list("piles", (r) => remains(r, false));
      list("runners", (e) => {
        e.id = n();
        e.role = n();
        e.x = n();
        e.y = n();
        e.dead = n();
        e.hidden = n();
        e.wound = n();
        e.hits = n();
        e.since = n();
        e.burn = n();
      });
      list("remains", (v) => {
        v.part = n();
        v.role = n();
        v.age = n();
        v.flight = n();
        v.x = n();
        v.y = n();
        v.X = n();
        v.Y = n();
        v.angle = n();
        v.spin = n();
        v.bend = n();
      });
      list("traces", (b) => {
        b.x = n();
        b.y = n();
        b.dx = n();
        b.dy = n();
        b.mx = n();
        b.my = n();
        b.t = n();
        b.range = n();
        b.speed = n();
        b.hot = n();
        b.height = n();
        b.slot = n();
        b.burst = n();
      });
      const prevJet = g.jet, prior = g.jetTime, elapsed = max2(0, g.time - past);
      g.jet = n() ? { x: n(), y: n(), X: n(), Y: n(), age: n(), slot: p.slot } : null;
      const same = prevJet && g.jet && prevJet.slot === p.slot && (prevJet.age < 0.14 || g.jet.age >= prevJet.age);
      g.jetTime = g.jet ? same ? prior + elapsed : g.jet.age : 0;
      const wake = g.wake, jet = g.jet;
      if (p.down || past > g.time) wake.length = 0;
      while (wake.length && g.time - wake[0].t > 0.55) wake.shift();
      if (jet?.slot === 7 && jet.age < 0.109 && elapsed > 0 && (!wake.length || g.time - wake[wake.length - 1].t > 0.027)) {
        if (wake.length && g.time - wake[wake.length - 1].t > 0.24) wake.length = 0;
        wake.push({ ...jet, t: g.time, aim: g.aim });
      }
      g.effects = data.buffer;
      g.stainsAt = i;
      i += 1 + 5 * data[i];
      i += 1 + 5 * data[i];
      g.dropsAt = i;
      i += 1 + 7 * data[i];
      g.scarsAt = i;
      list("scars", (r) => {
        r.i = n();
        r.j = n();
        r.k = n();
        r.x = n();
        r.y = n();
        r.width = n();
        r.start = n();
        r.origin = n();
      });
      g.armed = n();
      g.rush = n();
      g.haze = n();
      g.find = n();
      g.notice = n();
      g.radius = n();
      g.sip = n();
      g.healed = n();
      if (oldSip > 0 && !g.sip && elapsed && !p.down) {
        const side = g.hand || 1;
        g.glass = { side, x: p.x + side * 22, y: p.y + 3, born: g.time, height: p.pony ? 62 : 36, landed: false };
      }
      if (g.glass) {
        const b = g.glass, age = g.time - b.born;
        if (!b.landed && age >= 0.43) {
          b.landed = true;
          play("case", 0.26, b.side * 0.24, 1.39);
        }
        if (age > 1.64) g.glass = null;
      }
      list("patches", (a) => {
        a.x = n();
        a.y = n();
        a.kind = n();
      });
      g.toss = n() ? { x: n(), y: n(), X: n(), Y: n(), u: n(), rest: n() } : null;
      g.blast = n() ? { x: n(), y: n(), t: n() } : null;
      list("flares", (a) => {
        a.x = n();
        a.y = n();
        a.t = n();
        a.radius = n();
      });
      for (let k = n(); k > 0; k--) {
        const index = n();
        if (index >= 82) {
          play(["fire8", "load8", "set8"][index - 82], n(), n(), n());
          continue;
        }
        if (index >= 58) {
          const impact = index - 58;
          play(["hit", "drop", "wet"][impact >> 3], n(), n(), n(), 0, impact % 8);
          continue;
        }
        play(sounds[index], n(), n(), n(), index >= 16 && index <= 23 || index === 55 || index === 57 ? g.boss?.kind : 0);
      }
      for (let k = n(); k > 0; k--) {
        const x = n(), y = n();
        const mx = n(), my = n();
        flock(g, x, y);
        eject(g, x, y, mx, my);
        if (g.rush > 0) g.snap = { t: g.time, x: x + mx, y: y + my, angle: g.aim };
      }
      settle(g, play);
      const dt = max2(0, g.time - past);
      for (const [key, t] of g.flew) if (g.time - t > 15) g.flew.delete(key);
      if (g.dark > 0.92 && g.time > g.nextBat) {
        const dir = g.random() < 0.5 ? -1 : 1;
        g.birds.push({ x: p.x - dir * 355, y: p.y - 152 - 53 * g.random(), z: 0, s: dir * 148, v: 15, phase: 1.2, bat: true });
        g.nextBat = g.time + 12 + g.random() * 15;
      }
      g.birds = g.birds.filter((b) => {
        b.z += dt;
        const lift = b.bat ? 1 : Math.min(1, b.z * 3);
        b.x += dt * b.s * lift;
        b.y += dt * (-b.v + (b.bat ? 96 * Math.sin(3.78 * b.z) : 21 * Math.sin(4 * b.z + b.phase)));
        return b.z < 5;
      });
      return g;
    }
    g.action = (k, seed2 = Date.now() >>> 0) => {
      const newRide = k === 1 && g.mode !== "won";
      if (newRide || k === 3) {
        g.glass = g.snap = g.jet = null;
        g.wake.length = g.husks.length = g.piles.length = 0;
      }
      if (newRide || k === 3) {
        g.cases.length = 0;
        g.ejected = 0;
      }
      if (newRide) {
        g.nextBat = 4.1;
        g.serial++;
        g.flew.clear();
        g.birds.length = 0;
      }
      if (newRide || k === 3) g.perks.length = 0;
      if (k === 4) g.returnTo = g.mode;
      if (g.mode === "pick" && k >= 10 && k <= 12) g.perks.push(g.offer + k - 10);
      api.command(k, seed2);
      return sync();
    };
    g.advance = (x, y, w, steps) => {
      g.viewWidth = w;
      api.advance(x, y, w, steps);
      return sync();
    };
    g.point = (x, y, w) => {
      if (g.mode === "play") {
        if (y < 86 && x > w - 52) return 2;
        if (Math.abs(x - w / 2) < Math.min(w / 2 - 103, 78) && y < 86) return 4;
        if (y > 712) {
          if (x <= switchWidth(w)) return 20 + nextSlot(g.player.slot, -1);
          if (x >= w - switchWidth(w)) return 20 + nextSlot(g.player.slot, 1);
          return 7;
        }
        return 0;
      }
      const X = 180 + (x - w / 2) * 360 / min2(w, 390);
      if (g.mode === "title" && y >= 87) {
        if (y > 595 && y < 654) return X < 117 ? 13 : X < 213 ? 14 : 15;
        if (y >= 654 && y < 734 && abs(X - 180) < 143) return 1;
        return 0;
      }
      return api.point(X, y);
    };
    return sync();
  }

  // dead-west/web/buttons.js
  var negative;
  function brush(c, y, w, h, inverse) {
    if (inverse && !negative) {
      const ctx = paper(960, 278);
      ctx.drawImage(buttons, 0, 0);
      const image = ctx.getImageData(0, 0, 960, 278), d = image.data;
      for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
      ctx.putImageData(image, 0, 0);
      negative = ctx.canvas;
    }
    c.drawImage(inverse ? negative : buttons, 0, 0, 960, 278, -w / 2, y - h / 2, w, h);
  }
  function underline(c, y, w, inverse) {
    brush(c, y, w, 9, inverse);
  }
  var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var widths = { D: 0.61, E: 0.53, A: 0.53, W: 0.85, S: 0.5, T: 0.58, I: 0.13, J: 0.45, M: 0.74, O: 0.55, N: 0.57, " ": 0.32, 1: 0.34 };
  var units2 = (k) => widths[k] ?? 0.51;
  var labels = /* @__PURE__ */ new Map();
  function inscription(text, height, max7, inverse) {
    const key = [text, height, max7, inverse].join("/");
    if (!labels.has(key)) {
      const gap = text === "RIDE OUT" ? 0.138 : 0.11;
      const length = [...text].reduce((n, k) => n + units2(k) + gap, -gap);
      const span = Math.min(length * height, max7);
      const s = paper(Math.ceil(span * 3 + 12), Math.ceil(height * 3.84 + 8));
      s.translate(6, s.canvas.height * 0.5);
      s.scale(span * 3 / length, height * 3);
      const weight = Math.max(0.3, 1.37 - height * 0.029);
      for (let i = 0; i < text.length; i++) {
        const k = text[i], w = units2(k), index = letters.indexOf(k);
        if (index >= 0) {
          const size = 1 + 0.038 * Math.sin(i * 2.24 + k.charCodeAt(0));
          s.save();
          s.translate(w * 0.5, 0.022 * Math.cos(i * 8));
          s.rotate((i % 3 - 1) * 0.026 - 0.035);
          for (let z = 0; z < 9; z++) {
            const a = z * Math.PI / 4, r = z === 8 ? 0 : weight / (3 * height);
            s.globalAlpha = "DEAWST".includes(k) ? z === 8 ? 0.88 : 0.32 : 0.96;
            s.drawImage(
              buttons,
              2 + 96 * (index % 10),
              282 + 160 * Math.floor(index / 10),
              92,
              156,
              -w / 2 + r * Math.cos(a),
              -size / 2 + r * Math.sin(a),
              w,
              size
            );
          }
          s.restore();
        }
        s.translate(w + gap, 0);
      }
      s.resetTransform();
      s.globalCompositeOperation = "source-in";
      s.fillStyle = inverse ? "#fafafa" : "#101010";
      s.fillRect(0, 0, s.canvas.width, s.canvas.height);
      labels.set(key, s.canvas);
    }
    return labels.get(key);
  }
  function action(c, x, y, text, pressed, size = 28, width = 268, inverse = false) {
    const id = buttonsByName[[text, size, width, +!!pressed, +!!inverse].join("/")];
    if (id) {
      const img = readyButtons[id] ?? (readyButtons[id] = stock(id));
      const w = img.width / 2, h2 = img.height * 800 / 1528;
      c.drawImage(img, x - w / 2, y - h2 / 2, w, h2);
      return;
    }
    const title = text === "RIDE OUT";
    const label = inscription(text, size, width * 0.59, inverse);
    c.save();
    c.translate(x, y);
    c.rotate(title ? -0.025 : -0.018);
    if (pressed) {
      c.scale(0.955, 0.955);
      c.globalAlpha *= 0.85;
    }
    const dy = title ? -3 : -2, h = Math.min(116, size * 4);
    if (label.width / 3 > width * 0.46) brush(c, dy + h * 0.065, width * 0.9, h * 0.78, inverse);
    brush(c, dy, width, h, inverse);
    c.drawImage(label, -label.width / 6, -label.height / 6, label.width / 3, label.height / 3);
    c.restore();
  }
  var buttonsByName = { "RIDE OUT/32/284/0/0": "brush0", "RIDE OUT/32/284/0/1": "brush1", "CHANGE GUN/25/268/0/0": "brush2", "RIDE ON/25/268/0/0": "brush3", "RIDE AGAIN/25/268/0/0": "brush4", "RESUME/28/268/0/0": "brush5", "END RIDE/21/201/0/0": "brush6", "BACK/23/220/0/0": "brush7", "RESUME/23/220/0/0": "brush8", "TITLE/21/172/0/0": "brush9", "RIDE OUT/32/284/1/0": "brush10", "RIDE OUT/32/284/1/1": "brush11", "CHANGE GUN/25/268/1/0": "brush12", "RIDE ON/25/268/1/0": "brush13", "RIDE AGAIN/25/268/1/0": "brush14", "RESUME/28/268/1/0": "brush15", "END RIDE/21/201/1/0": "brush16", "BACK/23/220/1/0": "brush17", "RESUME/23/220/1/0": "brush18", "TITLE/21/172/1/0": "brush19", "FAST RELOAD/21/198/0/0": "brush20", "MORE DAMAGE/21/198/0/0": "brush21", "HORSE/21/198/0/0": "brush22", "RAPID FIRE/21/198/0/0": "brush23", "PIERCE/21/198/0/0": "brush24", "HEAL/21/198/0/0": "brush25", "DOUBLE SHOT/21/198/0/0": "brush26", "LONG REACH/21/198/0/0": "brush27", "QUICK FEET/21/198/0/0": "brush28", "EXTRA LIFE/21/198/0/0": "brush29", "HEAVY HITS/21/198/0/0": "brush30", "EXTRA AMMO/21/198/0/0": "brush31", "MAGNUM/16/161/0/0": "brush32", "TOMMY GUN/16/161/0/0": "brush33", "R5/16/161/0/0": "brush34", "BLUNDERBUSS/16/161/0/0": "brush35", "BAR/16/161/0/0": "brush36", "TWIN REVOLVERS/16/161/0/0": "brush37", "MINIGUN/16/161/0/0": "brush38", "FLAMETHROWER/16/161/0/0": "brush39", "ROCKET LAUNCHER/16/161/0/0": "brush40" };
  var readyButtons = {};

  // dead-west/web/press.js
  var soft = "#c9c9c9";
  function sound(c, on, x, y) {
    if (window.violetSound) return;
    c.save();
    c.translate(x, y);
    c.lineJoin = "round";
    line(c, ice, 1.9, -12, -3, -7, -3, -2, -8, -2, 9, -7, 4, -12, 3, -12, -3);
    if (on) {
      for (const r of [6, 11]) {
        c.beginPath();
        c.arc(0, 0, r, -1.01, 1.01);
        c.lineWidth = 1.65;
        c.strokeStyle = ice;
        c.stroke();
      }
    } else {
      line(c, ice, 1.65, 3, -4, 11, 4);
      line(c, ice, 1.65, 3, 4, 11, -4);
    }
    c.restore();
  }
  function dark(c) {
    c.fillStyle = "#111";
    c.fillRect(0, -38, 360, 800 + 38);
    c.save();
    c.globalAlpha = 0.44;
    for (let i = -1; i < 4; i++) {
      c.save();
      c.translate(0, i * 200);
      if (i % 2) {
        c.translate(0, 200);
        c.scale(1, -1);
      }
      c.drawImage(plate, 0, 0, 1140, 384, 0, 0, 360, 200);
      c.restore();
    }
    c.restore();
  }
  function cover() {
    const sign = signature(), prints = /* @__PURE__ */ new Map();
    const image = paper(380, 800, 2);
    let last = -1, previous;
    return function print(c, w, time, down, best, on, g, still = false) {
      const art = g.nightmare ? "ridge" : edition;
      const moon = art === "moon", ridge2 = art === "ridge";
      const t = still ? 0 : Math.floor(time * 16) / 16;
      if (last !== t || previous !== art) {
        if (!prints.has(art)) prints.set(art, puppet(art, ridge2 ? ridgePlate : plate));
        prints.get(art)(image, t);
        last = t;
        previous = art;
      }
      c.save();
      c.translate(w * 0.5, 0);
      c.scale(Math.min(w, 390) / 360, 1);
      c.translate(-180, 0);
      if (ridge2) c.drawImage(image.canvas, -10, -38, 380, 800 + 38);
      else if (moon) {
        c.drawImage(image.canvas, -10, -52, 380, 800);
        c.save();
        c.translate(-10, 1496);
        c.scale(1, -1);
        c.drawImage(image.canvas, 0, -52, 380, 800);
        c.restore();
        const shade = c.createLinearGradient(0, 531, 0, 800);
        shade.addColorStop(0, "#0000");
        shade.addColorStop(0.36, "#000b");
        shade.addColorStop(0.78, "#000e");
        shade.addColorStop(1, "#090909");
        c.fillStyle = shade;
        c.fillRect(0, 531, 360, 269);
      } else {
        c.drawImage(image.canvas, -10, -72, 380, 740);
        for (let i = 0; i < 3; i++) {
          c.save();
          c.translate(-10, 668 + i * 54);
          if (i % 2 === 0) {
            c.translate(0, 54);
            c.scale(1, -1);
          }
          c.drawImage(image.canvas, 0, 1484, 760, 116, 0, 0, 380, 54);
          c.restore();
        }
      }
      if (best > 0) write(c, "BEST WAVE " + best, 47, 28, 13, ice, 68);
      sound(c, on, 329, 36);
      const clock = still ? 5 : time;
      if (moon) sign(c, 180, 165, 227, clock);
      else if (ridge2) sign(c, 163, 101, 188, clock);
      else sign(c, 180, 94, 184, clock);
      const current = g.nightmare ? 2 : g.night ? 1 : 0;
      const ink = ridge2 ? coal : ice;
      for (const [i, [s, x]] of [["DUSK", 65], ["NIGHT", 158], ["NIGHTMARE", 269]].entries()) {
        const selected = current === i;
        c.save();
        c.translate(x, 624);
        c.globalAlpha = selected || down === 13 + i ? 1 : 0.63;
        write(c, s, 0, 0, selected ? 24 : 19, ink, 122, 0.096);
        if (selected) underline(c, 18, s.length * 13, ridge2);
        c.restore();
      }
      action(c, 180, 694, "RIDE OUT", down === 1, 32, 284, ridge2);
      write(c, "DRAG TO RUN   /   RELEASE TO FIRE", 180, 754, 14, ink, 270, 0.119);
      c.restore();
    };
  }
  var descriptions = ["HEAVY SINGLE", "RAPID FIRE", "LONG REACH", "WIDE SPREAD", "HEAVY BURST", "ALTERNATING", "SLOW TO MOVE", "SWEEPING FIRE", "BLAST RADIUS"];
  var perks = [
    ["FAST RELOAD", "40% SHORTER RELOADS"],
    ["MORE DAMAGE", "26% MORE DAMAGE"],
    ["HORSE", "RIDE UNTIL HIT"],
    ["RAPID FIRE", "25% LESS SHOT DELAY"],
    ["PIERCE", "HIT A SECOND FOE"],
    ["HEAL", "RESTORE TWO LIVES"],
    ["DOUBLE SHOT", "FIRE TWO AT ONCE"],
    ["LONG REACH", "25% MORE RANGE"],
    ["QUICK FEET", "RUN 18% FASTER"],
    ["EXTRA LIFE", "SURVIVE A FATAL HIT"],
    ["HEAVY HITS", "42% MORE DAMAGE"],
    ["EXTRA AMMO", "HOLD 50% MORE"]
  ];
  function engravings(g) {
    const api = g.cast.api;
    const ptr = api.panel(0, 0, 0, true);
    const d = new Uint8ClampedArray(ptr, 0, 720 * 1600 * 4);
    const buf = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    buf.canvas.width = 720;
    buf.canvas.height = 1600;
    buf.putImageData(new ImageData(d, 720, 1600), 0, 0);
    const items = [];
    const guns = g.mode === "rack";
    for (let i = 0; i < (guns ? names.length : 3); i++) {
      const w = guns ? 280 : 125, h = guns ? 122 : 148, x = guns ? i === 8 ? 360 : 192 + 336 * (i % 2) : 150, y = guns ? 449 + 228 * (i >> 1) : 548 + 280 * i;
      const bytes = buf.getImageData(x - w / 2 | 0, y - h / 2, w, h);
      for (let k = 0; k < bytes.data.length; k += 4) {
        const a = bytes.data[k];
        bytes.data[k + 3] = clamp((a - 24) / 219) * 255;
        bytes.data[k] = 246;
        bytes.data[k + 1] = 240;
        bytes.data[k + 2] = 225;
      }
      const s = paper(w, h);
      s.putImageData(bytes, 0, 0);
      if (guns) s.clearRect(0, 0, 22, 21);
      items.push(s.canvas);
    }
    return items;
  }
  function menus() {
    let last, icons;
    return (c, w, g, down, best, on) => {
      c.save();
      c.translate(w / 2, 0);
      c.scale(Math.min(w, 390) / 360, 1);
      c.translate(-180, 0);
      dark(c);
      const label = (s, y, h, color = ice, span = 313, x = 180, gap = 0.088) => write(c, s, x, y, h, color, span, gap);
      const rule = (y) => stroke(c, "#82746d", 33, y + 1, 327, y - 0.7, 0.64, 0.25);
      const heading = (s, y) => {
        label(s, y, 54, ice, 281, 180, 0.05);
      };
      sound(c, on, 327, 45);
      const stats = (y) => label(g.dead + " DOWN    /    " + g.earned + " GOLD", y, 17, soft);
      const mode = g.mode, key = g.serial + "-" + mode + "-" + g.wave;
      if (last !== key && ["rack", "pick"].includes(mode)) icons = engravings(g);
      last = key;
      if (mode === "pause") {
        heading("PAUSED", 142);
        stats(207);
        rule(245);
        label(names[g.player.slot], 282, 21);
        action(c, 180, 330, "CHANGE GUN", down === 4, 25);
        label("PERKS", 403, 17, red);
        if (!g.perks.length) label("FIRST CHOICE AFTER THIS FIGHT", 455, 16, soft);
        g.perks.forEach((p, i) => label(perks[p][0], 439 + 29 * i, 21));
        action(c, 180, 611, "RESUME", down === 9);
        action(c, 180, 695, "END RIDE", down === 3, 21, 201);
      } else if (mode === "rack") {
        heading("CHANGE GUN", 100);
        label("TAP TO EQUIP AND RESUME", 155, 15, soft);
        rule(182);
        icons.forEach((art, i) => {
          const featured = i === 8;
          const x = featured ? 102 : 96 + 168 * (i % 2), y = featured ? 674 : 225 + 114 * (i >> 1), picked = g.player.slot === i;
          c.save();
          c.translate(x, y);
          if (down === 20 + i) c.scale(0.94, 0.94);
          c.drawImage(art, -60, -28, 120, 52);
          if (picked || down === 20 + i) {
            action(c, featured ? 148 : 0, featured ? -9 : 37, names[i], false, 16, 161);
          } else write(c, names[i], featured ? 148 : 0, featured ? -9 : 37, 19, ice, 145);
          write(c, picked ? "EQUIPPED" : descriptions[i], featured ? 148 : 0, featured ? 16 : 62, 12.4, picked ? ice : soft, 130);
          write(c, String(i + 1), -66, -26, 11, soft, 10);
          c.restore();
        });
        rule(641);
        rule(710);
        action(c, 180, 748, g.returnTo === "pause" ? "BACK" : "RESUME", down === 8, 23, 220);
      } else if (mode === "pick") {
        heading("PICK ONE", 113);
        label("RIDE UPGRADE", 167, 16, soft);
        icons.forEach((art, i) => {
          const y = 275 + 140 * i, [a, b] = perks[g.offer + i];
          rule(y - 70);
          c.save();
          c.translate(180, y);
          if (down === 10 + i) c.scale(0.975, 0.975);
          c.drawImage(art, -139, -37, 62, 74);
          action(c, 21, -15, a, false, 21, 198);
          write(c, b, 21, 23, 15, soft, 164);
          line(c, red, 2, 128, -8, 137, 0, 129, 9);
          c.restore();
        });
        rule(625);
      } else {
        const won = mode === "won", hi = Math.max(30, best);
        heading(won ? "DAWN" : "FALLEN", 90);
        stats(144);
        label("YOUR WAVE   " + g.wave, 206, 33);
        label("HIGH SCORE   /   WAVE " + hi, 245, 16, soft);
        rule(270);
        const board = [["LEANDER LORENZO", 30], ["WANDA DOG", 27], ["YOUR BEST", best]];
        board.sort((a, b) => b[1] - a[1]).forEach(([name, wave], i) => {
          const tint = name === "YOUR BEST" ? red : ice, y = 301 + 38 * i;
          label("0" + (i + 1), y, 15, soft, 27, 51);
          label(name, y, 19, tint, 161, 149);
          label("WAVE " + wave, y, 17, tint, 76, 283);
        });
        rule(409);
        action(c, 180, 472, won ? "RIDE ON" : "RIDE AGAIN", down === 1, 25);
        action(c, 180, 552, "TITLE", down === 3, 21, 172);
        label("TWO HOUSE SCORES   /   YOUR BEST ON THIS DEVICE", 632, 12.8, soft);
      }
      c.restore();
    };
  }

  // dead-west/web/print.js
  var sky;
  var wear;
  function weave() {
    const s = paper(620, 1272);
    s.drawImage(plate, 0, 0);
    sky = s.getImageData(0, 0, 620, 342).data;
    const stock2 = s.getImageData(0, 1020, 620, 252).data;
    const c = paper(904, 1452), a = c.createImageData(904, 1452);
    for (let y = 0; y < 1452; y++) for (let x = 0; x < 904; x++) {
      const i = (y * 904 + x) * 4;
      const Y = y + Math.round(7 * Math.sin(x * 0.018) + 3 * Math.sin(0.042 * x)) + 226;
      const row = Math.floor(Y / 202), u = Y % 202;
      const xx = (x + row * 193) % 600, vv = fold(x + row * 197, 618);
      const v1 = stock2[(u * 620 + vv) * 4 + 1], v2 = u < 48 ? stock2[((u + 202) * 620 + fold(x + (row - 1) * 197, 618)) * 4 + 1] : 0;
      const f = clamp(u / 48);
      const relief = (u >= 48 ? v1 : v1 * f + v2 * (1 - f)) - 26;
      const fiber = sky[((y % 282 + 43) * 620 + xx) * 4 + 1] - 89;
      const v = relief * 0.74 + fiber * 0.58;
      a.data[i] = v > 0 ? 241 : 15;
      a.data[i + 1] = v > 0 ? 235 : 12;
      a.data[i + 2] = v > 0 ? 216 : 17;
      a.data[i + 3] = Math.min(118, Math.abs(v) * 1.52) * clamp(Math.min(y, 1451 - y, x, 903 - x) / 38);
    }
    c.putImageData(a, 0, 0);
    wear = c.canvas;
  }
  var fold = (x, n) => Math.abs((x % (2 * n) + 2 * n) % (2 * n) - n);
  function vermilion(raw, key, dread) {
    if (!sky) weave();
    const [i, j] = key.slice(1).split(",").map(Number);
    const d = new Uint8ClampedArray(raw.length), base = dread ? 225 : 191;
    for (let y = 0, p = 0; y < 384; y++) {
      const v = (fold(y + j * 384 + 123, 289) + 44) * 620;
      for (let x = 0; x < 384; x++, p += 4) {
        const u = fold(x + i * 384, 619), k = (u + v) * 4;
        const l = raw[p], shade = (l - base) * 0.63;
        const ink = clamp((base - l - 24) / 85);
        const white = dread ? 0.22 : 0;
        const r = sky[k], g = sky[k + 1], b = sky[k + 2];
        d[p] = (r + shade + white * 86) * (1 - ink) + ink * 26;
        d[p + 1] = (g + shade + white * 125) * (1 - ink) + ink * 21;
        d[p + 2] = (b + shade + white * 99) * (1 - ink) + ink * 25;
        d[p + 3] = 255;
      }
    }
    return d;
  }
  function stainLight(map) {
    const out = new Uint8ClampedArray(map.length);
    for (let i = 0; i < map.length; i += 4) {
      let a = map[i + 3] / 255;
      const dark2 = clamp((a - 0.22) * 1.88);
      out[i] = 21 + (1 - dark2) * 29;
      out[i + 1] = 19 + (1 - dark2) * 7;
      out[i + 2] = 24 + (1 - dark2) * 7;
      out[i + 3] = 255 * (0.56 * a + 0.44 * dark2);
    }
    return out;
  }
  function varnish(c, w, h, x, y) {
    if (!wear) weave();
    c.save();
    c.globalAlpha = 0.68;
    const dx = 452, dy = 726;
    for (let v = Math.floor((y - 38) / dy) * dy; v < y + h + 38; v += dy)
      for (let u = Math.floor((x - 38) / dx) * dx; u < x + w + 38; u += dx) c.drawImage(wear, u, v, dx, dy);
    c.restore();
  }

  // dead-west/web/traces.js
  var { sin: sin3, cos: cos3, abs: abs2, min: min3 } = Math;
  var carmine = "#631729";
  function evidence(c, g, stamp, visible) {
    for (const [x, y, id, angle] of [[52, -136, -10, -0.31], [267, 285, -11, 2.22]]) {
      if (!visible(x, y, 170)) continue;
      const r = seed(443 + id);
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      for (let j = 0; j < 3; j++) {
        const offset = 6 * j - 7;
        stroke(c, "#251a2080", -64, offset + 17, -3, offset, 1.45, 0.28);
        stroke(c, "#28151c8f", -7, offset, 48 + r() * 19, offset + 2, 0.45, 0.06);
        for (let k = 0; k < 15; k++) {
          const t = r(), a = -67 + t * 58, b = offset + 17 * (1 - t) + r() * 2;
          oval(c, "#271c2270", a, b, 0.6 + 2 * r(), r(), -0.44);
        }
      }
      for (let j = 0; j < 41; j++) {
        const u = r() - 0.5;
        oval(c, "#4f172422", u * 45 - 7, (r() - 0.5) * 14, 1 + r() * 12, 1 + r() * 4, u * 0.63);
        if (j < 14) oval(c, "#58172476", u * 58 - 14, (r() - 0.5) * 26, 1 + r() * 1.45, 0.4 + r(), u);
      }
      for (let i = 0; i < 3; i++) {
        const x2 = 39 + i * 38, y2 = sin3(i * 3) * 16;
        for (const d of [-1, 1]) {
          const u = x2 + 8 * d, v = y2 + d * (29 - i * 4) + r() * 10;
          for (let k = 0; k < 3; k++) {
            const tip2 = v + d * (k * 2.6 + r() * 1.1), span = 7 + r() * 11;
            stroke(c, "#17151d7c", u - span, tip2 + d * k, u + 1, tip2, 0.65 + r() * 0.5, 0.05);
            oval(c, "#16151872", u - span, tip2 + d * k, 1.2 + r() * 1.1, 0.6 + r(), -0.34 * d);
          }
          for (let n = 0; n < 7; n++) oval(c, "#3917226f", u - 18 + r() * 12, v + d * r() * 9, r(), r() * 0.87);
        }
      }
      c.restore();
      c.globalAlpha = 0.85;
      stamp(c, g.cast.api, id, x, y, 0, id === -10 ? 1.02 : 0.94);
      c.globalAlpha = 1;
    }
  }
  function fragments(c, g, stamp, visible, layer) {
    for (const v of g.remains) {
      if (!visible(v.x, v.y, 144)) continue;
      const head = v.part === 8, leg = v.part === 4;
      const u = clamp(v.age / v.flight), s = 1 - (1 - u) ** 1.42;
      const after = Math.max(0, v.age - v.flight);
      const bounce = abs2(sin3(after * 21)) * Math.exp(-after * 10);
      const dx = v.X - v.x, x = v.x + dx * s, y = v.y + (v.Y - v.y) * u;
      const z = (head ? 94 : 57) * u * (1 - u) + bounce * 12;
      const spin = v.angle + v.spin * (0.45 * s + 0.55 * u) + bounce * 0.34;
      const alpha = clamp((4.7 - v.age) / 1.12);
      c.globalAlpha = alpha * 0.36 * u;
      oval(c, K, x, v.Y + 2, head ? 8 : 7, 1.46, -0.13);
      c.globalAlpha = 1;
      layer.push([v.Y + (u < 1 ? 72 : 0), () => {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y - z);
        c.rotate(spin);
        if (head) {
          oval(c, carmine, 0, 5.8, 3, 2);
          stamp(c, g.cast.api, -20 - v.role, 0, 0);
        } else {
          const l = leg ? 10.8 : 8.6, theta = v.bend * (1 - 0.41 * s) + sin3(v.spin * u) * 0.24;
          const a = l + l * cos3(theta), b = l * sin3(theta);
          stroke(c, K, 0, 0, l, 0.25, 0.96, 0.72);
          line(c, K, 1.54, l, 0, a, b);
          if (leg) line(c, K, 1.72, a, b, a + 2.7, a * 0.06 + b);
          oval(c, carmine, 0, 0, 1.68, 1.14);
        }
        c.restore();
        if (head) {
          const dir = v.spin < 0 ? -1 : 1;
          c.save();
          c.globalAlpha = alpha;
          c.translate(x - 28 * dir * s, y - z - 9 - 96 * u * (1 - u) - bounce * 5 + 6 * s);
          c.rotate(-v.spin * s * 0.71);
          line(c, K, 1.85, -12, -1, -7, 1, 5, 1, 12, -2);
          c.fillStyle = K;
          c.beginPath();
          c.moveTo(-6, 0);
          c.lineTo(-5, -7);
          c.quadraticCurveTo(2, -10, 6, -6);
          c.lineTo(7, 0);
          c.fill();
          line(c, "#dedbda", 0.75, -5, -2, 5, -2.4);
          c.restore();
        }
      }]);
    }
  }

  // dead-west/web/bleed.js
  function bleeds() {
    const stamps = Array.from({ length: 9 }, (_, i) => stock("stamp" + i).getContext().ref);
    return (c, g) => op(c.ref, 48, g.effects, g.stainsAt, ...stamps);
  }
  function spray(c, g) {
    op(c.ref, 49, g.effects, g.dropsAt);
  }

  // dead-west/web/gouge.js
  function engraved(c, cache2, name, x, light, room) {
    const tint = light ? ice : coal;
    write(c, name, x, 40, 18, tint, room);
    write(c, "CHANGE", x - 6, 61, 12.5, tint, room * 0.52, 0.13);
    line(c, tint, 1.35, x + 21, 59, x + 26, 63, x + 31, 59);
    stroke(c, tint, x - 32, 71, x + 34, 69, 0.29, 0.78);
  }

  // dead-west/web/meadow.js
  var { PI: PI2, sin: sin4, cos: cos4, abs: abs3, min: min4, max: max3 } = Math;
  var black = "#19161b";
  var chalk = "#f8f5eb";
  function find(c, kind, t, fuse = -1) {
    c.save();
    const r = seed(331 + kind * 911 + Math.floor(t * 7) % 4);
    const cut = (points, col = K) => {
      const linework = points.map((x) => x + (r() - 0.5) * 0.85);
      linework.push(linework[0], linework[1]);
      line(c, chalk, 3.9, ...linework);
      fill(c, col, ...linework);
      line(c, K, 1.45, ...linework);
      for (let i = 2; i < linework.length; i += 2) {
        let [x, y, X, Y] = linework.slice(i - 2, i + 2);
        stroke(c, K, x + (r() - 0.5) * 2.3, y - 1, X + 0.5, Y, 0.39, 0.04);
      }
    };
    if (kind === 1) {
      c.rotate(-0.51);
      for (let i = -1; i <= 1; i++) {
        const x = i * 5, y = i === 0 ? -2 : 0;
        cut([x - 2.3, y - 7, x + 1.7, y - 8, x + 2.7, y + 8, x - 2, y + 8.4]);
        stroke(c, W, x - 1.3, y - 6, x - 0.5, y + 7, 0.62, 0.15);
        line(c, W, 0.8, x - 2, y - 6, x + 1, y - 6);
      }
      for (const y of [-3.4, 4.2]) {
        line(c, K, 3.8, -8, y + 1, 8, y);
        line(c, W, 1.4, -7, y + 1, 1, y - 0.1, 7, y);
      }
      let k = fuse < 0 ? 1 : clamp(1 - fuse / 2);
      const X = 5 * k, Y = -10 - 8 * k;
      const rope = [0, -8, -1 * k, -9 - 4 * k, 4 * k, -10 - 5 * k, X, Y];
      line(c, W, 2.8, ...rope);
      line(c, K, 1.25, ...rope);
      if (fuse >= 0) {
        mist(c, X, Y, 10, [[0, "#fff"], [1, "#fff0"]]);
        star(c, X, Y, 2.6 + r() * 2.4);
        for (let i = 0; i < 7; i++) {
          const q = (t * 4 + i / 7) % 1, angle = i * 2.4;
          stroke(c, W, X + q * 11 * cos4(angle), Y + q * 12 * sin4(angle), X + q * 15 * cos4(angle), Y + q * 17 * sin4(angle), 1 - q, 0.03);
        }
      }
    } else if (kind === 2) {
      c.rotate(-0.49);
      cut([-12, -2, -10, -3.5, 9, -4, 12, -2, 12, 2, 10, 3.5, -10, 2.8]);
      for (let j = -8; j < 9; j += 4) stroke(c, "#bab9b5", j, -2.6, j - 3, 2.3, 0.61, 0.08);
      fill(c, W, -5, -3, -1, -3, -2, 3, -6, 3);
      stroke(c, K, -3, -3, -4, 3, 0.6, 0.6);
      line(c, W, 1.6, 9, -3, 8, 0, 9, 3);
      line(c, W, 1.12, 11, -2, 10, 0, 11, 2);
      for (let k = 0; k < 2; k++) {
        const x = 12 + k * 3;
        for (let i = 0; i < 7; i++) {
          let a = i * 1.14 + t * 2.2 + k, y = -2 - i * 2.2;
          stroke(c, k ? W : K, x + sin4(a) * 2, y, x + sin4(a + 1.14) * 2, y - 2.4, 0.78 - i * 0.08, 0.53 - i * 0.06);
        }
      }
    } else {
      c.rotate(0.37);
      cut([-6, 11, -6, -3, -2.6, -6, -2.5, -12, 2, -12, 2.7, -6, 6, -3, 6, 11, 2, 12]);
      line(c, W, 1.24, -2, -9, 2, -9);
      stroke(c, W, -1, -7, -5, -2, 0.59, 0.27);
      fill(c, W, -5, 0, 5, -1, 5, 6, -5, 7);
      line(c, K, 1, -3, 1, -1, 5, 0, 2, 1, 5, 3, 1);
      line(c, W, 0.73, -5, 9, -3, 10, 4, 9.5);
    }
    c.restore();
  }
  function star(c, x, y, size) {
    stroke(c, chalk, x - size, y + 0.58, x, y, 0.06, 0.86);
    stroke(c, chalk, x, y, x + size, y - 0.93, 0.86, 0.06);
    stroke(c, chalk, x - 0.7, y - size * 1.42, x, y, 0.06, 0.87);
    stroke(c, chalk, x, y, x + 0.5, y + size * 1.39, 0.87, 0.06);
  }
  function meadow(c, g, visible, layer, reduced) {
    for (const { x, y, kind } of g.patches) {
      const d = Math.hypot(g.player.x - x, g.player.y - y);
      if (d >= 82 || !visible(x, y, 25)) continue;
      const t = reduced ? 0 : g.time, near = clamp((82 - d) / 35);
      layer.push([y + 47, () => {
        c.save();
        c.translate(x, y - 6);
        c.globalAlpha = near;
        for (let i = 0; i < 7; i++) stroke(c, "#1a182062", -12 + 3 * sin4(i), 4 + i, 11 + 4 * cos4(i * 53), 2 + i, 0.8, 0.12);
        mist(c, 0, 0, 19, [[0, "#fff9"], [1, "#fff0"]]);
        c.translate(0, -3 - near * 4);
        c.rotate(0.047 * sin4(t * 4 + x));
        find(c, kind, t);
        const k = max3(0, sin4(t * 5 + x)) ** 9;
        if (k > 0.08) star(c, 10, -13, k * 5);
        c.restore();
      }]);
    }
  }
  function ember(c, x, y, n) {
    oval(c, "#891526", x, y, n);
    oval(c, chalk, x, y, n * 0.56);
  }
  function eruption(c, g, reduced) {
    if (g.toss) {
      const a = g.toss, u = clamp(a.u), x = a.x + (a.X - a.x) * u;
      const age = a.rest, land = a.Y - 5;
      const bounce = age < 0.38 ? Math.abs(sin4(age * 17)) * 9 * Math.exp(-age * 7) : 0;
      const y = a.y + (land - a.y) * u - 4 * u * (1 - u) * 47 - bounce;
      const floor2 = a.y + (a.Y - a.y) * u + 27 * (1 - u);
      c.save();
      c.translate(x, y);
      for (let i = 0; i < 6; i++) stroke(c, "#141414ac", -10 + i * 0.8, floor2 - y - 1 + i * 0.68, 12 - i * 0.7, floor2 - y - 3 + i * 0.93, 0.71, 0.14);
      c.rotate(reduced ? 0 : PI2 * 2.58 * u + bounce * 0.064);
      if (age > 1.25) mist(c, 0, 0, 13 + 9 * sin4(age * 29), [[0, "#fff"], [1, "#fff0"]]);
      find(c, 1, reduced ? 0 : g.time, age);
      c.restore();
    }
    if (g.blast) burst(c, g.blast, reduced, g.radius);
  }
  function burst(c, a, reduced, radius) {
    const t = a.t, r = seed(64001 + Math.floor(a.x + a.y)), k = clamp(t / 0.42);
    c.save();
    c.translate(a.x, a.y - 4);
    if (t < 0.24) {
      c.globalAlpha = (reduced ? 0.38 : 0.79) * clamp(1 - t / 0.24);
      const d = radius * (0.46 + 0.58 * (1 - (1 - k) ** 4));
      mist(c, 0, 0, d * 1.24, [[0, "#ffffff"], [0.42, "#ffffffcd"], [1, "#ffffff00"]]);
    }
    c.globalAlpha = clamp(1 - t / 0.45);
    for (let i = 0; i < 48; i++) {
      const angle = i * 2.39996, reach = radius * (0.48 + r() * 0.69), u = 1 - (1 - k) ** (3 + r() * 2);
      const d = reach * (0.18 + 0.82 * u);
      const x = cos4(angle) * d, y = sin4(angle) * d;
      const v = clamp(k * 1.35 + r() * 0.28);
      stroke(c, i % 3 === 0 ? black : i % 4 ? chalk : "#812335", x * v, y * v, x, y, (1 - v) * (2 + r() * 8), 0.09);
      if (i % 3 === 0) stroke(c, "#101010a1", x - 1, y, x * 1.18, y * 1.18, 1.53, 0.18);
    }
    for (let i = 0; i < 14; i++) {
      const a2 = i * 1.84, age = clamp((t - 0.022 * (i % 6)) / 0.73), s = age ** 0.63;
      const x = cos4(a2) * radius * (0.23 + 0.75 * r()) * s, y = sin4(a2) * 60 * s - 51 * age;
      const w = 4 + 21 * s;
      c.globalAlpha = 0.7 * (1 - age) ** 2 * clamp(age * 14);
      for (let j = 0; j < 10; j++) {
        oval(c, j % 5 ? "#191919a0" : "#ffffffaa", x + (r() - 0.5) * w * 1.95, y + (r() - 0.5) * w, w * (0.27 + r() * 0.55), w * 0.47, r());
      }
    }
    for (let i = 0; i < 31; i++) {
      const a2 = i * 2.4, life = 0.46 + r() * 0.34, u = clamp(t / life), d = radius * r() * (u * 1.78 - u * u * 0.74);
      const x = cos4(a2) * d, y = sin4(a2) * d - 165 * u * (1 - u);
      c.globalAlpha = (1 - u) ** 0.65;
      if (i % 4 === 0) ember(c, x, y, 2.35);
      else stroke(c, black, x, y, x - 5 * cos4(a2), y - 4 * sin4(a2), r() * 1.8 + 0.55, 0.12);
    }
    c.restore();
  }
  function castOff(c, g, layer, reduced) {
    const b = g.glass;
    if (!b) return;
    const t = g.time - b.born, u = clamp(t / 0.43), s = b.side;
    const x = b.x + s * 43 * u, y = b.y + 6 * u;
    const height = b.height * (1 - u) + 71 * u * (1 - u);
    const after = max3(0, t - 0.43);
    c.save();
    c.globalAlpha = clamp(1 - after) * (0.25 + 0.35 * u);
    stroke(c, K, x - 5, y + 1, x + 5, y, 1.35, 0.56);
    stroke(c, K, x - 3, y + 2, x + 8, y + 1, 0.69, 0.15);
    c.restore();
    if (u < 1) {
      layer.push([y, () => {
        c.save();
        c.translate(x, y - height);
        c.scale(s * 0.566, 0.566);
        c.rotate(-0.95 + u * (reduced ? 2.44 : 8.61));
        find(c, 3, reduced ? 0 : g.time);
        c.restore();
      }]);
      return;
    }
    c.save();
    const fade = clamp((1.21 - after) * 1.84);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4, r = (j % 5 + 2) * 3.25;
      const k = clamp(after / (0.18 + 0.038 * (j % 6)));
      const dx = (1 - (1 - k) ** 2) * (s * 6 + cos4(a) * r);
      const dy = k * sin4(a) * r * 0.5 - 4 * k * (1 - k) * (4 + j % 4 * 3);
      c.save();
      c.translate(x + dx, y + dy);
      c.rotate(a + s * 5.6 * k);
      c.globalAlpha = fade * (0.94 - k * 0.51);
      fill(c, K, -1.2, -1.7, 1.7, -0.4, -1, 3.1);
      stroke(c, chalk, -1, -1, 1, 0.3, 0.69, 0.13);
      c.restore();
    }
    if (after < 0.14) {
      c.globalAlpha = 1 - after / 0.14;
      for (let i = 0; i < 5; i++) {
        const a = -0.35 - 0.59 * i, r = 6 + after * 64;
        stroke(c, W, x + cos4(a) * r * 0.58, y + sin4(a) * r * 0.58, x + cos4(a) * r, y + sin4(a) * r, 1, 0.08);
      }
    }
    c.restore();
  }
  function rushEcho(c, g, reduced) {
    if (!g.rush || !g.snap || g.player.down || reduced) return;
    const { x, y, t, angle } = g.snap;
    const u = clamp((g.time - t) / 0.124);
    if (u === 1) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const y2 = side * (5 + j * 2.9 + u * (4 + j));
        const x2 = -17 + u * (16 + j * 6) - j * 4;
        c.globalAlpha = (1 - u) ** 0.74 * clamp(g.rush * 3);
        stroke(c, "#14111ba1", x2 - 0.5, y2 + 1, x2 + 11 - j * 2.2, y2 + 0.5 + side * 2, 0.89, 0.15);
        stroke(c, W, x2, y2, x2 + 10 - j * 2.2, y2 + side * 2, 0.84, 0.07);
      }
    }
    c.restore();
  }
  function effectScreen(c, g, w, h, shade, reduced) {
    if (g.player.down) return;
    const t = g.time;
    if (g.rush > 7.25 && !reduced) {
      const u = clamp((8 - g.rush) / 0.75), r = seed(87342);
      const pressure = clamp(u * 8) * (1 - u) ** 2;
      c.save();
      c.translate(w / 2, h / 2);
      c.globalAlpha = pressure * 0.42;
      mist(c, 0, 0, w * 0.74, [[0, "#fff"], [0.41, "#ffffffcc"], [1, "#ffffff00"]]);
      const rim = c.createRadialGradient(0, 0, w * 0.26, 0, 0, h * 0.54);
      rim.addColorStop(0, "#0000");
      rim.addColorStop(1, "#000");
      c.globalAlpha = pressure * 0.94;
      c.fillStyle = rim;
      c.fillRect(-w / 2, -h / 2, w, h);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4 + r() * 0.11, x = cos4(a) * w * 0.54, y = sin4(a) * h * 0.54;
        const f = 0.31 + r() * 0.37 + u * 0.85;
        c.globalAlpha = pressure * (0.28 + 0.64 * r());
        stroke(c, i % 3 ? W : K, x * f, y * f, x * (f + 0.18), y * (f + 0.18), 0.38 + 1.24 * r(), 0.02);
      }
      c.restore();
    }
    if (g.haze > 0) {
      const power = clamp((5 - g.haze) * 3.7) * clamp(g.haze * 1.55);
      const lens = shade.lens ?? (shade.lens = paper(w, h));
      lens.drawImage(c.canvas, 0, 0, w, h);
      c.save();
      c.globalAlpha = power * (reduced ? 0.045 : 0.22);
      for (let y = 0; y < h; y += 8) {
        const x = reduced ? 2 : sin4(t * 3.8 + y * 0.037) * 5.4 + cos4(t * 2.3 + y * 0.018) * 4.3;
        c.drawImage(lens.canvas, 0, y, w, 8, x * power, y, w, 8);
      }
      c.fillStyle = "#be9469";
      c.globalAlpha = power * 0.12;
      c.fillRect(0, 0, w, h);
      c.restore();
    }
  }
  function charge(c, g, w, h, reduced) {
    const t = reduced ? 0 : g.time;
    if (g.armed) {
      c.save();
      c.translate(w * 0.5, h - 88);
      c.scale(0.71, 0.71);
      find(c, 1, t);
      c.restore();
    }
    if (g.rush <= 0) return;
    const shade = g.dark > 0.57 ? W : K;
    const span = min4(g.player.cap, g.player.cap > 16 ? Math.ceil(g.player.cap / 2) : g.player.cap);
    const width = min4((w - 2 * min4(84, Math.floor(w * 0.205)) - 46) / 2, span * (g.player.cap > 16 ? 5.75 : 7.5));
    for (const s of [-1, 1]) {
      c.save();
      c.translate(w * 0.5 + s * (width + 5), h - 53);
      c.scale(s, 1);
      for (let j = 0; j < 3; j++) {
        const x = 2 + j * 5;
        c.globalAlpha = clamp(g.rush * 2) * (reduced ? 0.8 : 0.32 + 0.68 * max3(0, cos4(t * 17 - j * 1.15)));
        line(c, shade, 1.8, x, -5, x + 3, 0, x - 1, 5);
      }
      c.restore();
    }
  }

  // dead-west/web/fire.js
  var { sin: sin5, cos: cos5, abs: abs4, min: min5, max: max4, hypot: hypot3, floor, PI: PI3 } = Math;
  var glow = [[0, "#ffffffbd"], [0.48, "#ffffff41"], [1, "#ffffff00"]];
  function trailPose(a, t) {
    for (let i = a.length - 1; i >= 1; i--) {
      const old = a[i - 1], now = a[i];
      if (old.t > t) continue;
      const k = clamp((t - old.t) / (now.t - old.t));
      return {
        x: old.x + (now.x - old.x) * k,
        y: old.y + (now.y - old.y) * k,
        X: old.X + (now.X - old.X) * k,
        Y: old.Y + (now.Y - old.Y) * k
      };
    }
    return a[0];
  }
  function plume(c, g, reduced) {
    const poses = g.wake;
    if (!poses.length) return;
    const last = poses[poses.length - 1], cool = clamp((g.time - last.t) / 0.54);
    if (cool >= 1) return;
    const t = reduced ? 0 : floor(g.time * 21) / 21;
    const tail2 = 1 - (1 - cool) ** 2, front = min5(1, 0.29 + 7 * (g.time - poses[0].t));
    if (front <= tail2) return;
    const spine = [];
    for (let i = 0; i <= 36; i++) {
      const u = tail2 + (front - tail2) * i / 36;
      const a = trailPose(poses, g.time - u * (reduced ? 0.07 : 0.136));
      const dx = a.X - a.x, dy = a.Y - a.y, l = max4(1, hypot3(dx, dy)), nx = -dy / l, ny = dx / l;
      const sway = (3 * sin5(17 * u - 21 * t) + 4.8 * sin5(11 * u - 12 * t)) * u;
      const x = a.x + dx * u + nx * sway, y = a.y + dy * u + ny * sway - (10 + cool * 43) * u * u;
      const h = min5(l * 0.19, 22) * u ** 0.78 * (1 - 0.56 * cool);
      spine.push({ x, y, nx, ny, h });
    }
    c.save();
    c.globalAlpha = (1 - cool) ** 1.2;
    for (const i of [11, 23, 30]) {
      const p = spine[i];
      mist(c, p.x, p.y, 15 + 2.6 * p.h, glow);
    }
    c.lineJoin = "round";
    for (let k = 6; k >= 0; k--) {
      const side = k === 0 ? 0 : k % 2 ? -1 : 1;
      const start = k ? 3 + 2 * k : 0, end = k ? 29 - k % 3 + Math.round(5 * sin5(13 * t + k * 2.6)) : 36;
      const tooth = floor(t * 18) * 1.39 + k * 3.8;
      c.beginPath();
      for (const edge of [-1, 1]) {
        for (let j = start; j <= end; j++) {
          const i = edge === -1 ? j : end + start - j, v = (i - start) / (end - start);
          const { x, y, nx, ny, h } = spine[i];
          const roll = sin5(v * 13 - t * 17 + k) * 0.24 + sin5(v * 21 - t * 24 + k * 3) * 0.14;
          const spread = side * h * (0.11 + 0.17 * k + roll) * v ** 0.67;
          const tip2 = sin5(PI3 * v) ** 0.73;
          const w = h * tip2 * (k ? 0.31 : 0.68) * (1 + roll) + (k ? 0 : 2.2 * (1 - v) * (1 - tail2));
          const slip = (0.74 * sin5(i * 23.7 + tooth) + 0.48 * sin5(i * 4.38 - tooth)) * edge * tip2;
          const d = spread + w * edge + slip;
          c.lineTo(x + nx * d, y + ny * d - (k ? 1.58 * k : 0) * v * v);
        }
      }
      c.closePath();
      c.strokeStyle = k ? "#1c1c1c99" : "#57575767";
      c.lineWidth = k ? 0.84 : 0.56;
      c.stroke();
      c.fillStyle = k % 3 === 2 ? "#ededede8" : "#fff";
      c.fill();
    }
    for (let i = 0; i < 9; i++) {
      const u = (t * 1.53 + i * 0.619) % 1, p = spine[10 + floor(u * 25)];
      const d = p.h * (i % 2 ? -0.59 : 0.55);
      const x = p.x + p.nx * d, y = p.y + p.ny * d;
      c.globalAlpha = (1 - cool) * 0.75 * (1 - u);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 6 + p.ny * 7, y - 5, x + u * 12 + p.ny * 9, y - u * 18 - p.nx * 9);
      c.strokeStyle = i % 3 ? "#fff" : "#444";
      c.lineWidth = i % 3 ? 1.13 : 0.61;
      c.stroke();
    }
    c.globalAlpha = 1 - cool;
    for (let i = 0; i < 23; i++) {
      const u = (t * 1.67 + i * 0.618) % 1, p = spine[13 + floor(u * 23)];
      const d = (i % 2 ? 1 : -1) * p.h * (0.48 + 0.43 * sin5(i * 3.7) + u * 0.63);
      const x = p.x + p.nx * d, y = p.y + p.ny * d - u * u * 17;
      stroke(c, i % 4 ? "#ffffffdd" : "#27272779", x, y, x + p.ny * (4 + 7 * u), y - p.nx * (4 + 7 * u) - 4 * u, 0.29 + 0.6 * (1 - u), 0.04);
    }
    c.restore();
  }
  function wisp(c, x, y, height, key, t, power) {
    if (power < 0.01) return;
    const cycle = (t * 1.58 + key * 0.63) % 1;
    const h = height * (0.82 + 0.2 * sin5(key + t * 14) + 0.12 * cos5(key * 3 - t * 23));
    let px = x, py = y;
    c.globalAlpha = power;
    c.beginPath();
    for (let j = 0; j <= 16; j++) {
      const u = (j <= 8 ? j : 16 - j) / 8;
      const bend = u * (h * 0.18 * sin5(u * 7 - t * 9 + key) + h * 0.26 * u);
      const half = (1 - u) * (0.61 + h * 0.071) * (1 + 0.36 * sin5(12 * u + key - t * 17));
      px = x + bend + (j < 8 ? -1 : 1) * half;
      py = y - u * h;
      c.lineTo(px, py);
    }
    c.closePath();
    c.lineWidth = 0.64;
    c.strokeStyle = "#151515bd";
    c.stroke();
    c.fillStyle = "#fff";
    c.fill();
    c.globalAlpha = power * (1 - cycle);
    px = x + h * (0.15 + 0.23 * cycle) + sin5(t * 7 + key) * 3;
    py = y - h * (0.62 + 0.94 * cycle);
    stroke(c, "#fff", px, py, px + 1.6, py - 3.6, 0.78, 0.07);
    stroke(c, "#1c1c1cc7", x, y, x + 2, y - h * 0.43, 0.51, 0.06);
  }
  function burnActor(c, m, g, reduced, pixels, w, base) {
    const low = !!(m.wound & 4), t = reduced ? 0 : floor(g.time * 18) / 18;
    const strength = clamp(m.burn * 2) * c.globalAlpha;
    c.save();
    for (let j = 0; j < 4; j++) {
      const dy = (low ? 4 : 10) + j * (low ? 4 : 10), row = (base - dy) * w;
      const side = j % 2 ? 1 : -1;
      for (let i = 43; i >= -43; i--) {
        const dx = side * i;
        if (pixels[(row + w / 2 + dx) * 4 + 3] < 142) continue;
        const x = m.x + dx / 2, y = m.y - dy / 2;
        if (j === 1) {
          c.globalAlpha = 0.72 * strength;
          mist(c, x, y, 24, glow);
        }
        wisp(c, x, y, 10 + j * 3, m.id * 7 + j, t, strength);
        break;
      }
    }
    c.restore();
  }
  function rnd(x) {
    x = x + 12345 >>> 0;
    x = Math.imul(x ^ x >>> 16, 73244475);
    x = Math.imul(x ^ x >>> 16, 73244475);
    return ((x ^ x >>> 16) & 65535) / 65536;
  }
  function scorched(c, row, t, reduced, n) {
    const clock = reduced ? 0.23 : floor(t * 17) / 17;
    const elapsed = t - row.start;
    c.save();
    for (let j = 0; j < 10; j++) {
      const k = n + j * 73;
      if (rnd(k + 23) < 0.075) continue;
      const x = row.x + (j + 0.4 * rnd(k)) * row.width / 10, y = row.y + rnd(k + 11) * 7.6;
      const age = elapsed - abs4(x - row.origin) / 128;
      if (age < 0) continue;
      const fall = clamp((age - 0.08) / (0.78 + 0.31 * rnd(k + 7)));
      c.globalAlpha = 0.71 * fall;
      for (let a = 0; a < 5; a++) {
        const d = rnd(k + a * 21) * 8;
        stroke(c, a % 3 ? "#1e1e1edc" : "#47474794", x - d - 3, y + a - 1, x + d + 6, y + a - 4, 0.53 + rnd(k + a * 3), 0.07);
      }
      if (age >= 3.45) continue;
      const power = clamp(age * 10) * clamp((3.45 - age) * 1.74);
      const height = 15 + 32 * (1 - fall) + 9 * rnd(k + 2);
      const hotY = y - 2 - 16 * (1 - fall);
      c.globalAlpha = power * 0.76;
      mist(c, x, hotY, 11 + height * 0.42, glow);
      wisp(c, x, hotY, height, k % 89, clock, power);
      if (age < 1.92) wisp(c, x - 3, y - 4, height * 0.61, j + 7, clock, power * 0.89);
      const u = (clock * 0.67 + rnd(k + 3)) % 1;
      c.globalAlpha = power * 0.46 * (1 - u);
      oval(c, "#101010", x + u * 14, y - 16 - u * 42, 1.12, 1.68, 0.66);
    }
    c.restore();
  }

  // dead-west/web/exposure.js
  var { min: min6, max: max5, hypot: hypot4, cos: cos6, sin: sin6, atan2 } = Math;
  var halo = [[0, "#ffffffff"], [0.23, "#ffffffe0"], [0.54, "#ffffff41"], [1, "#ffffff00"]];
  var tail = [36, 13, 46, 10, 31, 21, 54, 0, 61];
  function tracer(c, b) {
    const u = clamp(b.t * b.speed / b.range);
    const x = b.x + b.mx * (1 - u), y = b.y + b.my * (1 - u) - b.height * u;
    const dx = b.dx * b.range - b.mx, dy = b.dy * b.range - b.height - b.my;
    const k = b.slot, len = min6(tail[k], b.t * b.speed * 0.69);
    c.save();
    c.translate(x, y);
    c.rotate(atan2(dy, dx));
    switch (k) {
      case 0:
        mist(c, 0, 0, 10, halo);
        stroke(c, "#ffffff98", 0, 0, -len, 0, 2.45, 0.09);
        fill(c, "#fff", 4, 0, -1, -2.45, -len * 0.78, 0, -1, 2.45);
        break;
      case 1:
        stroke(c, "#ffffff88", -2, 0, -len * 1.4, 0, 1.63, 0.08);
        oval(c, "#fff", 0, 0, 4.6, 1.77);
        oval(c, "#fffe", -len, 0.2, 1.23, 0.87);
        break;
      case 2:
        stroke(c, "#fff", 3, 0, -len, 0, 1.37, 0.03);
        stroke(c, "#ffffff91", -len * 0.4, -1.45, -len * 1.15, -2, 1.02, 0.06);
        break;
      case 3:
        stroke(c, "#ffffff9e", 1, 0, -len, 0, 1.47, 0.06);
        fill(c, "#fff", 2, 0, 0, 1.6, -3, 0.6, -1, -1.8);
        break;
      case 4:
        stroke(c, "#fff", 2, 0, -len * 0.61, 0, 2.18, 0.65);
        stroke(c, "#ffffffca", -len * 0.75, 0, -len * 1.3, 0, 1.39, 0.07);
        oval(c, "#fff", 1, 0, 2.7, 1.9);
        break;
      case 5: {
        const side = b.burst % 2 === 0 ? 1 : -1;
        stroke(c, "#fff", 1, 0, -len, 0, 1.85, 0.04);
        stroke(c, "#ffffffc7", -4, 0.2 * side, -len * 0.79, 3.45 * side, 0.8, 0.07);
        break;
      }
      case 8: {
        for (let i = 0; i < 10; i++) {
          const f = i / 10, yr = sin6(b.burst + i * 4.33) * f * 6;
          c.globalAlpha = (1 - f) * 0.57;
          oval(c, i % 3 ? "#e5e5e5" : "#555", -9 - len * f, yr, 3 + f * 5, 1.6 + f * 4, i);
        }
        c.globalAlpha = 1;
        mist(c, -7, 0, 14, halo);
        stroke(c, "#fff", -6, 0, -len - 6, 0, 3.2, 0.01);
        fill(c, "#fff", 11, 0, 2, -4.4, -4, -4, -9, -6, -7, 0, -9, 6, -4, 4, 2, 4.4);
        fill(c, "#131313", 9, 0, 1, -3, -5, -2, -6, 2, 1, 3);
        stroke(c, "#eee", 1, -2, 1, 2, 1, 1);
        break;
      }
      case 6:
        c.globalAlpha = clamp(1.35 - b.t * 6.8);
        stroke(c, "#ffffffab", 0, 0, -len, 0, 1.73, 0.03);
        stroke(c, "#fff", 3, 0, -len * 0.53, 0, 1.45, 0.23);
    }
    c.restore();
  }
  function exposure(c, g, reduced) {
    plume(c, g, reduced);
    const a = g.jet;
    if (a) {
      const dx = a.X - a.x, dy = a.Y - a.y, l = hypot4(dx, dy), theta = atan2(dy, dx);
      c.save();
      c.translate(a.x, a.y);
      c.rotate(theta);
      if (g.player.slot === 6) {
        const k = clamp(1 - a.age / 0.103), n = sin6(Math.floor(g.time * 38) * 4);
        const end = l * min6(1, 0.16 + g.jetTime * 11);
        c.globalAlpha = k;
        stroke(c, "#ffffff41", 0, 0, end, 0, 5.2, 1.31);
        stroke(c, "#fff", 0, 0, end, 0, 1.5, 0.39);
        stroke(c, "#ffffffbb", 4, n * 3, end * 0.76, n, 1.1, 0.05);
        mist(c, end, 0, 11, halo);
      }
      c.restore();
    }
    for (const b of g.traces) if (!b.hot) tracer(c, b);
  }

  // dead-west/web/night.js
  var { sin: sin7, cos: cos7, abs: abs5, hypot: hypot5, max: max6, min: min7 } = Math;
  function shadow(c, x, y, r, weight = 1, phase = null) {
    op(c.ref, 46, x, y, r * weight, Math.floor(phase), +(phase !== null));
  }
  function bat(c, x, y, s, t, bank) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(bank * 0.35 + sin7(t * 0.52) * 0.07);
    const flap = cos7(t), tip2 = cos7(t - 0.72), up = sin7(t), spread = 0.83 + 0.15 * sin7(t - 0.25);
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d * spread * (1 + bank * d * 0.18), 1);
      const wrist = -3 - flap * 8, end = wrist - 7 * tip2;
      c.fillStyle = K;
      c.beginPath();
      c.moveTo(0, -2);
      c.quadraticCurveTo(3, -3 - flap * 3, 8 + up, wrist);
      c.quadraticCurveTo(13, wrist - (tip2 * 6 + 1), 20, end);
      c.quadraticCurveTo(14, end + 1, 14, wrist + 4);
      c.quadraticCurveTo(10, wrist + 1, 9, wrist + 6);
      c.quadraticCurveTo(6, wrist + 3, 5, 3.4);
      c.quadraticCurveTo(2, 1.8, 0, 5);
      c.fill();
      c.restore();
    }
    oval(c, K, 0, 0, 2.2, 4.6, -bank * 0.35);
    fill(c, K, -2, -2, -2, -6, 0, -4, 2, -6, 2, -1);
    c.restore();
  }
  function graveSoil(c, g, a) {
    const { x, y, r, k } = a, rnd2 = seed(x * 131 + y * 431 | 0);
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 9; i++) {
      oval(c, "#28243514", rnd2() * 8 - 4, rnd2() * 20 + 3, r * (1.24 - 0.45 * rnd2()), 7 + rnd2() * 8, rnd2() * 0.6 - 0.3);
    }
    for (let i = 0; i < 44; i++) {
      const u = rnd2() * 6.28, q = r * (0.77 + rnd2() * 0.94);
      const px = cos7(u) * q, py = sin7(u) * q + 9;
      stroke(c, "#202027ab", px, py, px + rnd2() * 5 - 1, py - (2 + rnd2() * 10) * (i % 2 ? 0.34 : 1), 0.18 + rnd2() * 0.62, 0.05);
    }
    c.restore();
  }
  function stone(c, g, a) {
    const { x, y, r, k } = a, t = g.time, rnd2 = seed(x * 131 + y * 431 | 0);
    const lean = (rnd2() - 0.5) * 0.26, angle = (rnd2() - 0.5) * 0.72;
    const dx = (x - g.player.x) * 53e-5 + lean, dy = 1 - (y - g.player.y) * 53e-5;
    const proj = ([u, z], v = 0) => [x + cos7(angle) * u - sin7(angle) * v + dx * z, y - dy * z + 0.48 * (sin7(angle) * u + cos7(angle) * v)];
    function plate2(points, depth, tone) {
      const front = points.map((p) => proj(p, depth)), back = points.map((p) => proj(p, -depth));
      const edges = [];
      for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        const v = [front[i], back[i], back[j], front[j]];
        const h = points[j][1] - points[i][1];
        const top = points[j][0] - points[i][0];
        edges.push({ v, top: top > abs5(h), order: (points[i][0] + points[j][0]) * sin7(angle) });
      }
      edges.sort((a2, b) => a2.order - b.order);
      for (const e of edges) {
        const q = e.v.flat();
        fill(c, e.top ? "#99999c" : "#292930", ...q);
        line(c, K, 0.95, ...q, q[0], q[1]);
      }
      fill(c, tone, ...front.flat());
      line(c, "#121218", 1.6, ...front.flat(), ...front[0]);
      c.save();
      c.beginPath();
      for (const p of front) c.lineTo(...p);
      c.closePath();
      c.clip();
      for (let j = 0; j < 70; j++) {
        const u = (rnd2() - 0.5) * r * 2.2, z = rnd2() * 66;
        stroke(c, j % 4 ? "#10111566" : "#d6d5cf88", ...proj([u, z], depth), ...proj([u - 1 - rnd2() * 4, z - 2 - rnd2() * 9], depth), 0.37 + rnd2() * 0.52, 0.06);
      }
      c.restore();
      return (path, w = 0.85, col = "#18171e") => line(c, col, w, ...path.map((v) => proj(v, depth)).flat());
    }
    plate2([[-r, 0], [-r, 5], [r - 1, 5], [r, 0]], r * 0.51, "#45454a");
    if (k === 1 || k === 3) {
      const h = k === 3 ? 64 : 45, w = k === 3 ? 4.2 : 3;
      const etch = plate2([[-w, 5], [-w, h - 20], [-15, h - 20], [-15, h - 14], [-w, h - 14], [-w, h], [w, h], [w, h - 14], [15, h - 14], [15, h - 20], [w, h - 20], [w - 0.5, 5]], 3.2, "#35343b");
      etch([[-w + 1, 10], [-w + 1, h - 1]], 0.7, "#96959d");
      etch([[-13, h - 15], [11, h - 15]], 0.85, "#79787c");
      for (let j = 0; j < 4; j++) etch([[-w, h - 12 - j * 1.6], [w, h - 17 - j * 1.5]], 0.9, "#94939b");
      if (k === 3) {
        const [u, v] = proj([0, h - 17], 4);
        c.save();
        c.translate(u, v);
        c.rotate(lean);
        for (let i = 0; i < 22; i++) {
          const a2 = i * 0.286, q = 12 + rnd2() * 2;
          line(c, "#131319", 1.4, cos7(a2) * q, sin7(a2) * q, cos7(a2 + 0.44) * 12, sin7(a2 + 0.44) * 12);
          stroke(c, K, cos7(a2) * q, sin7(a2) * q, cos7(a2 - 0.25) * 15, sin7(a2 - 0.25) * 15, 1, 0.1);
        }
        c.restore();
        line(c, K, 3, x + 17, y - 3, x + 17, y - 13);
        mist(c, x + 17, y - 14, 17, [[0, "#fffc"], [1, "#fff0"]]);
      }
    } else {
      const h = k === 0 ? 34 : 26;
      const etch = plate2([[-10, 5], [-10, h - 7], [-8, h - 3], [-4, h], [2, h + 1], [7, h - 1], [10, h - 5], [10, h - 12], [8, h - 14], [10, h - 16], [10, 5]], 4.8, "#626268");
      etch([[-8, 7], [-8, h - 8], [-5, h - 4], [1, h - 2], [7, h - 6]], 0.72, "#b4b5bb");
      etch([[0, h - 5], [0, h - 14]], 1.34);
      etch([[-3, h - 8], [3, h - 8]], 1.18);
      for (let j = 0; j < 3; j++) etch([[-5, 8 + j * 2.25], [4 - rnd2() * 2, 8 + j * 2.25]], 0.7);
      etch([[9, h - 11], [5, h - 14], [6, h - 16], [2, h - 18]], 0.8);
    }
  }
  function stoneFlame(c, g, { x, y }) {
    const t = g.time;
    oval(c, W, x + 17, y - 15, 1, 2.7 + 0.9 * sin7(7 * t), 0.2 * sin7(3 * t));
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.23 + i * 0.31) % 1, q = x + sin7(t * 1.37 + i) * 11;
      c.save();
      c.globalAlpha *= sin7(v * 3.14) * g.dark;
      mist(c, q, y - 12 - v * 56, 6, [[0, "#eaeaffca"], [1, "#faf9ff00"]]);
      c.restore();
    }
  }

  // dead-west/web/field.js
  var __PRINT__2 = false;
  function surface2(cache2, key, w, h, api, frame, paint, body) {
    let patch = cache2.get(key);
    if (!patch) {
      patch = { ctx: paper(w, h) };
      cache2.set(key, patch);
    }
    if (patch.frame !== frame) {
      const offset = paint();
      const pixels = new Uint8ClampedArray(offset, 0, w * h * 4);
      if (body && !body.bare && !body.bounds) {
        const [l, r, t, b] = inkBounds(pixels.buffer, w, h, 16, -1);
        const base = h === hunterSheet[1] ? hunterSheet[2] / 2 : 85.5;
        if (l < r) body.bounds = { left: l / 2 - w / 4 - 12, right: r / 2 - w / 4 + 12, top: t / 2 - base - 12, bottom: b / 2 - base + 12 };
      }
      const ground = __PRINT__2 && key[0] === "d";
      patch.ctx.putImageData(new ImageData(ground ? vermilion(pixels, key, frame) : pixels, w, h), 0, 0, +(key[0] !== "d"));
      if (__PRINT__2 && (key[0] === "c" || key[0] === "p")) {
        patch.ctx.globalCompositeOperation = "source-atop";
        patch.ctx.fillStyle = key[0] === "c" ? "#1a101785" : "#120e166b";
        patch.ctx.fillRect(0, 0, w, h);
        patch.ctx.globalCompositeOperation = "source-over";
      }
      patch.frame = frame;
    }
    patch.visible = true;
    return patch.ctx.canvas;
  }
  function tip(g, a) {
    const z = a.height - 24, h = z * 21e-5, p = g.player;
    return { x: a.x + (a.x - p.x) * h, y: a.y - z * 0.376 + (a.y - p.y + 28.408) * h };
  }
  function lamppost(c, a, g, cache2) {
    const t = g.time, { x, y } = a, api = g.cast.api;
    const bend = 9 * cos2(x * 0.06 + y * 0.032) + 1.65 * sin2(t * 2.04 + x * 75e-4);
    const pole2 = surface2(cache2, "p" + x + "," + y, 208, 448, api, Math.floor(t * 8 + a.height % 1), () => api.mast(x, y, a.height, bend));
    c.drawImage(pole2, x - 52, y - 206, 104, 224);
    const top = tip(g, a);
    c.save();
    c.translate(top.x, top.y);
    line(c, K, 1.7, 0, 27, 22, 25, 24, 32);
    line(c, K, 1, 0, 35, 16, 26);
    fill(c, K, 23, 28, 27, 29, 33, 36, 16, 36);
    oval(c, "#343436", 24, 37, 3.2, 2.5);
    c.restore();
  }
  function wire(c, g, from, to) {
    const a = tip(g, from), b = tip(g, to);
    for (let k = 0; k < 3; k++) {
      const x = a.x + k * 17 - 17, y = a.y - 4, X = b.x + k * 17 - 17, Y = b.y - 4;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + X) / 2 + 32 - k * 5, (y + Y) * 0.5 + 31 + sin2(from.y * 0.07) * 17, X, Y);
      c.strokeStyle = "#13121aaf";
      c.lineWidth = 0.6 + (k === 0 ? 0.4 : 0);
      c.stroke();
    }
  }
  function heart(c, x, y, full, ink, base) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.12);
    c.scale(0.8, 0.82);
    c.beginPath();
    c.moveTo(0, 8);
    c.bezierCurveTo(-19, -3, -6, -12, 0, -5);
    c.bezierCurveTo(8, -14, 15, -1, 0, 8);
    c.fillStyle = full ? ink : base;
    c.fill();
    c.lineWidth = 1.15;
    c.strokeStyle = ink;
    c.stroke();
    c.restore();
  }
  function reserves(w, base) {
    const c = paper(w, 192);
    function feather(x, y, rx, ry) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      mist(c, 0, 0, 1, [[0, base + "d0"], [0.49, base + "ae"], [0.77, base + "36"], [1, base + "00"]]);
      c.restore();
    }
    feather(60, 49, 87, 39);
    feather(w / 2, 52, 91, 46);
    feather(w - 55, 49, 91, 37);
    feather(w / 2, 140, Math.min(152, w * 0.42), 41);
    for (const d of [-1, 1]) feather(w / 2 + d * w * 0.409, 140, 28, 38);
    return c.canvas;
  }
  function quickArt(cache2, api, id, light) {
    const key = "gun" + id + light;
    if (cache2[key]) return cache2[key];
    const s = paper(272, 288), ptr = api.quick_art(id);
    const data = new Uint8ClampedArray(ptr, 0, 272 * 288 * 4).slice();
    const [l, h, u, b] = inkBounds(data.buffer, 272, 288, 8, +light);
    s.putImageData(new ImageData(data, 272, 288), 0, 0);
    const icon = paper(h - l + 1, b - u + 1);
    icon.drawImage(s.canvas, -l, -u);
    return cache2[key] = icon.canvas;
  }
  function coat(c, w, h, g, shade) {
    const p = g.player, X = w / 2, night = __PRINT__2 || g.dark > 0.57;
    const ink = night ? W : K, base = night ? K : "#dddde0";
    const backing = shade[base] ?? (shade[base] = reserves(w, base));
    const tint = __PRINT__2 ? 0.72 : night ? 0.48 : Math.round((0.79 - 0.55 * clamp((g.dark - 0.19) / 0.34)) * 255) / 255;
    const active = g.held || g.hover;
    const coatKey = [night, tint].join("/");
    if (shade.coatKey !== coatKey) {
      const c2 = shade.topPaper ?? (shade.topPaper = paper(720, 188));
      c2.clearRect(0, 0, 720, 188);
      c2.save();
      c2.scale(720 / w, 1528 / h);
      c2.globalAlpha = tint;
      c2.drawImage(backing, 0, 0, w, 98, 0, 0, w, 98);
      c2.restore();
      shade.coatKey = coatKey;
    }
    const topKey = [night, tint, p.hp, g.earned, p.slot, active === 4, active === 2, g.healed, g.haze > 4.57 ? g.haze : 0].join("/");
    if (shade.topKey !== topKey) {
      const c2 = shade.hudTop ?? (shade.hudTop = paper(720, 188));
      op(c2.ref, 61, shade.topPaper.ref);
      c2.save();
      c2.scale(720 / w, 1528 / h);
      for (let i = 0; i < 5; i++) {
        const restored = i === p.hp - 1 && g.healed > 0;
        const u = restored ? clamp(1 - g.healed / 0.88) : 0;
        const full = p.hp === 5 && g.haze > 4.57 && !g.healed;
        const size = 1 + (restored ? 0.54 * sin2(Math.PI * u ** 0.48) * (1 - u) : full ? 0.12 * sin2((5 - g.haze) * 7) : 0);
        c2.save();
        c2.translate(23 + i * 19, 49);
        if (restored) {
          c2.globalAlpha = 1 - u;
          for (let j = 0; j < 8; j++) {
            let a = j * 0.785, r = 11 + u * 14;
            stroke(c2, ink, r * cos2(a), r * sin2(a), (r + 6) * cos2(a), (r + 6) * sin2(a), 1, 0.1);
          }
          c2.globalAlpha = 1;
        }
        c2.scale(size, size);
        heart(c2, 0, 0, i < p.hp, ink, base);
        c2.restore();
      }
      const room = min2(114, w - 229);
      c2.save();
      if (active === 4) {
        c2.translate(X, 50);
        c2.scale(0.95, 0.95);
        c2.translate(-X, -50);
      }
      engraved(c2, shade, names[p.slot], X, night, room);
      c2.restore();
      c2.strokeStyle = ink;
      c2.lineWidth = 1.5;
      c2.beginPath();
      c2.arc(w - 88, 49, 8.4, 0, 6.3);
      c2.stroke();
      line(c2, ink, 1.1, w - 92, 48, w - 84, 48, w - 91, 52, w - 88, 44, w - 85, 52, w - 92, 48);
      write(c2, "" + g.earned, w - 63, 50, 18.75, ink, 29);
      for (const x of [w - 27, w - 20]) line(c2, ink, active === 2 ? 3.8 : 3, x, 42, x, 56);
      c2.restore();
      shade.topKey = topKey;
    }
    const trayKey = [night, tint, p.slot, active >= 20 ? active : 0].join("/");
    if (shade.trayKey !== trayKey) {
      const c2 = shade.tray ?? (shade.tray = paper(720, 204));
      c2.clearRect(0, 0, 720, 204);
      c2.save();
      c2.translate(0, 204 - 1528);
      c2.scale(720 / w, 1528 / h);
      c2.globalAlpha = tint;
      c2.drawImage(backing, 0, 98, w, 94, 0, h - 94, w, 94);
      c2.globalAlpha = 1;
      const edge = switchWidth(w);
      for (const d of [-1, 1]) {
        const slot = nextSlot(p.slot, d), hot = active === 20 + slot;
        const x = d < 0 ? edge / 2 : w - edge / 2, y = h - 53;
        const icon = quickArt(shade, g.cast.api, slot, night);
        const scale = min2(17 / icon.height, (edge - 39) / icon.width);
        const xx = x + d * (edge / 2 - 12);
        c2.save();
        c2.globalAlpha = hot ? 1 : 0.81;
        line(c2, ink, hot ? 2.1 : 1.65, xx - d * 2, y - 6, xx + d * 3, y, xx - d * 2, y + 6);
        const iw = scale * icon.width, ih = scale * icon.height;
        c2.drawImage(icon, x - d * 8 - iw / 2, y - ih / 2, iw, ih);
        c2.restore();
      }
      c2.restore();
      shade.trayKey = trayKey;
    }
    const botKey = [trayKey, p.cap, p.shown, p.spin > 0, !!g.rush, active === 7].join("/");
    if (shade.botKey !== botKey) {
      const c2 = shade.hudBottom ?? (shade.hudBottom = paper(720, 204));
      op(c2.ref, 61, shade.tray.ref);
      c2.save();
      c2.translate(0, 204 - 1528);
      c2.scale(720 / w, 1528 / h);
      if (active === 7) write(c2, "RELOAD", X, h - 83, 13, ink, 75);
      const rows = p.cap > 16 ? 2 : 1, cols = Math.ceil(p.cap / rows);
      const space = min2(rows === 1 ? 15 : 11.5, min2(206, w - switchWidth(w) * 2 - (g.rush ? 46 : 10)) / cols);
      const size = rows === 1 ? 1 : 0.79;
      for (let i = 0; i < p.cap; i++) {
        const n = Math.floor(i / cols), count = min2(cols, p.cap - n * cols);
        const x = X + (i % cols - (count - 1) / 2) * space;
        const rise = p.spin > 0 && i === p.shown - 1 ? 2.6 : 0;
        c2.save();
        c2.translate(x, h - 52 + (n - (rows - 1) / 2) * 19 - rise);
        c2.rotate(0.12);
        c2.scale(size, size);
        const full = i < p.shown, glass = full ? ink : ink + "84";
        if (p.slot === 8) {
          c2.beginPath();
          c2.moveTo(0, -12);
          c2.lineTo(3.7, -5);
          c2.lineTo(3, 3);
          c2.lineTo(6, 9);
          c2.lineTo(0, 6);
          c2.lineTo(-6, 9);
          c2.lineTo(-3, 3);
          c2.lineTo(-3.7, -5);
          c2.closePath();
          if (full) {
            c2.fillStyle = ink;
            c2.fill();
            line(c2, base, 1.2, -3, -4, 3, -4);
          }
          c2.lineWidth = 1;
          c2.strokeStyle = glass;
          c2.stroke();
          c2.restore();
          continue;
        }
        c2.beginPath();
        c2.moveTo(-3.14, 6);
        c2.lineTo(-3.14, -3);
        c2.quadraticCurveTo(-2.64, -8.25, -0.38, -9.88);
        c2.quadraticCurveTo(2.9, -8.64, 3.05, -3);
        c2.lineTo(3.05, 6);
        c2.closePath();
        if (full) {
          c2.fillStyle = glass;
          c2.fill();
        }
        c2.strokeStyle = glass;
        c2.lineWidth = full ? 0.71 : 1.05;
        c2.stroke();
        if (full) {
          stroke(c2, night ? "#66636b" : "#939298", 1.86, -5, 2.45, 5, 0.36, 0.82);
          line(c2, base, 0.91, -3, -3.25, 2.9, -3.42);
          line(c2, base + "ba", 0.78, -2, 4.75, 2.5, 4.55);
        }
        line(c2, glass, 1.9, -3, 8, 3.2, 8);
        c2.restore();
      }
      c2.restore();
      shade.botKey = botKey;
    }
    op(c.ref, 47, shade.hudTop.ref, shade.hudBottom.ref);
    const age = g.time - g.waveBegan, clear = g.rest > 0;
    const major = g.boss && g.boss.life > 0 && g.boss.kind >= 7;
    if (clear || age < 1.86) {
      const u = clear ? g.rest : age;
      const alpha = clamp(u / 0.14) * clamp(((clear ? 0.98 : 1.86) - u) / 0.37);
      c.save();
      c.globalAlpha = alpha;
      const y = (major ? 141 : 108) - (1 - alpha) * 8;
      const msg = "WAVE " + g.wave + (clear ? " CLEAR" : g.wave === 20 ? " / NIGHTMARE" : "");
      c.translate(X, y);
      for (let i = 0; i < 12; i++) {
        const reach = (clear ? 93 : g.wave === 20 ? 119 : 63) * (1 - 4e-3 * (i - 6) ** 2);
        stroke(c, "#0b0b10dd", -reach + sin2(i * 3) * 5, i * 2.45 - 12, reach + cos2(i * 4) * 5, i * 2.5 - 13, 2.7, 1.9);
      }
      write(c, msg, 0, 0, 18, W, g.wave === 20 ? 209 : 157);
      c.restore();
    }
    if (major) {
      const b = g.boss;
      write(c, ["THE HEARSE", "THE WIDOW", "THE ECLIPSE"][b.kind - 7], X, 96, 19, W, 202);
      line(c, "#e5e4e352", 2, X - 75, 111, X + 75, 111);
      stroke(c, ink, X - 75, 111, X - 75 + 150 * b.life, 111, 1.6, 1.2);
    }
  }
  function nightEyes(c, api, boss, dim) {
    const count = api.eye_count();
    if (!count) return;
    const ptr = api.eye_pixels();
    const mask = new Uint32Array(ptr, 0, count);
    const [width, , base] = hunterSheet;
    c.save();
    c.translate(boss.x - width / 4, boss.y - base / 2);
    c.globalAlpha = dim * 0.94;
    c.fillStyle = "#fff";
    c.beginPath();
    for (const i of mask) c.rect(i % width / 2, Math.floor(i / width) / 2, 0.55, 0.55);
    c.fill();
    c.restore();
  }
  function fieldArt(w, h) {
    const bleed = 38, fullHeight = h + bleed;
    let blocks, lastX, lastY;
    const shade = {}, drawActor = painter(), cache2 = /* @__PURE__ */ new Map(), blood = bleeds();
    let pitch, nx, ny, veil;
    function grid(step) {
      pitch = step;
      nx = Math.ceil((w + 66) / pitch);
      ny = Math.ceil((fullHeight + 66) / pitch);
      veil = paper(nx, ny);
    }
    let ride;
    return function draw(c, g, reduced = false, limited = false) {
      const step = limited ? 6 : 4;
      if (pitch !== step) grid(step);
      const { time: t, player: p, cam } = g, left = cam.x - w / 2, top = cam.y - h / 2 - bleed;
      const visible = (x, y, pad = 66) => x > left - pad && x < left + w + pad && y > top - pad && y < top + fullHeight + pad;
      const dark2 = g.dark;
      const layer = [], posts = [];
      let inCorn = false;
      c.save();
      const feeding = g.boss?.prey === -1 || g.eaten;
      const tilt = g.haze > 0 && !p.down && !reduced && op(c.ref, 64);
      if (!reduced) {
        c.translate(g.shakeX, g.shakeY);
        if (g.haze > 0 && !p.down && !tilt) {
          const k = clamp(g.haze * 1.55) * clamp((5 - g.haze) * 3.7);
          c.translate(w * 0.5, h * 0.5);
          c.rotate(0.014 * k * sin2(t * 3.35));
          c.scale(1 + 0.024 * k, 1 + 0.024 * k);
          c.translate(-w * 0.5, -h * 0.5);
        }
        const close = clamp(p.down * 1.28);
        const zoom = 1.022 + 0.105 * Math.pow(p.hit / 0.4, 1.7) + (feeding ? 0.71 * close * close * (3 - 2 * close) : 0);
        c.translate(w / 2, h / 2);
        c.scale(zoom, zoom);
        c.translate(-w / 2, -h / 2);
      }
      c.translate(-left, -top - bleed);
      if (ride !== g.serial) {
        cache2.clear();
        ride = g.serial;
      }
      for (const patch of cache2.values()) patch.visible = false;
      const api = g.cast.api;
      const flat = tilt || p.down || !(g.haze > 0);
      if (flat && g.boss && g.boss.x > left - 203 && g.boss.x < left + w + 203 && g.boss.y > top - 174 && g.boss.y < top + fullHeight + 370) {
        const boss2 = g.boss;
        const depth = boss2.y + (boss2.prey !== -3 ? 42 : 0) - 950 * clamp((boss2.dead - 0.62) * 1.4);
        const behind = !p.down && depth > p.y && depth - p.y < hunterSheet[2] / 2 + 14 && abs(boss2.x - p.x) < 132;
        op(c.ref, 63, boss2.dead, boss2.x, boss2.y, +behind, boss2.life, g.serial, +!!(boss2.burn || boss2.prey !== -3 || boss2.wind));
      }
      if (flat) {
        inCorn = op(c.ref, 53, left, top, w, fullHeight, t, p.x, p.y, dark2, g.serial, +g.nightmare, g.effects, g.scarsAt);
        for (const char of g.scars) {
          const { x, y, i, j, k } = char, wide = char.width / 120;
          if (t < char.start || x > left + w + 54 || x + 178 * wide < left - 20 || y < top - 20 || y > top + fullHeight + 104) continue;
          const key = "c" + i + "," + j + "," + k, n = (i + 3122) * 8275 + (j + 101) * 3105 + k * 4099 >>> 0;
          if ((!char || t - char.start < 1.7) && p.x > x + 4 && p.x < x + 120 * wide && p.y - y >= -14 && p.y - y < 20) inCorn = true;
          const near = hypot2(p.x - x - 60 * wide, p.y - y + 18);
          layer.push([y, () => {
            const age = char ? t - char.start : -1;
            const frame = age > 2.4 ? -2 : -3 - Math.floor(age * 14);
            const strip = surface2(
              cache2,
              key,
              392,
              208,
              api,
              frame,
              () => api.corn(x, y, n, age, (char?.origin ?? x) - x, wide)
            );
            if (char) scorched(c, char, t, reduced, n);
            c.globalAlpha = (0.98 - 0.69 * clamp((75 - near) / 39) * (1 - clamp(age))) * (1 - dark2 * 0.11);
            c.drawImage(strip, x - 39.2 * wide, y - 89.5, 196 * wide, 104);
            c.globalAlpha = 1;
          }]);
        }
      } else {
        for (let i = Math.floor(left / 192); i <= (left + w) / 192; i++)
          for (let j = Math.floor(top / 192); j <= (top + fullHeight) / 192; j++) {
            const tile = surface2(cache2, "d" + i + "," + j, 384, 384, api, g.nightmare, () => api.dirt_tile(i, j));
            c.drawImage(tile, i * 192, j * 192, 192.45, 192.45);
          }
        const x0 = Math.floor(left / XSTEP), y0 = Math.floor(top / YSTEP);
        if (x0 !== lastX || y0 !== lastY) {
          blocks = [];
          lastX = x0;
          lastY = y0;
          for (let i = x0 - 1; i <= x0 + 2; i++) for (let j = y0 - 1; j <= y0 + 5; j++) {
            const rows = new Float32Array(api.crop_rows(i, j)), lines = [];
            const seedNum = (i + 3122) * 8275 + (j + 101) * 3105;
            for (let k = 0; k < 10; k++) {
              const x = rows[k * 3], y = rows[k * 3 + 1], wide = rows[k * 3 + 2];
              if (wide) lines.push({ x, y, wide, k, key: "c" + i + "," + j + "," + k, n: seedNum + k * 4099 >>> 0, rPhase: k * 0.618 + seedNum % 31 / 31 });
            }
            blocks.push({ i, j, a: pole(i, j), b: pole(i, j + 1), lines });
          }
        }
        for (const { i, j, a, b, lines } of blocks) {
          if (visible(a.x, a.y, 440)) {
            a.light = api.lamp_power(i, j, t);
            posts.push([a, b]);
            if (abs(a.x - cam.x) < w / 2 + 78 && a.y > top - 40 && a.y < top + fullHeight + 209) {
              c.globalAlpha = 0.9 - 0.64 * dark2;
              fill(c, "#1718215c", a.x - 5, a.y + 1, a.x + 1, a.y - 3, a.x + 90, a.y + 35, a.x + 88, a.y + 39);
              for (let k = -2; k < 3; k++) line(c, "#1b1a234d", 1, a.x + k * 3, a.y, a.x + 93 + k * 3, a.y + 37);
              line(c, "#16172169", 2.2, a.x + 58, a.y + 32, a.x + 94, a.y + 23);
              c.globalAlpha = 1;
              layer.push([a.y, () => {
                if (abs(p.x - a.x) < 24 && a.y > p.y && a.y - p.y < 200) c.globalAlpha = 0.35;
                lamppost(c, a, g, cache2);
                c.globalAlpha = 1;
              }]);
            }
          }
          for (const { x, y, wide, k, key, n, rPhase } of lines) {
            if (!wide || x > left + w + 54 || x + 178 * wide < left - 20 || y < top - 20 || y > top + fullHeight + 104) continue;
            const char = g.scars.length && g.scars.find((row) => row.i === i && row.j === j && row.k === k && t >= row.start);
            if ((!char || t - char.start < 1.7) && p.x > x + 4 && p.x < x + 120 * wide && p.y - y >= -14 && p.y - y < 20) inCorn = true;
            const near = hypot2(p.x - x - 60 * wide, p.y - y + 18);
            layer.push([y, () => {
              const age = char ? t - char.start : -1;
              const frame = age > 2.4 ? -2 : char ? -3 - Math.floor(age * 14) : Math.floor(t * (near < 98 ? limited ? 14 : 22 : limited ? 4 : 7) + rPhase);
              const strip = surface2(
                cache2,
                key,
                392,
                208,
                api,
                frame,
                () => api.corn(x, y, n, age, (char?.origin ?? x) - x, wide)
              );
              if (char) scorched(c, char, t, reduced, n);
              c.globalAlpha = (0.98 - 0.69 * clamp((75 - near) / 39) * (1 - clamp(age))) * (1 - dark2 * 0.11);
              c.drawImage(strip, x - 39.2 * wide, y - 89.5, 196 * wide, 104);
              c.globalAlpha = 1;
            }]);
          }
          if (i * XSTEP < left + w + 21 && (i + 1) * XSTEP > left - 21 && j * YSTEP < top + fullHeight + 21 && (j + 1) * YSTEP > top - 21) op(c.ref, 45, i, j, t, left, top, w, fullHeight, XSTEP, YSTEP);
        }
      }
      for (const a of g.graves) {
        if (!visible(a.x, a.y, 125)) continue;
        if (flat && (a.x < left - 54 || a.x > left + w + 54 || a.y < top - 24 || a.y > top + fullHeight + 104)) continue;
        const soilKey = "soil" + a.x + "," + a.y + "," + a.r;
        let soil = shade[soilKey];
        if (!soil) {
          soil = paper(80, 96, 2);
          soil.translate(40 - a.x, 40 - a.y);
          graveSoil(soil, g, a);
          op(soil.ref, 52);
          shade[soilKey] = soil;
        }
        c.drawImage(soil.canvas, a.x - 40, a.y - 40, 80, 96);
        layer.push([a.y, () => {
          if (abs(p.x - a.x) < 19 && a.y > p.y && a.y - p.y < 73) c.globalAlpha = 0.47;
          const idx = "grave" + a.x + "," + a.y + "," + a.r + "," + a.k;
          let s = shade[idx];
          if (!s || abs(p.x - s.ox) > 8 || abs(p.y - s.oy) > 8) {
            s ?? (s = paper(116, 128, 2));
            s.clearRect(0, 0, 116, 128);
            s.save();
            s.translate(58 - a.x, 104 - a.y);
            stone(s, g, a);
            s.restore();
            op(s.ref, 52);
            s.ox = p.x;
            s.oy = p.y;
            shade[idx] = s;
          }
          c.drawImage(s.canvas, a.x - 58, a.y - 104, 116, 128);
          if (a.k === 3) stoneFlame(c, g, a);
          c.globalAlpha = 1;
        }]);
      }
      if (inCorn) meadow(c, g, visible, layer, reduced);
      for (let id = 0; id < 2; id++) {
        const x = id ? 267 : 52, y = id ? 285 : -136;
        if (!visible(x, y, 170)) continue;
        let mark = shade["trail" + id];
        if (!mark) {
          mark = paper(296, 300, 2);
          mark.translate(148 - x, 150 - y);
          evidence(mark, g, drawActor, (u, v) => u === x && v === y);
          op(mark.ref, 52);
          shade["trail" + id] = mark;
        }
        c.drawImage(mark.canvas, x - 148, y - 150, 296, 300);
      }
      fragments(c, g, drawActor, visible, layer);
      blood(c, g, visible);
      for (let i = 0; i < g.piles.length; i++) {
        const rem = g.piles[i], age = t - rem.born;
        if (age < 2.6 || !visible(rem.x, rem.y, 100)) continue;
        const bone = rem.bare && !rem.charred;
        const image = surface2(
          cache2,
          "bone" + i,
          272,
          288,
          api,
          (bone ? "-" : "+") + rem.born + "," + rem.x + "," + rem.y,
          () => bone ? api.bones(i) : api.settled(i),
          rem
        );
        c.globalAlpha = 0.88 * clamp((16 - age) / 4);
        c.drawImage(image, rem.x - 68, rem.y - 85.5, 136, 144);
        c.globalAlpha = 1;
      }
      for (let i = 0; i < g.husks.length; i++) {
        const rem = g.husks[i];
        if (!visible(rem.x, rem.y, hunterSheet[2] / 2 + 14)) continue;
        const image = surface2(
          cache2,
          "h" + i,
          hunterSheet[0],
          hunterSheet[1],
          api,
          rem.bare ? -rem.born : rem.born,
          () => rem.bare ? api.fossil(i) : api.husk(i),
          rem
        );
        c.globalAlpha = rem.bare ? 0.98 : 0.86;
        c.drawImage(image, rem.x - hunterSheet[0] / 4, rem.y - hunterSheet[2] / 2, hunterSheet[0] / 2, hunterSheet[1] / 2);
        c.globalAlpha = 1;
      }
      for (const a of g.graves) if (visible(a.x, a.y, 125)) shadow(c, a.x, a.y, a.r + 1, a.k === 3 ? 1.22 : 0.87);
      cases(c, g, visible, layer);
      castOff(c, g, layer, reduced);
      if (!p.down) shadow(c, p.x, p.y, p.pony ? 29 : 11, 1 + 0.045 * sin2(t * 9), reduced ? null : t * 7.5);
      for (const e of g.runners) {
        if (e.dead >= 2.6 || e.hidden || !visible(e.x, e.y, 90)) continue;
        const alpha = feeding ? 1 - 0.56 * clamp(p.down * 3) : 1;
        if (!e.dead) {
          const low = e.wound & 4 ? clamp(e.since * 3) : 0;
          shadow(c, e.x, e.y, 10 + 11 * low, 1 - 0.25 * low + 0.05 * sin2(t * 8 + e.id), reduced ? null : t * 7.5 + e.id * 2.41);
        }
        layer.push([e.y, () => {
          c.globalAlpha = alpha * (1 - 0.12 * clamp((e.dead - 1) / 1.5));
          if (!(!e.burn && op(c.ref, 58, e.id, e.dead, e.x, e.y, +(e.dead > 1.1), e.hits, g.serial))) drawActor(
            c,
            g.cast.api,
            e.id,
            e.x,
            e.y,
            e.dead,
            1,
            null,
            !e.dead && e.burn > 0 ? (pixels, w2, base) => burnActor(c, e, g, reduced, pixels, w2, base) : null
          );
          c.globalAlpha = 1;
        }]);
      }
      const boss = g.boss;
      const inFrame = boss && (!flat || boss.x > left - 203 && boss.x < left + w + 203 && boss.y > top - 174 && boss.y < top + fullHeight + 370);
      let needRiderMask = false;
      if (inFrame) {
        if (!boss.dead) shadow(c, boss.x, boss.y, 18, 1.36);
        const depth = boss.y + (boss.prey !== -3 ? 42 : 0) - 950 * clamp((boss.dead - 0.62) * 1.4);
        const behind = !p.down && depth > p.y && depth - p.y < hunterSheet[2] / 2 + 14 && abs(boss.x - p.x) < 132;
        needRiderMask = behind;
        layer.push([depth, () => {
          c.globalAlpha = 1 - 0.14 * clamp((boss.dead - 0.66) / 0.88);
          if (!(!behind && op(c.ref, 58, -2, boss.dead, boss.x, boss.y, 0, boss.life, g.serial, +!!(boss.burn || boss.prey !== -3 || boss.wind)))) drawActor(c, api, -2, boss.x, boss.y, boss.dead, 1, behind ? p : null);
          c.globalAlpha = 1;
        }]);
      }
      if (!g.eaten && !(feeding && boss?.age >= 0.15))
        layer.push([p.y + (p.down ? 90 : 0), () => !needRiderMask && op(c.ref, 58, -1, feeding ? 0 : p.down, p.x, p.y, 0, 1.11 + 0.09 * p.hit / 0.4, g.serial) || drawActor(c, api, -1, p.x, p.y, feeding ? 0 : p.down, 1.11 + 0.09 * p.hit / 0.4)]);
      if (g.blast) layer.push([g.blast.y, () => eruption(c, g, reduced)]);
      for (const a of g.flares) layer.push([a.y + 8, () => burst(c, a, reduced, a.radius)]);
      if (flat) {
        layer.sort((a, b) => a[0] - b[0]);
        for (let n = 0; n < layer.length; n++) {
          const item = layer[n];
          op(c.ref, 54, item[0]);
          item[1]();
        }
        op(c.ref, 55, left, top, w, fullHeight);
      } else {
        layer.sort((a, b) => a[0] - b[0]);
        for (const item of layer) item[1]();
        for (const [a, b] of posts) {
          const u = tip(g, a), v = tip(g, b);
          if (max2(u.x, v.x) > left - 75 && min2(u.x, v.x) < left + w + 48 && max2(u.y, v.y) > top - 86 && min2(u.y, v.y) < top + fullHeight + 60) wire(c, g, a, b);
        }
      }
      for (const [key, patch] of cache2) if (!patch.visible) cache2.delete(key);
      for (const b of g.birds) bat(
        c,
        b.x,
        b.y + sin2(b.z * 12) * 1.8,
        0.58 - b.z * 0.045,
        b.z * 27 + 1 + b.phase,
        sin2(3.78 * b.z) * 0.75
      );
      const lx = Math.floor((left - 28) / pitch) * pitch, ly = Math.floor((top - 28) / pitch) * pitch;
      const dim = api.outage(t);
      if (dim > 0) spray(c, g);
      const ptr = api.lightmap(lx, ly, nx, ny, pitch);
      const light = new Uint8ClampedArray(ptr, 0, nx * ny * 4);
      if (flat) op(veil.ref, 57, light.buffer, !__PRINT__2 && !g.nightmare && dark2 > 0.2 ? (dark2 - 0.2) * 0.044 : 0);
      else veil.putImageData(new ImageData(__PRINT__2 ? stainLight(light) : light, nx, ny), 0, 0);
      c.drawImage(veil.canvas, lx - pitch * 0.5, ly - pitch * 0.5, nx * pitch, ny * pitch);
      if (!__PRINT__2 && !g.nightmare && dark2 > 0.2 && !flat) {
        op(c.ref, 51, (dark2 - 0.2) * 0.044);
      }
      if (__PRINT__2) varnish(c, w, h, left, top);
      if (flat) op(c.ref, 56, left, top, w, fullHeight);
      else for (const [a] of posts) {
        const q = tip(g, a), x = q.x + 24, y = q.y + 37;
        if (a.light > 0 && visible(x, y, 40)) {
          c.globalAlpha = a.light;
          mist(c, x, y, 11 + 16 * a.light, [[0, "#fff"], [0.2, "#ffffff99"], [1, "#ffffff00"]]);
          oval(c, W, x, y, 2.55, 2.15);
          c.globalAlpha = 1;
        }
      }
      if (dim > 0 && inFrame && !boss.dead) nightEyes(c, api, boss, dim);
      exposure(c, g, reduced);
      rushEcho(c, g, reduced);
      if (g.toss && !g.blast) eruption(c, g, reduced);
      if (!dim) spray(c, g);
      c.restore();
      if (tilt) {
        if (g.rush > 7.25) effectScreen(c, { player: p, time: t, rush: g.rush, haze: 0 }, w, h, shade, reduced);
        op(c.ref, 65, t, clamp(g.haze * 1.55) * clamp((5 - g.haze) * 3.7), g.shakeX, g.shakeY);
      } else effectScreen(c, g, w, h, shade, reduced);
      if (p.hit > 0.015) op(c.ref, 51, p.hit * 0.7, 1);
      if (!p.down) {
        coat(c, w, h, g, shade);
        charge(c, g, w, h, reduced);
      } else {
        const fade = clamp((p.down - (feeding ? 2.67 : 1.05)) / 0.42);
        c.fillStyle = "rgba(9,9,11," + fade + ")";
        c.fillRect(0, -bleed, w, fullHeight);
      }
    };
  }

  // dead-west/web/sound.js
  var times = { "hit": [[0, 0.206], [0.246, 0.206], [0.492, 0.206]], "drop": [[0.738, 0.32], [1.098, 0.32], [1.458, 0.32]], "land": [[1.818, 0.3], [2.158, 0.3], [2.498, 0.3]], "trot": [[2.838, 0.285], [3.163, 0.285], [3.488, 0.285]], "cry": [[3.813, 0.84], [4.693, 0.84], [5.573, 0.84], [6.453, 0.81], [7.303, 0.84]], "fire0": [[8.183, 0.94], [9.163, 0.94], [10.143, 0.94]], "load0": [[11.123, 1.03]], "set0": [[12.193, 0.285]], "fire1": [[12.518, 0.33], [12.888, 0.33], [13.258, 0.33]], "load1": [[13.628, 1.5]], "set1": [[15.168, 0.285]], "fire2": [[15.493, 0.436], [15.969, 0.436], [16.445, 0.436]], "load2": [[16.921, 1.34]], "set2": [[18.301, 0.285]], "fire3": [[18.626, 0.84], [19.506, 0.84], [20.386, 0.84]], "load3": [[21.266, 1.23]], "set3": [[22.536, 0.285]], "fire4": [[22.861, 0.69], [23.591, 0.69], [24.321, 0.69]], "load4": [[25.051, 1.46]], "set4": [[26.551, 0.285]], "fire5": [[26.876, 0.54], [27.456, 0.54], [28.036, 0.54]], "load5": [[28.616, 1.44]], "set5": [[30.096, 0.285]], "fire6": [[30.421, 0.21], [30.671, 0.21], [30.921, 0.21]], "load6": [[31.171, 2.18]], "set6": [[33.391, 0.285]], "fire7": [[33.716, 0.265], [34.021, 0.265], [34.326, 0.265]], "load7": [[34.631, 1.83]], "set7": [[36.501, 0.285]], "skitter": [[36.826, 0.39], [37.256, 0.39], [37.686, 0.39]], "wet": [[38.116, 0.27], [38.426, 0.27], [38.736, 0.27]], "gulp": [[39.046, 0.57], [39.656, 0.57], [40.266, 0.57]], "crit": [[40.876, 0.39], [41.306, 0.39], [41.736, 0.39]], "crash": [[42.166, 0.71]], "click": [[42.916, 0.285]], "damage": [[43.241, 0.83]], "clear": [[44.111, 0.82]], "gift": [[44.971, 0.7]], "fail": [[45.711, 1.45]], "call": [[47.201, 0.85]], "hoof": [[48.091, 0.25], [48.381, 0.28]], "case": [[48.701, 0.248], [48.989, 0.248], [49.277, 0.248], [49.565, 0.248], [49.853, 0.248]], "howl": [[50.141, 1.39], [51.571, 1.39], [53.001, 1.39], [54.431, 1.39], [55.861, 1.39], [57.291, 1.39], [58.721, 1.39], [60.151, 1.39], [61.581, 1.39], [63.011, 1.39], [64.441, 1.39], [65.871, 1.39], [67.301, 1.39], [68.731, 1.39]], "warning": [[70.161, 1.98], [72.181, 1.98], [74.201, 1.98], [76.221, 1.98], [78.241, 1.98], [80.261, 1.98], [82.281, 1.98]], "angry": [[84.301, 1.06], [85.401, 1.06], [86.501, 1.06], [87.601, 1.06], [88.701, 1.06], [89.801, 1.06], [90.901, 1.06], [92.001, 1.06], [93.101, 1.06], [94.201, 1.06], [95.301, 1.06], [96.401, 1.06], [97.501, 1.06], [98.601, 1.06]], "die": [[99.701, 1.69], [101.431, 1.69], [103.161, 1.69], [104.891, 1.69], [106.621, 1.69], [108.351, 1.69], [110.081, 1.69]], "bundle": [[111.811, 0.66], [112.511, 0.66]], "ember": [[113.211, 0.66], [113.911, 0.66]], "bottle": [[114.611, 0.66], [115.311, 0.66]], "lob": [[116.011, 0.33], [117.701, 0.33], [119.391, 0.33]], "boom": [[116.381, 1.28], [118.071, 1.28], [119.761, 1.28]], "rotor": [[121.081, 1]], "roar": [[122.121, 1]] };
  function track() {
    let on = true, wind = 0;
    const recent = {}, last = {};
    function cue(name, volume = 1, pan = 0, pitch = 1, kind = 0, slot = -1) {
      if (!on) return;
      if (name === "fire7") name = "roar";
      if (name === "fire8") name = "boom";
      if (name === "load8" || name === "set8") name = name.slice(0, -1) + "3";
      if (name === "gulpSip") name = "gulp";
      const list = times[name];
      if (!list) return;
      const t = performance.now(), floor2 = ["wet", "hit"].includes(name) ? 76 : name === "case" ? 74 : name === "skitter" ? 128 : name === "trot" ? 109 : 39;
      if (t - (recent[name] ?? -999) < floor2) return;
      recent[name] = t;
      const specific = kind >= 3 && kind <= 9 && ["warning", "howl", "angry", "die"].includes(name);
      const count = specific ? list.length / 7 : list.length, key = specific ? name + kind : name;
      const prev = last[key], next = prev === void 0 ? Math.floor(Math.random() * count) : (prev + 1 + Math.floor(Math.random() * Math.max(1, count - 1))) % count;
      last[key] = next;
      const i = (specific ? (kind - 3) * count : 0) + next;
      const [start, duration] = list[i], gun = name.startsWith("fire") ? +name.slice(4) : -1;
      const rate = pitch * (0.964 + 0.072 * Math.random()) * ([0.973, 0.84, 1.156, 0.94, 0.911, i % 2 ? 0.931 : 0.996, 1.07][gun] ?? 1);
      const level = volume * (["skitter", "trot"].includes(name) ? 0.79 : [0.97, 0.81, 0.89, 0.86, 0.92, 0.88, 0.85][gun] ?? 1);
      hear(start, duration, rate, level);
      if (gun === 6) hear(times.rotor[0][0], 0.18, 0.97, 0.32);
    }
    return { cue, enable(v) {
      on = v;
      hear(-1, v ? wind : 0);
    }, unlock() {
    }, wind(v) {
      wind = v;
      hear(-1, on ? v : 0);
    }, night(v) {
      if (on) hear(-2, v);
    }, quiet() {
      wind = 0;
      hear(-1, 0);
    }, close() {
      hear(-1, 0);
    } };
  }

  // dead-west/web/index.js
  var __PRINT__3 = false;
  var prefs = "highmoon.nightwire.1";
  var read = () => {
    try {
      return JSON.parse(localStorage.getItem(prefs)) || {};
    } catch {
      return {};
    }
  };
  function highmoon(host) {
    const frame = document.createElement("div"), canvas = document.createElement("canvas");
    frame.className = "high-moon";
    frame.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:#09090b;touch-action:none;user-select:none;-webkit-user-select:none;overscroll-behavior:none;-webkit-tap-highlight-color:transparent";
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.style.cssText = "display:block;position:absolute;touch-action:none;outline:none;cursor:pointer";
    frame.append(canvas);
    host.replaceChildren(frame);
    globalThis.playCanvas = canvas;
    globalThis.sceneInfo = frame;
    const c = canvas.getContext("2d", { alpha: false }), sound2 = track(), keys = /* @__PURE__ */ new Set();
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let w = 360, h = 800, scale = 1, noise, drawField, drag = null, down = 0, active = false;
    let lastDraw = -1, g = null, t = 0, then = 0, painted = -1e5, raf = 0, acc = 0, status = "", best = 0, on = true, ready = false;
    let slow = 0, limited = false;
    const scene = () => g?.mode || "title";
    const enabled = () => active && !document.hidden && !globalThis.__heroAway;
    const high = (record) => Number.isSafeInteger(record.bestWave) ? Math.max(0, record.bestWave) : 0;
    function syncRecord() {
      if (parent !== window) parent.postMessage({ type: "violet:west-record", wave: best }, "*");
    }
    function receiveRecord(event) {
      if (event.source !== parent || event.data?.type !== "violet:west-best") return;
      const wave = event.data.wave;
      if (Number.isSafeInteger(wave) && wave > best) {
        best = wave;
        painted = -1e5;
        status = "";
      }
    }
    const save = () => {
      const saved = read();
      best = Math.max(best, high(saved));
      syncRecord();
      try {
        localStorage.setItem(prefs, JSON.stringify({ ...saved, on, bestWave: best }));
      } catch {
      }
    };
    const restore = () => {
      const saved = read();
      on = saved.on !== false;
      best = Math.max(best, high(saved));
      sound2.enable(on);
    };
    function resize() {
      const a = frame.clientWidth, b = frame.clientHeight;
      if (!a || !b || !active) return;
      const fitted = Math.min(b, a * 2.4);
      const width = Math.min(a, fitted * 0.742);
      const prevWidth = w;
      w = Math.round(h * width / fitted);
      scale = 720 / w;
      if (canvas.width === Math.round(w * scale) && canvas.height === 1600 && canvas.style.width === width + "px" && canvas.style.height === fitted + "px") return;
      canvas.width = Math.round(w * scale);
      canvas.height = 1600;
      canvas.style.width = width + "px";
      canvas.style.height = fitted + "px";
      c.setTransform(canvas.width / w, 0, 0, 1528 / h, 0, 72);
      c.lineCap = c.lineJoin = "round";
      painted = -1e5;
      if (w !== prevWidth) drawField = null;
    }
    const resizeObs = new ResizeObserver(resize);
    let mouse = null;
    function resetInputs() {
      keys.clear();
      down = 0;
      drag = null;
      if (g) g.held = 0;
    }
    function pointer() {
      if (!g) return;
      const live = scene() === "play" && !g.player.down;
      const [x, y] = mouse || [-1, -1];
      const k = mouse && live ? g.point(x, y, w) : 0;
      const hover = k && down !== "run" && down !== "slide" ? k : 0;
      if (g.hover !== hover) {
        g.hover = hover;
        painted = -1e5;
      }
      const cursor = !live || hover ? "pointer" : mouse && (y < 116 || y > h - 117) ? "default" : "none";
      if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
      const label = hover === 2 ? "Pause (P)" : hover === 4 ? "Change gun (G)" : hover === 7 ? "Reload (R)" : "";
      if (canvas.title !== label) canvas.title = label;
    }
    function hoverAt(e, xy) {
      mouse = e.pointerType === "touch" ? null : xy;
      pointer();
    }
    canvas.onpointerenter = (e) => hoverAt(e, point(e));
    canvas.onpointerleave = () => {
      mouse = null;
      pointer();
    };
    function flipSound() {
      on = !on;
      sound2.enable(on);
      save();
      if (on) {
        sound2.unlock();
        sound2.cue("click");
        if (scene() === "play") sound2.wind(0.118);
      }
      painted = -1e5;
      window.violetSound?.sync();
    }
    function handle(k) {
      if (!ready || !k || k === "run") return;
      if (k === 6) {
        flipSound();
      } else {
        if (scene() !== "play" || k < 20 && k !== 7) resetInputs();
        if ([1, 5, 9, 10, 11, 12, 13, 14, 15].includes(k) || k >= 20 || k === 2 && scene() === "pause") sound2.unlock();
        const before = scene();
        if (__PRINT__3 && before === "title") skip = true;
        g.action(k);
        if (before !== scene()) {
          limited = scene() === "play";
          resize();
          if (scene() === "play") sound2.wind(0.118);
          else if (["pause", "rack", "title"].includes(scene())) sound2.quiet();
          if (scene() === "title" || k === 1) {
            drawField = null;
            slow = 0;
          }
          acc = 0;
          then = performance.now();
        }
      }
      painted = -1e5;
    }
    function pause() {
      handle(2);
    }
    function actionAt(x, y) {
      if (!ready || x < 0 || x > w || y < 0 || y > h) return 0;
      return g.point(x, y, w) || (scene() === "play" ? "run" : 0);
    }
    function point(e) {
      const b = canvas.getBoundingClientRect();
      return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height];
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || !enabled()) return;
      e.preventDefault();
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = point(e);
      if (__PRINT__3 && scene() === "title" && !skip && t - openedAt < 2.78) {
        skip = true;
        painted = -1e5;
        return;
      }
      down = actionAt(x, y);
      drag = { x, y, u: x, v: y, id: e.pointerId };
      painted = -1e5;
      g.held = down;
      hoverAt(e, [x, y]);
      if (down === "run" || down === 7) sound2.unlock();
    };
    canvas.onpointermove = (e) => {
      if (!ready || !e.isPrimary) return;
      const [x, y] = point(e);
      hoverAt(e, [x, y]);
      if (!drag || drag.id !== e.pointerId) return;
      drag.u = x;
      drag.v = y;
      const d = Math.hypot(x - drag.x, y - drag.y);
      if (down === 7 && d > 6) down = Math.abs(drag.v - drag.y) > Math.abs(drag.u - drag.x) ? "run" : "slide";
      g.held = down;
      if (d > 44) {
        drag.x = x - (x - drag.x) * 44 / d;
        drag.y = y - (y - drag.y) * 44 / d;
      }
    };
    canvas.onpointerup = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const xy = point(e), action2 = actionAt(...xy);
      if (down === "slide" && scene() === "play") {
        const dx = drag.u - drag.x;
        if (Math.abs(dx) > 26) handle(20 + nextSlot(g.player.slot, dx < 0 ? 1 : -1));
      } else if (action2 === down) handle(action2);
      drag = null;
      down = 0;
      g.held = 0;
      painted = -1e5;
      hoverAt(e, xy);
    };
    canvas.onlostpointercapture = canvas.onpointercancel = () => {
      drag = null;
      down = 0;
      if (g) g.held = 0;
      pointer();
    };
    function key(e) {
      if (!enabled() || e.metaKey || e.ctrlKey || e.altKey || e.target?.closest?.("input,textarea,button,[contenteditable]")) return;
      const k = e.key.toLowerCase();
      if (!["arrowup", "arrowdown", "arrowleft", "arrowright", "a", "s", "d", "w", "q", "e", "p", "m", " ", "escape", "enter", "1", "2", "3", "4", "5", "6", "7", "8", "9", "g", "n", "r"].includes(k)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type === "keyup") {
        keys.delete(k);
        return;
      }
      if (e.repeat) return;
      keys.add(k);
      if (k === "p" || k === "escape") pause();
      if (k === "m") handle(6);
      if (k === "n" && scene() === "title") handle(5);
      if (k === "r" && scene() === "play") handle(7);
      if (scene() === "play" && (k === "q" || k === "e")) handle(20 + nextSlot(g.player.slot, k === "q" ? -1 : 1));
      if (k === "g") handle(scene() === "rack" ? 8 : 4);
      if (scene() === "pick" && /^[123]$/.test(k)) handle(9 + Number(k));
      else if ((scene() === "rack" || scene() === "play") && /^[1-9]$/.test(k)) handle(19 + Number(k));
      if (k === " " || k === "enter") {
        if (["title", "lost", "won"].includes(scene())) handle(1);
        else if (scene() === "pause") handle(9);
      }
    }
    function input() {
      const held = (a, b) => Number(keys.has(a) || keys.has(b));
      let x = held("arrowright", "d") - held("arrowleft", "a"), y = held("arrowdown", "s") - held("arrowup", "w");
      if (drag && down === "run" && Math.hypot(drag.u - drag.x, drag.v - drag.y) > 6) {
        x = drag.u - drag.x;
        y = drag.v - drag.y;
      }
      return { x, y };
    }
    let inRide = false, front, openedAt = 0, first = true, skip = reduced;
    const pages = menus();
    function syncGlass(next) {
      if (next === inRide) return;
      inRide = next;
      if (next) host.dispatchEvent(new Event("highmoon-start"));
      if (parent !== window) parent.postMessage({ type: "violet:highmoon", inRide }, "*");
    }
    function draw() {
      if (!noise) noise = grain();
      if (scene() === "play") {
        drawField ?? (drawField = fieldArt(w, h));
        drawField(c, g, reduced, limited);
        texture(c, noise, w, h, reduced ? 0 : t, __PRINT__3 ? 0.24 : 0.44, limited);
      } else if (scene() === "title") {
        if (!front) {
          front = cover();
          openedAt = t;
          if (__PRINT__3 && !first) skip = true;
          first = false;
        }
        front(c, w, t - openedAt + (skip ? 4 : 0), down, best, on, g, reduced);
      } else {
        pages(c, w, g, down, best, on);
      }
      if (scene() !== "title") front = null;
      const id = scene() + " " + g.wave + " " + on + " " + g.player.slot + " " + g.night + " " + g.nightmare;
      if (status !== id) {
        if (!__PRINT__3) frame.style.filter = scene() === "play" ? "none" : "grayscale(1)";
        syncGlass(["play", "pick", "rack", "pause"].includes(scene()));
        status = id;
        frame.dataset.state = scene();
        frame.dataset.wave = g.wave;
        frame.dataset.gun = names[g.player.slot];
        frame.dataset.hunt = String(!!g.night);
        frame.dataset.nightmare = String(!!g.nightmare);
        pointer();
        const scores = "Wave " + g.wave + ". Your best " + best + ". High score " + Math.max(best, 30) + ". ";
        const label = {
          title: "Dusk, Night or Nightmare. N changes time. Space to ride.",
          lost: scores + "Press Space to ride again, or choose Title to finish.",
          won: scores + "Ten waves cleared. Press Space to ride on, or choose Title to finish.",
          pick: "Pick one perk. Press 1, 2 or 3.",
          pause: "Press G to change gun or P to resume.",
          rack: "Choose a gun with keys 1 to 9. Escape to return.",
          play: names[g.player.slot] + ". Drag or use WASD to run. Release to fire. Tap a bottom weapon, press Q or E, or swipe across the cartridges to change gun. Tap the name or press G to see all nine. P to pause."
        }[scene()] || "Space to ride again.";
        canvas.setAttribute("aria-label", "Dead West. " + label + " M to toggle sound.");
      }
    }
    function tick(now) {
      if (!enabled() || !ready) return;
      const dt = clamp((now - then) / 1e3, 0, 0.1);
      then = now;
      t += dt;
      if (scene() === "play") {
        if (!limited && g.time > 0.35) {
          slow = Math.max(0, slow + (dt > 0.027 ? 1 : -2));
          if (slow >= 16) {
            limited = true;
            resize();
          }
        }
        const control = input();
        acc += dt;
        const steps = Math.round(acc * 120);
        if (steps) {
          g.advance(control.x, control.y, w, steps);
          acc -= steps / 120;
        }
        if (Math.floor(g.time * 3) !== Math.floor((g.time - dt) * 3)) sound2.night(g.dark * (g.boss?.life > 0 ? 1.12 : 0.56), g.wave, g.nightmare, g.time);
        if (scene() !== "play") {
          limited = false;
          resize();
          resetInputs();
          sound2.wind(0.041);
          if (scene() !== "pick") {
            best = Math.max(best, g.wave);
            save();
          }
        }
      }
      const lettering = !__PRINT__3 && t - openedAt < 2.7;
      const delay = scene() === "play" ? 0 : scene() === "title" && !reduced ? lettering ? 16 : 32 : 500;
      if (now - painted >= delay && (delay || painted < 0 || g.time !== lastDraw)) {
        painted = now;
        lastDraw = g.time;
        draw();
        show(c.ref, +(scene() !== "play"));
      }
      raf = requestAnimationFrame(tick);
    }
    function blur() {
      resetInputs();
      mouse = null;
      pointer();
      if (scene() === "rack") handle(8);
      if (scene() === "play") pause();
    }
    function visibility() {
      cancelAnimationFrame(raf);
      if (!enabled()) {
        blur();
        sound2.quiet();
        return;
      }
      if (!ready) return;
      then = performance.now();
      painted = -1e5;
      raf = requestAnimationFrame(tick);
    }
    function onClose() {
      if (!active) return;
      active = false;
      visibility();
      resizeObs.disconnect();
      window.removeEventListener("message", receiveRecord);
      syncGlass(false);
      status = "";
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("keyup", key, true);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("violet-visibility", visibility);
      drawField = null;
      sound2.close();
    }
    function onOpen() {
      if (active) return;
      active = true;
      if (!ready) Promise.all([prepare(), loadLettering()]).then(() => {
        if (!ready) g = session(sound2.cue);
        ready = true;
        if (active) visibility();
      }).catch((err) => {
        console.error(err);
        canvas.setAttribute("aria-label", "WebAssembly is required to run Dead West.");
        loadLettering().then(() => write(c, "WEBASSEMBLY REQUIRED", w / 2, h / 2, 20)).catch(() => {
          frame.textContent = "Dead West could not open its artwork.";
        });
      });
      window.addEventListener("message", receiveRecord);
      restore();
      window.violetSound?.bind(() => on, flipSound);
      syncRecord();
      resizeObs.observe(frame);
      resize();
      window.addEventListener("keydown", key, true);
      window.addEventListener("keyup", key, true);
      window.addEventListener("blur", blur);
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("violet-visibility", visibility);
      visibility();
    }
    return { onOpen, onClose };
  }

  // <stdin>
  var app = highmoon(new Node());
  app.onOpen();
  globalThis.closeWest = app.onClose;
})();

