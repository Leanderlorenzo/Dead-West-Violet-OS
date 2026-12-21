// Fast path for the web field's ordinary translation/zoom camera. Dynamic
// fires and scorched patches are layered separately in tune.cjs.
// Keep the Rust tile and pose producers. Only cache the fixed-size surfaces.
typedef struct {
 Surface sprite;
 int i,j,key,valid;
} Patch;
typedef struct {
 int i,j;
 double x,y,h;
 float tx,ty;
} Pole;
typedef struct {
 int mast,i,j,k,key;
 U seed;
 float x,y,width,alpha;
} FieldLayer;
static struct {
 Patch stalk[64], pole[8];
 FieldLayer z[256];
 Pole wires[32][2];
 int count,at,posts,serial,mode;
 float time,px,py;
} prairie;
static Surface* patchSlot(Patch *p,int w,int h){
 Surface *b=&p->sprite;
 if(!b->pixels){
  b->w=w;b->h=h;
  b->pixels=calloc(w*h,sizeof(U));
 }
 return b->pixels?b:NULL;
}
static inline int hit(Patch*p,int i,int j,int key){
 return p->valid&&p->i==i&&p->j==j&&p->key==key;
}
static inline void saved(Patch*p,int i,int j,int key){
 p->i=i;p->j=j;p->key=key;p->valid=1;
}
#include "paper.h"
static Pole fieldPole(int i,int j){
 static struct {int i,j,live;double x,y,h;} fix[4][10];
 int col=(U)i%4,row=(j%10+10)%10;
 typeof(fix[0][0])*slot=&fix[col][row];
 if(!slot->live||slot->i!=i||slot->j!=j){
 double x=i*536.-121+sin(j*1.37+i*4.)*39+sin(j*.49+i)*21;
 double y=j*284.-55+sin(i*2.7)*33+sin(i*.72+j*2.38)*39;
 double h=380+24*cos(i*44.+j*1.91)+18*sin(i+7.*j);
 *slot=(typeof(*slot)){i,j,1,x,y,h};
 }
 double x=slot->x,y=slot->y,h=slot->h;
 double z=h-24,f=z*.00021;
 return (Pole){i,j,x,y,h,x+(x-prairie.px)*f,y-z*.376+(y-prairie.py+28.408)*f};
}
static void queueLayer(FieldLayer item){
 if(prairie.count>=256)return;
 int pos=prairie.count++;
 while(pos&&prairie.z[pos-1].y>item.y){prairie.z[pos]=prairie.z[pos-1];pos--;}
 prairie.z[pos]=item;
}
static void mastShadow(plutovg_canvas_t*c,float x,float y,float dark){
 plutovg_canvas_save(c);
 plutovg_canvas_translate(c,x,y);
 plutovg_canvas_set_opacity(c,.9f-.64f*dark);
 plutovg_canvas_set_rgba(c,23/255.f,24/255.f,33/255.f,92/255.f);
 plutovg_canvas_new_path(c);
 plutovg_canvas_move_to(c,-5,1);plutovg_canvas_line_to(c,1,-3);
 plutovg_canvas_line_to(c,90,35);plutovg_canvas_line_to(c,88,39);
 plutovg_canvas_close_path(c);plutovg_canvas_fill(c);
 plutovg_canvas_set_rgba(c,27/255.f,26/255.f,35/255.f,77/255.f);
 plutovg_canvas_set_line_width(c,1);
 for(int k=-2;k<3;k++){
  plutovg_canvas_move_to(c,k*3,0);plutovg_canvas_line_to(c,93+k*3,37);
 }
 plutovg_canvas_stroke(c);
 plutovg_canvas_set_rgba(c,22/255.f,23/255.f,33/255.f,105/255.f);
 plutovg_canvas_set_line_width(c,2.2f);
 plutovg_canvas_move_to(c,58,32);plutovg_canvas_line_to(c,94,23);
 plutovg_canvas_stroke(c);plutovg_canvas_restore(c);
}
static void contact(Surface*a,float x,float y,float darkness){
 static Surface stamp;
 static int shade=-1;
 int value=limit((int)(darkness*255+.5f),0,255);
 if(!stamp.img){
  stamp.w=218;stamp.h=108;
  stamp.img=plutovg_surface_create(stamp.w,stamp.h);
  if(!stamp.img){mastShadow(a->c,x,y,darkness);return;}
  stamp.c=plutovg_canvas_create(stamp.img);
  stamp.pixels=(U*)plutovg_surface_get_data(stamp.img);
  stamp.rows=malloc(sizeof(Span)*stamp.h);
  plutovg_canvas_scale(stamp.c,2,2);
 }
 if(value!=shade){
  memset(stamp.pixels,0,stamp.w*stamp.h*4);
  mastShadow(stamp.c,10,8,darkness);
  if(stamp.rows){
   for(int j=0;j<stamp.h;j++){
    int l=0,r=stamp.w;
    while(l<r&&!stamp.pixels[j*stamp.w+l])l++;
    while(r>l&&!stamp.pixels[j*stamp.w+r-1])r--;
    ((Span*)stamp.rows)[j]=(Span){l,r};
   }
   stamp.bounded=1;
  }
  shade=value;
 }
 spriteOver(a,&stamp,x-10,y-8,109,54);
}
static const float *rowCoords(int i,int j){
 typedef struct{int i,j,live; float data[30];} Cell;
 static Cell cells[4][8];
 Cell *q=&cells[(U)i%4][(U)j%8];
 if(!q->live||q->i!=i||q->j!=j){
  memcpy(q->data,crop_rows(i,j),sizeof q->data);
  q->live=1;q->i=i;q->j=j;
 }
 return q->data;
}
static int landscape(Surface*a,float left,float top,float w,float h,float t,float px,float py,float dark,int serial,int mode,const float*ash,int count){
 if(serial!=prairie.serial||mode!=prairie.mode){
  prairie.serial=serial;prairie.mode=mode;
  for(int i=0;i<5;i++)for(int j=0;j<8;j++)sheets[i][j].valid=0;
  for(int i=0;i<64;i++)prairie.stalk[i].valid=0;
  for(int i=0;i<8;i++)prairie.pole[i].valid=0;
 }
 prairie.px=px;prairie.py=py;prairie.time=t;
 prairie.count=prairie.at=prairie.posts=0;
 FloorJob floorJob={.dst=a};
 for(int i=floorf(left/192);i<=(left+w)/192;i++)
  for(int j=floorf(top/192);j<=(top+h)/192;j++)MEASURE(126,ground(&floorJob,i,j));
 MEASURE(126,bands(groundRows,&floorJob,0,a->h));
 ahead(left,top,w,h);
 int x0=floorf(left/536),y0=floorf(top/284),inside=0;
 // Each cell contains ten strips. Exclude only those whose fire has
 // actually started, including strips reached by spreading embers.
 uint16_t burned[4][8]={{0}};
 for(int s=0;s<count;s++,ash+=8){
  if(ash[6]>t)continue;
  unsigned col=(int)ash[0]-x0+1,row=(int)ash[1]-y0+1,k=(int)ash[2];
  if(col<4&&row<8&&k<10)burned[col][row]|=1u<<k;
 }
 for(int i=x0-1;i<=x0+2;i++)for(int j=y0-1;j<=y0+5;j++){
  Pole p=fieldPole(i,j);
  if(p.x>left-440&&p.x<left+w+440&&p.y>top-440&&p.y<top+h+440){
   int idx=prairie.posts++;
   prairie.wires[idx][0]=p;prairie.wires[idx][1]=fieldPole(i,j+1);
   if(fabs(p.x-left-w/2)<w/2+78&&p.y>top-40&&p.y<top+h+209){
    MEASURE(125,contact(a,p.x,p.y,dark));
    float alpha=fabs(px-p.x)<24&&p.y>py&&p.y-py<200?.35f:1;
    queueLayer((FieldLayer){1,i,j,idx,(int)floor(t*8+fmod(p.h,1)),0,p.x,p.y,p.h,alpha});
   }
  }
  // Cells and deterministic seeds match the 4 by 8 browser scan.
  U seed=(i+3122)*8275u+(j+101)*3105u;
  const float *rows=rowCoords(i,j);
  for(int k=0;k<10;k++){
   if(burned[i-x0+1][j-y0+1]&(1u<<k))continue;
   float x=rows[3*k],y=rows[3*k+1],wide=rows[3*k+2];
   if(!wide||x>left+w+54||x+178*wide<left-20||y<top-20||y>top+h+104)continue;
   if(px>x+4&&px<x+120*wide&&py-y>=-14&&py-y<20)inside=1;
   float dx=px-x-60*wide,dy=py-y+18,near=sqrtf(dx*dx+dy*dy);
   int key=floor(t*(near<98?14.:4.)+k*.618+((seed%31)/31.));
   float alpha=(.98f-.69f*unit((75-near)/39))*(1-dark*.11f);
   if(prairie.count<256)queueLayer((FieldLayer){0,i,j,k,key,seed+k*4099u,x,y,wide,alpha});
  }
  if(i*536<left+w+21&&(i+1)*536>left-21&&j*284<top+h+21&&(j+1)*284>top-21)
   MEASURE(85,grass(a->c,i,j,t,left,top,w,h,536,284));
 }
 return inside;
}
// References are stable within the active set. Avoid hash collisions
// between adjacent rows, especially while the camera is panning.
static Patch* rowSlot(FieldLayer l){
 for(int i=0;i<64;i++){
  Patch*p=&prairie.stalk[i];
  if(p->valid&&p->i==l.i&&p->j==l.j*10+l.k)return p;
 }
 for(int i=0;i<64;i++)if(!prairie.stalk[i].valid)return &prairie.stalk[i];
 static unsigned pos;
 return &prairie.stalk[(pos++)%64];
}
static void poleTop(plutovg_canvas_t*c,Pole p){
 plutovg_canvas_save(c);
 plutovg_canvas_translate(c,p.tx,p.ty);
 plutovg_canvas_set_rgb(c,9/255.f,9/255.f,11/255.f);
 plutovg_canvas_new_path(c);plutovg_canvas_set_line_width(c,1.7f);
 plutovg_canvas_move_to(c,0,27);plutovg_canvas_line_to(c,22,25);plutovg_canvas_line_to(c,24,32);
 plutovg_canvas_stroke(c);
 plutovg_canvas_set_line_width(c,1);
 plutovg_canvas_move_to(c,0,35);plutovg_canvas_line_to(c,16,26);plutovg_canvas_stroke(c);
 plutovg_canvas_move_to(c,23,28);plutovg_canvas_line_to(c,27,29);
 plutovg_canvas_line_to(c,33,36);plutovg_canvas_line_to(c,16,36);
 plutovg_canvas_close_path(c);plutovg_canvas_fill(c);
 plutovg_canvas_set_rgb(c,52/255.f,52/255.f,54/255.f);
 plutovg_canvas_ellipse(c,24,37,3.2f,2.5f);plutovg_canvas_fill(c);
 plutovg_canvas_restore(c);
}
#include "scenery.h"
static void fieldUntil(Surface*a,float depth){
 while(prairie.at<prairie.count&&prairie.z[prairie.at].y<=depth){
  FieldLayer q=prairie.z[prairie.at++];
  Patch *p=q.mast?&prairie.pole[(U)q.j%8]:rowSlot(q);
  Surface*b=patchSlot(p,q.mast?208:392,q.mast?448:208);
  if(!b)continue;
  int row=q.mast?q.j:q.j*10+q.k;
  if(!hit(p,q.i,row,q.key)){
   const U *pixels;
   if(q.mast){
    float bend=9*cos(q.x*.06+q.y*.032)+1.65*sin(prairie.time*2.04+q.x*.0075);
    MEASURE(22,pixels=mast(q.x,q.y,q.width,bend));
   }else{
    MEASURE(9,pixels=corn(q.x,q.y,q.seed,-1,0,q.width));
   }
   MEASURE(72,spriteData(b,pixels,1));
   b->ready=0;
   saved(p,q.i,row,q.key);
  }
  plutovg_canvas_set_opacity(a->c,q.alpha);
  if(q.mast){
   MEASURE(71,sceneImage(a,b,q.x-52,q.y-206,104,224));
   poleTop(a->c,prairie.wires[q.k][0]);
  }else{
   MEASURE(71,sceneImage(a,b,q.x-39.2f*q.width,q.y-89.5f,196*q.width,104));
  }
  plutovg_canvas_set_opacity(a->c,1);
 }
}
#include "cables.h"
static void fieldBulbs(Surface*a,float left,float top,float w,float h){
 plutovg_canvas_t*c=a->c;
 plutovg_canvas_save(c);plutovg_canvas_new_path(c);
 const plutovg_gradient_stop_t stops[]={{0,{1,1,1,1}},{.2f,{1,1,1,.6f}},{1,{1,1,1,0}}};
 for(int i=0;i<prairie.posts;i++){
  Pole p=prairie.wires[i][0];float x=p.tx+24,y=p.ty+37;
  if(x<=left-40||x>=left+w+40||y<=top-40||y>=top+h+40)continue;
  float power=lamp_power(p.i,p.j,prairie.time);
  if(power<=0)continue;
  float r=11+16*power;
  plutovg_canvas_set_opacity(c,power);
  plutovg_canvas_set_radial_gradient(c,x,y,r,x,y,0,0,stops,3,NULL);
  plutovg_canvas_fill_rect(c,x-r,y-r,r*2,r*2);
  plutovg_canvas_set_rgb(c,245/255.f,244/255.f,240/255.f);
  plutovg_canvas_ellipse(c,x,y,2.55f,2.15f);plutovg_canvas_fill(c);
 }
 plutovg_canvas_restore(c);
}
