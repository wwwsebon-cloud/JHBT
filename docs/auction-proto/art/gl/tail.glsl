bool march(vec3 ro,vec3 rd,float tm,out float t,out float id){ t=.01; id=0.; for(int i=0;i<STEPS;i++){ vec2 h=map(ro+rd*t); if(h.x<.0004+.0004*t){ id=h.y; return true; } t+=h.x*KS; if(t>tm) break; } return false; }
vec3 nor(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
vec3 cosd(vec3 n){ float a=6.2831853*rnd(),z=2.*rnd()-1.; vec3 s=vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z); return normalize(n+s*.999); }
void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); sd=uint(ip.x)*1973u+uint(ip.y)*9277u+uint(fr)*26699u+1u; rnd(); rnd();
  vec2 uv=((gl_FragCoord.xy+vec2(rnd(),rnd())-.5)*2.-R)/R.y; vec3 ro=CAM[0].xyz,ta=CAM[1].xyz; float f=CAM[0].w; vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
  vec3 rd=normalize(uv.x*u+uv.y*v+f*w); vec3 L=vec3(0),T=vec3(1); float al=0.; bool sp=true;
  for(int b=0;b<BN;b++){ float t,id; if(!march(ro,rd,60.,t,id)){ L+=T*(b==0?bgc(rd):env(rd)); break; } if(b==0) al=1.;
    vec3 p=ro+rd*t,n=nor(p,.0008+.0005*t); if(dot(n,rd)>0.) n=-n; Mat m=mat(id,p,n);
    if(id<100.||sp) L+=T*m.e; if(id>=100.) break;
    float F=.04+.96*pow(1.-max(0.,-dot(n,rd)),5.);
    if(id==50.){ if(rnd()<F+.02){ rd=reflect(rd,n); ro=p+n*.01; } else { T*=vec3(.95,.97,.98); ro=p+rd*.05; } sp=true; continue; }
    if(m.m>rnd()){ rd=normalize(reflect(rd,n)+m.r*m.r*cosd(n)*1.2); if(dot(rd,n)<0.) rd=reflect(rd,n); T*=m.c; sp=true; }
    else if(m.coat>0.&&rnd()<F*m.coat+ .08*m.coat){ rd=normalize(reflect(rd,n)+m.r*m.r*cosd(n)); T*=F*m.coat/(F*m.coat+.08*m.coat); sp=true; }
    else { T*=m.c; L+=T*nee(p+n*.004,n); rd=cosd(n); sp=false; }
    ro=p+n*.004; if(b>2){ float q=max(T.x,max(T.y,T.z)); if(rnd()>q) break; T/=q; } }
  if(any(isnan(L))||any(isinf(L))) L=vec3(0); L=min(L,vec3(CLMP)); vec4 c=vec4(L,al); o=fr==0?c:texelFetch(prev,ip,0)+c; }
