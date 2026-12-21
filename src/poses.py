"""Specialize only the browser's unburnt, upright projection.
The same Rust joints and pen paths are sampled at the final camera phase.
"""
def projected(source):
    start=source.index('        let e=&f.foes[i as usize];',source.index('fn frame(i:'))
    end=source.index('\n    })\n}',start)
    brush=source[start:end].replace('r.people.capture(at,','target.capture(at,')
    rider_start=source.index('            f.dead=age;',source.index('fn frame(i:'))
    rider_end=source.index('\n        }',rider_start)
    rider=source[rider_start:rider_end].replace('return r.kid.capture(', 'return target.capture(')
    return source+'''
#[no_mangle]
pub extern "C" fn rider_pose(age:f32,x:f32,y:f32,scale:f32)->*const u32{
    thread_local! {static COAT:RefCell<Sheet>=RefCell::new(Sheet::new(536,504,324.));}
    COAT.with(|canvas|with(|r|{
        let f=&mut r.f;
        let mut target=canvas.borrow_mut();
        target.anchor=V(x,y);
        target.scale=scale;
'''+rider+'''
    }))
}

// Snapshot only the fields read by monster_art, feeding_pose and meal_cel.
// The worker owns its copy throughout the brush pass. It never borrows
// the live simulation, its random state, or any canvas from the main thread.
struct Study {
    f:Fight, fall:Option<fall::Fall>, heat:f32
}
static STUDY:std::sync::Mutex<Option<Study>>=std::sync::Mutex::new(None);
#[no_mangle]
pub extern "C" fn study_hunter()->bool{
    with(|r|{
        let mut lock=STUDY.lock().unwrap();
        let copy=lock.get_or_insert_with(||Study{
            f:Fight::new(book::Save::default().fresh(1)),fall:None,heat:0.
        });
        let f=&r.f;
        copy.f.time=f.time;copy.f.camera=f.camera;copy.f.style=f.style;
        copy.f.meal=f.meal;copy.f.ground=f.ground;copy.f.hero=f.hero;
        copy.f.foes.clone_from(&f.foes);
        copy.f.foes.iter().any(|e|e.outlaw==0 && e.k>1) && {
            copy.fall=r.fallen;
            copy.heat=RUN.with(|s|s.borrow().hunter.map_or(0.,|h|h.burn.left));
            true
        }
    })
}
#[no_mangle]
pub extern "C" fn study_paint(age:f32,x:f32,y:f32,scale:f32,standard:bool)->*const u32{
    thread_local! {
        static DIRECT:RefCell<Sheet>=RefCell::new(Sheet::new(736,1024,728.));
        static REGULAR:RefCell<Sheet>=RefCell::new(hunter_sheet());
    }
    let brush=if standard{&REGULAR}else{&DIRECT};
    let lock=STUDY.lock().unwrap();
    let s=lock.as_ref().unwrap();
    let f=&s.f;
    let e=f.foes.iter().rev().find(|e|e.outlaw==0 && e.k>1).unwrap();
    let pos=stride::foot_origin(e);
    brush.with(|canvas|{
        let mut target=canvas.borrow_mut();
        if !standard {target.anchor=V(x,y);target.scale=scale;}
        target.capture(pos,|p|monster_art(p,f,e,s.fall,age,s.heat))
    })
}

// Project the creature at the camera's fractional phase. Leave a generous
// transparent margin. The normal sheet handles zooms and rider occlusion.
#[no_mangle]
pub extern "C" fn hunter_pose(age:f32,x:f32,y:f32,scale:f32)->*const u32{
    thread_local! {static HUNTER:RefCell<Sheet>=RefCell::new(Sheet::new(736,1024,728.));}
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
    thread_local! {static BRUSH:RefCell<Sheet>=RefCell::new(Sheet::new(296,312,184.));}
    BRUSH.with(|canvas|with(|r|{
        let f=&mut r.f;
        let mut target=canvas.borrow_mut();
        target.anchor=V(x,y);
        target.scale=scale;
'''+brush+'''
    }))
}
'''

