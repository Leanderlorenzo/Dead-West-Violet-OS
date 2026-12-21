// The browser's dirt_tile returns identical luminance in every channel,
// plus four units of blue in Night and Dusk. Store the exact luminance.
// This lets a moving camera keep one ring of neighbours in less memory.
enum { TS=384, TS2=378 };
typedef struct {
 int i,j,valid,blue;
 unsigned char lum[TS*TS];
 U regular[TS2*TS2];
} Ground;
static Ground sheets[5][8];
static inline uint8x8_t blend8(uint8x8_t a,uint8x8_t b,uint8x8_t t){
 uint16x8_t sum=vmlal_u8(vmovl_u8(a),a,vmvn_u8(t));
 return vrshrn_n_u16(vmlal_u8(sum,b,t),8);
}
static inline uint8x8_t pair8(const unsigned char*p,uint8x8_t idx,uint8x8_t t){
 uint8x16x2_t pair={{vld1q_u8(p),vld1q_u8(p+16)}};
 return blend8(vqtbl2_u8(pair,idx),vqtbl2_u8(pair,vadd_u8(idx,vdup_n_u8(1))),t);
}
// One bilinear pass over a clipped region. Use the same 8-bit weights
// and rounding as sprites.h. The table lookup stays within each row.
static void resampleGround(Ground*p,U*out,int pitch,int w,int h,float x,float y,float dx,float dy){
 struct Span8 {int start; uint8x8_t index,weight;} span[90];
 int cols=w/8;
 for(int n=0;n<cols;n++){
  unsigned char index[8],weight[8];
  int start=limit((int)((n*8+.5f-x)*dx-.5f),0,TS-32);
  for(int k=0;k<8;k++){
   int u=limit(((n*8+k+.5f-x)*dx-.5f)*256,0,(TS-1)*256);
   index[k]=(u>>8)-start;weight[k]=u&255;
  }
  span[n]=(struct Span8){start,vld1_u8(index),vld1_u8(weight)};
 }
 for(int j=0;j<h;j++){
  int v=limit(((j+.5f-y)*dy-.5f)*256,0,(TS-1)*256);
  const unsigned char*row=p->lum+(v>>8)*TS;
  int below=(v>>8)<TS-1?TS:0;
  uint8x8_t ay=vdup_n_u8(v&255);
  for(int n=0;n<cols;n++){
   struct Span8 q=span[n];
   const unsigned char*s=row+q.start;
   uint8x8_t l=blend8(pair8(s,q.index,q.weight),pair8(s+below,q.index,q.weight),ay);
   uint8x8x4_t px={{vadd_u8(l,vdup_n_u8(p->blue)),l,l,vdup_n_u8(255)}};
   vst4_u8((unsigned char*)(out+8*n),px);
  }
  for(int i=8*cols;i<w;i++){
   int u=limit(((i+.5f-x)*dx-.5f)*256,0,(TS-1)*256);
   const unsigned char*r=row+(u>>8);
   int right=(u>>8)<TS-1;
   int a=(r[0]*256+(r[right]-r[0])*(u&255)+128)>>8;
   int b=(r[below]*256+(r[below+right]-r[below])*(u&255)+128)>>8;
   int l=(a*256+(b-a)*(v&255)+128)>>8;
   out[i]=0xff000000u|(l*0x10101u+p->blue);
  }
  out+=pitch;
 }
}
static Ground*prepareGround(int i,int j){
 Ground*p=&sheets[(i%5+5)%5][(U)j%8];
 if(p->valid&&p->i==i&&p->j==j)return p;
 const U*data;
 MEASURE(13,data=dirt_tile(i,j));
 p->i=i;p->j=j;p->valid=1;
 p->blue=((data[0]>>16)&255)-(data[0]&255);
 for(int n=0;n<TS*TS;n+=16){
  uint8x16x4_t px=vld4q_u8((const unsigned char*)(data+n));
  vst1q_u8(p->lum+n,px.val[0]);
 }
 float dx=TS/(192.45f*1.022f*W/377.f),dy=TS/(192.45f*1.022f*(H-TOP)/800.f);
 resampleGround(p,p->regular,TS2,TS2,TS2,0,0,dx,dy);
 return p;
}
// Only the simulation thread asks Rust for new tiles. Each helper then
// fills its own scanlines in painter order, including the tile overlap.
typedef struct {
 Ground*sheet; int x0,y0,cols,rows,l,t; float x,y,dx,dy;
} GroundRect;
typedef struct {Surface*dst;int count,regular;GroundRect rect[40];} FloorJob;
static void groundRows(void*data,int first,int end){
 FloorJob*job=data;
 Surface*a=job->dst;
 for(int n=0;n<job->count;n++){
  GroundRect r=job->rect[n];
  int y0=first>r.y0?first:r.y0;
  int y1=end<r.y0+r.rows?end:r.y0+r.rows;
  if(y1<=y0)continue;
  U*dst=a->pixels+y0*a->w+r.x0;
  if(job->regular){
   const U *src=r.sheet->regular+(y0-r.t)*TS2+r.x0-r.l;
   for(int k=0;k<y1-y0;k++)memcpy(dst+k*a->w,src+k*TS2,r.cols*sizeof(U));
  }else resampleGround(r.sheet,dst,a->w,r.cols,y1-y0,r.x-r.x0,r.y-y0,r.dx,r.dy);
 }
}
static void ground(FloorJob*job,int i,int j){
 Surface*a=job->dst;
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 float x=i*192*m.a+m.e,y=j*192*m.d+m.f,w=192.45f*m.a,h=192.45f*m.d;
 int l=ceilf(x-.5f),t=ceilf(y-.5f);
 int x0=limit(l,0,a->w),y0=limit(t,0,a->h);
 int cols=limit(ceilf(x+w-.5f),0,a->w)-x0,rows=limit(ceilf(y+h-.5f),0,a->h)-y0;
 if(cols<=0||rows<=0)return;
 Ground*p=prepareGround(i,j);
 job->regular=normalCamera(m);
 if(job->count==40){groundRows(job,0,a->h);job->count=0;}
 job->rect[job->count++]=(GroundRect){p,x0,y0,cols,rows,l,t,x,y,TS/w,TS/h};
}
static void ahead(float left,float top,float w,float h){
 // At most one approaching edge per frame. No extra visible layers.
 for(int i=floorf((left-54)/192);i<=(left+w+54)/192;i++)
  for(int j=floorf((top-54)/192);j<=(top+h+54)/192;j++){
   Ground*p=&sheets[(i%5+5)%5][(U)j%8];
   if(!p->valid||p->i!=i||p->j!=j){prepareGround(i,j);return;}
  }
}
