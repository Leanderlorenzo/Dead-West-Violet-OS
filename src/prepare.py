"""Check provenance of the web module and embed the script, timing and sample bank."""
import os,base64,hashlib
from pathlib import Path as P
game=P(os.environ['GAMES'])/'dead-west'
root=game/'web'
data=(root/'actors-data.js').read_text().split('"')[1]
assert data in (game/'standalone/index.html').read_text()
wasm=base64.b64decode(data,validate=True)
print('Original game engine',hashlib.sha256(wasm).hexdigest())
with P('build/media.h').open('w') as f:
 for k,file in [('timing','timing.z'),('script','west.js'),('audio','bank.ul')]:
  path=P('build')/file
  f.write(f'asm(".pushsection .rodata\\n.balign 8\\nraw_{k}:\\n.incbin \\"{path}\\"\\n.byte 0\\n.popsection");\n')
  f.write(f'extern const unsigned char raw_{k}[];\nenum {{len_{k}={path.stat().st_size}}};\n')

