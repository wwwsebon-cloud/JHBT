# 흰 배경을 바깥에서부터 지우고 (닫힌 얼굴 안쪽은 흰색 그대로) 흰 테두리를 두른 스티커를 만든다
import glob,sys,os
from PIL import Image, ImageFilter, ImageDraw, ImageChops
S='지후초상화/스킨/'; OUT='C:/Users/User/AppData/Local/Temp/claude/s/571563685361/scratchpad/ui/a/'
SRC={'snowball':'지후초상화/눈덩이 지후 (전설 한정) 원본.png','thief_gf':S+'선물도둑 괴도 지후 원본.png','farmer_st':S+'산타 농부 지후 원본.png','jaws_rd':S+'루돌프 죠스 지후 원본.png'}
def speck(a,lim=130): # 떨어져 있는 아주 작은 점은 지운다
    p=a.load(); W_,H_=a.size; seen=bytearray(W_*H_)
    for y in range(H_):
        for x in range(W_):
            if p[x,y] and not seen[y*W_+x]:
                q=[(x,y)]; seen[y*W_+x]=1; i=0
                while i<len(q):
                    cx,cy=q[i]; i+=1
                    for nx,ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                        if 0<=nx<W_ and 0<=ny<H_ and p[nx,ny] and not seen[ny*W_+nx]: seen[ny*W_+nx]=1; q.append((nx,ny))
                if len(q)<lim:
                    for c in q: p[c]=0
    return a
def cut(k,size=420,w=7):
    f=SRC.get(k) or glob.glob(f'icons/pt/{k}-*.webp')[0]; m=Image.open(f).convert('RGBA'); bg=Image.new('RGBA',m.size,(255,255,255,255)); bg.alpha_composite(m); m=bg.convert('RGB'); s=max(m.size); q=Image.new('RGB',(s+60,s+60),(255,255,255)); q.paste(m,((s+60-m.width)//2,(s+60-m.height)//2)); q=q.resize((size,size),Image.LANCZOS)
    g=q.convert('L').point(lambda v:255 if v>236 else 0); g2=g.copy(); ImageDraw.floodfill(g2,(0,0),128); out=g2.point(lambda v:255 if v==128 else 0); a=ImageChops.invert(out)
    a=speck(a); a=a.filter(ImageFilter.GaussianBlur(.8)); st=a.point(lambda v:255 if v>90 else 0).filter(ImageFilter.MaxFilter(w*2+1)).filter(ImageFilter.GaussianBlur(1)); r=Image.new('RGBA',(size,size),(255,255,255,0)); r.paste((255,255,255),(0,0),st); r.paste(q,(0,0),a); b=r.getbbox(); r=r.crop(b); r.save(OUT+k+'-c.png'); return r
L=['snowball','berserk_sn','thief_gf','cactus_tr','gun_gb','farmer_st','jaws_rd','sniper_fr','fire','water','ice','assassin','shield','sword','gift']
I=[cut(k) for k in L]; W=Image.new('RGB',(8*230,2*230),'#5aa7e8')
for i,m in enumerate(I): m=m.copy(); m.thumbnail((214,214)); W.paste(m,(i%8*230+8,i//8*230+8),m)
W.save('C:/Users/User/AppData/Local/Temp/claude/s/571563685361/scratchpad/now/_cut.png'); print([m.size for m in I])
