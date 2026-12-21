// Each plant, pole or settled figure is sampled once per pose. Store the ink
// of its narrow spans, independent of the transparency of its destination.
typedef struct {
 int w,h;size_t capacity;
 Span spans[928];
 U px[];
} Filtered;
static inline uint8x16_t blend16(uint8x16_t a,uint8x16_t b,uint8x16_t k){
 return vcombine_u8(blend8(vget_low_u8(a),vget_low_u8(b),vget_low_u8(k)),
                    blend8(vget_high_u8(a),vget_high_u8(b),vget_high_u8(k)));
}
static int cacheImage(Surface*b,float w,float h){
 int cols=roundf(w),height=roundf(h),bw=b->w,bh=b->h;
 if(cols<1||cols>664||height<1||height>928||!b->bounded)return 0;
 size_t capacity=(size_t)cols*height;
 Filtered*cache=b->projection;
 if(!cache||cache->capacity<capacity){
  cache=realloc(cache,sizeof(Filtered)+capacity*sizeof(U));
  if(!cache)return 0;
  cache->capacity=capacity;b->projection=cache;
 }
 cache->w=cols;cache->h=height;
 float dx=bw/w,dy=bh/h;
 unsigned xi[664],ax[664];
 // For each group of four projected pixels, fetch the two neighbours
 // of every sample from one eight-pixel span on the source row.
 typedef struct{int offset;uint8x16_t index,weight;} Tap;
 Tap taps[166];
 for(int i=0;i<cols;i++){
  unsigned u=limit(((i+.5f)*dx-.5f)*256,0,(bw-1)*256);
  xi[i]=u>>8;ax[i]=u&255;
 }
 int vector=bw>=8&&dx<=2;
 if(vector)for(int i=0;i+4<=cols;i+=4){
  Tap*t=&taps[i/4];t->offset=limit(xi[i],0,bw-8);
  uint8_t ix[16],wt[16];
  for(int n=0;n<16;n++){
   ix[n]=(xi[i+n/4]-t->offset)*4+n%4;
   wt[n]=xi[i+n/4]+1<bw?ax[i+n/4]:0;
  }
  t->index=vld1q_u8(ix);t->weight=vld1q_u8(wt);
 }
 for(int j=0;j<height;j++){
  unsigned v=limit(((j+.5f)*dy-.5f)*256,0,(bh-1)*256);
  int l=v>>8,r=l+(l<bh-1);
  Span*rows=b->rows,lo=rows[l],hi=rows[r];
  if(lo.left==lo.right)lo=hi;
  if(hi.left==hi.right)hi=lo;
  if(hi.left==hi.right){cache->spans[j]=(Span){0,0};continue;}
  int left=lo.left<hi.left?lo.left:hi.left,right=lo.right>hi.right?lo.right:hi.right;
  int first=limit((left-1)/dx-1,0,cols),last=limit((right+1)/dx+1,0,cols);
  cache->spans[j]=(Span){first,last};
  U*dest=cache->px+cols*j,*p=b->pixels+l*bw,*q=b->pixels+r*bw;
  int i=first;
  if(vector)for(i=first&~3;i+4<=last;i+=4){
   Tap t=taps[i/4];
   uint8x16x2_t u=vld1q_u8_x2((const uint8_t*)(p+t.offset)),d=vld1q_u8_x2((const uint8_t*)(q+t.offset));
   uint8x16_t bidx=vaddq_u8(t.index,vdupq_n_u8(4));
   uint8x16_t top=blend16(vqtbl2q_u8(u,t.index),vqtbl2q_u8(u,bidx),t.weight);
   uint8x16_t bot=blend16(vqtbl2q_u8(d,t.index),vqtbl2q_u8(d,bidx),t.weight);
   vst1q_u8((uint8_t*)(dest+i),interpolate4(top,bot,v&255));
  }
  for(;i<last;i++){
   unsigned z=xi[i],n=z+(z+1<bw);
   dest[i]=fadePixel(fadePixel(p[z],p[n],ax[i]),fadePixel(q[z],q[n],ax[i]),v&255);
  }
 }
 return 1;
}
static void sceneImage(Surface*a,Surface*b,float x,float y,float w,float h){
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 if(!normalCamera(m)){spriteOver(a,b,x,y,w,h);return;}
 if(!b->ready)b->ready=cacheImage(b,w*m.a,h*m.d);
 Filtered*q=b->ready?b->projection:NULL;
 if(!q){spriteOver(a,b,x,y,w,h);return;}
 int ox=roundf(x*m.a+m.e),oy=roundf(y*m.d+m.f);
 int k=limit(255*plutovg_canvas_get_opacity(a->c)+.5f,0,255);
 uint8x8_t weight=vdup_n_u8(k);
 for(int j=limit(-oy,0,q->h);j<q->h&&j+oy<a->h;j++){
  int i=q->spans[j].left,end=q->spans[j].right;
  if(i==end)continue;
  if(i+ox<0)i=-ox;
  if(end+ox>a->w)end=a->w-ox;
  U *p=q->px+j*q->w,*d=a->pixels+(j+oy)*a->w;
  for(;i+4<=end;i+=4){
   uint8x16_t v=vld1q_u8((uint8_t*)(p+i));
   if(!vmaxvq_u8(v))continue;
   if(k!=255){
    uint16x8_t bot=vmull_u8(vget_low_u8(v),weight),top=vmull_u8(vget_high_u8(v),weight);
    v=vcombine_u8(vrshrn_n_u16(bot,8),vrshrn_n_u16(top,8));
   }
   uint8_t*dst=(uint8_t*)(d+ox+i);
   vst1q_u8(dst,composite4(vld1q_u8(dst),v));
  }
  for(;i<end;i++)if(p[i])d[ox+i]=overPixel(d[ox+i],p[i],k==255?256:k);
 }
}
