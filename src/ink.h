// Port of the web edition's ink.stroke and procedural grass. Keep the same
// pseudo-random sequence, time basis and tapered brush. Avoid one JS call per vertex.
static void taper(plutovg_canvas_t*c,float x,float y,float X,float Y,float a,float b){
 float dx=X-x,dy=Y-y,len=sqrtf(dx*dx+dy*dy);
 if(len<=.00001f)return;
 float p=dy/len,q=-dx/len;
 plutovg_canvas_new_path(c);
 plutovg_canvas_move_to(c,x+p*a,y+q*a);
 plutovg_canvas_line_to(c,X+p*b,Y+q*b);
 plutovg_canvas_line_to(c,X-p*b,Y-q*b);
 plutovg_canvas_line_to(c,x-p*a,y-q*a);
 plutovg_canvas_close_path(c);
 plutovg_canvas_fill(c);
}
static inline double lcg(U*seed){
 *seed=*seed*1664525u+1013904223u;
 return *seed/4294967296.;
}
static void grass(plutovg_canvas_t*c,int i,int j,double time,double left,double top,int width,int height,int dx,int dy){
 U initial=(i+3122)*8275u+(j+101)*3105u,r=initial;
 for(int n=0;n<4;n++)lcg(&r);
 plutovg_canvas_set_rgba(c,52/255.f,50/255.f,57/255.f,172/255.f);
 for(int n=0;n<14;n++){
  double x=i*dx+lcg(&r)*dx,y=j*dy+lcg(&r)*dy;
  if(x<=left-21||x>=left+width+21||y<=top-21||y>=top+height+21)continue;
  U bend=n+initial+535;
  float lean=sin(time*2.1+x*.029+y*.013)*3.2+sin((double)n)*4;
  for(int k=0;k<3+n%4;k++)taper(c,x+2*k,y,x+3*k+lean,y-lcg(&bend)*12,.7,.04);
 }
}
// Same hatch offsets as night.js.
static void footShadow(plutovg_canvas_t*c,float x,float y,float k,int cel,int moving){
 plutovg_canvas_save(c);plutovg_canvas_translate(c,x,y+1);plutovg_canvas_rotate(c,-.13f);
 for(int j=0;j<11;j++){
  float t=j*.61-3.1,reach=1-.053*t*t,drag=moving*sin(j*13.57+cel*2.77);
  float l=-k*reach*(.58+.19*sin(j*86.))+drag*1.52;
  float r=k*reach*(1.06+.24*sin(j*37.))+moving*2.45*sin(cel*1.86+j*7.2);
  if(j%2)plutovg_canvas_set_rgba(c,21/255.f,19/255.f,28/255.f,161/255.f);
  else plutovg_canvas_set_rgba(c,17/255.f,16/255.f,25/255.f,153/255.f);
  taper(c,l,t+.47*cos(j*5.)+.52*drag,r,t-.5+sin(j*6.)-.71*drag,.52+.23*sin(j)+.085*drag,.08);
 }
 plutovg_canvas_set_rgba(c,19/255.f,18/255.f,25/255.f,201/255.f);
 taper(c,-k*.53,.86,k*.89,-.5,.79,.16);
 plutovg_canvas_set_rgba(c,25/255.f,24/255.f,33/255.f,175/255.f);
 taper(c,k*.75,-1.8,-k*.74,.4,.74,.14);
 plutovg_canvas_restore(c);
}

// A contact shadow is a short sequence of pencil strokes. Repaint those
// strokes only as the cel or width changes, keeping the actor position live.
// Use the ordinary vector paths for large props, camera tilt or close-ups.
static void shadowPrint(Surface*a,float x,float y,float k,int cel,int moving){
 plutovg_canvas_t*c=a->c;
 plutovg_matrix_t m;
 plutovg_canvas_get_matrix(c,&m);
 if(a->clipped||m.b||m.c||m.a<.975f||m.a>.977f||m.d<.975f||m.d>.977f||
    k<=0||k>34||plutovg_canvas_get_operator(c)!=PLUTOVG_OPERATOR_SRC_OVER){
  footShadow(c,x,y,k,cel,moving);
  return;
 }
 enum {CW=96,CH=30};
 typedef struct{int cel,moving;float width;unsigned use;U px[CH][CW];} Shadow;
 static Shadow marks[48];
 static unsigned tick;
 static plutovg_canvas_t*pen;
 if(!pen){
  plutovg_surface_t*s=plutovg_surface_create(CW,CH);
  if(s){pen=plutovg_canvas_create(s);plutovg_surface_destroy(s);}
  if(!pen){footShadow(c,x,y,k,cel,moving);return;}
  plutovg_canvas_scale(pen,m.a,m.d);
 }
 int ox=roundf(x*m.a+m.e)-40,oy=roundf(y*m.d+m.f)-14;
 if(ox+CW<=0||oy+CH<=0||ox>=a->w||oy>=a->h)return;
 Shadow *pick=marks;
 for(Shadow*q=marks;q<marks+48;q++){
  if(q->use&&q->moving==moving&&q->cel==cel&&fabsf(q->width-k)<.12f){pick=q;break;}
  if(q->use<pick->use)pick=q;
 }
 if(!pick->use||pick->moving!=moving||pick->cel!=cel||fabsf(pick->width-k)>=.12f){
  void*data=plutovg_surface_get_data(plutovg_canvas_get_surface(pen));
  memset(data,0,sizeof pick->px);
  footShadow(pen,40/m.a,14/m.d,k,cel,moving);
  memcpy(pick->px,data,sizeof pick->px);
  pick->width=k;pick->cel=cel;pick->moving=moving;
 }
 pick->use=++tick;
 int x0=limit(-ox,0,CW),x1=limit(a->w-ox,0,CW);
 int alpha=limit(plutovg_canvas_get_opacity(c)*256+.5f,0,256);
 for(int j=limit(-oy,0,CH);j<CH&&j+oy<a->h;j++){
  U*dst=a->pixels+(oy+j)*a->w;
  const U*row=pick->px[j];
  for(int i=x0;i<x1;i++)if(row[i])dst[i+ox]=overPixel(dst[i+ox],row[i],alpha);
 }
}
