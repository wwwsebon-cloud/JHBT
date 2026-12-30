#define KS .85
#define CLMP 7.
vec2 map(vec3 p){ float y=p.y,ax=abs(p.x),x=mod(p.x+1.8,3.6)-1.8; bool ce=ax<6.3; vec2 d;
  float a1=arch(vec2(x,y),.72,1.2,3.1),a2=arch(vec2(x,y),.74,6.5,8.5),am=min(ce?1e3:a1,a2); float w=max(-p.z,y-11.2);
  d=vec2(max(w,-max(am,p.z-.5)),1.); d=U(d,vec2(max(max(abs(am-.16)-.09,abs(p.z+.05)-.12),y-11.),2.)); d=U(d,vec2(max(am+.02,abs(p.z-.46)-.02),100.));
  float px=1.8-abs(x); d=U(d,vec2(max(length(vec2(px,p.z))-.2,abs(y-7.9)-2.3),1.)); d=U(d,vec2(max(box2(vec2(px,p.z),vec2(.24,.16)),abs(y-2.6)-2.6),1.));
  d=U(d,vec2(box2(vec2(p.z,y-5.4),vec2(.5,.16))-.03,1.)); d=U(d,vec2(box2(vec2(p.z,y-10.5),vec2(.55,.2))-.03,1.)); d=U(d,vec2(box2(vec2(p.z,y-9.9),vec2(.3,.08))-.02,2.));
  float bx=mod(p.x,.5)-.25; d=U(d,vec2(max(length(vec2(bx,p.z+.1))-.09-.04*sin(y*7.),abs(y-11.3)-.5)*.8,1.)); d=U(d,vec2(box2(vec2(p.z+.1,y-11.85),vec2(.16,.07)),1.));
  float q=mod(p.x+2.05,4.1)-2.05; float a3=arch(vec2(q,y),1.38,-1.,2.95); float po=box3(p-vec3(0,2.7,-1.6),vec3(6.3,2.7,1.6)); po=max(po,-max(a3,-p.z-9.)); po=max(po,-box3(p-vec3(0,2.3,-1.4),vec3(5.7,2.2,1.25))); d=U(d,vec2(po,1.));
  d=U(d,vec2(max(max(abs(a3-.15)-.09,abs(p.z+3.22)-.12),ax-6.3),2.)); float px3=2.05-abs(q); d=U(d,vec2(max(max(length(vec2(px3,p.z+3.4))-.24,abs(y-2.2)-2.2),ax-6.6),1.));
  d=U(d,vec2(max(box2(vec2(p.z+1.6,y-5.5),vec2(1.95,.16))-.03,ax-6.7),1.)); d=U(d,vec2(max(max(length(vec2(bx,p.z+3.3))-.09-.04*sin(y*7.),abs(y-6.05)-.42),ax-6.6)*.8,1.)); d=U(d,vec2(max(box2(vec2(p.z+3.3,y-6.5),vec2(.17,.07)),ax-6.7),1.));
  float dr=arch(vec2(q,y),1.0,0.,2.7); if(ce) d=U(d,vec2(max(dr,abs(p.z+.02)-.03),100.));
  d=U(d,vec2(y+.0,3.)); d=U(d,vec2(box3(p-vec3(0,.15,-3.2),vec3(7.2,.15,1.6)),1.)); d=U(d,vec2(max(max(box2(vec2(p.z-3.5,(y-13.2)),vec2(3.,2.2))-.02+max(0.,y-11.8)*.5,ax-30.),-1e3),4.));
  d=U(d,vec2(length(vec3(ax-6.15,y-3.9,p.z+3.75))-.24,102.)); d=U(d,vec2(length(vec3(ax-2.05,y-3.9,p.z+3.75))-.17,102.)); d=U(d,vec2(length(vec3(ax-11.5,y-3.6,p.z+6.))-.3,102.)); d=U(d,vec2(max(length(vec2(ax-11.5,p.z+6.))-.07,y-3.4),5.)); return d; }
Mat mat(float id,vec3 p,vec3 n){ Mat m; m.e=vec3(0); m.m=0.; m.r=.6; m.coat=0.; m.c=vec3(.62,.52,.42)*(.8+.35*fbm(p.xy*2.)); if(id==2.) m.c*=1.15; if(id==3.){ m.c=vec3(.10,.10,.13); m.coat=.7; m.r=.35; } if(id==4.) m.c=vec3(.06,.07,.12); if(id==5.) m.c=vec3(.03);
  if(id==100.){ float x=mod(p.x+1.8,3.6)-1.8; if(abs(p.x)<6.3&&p.y<5.) x=mod(p.x+2.05,4.1)-2.05; float s=step(.045,abs(x))*step(.05,abs(fract(p.y/.75)-.5)*.75); float v=.5+.8*vn(floor(vec2(p.x/3.6+.5,p.y/5.))*3.7); m.e=vec3(1.,.47,.13)*2.6*v*(.12+.88*s); }
  if(id==102.) m.e=vec3(1.,.72,.38)*22.; return m; }
vec3 sky(vec3 d){ return mix(vec3(.10,.17,.62),vec3(.012,.026,.17),smoothstep(0.,.6,d.y)); }
vec3 env(vec3 d){ return sky(d)*.55; } vec3 bgc(vec3 d){ return sky(d); }
bool march(vec3 ro,vec3 rd,float tm,out float t,out float id);
vec3 nee(vec3 p,vec3 n){ float u=rnd(),s=rnd()<.5?-1.:1.; vec3 c,pw; float r=.15,pdf; if(u<.3){ c=vec3(4.1*(floor(rnd()*3.)-1.),4.1,-1.5); pw=vec3(1.,.55,.2)*7.; pdf=.1; } else if(u<.5){ bool e=rnd()<.6; c=vec3(s*(e?6.15:2.05),3.9,-3.75); r=.22; pw=vec3(1.,.62,.27)*(e?16.:7.); pdf=e?.06:.04; } else if(u<.58){ c=vec3(s*11.5,3.6,-6.); r=.3; pw=vec3(1.,.66,.33)*16.; pdf=.04; } else { bool up=rnd()<.5; float k=floor(p.x/3.6+.5)+floor(rnd()*3.)-1.; c=vec3(k*3.6+1.8*(rnd()<.5?1.:-1.),up?5.9:.5,-.95); pw=vec3(1.,.55,.22)*(up?3.2:3.); pdf=.42/12.; }
  float z=2.*rnd()-1.,b=6.2831853*rnd(); vec3 l=c+r*vec3(sqrt(1.-z*z)*vec2(cos(b),sin(b)),z)-p; float d2=dot(l,l),d=sqrt(d2); l/=d; float k=dot(n,l); if(k<=0.) return vec3(0); float t,id; if(march(p,l,d-.04,t,id)&&id<100.) return vec3(0); return pw*k/(3.14159*(d2+.12))/pdf; }
