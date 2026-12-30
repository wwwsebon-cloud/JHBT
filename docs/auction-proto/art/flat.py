# 액자(높이 그림 → 금빛), 나무 책상, 대리석 바닥, 다마스크 벽
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
from orn import corner,damask,Pen
from concurrent.futures import ProcessPoolExecutor
rng=np.random.default_rng(5)
def noise(h,w,cy,cx,oct=5,seed=0,gain=.5):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1.; s=0
    for i in range(oct):
        ny,nx=max(2,int(h/cy*2**i)+3),max(2,int(w/cx*2**i)+3); q=r.random((ny,nx)).astype(np.float32); o+=a*np.asarray(Image.fromarray(q).resize((w,h),Image.BICUBIC)); s+=a; a*=gain
    return o/s
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def envl(rx,ry,rz):
    n=np.sqrt(rx*rx+ry*ry+rz*rz); rx,ry,rz=rx/n,ry/n,rz/n; q=lambda a,b,c:(rx*a+ry*b+rz*c)/np.sqrt(a*a+b*b+c*c)
    v=.16+.30*ss(-.8,1,-ry)+1.55*ss(.62,.93,q(-.55,-.72,.62))+.75*ss(.80,.97,q(.85,.25,.45))+.35*ss(.7,1,rz)+.5*ss(.9,.99,q(-.9,.3,.3)); return v
def frame(name,w,h,b,orn=1.0,seed=1):
    S=2; W,H,B=w*S,h*S,b*S; y,x=np.mgrid[0:H,0:W].astype(np.float32); ex=np.minimum(x,W-1-x); ey=np.minimum(y,H-1-y); d=np.minimum(ex,ey); t=d/B; al=np.where(ex<ey,y,x)
    # 옆모습: 바깥 구슬, 오목, 큰 볼록, 안쪽 구슬 줄, 안쪽 턱
    Hh=np.interp(t,[0,.03,.08,.13,.17,.24,.34,.48,.60,.68,.72,.78,.84,.88,.93,1.0],[0,.28,.42,.34,.20,.30,.62,.86,.72,.40,.34,.50,.34,.42,.40,.10])
    per=max(9,B*.16); n=np.round((np.where(ex<ey,H,W)-0)/per); pp=np.where(ex<ey,H,W)/n; bead=np.sqrt(np.clip(1-(((al%pp)/pp-.5)*2.3)**2-((t-.78)/.055)**2,0,1)); Hh=np.maximum(Hh,.33+.30*bead)
    egg=.5+.5*np.cos(al/pp*np.pi*2/2); Hh+=.05*egg*np.exp(-((t-.10)/.05)**2)
    if orn:
        C=corner(240); s=int(B*2.55*orn); c=np.asarray(C.resize((s,s),Image.LANCZOS)).astype(np.float32)/255; m=np.zeros((H,W),np.float32); o=int(B*.10); s=min(s,H//2-o,W//2-o); c=c[:s,:s]; m[o:o+s,o:o+s]=c; m=np.maximum.reduce([m,m[::-1],m[:,::-1],m[::-1,::-1]])
        P=Pen(120,40); P.tr=lambda a,bb:[(a,bb),(120-a,bb)]
        for a,L,Q in((-90,17,7),(-55,18,6),(-25,20,6),(0,30,5)): P.leaf(60,30,a,L,Q,-.3 if a else 0)
        P.dot(60,31,5); c2=np.asarray(P.out().resize((int(B*1.5),int(B*.5)),Image.LANCZOS)).astype(np.float32)/255; ch,cw=c2.shape; yo=int(B*.24)
        m[yo:yo+ch,W//2-cw//2:W//2-cw//2+cw]=np.maximum(m[yo:yo+ch,W//2-cw//2:W//2-cw//2+cw],c2); m[H-yo-ch:H-yo,W//2-cw//2:W//2-cw//2+cw]=np.maximum(m[H-yo-ch:H-yo,W//2-cw//2:W//2-cw//2+cw],c2[::-1])
        m[H//2-cw//2:H//2-cw//2+cw,yo:yo+ch]=np.maximum(m[H//2-cw//2:H//2-cw//2+cw,yo:yo+ch],c2.T); m[H//2-cw//2:H//2-cw//2+cw,W-yo-ch:W-yo]=np.maximum(m[H//2-cw//2:H//2-cw//2+cw,W-yo-ch:W-yo],c2.T[:,::-1])
        dt=nd.distance_transform_edt(m>.5); r=B*.055; dome=np.sqrt(np.clip(1-(1-np.minimum(dt/r,1))**2,0,1)); Hh=np.where(t<.70,Hh*.86+.34*dome*(m>.3),Hh)
    Hh=nd.gaussian_filter(Hh,S*.42)*B*.62; gy,gx=np.gradient(Hh); nx,ny,nz=-gx,-gy,np.ones_like(gx); l=np.sqrt(nx*nx+ny*ny+1); nx/=l; ny/=l; nz/=l
    v=envl(2*nz*nx,2*nz*ny,2*nz*nz-1); ao=np.clip(1-(nd.gaussian_filter(Hh,B*.075)-Hh)/(B*.055)*.55,.25,1.12); g=noise(H,W,60,60,4,seed); v=v*ao*(.86+.28*g)
    v=.55*v**1.35; gold=np.stack([v*1.02,v*.60,v*.215],-1)+np.stack([.030*ao,.012*ao,.006*ao],-1); wear=ss(.60,.72,noise(H,W,34,34,5,seed+7))*.35; gold=gold*(1-wear[...,None])+wear[...,None]*np.stack([v*.70,v*.30,v*.12],-1)
    c=gold*.95; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=np.clip(c,0,1)**(1/2.2); A=((t<=1.0)&(t>=0)).astype(np.float32); im=np.dstack([c*255,A*255]).astype(np.uint8); im=Image.fromarray(im).resize((w,h),Image.LANCZOS); im.save(f'up/{name}.webp',quality=92,method=6); return name
def grade(c,ex=1.): c=np.maximum(c*ex,0); c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return Image.fromarray((np.clip(c,0,1)**(1/2.2)*255+np.random.default_rng(1).normal(0,.7,c.shape)).clip(0,255).astype(np.uint8))
def wood(name,W,H,lx,ly,sc):
    # 비스듬히 내려다본 책상: 화면 → 책상면
    y,x=np.mgrid[0:H,0:W].astype(np.float32); u=(x-W/2)/H; v=(y-H/2)/H; pit=np.radians(38); ry=-(np.sin(pit)+v*np.cos(pit)*.8); rz=np.cos(pit)-v*np.sin(pit)*.8; k=1.25/-ry; X=u*.8*k*sc; Z=rz*k*sc
    big=noise(2000,2000,700,700,3,3); fine=noise(2000,2000,900,16,4,4); f2=noise(2000,2000,1400,60,4,9)
    def smp(t,a,b): return nd.map_coordinates(t,[(a%2000).ravel(),(b%2000).ravel()],order=1,mode='wrap').reshape(a.shape)
    # 결은 가로로 흐른다
    px=X*620+900; pz=Z*620; w1=smp(big,pz*.55+300,px*.55); ring=pz*.013+w1*17+smp(big,pz*1.9,px*.42+500)*5.5; r=ring%1; line=(np.exp(-((r-.12)/.13)**2)+.45*np.exp(-((r-.55)/.07)**2)+.35*np.exp(-((r-.8)/.04)**2))*ss(.25,.6,smp(big,pz*1.1+77,px*.3)); fi=smp(fine.T if 0 else fine,pz*3.4,px*.55); st=smp(f2,pz*2.0,px*.4)
    a=np.clip(.30+.55*st+.35*fi-.42*line,0,1)[...,None]; col=np.array([.040,.008,.006])*(1-a)+np.array([.50,.090,.032])*a; col=col*(1-.55*(line[...,None]))+0
    dx=(x/W-lx)*W/H; dy=(y/H-ly); D=np.sqrt(dx*dx+dy*dy); li=.10+.95/(1+(D/.50)**2.4); gl=.42*np.exp(-(D/.24)**1.5); vg=1-.45*ss(.5,1.15,np.hypot((x/W-.5)*1.5,(y/H-.5)*1.5))
    c=col*(li*vg)[...,None]*np.array([1.,.80,.56])+gl[...,None]*np.array([1.,.55,.22])*(.6+.4*fi)[...,None]*.6; grade(c,1.15).save(f'up/{name}.webp',quality=86,method=6); return name
def marble(name,W,H,T):
    S=2; w,h=W*S,H*S; y,x=np.mgrid[0:h,0:w].astype(np.float32); T*=S; ox,oy=(w/2)%T,(h/2)%T; i=np.floor((x-ox)/T); j=np.floor((y-oy)/T); k=((i+j)%2); fx=((x-ox)/T)%1; fy=((y-oy)/T)%1; e=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*T
    def vein(s): n=noise(h,w,260,260,6,s,.55); m=noise(h,w,420,420,3,s+30); q=np.abs(((n*3.2+m*2)%1)-.5)*2; return np.exp(-(q/.055)**2)*ss(.42,.62,noise(h,w,180,180,3,s+60))
    v1,v2=vein(3),vein(11); base=noise(h,w,300,300,5,21); hs=np.random.default_rng(2).random((64,64))[(j.astype(int)%64),(i.astype(int)%64)]
    A=np.array([.020,.024,.050])*(.8+.6*base[...,None])+v1[...,None]*np.array([.20,.18,.17])*.55; Bb=np.array([.30,.235,.185])*(.72+.55*base[...,None])-v2[...,None]*np.array([.17,.15,.13]); c=np.where(k[...,None]>0,A,Bb)*(.86+.24*hs[...,None])
    br=ss(2.6*S/2,1.2*S/2,e); c=c*(1-br[...,None])+br[...,None]*np.array([.62,.40,.16])*(.6+.6*noise(h,w,60,60,3,8))[...,None]
    D=np.hypot((x/w-.5)*2,(y/h-.5)*2*.95); li=.07+.42*np.exp(-(D/.80)**2.4); c=c*li[...,None]*np.array([1.,.86,.70]); c+=np.exp(-(D/.5)**2)[...,None]*np.array([.030,.020,.010]); im=grade(c,1.2); im.resize((W,H),Image.LANCZOS).save(f'up/{name}.webp',quality=86,method=6); return name
def wall(name,W,H,sc,ca,cb,beam=True,top=.0,ex=1.):
    S=2; w,h=W*S,H*S; d=damask(150,220).resize((int(150*sc*S),int(220*sc*S)),Image.LANCZOS); t=np.asarray(d).astype(np.float32)/255; P=np.tile(t,(h//t.shape[0]+2,w//t.shape[1]+2)); ox=(t.shape[1]-(w//2-t.shape[1]//2)%t.shape[1])%t.shape[1]; P=P[:h,ox:ox+w]
    y,x=np.mgrid[0:h,0:w].astype(np.float32); G=nd.gaussian_filter(P,1.4); gy,gx=np.gradient(G); ed=np.clip((-gy-gx)*2.2,-.5,.5); cl=noise(h,w,5,5,2,4)-.5; big=noise(h,w,500,400,3,6)
    a=G[...,None]; c=np.array(ca)*(1-a)+np.array(cb)*a; c=c*(1+ed+cl*.5+(big-.5)*.5)[...,None]; X=(x/w-.5)*W/H; Y=y/h; D=np.hypot(X/(.62*max(1,W/H*.75)),(Y-.42)/.72); li=.30+1.05*np.exp(-D**2.2)
    if beam: hw=(.16+.55*Y)*max(.55,W/H*.55); li=li*.72+.62*ss(hw+.035,hw-.035,np.abs(X))*(1.05-.45*Y)
    c=c*li[...,None]*np.array([1.,.88,.76]); grade(c,ex*.8).resize((W,H),Image.LANCZOS).save(f'up/{name}.webp',quality=84,method=6); return name
J=[(frame,'f_sq',(240,240,38)),(frame,'f_pt',(260,320,38)),(frame,'f_ls',(420,336,44)),(wood,'b_wood-pc',(1280,720,.86,.04,1.)),(wood,'b_wood-ph',(412,915,1.05,-.04,.80)),(marble,'b_mar-pc',(1280,720,92)),(marble,'b_mar-ph',(412,915,62)),(wall,'b_red-pc',(1280,720,.62,(.120,.006,.014),(.235,.014,.028))),(wall,'b_red-ph',(412,915,.50,(.120,.006,.014),(.235,.014,.028))),(wall,'b_nv-ph',(412,300,.36,(.0070,.0085,.026),(.0125,.0150,.043),False)),(wall,'b_nv-pc',(1280,230,.44,(.0070,.0085,.026),(.0125,.0150,.043),False))]
def run(j): f,n,a=j; return f(n,*a)
if __name__=='__main__':
    ks=sys.argv[1:]; 
    with ProcessPoolExecutor(4) as e: print(list(e.map(run,[j for j in J if not ks or any(k in j[1] for k in ks)])))
