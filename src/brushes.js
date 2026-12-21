// Bake only the transparent button ink. Coordinates are the browser's
// 360 by 800 menu space on the phone's 720 by 1528 drawable area.
import {action} from './buttons.js'
import {names} from './game.js'
import {perks} from './press.js'
import {paper} from './ink.js'
export function brushes(parts) {
  const labels = {}
  function stamp(text,size,width,down=0,inverse=0) {
    const id='brush'+Object.keys(labels).length
    const w=2*width+24, h=2*Math.ceil(Math.min(size*4,116)+13)
    const ctx=paper(w,h)
    ctx.translate(w/2,h/2)
    ctx.scale(2,1528/800)
    action(ctx,0,0,text,down,size,width,inverse)
    parts[id]=ctx.canvas
    labels[[text,size,width,down,inverse].join('/')]=id
  }
  for (const down of [0,1]) {
    for (const reverse of [0,1]) stamp('RIDE OUT',32,284,down,reverse)
    for(const text of ['CHANGE GUN','RIDE ON','RIDE AGAIN'])stamp(text,25,268,down)
    stamp('RESUME',28,268,down)
    stamp('END RIDE',21,201,down)
    for(const text of ['BACK','RESUME'])stamp(text,23,220,down)
    stamp('TITLE',21,172,down)
  }
  for(const [text] of perks)stamp(text,21,198)
  for(const text of names)stamp(text,16,161)
  globalThis.brushes=labels
}
