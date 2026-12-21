// Run only in test builds, using the actual native game exports.
// Sample every simulation tick for three full old blackout cycles.
static void checkLights(void){
 for(int tick=0;tick<=96*120;tick++){
  float t=tick/120.f;
  if(outage(t)!=0.f){
   fprintf(stderr,"WEST: unexpected blackout %.3f\n",t);
   abort();
  }
  if(tick%30==0){
   int lit=0;
   for(int i=-2;i<=2;i++)
    for(int j=-3;j<=3;j++)lit+=lamp_power(i,j,t)>.5f;
   if(!lit){
    fprintf(stderr,"WEST: lamp line dark %.3f\n",t);
    abort();
   }
  }
 }
 // A single pole must still flicker without taking its neighbors down.
 if(lamp_power(0,0,5.7f)!=0.f||lamp_power(0,1,5.7f)<.6f)abort();
 fprintf(stderr,"WEST: steady light test passed, 11521 ticks\n");
}
