// Render a clipped, rotated ink stamp with the original bilinear filtering.
// Each stamp has transparent margins, so use 2x2 samples wholly inside it.
static inline int projectStamp(Surface*a,Surface*b,plutovg_matrix_t m,float x,float y,float w,float h,int empty){
 float det=m.a*m.d-m.b*m.c;
 if(!(fabsf(det)>.00001f&&w>.05f&&h>.05f))return 0;
 int k=limit(256*plutovg_canvas_get_opacity(a->c)+.5f,0,256);
 if(!k)return 1;
 float cx=m.e+m.a*(x+w*.5f)+m.c*(y+h*.5f),cy=m.f+m.b*(x+w*.5f)+m.d*(y+h*.5f);
 float rw=.5f*(fabsf(m.a*w)+fabsf(m.c*h)),rh=.5f*(fabsf(m.b*w)+fabsf(m.d*h));
 int x0=limit(cx-rw,0,a->w),x1=limit(cx+rw+1,0,a->w);
 int y0=limit(cy-rh,0,a->h),y1=limit(cy+rh+1,0,a->h);
 if(x0>=x1||y0>=y1)return 1;
 float fx=4096.f*b->w/(det*w),fy=4096.f*b->h/(det*h);
 int ustep=roundf(m.d*fx),vstep=roundf(-m.b*fy);
 int step=abs(ustep)>abs(vstep)?abs(ustep):abs(vstep);
 unsigned inverseStep=step?(4096u<<8)/step:0;
 for(int j=y0;j<y1;j++){
  U *dst=a->pixels+j*a->w;
  int u=(b->w-1)*2048+fx*(m.d*(x0+.5f-cx)-m.c*(j+.5f-cy));
  int v=(b->h-1)*2048+fy*(m.a*(j+.5f-cy)-m.b*(x0+.5f-cx));
  for(int i=x0;i<x1;i++,u+=ustep,v+=vstep){
   if((unsigned)u>=(b->w-1)*4096u||(unsigned)v>=(b->h-1)*4096u)continue;
   int at=(v>>12)*b->w+(u>>12);
   if(b->stampGap&&b->stampGap[at]>1){
    int skip=extraClearPixels(b->stampGap[at],inverseStep);
    i+=skip;u+=skip*ustep;v+=skip*vstep;
    continue;
   }
   U *p=b->pixels+at,*q=p+b->w;
   if(!(p[0]|p[1]|q[0]|q[1]))continue;
   unsigned t=(u>>4)&255;
   U c=fadePixel(fadePixel(p[0],p[1],t),fadePixel(q[0],q[1],t),(v>>4)&255);
   dst[i]=empty?c:overPixel(dst[i],c,k);
  }
 }
 return 1;
}

static int stampOver(Surface*a,Surface*b,plutovg_matrix_t m,float x,float y,float w,float h){
 return projectStamp(a,b,m,x,y,w,h,0);
}

// Project the ink of a settled spot only when its rotation or growth changes
// its footprint. Its fading, clipping and world position stay independent.
static void landed(Surface*a,Surface*b,plutovg_matrix_t m,float s,int slot,float x,float y){
 typedef struct{
  float sa,sb,dx,dy;
  int w,h;
  U *px;
  float x,y;unsigned used;
  int capacity,index;unsigned short left[826],right[826];
 } Print;
 static Print marks[192];
 // A growing print must reuse its own slot. Avoid rebuilding all the
 // prints at a busy location whenever one of them changes size.
 static unsigned tick;
 unsigned hash=((unsigned)(int)(x*13)*16777619u^(unsigned)(int)(y*13)*239u^slot)%192;
 Print*p=marks+hash;
 for(int t=0;t<8;t++){
  Print *test=marks+((hash+t*29)%192);
  if(!test->px||(test->index==slot&&test->x==x&&test->y==y)){p=test;break;}
  if(tick-test->used>tick-p->used)p=test;
 }
 p->used=++tick;p->x=x;p->y=y;
 int k=limit(256*plutovg_canvas_get_opacity(a->c)+.5f,0,256);
 if(!k)return;
 float sa=m.a*s,sb=m.b*s;
 int rx=ceilf(81*fabsf(sa)+52*fabsf(sb))+1,ry=ceilf(81*fabsf(sb)+52*fabsf(sa))+1;
 float cx=m.e+19*sa,cy=m.f+19*sb;
 if(cx+rx<0||cy+ry<0||cx-rx>=a->w||cy-ry>=a->h)return;
 if(rx>412||ry>412||s<.01f||fabsf(m.d-m.a)>.00025f||fabsf(m.b+m.c)>.00025f){
  stampOver(a,b,m,-62*s,-52*s,162*s,104*s);return;
 }
 if(!p->px||p->index!=slot||fabsf(p->sa-sa)+fabsf(p->sb-sb)>.018f){
  int cols=rx*2+1,rows=ry*2+1;
  if(p->capacity<cols*rows){
   U* expanded=realloc(p->px,(cols+12)*(rows+12)*4);
   if(!expanded){stampOver(a,b,m,-62*s,-52*s,162*s,104*s);return;}
   p->px=expanded;p->capacity=(cols+12)*(rows+12);
  }
  p->w=cols;p->h=rows;p->sa=sa;p->sb=sb;p->index=slot;
  int l=floorf(cx-rx),t=floorf(cy-ry);
  p->dx=l-cx;p->dy=t-cy;
  memset(p->px,0,cols*rows*4);
  Surface buf={.c=a->c,.pixels=p->px,.w=cols,.h=rows};
  m.e-=l;m.f-=t;
  projectStamp(&buf,b,m,-62*s,-52*s,162*s,104*s,1);
  for(int j=0;j<rows;j++){
   U*line=p->px+j*cols;
   int left=0,right=cols;
   while(left+8<=cols&&!vmaxvq_u32(vorrq_u32(vld1q_u32(line+left),vld1q_u32(line+left+4))))left+=8;
   while(right-8>=left&&!vmaxvq_u32(vorrq_u32(vld1q_u32(line+right-8),vld1q_u32(line+right-4))))right-=8;
   p->left[j]=left;p->right[j]=right;
  }
 }
 int l=roundf(cx+p->dx),t=roundf(cy+p->dy);
 int start=limit(-l,0,p->w),end=limit(a->w-l,0,p->w);
 for(int j=limit(-t,0,p->h);j<p->h&&t+j<a->h;j++){
  U*src=p->px+j*p->w,*dst=a->pixels+(j+t)*a->w;
  int i=start>p->left[j]?start:p->left[j],last=end<p->right[j]?end:p->right[j];
  uint8x8_t strength=vdup_n_u8(k<256?k:255);
  for(;i+4<=last;i+=4){
   uint8x16_t px=vld1q_u8((uint8_t*)(src+i));
   if(!vmaxvq_u8(px))continue;
   uint16x8_t a=vmull_u8(vget_low_u8(px),strength),b=vmull_u8(vget_high_u8(px),strength);
   px=vcombine_u8(vrshrn_n_u16(a,8),vrshrn_n_u16(b,8));
   uint8_t*d=(uint8_t*)(dst+l+i);
   vst1q_u8(d,composite4(vld1q_u8(d),px));
  }
  for(;i<last;i++)if(src[i])dst[l+i]=overPixel(dst[l+i],src[i],k);
 }
}

