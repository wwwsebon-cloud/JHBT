#define KS .82
#define CLMP 12.
const float SEC=6.2831853/16., HW=2.387; const vec3 C1=vec3(0,8.7,1.), C2=vec3(0,7.5,9.6);
float chan(vec3 p,float s){ p/=s; float r=length(p.xz),d=1e3; for(int i=0;i<6;i++){ float f=float(i),q=2.5-.42*f; d=min(d,box2(vec2(r,p.y+f*.5),vec2(q-.12,.10))-.12); } d=min(d,length(p+vec3(0,3.05,0))-.22); return d*s; }
float stairs(vec3 p){ float ru=.339,ri=.289,z=p.z-4.4,d=1e3; float i=floor(z/ru); for(int k=-1;k<3;k++){ float j=clamp(i+float(k),0.,17.); vec2 v=vec2(j*ru-z,p.y-(j+1.)*ri); d=min(d,length(max(v,0.))+min(max(v.x,v.y),0.)); } return d; }
vec2 map(vec3 p){
  float r=length(p.xz),an=atan(p.x,p.z),ai=floor(an/SEC+.5),a=an-ai*SEC; vec2 q=vec2(sin(a),cos(a))*r; bool ct=abs(ai)<.5; float ax=abs(q.x);
  float a1=arch(vec2(q.x,p.y),1.42,-1.,2.75),a2=arch(vec2(q.x,p.y),ct?1.75:1.28,5.24,ct?8.1:8.0),am=min(a1,a2);
  vec2 d=vec2(max(12.-q.y,-max(am,q.y-14.4)),1.);
  d=U(d,vec2(max(abs(am-.17)-.09,abs(q.y-11.95)-.14),2.)); d=U(d,vec2(max(abs(am-.36)-.03,abs(q.y-11.97)-.09),1.));
  float cx=length(vec2(ax-HW,q.y-11.72)); float yl=p.y;
  d=U(d,vec2(max(cx-.31+.02*yl*.3,yl-4.5),1.)); d=U(d,vec2(box2(vec2(cx,yl-.25),vec2(.42,.25))-.03,1.)); d=U(d,vec2(box2(vec2(cx,yl-4.35),vec2(.44,.13))-.04,2.)); d=U(d,vec2(box2(vec2(cx,yl-4.05),vec2(.34,.03))-.03,2.));
  d=U(d,vec2(max(cx-.23,abs(yl-7.3)-2.2),1.)); d=U(d,vec2(box2(vec2(cx,yl-9.35),vec2(.34,.12))-.04,2.)); d=U(d,vec2(box2(vec2(cx,yl-5.5),vec2(.31,.2))-.02,1.));
  d=U(d,vec2(box2(vec2(q.y-11.5,yl-5.02),vec2(1.0,.17))-.03,1.)); d=U(d,vec2(box2(vec2(q.y-11.62,yl-4.72),vec2(.72,.08))-.03,2.)); d=U(d,vec2(box2(vec2(q.y-10.46,yl-4.98),vec2(.02,.06)),101.));
  d=U(d,vec2(box2(vec2(q.y-11.75,yl-10.0),vec2(.7,.22))-.04,1.)); d=U(d,vec2(box2(vec2(q.y-11.85,yl-9.66),vec2(.4,.07))-.03,2.)); d=U(d,vec2(box2(vec2(q.y-11.0,yl-10.28),vec2(.05,.03)),101.));
  if(!ct){ d=U(d,vec2(box2(vec2(q.y-10.75,yl-6.2),vec2(.13,.06))-.02,2.)); d=U(d,vec2(box2(vec2(q.y-10.75,yl-5.27),vec2(.13,.05)),1.)); float xr=mod(q.x,.4)-.2; d=U(d,vec2(max(length(vec2(xr,q.y-10.75))-.075-.04*sin((yl-5.3)*7.),abs(yl-5.72)-.45)*.8,1.)); }
  d=U(d,vec2(yl,3.)); d=U(d,vec2(21.8-length(p-vec3(0,-7.8,0)),9.)); d=U(d,vec2(length(vec2(r-4.2,yl-13.15))-.16,2.)); d=U(d,vec2(length(vec2(r-7.6,yl-12.3))-.2,2.));
  float sx=abs(p.x),hw=2.15+1.0*smoothstep(7.5,4.2,p.z),ln=(p.z-4.4)*.853;
  float st=max(max(stairs(p),sx-hw),p.z-12.); d=U(d,vec2(st*.9,4.));
  if(p.z>3.6&&p.z<11.2){ float px=sx-hw-.2; d=U(d,vec2(max(box2(vec2(px,0),vec2(.2,1.)),max((yl-ln-.55)*.76,max(4.4-p.z,p.z-10.6)))*.9,1.)); d=U(d,vec2(max(box2(vec2(px,(yl-ln-1.3)*.76),vec2(.15,.06))-.03,max(4.4-p.z,p.z-10.6))*.9,2.)); float zr=mod(p.z,.36)-.18; d=U(d,vec2(max(length(vec2(px,zr))-.07-.03*sin((yl-ln)*8.),max(abs(yl-ln-.9)-.4,max(4.5-p.z,p.z-10.5)))*.75,1.)); }
  vec3 nw=vec3(sx-3.36,yl,p.z-4.3); d=U(d,vec2(box3(nw-vec3(0,.85,0),vec3(.27,.85,.27))-.02,1.)); d=U(d,vec2(box3(nw-vec3(0,1.72,0),vec3(.34,.05,.34))-.02,2.)); d=U(d,vec2(length(nw-vec3(0,2.1,0))-.27,102.));
  d=U(d,vec2(length(vec3(q.x,yl-3.0,q.y-13.7))-.2,102.)); d=U(d,vec2(length(vec3(q.x,yl-7.7,q.y-13.7))-.18,102.));
  d=U(d,vec2(chan(p-C1,1.),100.)); d=U(d,vec2(chan(p-C2,.42),100.)); d=U(d,vec2(max(length(p.xz-C1.xz)-.05,8.9-yl),2.));
  return d; }
Mat mat(float id,vec3 p,vec3 n){ Mat m; m.e=vec3(0); m.m=0.; m.r=.6; m.coat=0.; m.c=vec3(.60,.36,.20)*(.85+.3*fbm(p.xy*3.+p.z*2.));
  if(id==2.){ m.c=vec3(.95,.62,.27); m.m=.75; m.r=.45; }
  if(id==3.){ float r=length(p.xz); vec2 g=floor(p.xz/1.1); float k=mod(g.x+g.y,2.); m.c=mix(vec3(.10,.05,.035),vec3(.30,.18,.11),k); if(abs(r-6.)<.12||abs(r-6.5)<.05) m.c=vec3(.6,.38,.15); if(abs(p.x)<1.4) m.c=vec3(.17,.006,.012); else m.coat=.9; m.r=.22; }
  if(id==4.){ m.c=vec3(.5,.31,.18); if(abs(p.x)<1.4) m.c=vec3(.19,.006,.013); }
  if(id==9.){ float a=atan(p.x,p.z); m.c=vec3(.20,.10,.055)*(.7+.5*smoothstep(.1,.2,abs(fract(a*16./6.2831853)-.5))); }
  if(id==100.){ bool sm=p.z>7.; vec3 c=sm?C2:C1; float s=sm?.42:1.; float a=atan(p.x-c.x,p.z-c.z); float y=(p.y-c.y)/s; float band=.55+.45*cos(y*12.566+.2); m.e=vec3(1.,.70,.33)*(sm?7.:6.5)*(.55+.6*pow(abs(sin(a*(sm?18.:34.))),1.5))*mix(.45,1.15,band); }
  if(id==101.) m.e=vec3(1.,.50,.17)*9.; if(id==102.) m.e=vec3(1.,.60,.26)*16.; return m; }
vec3 env(vec3 d){ return vec3(0); } vec3 bgc(vec3 d){ return vec3(0); }
bool march(vec3 ro,vec3 rd,float tm,out float t,out float id);
vec3 nee(vec3 p,vec3 n){ float u=rnd(); vec3 c,pw; float r=.2,pdf; if(u<.42){ float y=rnd(); c=C1-vec3(0,y*2.6,0); r=2.5*(1.-y*.8); pw=vec3(1.,.66,.34)*105.; pdf=.42; } else if(u<.52){ c=C2-vec3(0,.6,0); r=.8; pw=vec3(1.,.62,.3)*26.; pdf=.10; } else if(u<.62){ c=vec3(rnd()<.5?-3.36:3.36,2.1,4.3); r=.27; pw=vec3(1.,.58,.26)*8.; pdf=.05; }
  else { float an=atan(p.x,p.z),ai=floor(an/SEC+.5)+floor(rnd()*3.)-1.; bool up=rnd()<.5; float a=ai*SEC; c=vec3(sin(a)*13.7,up?7.7:3.0,cos(a)*13.7); r=.2; pw=vec3(1.,.55,.22)*(up?9.:11.); pdf=.38/6.; }
  float z=2.*rnd()-1.,b=6.2831853*rnd(); vec3 l=c+r*vec3(sqrt(1.-z*z)*vec2(cos(b),sin(b)),z).xzy-p; float d2=dot(l,l),d=sqrt(d2); l/=d; float k=dot(n,l); if(k<=0.) return vec3(0); float t,id; if(march(p,l,d-.05,t,id)&&id<100.) return vec3(0); return pw*k/(3.14159*(d2+.3))/pdf; }
