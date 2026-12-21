// The drink effect tilts the world around the rider. Keep the camera
// axis-aligned for the normal terrain and actor caches, then apply this
// one rotation to the finished scene before the HUD, hit tint and grain.
typedef struct {
 U *world,*tilted;
 float cx,cy,cs,sn;
 int dx,dy;
 unsigned strength;
 U tint;
 int shift[100];
} Haze;
static U *tiltedField;
static int canTilt(const Surface*a){
 if(a->w!=W||a->h!=H)return 0;
 if(!tiltedField)tiltedField=malloc((size_t)W*H*sizeof(U));
 return tiltedField!=NULL;
}
static void tiltRows(void*data,int first,int end){
 Haze*f=data;
 for(int j=first;j<end;j++){
  float x=.5f-f->cx,y=j+.5f-f->cy;
  // 16 fractional bits keep the phase stable across a whole scanline.
  int u=roundf((f->cx-.5f+x*f->cs+y*f->sn)*65536);
  int v=roundf((f->cy-.5f+y*f->cs-x*f->sn)*65536);
  U *out=f->tilted+j*W;
  for(int i=0;i<W;i++,u+=f->dx,v+=f->dy){
   int a=limit(u,0,(W-1)*65536-1),b=limit(v,0,(H-1)*65536-1);
   const U*p=f->world+(b>>16)*W+(a>>16);
   unsigned t=(a>>8)&255;
   out[i]=fadePixel(fadePixel(p[0],p[1],t),fadePixel(p[W],p[W+1],t),(b>>8)&255);
  }
 }
}
static void echoRows(void*data,int first,int end){
 Haze*f=data;
 uint8x16_t tint=vreinterpretq_u8_u32(vdupq_n_u32(f->tint));
 for(int j=first;j<end;j++){
  const U *src=f->tilted+j*W;
  U *out=f->world+j*W;
  int shift=f->shift[limit((j-TOP)*100/(H-TOP),0,99)];
  int i=0;
  // Echoes only cover the overlap. The outside edge keeps its own ink.
  for(;i<W&&i+shift<0;i++)out[i]=overPixel(src[i],f->tint,256);
  for(;i+4<=W&&i+shift+4<=W;i+=4){
   uint8x16_t a=vld1q_u8((const uint8_t*)(src+i));
   uint8x16_t b=vld1q_u8((const uint8_t*)(src+i+shift));
   vst1q_u8((uint8_t*)(out+i),composite4(interpolate4(a,b,f->strength),tint));
  }
  for(;i<W;i++){
   U c=i+shift<W?fadePixel(src[i],src[i+shift],f->strength):src[i];
   out[i]=overPixel(c,f->tint,256);
  }
 }
}
static void drawHaze(Surface*a,float time,float power,float shakeX,float shakeY){
 float angle=.014f*power*sinf(time*3.35f),scale=1.f/(1+.024f*power);
 Haze f={.world=a->pixels,.tilted=tiltedField,.cx=W*.5f+shakeX*(W/377.f),
         .cy=(H+TOP)*.5f+shakeY*((H-TOP)/800.f),
         .cs=cosf(angle)*scale,.sn=sinf(angle)*scale,
         .strength=roundf(256*.22f*power),.tint=strengthPixel(0xffbe9469,roundf(256*.12f*power))};
 f.dx=roundf(65536*f.cs);f.dy=roundf(-65536*f.sn);
 for(int n=0;n<100;n++){
  float y=8*n;
  float offset=sinf(time*3.8f+y*.037f)*5.4f+cosf(time*2.3f+y*.018f)*4.3f;
  f.shift[n]=-roundf(offset*power*(W/377.f));
 }
 bands(tiltRows,&f,0,H);
 bands(echoRows,&f,0,H);
}
