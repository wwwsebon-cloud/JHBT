import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
from scipy.signal import fftconvolve
def raw(n): W,H=map(int,open(f'raw/{n}.txt').read().split()); return np.fromfile(f'raw/{n}.f32',np.float32).reshape(H,W,4)[::-1].copy()
aces=lambda c:np.clip((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0,1)
def up(a,W,H): return np.stack([np.asarray(Image.fromarray(a[...,i]).resize((W,H),Image.BICUBIC)) for i in range(a.shape[2])],-1)
def disc(c,r):
    n=int(np.ceil(r))+1; y,x=np.mgrid[-n:n+1,-n:n+1]; k=np.clip(r+.5-np.hypot(x,y),0,1); k=k*(.75+.35*np.hypot(x,y)/r); k/=k.sum(); p=np.pad(c,((n,n),(n,n),(0,0)),'edge'); return np.stack([fftconvolve(p[...,i],k,'same')[n:-n,n:-n] for i in range(3)],-1)
def save(c,f,q=86): c=np.clip(c,0,1)**(1/2.2)*255+np.random.default_rng(1).normal(0,.8,c.shape); Image.fromarray(c.clip(0,255).astype(np.uint8)).save(f'up/{f}.webp',quality=q,method=6)
def hall(n,f,W,H,r,ex,cr=None):
    a=raw(n)[...,:3]; a=a[:,cr[0]:cr[1]] if cr else a; c=np.maximum(up(nd.median_filter(a,(3,3,1)),W,H),0); b=disc(c,r); s=W/1280 if W>H else H/1372
    y,x=np.mgrid[0:H,0:W]; vg=1-.42*np.clip(np.hypot((x/W-.5)*1.9,(y/H-.45)*1.7)-.35,0,1)**1.2
    g=nd.gaussian_filter(b,(46*s,46*s,0)); w=(b+.16*g)*ex*vg[...,None]; w=w*np.array([1.,.84,.72]); save(aces(w),f'b_{f}')
    l=(b*np.array([.45,.42,.13])).sum(-1)*ex; l=np.where(l>.12,.12+.16*(1-np.exp(-(l-.12)/1.6)),l)*vg; l=aces(l*1.0)[...,None]; save(l*np.array([.60,.62,.86])*.62+np.array([.0022,.0028,.0075]),f'd_{f}')
def ext(n,f,W,H,r,ex):
    c=np.maximum(up(nd.median_filter(raw(n)[...,:3],(3,3,1)),W,H),0); b=disc(c,r); s=W/1280 if W>H else H/1372; g=nd.gaussian_filter(b,(34*s,34*s,0)); y,x=np.mgrid[0:H,0:W]; vg=1-.4*np.clip(np.hypot((x/W-.5)*1.7,(y/H-.55)*1.5)-.4,0,1); save(aces((b+.22*g)*ex*vg[...,None]*np.array([1.05,.88,.85])),f'b_{f}')
def obj(n,f=None,ex=.62,size=300,tint=None,sat=.95):
    a=raw(n); al=a[...,3]; c=nd.median_filter(a[...,:3],(1,1,1))/np.maximum(al,1e-3)[...,None]; c=aces(np.maximum(c,0)*ex); l=c@np.array([.3,.6,.1]); c=l[...,None]+(c-l[...,None])*sat
    if tint is not None: sp=np.minimum(c[...,1],c[...,2]); b=c[...,0]-sp; c=sp[...,None]*np.array([1,.97,.94])+b[...,None]*np.array(tint)
    q=np.dstack([np.clip(c,0,1)**(1/2.2)*255,np.clip(al,0,1)*255]).astype(np.uint8); m=Image.fromarray(q); bb=m.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); m=m.crop(bb); m.thumbnail((size,size),Image.LANCZOS); m.save(f'up/{f or n}.webp',quality=90,method=6); return m.size
if __name__=='__main__':
    k=sys.argv[1]
    if k=='bg': hall('hpc','hall-pc',1280,502,4.6,.46,(280,920)); hall('hph','hall-ph',618,954,5.2,.44); ext('epc','ext-pc',1280,720,3.4,.62); ext('eph','ext-ph',618,1372,4.2,.60)
    else:
        for n,f,s in(('coin','i_gold',120),('vault','p_vault',320),('hat','p_hat',300),('skull','p_crush',260),('pouch','p_gsteal',260),('flask','p_power',260),('sealb','p_seal',330),('seal','p_bolt',120),('cloth','p_cloth',300),('gavel','p_gavel',260)): print(f,obj(n,f,1.25 if n=='coin' else .60 if n not in('seal','sealb','cloth') else .50,s,(.52,.012,.024) if n=='sealb' else None))
        for i,t in enumerate(((.62,.02,.035),(.035,.10,.52),(.70,.33,.02),(.02,.33,.10))): obj('seal',f's_{i}',.6,110,t)
