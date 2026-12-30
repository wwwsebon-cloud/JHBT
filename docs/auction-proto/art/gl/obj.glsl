#define KS .75
#define CLMP 14.
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/b; }
float poly6(vec2 p,vec2 v[6]){ float d=dot(p-v[0],p-v[0]),s=1.; for(int i=0,j=5;i<6;j=i,i++){ vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; } return s*sqrt(d); }
float bolt(vec2 p){ vec2 v[6]=vec2[6](vec2(.12,.52),vec2(-.30,-.06),vec2(-.03,-.06),vec2(-.14,-.54),vec2(.30,.09),vec2(.03,.09)); return poly6(p,v); }
vec2 map(vec3 p){ vec2 d=vec2(1e3,0.);
#if OBJ==1
  p.y+=.62; float r=length(p.xz),y=p.y,an=atan(p.x,p.z); float rb=.60+.13*(y-.32)*(y-.32); d=vec2(smax(r-rb,abs(y-.62)-.60,.07),10.); d=U(d,vec2(smax(r-rb-.022,abs(y-.22)-.18,.02),11.)); d=U(d,vec2(max(r-rb-.03,abs(abs(y-.22)-.18)-.012),12.));
  vec3 b=p; b.y-=.20*p.x*p.x-.02; d=U(d,vec2(box2(vec2(length(b.xz*vec2(1.,1.08)),b.y),vec2(1.02,.012))-.024,10.)); d=U(d,vec2(length(vec2(length(b.xz*vec2(1.,1.08))-1.03,b.y))-.035,12.));
  vec3 g=p-vec3(.36,.24,-.53); g.xz*=rot(.58); d=U(d,vec2(ell(g,vec3(.12,.14,.09)),13.)); d=U(d,vec2(length(vec2(length(g.xy*vec2(1.,.86))-.13,g.z+.0))-.028,12.));
#elif OBJ==2
  p.xz*=rot(-.30); p.yz*=rot(-.30); float r=length(p.xy); d=vec2(max(r-.90,abs(p.z)-.05),22.); d=U(d,vec2(box2(vec2(r-.90,p.z),vec2(.075,.10))-.03,12.)); d=U(d,vec2(max(abs(r-.72)-.02,abs(p.z+.05)-.03)-.008,12.)); float a=atan(p.y,p.x); vec2 e=vec2(r-.92,(mod(a,.1963)-.098)*r); d=U(d,vec2(length(vec3(e,p.z+.125))-.038,12.));
  d=U(d,vec2(max(bolt(p.xy*.92)-.03,abs(p.z+.05)-.09)*.9-.015,12.));
#elif OBJ==3
  p.yz*=rot(-.0); float bx=box3(p,vec3(1.,.95,.72))-.05; d=vec2(bx,20.); vec3 a=abs(p); float e1=max(box3(p,vec3(1.,.95,.72))-.075,-min(min(max(a.x-.84,a.y-.79),max(a.y-.79,a.z-.56)),max(a.x-.84,a.z-.56))); e1=max(e1,-(max(a.x-.70,-2.))); d=U(d,vec2(max(e1,-(a.x+a.y+a.z-2.05)),12.));
  float r=length(p.xy); d=U(d,vec2(smax(r-.70,abs(p.z+.76)-.10,.04),21.)); d=U(d,vec2(length(vec2(r-.72,p.z+.80))-.055,12.)); float an=atan(p.y,p.x); d=U(d,vec2(length(vec2(r-.60,0.))*0.+length(vec3(vec2(r-.60,(mod(an,.5236)-.2618)*r),p.z+.86))-.035,12.));
  vec3 w=p+vec3(0,0,1.02); d=U(d,vec2(length(vec2(length(w.xy)-.33,w.z))-.038,12.)); d=U(d,vec2(length(w)-.11,12.)); d=U(d,vec2(max(length(w.xy)-.05,abs(w.z-.1)-.14),12.)); float s=1.2566,sa=mod(an+.3+s*.5,s)-s*.5; vec2 q=vec2(cos(sa),sin(sa))*r; d=U(d,vec2(max(length(vec2(q.y,w.z))-.026,abs(q.x-.24)-.24),12.)); d=U(d,vec2(length(vec3(q-vec2(.47,0),w.z))-.055,12.));
  d=U(d,vec2(box3(vec3(a.x-.75,p.y+1.08,a.z-.5),vec3(.13,.07,.13))-.02,12.)); d=U(d,vec2(max(length(p.xz-vec2(1.03,-.74))-.07,abs(a.y-.5)-.16),12.));
#elif OBJ==4
  p.xy*=rot(-.62); p.xy+=vec2(.0,-.55); vec3 h=p.yxz; float r=length(h.xz),y=abs(h.y); d=vec2(smax(r-.40+.05*smoothstep(.2,.45,y)*0.+.035*cos(clamp((y-.36)*22.,-3.14,3.14))*step(.2,y),y-.68,.06),14.); d=U(d,vec2(max(r-.43,abs(y-.14)-.035)-.012,12.)); d=U(d,vec2(max(r-.415,abs(y-.62)-.03)-.015,12.));
  float t=-p.y; float hr=.085+.03*smoothstep(.4,1.9,t)+.018*sin(t*9.)*smoothstep(1.3,1.7,t); d=U(d,vec2(max(length(p.xz)-hr,abs(t-1.05)-1.0)*.9,14.)); d=U(d,vec2(length(p+vec3(0,2.1,0))-.15,12.)); d=U(d,vec2(length(vec2(length(p.xz)-.10,t-.46))-.05,12.));
#elif OBJ==5
  p.xz*=rot(.38); p.y-=.06; vec3 q=vec3(abs(p.x),p.yz); float c=ell(p-vec3(0,.28,.10),vec3(.80,.74,.90)); c=smin(c,box3(p-vec3(0,-.30,-.34),vec3(.26,.24,.18))-.17,.34); c=smin(c,ell(q-vec3(.45,-.13,-.46),vec3(.20,.13,.24)),.18); c=smin(c,box3(p-vec3(0,-.80,-.36),vec3(.22,.08,.16))-.12,.12); c=smax(c,-ell(q-vec3(.31,.01,-.80),vec3(.235,.215,.30)),.07); c=smax(c,-ell(q-vec3(.05,-.30,-.80),vec3(.075,.15,.2)),.05); c=smax(c,-ell(q-vec3(1.02,.0,-.16),vec3(.32,.36,.42)),.18);
  float tr=smoothstep(.16,.10,abs(p.y+.60)); c+=tr*.022*smoothstep(.55,1.,abs(cos(p.x*15.))); c+=.03*smoothstep(.03,.0,abs(p.y+.605))*step(p.z,-.2); d=vec2(c,15.);
#elif OBJ==6
  p.y+=.12; float a=atan(p.x,p.z),r=length(p.xz),y=p.y; float k=smoothstep(-.5,.75,y); float b=length(vec3(r+.045*k*cos(a*9.+sin(a*2.)),(y+.12)*1.12,0.))-.86; float n=max(r-.24-.03*cos(a*11.),abs(y-.72)-.24); b=smin(b,n,.34); float ru=y-.86; float rr=.25+.62*ru+.07*cos(a*11.); b=min(b,max(abs(r-rr)-.03,abs(ru-.17)-.19)*.7); d=vec2(b*.85,16.); d=U(d,vec2(length(vec2(r-.31,y-.80))-.055,12.)); d=U(d,vec2(length(vec2(r-.30,y-.70))-.045,12.));
  vec3 g=p-vec3(0,-.16,-.86); g.yz*=rot(-.12); float rg=length(g.xy); d=U(d,vec2(box2(vec2(rg,g.z),vec2(.36,.05))-.02,12.)); d=U(d,vec2(length(vec2(rg-.34,g.z+.05))-.03,12.)); vec2 q=abs(g.xy); d=U(d,vec2(max((q.x*.62+q.y*.44)/.76-.12,abs(g.z+.06)-.035)-.012,12.));
  for(int i=0;i<4;i++){ float f=float(i); vec3 c=p-vec3(-.86+.55*f+.1*sin(f*4.),-.88+.02*f*(3.-f),-.62-.12*sin(f*2.)); c.xz*=rot(f); c.yz*=rot(.12*sin(f*3.)); d=U(d,vec2(cyl(c,.24,.03)-.012,12.)); }
#elif OBJ==7
  p.y+=.16; float r=length(p.xz),y=p.y; float g=smin(length(p-vec3(0,-.12,0))-.80,max(r-.21,abs(y-.85)-.32),.26); g=min(g,length(vec2(r-.22,y-1.14))-.06); float in1=length(p-vec3(0,-.12,0))-.73; d=vec2(max(in1,y-.16),17.); d=U(d,vec2(max(abs(g)-.012,y-1.15),50.)); d=U(d,vec2(max(abs(r-.235)-.03,abs(y-.74)-.09)-.012,12.)); d=U(d,vec2(length(p-vec3(0,1.30,0))-.17,13.)); d=U(d,vec2(length(vec2(r-.12,y-1.19))-.05,12.)); d=U(d,vec2(cyl(p-vec3(0,-.93,0),.42,.04)-.02,12.));
#elif OBJ==8 || OBJ==9
  p.xz*=rot(.16); p.yz*=rot(-.14); float a=atan(p.y,p.x),r=length(p.xy); float Rr=1.02+.05*sin(a*3.+1.)+.035*sin(a*5.+2.2)+.02*sin(a*8.+.4); float b=smax(r-Rr,abs(p.z)-.13,.16);
  b=smin(b,length(vec2(r-Rr+.17,p.z+.09))-.10,.10); b=smax(b,-max(r-.70,-(p.z+.10)+-.0),.05); b=min(b,max(abs(r-.63)-.012,abs(p.z+.09)-.03));
#if OBJ==8
  b=smin(b,max(bolt(p.xy)-.005,abs(p.z+.09)-.055),.03);
#endif
  d=vec2(b,18.);
#elif OBJ==10
  p.y+=.02; float a=atan(p.x,p.z),r=length(p.xz),y=p.y; float t=clamp((.72-y)/1.75,0.,1.); float am=.17*t*t+.035*t; float f=sin(a*8.+1.6*sin(a*2.+.6))+.35*sin(a*13.+2.); float rr=.34+.30*pow(t,.55)+.22*t*t+am*f; float b=(r-rr)*.62; b=smax(b,-(y+1.02),.02); b=smax(b,length(vec3(p.x,(y-.30)*.92,p.z))-.62-step(y,.3)*9.,.10); d=vec2(b,19.);
#endif
  return d; }
Mat mat(float id,vec3 p,vec3 n){ Mat m; m.e=vec3(0); m.m=0.; m.r=.5; m.coat=0.; m.c=vec3(.8);
  if(id==10.){ m.c=vec3(.84,.80,.72); m.coat=.35; m.r=.45; } if(id==11.){ m.c=vec3(.035,.045,.42); m.coat=.8; m.r=.32; } if(id==12.){ m.c=vec3(.98,.70,.30); m.m=1.; m.r=.24; } if(id==22.){ m.c=vec3(.42,.19,.045); m.m=1.; m.r=.42; } if(id==13.){ m.c=vec3(.62,.008,.02); m.coat=1.6; m.r=.06; m.e=vec3(.10,.0,.004); }
  if(id==14.){ vec3 q=p; float g=fbm(vec2(dot(q,vec3(9.,3.,7.)),dot(q,vec3(1.,1.4,1.2)))); m.c=mix(vec3(.13,.028,.012),vec3(.34,.09,.035),g); m.coat=1.1; m.r=.14; }
  if(id==15.){ float g=fbm(p.xy*2.6+p.z*2.); m.c=mix(vec3(.80,.74,.63),vec3(.42,.33,.25),smoothstep(.46,.56,g)*.25+smoothstep(.02,.0,abs(g-.5))*.5); m.coat=.7; m.r=.22; } if(id==16.){ m.c=vec3(.022,.028,.20); m.e=vec3(.03,.035,.16)*pow(1.-abs(n.z),2.5); }
  if(id==17.){ float k=smoothstep(-.9,.2,p.y); m.c=vec3(.62,.006,.02); m.coat=.9; m.r=.12; m.e=vec3(.42,.005,.015)*(.25+.9*(1.-k)); } if(id==18.){ m.c=vec3(.50,.008,.018); m.coat=1.2; m.r=.24; m.e=vec3(.035,.0,.001); } if(id==19.){ m.c=vec3(.25,.004,.016); m.e=vec3(.16,.004,.014)*pow(1.-abs(dot(n,normalize(vec3(0,.2,-1)))),2.); if(p.y<-.90){ m.c=vec3(.95,.66,.28)*(.55+.45*step(.4,fract(atan(p.x,p.z)*26.))); m.m=.6; m.r=.4; } }
  if(id==20.){ m.c=vec3(.028,.036,.075); m.coat=1.3; m.r=.20; } if(id==21.){ float r=length(p.xy); m.c=vec3(.10,.11,.15); m.m=.7; m.r=.34+.1*vn(vec2(atan(p.y,p.x)*50.,r*3.)); m.c*=.8+.35*step(.5,fract(r*9.)); } if(id==50.) m.c=vec3(1); return m; }
vec3 env(vec3 d){ vec3 c=mix(vec3(.05,.03,.02),vec3(.16,.13,.12),smoothstep(-.3,.6,d.y)); float k=dot(d,normalize(vec3(-.52,.68,-.52))); c+=vec3(1.,.90,.74)*11.*smoothstep(.86,.93,k); c+=vec3(1.,.72,.42)*5.*smoothstep(.93,.97,dot(d,normalize(vec3(.85,.28,.30)))); c+=vec3(1.,.8,.55)*2.2*smoothstep(.94,.98,dot(d,normalize(vec3(-.9,-.02,.25)))); c+=vec3(1.,.86,.66)*.9*smoothstep(.08,.0,abs(d.y-.10))*smoothstep(.2,-.4,d.z); c+=vec3(1.,.93,.85)*.55*smoothstep(.55,1.,-d.z); return c; }
vec3 bgc(vec3 d){ return vec3(0); } vec3 nee(vec3 p,vec3 n){ return vec3(0); }
