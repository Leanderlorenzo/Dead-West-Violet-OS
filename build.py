#!/usr/bin/env python3
"""Build static PIE applications for the Violet AArch64 runtime."""
import sys, tempfile, os, subprocess, shutil, pathlib, hashlib, concurrent.futures
from pathlib import Path as P
app=P(os.environ.get("VIOLET_AGENT_APP","/Applications/Violet Agent.app"))/'Contents'
tools=app/'Resources/violet-runtime/tools'
tc=app/'Helpers/toolchain'
bin=tc/'bin'
target='aarch64-unknown-linux-musl'
sysroot=tc/'sysroot'/target
lib=sysroot/'lib'
out=P('build')
profiling=bool(os.getenv('WEST_PROFILE'))
dist=P('build/profile' if profiling else 'dist')
for f in out,dist: f.mkdir(exist_ok=True)
sys.path.insert(0,str(tools))
import elf_check, vbundle
def run(*cmd):subprocess.run(list(map(str,cmd)),check=True)
z=P('vendor/zlib-1.3.1')
q=P('vendor/quickjs-2025-09-13')
vg=P('vendor/plutovg-1.2.0')
flags=['--target=aarch64-linux-musl','--sysroot='+str(sysroot),'-isystem',sysroot/'include','-mcpu=cortex-a53','-mno-outline-atomics','-fPIE','-O3','-ffunction-sections','-fdata-sections','-DNDEBUG','-Ibuild','-Isrc','-I'+str(z),'-I'+str(q),'-I'+str(vg/'include'),'-D_GNU_SOURCE','-DPLUTOVG_BUILD_STATIC','-D__STDC_NO_ATOMICS__=1','-DCONFIG_VERSION="2025-09-13"','-DCONFIG_BIGNUM','-Wno-macro-redefined','-Wno-unused-command-line-argument']
def compile_one(path):
 obj=out/(path.stem+'.o')
 if not obj.exists() or obj.stat().st_mtime<max(P(__file__).stat().st_mtime,path.stat().st_mtime) or path.parent==P('src'):
  opts=['-DWEST_METER' if os.getenv('WEST_METER') else '-DWEST_PROFILE'] if profiling and path.parent==P('src') else []
  run(bin/'clang',*flags,*opts,'-c',path,'-o',obj)
 return obj
sources=[z/(k+'.c') for k in 'adler32 crc32 inflate inffast inftrees uncompr zutil compress deflate trees'.split()]
js=[q/(k+'.c') for k in 'quickjs dtoa cutils libregexp libunicode'.split()]+list((vg/'source').glob('*.c'))
def build(pkg):
 seal=out/'seal.o'
 if not seal.exists():
  run(bin/'rustc','--edition=2021','--crate-type=lib','--emit=obj','-C','opt-level=2','-C','panic=abort','-C','relocation-model=pic','-C','codegen-units=1','--target',target,'--sysroot',tc,tools/'relro_seal.rs','-o',seal)
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  objs=list(pool.map(compile_one,sources+js))
 if pkg=='libs':return
 # Recompute incbin lengths even for an incremental C-only rebuild.
 if pkg=='dead-west':
  subprocess.run([sys.executable,'src/prepare.py'],env={**os.environ,'GAMES':str(P('originals').resolve())},check=True)
 base=out/(pkg+'-pkg')
 executable=base/'bin'/pkg
 executable.parent.mkdir(exist_ok=True,parents=True)
 objs.append(compile_one(P('src')/(pkg+'.c')))
 builtins=next(tc.glob('lib/clang/*/lib/linux/libclang_rt.builtins-aarch64.a'))
 run(bin/'clang',*flags,'-static-pie','-nostdlib','-Wl,--gc-sections,-z,text,-z,relro,-z,max-page-size=65536,-s','-fuse-ld=lld','-B'+str(bin),lib/'rcrt1.o',lib/'crti.o',seal,*objs,out/'libwest.a',tc/'lib/rustlib'/target/'lib/self-contained/libunwind.a','-L'+str(lib),'-lc',builtins,lib/'crtn.o','-o',executable)
 raw=executable.read_bytes()
 issues=elf_check.problems(elf_check.inspect(raw,'aarch64'))
 if issues: raise ValueError(issues)
 manifest=('caps: audio-out\n' if pkg in ['roadkill','synth','typewriter','dead-west'] else '').encode()
 raw+=manifest+len(manifest).to_bytes(2,'little')+b'VMF1' if manifest else b''
 executable.write_bytes(raw)
 executable.chmod(0o755)
 (dist/(pkg+'-aarch64.elf')).write_bytes(raw)
 # Keep unrelated local build files and synced copies out of the app.
 with tempfile.TemporaryDirectory(prefix='violet-bundle-') as tmp:
  stage=P(tmp)
  (stage/'bin').mkdir()
  shutil.copyfile(executable,stage/'bin'/pkg)
  (stage/'bin'/pkg).chmod(0o755)
  packed=vbundle.pack_bundle(stage,'bin/'+pkg,manifest.decode())
 assert packed.count(raw)==1
 (dist/(pkg+'.vbdl')).write_bytes(packed)
 print(pkg,len(raw),'bytes',hashlib.sha256(raw).hexdigest())
for pkg in sys.argv[1:]:build(pkg)

