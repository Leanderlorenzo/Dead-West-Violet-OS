// Scale the original light map with bilinear filtering. Many output rows
// share one input row. Compute it once and vectorise vertical blending.
static inline uint8x16_t interpolate4(uint8x16_t a,uint8x16_t b,unsigned k){
 uint16x8_t l=vmovl_u8(vget_low_u8(a)),h=vmovl_high_u8(a);
 uint16x8_t lo=vsubq_u16(vmovl_u8(vget_low_u8(b)),l),hi=vsubq_u16(vmovl_high_u8(b),h);
 lo=vmlaq_n_u16(vshlq_n_u16(l,8),lo,k);
 hi=vmlaq_n_u16(vshlq_n_u16(h,8),hi,k);
 return vcombine_u8(vrshrn_n_u16(lo,8),vrshrn_n_u16(hi,8));
}
static inline uint8x16_t composite4(uint8x16_t d,uint8x16_t s){
 uint8x16_t inv=vmvnq_u8(vqtbl1q_u8(s,(uint8x16_t){3,3,3,3,7,7,7,7,11,11,11,11,15,15,15,15}));
 uint16x8_t l=vmull_u8(vget_low_u8(inv),vget_low_u8(d)),h=vmull_high_u8(inv,d);
 l=vsraq_n_u16(l,l,8);h=vsraq_n_u16(h,h,8);
 return vqaddq_u8(s,vcombine_u8(vrshrn_n_u16(l,8),vrshrn_n_u16(h,8)));
}
typedef struct{
 Surface*a,*b;float y,dy;int x0,x1;unsigned *xi,*ax;
} Lighting;
static void lightRows(void*data,int y0,int y1){
 const Lighting*f=data;
 Surface*a=f->a,*b=f->b;float y=f->y,dy=f->dy;
 int x0=f->x0,x1=f->x1;
 const unsigned*xi=f->xi,*ax=f->ax;
 U rows[2][800];
 int last[2]={-1,-1};
 for(int j=y0;j<y1;j++){
  unsigned v=limit(((j+.5f-y)*dy-.5f)*256,0,(b->h-1)*256);
  int l=v>>8,r=l+(l<b->h-1);
  unsigned ay=v&255;
  for(int k=l;k<=r;k++){
   int slot=k&1;
   if(last[slot]==k)continue;
   last[slot]=k;
   U *src=b->pixels+k*b->w,*out=rows[slot];
   for(int i=x0;i<x1;i++){
    int p=xi[i];
    out[i]=fadePixel(src[p],src[p+(p+1<b->w)],ax[i]);
   }
  }
  U *t=rows[l&1],*bot=rows[r&1],*dst=a->pixels+j*a->w;
  int i=x0;
  for(;i+4<=x1;i+=4){
   uint8x16_t s=interpolate4(vld1q_u8((uint8_t*)(t+i)),vld1q_u8((uint8_t*)(bot+i)),ay);
   uint8_t* out=(uint8_t*)(dst+i);
   vst1q_u8(out,composite4(vld1q_u8(out),s));
  }
  for(;i<x1;i++)dst[i]=overPixel(dst[i],fadePixel(t[i],bot[i],ay),256);
 }
}

static void lightOver(Surface*a,Surface*b,float y,float dy,int x0,int x1,int y0,int y1,unsigned*xi,unsigned*ax){
 Lighting f={a,b,y,dy,x0,x1,xi,ax};
 bands(lightRows,&f,y0,y1);
}
