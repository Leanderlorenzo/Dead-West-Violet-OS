// Distance in source texels, measured along the larger axis, to the
// nearest 2x2 sample containing ink. Zero means we must sample as usual.
// The one-texel border keeps both sweeps branchless and conservative.
static uint8_t*stampGaps(const uint32_t*p,int w,int h){
 uint8_t*d=calloc((size_t)w*h,1);
 if(!d)return NULL;
 for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){
  int i=y*w+x;
  if(p[i]|p[i+1]|p[i+w]|p[i+w+1])continue;
  int n=d[i-1];
  for(int j=-1;j<=1;j++)if(d[i-w+j]<n)n=d[i-w+j];
  d[i]=n<254?n+1:255;
 }
 for(int y=h-2;y>0;y--)for(int x=w-2;x>0;x--){
  int i=y*w+x,n=d[i+1];
  for(int j=-1;j<=1;j++)if(d[i+w+j]<n)n=d[i+w+j];
  if(n+1<d[i])d[i]=n+1;
 }
 return d;
}

// Coordinates advance in 12-bit fixed point. Round down and reserve
// one texel for the fractional phase, including when moving backwards.
static inline int extraClearPixels(unsigned distance,unsigned inverseStep){
 return ((distance-1)*inverseStep)>>8;
}
