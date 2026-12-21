// The telegraph curves are monotone in screen y. Evaluate in 24 sections,
// then integrate the width on each scanline. They use the same quadratic
// endpoints, control points, ink and size as the original wire paths.
static void fieldCables(Surface*a,float left,float top,float w,float h){
 fieldUntil(a,INFINITY);
 plutovg_matrix_t m;plutovg_canvas_get_matrix(a->c,&m);
 const U ink=premul(0xaf13121a);
 for(int i=0;i<prairie.posts;i++){
  Pole p=prairie.wires[i][0],q=prairie.wires[i][1];
  if(fmaxf(p.tx,q.tx)<=left-75||fminf(p.tx,q.tx)>=left+w+48||
     fmaxf(p.ty,q.ty)<=top-86||fminf(p.ty,q.ty)>=top+h+60)continue;
  float y0=(p.ty-4)*m.d+m.f,y1=(q.ty-4)*m.d+m.f;
  float bend=(31+sin(p.y*.07)*17)*2*m.d;
  for(int k=0;k<3;k++){
   float x0=(p.tx+17*k-17)*m.a+m.e,x1=(q.tx+17*k-17)*m.a+m.e;
   float rise=(32-k*5)*2*m.a;
   float sx=x0,sy=y0;
   for(int n=1;n<=24;n++){
    float u=n/24.f,v=u*(1-u),tx=x0+(x1-x0)*u+rise*v,ty=y0+(y1-y0)*u+bend*v;
    int l=limit(ceilf(sy-.5f),0,a->h),r=limit(ceilf(ty-.5f),0,a->h);
    if(r>l&&ty>sy){
     float step=(tx-sx)/(ty-sy);
     float half=(k?.3f:.5f)*m.a*sqrtf(1+step*step);
     float x=sx+step*(l+.5f-sy);
     for(int j=l;j<r;j++,x+=step){
      U*d=a->pixels+j*a->w;
      int begin=limit(x-half,0,a->w),end=limit(x+half+1,0,a->w);
      for(int col=begin;col<end;col++){
       float cov=fminf(col+1,x+half)-fmaxf(col,x-half);
       if(cov>0)d[col]=overPixel(d[col],ink,(unsigned)(cov*256+.5f));
      }
     }
    }
    sx=tx;sy=ty;
   }
  }
 }
}
