from lib import *
from home import DECK,RK,KB,go,df,BOOST
BB=json.load(open(B+'bbox.json')); NM={i:J[i]['n'] for i in DECK}
def hd2(): # 단순한 위 줄: 나 한 칸 · 재화 둘 · 우편 · 패치노트 · 메뉴
    cap=lambda k,p,v:f'<span class="cap {k}" style="width:150px;height:32px;margin-left:16px">{im(p,38,st="left:-16px;top:-5px;width:38px;height:38px")}{ol(v,18,4)}</span>'
    b=lambda n,w,c,d='':f'<button type="button" class="mn" style="width:{w}px" aria-label="{n}">{c}{d}</button>'
    return f'''<header class="hd"><button type="button" class="pl">{rke(40)}<span class="c" style="align-items:flex-start;gap:5px">{ol('세본',19,4.4)}{ol('랭크 21',14,3.4,'color:#ffe27a')}</span><span class="tp">{im('i-trophy',38)}1,044</span></button><span style="flex:1"></span><span class="r" style="gap:2px;margin-right:4px">{cap('d','i-gem','207,191')}{cap('g','i-gold','12,493,468')}</span>{b('우편',54,sv(IC['우편'],33),dot())}{b('패치노트',104,ol('패치노트',18,4))}{b('메뉴',54,BURG.replace('width="27" height="27"','width="32" height="32"'))}</header>'''
def fig(n,cx,gy,h,mw=999,d=0): # 발을 바닥선에 맞춰 세운다
    S,x0,y0,x1,y1=BB[n]; k=min(h/(y1-y0),mw/(x1-x0)); return f'<span class="ab" style="left:{cx-(x0+x1)/2*k:.1f}px;top:{gy-y1*k:.1f}px;mix-blend-mode:multiply;pointer-events:none"><span style="display:block;animation:bob 3.6s ease-in-out {-d}s infinite">{im(n,round(S*k,1),alt=NM[n]+" 지후",st="mix-blend-mode:multiply")}</span></span>'
def nums(x,y): return f'<span class="ab num" style="left:{x}px;top:{y}px;margin:0;flex-direction:row;gap:9px"><button type="button" class="on" aria-label="덱 1" style="width:50px;height:34px">{ol("1",20,4.2)}</button><button type="button" aria-label="덱 2" style="width:50px;height:34px;font-size:18px">2</button><button type="button" aria-label="덱 3" style="width:50px;height:34px;font-size:18px">3</button></span>'
def qk(p,l,x,y,w,h,d='',cap='',s=60): return f'<button type="button" class="ab qk" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;position:absolute">{im(p,s,st="mix-blend-mode:multiply")}{cap or f"<span>{l}</span>"}{dot(d) if d and d!="1" else dot() if d else ""}</button>'
def one(): # 1안 한 줄로 선 덱 · 버튼은 전부 아래 한 줄
    P=[('fire',-436,176,190,1.8),('orchestra',-222,196,200,.6),('lightning',0,268,250,0),('lament',222,212,220,1.2),('magic',438,176,214,2.4)]; g=424
    b=hd2()+''.join(fig(n,640+x,g,h,w,d)+f'<span class="ab r" style="left:{640+x-100}px;top:{g+18}px;width:200px;justify-content:center;gap:7px;font-size:18px;line-height:1;color:#44484d">{ol(RK[DECK.index(n)],20,4.4,"color:#ffc21a")}{NM[n]}</span>' for n,x,h,w,d in P)+nums(557,474)
    w=120; b+=''.join(qk(p,l,x,530,w,110,d,c) for p,l,d,c,x in [('i-quest','퀘스트','2','',20),('i-keybox','열쇠 상자','',KB,150),('i-p10','시즌 패스','','',1010),('snowball','겨울 이벤트','1','',1140)])
    b+=go(296,530,338,110)+df(646,530,338,110); board('Lobby-1','1안 · 한 줄로 선 덱',b+tabs('전투'))
def two(): # 2안 왼쪽 그림 · 오른쪽 버튼 기둥
    cx,cy,dx,dy=404,336,246,140; P=[('orchestra',-dx,-dy,172,190,.6),('lament',dx,-dy,190,200,1.2),('fire',-dx,dy,160,180,1.8),('magic',dx,dy,160,206,2.4)]
    ln=''.join(f'<path d="M{cx+x*.44:.1f} {cy+y*.44:.1f}L{cx+x*.62:.1f} {cy+y*.62:.1f}"/>' for _,x,y,*_r in P)
    b=hd2()+f'<svg class="ab" width="820" height="720" fill="none" stroke="#b9c0c7" stroke-width="5.500" stroke-linecap="round" stroke-dasharray=".1 13" aria-hidden="true" style="left:0;top:0">{ln}</svg>'+fig('lightning',cx,cy+126,252,240)+''.join(fig(n,cx+x,cy+y+h/2,h,w,d) for n,x,y,h,w,d in P)+nums(321,604)
    b+=go(840,96,420,134).replace('font-size:38px','')+df(840,244,420,104)
    L=[('i-quest','퀘스트','4 / 6','2'),('i-keybox','열쇠 상자','38 / 40',''),('i-p10','시즌 패스','14단계',''),('snowball','겨울 이벤트','8일 남음','1'),('bat','오늘의 픽업','빠따 지후','')]
    b+='<section class="ab pn c" style="left:840px;top:364px;width:420px;height:276px;overflow:hidden" aria-label="바로가기">'+''.join(f'<button type="button" class="li"><span style="position:relative">{im(p,42)}{dot(d,"right:-6px;top:-4px") if d and d!="1" else dot("","right:-4px;top:-2px") if d else ""}</span><span>{t}</span><em>{v}</em></button>' for p,t,v,d in L)+'</section>'
    board('Lobby-2','2안 · 왼쪽은 지후, 오른쪽은 버튼',b+tabs('전투'))
def three(): # 3안 지후 탭과 같은 짜임 · 큰 카드 다섯 장
    S=[('퀘스트','2'),('열쇠 상자 38/40',''),('시즌 패스 14',''),('겨울 이벤트','1'),('오늘의 픽업','')]
    b=hd2()+'<nav class="sg" aria-label="바로가기">'+''.join(f'<button type="button">{t}{dot(d,"right:-6px;top:-8px") if d and d!="1" else dot("","right:-4px;top:-5px") if d else ""}</button>' for t,d in S)+'</nav>'
    kn=f'<div class="kn v" style="flex-direction:column;gap:16px;justify-content:center"><button type="button" class="on" aria-label="덱 1" style="width:52px;height:50px">{ol("1",25,4.6)}</button><button type="button" aria-label="덱 2" style="width:52px;height:50px">{ol("2",25,4,"-webkit-text-stroke-color:#5c6166")}</button><button type="button" aria-label="덱 3" style="width:52px;height:50px">{ol("3",25,4,"-webkit-text-stroke-color:#5c6166")}</button></div>'
    b+=f'<section class="ab pn r" style="left:20px;top:140px;width:1240px;height:364px;padding:26px 26px 22px 22px;gap:20px;align-items:stretch" aria-label="덱">{kn}'+''.join(f'<button type="button" data-go="Units" class="bc" aria-label="{NM[n]} 지후 {r}랭크"><span class="f" style="--s:{SIG(n)}">{im(n,172,st="margin-top:-34px")}</span><span class="n">{NM[n]}</span>{ol(r).replace(chr(34)+"ol"+chr(34),chr(34)+"ol rk"+chr(34))}</button>' for n,r in zip(DECK,RK))+'</section>'
    b+=go(20,528,612)+df(648,528,612); board('Lobby-3','3안 · 큰 카드 다섯 장',b+tabs('전투'))
if __name__=='__main__': one(); two(); three()
