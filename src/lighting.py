"""Adapt the original light field to the four-wide native painter."""
def steady_moonlight(s):
    """Keep the shared light supply on. Individual lamp flicker is independent.

    This is the single source for the game clock, lamp power, the light map,
    hunter eyes and the script API. Preserve the upstream browser edition.
    """
    start=s.index('// The whole line cuts out')
    end=s.index('// A short exposure',start)
    return s[:start]+"""// VioletOS: no synchronized blackout, in any mode.
#[no_mangle]
pub fn outage(_time:f32)->f32 { 0.0 }

"""+s[end:]

def replace_light(s):
    start=s.index('        for y in 0..ny{',s.index('PAPER.with(|saved|'))
    end=s.index('        });\n        if dim>0. && nx>0 && spacing>0.',start)
    return s[:start]+"""
        extern "C" {
            fn west_illuminate(dst:*mut u32,w:i32,h:i32,noise:*const f32,params:*const f32,lights:*const f32,count:i32);
        }
        let (pos,energy)=s.meadow.blast.map_or((ZERO,0.),|(at,born)|(at,1.-ease(0.,0.34,s.clock-born)));
        let params=[x0,y0,spacing,source.0,source.1,radius,dim,dread,darkness,ambient,flash,hot.0,hot.1,pos.0,pos.1,energy];
        let sources=lamps.iter().map(|&(at,r,k)|[at.0,at.1,r,k]).collect::<Vec<[f32;4]>>();
        assert!(out.len()==nx*ny && pair.1.len()==out.len());
        unsafe {west_illuminate(out.as_mut_ptr(),nx as i32,ny as i32,pair.1.as_ptr().cast(),params.as_ptr(),sources.as_ptr().cast(),sources.len() as i32)}
""" + s[end:]

