// Evaluate four of the web light map's samples at once, using the same noise,
// paper response and overlapping pools of light. The Rust game still owns
// all inputs, including the clock, the player, lamps, fire and muzzle flash.
typedef float32x4_t Quad;
static inline Quad ramp4(float a,float b,Quad t){
 Quad u=vminq_f32(vmaxq_f32((t-a)*(1.f/(b-a)),vdupq_n_f32(0)),vdupq_n_f32(1));
 return u*u*(3.f-2.f*u);
}
void west_illuminate(U*out,int width,int height,const float*noise,const float*p,const float*lamps,int count){
 float x0=p[0],y0=p[1],step=p[2],sx=p[3],sy=p[4],inv=1.f/p[5];
 float dread=p[7],dark=p[8],ambient=p[9],flash=p[10];
 float fade=1.f-dread;
 U color=((U)(4.5f+15*fade)<<16)|((U)(4.5f+10*fade)<<8)|(U)(4.5f+8*fade);
 Quad zero=vdupq_n_f32(0),one=vdupq_n_f32(1);
 for(int y=0;y<height;y++){
  float py=y0+y*step;
  Quad dy0=vdupq_n_f32((py-sy)*inv);
  for(int x=0;x<width;x+=4){
   int i=y*width+x;
   int left=width-x;
   float scratch[12]={0};
   if(left<4)memcpy(scratch,noise+3*i,12*left);
   float32x4x3_t grain=vld3q_f32(left<4?scratch:noise+3*i);
   Quad bank=grain.val[0],tufts=grain.val[1],rag=grain.val[2];
   Quad px=(vdupq_n_f32(x)+(Quad){0,1,2,3})*step+x0;
   Quad dx=(px-sx)*inv+.089f*dy0+.032f*bank;
   Quad dy=dy0+.04f*tufts;
   Quad r=vsqrtq_f32(dx*dx*(.56f-.11f*vminq_f32(one,vmaxq_f32(-one,dy)))+dy*dy*.699f)+rag;
   Quad edge=r+.057f*bank;
   Quad light=.018f+.188f*(one-ramp4(.17f,1.64f,r))+.21f*(one-ramp4(.55f,1.21f,edge))
        +.31f*(one-ramp4(.825f,.973f,r))+.155f*(one-ramp4(.94f,1.13f,edge))
        +.115f*(one-ramp4(.945f,.98f,r+.6f*rag));
   light+=.038f*bank+.014f*tufts;
   uint32x4_t rim=vandq_u32(vcgeq_f32(r,vdupq_n_f32(.72f)),vcltq_f32(r,vdupq_n_f32(1.17f)));
   light-=vbslq_f32(rim,.072f*(one-ramp4(0,.033f,vabsq_f32(edge+rag-.963f))),zero);
   for(int j=0;j<count;j++){
    const float *lamp=lamps+4*j;
    float radius=lamp[2],v=py-lamp[1];
    if(fabsf(v)>=radius+15||px[0]>lamp[0]+radius+15||px[3]<lamp[0]-radius-15)continue;
    Quad u=px-lamp[0];
    Quad pool=lamp[3]*(one-ramp4(9,radius,vsqrtq_f32(u*u+(.95f*v)*(.95f*v))+rag*104.f));
    light+=vbslq_f32(vcltq_f32(vabsq_f32(u),vdupq_n_f32(radius+15)),pool,zero)*vmaxq_f32(zero,1.03f-light);
   }
   if(p[15]>0){
    Quad u=px-p[13];float v=py-p[14];
    light+=p[15]*(one-ramp4(12,114*1.78f,vsqrtq_f32(u*u+v*v)))*(1.26f-light);
   }
   if(flash>0){
    Quad u=px-p[11];float v=py-p[12];
    light+=flash*(one-ramp4(5,98,vsqrtq_f32(u*u+v*v)))*(1.15f-light*.91f);
   }
   Quad ink=(.84f+.31f*dread)*light-.047f-.058f*dread+flash*.11f*fade;
   Quad s=one-vminq_f32(one,vmaxq_f32(zero,ink));
   Quad a=(s-ambient*(s*s*s))*dark*(245+7*dread);
   uint32x4_t pixel=vorrq_u32(vshlq_n_u32(vcvtq_u32_f32(a),24),vdupq_n_u32(color));
   if(left>=4)vst1q_u32(out+i,pixel);else memcpy(out+i,&pixel,4*left);
  }
 }
}
