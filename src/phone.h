// AArch64 Violet user-space framebuffer and event loop. 720 x 1600, controls below the 72 px status inset.
#pragma once
#include <stdio.h>
#include <errno.h>
#include <math.h>
#include <poll.h>
#include <fcntl.h>
#include <stdlib.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <unistd.h>
#include <time.h>
#include <stdint.h>
#include <string.h>
#include <zlib.h>
typedef uint32_t U;
typedef struct {uint64_t when;uint16_t type,code;int x,y,value;} Event;
enum {W=720,H=1600,TOP=72};
static U *fb;
static int stride;
#include "profile.h"
static int dirty=1,running=1,focus=1;
static uint64_t now;
static uint64_t ms(void){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1000ull+t.tv_nsec/1000000;}
static inline int limit(int v,int lo,int hi){return v<lo?lo:v>hi?hi:v;}
static inline U mix(U a,U b,int k){
 int r=((a>>16&255)*(256-k)+(b>>16&255)*k)>>8;
 int g=((a>>8&255)*(256-k)+(b>>8&255)*k)>>8;
 int bl=((a&255)*(256-k)+(b&255)*k)>>8;
 return 0xff000000|(r<<16)|(g<<8)|bl;
}
static void rect(int l,int t,int w,int h,U c){
 int ex=limit(l+w,0,W),ey=limit(t+h,0,H);
 for(int j=limit(t,0,H);j<ey;j++)for(int i=limit(l,0,W);i<ex;i++)fb[stride*j+i]=0xff000000|c;
}
static void disc(float x,float y,float r,U col){
 int left=limit(x-r-1,0,W),end=limit(x+r+2,0,W),bottom=limit(y+r+2,0,H);
 for(int j=limit(y-r-1,0,H);j<bottom;j++)for(int i=left;i<end;i++){
  float dx=i+.5f-x,dy=j+.5f-y,d=r+.5f-sqrtf(dx*dx+dy*dy);
  U *a=fb+j*stride+i;
  if(d>=1)*a=0xff000000|col;
  else if(d>0)*a=mix(*a,col,256*d);
 }
}
typedef struct{int x,y,w,h,n;const unsigned char*data;U*mem;}Art;
static U *decode(Art*a){
 if(!a->mem){
  uLongf size=a->w*a->h*4;
  a->mem=malloc(size);
  if(!a->mem||uncompress((void*)a->mem,&size,a->data,a->n)!=Z_OK)abort();
 }
 return a->mem;
}
static void sub(Art*a,int x,int y,int sx,int sy,int w,int h){
 U *src=decode(a);
 int end=limit(w,0,W-x),bottom=limit(h,0,H-y);
 if(end>a->w-sx)end=a->w-sx;
 if(bottom>a->h-sy)bottom=a->h-sy;
 for(int j=limit(-y,0,h);j<bottom;j++){
  for(int i=limit(-x,0,w);i<end;i++){
   U c=src[(j+sy)*a->w+i+sx],*p=fb+(j+y)*stride+i+x;
   if(c>>24==255)*p=c;
   else if(c>>24)*p=mix(*p,c,c>>24);
  }
 }
}
static void blit(Art*a){sub(a,a->x,a->y,0,0,a->w,a->h);}
static void start(void);
static void stopBands(void);
static void touch(int e,int x,int y);
static void draw(void);
static void tick(void);
static void suspend(void);
static int waitms=100,screen_audio=-1;
int main(void){
 // Allow a short handoff while the launcher releases its screen.
 int fd=-1,input=-1;
 U info[6]={0};
 for(int n=0;n<6;n++){
  fd=open("/dev/violet/screen",O_RDWR);
  if(fd>=0&&ioctl(fd,0x5601,info)==0)break;
  int error=errno;
  if(fd>=0)close(fd);
  if(n==5){fprintf(stderr,"WEST: screen open failed errno %d fd %d\n",error,fd);return 2;}
  usleep(60000);
 }
 if(info[0]!=W||info[1]!=H||info[2]<W*4||info[3]!=1||info[5]<info[2]*H){
  fprintf(stderr,"WEST: display %u x %u stride %u format %u bytes %u\n",info[0],info[1],info[2],info[3],info[5]);
  return 2;
 }
 input=open("/dev/violet/events",O_RDONLY);
 if(input<0){fprintf(stderr,"WEST: events open failed errno %d\n",errno);return 2;}
 U *dst=mmap(NULL,info[5],PROT_READ|PROT_WRITE,MAP_SHARED,fd,0);
 if(dst==MAP_FAILED || info[2]%4)return 3;
 fb=dst;stride=info[2]/4;
 now=ms();start();
 while(running){
  for(int i=0;i<64;i++){
   struct pollfd f={input,POLLIN,0};
   if(poll(&f,1,(i||dirty)?0:(focus?waitms:-1))<=0)break;
   Event e;
   if(!(f.revents&POLLIN)||read(input,&e,sizeof e)!=sizeof e)return 4;
   now=ms();
   if(e.type==7){
    if(e.value==1){focus=1;dirty=1;}
    if(e.value==2){suspend();focus=0;dirty=0;}
    if(e.value==3)running=0;
   }else if(focus&&e.type>=1&&e.type<=3&&(e.type!=1||e.y>=TOP)) touch(e.type,limit(e.x,0,W-1),limit(e.y,0,H-1));
  }
  if(!focus||!running)continue;
  now=ms();tick();
  if(!dirty)continue;
  dirty=0;MEASURE(102,draw());
  U region[6]={0,0,W,H,0,0};
  MEASURE(104,if(write(fd,region,sizeof region)!=sizeof region)return 5);
#ifdef WEST_METER
  paceSample();
#endif
 }
 suspend();stopBands();
 return 0;
}
