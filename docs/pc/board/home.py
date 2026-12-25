from lib import *
DECK=['lightning','orchestra','lament','fire','magic']; RK=['SS','S','A+','S','A']
def cell(pic,l,x,y,d='',cap='',s=62): return f'<button type="button"{chr(32)+"data-go="+chr(34)+"Recruit"+chr(34) if l=="오늘의 픽업" else ""} class="ab ic" style="left:{x:g}px;top:{y:g}px"><span>{im(pic,s)}{dot(d) if d and d!="1" else dot() if d else ""}</span>{cap or f"<span>{l}</span>"}</button>'
KB=f'<span class="r" style="position:relative;width:78px;height:21px;border:1.5px solid #17375f;border-radius:6px;background:#2f4a6b;overflow:hidden;justify-content:center"><i class="ab" style="left:0;top:0;bottom:0;width:95%;background:#ffc21a"></i>{ol("38/40",14.5,3.4,"position:relative")}</span>'
def news(x,y,w,L): return f'<button type="button" class="ab ns" style="left:{x:g}px;top:{y}px;width:{w:g}px;height:34px"><span class="k">소식</span><span class="r" style="flex:1;gap:26px;overflow:hidden;white-space:nowrap">'+''.join(f'<span>{t} <small>{a}</small></span>' for t,a in L)+'</span></button>'
def cast(cx,cy,dx,dy,big,sm): # 주사위 5 모양 · 가운데 = 덱 1번
    P=[(DECK[0],cx,cy,big,0),(DECK[1],cx-dx,cy-dy,sm,.6),(DECK[2],cx+dx,cy-dy,sm,1.2),(DECK[3],cx-dx,cy+dy,sm,1.8),(DECK[4],cx+dx,cy+dy,sm,2.4)]; L=(dx*dx+dy*dy)**.5; a,b=(big*.47)/L,1-(sm*.47)/L
    ln=''.join(f'<path d="M{cx+(x-cx)*a:.1f} {cy+(y-cy)*a:.1f}L{cx+(x-cx)*b:.1f} {cy+(y-cy)*b:.1f}"/>' for _,x,y,s,_d in P[1:])
    ch=''.join(f'<span class="ab" style="left:{x-s/2:g}px;top:{y-s/2:g}px;mix-blend-mode:multiply"><span style="display:block;animation:bob 3.6s ease-in-out {-d}s infinite">{im(n,s,alt=J[n]["n"]+" 지후",st="mix-blend-mode:multiply")}</span></span>' for n,x,y,s,d in P)
    return f'<svg class="ab" width="100%" height="720" fill="none" stroke="#b9c0c7" stroke-width="5.500" stroke-linecap="round" stroke-dasharray=".1 13" aria-hidden="true" style="left:0;top:0">{ln}</svg>{ch}'
def tray(x,y,h=112): return f'<div class="ab dk" style="left:{x:g}px;top:{y}px;height:{h}px"><span class="num"><button type="button" class="on" aria-label="덱 1">{ol("1",18,4)}</button><button type="button" aria-label="덱 2">2</button><button type="button" aria-label="덱 3">3</button></span>'+''.join(f'<button type="button" data-go="Units" class="sl" aria-label="{J[n]["n"]} 지후 {r}랭크"><span class="f" style="--s:{SIG(n)}">{im(n,58)}</span>{ol(r,st="",tag="b").replace("class=ol","").replace(chr(34)+"ol"+chr(34),chr(34)+"ol rk"+chr(34))}</button>' for n,r in zip(DECK,RK))+'</div>'
BOOST=f'<span class="ab r" style="left:-9px;top:-16px;height:31px;padding:0 13px 0 8px;border:2.5px solid #1f2227;border-radius:16px;background:#fff;color:#1f2227;font-size:15px;gap:4px">{im("i-bolt",21)}보상 x2</span>'
def go(x,y,w,h=112): return f'''<button type="button" class="ab go y" style="left:{x:g}px;top:{y}px;width:{w:g}px;height:{h}px">{BOOST}{ol('대전')}<span>일반전 · 1 대 1</span></button>'''
def df(x,y,w,h=112): return f'''<button type="button" class="ab go b" style="left:{x:g}px;top:{y}px;width:{w:g}px;height:{h}px">{ol('디펜스')}<span class="r" style="gap:4px">혼자 · 협동 {im('i-bolt',21)}5/5</span></button>'''
NW=[('세본 님이 체스마스터 지후에게 3수 만에 지고 화가 나서 데려왔습니다.','2분 전'),('김밥천국 님이 타워를 정복했습니다.','9분 전')]
def quests(x,y,w,h):
    Q=[('접속하기',1,1),('게임 3회 플레이하기',2,3),('적 100마리 처치하기',64,100),('게임 1회 승리하기',1,1),('지후 뽑기 1회',0,1),('상점에서 구매하기 1회',0,1)]
    q=''.join(f'<button type="button" class="qr" style="{"background:#e3eaee;color:#5d6b73" if a==b else ""}"><span style="text-align:left">{t}</span><span style="width:62px">{a} / {b}</span><span class="bar"><i style="width:{a/b*100:.0f}%;background:{"#4fb872" if a==b else "#ffb01a"}"></i></span><small style="{"color:#1c5c2f" if a==b else ""}">{"완료" if a==b else "+100P"}</small></button>' for t,a,b in Q)
    return f'<section class="ab pn c" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;padding:14px 13px;gap:7px"><div class="r" style="justify-content:space-between;padding:0 3px 2px"><b style="font-size:18px">오늘 200점</b><span style="font-size:13px;color:#5a6068">초기화까지 5시간 12분</span></div>{q}</section>'
def friends(x,y,w,h):
    F=[('chessm','민트초코봉봉','온라인','친선전'),('bat','낭만닥터','온라인','친선전'),('fire','김밥천국','게임 중','관전'),('cactus','붕어빵장수','게임 중','관전')]; O=[('jaws','새벽세시','오프라인'),('soju','퇴근시켜줘','오프라인')]
    f=''.join(f'<div class="fr">{tile(p,42)}<span style="flex:1">{n}<small style="color:#1d7a3a">{s}</small></span><button type="button" class="ys" style="{"background:#66b5fe;box-shadow:inset 0 -3px 0 #2f6fbf;color:#0f2a52" if b=="관전" else ""}">{b}</button></div>' for p,n,s,b in F)+''.join(f'<div class="fr" style="background:#f7f8f9">{tile(p,42)}<span style="flex:1;color:#5a6068">{n}<small>{s}</small></span></div>' for p,n,s in O)
    return f'<section class="ab pn c" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;padding:14px 13px;gap:7px"><div class="r" style="justify-content:space-between;padding:0 3px 2px"><b style="font-size:18px">친구 4명 접속 중</b><span style="font-size:13px;color:#5a6068">6 / 30</span></div>{f}</section>'
def menu(x,y,L): return f'<div class="ab mu" style="left:{x}px;top:{y}px;width:200px">'+''.join(f'<button type="button"><span style="width:38px;display:flex;justify-content:center">{ic(n,33)}</span>{ol(n)}</button>' for n in L)+'</div>'
def home(f,t,W,btn,var='a',more=''):
    X=W>=1600; g=456 if X else 136
    b=hd(btn,X)+news(g,80,W-2*g,NW[:1] if X else NW if W<1400 else NW+[('민트초코봉봉 님이 5연승을 달리고 있습니다.','12분 전')])
    L=[('i-quest','퀘스트','2',''),('i-att','출석부','1',''),('i-ach','업적','',''),('i-keybox','열쇠 상자','',KB)]; R=[('bat','오늘의 픽업','',''),('snowball','겨울','1',''),('assassin','암살해라!','1',''),('lament','애도해라!','','')]
    b+=''.join(cell(p,l,20,78+i*103,d,c) for i,(p,l,d,c) in enumerate(L))+''.join(cell(p,l,W-120,78+i*103,d,c) for i,(p,l,d,c) in enumerate(R))
    b+=cast(W/2,319,{1280:278,1456:318}.get(W,262),102,258,196)
    if X: b+=quests(134,80,302,434)+friends(W-436,80,302,434)
    if var=='a':
        bw=(W-40-546-2*16)/2 if not X else 372
        b+=tray(20,528)+go(582,528,bw)+df(582+bw+16,528,bw)
        if X: x=582+2*bw+32; w=W-20-x; b+=''.join(f'<button type="button" class="ab go b" style="left:{x}px;top:{y}px;width:{w}px;height:52px;padding-bottom:5px;border-radius:10px;box-shadow:inset 0 -6px 0 #2f6fbf,inset 0 0 0 2px rgba(255,255,255,.35)">{ol(n,21,4.6)}</button>' for n,y in [('친구와 대전',528),('경쟁전',588)])
    else: b+=go(20,528,336)+tray(367,528)+df(924,528,336)
    board(f,t,b+tabs('전투')+more,W)
B5=[('우편','1'),('패치노트',''),('친구','2'),('전투기록',''),('설정',''),('메뉴','','Home-Menu')]
B9=[('우편','1'),('소식',''),('패치노트',''),('친구','2'),('전투기록',''),('지후 TV',''),('커뮤니티',''),('도감',''),('설정','')]
if __name__=='__main__':
    home('Main','홈',1280,B5); home('Home-Menu','홈 · 메뉴를 연 모습',1280,B5[:-1]+[('메뉴','','Main')],more=menu(1060,74,['소식','지후 TV','커뮤니티','도감'])); home('Home-Wide','홈 · 브라우저 창',1456,B9); home('Home-Ultra','홈 · 넓은 모니터 (21 대 9)',1680,B9); home('Home-B','홈 · 덱을 가운데에 둔 안',1280,B5,'b')
