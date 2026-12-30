# 장식 선: 곡률이 고르게 변하는 소용돌이를 붓 굵기를 바꿔 가며 찍는다
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
K=4
class Pen:
    def __init__(s,w,h): s.im=Image.new('L',(w*K,h*K)); s.d=ImageDraw.Draw(s.im); s.w=w; s.h=h
    def dot(s,x,y,r):
        for a,b in s.tr(x,y): s.d.ellipse([(a-r)*K,(b-r)*K,(a+r)*K,(b+r)*K],fill=255)
    tr=staticmethod(lambda x,y:[(x,y)])
    def curve(s,x,y,th,segs,w,ball=0):
        th=np.radians(th); L=sum(a[0] for a in segs); t=0; ds=.35; P=[]
        for l,k0,k1 in segs:
            n=int(l/ds)
            for i in range(n):
                k=k0+(k1-k0)*i/n; th+=k*ds; x+=np.cos(th)*ds; y+=np.sin(th)*ds; t+=ds; q=t/L; r=np.interp(q,[a[0] for a in w],[a[1] for a in w])/2; s.dot(x,y,max(r,.25)); P.append((x,y,np.degrees(th)))
        if ball: s.dot(x,y,ball)
        return P
    def leaf(s,x,y,th,L,W,bend=0):
        th=np.radians(th)
        for i in range(int(L*3)):
            q=i/(L*3); a=th+bend*q; x+=np.cos(a)/3; y+=np.sin(a)/3; s.dot(x,y,max(.3,W/2*np.sin(np.pi*q**.72)))
    def out(s): return s.im.resize((s.w,s.h),Image.LANCZOS)
def corner(n=240):
    p=Pen(n,n); p.tr=lambda x,y:[(x,y),(y,x)]
    A=p.curve(20,20,38,[(40,-.012,-.022),(70,-.004,.012),(95,.018,.040),(62,.042,.13),(26,.13,.24)],[(0,1.2),(.25,5.5),(.5,6.5),(.8,3.2),(1,2)],4.6)
    x,y,t=A[int(70/.35)]; p.curve(x,y,t-14,[(60,.010,-.004),(100,-.004,.003)],[(0,3),(.2,5.6),(1,.3)])
    x,y,t=A[int(96/.35)]; p.curve(x,y,t-22,[(22,-.03,-.06),(34,-.06,-.20),(14,-.2,-.34)],[(0,3.4),(.4,3),(1,1.6)],3.1)
    x,y,t=A[int(165/.35)]; p.curve(x,y,t-40,[(26,-.02,-.05),(26,-.06,-.20)],[(0,2.6),(1,1.4)],2.6); p.leaf(x,y,t-62,24,6,.4)
    x,y,t=A[int(128/.35)]; p.leaf(x,y,t+40,26,7,-.7); x,y,t=A[int(48/.35)]; p.leaf(x,y,t+30,30,7.5,-.6)
    p.tr=staticmethod(lambda x,y:[(x,y)]); p.leaf(10,10,45,30,11); p.dot(52,52,3.2); p.leaf(57,57,45,24,7); return p.out()
def divider(w=300,h=44):
    p=Pen(w,h); c=w/2; p.tr=lambda x,y:[(x,y),(w-x,y)]
    A=p.curve(c+9,h/2,-32,[(30,.018,.03),(30,.03,.05),(26,.06,.20),(9,.2,.34)],[(0,2),(.3,3.6),(1,1.4)],2.6); x,y,t=A[int(40/.35)]; p.curve(x,y,t-20,[(34,-.012,-.02),(56,-.002,.004)],[(0,2.4),(.25,3),(1,.3)])
    x,y,t=A[int(58/.35)]; p.leaf(x,y,t-50,13,4,-.5); p.dot(c,h/2,3.4); p.leaf(c,h/2-3,-90,12,4.5); p.leaf(c,h/2+3,90,12,4.5); return p.out()
def damask(w=150,h=220):
    # 반 칸씩 어긋나는 무늬 하나
    p=Pen(w,h); c=w/2; p.tr=lambda x,y:[(x+a,y+b) for x in(x,w-x) for a,b in((0,0),(c,h/2),(-c,h/2),(c,-h/2),(-c,-h/2),(0,h),(0,-h),(w,0),(-w,0))]
    p.curve(c+3,206,-64,[(52,-.012,-.018),(52,.012,.04),(34,.05,.17),(12,.17,.3)],[(0,3),(.4,7),(1,2)],4)
    p.curve(c+4,140,-52,[(26,.0,-.03),(40,-.035,-.03),(30,.03,.1),(14,.12,.28)],[(0,3),(.45,8),(1,2)],3.6)
    p.curve(c+2,84,-30,[(22,-.03,-.06),(26,-.05,-.01),(16,.02,.1)],[(0,3),(.5,7),(1,.6)]); 
    for a,L,W in((-90,44,15),(-62,36,10),(-36,30,9),(-8,24,7)): p.leaf(c+(0 if a==-90 else 3),66,a,L,W,-.25 if a>-90 else 0)
    p.leaf(c,150,-90,38,13); p.leaf(c+5,150,-58,26,8,.5); p.dot(c,96,4.5); p.leaf(c,214,-90,40,9); p.leaf(c+12,176,-18,20,8,-.6); return p.out()
def fern(n=150):
    p=Pen(n,n); A=p.curve(6,n-4,-78,[(130,.004,.009)],[(0,2.2),(1,.5)])
    for i in range(1,13):
        x,y,t=A[int(i*9.6/.35)]; L=34*np.sin(np.pi*(.18+.74*i/13)); 
        for s in(-1,1): p.leaf(x,y,t+s*48,L,7.5*L/34,-s*.35)
    x,y,t=A[-1]; p.leaf(x,y,t,16,4); return p.out()
def laurel(w=220,h=120):
    p=Pen(w,h); p.tr=lambda x,y:[(x,y),(w-x,y)]; A=p.curve(w/2+4,h-8,-8,[(120,-.010,-.022)],[(0,3),(1,1)])
    for i in range(1,11):
        x,y,t=A[int(i*11.4/.35)]
        for s in(-1,1): p.leaf(x,y,t+s*40,19,8,-s*.4)
    x,y,t=A[-1]; p.leaf(x,y,t,18,7); return p.out()
if __name__=='__main__':
    def ink(m,c,f): o=Image.new('RGBA',m.size,c+(0,)); o.putalpha(m); o.save('up/'+f,quality=92,method=6)
    C=corner(); D=divider(); F=fern(); L=laurel(); C.save('m_corner.png'); damask().save('m_dam.png'); L.save('m_laurel.png')
    ink(C,(222,180,104),'o_cg.webp'); ink(C,(120,84,42),'o_ci.webp'); ink(D,(120,84,42),'o_di.webp'); ink(D,(222,180,104),'o_dg.webp'); ink(F,(176,132,74),'o_fi.webp'); ink(L,(222,180,104),'o_lg.webp')
    B=Image.new('RGB',(900,460),(24,20,40)); x=0
    for m in(C,damask(),F): B.paste(Image.new('RGB',m.size,(222,180,104)),(x+10,10),m); x+=m.width+14
    d=damask(); B.paste(Image.new('RGB',D.size,(222,180,104)),(10,270),D); B.paste(Image.new('RGB',L.size,(222,180,104)),(10,330),L)
    for i in range(2):
        for j in range(2): B.paste(Image.new('RGB',d.size,(90,60,90)),(590+i*150,10+j*220),d)
    B.save('l4.png')
