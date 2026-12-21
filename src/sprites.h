// Horizontal bounds in each scanline of a newly uploaded RGBA sprite.
// The web engine paints a small figure into a much larger transparent sheet.
typedef struct { short left,right; } Span;
static inline uint64_t lanes(U c){
 return ((uint64_t)c|((uint64_t)c<<24))&0x00ff00ff00ff00ffull;
}
static inline U pack64(uint64_t c){
 c&=0x00ff00ff00ff00ffull;
 return (U)(c|(c>>24));
}
static inline U fadePixel(U lo,U hi,unsigned k){
 uint64_t a=lanes(lo),b=lanes(hi);
 return pack64((a*(256-k)+b*k+0x0080008000800080ull)>>8);
}
static inline U overPixel(U dst,U src,unsigned gain){
 unsigned inv=256-(((src>>24)+((src>>31)&1u))*gain>>8);
 return pack64((lanes(src)*gain+lanes(dst)*inv+0x0080008000800080ull)>>8);
}
#include "light.h"
#include "stamps.h"
static inline uint8x8_t blend8(uint8x8_t a,uint8x8_t b,uint8x8_t t){
 uint16x8_t sum=vmlal_u8(vmovl_u8(a),a,vmvn_u8(t));
 return vrshrn_n_u16(vmlal_u8(sum,b,t),8);
}
static inline uint8x16_t blend16(uint8x16_t a,uint8x16_t b,uint8x16_t k){
 return vcombine_u8(blend8(vget_low_u8(a),vget_low_u8(b),vget_low_u8(k)),
                    blend8(vget_high_u8(a),vget_high_u8(b),vget_high_u8(k)));
}
// A group of four destination pixels reads at most eight adjacent
// source pixels for 0 < dx <= 2. Compute these taps once per column.
typedef struct{int offset;uint8x16_t index,weight;} Tap;
static inline Tap filterTap(int bw,const unsigned*xi,const unsigned*ax){
 int offset=limit(xi[0],0,bw-8);
 uint8_t ix[16],wt[16];
 for(int n=0;n<16;n++){
  ix[n]=(xi[n/4]-offset)*4+n%4;
  wt[n]=xi[n/4]+1<bw?ax[n/4]:0;
 }
 return (Tap){offset,vld1q_u8(ix),vld1q_u8(wt)};
}
static inline uint8x16_t sample4(const U*p,const U*q,Tap t,unsigned ay){
 uint8x16x2_t u=vld1q_u8_x2((const uint8_t*)(p+t.offset)),d=vld1q_u8_x2((const uint8_t*)(q+t.offset));
 uint8x16_t right=vaddq_u8(t.index,vdupq_n_u8(4));
 uint8x16_t top=blend16(vqtbl2q_u8(u,t.index),vqtbl2q_u8(u,right),t.weight);
 uint8x16_t bot=blend16(vqtbl2q_u8(d,t.index),vqtbl2q_u8(d,right),t.weight);
 return interpolate4(top,bot,ay);
}
// Most of the actors' scanlines are blank. Limit BOTH conversion and drawing
// to the runs with ink. Only valid for a fresh whole-canvas upload.
// Rust sheets are premultiplied ARGB. Keep the exact monochrome weights
// and red ink threshold. Other canvas uploads still arrive as straight RGBA.
static inline U inkPixel(U c){
 if(!c)return 0;
 unsigned a=c>>24,r=(c>>16)&255,g=(c>>8)&255,b=c&255;
 if(r*255>g*255+38*a)return c;
 return (a<<24)|((r+g*2+b)>>2)*0x10101u;
}
static void spriteData(Surface*s,const U*data,int actor){
 int w=s->w,h=s->h;
 s->ready=0;
 if(s->tile){free(s->tile);s->tile=NULL;}
 int reuse=s->bounded;
 if(!s->rows)s->rows=malloc(h*sizeof(Span));
 for(int j=0;j<h;j++){
  U*dst=s->pixels+j*w;
  const U*r=data+j*w;
  int left=0,right=w;
  if(w>=120&&actor){
   while(left+16<=w){
    uint32x4_t ab=vorrq_u32(vld1q_u32(r+left),vld1q_u32(r+left+4));
    uint32x4_t cd=vorrq_u32(vld1q_u32(r+left+8),vld1q_u32(r+left+12));
    if(vmaxvq_u32(vorrq_u32(ab,cd)))break;
    left+=16;
   }
   while(right-left>=8&&!vmaxvq_u32(vorrq_u32(vld1q_u32(r+right-8),vld1q_u32(r+right-4))))right-=8;
   while(left<right&&!r[left])left++;
   while(right>left&&!r[right-1])right--;
  }
  Span old=reuse?((Span*)s->rows)[j]:(Span){0,w};
  if(s->rows)((Span*)s->rows)[j]=(Span){left,right};
  // Clear only exposed old ink. Transparent margins are already zero.
  int l=left<old.right?left:old.right,h0=right>old.left?right:old.left;
  if(l>old.left)memset(dst+old.left,0,(l-old.left)*4);
  if(h0<old.right)memset(dst+h0,0,(old.right-h0)*4);
  if(actor){
   int i=left;
   for(;i+4<=right;i+=4){
    uint32x4_t c=vld1q_u32(r+i);
    uint32x4_t rr=vandq_u32(vshrq_n_u32(c,16),vdupq_n_u32(255));
    uint32x4_t gg=vandq_u32(vshrq_n_u32(c,8),vdupq_n_u32(255));
    uint32x4_t bb=vandq_u32(c,vdupq_n_u32(255)),alpha=vshrq_n_u32(c,24);
    uint32x4_t red=vcgtq_u32(rr*255u,gg*255u+alpha*38u);
    uint32x4_t grey=vshrq_n_u32(rr+gg+gg+bb,2);
    vst1q_u32(dst+i,vbslq_u32(red,c,vshlq_n_u32(alpha,24)+grey*0x10101u));
   }
   for(;i<right;i++)dst[i]=inkPixel(r[i]);
  }else{
   for(int i=left;i<right;i++)dst[i]=premul(swaprb(r[i]));
  }
 }
 s->bounded=s->rows!=NULL;
}
// Fast path for unrotated source-over textures. Reuse horizontal coefficients
// and the two source scanlines. Retain smooth alpha for the map of light.
static int spriteOver(Surface*a,Surface*b,float x,float y,float w,float h){
 int op=plutovg_canvas_get_operator(a->c),erasing=op==PLUTOVG_OPERATOR_DST_OUT;
 if(a==b||a->clipped||a->w>800||(!erasing&&op!=PLUTOVG_OPERATOR_SRC_OVER))return 0;
 plutovg_matrix_t m;
 plutovg_canvas_get_matrix(a->c,&m);
 if(!erasing&&b->w==203&&b->h==130)return stampOver(a,b,m,x,y,w,h);
 if(m.b||m.c||m.a<=0||m.d<=0)return 0;
 x=x*m.a+m.e;y=y*m.d+m.f;w*=m.a;h*=m.d;
 if(!(w>0&&h>0))return 1;
 int x0=limit(ceilf(x-.5f),0,a->w),x1=limit(ceilf(x+w-.5f),0,a->w);
 int y0=limit(ceilf(y-.5f),0,a->h),y1=limit(ceilf(y+h-.5f),0,a->h);
 if(x1<=x0||y1<=y0)return 1;
 unsigned k=limit(256*plutovg_canvas_get_opacity(a->c)+.5f,0,256);
 if(!k)return 1;
 int bw=b->w,bh=b->h;
 float dx=bw/w,dy=bh/h;
 // Cache whole tiles at the default camera zoom, even when part of a
 // tile falls outside the viewport. Translate them on the pixel grid so
 // camera shake doesn't force a new bilinear pass over the entire ground.
 int tile=b->bounded&&bw==384&&bh==384&&k==256&&!erasing;
 if(tile&&w>=374&&w<=377&&h>=374&&h<=377){
  int side=378;
  if(!b->tile){
   b->tile=malloc(side*side*sizeof(U));
   if(b->tile){
    unsigned u[378];
    for(int i=0;i<side;i++)u[i]=limit(((i+.5f)*dx-.5f)*256,0,(bw-1)*256);
    for(int j=0;j<side;j++){
     unsigned v=limit(((j+.5f)*dy-.5f)*256,0,(bh-1)*256);
     const U *src=b->pixels+(v>>8)*bw,*src2=src+((v>>8)+1<bh?bw:0);
     for(int i=0;i<side;i++){
      unsigned l=u[i]>>8,r=l+(l+1<bw),q=u[i]&255;
      b->tile[j*side+i]=fadePixel(fadePixel(src[l],src[r],q),fadePixel(src2[l],src2[r],q),v&255);
     }
    }
   }
  }
  int sx=x0-(int)ceilf(x-.5f),sy=y0-(int)ceilf(y-.5f);
  if(b->tile&&sx>=0&&sy>=0&&x1-x0+sx<=side&&y1-y0+sy<=side){
   for(int j=y0;j<y1;j++)memcpy(a->pixels+j*a->w+x0,b->tile+(j-y0+sy)*side+sx,(x1-x0)*4);
   return 1;
  }
 }
 unsigned xi[800],ax[800];
 for(int i=x0;i<x1;i++){
  unsigned u=limit(((i+.5f-x)*dx-.5f)*256,0,(bw-1)*256);
  xi[i]=u>>8;ax[i]=u&255;
 }
 if(k==256&&dy<.49f&&x1-x0>=100&&!erasing){
  MEASURE(122,lightOver(a,b,y,dy,x0,x1,y0,y1,xi,ax));
  return 1;
 }
 // A hit animates the camera scale. Keep fractional sampling during
 // the kick instead of rebuilding each cached projection or drawing
 // thousands of individual pixels in the scalar loop.
 Tap taps[200];
 int vector=!erasing&&b->bounded&&bw>=8&&dx<=2&&x1-x0>=32;
 if(vector)for(int i=x0;i+4<=x1;i+=4)
  taps[(i-x0)/4]=filterTap(bw,xi+i,ax+i);
 for(int j=y0;j<y1;j++){
  unsigned v=limit(((j+.5f-y)*dy-.5f)*256,0,(bh-1)*256);
  int l=v>>8,r=l+(l<bh-1);
  unsigned ay=v&255;
  U *dst=a->pixels+a->w*j,*top=b->pixels+bw*l,*bottom=b->pixels+bw*r;
  int begin=x0,end=x1;
  if(tile){
   for(int i=begin;i<end;i++){
    int z=xi[i],z1=z+(z+1<bw);
    dst[i]=fadePixel(fadePixel(top[z],top[z1],ax[i]),fadePixel(bottom[z],bottom[z1],ax[i]),ay);
   }
   continue;
  }
  if(b->bounded){
   Span *rows=b->rows,lo=rows[l],hi=rows[r];
   if(lo.left==lo.right)lo=hi;
   if(hi.left==hi.right)hi=lo;
   if(lo.left==lo.right)continue;
   int left=lo.left<hi.left?lo.left:hi.left,right=lo.right>hi.right?lo.right:hi.right;
   if(left)begin=limit(x+(left-1)/dx-1,x0,x1);
   if(right<bw)end=limit(x+(right+1)/dx+1,x0,x1);
  }
  if(erasing){
   if(a->bounded){
    Span d=((Span*)a->rows)[j];
    if(begin<d.left)begin=d.left;
    if(end>d.right)end=d.right;
   }
   for(int i=begin;i<end;i++){
    if(!dst[i])continue;
    unsigned z=xi[i],z1=z+(z+1<bw),xx=ax[i];
    unsigned t=(top[z]>>24)*(256-xx)+(top[z1]>>24)*xx;
    unsigned btm=(bottom[z]>>24)*(256-xx)+(bottom[z1]>>24)*xx;
    unsigned strength=((t*(256-ay)+btm*ay+32768)>>16);
    if(strength)dst[i]=fadePixel(dst[i],0,(strength*k+127)/255);
   }
   continue;
  }
  int i=begin;
  if(vector){
   i=x0+((begin-x0)&~3);
   for(;i+4<=end;i+=4){
    uint8x16_t px=sample4(top,bottom,taps[(i-x0)/4],ay);
    if(!vmaxvq_u8(px))continue;
    if(k!=256)px=interpolate4(vdupq_n_u8(0),px,k);
    uint8_t *d=(uint8_t*)(dst+i);
    vst1q_u8(d,composite4(vld1q_u8(d),px));
   }
  }
  for(;i<end;i++){
   unsigned z=xi[i],z1=z+(z+1<bw);
   U p=top[z],q=top[z1],u=bottom[z],s=bottom[z1];
   if(!(p|q|u|s))continue;
   U c=fadePixel(fadePixel(p,q,ax[i]),fadePixel(u,s,ax[i]),ay);
   dst[i]=k==256&&c>=0xff000000u?c:overPixel(dst[i],c,k);
  }
 }
 return 1;
}
