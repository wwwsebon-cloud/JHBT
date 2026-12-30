"""출석부의 지후들 (icons/att/crowd-1.webp) 을 다시 굽는다 (R4.13) · 지후마다 선을 세 장 다시 그려 한 장에 모으고, 얼굴은 자기 색을 20% 섞는다 (흰 얼굴은 덩어리로 보인다)
사용법: python3 tools/att-art/crowd.py icons/att/crowd-2.webp   (numpy · Pillow · 약 20초)
→ 나온 자리 표를 index.html 의 ATQ.AT 에, 파일 이름을 ATQ.SRC 에 넣고 (같은 이름으로 덮어쓰지 않는다) 놓을 자리 ATQ.S 에 줄을 더한 뒤 sw_assets.py · 시험 tools/aitest/att-test.js
지후를 바꿀 때는 K (넣을 지후) · L (그림) · BIG (키) · ORG (큰 원본이 있는 것) 를 고친다
"""
import json,glob,os,numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from multiprocessing import Pool
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))+'/'
import unicodedata
FN={unicodedata.normalize('NFC',os.path.basename(f)):f for f in glob.glob(R+'지후초상화/**/*',recursive=True)}
L={"sun": "icons/pt/sun-51ab7d1b.webp", "phoenix": "icons/pt/phoenix-8981d03c.webp", "bee": "icons/pt/bee-8aa6d6eb.webp", "tailwind": "icons/pt/tailwind-996e4b1f.webp", "orchestra": "icons/pt/orchestra-8f2481dc.webp", "star": "icons/pt/star-6fb2fc65.webp", "coin": "icons/pt/coin-f946f5eb.webp", "revive": "icons/pt/revive-515c201b.webp", "ice": "icons/pt/ice-55456395.webp", "mushroom": "icons/pt/mushroom-8dfba48c.webp", "frog": "icons/pt/frog-032372d6.webp", "cactus": "icons/pt/cactus-b34ec679.webp", "cake": "icons/pt/cake-f5746f71.webp", "assassin": "icons/pt/assassin-2d1110f1.webp", "fire": "icons/pt/fire-dbb97de1.webp", "joker": "icons/pt/joker-f08088ce.webp", "cowboy": "icons/pt/cowboy-ee6102db.webp"} # 지후 → 게임 그림 (그림이 바뀌면 여기도)
BIG={'fire':344,'cowboy':320,'assassin':224,'sun':250,'cake':200,'joker':208,'frog':180,'ice':184,'cactus':180}
# 큰 원본 (지금 게임 그림과 같은 것만)
ORG=dict(fire='화염 지후 (일반)',assassin='암살 지후 (일반)',berserker='버서커 지후 (희귀)',papar='파파라치 지후 (전설)',frog='개구리 지후',ice='얼음 지후 (일반)',cupid='큐피드 지후 (영웅)',mushroom='버섯 지후',dice='주사위 지후 (희귀)',water='물 지후 (희귀)')
K='sun phoenix bee tailwind orchestra star coin revive ice mushroom frog cactus cake assassin fire joker cowboy'.split()
def one(k):
    src=R+L[k]
    im=Image.open(src).convert('RGBA'); S=2 if k not in ORG else 1.28; 
    if k in ORG: im=Image.open(FN[ORG[k]+'.PNG']).convert('RGBA')
    im=im.resize((512,512),Image.LANCZOS); a=Image.new('RGB',(592,592),'white'); a.paste(im,(40,40),im); px=np.asarray(a)
    ink=Image.fromarray(((px.min(-1)<225)*255).astype('uint8'))
    fat=ink.filter(ImageFilter.MaxFilter(9)); f=fat.copy(); ImageDraw.floodfill(f,(0,0),128)
    body=Image.fromarray(((np.asarray(f)!=128)*255).astype('uint8')) # 닫힌 안쪽은 흰색
    m=body.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.2)).point(lambda v:max(0,min(255,(v-90)*4)))
    P=np.asarray(a).astype(float); mx=P.max(-1); mn=P.min(-1); q=(mx-mn>90)&(mn<170); col=P[q].mean(0) if q.sum()>300 else np.array([120,120,130.]); col=255*(col/max(col.max(),1))
    ti=255-(255-col)*.2; inn=np.asarray(body.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[...,None]/255
    a=Image.fromarray((P*(1-inn)+P*ti/255*inn).clip(0,255).astype('uint8')); a.putalpha(m); bb=m.getbbox(); a=a.crop((max(0,bb[0]-10),max(0,bb[1]-10),min(592,bb[2]+10),min(592,bb[3]+10)))
    h=BIG.get(k,156); s=min(1.0,h/a.height) ; out=[]
    n=a.size; y,x=np.mgrid[0:n[1],0:n[0]].astype(float); A=np.asarray(a).astype(float); A[...,:3]*=A[...,3:]/255; sd=sum(map(ord,k))
    for fr in range(3):
        p=[sd*1.3+fr*2.399+i*1.71+fr*i*.83 for i in range(4)]; q=3.0
        X=(x+q*(np.sin(.03*x+.0135*y+p[0])+.7*np.sin(-.0185*x+.045*y+p[1]))).clip(0,n[0]-1.01); Y=(y+q*(np.sin(.015*x-.032*y+p[2])+.7*np.sin(.045*x+.02*y+p[3]))).clip(0,n[1]-1.01)
        i=X.astype(int); j=Y.astype(int); u=(X-i)[...,None]; v=(Y-j)[...,None]
        o=A[j,i]*(1-u)*(1-v)+A[j,i+1]*u*(1-v)+A[j+1,i]*(1-u)*v+A[j+1,i+1]*u*v; o[...,:3]/=np.maximum(o[...,3:],1)/255
        out.append(Image.fromarray(o.clip(0,255).astype('uint8')).resize((round(n[0]*s),round(n[1]*s)),Image.LANCZOS))
    return k,out
if __name__=='__main__':
    with Pool(4) as p: S=p.map(one,K)
    S.sort(key=lambda s:-s[1][0].height); W=2000; x=y=rh=0; pos={}; P=[]
    for k,o in S:
        w=sum(i.width+4 for i in o); h=o[0].height+4
        if x+w>W: x=0; y+=rh; rh=0
        pos[k]=[x,y,o[0].width,o[0].height]
        for i in o: P.append((i,x,y)); x+=i.width+4
        rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(255,255,255,0))
    for i,a,b in P: A.paste(i,(a,b))
    O=sys.argv[1] if len(sys.argv)>1 else 'crowd-new.webp'; A.save(O,quality=80,alpha_quality=80,method=6); print(A.size,os.path.getsize(O)//1024,'KB'); print(json.dumps(pos).replace('"',''))
