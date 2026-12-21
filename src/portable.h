// Translate the ink directly into physical game samples. The fall, body,
// joints, animation and fractional position are all from the original game.
// Under load, refresh enemy ink on alternating frames. Always
// move it to the actual simulated position. Never hold a pose for more
// than one frame or share it between rides, hits, or changes of state.
static unsigned paintFrame;
static int busyFrames;
// Begin the expensive creature illustration before laying out the field.
// Two projections match the original full-size sheet when the rider must
// cut through the silhouette, and the direct screen projection otherwise.
static struct {
 unsigned frame;int standard;
 float age,x,y,scale;
 const U*ink;
} request;
static void sketchBeast(void*unused,int a,int b){
 request.ink=study_paint(request.age,request.x,request.y,request.scale,request.standard);
}
// The worker owns a dedicated brush surface. Decide whether it can
// stay intact before scheduling work that would overwrite it.
static const U *poseInk;
static int poseSerial;
static unsigned lastPose;
static float poseHp,poseLastAge,poseOldX,poseOldY,poseOldZoom;
static uint64_t posePainted;
static int reusePose(float age,float x,float y,float zoom,float life,int rideID,int special){
 return busyFrames && !(paintFrame&1) && lastPose+1==paintFrame && poseInk
      && !special && now-posePainted<=48 && life==poseHp && rideID==poseSerial && fabsf(zoom-poseOldZoom)<.003f
      && ((age==0 && poseLastAge==0)||(age>.36f && poseLastAge>.33f && age>=poseLastAge))
      && fabsf(x-poseOldX)+fabsf(y-poseOldY)<26;
}
static void earlyPose(Surface*a,float age,float x,float y,int behind,float life,int rideID,int special){
 if(!beast.available)return;
 collect(&beast);
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 float X=x*m.a+m.e,Y=y*m.d+m.f;
 request.standard=behind||m.b||m.c||m.a>2.156f||m.a<1.86f||a->clipped||
                  m.d>2.156f||fabsf(m.d-m.a)>.001f;
 if(!request.standard&&reusePose(age,X,Y,m.a,life,rideID,special))return;
 if(!study_hunter())return;
 // If clipping skips the eventual draw, never reuse this slot as an old pose.
 if(!request.standard)poseInk=NULL;
 request.x=X-(floorf(X)-368);request.y=Y-(floorf(Y)-728);
 request.scale=m.a*.5f;request.age=age;request.frame=paintFrame;
 submit(&beast,sketchBeast,NULL);
}
static const U*actorSheet(int id,float age){
 if(id==-2&&beast.pending&&request.standard&&request.frame==paintFrame&&request.age==age){
  collect(&beast);
  return request.ink;
 }
 return frame(id,age);
}
static int drawHunter(Surface*a,float age,float x,float y,float zoom,float life,int rideID,int special){
 int l=floorf(x)-368,t=floorf(y)-728;
 if(l>=a->w||t>=a->h||l+736<=0||t+1024<=0)return 1;
 int hold=reusePose(age,x,y,zoom,life,rideID,special);
 int prepaint=beast.pending&&!request.standard&&request.frame==paintFrame&&request.age==age;
 if(prepaint||!hold){
  if(prepaint){
   MEASURE(17,collect(&beast));poseInk=request.ink;
  }else MEASURE(17,poseInk=hunter_pose(age,x-l,y-t,zoom*.5f));
  lastPose=paintFrame;posePainted=now;poseSerial=rideID;poseHp=life;poseLastAge=age;
  poseOldX=x;poseOldY=y;poseOldZoom=zoom;
  if(special)lastPose=paintFrame-1;
 }else{
  l=(int)floorf(poseOldX)-368+(int)roundf(x-poseOldX);
  t=(int)floorf(poseOldY)-728+(int)roundf(y-poseOldY);
 }
 const U*ink=poseInk;
 int x0=limit(-l,0,736),x1=limit(a->w-l,0,736);
 unsigned k=limit(256*plutovg_canvas_get_opacity(a->c)+.5f,0,256);
 for(int j=limit(-t,0,1024);j<1024&&j+t<a->h;j++){
  const U *p=ink+j*736;
  U*d=a->pixels+(j+t)*a->w;
  int i=x0;
  // Skip empty bands beside the hunter in wide blocks. Keep the
  // original coverage for every pixel of a partly occupied block.
  while(i+16<=x1){
   uint32x4_t l=vorrq_u32(vld1q_u32(p+i),vld1q_u32(p+i+4));
   uint32x4_t r=vorrq_u32(vld1q_u32(p+i+8),vld1q_u32(p+i+12));
   if(vmaxvq_u32(vorrq_u32(l,r)))break;
   i+=16;
  }
  for(;i+4<=x1;i+=4){
   uint32x4_t c=vld1q_u32(p+i);
   if(!vmaxvq_u32(c))continue;
   uint32x4_t rr=vandq_u32(vshrq_n_u32(c,16),vdupq_n_u32(255));
   uint32x4_t gg=vandq_u32(vshrq_n_u32(c,8),vdupq_n_u32(255)),bb=vandq_u32(c,vdupq_n_u32(255));
   uint32x4_t alpha=vshrq_n_u32(c,24);
   uint32x4_t red=vcgtq_u32(rr*255u,gg*255u+alpha*38u);
   uint32x4_t grey=vshrq_n_u32(rr+gg+gg+bb,2);
   uint8x16_t px=vreinterpretq_u8_u32(vbslq_u32(red,c,vshlq_n_u32(alpha,24)+grey*0x10101u));
   if(k<256){
    uint8x8_t gain=vdup_n_u8(k);
    px=vcombine_u8(vrshrn_n_u16(vmull_u8(vget_low_u8(px),gain),8),vrshrn_n_u16(vmull_u8(vget_high_u8(px),gain),8));
   }
   uint8_t*dst=(uint8_t*)(d+l+i);
   vst1q_u8(dst,composite4(vld1q_u8(dst),px));
  }
  for(;i<x1;i++)if(p[i])d[l+i]=overPixel(d[l+i],inkPixel(p[i]),k);
 }
 return 1;
}
// A sheet is sized for the greatest rider scale including the hit pose.
static void placeFigure(Surface*a,const U*src,int l,int t,int w,int h){
 unsigned k=limit(256*plutovg_canvas_get_opacity(a->c)+.5f,0,256);
 int x0=limit(-l,0,w),x1=limit(a->w-l,0,w);
 for(int j=limit(-t,0,h);j<h&&j+t<a->h;j++){
  const U *p=src+j*w;
  U*d=a->pixels+(j+t)*a->w;
  int i=x0;
  for(;i+8<=x1;i+=8){
   if(!vmaxvq_u32(vorrq_u32(vld1q_u32(p+i),vld1q_u32(p+i+4))))continue;
   for(int u=i;u<i+8;u++)if(p[u])d[l+u]=overPixel(d[l+u],inkPixel(p[u]),k);
  }
  for(;i<x1;i++)if(p[i])d[l+i]=overPixel(d[l+i],inkPixel(p[i]),k);
 }
}
static int drawSmall(Surface*a,int id,float age,float x,float y,int settled,float state,int rideID,int special){
 plutovg_matrix_t m;
 plutovg_canvas_get_matrix(a->c,&m);
 if(m.b||m.c||m.a>2.156f||m.a<1.86f||a->clipped)return 0;
 if(id==-2){
  if(m.d>2.156f||fabsf(m.d-m.a)>.001f)return 0;
  return drawHunter(a,age,x*m.a+m.e,y*m.d+m.f,m.a,state,rideID,special);
 }
 float X=x*m.a+m.e,Y=y*m.d+m.f;
 if(id==-1){
  if(!normalCamera(m)||state>1.2f)return 0;
  int l=floorf(X)-268,t=floorf(Y)-324;
  const U*pen;
  MEASURE(17,pen=rider_pose(age,X-l,Y-t,m.a*.5f*state));
  placeFigure(a,pen,l,t,536,504);
  return 1;
 }
 if(id<0)return 0;
 int l=floorf(X)-148,t=floorf(Y)-184;
 if(l>=a->w||t>=a->h||l+296<=0||t+312<=0)return 1;
 const U*src;
 // Once the original fall, hat bounce and recoil have settled, keep
 // the pen drawing while compositing its live opacity and translation.
 // Burn effects, a changed projection and reused spawn slots stay live.
 typedef struct {int id,valid,serial;unsigned pose;uint64_t painted;float x,y,zoom,age,state;U px[296*312];} Rest;
 static Rest prints[16];
 Rest*r=&prints[id%16];
 int same=r->valid&&r->id==id&&r->serial==rideID&&r->state==state&&fabsf(r->zoom-m.a)<.003f;
 int alternate=busyFrames&&((paintFrame+id)&1)&&same&&r->valid==2&&
      r->pose+1==paintFrame&&now-r->painted<=48&&
      ((age==0&&r->age==0)||(age>.38f&&r->age>.35f&&age>=r->age))&&
      fabsf(x-r->x)+fabsf(y-r->y)<12;
 if(alternate){src=r->px;}
 else if(settled&&same&&r->valid==1&&r->x==x&&r->y==y&&age>=r->age&&age-r->age<.15f){
  src=r->px;r->age=age;
 }else{
  MEASURE(17,src=small_pose(id,age,X-l,Y-t,m.a*.5f));
  if(settled||(busyFrames&&!((paintFrame+id)&1))){
   r->pose=paintFrame;r->painted=now;r->serial=rideID;r->state=state;
   r->valid=settled?1:2;r->id=id;r->x=x;r->y=y;r->zoom=m.a;r->age=age;
   memcpy(r->px,src,sizeof r->px);
  }else if(r->id==id)r->valid=0;
 }
 placeFigure(a,src,l,t,296,312);
 return 1;
}
// The same casing strokes as brass.js. All shadows, bounces and sounds
// still use the original timeline and depth ordering.
static void spentBrass(plutovg_canvas_t*c,float x,float y,float z,float ang,float alpha,float width,float shine,int airborne){
 plutovg_canvas_save(c);
 plutovg_canvas_new_path(c);
 plutovg_canvas_set_opacity(c,alpha);
 plutovg_canvas_translate(c,x,y-z);plutovg_canvas_rotate(c,ang);plutovg_canvas_scale(c,width,1);
 if(airborne){
  plutovg_canvas_set_rgba(c,244/255.f,240/255.f,223/255.f,145/255.f);
  taper(c,2,0,5.5f,-3,.63f,.03f);
 }
 plutovg_canvas_set_rgb(c,25/255.f,24/255.f,30/255.f);
 plutovg_canvas_set_line_width(c,3.24f);plutovg_canvas_move_to(c,-2.38f,0);
 plutovg_canvas_line_to(c,2.35f,0);plutovg_canvas_stroke(c);
 plutovg_canvas_set_line_width(c,1.28f);plutovg_canvas_move_to(c,-2.98f,-1.68f);
 plutovg_canvas_line_to(c,-2.98f,1.7f);plutovg_canvas_stroke(c);
 if(shine>-.44f)plutovg_canvas_set_rgb(c,1,252/255.f,238/255.f);
 else plutovg_canvas_set_rgb(c,171/255.f,169/255.f,158/255.f);
 plutovg_canvas_set_line_width(c,1.36f);plutovg_canvas_move_to(c,-2,-.24f);
 plutovg_canvas_line_to(c,2.17f,-.24f);plutovg_canvas_stroke(c);
 plutovg_canvas_set_rgb(c,247/255.f,242/255.f,223/255.f);
 taper(c,-3.1f,-1,-3,1,.44f,.24f);
 if(shine>.72f&&z>3){
  plutovg_canvas_set_rgb(c,1,1,1);
  plutovg_canvas_ellipse(c,1,-.64f,1.07f,.8f);plutovg_canvas_fill(c);
 }
 plutovg_canvas_restore(c);
}

// Reuse the web casing strokes and contact shadow once the bounce ends.
// The short final fade, live camera kick and slow motion use the live pen.
static int restingBrass(Surface*a,float x,float y,float ang,float alpha,float width,float shine){
 if(fabsf(alpha-.69f)>.0001f||a->clipped)return 0;
 plutovg_matrix_t m;
 plutovg_canvas_get_matrix(a->c,&m);
 if(m.b||m.c||!normalCamera(m))return 0;
 typedef struct{float angle,width;U pixels[32*32];} Shell;
 static Shell bank[64];
 static unsigned used;
 static plutovg_surface_t*paper;
 static plutovg_canvas_t*pen;
 if(!paper){
  paper=plutovg_surface_create(32,32);
  if(!paper)return 0;
  pen=plutovg_canvas_create(paper);
  if(!pen)return 0;
 }
 if(!pen)return 0;
 Shell *shell=NULL;
 for(int i=0;i<64;i++)
  if(ang==bank[i].angle&&width==bank[i].width){shell=bank+i;break;}
 if(!shell){
  shell=bank+(used++%64);
  shell->angle=ang;shell->width=width;
  void*data=plutovg_surface_get_data(paper);
  memset(data,0,sizeof(shell->pixels));
  plutovg_canvas_save(pen);
  plutovg_canvas_translate(pen,16,16);plutovg_canvas_scale(pen,m.a,m.d);
  plutovg_canvas_set_line_cap(pen,PLUTOVG_LINE_CAP_ROUND);
  plutovg_canvas_set_opacity(pen,alpha*.68f);
  plutovg_canvas_set_rgba(pen,20/255.f,15/255.f,22/255.f,296/255.f);
  taper(pen,-3,1,4.8f,0,.82f,.14f);
  spentBrass(pen,0,0,0,ang,alpha,width,shine,0);
  plutovg_canvas_restore(pen);
  memcpy(shell->pixels,data,sizeof(shell->pixels));
 }
 int l=roundf(m.a*x+m.e)-16,t=roundf(m.d*y+m.f)-16;
 for(int j=limit(-t,0,32);j<32&&j+t<a->h;j++){
  U*row=a->pixels+(j+t)*a->w;
  for(int i=limit(-l,0,32);i<32&&i+l<a->w;i++){
   U pixel=shell->pixels[j*32+i];
   if(pixel)row[l+i]=overPixel(row[l+i],pixel,256);
  }
 }
 return 1;
}
