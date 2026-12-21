// Canvas subset used by Dead West. Premultiplied ARGB surfaces are owned by JS references.
#include <plutovg.h>
#include "west_art.h"
#include "textures.h"
typedef struct {
 plutovg_surface_t *img;
 plutovg_canvas_t *c;
 U *pixels;
 int w,h,depth,clipped,bounded,hasPoint;
 void *rows;
 U *tile;void *projection;int ready;
 uint8_t *stampGap;
} Surface;
static JSClassID sid;
static uint8_t timesheet[1100*810];
static inline Surface* surface(JSValueConst v){return JS_GetOpaque(v,sid);}
static void finalize(JSRuntime*rt,JSValue v){
 Surface *a=surface(v);if(!a)return;
 plutovg_canvas_destroy(a->c);plutovg_surface_destroy(a->img);free(a->rows);free(a->projection);free(a->tile);free(a->stampGap);free(a);
}
static JSValue make_surface(JSContext*ctx,int w,int h){
 if(w<1||h<1||w>4096||h>4096)return JS_ThrowRangeError(ctx,"canvas %d x %d",w,h);
 Surface*a=calloc(1,sizeof(Surface));
 if(!a)return JS_ThrowOutOfMemory(ctx);
 a->w=w;a->h=h;
 a->img=plutovg_surface_create(w,h);
 if(!a->img){free(a->rows);free(a->tile);free(a);return JS_ThrowOutOfMemory(ctx);}
 a->c=plutovg_canvas_create(a->img);
 a->pixels=(U*)plutovg_surface_get_data(a->img);
 JSValue v=JS_NewObjectClass(ctx,sid);JS_SetOpaque(v,a);
 return v;
}
#define FN(k) static JSValue k(JSContext*ctx,JSValueConst self,int argc,JSValueConst*args)
static inline uint32_t integer(JSContext*ctx,JSValueConst v){uint32_t u=0;JS_ToUint32(ctx,&u,v);return u;}
static inline double number(JSContext*ctx,JSValueConst v){double d=0;JS_ToFloat64(ctx,&d,v);return d;}
#define F(i) ((float)number(ctx,args[i]))
#define I(i) ((int)integer(ctx,args[i]))
FN(makeSurface){return make_surface(ctx,I(0),I(1));}
static inline U premul(U c){
 U a=c>>24;
 if(!a)return 0;if(a==255)return c;
 return a<<24|(((c&0xff00ff)*(a+1)>>8)&0xff00ff)|(((c&0xff00)*(a+1)>>8)&0xff00);
}
static inline U swaprb(U c){return (c&0xff00ff00)|((c&255)<<16)|((c>>16)&255);}
static inline U straight(U c){
 U a=c>>24;if(!a)return 0;if(a==255)return c;
 return a<<24|(((c>>16&255)*255+a/2)/a)<<16|(((c>>8&255)*255+a/2)/a)<<8|(((c&255)*255+a/2)/a);
}
// Bounds scans for weapon art and settled actors run on complete RGBA sheets.
FN(inkBounds){
 size_t n=0;uint8_t*data=JS_GetArrayBuffer(ctx,&n,args[0]);
 int w=I(1),h=I(2),threshold=I(3),bright=I(4);
 if(!data||w<=0||h<=0||w>4096||h>4096||n!=(size_t)w*h*4)return JS_ThrowRangeError(ctx,"art size");
 int box[]={w,0,h,0};
 for(int y=0;y<h;y++){
  uint8_t*row=data+4*y*w;
  for(int x=0;x<w;x++){
   uint8_t*p=row+x*4;
   if(p[3]<threshold)continue;
   if(x<box[0])box[0]=x;if(x>box[1])box[1]=x;
   if(y<box[2])box[2]=y;box[3]=y;
   if(bright>=0){
    double shade=fmin(142.,(((unsigned)(p[2]+2*p[1]+p[0])*255)/(4*p[3]))*.62);
    p[0]=p[1]=p[2]=(uint8_t)nearbyint(bright?249-shade:9+shade);
   }
  }
 }
 JSValue result=JS_NewArray(ctx);
 for(int i=0;i<4;i++)JS_SetPropertyUint32(ctx,result,i,JS_NewInt32(ctx,box[i]));
 return result;
}
#include "stamp-gap.h"
FN(imageAsset){
 int k=I(0);
 if(k<0||k>=sizeof(images)/sizeof(*images))return JS_ThrowRangeError(ctx,"image id");
 Art*t=images[k];JSValue a=make_surface(ctx,t->w,t->h);Surface*s=surface(a);if(!s)return JS_EXCEPTION;
 U *pixels=decode(t);
 for(int i=0;i<t->w*t->h;i++)s->pixels[i]=premul(pixels[i]);
 // Only the immutable splatter plates have these dimensions.
 if(t->w==203&&t->h==130)s->stampGap=stampGaps(s->pixels,t->w,t->h);
 free(t->mem);t->mem=NULL;
 JSValue arr=JS_NewArray(ctx);
 JS_SetPropertyUint32(ctx,arr,0,JS_NewInt32(ctx,t->w));JS_SetPropertyUint32(ctx,arr,1,JS_NewInt32(ctx,t->h));JS_SetPropertyUint32(ctx,arr,2,a);
 return arr;
}
static plutovg_color_t color(JSContext*ctx,JSValueConst val){
 const char*str=JS_ToCString(ctx,val);
 plutovg_color_t c={0,0,0,1};
 if(str){plutovg_color_parse(&c,str,-1);JS_FreeCString(ctx,str);}
 return c;
}
// Native 720 x 1600 surface. Preserve the browser's logical camera and
// kick. Only use fixed-scale caches at the original resting zoom.
static inline int normalCamera(plutovg_matrix_t m){
 return !m.b&&!m.c&&fabsf(m.a-1.022f*W/377.f)<.0001f&&
        fabsf(m.d-1.022f*(H-TOP)/800.f)<.0001f;
}
#include "bands.h"
#include "sprites.h"
#include "ink.h"
#include "pigment.h"
#include "haze.h"
#include "landscape.h"
static Surface *topPanel,*bottomPanel;
static void texture(Surface*a,Surface*b,float sx,float sy,float sw,float sh,float x,float y,float w,float h){
 if(sw<=0||sh<=0||w<=0||h<=0)return;
 // Grounded creatures have a stable ink sheet and live opacity.
 // Resample once at ordinary camera zoom. Use the normal path when hit.
 if(a->w==W&&a->h==H&&!a->clipped&&b->bounded&&
   (b->w==664&&b->h==928||b->w==272&&b->h==288||b->w==296&&b->h==300)&&
   sx==0&&sy==0&&sw==b->w&&sh==b->h&&w*2==sw&&h*2==sh&&
   plutovg_canvas_get_operator(a->c)==PLUTOVG_OPERATOR_SRC_OVER){
  plutovg_matrix_t camera;plutovg_canvas_get_matrix(a->c,&camera);
  if(normalCamera(camera)){
   sceneImage(a,b,x,y,w,h);return;
  }
 }
 if(sx==0&&sy==0&&sw==b->w&&sh==b->h&&spriteOver(a,b,x,y,w,h))return;
 plutovg_canvas_t *c=a->c;
 plutovg_matrix_t m={w/sw,0,0,h/sh,x-w*sx/sw,y-h*sy/sh};
 plutovg_canvas_set_texture(c,b->img,PLUTOVG_TEXTURE_TYPE_PLAIN,1,&m);
 plutovg_canvas_fill_rect(c,x,y,w,h);
 plutovg_canvas_set_rgb(c,0,0,0);
}
#include "portable.h"
// The red hit tint covers the whole field during a camera kick. Paint it
// in independent strips before any foreground text or controls are drawn.
typedef struct {Surface*target;U tint;} Wash;
static void washRows(void*data,int first,int end){
 const Wash*w=data;
 int width=w->target->w;
 U*row=w->target->pixels;
 uint8x16_t tint=vreinterpretq_u8_u32(vdupq_n_u32(w->tint));
 int i=first*width;
 for(;i+4<=end*width;i+=4){
  uint8_t*p=(uint8_t*)(row+i);
  vst1q_u8(p,composite4(vld1q_u8(p),tint));
 }
 for(;i<end*width;i++)row[i]=overPixel(row[i],w->tint,256);
}
FN(dispatchOp){
 Surface*a=surface(args[0]);int code=I(1);if(!a)return JS_ThrowTypeError(ctx,"no surface");
 plutovg_canvas_t *c=a->c;
 #define POINT(n) F(n),F((n)+1)
 if(code>=27&&code<=31&&!(code==31&&plutovg_canvas_get_operator(c)==PLUTOVG_OPERATOR_DST_OUT))a->bounded=0;
 if(code>=4&&code<=11&&code!=8){
  if(code==5&&!a->hasPoint)code=4;
  a->hasPoint=1;
 }
 switch(code){
 case 0:a->depth++;plutovg_canvas_save(c);break;
 case 1:if(a->clipped==a->depth+1)a->clipped=0;a->depth--;plutovg_canvas_restore(c);break;
 case 2:a->hasPoint=0;plutovg_canvas_new_path(c);break;
 case 3:plutovg_canvas_close_path(c);break;
 case 4:plutovg_canvas_move_to(c,POINT(2));break;
 case 5:plutovg_canvas_line_to(c,POINT(2));break;
 case 6:plutovg_canvas_quad_to(c,POINT(2),POINT(4));break;
 case 7:plutovg_canvas_cubic_to(c,POINT(2),POINT(4),POINT(6));break;
 case 8:if(!a->clipped)a->clipped=a->depth+1;plutovg_canvas_clip_preserve(c);break;
 case 9:{
  float cx=F(2),cy=F(3),rx=F(4),ry=F(5),angle=F(6);
  if(!angle)plutovg_canvas_ellipse(c,cx,cy,rx,ry);
  else{
   plutovg_matrix_t m;
   plutovg_matrix_init_rotate(&m,angle);m.e=cx;m.f=cy;
   plutovg_path_t *p=plutovg_path_create();plutovg_path_add_ellipse(p,0,0,rx,ry);plutovg_path_transform(p,&m);
   plutovg_canvas_add_path(c,p);plutovg_path_destroy(p);
  }
  break;
 }
 case 10:plutovg_canvas_arc(c,POINT(2),F(4),F(5),F(6),I(7));break;
 case 11:plutovg_canvas_rect(c,POINT(2),POINT(4));break;
 case 12:plutovg_canvas_translate(c,POINT(2));break;
 case 13:plutovg_canvas_rotate(c,F(2));break;
 case 14:plutovg_canvas_scale(c,POINT(2));break;
 case 15:case 17:{plutovg_matrix_t m={POINT(2),POINT(4),POINT(6)};
  if(code==15)plutovg_canvas_set_matrix(c,&m);else plutovg_canvas_transform(c,&m);break;}
 case 16:plutovg_canvas_reset_matrix(c);break;
 case 18:plutovg_canvas_set_line_cap(c,I(2));break;
 case 19:plutovg_canvas_set_line_join(c,I(2));break;
 case 20:plutovg_canvas_set_line_width(c,F(2));break;
 case 21:plutovg_canvas_set_opacity(c,F(2));break;
 case 22:plutovg_canvas_set_operator(c,I(2));break;
 case 23:{plutovg_color_t col=color(ctx,args[2]);plutovg_canvas_set_color(c,&col);break;}
 case 24:{Surface*b=surface(args[2]);if(b)plutovg_canvas_set_texture(c,b->img,PLUTOVG_TEXTURE_TYPE_TILED,1,NULL);break;}
 case 25:case 26:{
  plutovg_gradient_stop_t stops[24];
  int n=0;
  for(int i=code==25?6:8;i+1<argc&&n<24;i+=2)stops[n++]=(plutovg_gradient_stop_t){F(i),color(ctx,args[i+1])};
  if(code==25)plutovg_canvas_set_linear_gradient(c,POINT(2),POINT(4),0,stops,n,NULL);
  else plutovg_canvas_set_radial_gradient(c,POINT(5),F(7),POINT(2),F(4),0,stops,n,NULL);
  break;}
 case 27:plutovg_canvas_fill_preserve(c);break;
 case 28:plutovg_canvas_stroke_preserve(c);break;
 case 29:plutovg_canvas_fill_rect(c,POINT(2),POINT(4));break;
 case 30:{int before=plutovg_canvas_get_operator(c);
  plutovg_canvas_set_operator(c,PLUTOVG_OPERATOR_CLEAR);
  plutovg_canvas_fill_rect(c,POINT(2),POINT(4));plutovg_canvas_set_operator(c,before);break;}
 case 31:{Surface*b=surface(args[2]);if(b)texture(a,b,POINT(3),POINT(5),POINT(7),POINT(9));break;}
 case 32:case 33:{
  size_t len=0;uint8_t*p=JS_GetArrayBuffer(ctx,&len,args[2]);
  int w=I(3),h=I(4),x=I(5),y=I(6),off=I(7);
  if(!p||w<0||h<0||w>4096||h>4096||off<0||off+(size_t)w*h*4>len)return JS_ThrowRangeError(ctx,"pixel transfer");
  if(code==32&&!x&&!y&&w==a->w&&h==a->h){int sheet=argc>8&&I(8);
   spriteData(a,(U*)(p+off),sheet);break;}
  if(code==32)a->bounded=0;
  for(int j=0;j<h;j++){
   if(j+y<0||j+y>=a->h)continue;
   int lo=x<0?-x:0,hi=x+w>a->w?a->w-x:w;
   if(lo>=hi)continue;
   U *dst=a->pixels+(y+j)*a->w+x+lo,*src=(U*)(p+off)+w*j+lo;
   if(code==32){for(int i=0;i<hi-lo;i++)dst[i]=premul(swaprb(src[i]));}
   else{for(int i=0;i<hi-lo;i++)src[i]=swaprb(straight(dst[i]));}
  }break;}
 case 41:case 42:case 43:case 44:{
  a->bounded=0;
  plutovg_color_t col=color(ctx,args[2]);plutovg_canvas_set_color(c,&col);
  if(code==41)taper(c,POINT(3),POINT(5),POINT(7));
  else if(code==42){
   plutovg_canvas_save(c);plutovg_canvas_translate(c,POINT(3));if(F(7))plutovg_canvas_rotate(c,F(7));
   plutovg_canvas_new_path(c);plutovg_canvas_ellipse(c,0,0,fabsf(F(5)),fabsf(F(6)));
   plutovg_canvas_fill(c);plutovg_canvas_restore(c);
  }else{
   int k=code==43?4:3;
   if(k+1>=argc)break;
   plutovg_canvas_new_path(c);
   plutovg_canvas_move_to(c,POINT(k));
   for(k+=2;k+1<argc;k+=2)plutovg_canvas_line_to(c,POINT(k));
   if(code==43){plutovg_canvas_set_line_width(c,F(3));plutovg_canvas_stroke(c);}
   else{plutovg_canvas_close_path(c);plutovg_canvas_fill(c);}
  }
  break;}
 case 61:{
  Surface *from=surface(args[2]);
  if(!from||from==a||from->w!=a->w||from->h!=a->h)return JS_ThrowRangeError(ctx,"control plate");
  memcpy(a->pixels,from->pixels,(size_t)a->w*a->h*sizeof(U));
  break;}
 case 47:{
  // The active game holds both surfaces for the duration of this paint.
  Surface *t=surface(args[2]),*b=surface(args[3]);
  if(t&&b&&t->w==720&&b->w==720&&t->h==188&&b->h==204){topPanel=t;bottomPanel=b;}
  break;}
 case 48:case 49:{
  size_t len=0;const float*p=(const float*)JS_GetArrayBuffer(ctx,&len,args[2]);
  if(!p||(code==48&&argc!=13))return JS_ThrowRangeError(ctx,"effects");
  pigment(a,p,len/4,I(3),code==49,args+4);break;}
 case 64:return JS_NewBool(ctx,canTilt(a));
 case 65:if(canTilt(a))drawHaze(a,F(2),F(3),F(4),F(5));break;
 case 63:earlyPose(a,F(2),F(3),F(4),I(5),F(6),I(7),I(8));break;
 case 58:return JS_NewBool(ctx,drawSmall(a,I(2),F(3),F(4),F(5),I(6),F(7),I(8),argc>9&&I(9)));
 case 62:return JS_NewBool(ctx,restingBrass(a,F(2),F(3),F(4),F(5),F(6),F(7)));
 case 59:spentBrass(c,F(2),F(3),F(4),F(5),F(6),F(7),F(8),I(9));break;
 case 57:{
  size_t length=0;
  U *raw=(U*)JS_GetArrayBuffer(ctx,&length,args[2]);
  if(!raw||length!=4*a->w*a->h)return JS_ThrowRangeError(ctx,"lightfield");
  U tint=strengthPixel(0xff5e7194,unit(F(3))*256+.5f);
  for(int i=0;i<a->w*a->h;i++)a->pixels[i]=overPixel(premul(swaprb(raw[i])),tint,256);
  break;}
 case 51:{
  U tint=strengthPixel(argc>3?0xff6e0814:0xff5e7194,unit(F(2))*256+.5f);
  Wash wash={a,tint};
  bands(washRows,&wash,0,a->h);
  break;}
 case 53:{
  size_t len=0;const float*p=(const float*)JS_GetArrayBuffer(ctx,&len,args[12]);
  int start=I(13),count=p?packetList(p,len/4,start,8):-1;
  if(count<0)return JS_ThrowRangeError(ctx,"scorched rows");
  return JS_NewBool(ctx,landscape(a,F(2),F(3),F(4),F(5),F(6),F(7),F(8),F(9),I(10),I(11),p+start+1,count));}
 case 54:MEASURE(123,fieldUntil(a,F(2)));break;
 case 55:MEASURE(124,fieldCables(a,F(2),F(3),F(4),F(5)));break;
 case 56:fieldBulbs(a,F(2),F(3),F(4),F(5));break;
 case 52:{
  // Cache occupied spans only on immutable offscreen drawings.
  if(!a->rows)a->rows=malloc(sizeof(Span)*a->h);
  if(a->rows){
   for(int j=0;j<a->h;j++){
    int l=0,r=a->w;
    U *p=a->pixels+j*a->w;
    while(l<r&&!p[l])l++;
    while(r>l&&!p[r-1])r--;
    ((Span*)a->rows)[j]=(Span){l,r};
   }
   a->bounded=1;
  }
  break;}
 case 50:grainOver(a,surface(args[2]),I(3),I(4));break;
 case 45:grass(c,I(2),I(3),F(4),F(5),F(6),I(7),I(8),I(9),I(10));break;
 case 46:shadowPrint(a,POINT(2),F(4),I(5),I(6));break;
 case 40:{Surface*b=surface(args[2]);if(!b||a->w!=1100||a->h!=810||a->w!=b->w||a->h!=b->h)break;
  float t=F(3)*90;for(int j=0;j<1100*810;j++)a->pixels[j]=timesheet[j]<t?b->pixels[j]:0;break;}
 }
 return JS_UNDEFINED;
}

#ifdef WEST_PROFILE
FN(op){
 JSValue result;
 int code=I(1);
 if(code==60){markpoint(I(2));return JS_UNDEFINED;}
 if(code>=27 && code<=32 || code>=41 && code<=50){
  MEASURE(40+code,result=dispatchOp(ctx,self,argc,args));
  return result;
 }
 return dispatchOp(ctx,self,argc,args);
}
#else
#define op dispatchOp
#endif
