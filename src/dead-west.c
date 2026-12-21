// Native host for the actual web edition's compiled engine and its bundled drawing scripts.
#include "phone.h"
#include <arm_neon.h>
#include "native.h"
#include "quickjs.h"
#include "media.h"
#include "names.h"
#include "illumination.h"
#include "canvas.h"

static JSRuntime *runtime;
static JSContext *context;
static void releaseView(JSRuntime*r,void*p,void*buf){}
static JSValue onframe,input,blur,global;
static int fault=0;
static Surface *screen;
static int silver;
static JSValue display;
static uint64_t first,last,audioTime;
static const char *prefs="/data/dead-west.web";
FN(dispatchEngine){
 switch(I(0)){
#include "bindings.h"
 }
 return JS_ThrowRangeError(ctx,"unknown engine operation %d argc %d",I(0),argc);
}
#ifdef WEST_PROFILE
FN(runEngine){
 JSValue result;
 MEASURE(I(0),result=dispatchEngine(ctx,self,argc,args));
 return result;
}
#else
#define runEngine dispatchEngine
#endif
FN(clockMs){return JS_NewFloat64(ctx,(double)(now-first));}
FN(readPrefs){
 char b[192]={0};
 int fd=open(prefs,O_RDONLY);
 if(fd<0)return JS_NULL;
 int n=read(fd,b,sizeof b);close(fd);
 return n>0?JS_NewStringLen(ctx,b,n):JS_NULL;
}
FN(savePrefs){
 size_t n;const char*s=JS_ToCStringLen(ctx,&n,args[0]);
 if(s&&n&&n<192){int fd=open(prefs,O_WRONLY|O_CREAT|O_TRUNC,0600);if(fd>=0){write(fd,s,n);close(fd);}}
 if(s)JS_FreeCString(ctx,s);
 return JS_UNDEFINED;
}
FN(logError){
 const char*s=JS_ToCString(ctx,args[0]);
 if(s){fprintf(stderr,"WEST: %.320s\n",s);JS_FreeCString(ctx,s);}
 fault=1;return JS_UNDEFINED;
}
typedef struct{double pos;int end;float step,amp;}Voice;
static Voice voices[22];
static int16_t lut[256];
static float wind,night,air;
static int channel;
FN(hear){
 float at=F(0),length=F(1);
 if(at<0){
  if(at==-1){wind=length;if(!wind){memset(voices,0,sizeof voices);night=0;}}
  else night=length;
 }else{
  int begin=at*24000,end=limit((at+length)*24000,0,len_audio);
  if(begin<end&&F(2)>0){
   Voice *v=&voices[channel++%22];*v=(Voice){begin,end,F(2)*.5f,F(3)};
  }
 }
 return JS_UNDEFINED;
}
static void mixAudio(){
 if(screen_audio<0)return;
 int ns=limit((int)(now-audioTime)*48,0,4800);if(ns<192)return;
 audioTime=now;
 static int16_t block[4800];static float phase;
 static U rng=212983;
 for(int j=0;j<ns;j++){
  rng=1664525u*rng+1013904223u;
  air+=((int32_t)rng/65536.f-air)*.047f;
  phase+=.00961f;if(phase>6.28318f)phase-=6.28318f;
  float sq=air*wind+night*(255*sinf(phase)+air*.09f);
  for(int i=0;i<22;i++){
   Voice*v=voices+i;int k=v->pos;
   if(k>=v->end||k<0)continue;
   float a=lut[raw_audio[k]],b=k+1<v->end?lut[raw_audio[k+1]]:0;
   sq+=(a+(b-a)*(v->pos-k))*v->amp*fminf(1,(v->end-k)/540.f);
   v->pos+=v->step;
  }
  block[j]=limit((int)(sq*.68f),-32767,32767);
 }
 write(screen_audio,block,2*ns);
}
static void report(){
 JSValue err=JS_GetException(context),trace=JS_GetPropertyStr(context,err,"stack");
 const char *s=JS_ToCString(context,err),*t=JS_ToCString(context,trace);
 fprintf(stderr,"WEST: %.180s\n%.400s\n",s?s:"?",t?t:"");
 if(s)JS_FreeCString(context,s);if(t)JS_FreeCString(context,t);
 JS_FreeValue(context,trace);JS_FreeValue(context,err);fault=dirty=1;
}
static void call(JSValue f,int n,JSValue*v){
 if(fault)return;
 JSValue r=JS_Call(context,f,JS_UNDEFINED,n,v);
 if(JS_IsException(r))report();
 JS_FreeValue(context,r);
}
static void flush(){
 JSContext *ctx;
 for(int n=0;n<32;n++){
  int s=JS_ExecutePendingJob(runtime,&ctx);
  if(s<0)report();
  if(s<=0)break;
 }
}
FN(show){
 Surface*s=surface(args[0]);if(!s)return JS_ThrowTypeError(ctx,"screen missing");
 silver=I(1);
 if(screen!=s){JS_FreeValue(ctx,display);display=JS_DupValue(ctx,args[0]);screen=s;}
 dirty=1;return JS_UNDEFINED;
}
#ifdef WEST_METER
#include "../tests/steady-light.h"
#endif
static void start(void){
#ifdef WEST_METER
 checkLights();
#endif
 for(int i=0;i<256;i++){int v=(~i)&255,n=(((v&15)<<3)+132)<<((v&112)>>4);lut[i]=(v&128)?132-n:n-132;}
 screen_audio=open("/dev/violet/audio",O_WRONLY|O_NONBLOCK);
 U spec[]={48000,1,1,0};
 if(screen_audio>=0&&ioctl(screen_audio,0x5610,spec)<0){close(screen_audio);screen_audio=-1;}
 uLongf len=sizeof timesheet;if(uncompress(timesheet,&len,raw_timing,len_timing)!=Z_OK)abort();
 first=last=audioTime=now;

 runtime=JS_NewRuntime();JS_SetMaxStackSize(runtime,512*1024);JS_SetMemoryLimit(runtime,96*1024*1024);
 JS_NewClassID(&sid);JSClassDef def={.class_name="Ink",.finalizer=finalize};JS_NewClass(runtime,sid,&def);
 context=JS_NewContext(runtime);global=JS_GetGlobalObject(context);display=JS_UNDEFINED;
 #define EXPORT(fn,n) JS_SetPropertyStr(context,global,#fn,JS_NewCFunction(context,fn,#fn,n))
 EXPORT(inkBounds,5);EXPORT(makeSurface,2);EXPORT(op,2);EXPORT(imageAsset,1);EXPORT(runEngine,1);EXPORT(hear,2);EXPORT(logError,1);
 EXPORT(show,2);EXPORT(clockMs,0);EXPORT(readPrefs,0);EXPORT(savePrefs,1);
 JSValue a=JS_NewArray(context);
 for(int i=0;i<sizeof(names)/sizeof(*names);i++)JS_SetPropertyUint32(context,a,i,JS_NewString(context,names[i]));
 JS_SetPropertyStr(context,global,"engineNames",a);
 JSValue res=JS_Eval(context,(const char*)raw_script,len_script,"west.js",JS_EVAL_TYPE_GLOBAL);
 if(JS_IsException(res))report();
 JS_FreeValue(context,res);flush();
 onframe=JS_GetPropertyStr(context,global,"stepFrame");
 input=JS_GetPropertyStr(context,global,"touchGame");
 blur=JS_GetPropertyStr(context,global,"loseFocus");
 waitms=1;
}
static void touch(int e,int x,int y){
 JSValue t[]={JS_NewInt32(context,e),JS_NewFloat64(context,x*.5),JS_NewFloat64(context,(y-TOP)*.5)};
 call(input,3,t);
}
static void tick(){
 if(fault){waitms=100;return;}
 MEASURE(101,mixAudio());
 // Pace to a 60 Hz target. A late paint never incurs another poll delay.
 static uint64_t nextThird;
 if(now*3<nextThird&&!dirty){waitms=(int)((nextThird-now*3)/3);return;}
 // Keep the 60 Hz phase after a single missed deadline. Never build up
 // more than one interval of work or replay simulation steps after resume.
 if(nextThird>now*3||now*3-nextThird>=100)nextThird=now*3;
 else if(now*3-nextThird>50)nextThird=now*3-50;
 nextThird+=50;
 waitms=0;
 // Use the previous frame's actual interval to leave headroom for combat.
 // Menu transitions and app resumption reset the drawing budget.
 if(silver||now-last>70)busyFrames=0;
 else if(now-last>17)busyFrames=18;
 else if(busyFrames)busyFrames--;
 paintFrame++;
 last=now;topPanel=bottomPanel=NULL;displayNoise=NULL;
 JSValue n=JS_NewFloat64(context,now-first);
#ifdef WEST_PROFILE
 lastMark=micros();
#endif
 MEASURE(100,call(onframe,1,&n);flush());
#ifdef WEST_PROFILE
 markpoint(11);
#endif
 if(dirty)logframe(!silver);
}
static void suspend(){
#if defined(WEST_PROFILE) || defined(WEST_METER)
 running=0;
#endif
 call(blur,0,NULL);wind=night=0;memset(voices,0,sizeof voices);}
static inline void outputRow(U *out,const U *row,int y){
 const U *ink=NULL;
 if(topPanel&&y<topPanel->h)ink=topPanel->pixels+y*W;
 else if(bottomPanel&&y>=H-TOP-bottomPanel->h)ink=bottomPanel->pixels+(y-(H-TOP-bottomPanel->h))*W;
 if(!ink){memcpy(out,row,W*sizeof(U));return;}
 for(int x=0;x<W;x+=4){
  uint8x16_t layer=vld1q_u8((const uint8_t*)(ink+x));
  uint8x16_t base=vld1q_u8((const uint8_t*)(row+x));
  if(vmaxvq_u8(layer))base=composite4(base,layer);
  vst1q_u8((uint8_t*)(out+x),base);
 }
}
static void draw(){
 if(!screen||fault){rect(0,TOP,W,H,0x09090b);if(fault)running=0;return;}
 int sw=screen->w,sh=screen->h;
 if(sw*2==W && sh*2==H-TOP && !silver){
  // Draw one pair of rows straight into the mapped Violet display.
  for(int y=0;y<sh;y++){
   const U *src=screen->pixels+y*sw;
   U *p=fb+(TOP+y*2)*stride;
   const U *noise=displayNoise?displayNoise+((y+noiseY)%397)*704+noiseX:NULL;
   U row[W];
   for(int x=0;x<sw;x+=4){
    uint8x16_t world=vld1q_u8((const uint8_t*)(src+x));
    if(noise)world=composite4(world,vld1q_u8((const uint8_t*)(noise+x)));
    uint32x4_t px=vorrq_u32(vreinterpretq_u32_u8(world),vdupq_n_u32(0xff000000u));
    vst1q_u32(row+2*x,vzip1q_u32(px,px));
    vst1q_u32(row+2*x+4,vzip2q_u32(px,px));
   }
   outputRow(p,row,2*y);
   outputRow(p+stride,row,2*y+1);
  }
  return;
 }
 if(sw==W&&sh==H-TOP&&silver){
  for(int y=0;y<sh;y++){
   U *d=fb+(y+TOP)*stride;
   const U *s=screen->pixels+y*W;
   for(int x=0;x<W;x+=8){
    uint8x8x4_t t=vld4_u8((const uint8_t*)(s+x));
    uint16x8_t l=vmull_u8(t.val[2],vdup_n_u8(54));
    l=vmlal_u8(l,t.val[1],vdup_n_u8(183));
    l=vmlal_u8(l,t.val[0],vdup_n_u8(19));
    t.val[0]=t.val[1]=t.val[2]=vrshrn_n_u16(l,8);t.val[3]=vdup_n_u8(255);
    vst4_u8((uint8_t*)(d+x),t);
   }
  }
  return;
 }
 int col[W];
 for(int x=0;x<W;x++)col[x]=((2*x+1)*sw)/(2*W);
 for(int y=0;y<H-TOP;y++){
  U *p=fb+(y+TOP)*stride,*s=screen->pixels+(((2*y+1)*sh)/(2*(H-TOP)))*sw;
  for(int x=0;x<W;x++){
   U c=s[col[x]];
   if(silver)c=((54*(c>>16&255)+183*(c>>8&255)+19*(c&255)+128)>>8)*0x10101u;
   p[x]=c|0xff000000;
  }
 }
}
