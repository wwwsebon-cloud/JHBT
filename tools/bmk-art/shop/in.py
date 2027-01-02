import a
from a import *
SC.clear()
C2=['#7fa79c','#8bb3a7','#739b90','#86ada2']
def shirt(x,y,c,k=1): return g(pa('M-9 -8Q0 -16 9 -8','none',INK,2.6)+pa('M-14 0L-30 8L-25 24L-17 20V50H17V20L25 24L30 8L14 0Q0 9 -14 0Z',c,w=2.8)+pa('M0 7V48','none',INK,1.6,'opacity=".4"'),x,y,k)
def washer(x,y,c='#a9bcc4',on='#4f9fc2'): # 뒤쪽 작은 세탁기 84 x 92
    return g(rc(0,0,84,92,c,sw=2.8)+rc(4,4,76,16,'#5b7480',sw=2.2,j=.6)+el(14,12,4,4,'#ffc93c',w=1.8)+rc(46,8,28,8,'#1e2f38',sw=1.8,j=.4)+el(42,56,28,28,'#8296a0',w=2.8)+el(42,56,21,21,on,w=2.6)+f'<path d="M26 48Q32 38 44 38" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".6"/>',x,y)
def lw(m):
    seed(51); x0,x1,y1=(-100,512,1035) if m=='ph' else(-260,1540,840); ty=300 if m=='ph' else 330
    o=rect(m,'#2f6358')
    for i in range(int((x1-x0)/24)+1): o+=f'<rect x="{x0+i*24}" y="-120" width="12" height="{ty+120}" fill="#2a5a50"/>'
    # 타일 벽
    o+=f'<rect x="{x0}" y="{ty}" width="{x1-x0}" height="{y1-ty}" fill="#3f665c"/>'
    for r in range(int((y1-ty)/34)+1):
        for c in range(int((x1-x0)/34)+1):
            if ty+r*34<(660 if m=='ph' else 600): o+=f'<path d="{wb([(x0+c*34+1.5,ty+r*34+1.5),(x0+c*34+32.5,ty+r*34+1.5),(x0+c*34+32.5,ty+r*34+32.5),(x0+c*34+1.5,ty+r*34+32.5)],.6)}" fill="{R.choice(C2)}"/><path d="M{x0+c*34+6} {ty+r*34+6}h12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".22"/>'
    o+=pl(x0-4,ty-12,x1-x0+8,14,'#8a5129',2.8,0)
    o+=g(ceil(x1-x0,30).replace('#1c0d04','#0b1a16'),x0)+f'<rect x="{x0}" y="-120" width="{x1-x0}" height="122" fill="#10231f"/>'
    # 배관
    py=52; o+=pa(f'M{x0} {py}H{x1}','none',INK,17)+pa(f'M{x0} {py}H{x1}','none','#b4703d',11)+pa(f'M{x0} {py-3}H{x1}','none','#e0a56a',2.6)
    for x in range(x0+40,x1,150): o+=rc(x,py-12,16,24,'#8a5129',sw=2.6)
    if m=='ph':
        for i in range(3):
            for j in range(3): o+=washer(270+i*90,ty+18+j*98,on=['#4f9fc2','#5ab48e','#3b5a68'][(i+j)%3])
        for i in range(2): o+=washer(-76+i*90,ty+18+98,on='#4f9fc2')
        o+=pl(-104,250,200,13,'#a8653f',2.8,0)
        gl=(206,60,520); sd=(206,300,640)
    else:
        for i in range(10):
            for j in range(2): o+=washer(616+i*92,ty+22+j*100,on=['#4f9fc2','#5ab48e','#3b5a68'][(i*2+j)%3])
        for j in range(2): o+=washer(-230,ty+22+j*100)+washer(-138,ty+22+j*100)+washer(-46,ty+22+j*100)
        # 옷 봉
        o+=pa('M-260 104H560','none',INK,10)+pa('M-260 104H560','none','#c9d3e2',5)
        for i,c in enumerate(['#f2f4ff','#5598f2','#ffd45e','#e0352b','#f2f4ff','#8f7bff','#52a06a','#f2f4ff']): o+=shirt(-200+i*96,122,c,1.05)
        gl=(640,60,820); sd=(640,320,920)
    save('lw-'+m,412 if m=='ph' else 1280,915 if m=='ph' else 720,o+lampglow(*gl,'#e9ffe8',.4,'a')+shade(m,*sd,'#06140f',.66),*((100,60,120,1.7) if m=='ph' else (260,120,120,1.25)))
def ct(n,w,h):
    seed(52); o=f'<rect x="0" y="24" width="{w}" height="{h}" fill="#1a3a34"/>'
    for r in range(int(h/40)+1):
        for c in range(int(w/40)+1): o+=f'<path d="{wb([(c*40+1.5,26+r*40),(c*40+38.5,26+r*40),(c*40+38.5,63+r*40),(c*40+1.5,63+r*40)],.6)}" fill="{R.choice(["#2f6358","#336a5f","#2b5c52"])}"/><path d="M{c*40+7} {32+r*40}h13" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".12"/>'
    o+=f'<rect y="26" width="{w}" height="16" fill="#050f0c" opacity=".5"/>'+pl(-6,0,w+12,28,'#c98a4e',3.2,.1)+f'<defs>{lin("cs",0,30,0,h,[(0,"#06120f",.05),(1,"#06120f",.55)])}</defs><rect y="30" width="{w}" height="{h}" fill="url(#cs)"/>'
    save(n,w,h,o,s=1.3 if w>1000 else 1.8)
def wm(): # 큰 세탁기 250 x 296 · 문 가운데 (125,178)
    seed(53); o=rc(18,284,40,14,'#3b4658',sw=3)+rc(192,284,40,14,'#3b4658',sw=3)+rc(2,4,246,284,'#eef3f5',sw=4)+f'<path d="M212 8H244V284H212Z" fill="#b9c8d1"/><path d="M12 270H244V284H12Z" fill="#c9d5dc"/>'
    o+=rc(2,4,246,284,'none',sw=4)+rc(10,12,230,52,'#3b4658',sw=3)+rc(20,20,54,36,'#e0e8ec',sw=2.6)+pa('M34 44H60','none',INK,4)+rc(88,20,92,36,'#0e2018',sw=2.8)+el(208,38,17,17,'#c9d5dc',w=3)+pa('M208 38L215 26','none',INK,4.4)
    for t in range(7): q=math.pi*(.75+t*.25); o+=f'<circle cx="{208+23*math.cos(q):.1f}" cy="{38+23*math.sin(q):.1f}" r="1.8" fill="#ffc93c"/>'
    o+=f'<ellipse cx="125" cy="184" rx="96" ry="96" fill="#8fa2ae" opacity=".55"/>'+el(125,178,94,94,'#c3cfd8',w=4)+f'<path d="M58 118A90 90 0 0 1 150 92" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'+el(125,178,78,78,'#10262e',w=3.6)
    for t in range(12): q=t*math.pi/6; o+=f'<circle cx="{125+56*math.cos(q):.1f}" cy="{178+56*math.sin(q):.1f}" r="4" fill="#1d3d48"/>'
    o+=pa('M22 238l14 -5l3 11l-14 5Z','#ffe56b',w=2)+pa('M214 96l20 5l-4 13l-19 -5Z','#fff',w=2)
    save('wm',250,300,o,4,4,4,3)
def led(n,w,h):
    seed(54); o=''
    for x in(w*.12,w*.88):
        for i in range(9): o+=el(x,-78+i*9.6,3.6 if i%2 else 2,5.8,'none',s=INK,w=4.4)+el(x,-78+i*9.6,3.6 if i%2 else 2,5.8,'none',s='#c9d3e2',w=2)
    o+=rc(0,0,w,h,'#4a3f66',sw=4)+pa(f'M8 8H{w-8}','none','#7d6fa6',3)+rc(13,13,w-26,h-26,'#130b24',sw=3.2)
    for x,y in((7,7),(w-7,7),(7,h-7),(w-7,h-7)): o+=nail(x,y)
    save(n,w,h,o,4,80,4,2)
def bk(n,w,h):
    seed(55); m=w/2
    o=pa(f'M4 10Q4 4 10 4H{w-10}Q{w-4} 4 {w-4} 10V{h-8}Q{w-4} {h-2} {w-10} {h-2}H10Q4 {h-2} 4 {h-8}Z','#6b2a6e',w=4)+pa(f'M12 {h-9}H{w-12}','none','#8f4a94',3)
    o+=pa(f'M14 12Q{m*.55} 0 {m} 14Q{w-m*.55} 0 {w-14} 12V{h-16}Q{w-m*.55} {h-26} {m} {h-12}Q{m*.55} {h-26} 14 {h-16}Z','#fff3d2',w=3)
    o+=f'<defs><linearGradient id="gt"><stop offset="0" stop-color="#8a5f2a" stop-opacity="0"/><stop offset=".5" stop-color="#8a5f2a" stop-opacity=".55"/><stop offset="1" stop-color="#8a5f2a" stop-opacity="0"/></linearGradient></defs><path d="M{m-34} 8Q{m-14} 8 {m} 14Q{m+14} 8 {m+34} 8V{h-20}Q{m+14} {h-18} {m} {h-12}Q{m-14} {h-18} {m-34} {h-20}Z" fill="url(#gt)" opacity=".6"/>'
    for x,y,r in((4,4,0),(w-4,4,90),(w-4,h-2,180),(4,h-2,270)): o+=g(pa('M0 0H22L0 22Z','#ffc93c',w=2.6),x,y,1,r)
    save(n,w,h,o,3,3,6,2)
def alb(): # 증류기 210 x 220
    seed(56); o='<ellipse cx="105" cy="214" rx="104" ry="8" fill="#0b0618" opacity=".4"/>'
    o+=pa('M30 212V176M96 212V176M24 176H102','none',INK,8)+pa('M30 212V176M96 212V176M24 176H102','none','#8a8fa8',3.6)+rc(48,190,32,22,'#5b5f78',sw=2.8)
    o+='<defs><clipPath id="fl"><path d="M52 60V92C22 104 14 124 14 140C14 164 34 176 64 176C94 176 114 164 114 140C114 124 106 104 76 92V60Z"/></clipPath></defs><path d="M52 60V92C22 104 14 124 14 140C14 164 34 176 64 176C94 176 114 164 114 140C114 124 106 104 76 92V60Z" fill="#dff0f5" opacity=".34"/><g clip-path="url(#fl)"><path d="M0 132Q30 124 64 132T130 132V190H0Z" fill="#52e0a0"/><path d="M0 132Q30 124 64 132T130 132v7Q98 146 64 139T0 139Z" fill="#fff" opacity=".4"/></g>'
    o+=pa('M52 60V92C22 104 14 124 14 140C14 164 34 176 64 176C94 176 114 164 114 140C114 124 106 104 76 92V60','none',w=3.4)+pa('M28 146Q24 124 44 112','none','#fff',5,'opacity=".7"')
    P='M46 62C40 26 92 10 116 30C130 42 120 58 138 60H172C188 60 188 76 172 76H146C130 76 130 92 146 92H172C186 92 188 104 180 112V132'
    o+=pa(P,'none',INK,17)+pa(P,'none','#c9793f',10.5)+pa(P,'none','#f0b27a',2.6,'opacity=".9"')+rc(42,56,44,12,'#c9793f',sw=2.8)
    o+=bottle(180,212,1.12,'#d81cf5',0,.55,False)
    save('alb',210,220,o,4,4,4,2.4)
def lab(): # 연금공방 건물 = 대장장이에서 모루 → 연금 제단
    t=open(D+'/a.py',encoding='utf-8').read(); q=t[t.index('def sm():'):t.index('def sg(')]
    i=q.index("    # 모루"); j=q.index("    o+=barrel(148",i)
    q=q[:i]+"""    o+=lampglow(88,362,66,'#ffd36b',.4,'al')+pa('M60 430L66 384H110L116 430Z','#6f6a88',w=3.2)+pa('M96 388L102 428','none','#4a4562',7,'opacity=".7"')+rc(46,372,84,14,'#8c88a6',sw=3)+pa('M54 377H122','none','#b9b5cf',3)+rc(54,420,68,11,'#8c88a6',sw=2.8)+el(88,404,10,10,'#4a3278',w=2.6)+pa('M88 397L94 407H82Z','#ff9df6',w=1.8)
"""+q[j:].replace("save('sm'","save('lab'")
    ns=dict(globals()); exec(q,ns); ns['sm']()
for m in('ph','pc'): lw(m)
ct('ct-ph',612,440); ct('ct-pc',1800,300); wm(); led('led-ph',388,214); led('led-pc',668,336); bk('bk-ph',396,232); bk('bk-pc',604,408); alb(); lab(); sg('sg-lab','연금공방','#5e4a8c',158,32)
json.dump(SC,open(OUT+'/list.json','w'))
