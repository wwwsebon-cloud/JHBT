# 진영 양탄자 넉 장: 짜임, 다마스크, 금색 테두리와 모서리 장식
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from orn import corner,damask,divider
from flat import noise
def rug(n,W,H,dk,lt):
    S=2; w,h=W*S,H*S; y,x=np.mgrid[0:h,0:w].astype(np.float32); d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/S; dk=np.array(dk,np.float32)/255; lt=np.array(lt,np.float32)/255; g=np.array([.80,.60,.30],np.float32)
    t=np.asarray(damask(150,220).resize((int(150*.30*S),int(220*.30*S)),Image.LANCZOS)).astype(np.float32)/255; P=np.tile(t,(h//t.shape[0]+2,w//t.shape[1]+2)); ox=(t.shape[1]*3//2-(w//2)%t.shape[1])%t.shape[1]; P=P[:h,ox:ox+w]
    rad=np.hypot((x/w-.5)*1.7,(y/h-.5)*1.7); m=np.clip(1-rad,0,1)[...,None]; c=dk*(1-m*.55)+lt*(m*.55); c=c+(P*(d>17))[...,None]*(lt*.55+g*.10)*.38
    band=((d>5)&(d<14)); c=np.where(band[...,None],dk*.62,c); ln=((d>4)&(d<5.4))|((d>13.6)&(d<15)); 
    u=np.where(np.minimum(x,w-1-x)<np.minimum(y,h-1-y),y,x)/S; bead=band&(np.abs(((u%9)-4.5))+np.abs(d-9.5)<2.6); k=nd.gaussian_filter((ln|bead).astype(np.float32),.6)[...,None]; c=c*(1-k)+g*k
    s=int(34*S); q=np.asarray(corner().resize((s,s),Image.LANCZOS)).astype(np.float32)/255; Q=np.zeros((h,w),np.float32); o=int(17*S); Q[o:o+s,o:o+s]=q; Q=np.maximum.reduce([Q,Q[::-1],Q[:,::-1],Q[::-1,::-1]])[...,None]*.85; c=c*(1-Q)+g*Q
    wv=.93+.10*np.sin(y*np.pi/1.5)*np.sin(x*np.pi/3)+.16*(noise(h,w,4,4,2,3)-.5)+.22*(noise(h,w,160,120,3,9)-.5); ed=np.clip(d/3,.45,1); c=c*(wv*ed)[...,None]
    Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).resize((W,H),Image.LANCZOS).save(f'up/{n}.webp',quality=88,method=6)
if __name__=='__main__':
    for i,(a,b) in enumerate((((84,12,22),(176,30,44)),((18,34,88),(48,86,190)),((96,62,12),(196,136,34)),((14,62,34),(36,132,72)))): rug(f'b_rug{i}',250,124,a,b)
