// Split large pixel passes into independent strips. Workers never access
// the game engine, JS, or drawing contexts. Only the caller presents.
#include <pthread.h>
#include <semaphore.h>
typedef void (*BandFn)(void*,int,int);
typedef struct{
 sem_t start,finished;
 pthread_t thread;
 BandFn render;
 void*job;
 int lo,hi;
} Band;
static Band helpers[3];
static int workers;
static void waitFor(sem_t*gate){
 while(sem_wait(gate)!=0)if(errno!=EINTR)abort();
}
static void *paintStrip(void*arg){
 Band*b=arg;
 for(;;){
  waitFor(&b->start);
  if(!b->render)return NULL;
  b->render(b->job,b->lo,b->hi);
  sem_post(&b->finished);
 }
}
// Independent one-shot jobs use the same semaphore protocol as strips.
// A submitted buffer is never reused until its completion is observed.
typedef struct {Band task;int available,pending;} Painter;
static Painter beast;
static void createPainter(Painter*p){
 Band*b=&p->task;
 if(sem_init(&b->start,0,0))return;
 if(sem_init(&b->finished,0,0)){sem_destroy(&b->start);return;}
 if(pthread_create(&b->thread,NULL,paintStrip,b)){
  sem_destroy(&b->start);sem_destroy(&b->finished);return;
 }
 p->available=1;
}
static void collect(Painter*p){
 if(p->pending){waitFor(&p->task.finished);p->pending=0;}
}
static void submit(Painter*p,BandFn fn,void*arg){
 if(!p->available){fn(arg,0,0);return;}
 p->task.render=fn;p->task.job=arg;p->pending=1;
 sem_post(&p->task.start);
}
static void closePainter(Painter*p){
 if(!p->available)return;
 collect(p);
 Band*b=&p->task;
 b->render=NULL;sem_post(&b->start);pthread_join(b->thread,NULL);
 sem_destroy(&b->start);sem_destroy(&b->finished);
}
static void startBands(void){
 createPainter(&beast);
 for(;workers<3;workers++){
  Band*b=helpers+workers;
  if(sem_init(&b->start,0,0))break;
  if(sem_init(&b->finished,0,0)){sem_destroy(&b->start);break;}
  if(pthread_create(&b->thread,NULL,paintStrip,b)){
   sem_destroy(&b->start);sem_destroy(&b->finished);break;
  }
 }
#if defined(WEST_PROFILE) || defined(WEST_METER)
 fprintf(stderr,"WEST: %d pixel helpers\n",workers);
#endif
}
static void stopBands(void){
 closePainter(&beast);
 while(workers){
  Band*b=helpers+--workers;
  b->render=NULL;sem_post(&b->start);pthread_join(b->thread,NULL);
  sem_destroy(&b->start);sem_destroy(&b->finished);
 }
}
static void bands(BandFn fn,void*job,int lo,int hi){
 if(hi-lo<300||!workers){fn(job,lo,hi);return;}
 int cursor=lo,step=(hi-lo)/(workers+1);
 for(int n=0;n<workers;n++){
  Band*b=helpers+n;
  b->render=fn;b->job=job;b->lo=cursor;
  cursor+=step;b->hi=cursor;
  sem_post(&b->start);
 }
 fn(job,cursor,hi);
 for(int n=0;n<workers;n++)waitFor(&helpers[n].finished);
}
