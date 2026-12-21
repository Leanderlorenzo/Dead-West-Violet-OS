// Use the same brush, spacing, rotation, letter weights and down state as
// the browser. Match source pixels to the native UI and cache by label.
exports.apply=function(source,labels){
 const body=source.indexOf(" const title=text==='RIDE OUT'")
 if(body<0)throw Error('The action signature changed')
 return source.slice(0,body)+`
 const id=buttonsByName[[text,size,width,+!!pressed,+!!inverse].join('/')]
 if(id){
   const img=readyButtons[id]??=stock(id)
   const w=img.width/2,h=img.height*800/1528
   c.drawImage(img,x-w/2,y-h/2,w,h)
   return
 }
`+source.slice(body)+'\nconst buttonsByName='+JSON.stringify(labels)+',readyButtons={}\n'
}
