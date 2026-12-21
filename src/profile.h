// Time only successful, distinct gameplay presents. Keep this out of release binaries.
#ifdef WEST_METER
static int playScene;
static unsigned sequence;
static void paceSample(void){
 static uint64_t t0,last;
 static unsigned count,maxGap,over;
 if(!playScene){last=0;return;}
 struct timespec now;
 clock_gettime(CLOCK_MONOTONIC,&now);
 uint64_t t=(uint64_t)now.tv_sec*1000000+now.tv_nsec/1000;
 if(!last){last=t;t0=t;count=maxGap=over=0;return;}
 unsigned dt=t-last;last=t;
 if(dt>maxGap)maxGap=dt;
 if(dt>20000)over++;
 if(++count==12){
  // Pack the results so the phone's short status history can be read
  // once, after combat. The span is in us and maxGap is rounded to 10 us.
  static char line[100];static int len;
  unsigned batch=++sequence;
  len+=snprintf(line+len,sizeof(line)-len,"%06x%04x%x",(unsigned)(t-t0),(maxGap+5)/10,over);
  if(batch%6==0){fprintf(stderr,"WR%u %s\n",batch,line);len=0;}
  t0=t;count=maxGap=over=0;
 }
}
#define MEASURE(ID,BODY) do{BODY;}while(0)
#define logframe(active) (playScene=(active))
#else
// Compile only for on-device timing. Log aggregate stage costs, never player input.
#ifdef WEST_PROFILE
static uint64_t elapsed[140],prevSample;
static unsigned rendered,sequence;
static uint64_t micros(void){
 struct timespec t;
 clock_gettime(CLOCK_MONOTONIC,&t);
 return (uint64_t)t.tv_sec*1000000+t.tv_nsec/1000;
}
static uint64_t lastMark;
static inline void markpoint(int n){uint64_t t=micros();elapsed[110+n]+=t-lastMark;lastMark=t;}
static void logframe(int play){
 if(!play){prevSample=0;return;}
 uint64_t t=micros();
 if(!prevSample){prevSample=t;memset(elapsed,0,sizeof elapsed);rendered=0;return;}
 elapsed[103]+=t-prevSample;prevSample=t;
 if(++rendered==12){
  unsigned a[140]={0};
  for(int i=0;i<140;i++)a[i]=(elapsed[i]+600)/1200;
  unsigned core=0,ops=0;
  for(int i=0;i<32;i++)core+=a[i];
  for(int i=40;i<90;i++)ops+=a[i];
  fprintf(stderr,"WPRINT %u all=%u loop=%u core=%u actor=%u corn=%u lights=%u logic=%u ops=%u tex=%u put=%u path=%u mix=%u fb=%u write=%u pigment=%u grain=%u sync=%u land=%u tomb=%u particle=%u layer=%u pose=%u bats=%u wash=%u hue=%u flash=%u veil=%u hud=%u raw=%u crop=%u cords=%u grass=%u slope=%u ground=%u hiss=%u splash=%u\n",++sequence,a[103],a[100],core,a[17],a[9],a[20],a[5],ops,a[71],a[72],a[67]+a[68],a[101],a[102],a[104],a[88]+a[89],a[90],a[110],a[111],a[112],a[113],a[114],a[115],a[116],a[117],a[118],a[119],a[120],a[121],a[122],a[123],a[124],a[85],a[125],a[126],a[88],a[89]);
  memset(elapsed,0,sizeof elapsed);rendered=0;
 }
}
#define MEASURE(ID,BODY) do{uint64_t starttime=micros();BODY;elapsed[(ID)]+=micros()-starttime;}while(0)
#else
#define MEASURE(ID,BODY) do{BODY;}while(0)
#define logframe(active) ((void)0)
#endif

#endif
