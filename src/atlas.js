import {print as stamp} from './bleed.js'
import {puppet} from './widow.js'
export async function extract(){
 await loadLettering()
 const sheet=surface(buttons.width,buttons.height),menu=surface(1140,384)
 sheet.drawImage(buttons,0,0)
 menu.drawImage(plate,0,0)
 const srcs={buttons:sheet.canvas,title:mark.canvas,menuPaper:menu.canvas}
 for(let [letter,canvas] of atlas)srcs['char'+letter.charCodeAt(0)]=canvas
 for(let i=0;i<9;i++)srcs["stamp"+i]=stamp(i)
 globalThis.parts=srcs;brushes(srcs)
 puppet('veil',plate);puppet('ridge',ridgePlate)
 const data=mark.canvas.getContext('2d').getImageData(0,0,1100,810)
 const a=new Uint8Array(mark.time.length)
 for(let i=0;i<a.length;i++)if(data.data[i*4+3])a[i]=Math.round(mark.time[i]*90)
 let timing=''
 for(let i=0;i<a.length;i+=8192)timing+=String.fromCharCode(...a.subarray(i,i+8192))
 globalThis.timing=btoa(timing)
 return Object.keys(srcs)
}
