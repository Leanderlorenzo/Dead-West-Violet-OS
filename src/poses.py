"""Specialize only the browser's unburnt, upright projection.
The same Rust joints and pen paths are sampled at the final camera phase.
"""
def projected(source):
    start=source.index('        let e=&f.foes[i as usize];',source.index('fn frame(i:'))
    end=source.index('\n    })\n}',start)
    brush=source[start:end].replace('r.people.capture(at,','target.capture(at,')
    return source+'''
// Project the creature at the camera's fractional phase. Leave a generous
// transparent margin. The normal sheet handles zooms and rider occlusion.
#[no_mangle]
pub extern "C" fn hunter_pose(age:f32,x:f32,y:f32,scale:f32)->*const u32{
    thread_local! {static HUNTER:RefCell<Sheet>=RefCell::new(Sheet::new(368,512,364.));}
    HUNTER.with(|canvas|with(|r|{
        let f=&r.f;
        let e=f.foes.iter().rev().find(|e|e.outlaw==0 && e.k>1).unwrap();
        let pos=stride::foot_origin(e);
        let heat=RUN.with(|s|s.borrow().hunter.map_or(0.,|h|h.burn.left));
        let mut target=canvas.borrow_mut();
        target.anchor=V(x,y);
        target.scale=scale;
        target.capture(pos,|p|monster_art(p,f,e,r.fallen,age,heat))
    }))
}

#[no_mangle]
pub extern "C" fn small_pose(i:i32,age:f32,x:f32,y:f32,scale:f32)->*const u32{
    thread_local! {static BRUSH:RefCell<Sheet>=RefCell::new(Sheet::new(148,156,90.));}
    BRUSH.with(|canvas|with(|r|{
        let f=&mut r.f;
        let mut target=canvas.borrow_mut();
        target.anchor=V(x,y);
        target.scale=scale;
'''+brush+'''
    }))
}
'''

