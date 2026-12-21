// Same x/y/age/angle and seven-float droplets as the web edition's bleed.js.
// Draw straight from the simulation packet, avoiding one JS object, transform
// stack and general-purpose vector rasterizer per speck of ink.
static inline float unit(float f){return fminf(1,fmaxf(f,0));}
static inline U strengthPixel(U c,unsigned k){
 return pack64((lanes(c)*k+0x0080008000800080ull)>>8);
}
static void speck(Surface *dst,const plutovg_matrix_t *m,float x,float y,float a,float b,float cs,float sn,U ink,float opacity){
 float cx=x*m->a+y*m->c+m->e,cy=x*m->b+y*m->d+m->f;
 float ux=m->a*cs+m->c*sn,uy=m->b*cs+m->d*sn;
 float vx=m->c*cs-m->a*sn,vy=m->d*cs-m->b*sn;
 float hw=fabsf(ux*a)+fabsf(vx*b)+1,hh=fabsf(uy*a)+fabsf(vy*b)+1;
 if(cx+hw<=0||cy+hh<=0||cx-hw>=dst->w||cy-hh>=dst->h||opacity<=0||a<=0||b<=0)return;
 int x0=limit(cx-hw,0,dst->w),x1=limit(cx+hw+1,0,dst->w);
 int y0=limit(cy-hh,0,dst->h),y1=limit(cy+hh+1,0,dst->h);
 float la=sqrtf(ux*ux+uy*uy),lb=sqrtf(vx*vx+vy*vy);
 if(la<=0||lb<=0)return;
 a*=la;b*=lb;
 float opacityScale=unit(2*a)*unit(2*b)*opacity*256;
 float aa=1/fmaxf(.5f,a),bb=1/fmaxf(.5f,b);
 ux*=aa/la;uy*=aa/la;vx*=bb/lb;vy*=bb/lb;
 ink=premul(ink);
 for(int j=y0;j<y1;j++){
  float l=(x0+.5f-cx)*ux+(j+.5f-cy)*uy,q=(x0+.5f-cx)*vx+(j+.5f-cy)*vy;
  U* row=dst->pixels+dst->w*j;
  for(int i=x0;i<x1;i++,l+=ux,q+=vx){
   float d=l*l+q*q;
   if(d>=4)continue;
   float r=sqrtf(d);
   float edge=(1-r)*fminf(a,b);
   unsigned k=(unsigned)(unit(edge+.5f)*opacityScale+.5f);
   if(k)row[i]=overPixel(row[i],ink,k);
  }
 }
}
static int packetList(const float*p,int n,int offset,int stride){
 if(offset<0||offset>=n||!isfinite(p[offset])||p[offset]<0||p[offset]>(n-offset-1)/stride)return -1;
 return (int)p[offset];
}
static void pigment(Surface*a,const float*p,int n,int start,int drops,JSValueConst* stamps){
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 int count=packetList(p,n,start,drops?7:5);
 if(count<0)return;
 if(drops){
  for(int i=0;i<count;i++){
   const float*d=p+start+1+i*7;
   float x=d[0],y=d[1]-d[2],dx=d[3],dy=d[4]-d[5],r=sqrtf(dx*dx+dy*dy);
   float cs=r?dx/r:1.f,sn=r?dy/r:0.f;
   float k=d[6]*(.88f+.12f*unit(d[2]/7)),w=k*(.65f+.56f*unit(r/176));
   speck(a,&m,x,y,w*1.25f,k*.69f,cs,sn,0x568c192c,1);
   speck(a,&m,x,y,w,k*.49f,cs,sn,0xdb71162a,1);
   if(k>1.18f){
    speck(a,&m,x+cs*w*.44f,y+sn*w*.44f,k*.48f,k*.34f,cs,sn,0x954c0c1e,1);
    float gap=k*(1.38f+unit(d[2]/13));
    speck(a,&m,x-gap*(cs*.9492354f-sn*.31456656f),y-gap*(sn*.9492354f+cs*.31456656f),k*.27f,k*.21f,cs,sn,0xb688182a,1);
   }
  }
  return;
 }
 int tracks=start+1+5*count,num=packetList(p,n,tracks,5);
 for(int i=0;i<num;i++){
  const float*f=p+tracks+1+i*5;
  speck(a,&m,f[0],f[1],4.5f,1.6f,cosf(f[4]),sinf(f[4]),0x7e181a20,unit(1-f[3]/4.6f));
 }
 float saved=plutovg_canvas_get_opacity(a->c);
 for(int i=0;i<count;i++){
  const float*f=p+start+1+i*5;
  float x=f[0],y=f[1],u=unit((8.2f-f[3])*.27f);
  if(!u)continue;
  float cx=m.a*x+m.c*y+m.e,cy=m.b*x+m.d*y+m.f,extent=f[2]*8+5;
  if(cx < -extent || cy < -extent || cx>a->w+extent || cy>a->h+extent)continue;
  float k=f[2]*(.7f+.35f*(1-expf(-4.8f*f[3]))+.085f*unit(f[3]/4));
  if(f[2]<3.3f){
   float cs=cosf(f[4]),sn=sinf(f[4]);
   speck(a,&m,x,y,k*.67f,k*.39f,cs,sn,0xff651226,u*.83f);
   speck(a,&m,x,y,k*.94f,k*.55f,cs,sn,0x44902332,u*.83f);
   if(f[2]>1.6f)speck(a,&m,x+cs*k*.65f,y+sn*k*.65f,k*.44f,k*.26f,cs,sn,0x93731326,u*.83f);
  }else{
   int slot=abs((int)floor(11.*x+23.*y+.5))%9;
   Surface *print=surface(stamps[slot]);if(!print)continue;
   plutovg_matrix_t pos=m;
   plutovg_matrix_translate(&pos,x,y);
   plutovg_matrix_rotate(&pos,f[4]*.68f);
   plutovg_canvas_set_opacity(a->c,u*(f[2]>15?.92f:.67f));
   float s=k/21;
   landed(a,print,pos,s,slot,x,y);
  }
 }
 plutovg_canvas_set_opacity(a->c,saved);
}
// When the grain is at display scale its opacity and phase repeat. Keep the
// original tile, including all its irregular streaks. Repeat it in native spans.
static U*displayNoise;static int noiseX,noiseY;
static void grainOver(Surface*a,Surface*b,int x,int y){
 if(!b||b->w!=342||b->h!=397||x<0||y<0)return;
 if(!b->tile){
  b->tile=malloc(704*b->h*sizeof(U));if(!b->tile)return;
  // Match the small grain of the high-DPI browser canvas at the field's
  // working resolution. Average adjacent ink before the twofold enlargement.
  for(int j=0;j<b->h;j++)for(int i=0;i<b->w;i++){
   const U *p=b->pixels+b->w*j,*q=b->pixels+b->w*((j+1)%b->h);
   int r=(i+1)%b->w;
   U box=fadePixel(fadePixel(p[i],p[r],128),fadePixel(q[i],q[r],128),128);
   U color=strengthPixel(box,88);
   b->tile[j*704+i]=color;b->tile[j*704+i+342]=color;
   if(i<20)b->tile[j*704+i+684]=color;
  }
 }
 displayNoise=b->tile;noiseX=x%342;noiseY=y%397;
}
