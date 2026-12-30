#version 300 es
precision highp float; precision highp int;
uniform sampler2D prev; uniform vec2 R; uniform int fr, STEPS, BN; uniform vec4 CAM[3];
out vec4 o; uint sd;
float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; return float((w>>22u)^w)/4294967296.; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float box2(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
float box3(vec3 p,vec3 b){ vec3 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.); }
float cyl(vec3 p,float r,float h){ return box2(vec2(length(p.xz),p.y),vec2(r,h)); }
float tor(vec3 p,float R0,float r){ return length(vec2(length(p.xz)-R0,p.y))-r; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
float arch(vec2 p,float w,float a,float b){ return min(box2(p-vec2(0,(a+b)*.5),vec2(w,(b-a)*.5)),length(p-vec2(0,b))-w); }
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
struct Mat{ vec3 c; float r,m; vec3 e; float coat; };
