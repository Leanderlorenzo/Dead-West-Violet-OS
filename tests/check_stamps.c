// Test bilinear support at different phases, rotations and zoom levels.
#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include "../src/stamp-gap.h"

enum { W=203, H=130 };
static uint32_t ink[W*H],seed=3211;
static unsigned next(void){
 seed=seed*1664525u+1013904223u;
 return seed>>8;
}
int main(void){
 for(int i=0;i<W*H;i++)if(next()%139==0)ink[i]=1;
 uint8_t *gaps=stampGaps(ink,W,H);
 assert(gaps);
 unsigned skipped=0;
 for(int j=0;j<200000;j++){
  int u=next()%((W-1)*4096),v=next()%((H-1)*4096);
  int du=(int)(next()%16385)-8192,dv=(int)(next()%16385)-8192;
  int step=abs(du)>abs(dv)?abs(du):abs(dv);
  if(!step)continue;
  int gap=gaps[(v>>12)*W+(u>>12)];
  if(gap<=1)continue;
  int n=extraClearPixels(gap,(4096u<<8)/step);
  for(int k=0;k<=n;k++,u+=du,v+=dv){
   assert((unsigned)u<(W-1)*4096u&&(unsigned)v<(H-1)*4096u);
   int i=(v>>12)*W+(u>>12);
   assert(!(ink[i]|ink[i+1]|ink[i+W]|ink[i+W+1]));
   skipped++;
  }
 }
 assert(skipped>200000);
 printf("All %u skipped samples are transparent.\n",skipped);
 free(gaps);
}
