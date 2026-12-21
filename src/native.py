"""Compile the web game's actual Rust entrypoints directly with Violet's SDK."""
import subprocess as sp,os,re,json,shutil
from pathlib import Path as P
game=P(os.environ['GAMES'])/'dead-west'
app=P(os.environ['VIOLET_AGENT_APP'])/'Contents'
tc=app/'Helpers/toolchain'
build=P('build')
source=build/'source'
source.mkdir(exist_ok=True,parents=True)
for name in ['rust','tools']:
    shutil.copytree(game/name,source/name,dirs_exist_ok=True)
canvas=app/'Resources/violet-runtime/apps/lib/violet/src/canvas.rs'
sp.run(['sh','tools/actors.sh'],cwd=source,env={**os.environ,'PREP_ONLY':'yes','VIOLET_CANVAS':str(canvas.absolute())},check=True)
cr=source/'build/actors'
rust=cr/'src/web.rs'
code=rust.read_text().replace('"HIGH MOON"','"DEAD WEST"')
# Keep the browser's original premultiplied pixels. Convert the occupied
# spans in the uploader instead of traversing each entire actor sheet twice.
# The eye index list is needed only during a blackout.
a=code.index("        for (index,col) in self.black.px.iter_mut().enumerate() {")
b=code.index("        self.black.px.as_ptr()",a)
code=code[:a]+"""
        if let Some(mask)=eyes.as_mut() {
            for (i,b) in self.black.px.iter().copied().enumerate() {
                if b==0xfffffae5 {mask.push(i as u32)}
            }
        }
"""+code[b:]
# Live bosses cover only a fraction of a 664x928 sheet. Draw the original
# pose directly on the 332x464 playfield grid. Full sheets are retained for
# remains and their hit/ink bounds, which use the original coordinate system.
code=code.replace('eyes:Vec<u32>,beast:', 'eyes:Vec<u32>,live:Option<Sheet>,beast:').replace('eyes:Vec::new(), beast:', 'eyes:Vec::new(), live:None, beast:')
code=code.replace('let sheet=r.beast.get_or_insert_with(hunter_sheet);','let sheet=r.live.get_or_insert_with(||Sheet::new(332,464,329.5));')
code=code.replace('let v=self.anchor-at*ZOOM;', 'let zoom=if self.black.w==332 {ZOOM*0.5}else{ZOOM};let v=self.anchor-at*zoom;')
code=code.replace('self.black).at(v.0,v.1,ZOOM)', 'self.black).at(v.0,v.1,zoom)')
# The grain of the light field is fixed in world coordinates. Reuse it
# in the overlap of two successive camera positions. Muzzle flashes and light sources stay live.
a=code.index('        for y in 0..ny{',code.index('pub fn lightmap('))
b=code.index('                let bank=land::value',a)
c=code.index('                let dx=d.0',b)
raw=code[b:c]
code=code[:a]+"""
        thread_local! { static PAPER:RefCell<((f32,f32,usize,usize,f32),Vec<[f32;3]>)>=
            const{RefCell::new(((0.,0.,0,0,0.),Vec::new()))}; }
        PAPER.with(|saved|{
        let mut pair=saved.borrow_mut();
        let id=(x0,y0,nx,ny,spacing);
        if pair.0!=id {
            let dx=((x0-pair.0.0)/spacing).round() as isize;
            let dy=((y0-pair.0.1)/spacing).round() as isize;
            let same=nx==pair.0.2&&ny==pair.0.3&&spacing==pair.0.4;
            let left=if same {(-dx).clamp(0,nx as isize) as usize}else{nx};
            let right=(nx as isize-dx).clamp(0,nx as isize) as usize;
            pair.1.resize(nx*ny,[0.;3]);
            if same&&left<right&&dy.unsigned_abs()<ny {
                let start=(-dy).max(0) as usize * nx+left;
                let end=(ny as isize-dy.max(0)-1) as usize * nx+right;
                let offset=dy*nx as isize+dx;
                pair.1.copy_within((start as isize+offset) as usize..(end as isize+offset) as usize,start);
            }
            for y in 0..ny { for x in 0..nx {
                if same && x>=left && x<right && ((y as isize+dy) as usize)<ny {continue}
                let v=V(x0+x as f32*spacing,y0+y as f32*spacing);
"""+raw+"""
                pair.1[y*nx+x]=[bank,tufts,rag];
            }}
            pair.0=id;
        }
"""+code[a:b]+"""                let [bank,tufts,rag]=pair.1[y*nx+x];
"""+code[c:]
code=code.replace('        if dim>0. && nx>0 && spacing>0. {','        });\n        if dim>0. && nx>0 && spacing>0. {')
from lighting import replace_light, steady_moonlight
code=steady_moonlight(replace_light(code))
# Reuse transparent margins and let the rasterizer track its own stroke
# bounds. Keep the original 2x player and corn anti-aliasing.
ink=cr/'src/ink.rs'
pen=ink.read_text()
pen=pen.replace('    fn stroke_span(', '    #[inline]\n    fn stroke_span(')
pen=pen.replace('    fn seg(', '    #[inline]\n    fn seg(')
pen=pen.replace('    fn draw(&mut self, pts:', '    #[inline]\n    fn draw(&mut self, pts:')
# The pen has already clipped every dab to the active sheet. Blend the
# row directly, using the same coverage function as Violet's canvas.
start=pen.index('            for x in left..right {',pen.index('fn stroke_span'))
end=pen.index('\n            }',start)
pen=pen[:start]+"""
            if left>=right {continue;}
            let from=y as usize*self.c.w+left as usize;
            let row=&mut self.c.px[from..from+(right-left) as usize];
            for (k,pixel) in row.iter_mut().enumerate(){
                let u=(left+k as i32) as f32 + 0.5-a.0;
                let t=((u*dx+v*dy)*inv).clamp(0.,1.);
                let dist=(u-t*dx).powi(2)+(v-t*dy).powi(2);
                if dist<r*r {
                    let amt=r-dist.sqrt();
                    if amt>=1. {*pixel=c|0xff000000;}
                    else {*pixel=violet::mix_w(*pixel,c,(amt*256.) as u32);}
                }
"""+pen[end:]
pen=pen.replace('it.next().unwrap().parse::<f32>().unwrap()', 'path_number(it.next().unwrap())').replace('op.parse().unwrap()', 'path_number(op)')
pen+="""
// Most pen paths contain one- or two-digit integers.
#[inline]
fn path_number(s:&str)->f32{
    match s.as_bytes(){
        [a] if a.is_ascii_digit()=> (a-48) as f32,
        [a,b] if a.is_ascii_digit()&&b.is_ascii_digit()=> ((a-48)*10+(b-48)) as f32,
        [45,a] if a.is_ascii_digit()=> -((a-48) as f32),
        [45,a,b] if a.is_ascii_digit()&&b.is_ascii_digit()=> -(((a-48)*10+(b-48)) as f32),
        _=>s.parse().unwrap()
    }
}
"""
ink.write_text(pen)
# Export bounded read-only views for the packaged scripts.
code=code.replace('#[no_mangle]\npub fn ', '#[no_mangle]\npub extern "C" fn ')
code+='\n#[no_mangle]\npub extern "C" fn packet_len()->usize{PACKET.with(|buf|buf.borrow().len())}\n'
C={'u8':'uint8_t','i32':'int32_t','u32':'uint32_t','f32':'float','bool':'_Bool','usize':'size_t','':'void','*const u32':'const uint32_t*','*const f32':'const float*'}
lengths=dict(frame='(I(1)==-2?332*464:I(1)==-1?432*404:272*288)',chase=6,fire=2,eye_pixels='eye_count()',dirt_tile='384*384',corn='392*208',mast='208*448',markers='4*count_markers()',crop_rows=30,quick_art='272*288',panel='720*1600',cover='720*1600',packet='packet_len()',bones='272*288',settled='272*288',husk='664*928',fossil='664*928',lightmap='I(3)*I(4)')
# Only normal camera crops take this path. The uneven blade movement is
# still produced by the web simulation, directly at its final width.
code=code.replace('kid:Sheet, row:Sheet,','kid:Sheet, plant:Sheet, row:Sheet,')
code=code.replace('row:Sheet::new(392','plant:Sheet::new(196,104,89.5),row:Sheet::new(392')
code=code.replace('if self.black.w==332','if self.black.w==332||self.black.w==196')
code+='''\n#[no_mangle]
pub extern "C" fn crop_ink(x:f32,y:f32,seed:u32,wide:f32)->*const u32{
    with(|r|{
        let a=foot(x,y);
        let f=&r.f;
        r.plant.capture(a+V(147.,0.),|p|homestead::wild::fire_row(p,f,a,1.,seed,-1.,0.,wide/UNIT))
    })
}
'''
from poses import projected
code=code.replace('struct Sheet { black:Canvas, anchor:V }','struct Sheet { black:Canvas, anchor:V,scale:f32 }')
code=code.replace('Self{black:Canvas::new(w,h),anchor:','Self{black:Canvas::new(w,h),scale:1.,anchor:')
code=code.replace('else{ZOOM};let v=self.anchor-at*zoom;', 'else{ZOOM*self.scale};let v=self.anchor-at*zoom;')
code=projected(code)
rust.write_text(code)
# Stable identifiers also used by profiling builds.
names='strike ride chase fire enter advance begin bones command corn count_markers cover crop_rows dirt_tile eye_count eye_pixels fossil frame husk lamp_power lightmap markers mast outage packet panel point post quick_art reset_posts settled'.split()
decl=[];cases=[]
for name,args,ret in re.findall(r'#\[no_mangle\]\s+pub extern "C" fn (\w+)\(([^)]*)\)\s*(?:->\s*([^\{]+))?\s*\{',code):
    args=[x.split(':')[1].strip() for x in args.split(',') if x.strip()]
    ret=ret.strip()
    decl.append(f'extern {C[ret]} {name}({", ".join(C[x] for x in args) or "void"});')
    if name in ('packet_len','crop_ink','small_pose','hunter_pose'):continue
    call=name+'('+','.join(('F' if a=='f32' else 'I')+f'({i+1})' for i,a in enumerate(args))+')'
    if ret.startswith('*'):
        action=f'const void *data={call};return JS_NewArrayBuffer(ctx,(uint8_t*)data,4*({lengths[name]}),releaseView,NULL,0);'
    elif ret:action=f'return JS_NewFloat64(ctx,{call});'
    else:action=call+';return JS_UNDEFINED;'
    cases.append(f'case {names.index(name)}:{{if(argc<{len(args)+1})break;{action}}}')
assert len(cases)==len(names)
(build/'native.h').write_text('\n'.join(decl)+'\n')
(build/'bindings.h').write_text('\n'.join(cases)+'\n')
(build/'names.h').write_text('static const char *names[]='+json.dumps(names).replace('[','{').replace(']','}')+';\n')
opts=[tc/'bin/rustc','--sysroot',tc,'--edition=2021','--target','aarch64-unknown-linux-musl','-C','opt-level=3','-C','relocation-model=pic','-C','panic=abort','-C','target-cpu=cortex-a53','-C','codegen-units=1','-A','dead_code','-A','unused_imports','--remap-path-prefix',str(cr)+'=dead-west']
sp.run([*opts,'--crate-name','violet','--crate-type','rlib',cr/'canvas.rs','-o',cr/'libviolet.rlib'],check=True)
sp.run([*opts,'--crate-name','west','--crate-type','staticlib','-C','lto=thin','--extern','violet='+str(cr/'libviolet.rlib'),rust,'-o',build/'libwest.a'],check=True)
