// Each plant, pole or settled figure is sampled once per pose. Store the ink
// of its narrow spans, independent of the transparency of its destination.
typedef struct {
 int w,h;
 Span spans[464];
 U px[];
} Filtered;
static void cacheImage(Surface*b,float w,float h){
 int cols=roundf(w),height=roundf(h),bw=b->w,bh=b->h;
 if(cols<1||cols>332||height<1||height>464||!b->bounded)return;
 size_t capacity=b->w==664?332*464:250*232;
 if((size_t)cols*height>capacity)return;
 if(!b->projection)b->projection=malloc(sizeof(Filtered)+capacity*sizeof(U));
 Filtered*cache=b->projection;
 if(!cache)return;
 cache->w=cols;cache->h=height;
 float dx=bw/w,dy=bh/h;
 unsigned xi[332],ax[332];
 for(int i=0;i<cols;i++){
  unsigned u=limit(((i+.5f)*dx-.5f)*256,0,(bw-1)*256);
  xi[i]=u>>8;ax[i]=u&255;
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
  for(int i=first;i<last;i++){
   unsigned z=xi[i],n=z+(z+1<bw);
   dest[i]=fadePixel(fadePixel(p[z],p[n],ax[i]),fadePixel(q[z],q[n],ax[i]),v&255);
  }
 }
}
static void sceneImage(Surface*a,Surface*b,float x,float y,float w,float h){
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 if(m.b||m.c||m.a<.975f||m.a>.977f){spriteOver(a,b,x,y,w,h);return;}
 if(!b->ready){cacheImage(b,w*m.a,h*m.d);b->ready=!!b->projection;}
 Filtered*q=b->projection;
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
