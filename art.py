import sys, zlib, json
from pathlib import Path as P
from PIL import Image
pkg=sys.argv[1]
root=P('build')/(pkg+'-art')
out=P('build')/(pkg+'_art.h')
with out.open('w') as f:
 for name,x,y in json.loads((root/'list.json').read_text()):
  im=Image.open(root/(name+'.png')).convert('RGBA')
  buf=zlib.compress(im.tobytes('raw','BGRA'),9)
  (root/(name+'.z')).write_bytes(buf)
  f.write('asm(".pushsection .rodata\\n.balign 4\\nraw_'+name+':\\n.incbin \\"'+str(root/(name+'.z'))+'\\"\\n.popsection");\n')
  f.write('extern const unsigned char raw_'+name+'[];\n')
  f.write('static Art art_'+name+'={'+','.join(map(str,[x,y,*im.size,len(buf)]))+',raw_'+name+',NULL};\n')

