"""암시장 그림 (icons/bmk): python tools/bmk-art/art.py → node tools/bmk-art/render.js [이름 …]
배경은 폰 412 × 915 (여백 좌우 100 · 위 60 · 아래 120) · PC 1280 × 720 (좌우 260 · 위아래 120) · 지후 그림 (spy · thief · witch) 은 게임 초상화의 흰 배경만 오린 것 (선은 그대로)"""
import json
from lib import *
PH=dict(px=100,pt=60,pb=120); PC=dict(px=260,pt=120,pb=120,s=1.25)
def rect(m,c): return f'<rect x="-100" y="-60" width="612" height="1095" fill="{c}"/>' if m=='ph' else f'<rect x="-260" y="-120" width="1800" height="960" fill="{c}"/>'
def shade(m,cx,cy,r,c,o): return f'<defs>{rad("vv",cx,cy,r,[(.4,c,0),(1,c,o)])}</defs>'+rect(m,'url(#vv)')
def sign(x,y,w,h,t,c,sz,r=0): return g(ln(24,-14,24,4,INK,4,1,.4)+ln(w-24,-14,w-24,4,INK,4,1,.4)+pl(0,0,w,h,c,3.4,0)+f'<rect x="7" y="7" width="{w-14}" height="{h-14}" rx="3" fill="none" stroke="#ffe2b0" stroke-width="2" opacity=".5"/>'+nail(11,11)+nail(w-11,11)+nail(11,h-11)+nail(w-11,h-11)+txt(w/2,h*.71,t,sz,'#fff3d6',INK,7),x,y,1,r)
def lant(x,y,i): return lampglow(x,y+16,50,'#ffd98a',.7,i)+f'<path d="M{x-10} {y+4}h20l4 26h-28z" fill="#ffe08a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M{x-13} {y+4}h26l-6 -9h-14z" fill="#4a2c36" stroke="{INK}" stroke-width="2.6"/><path d="M{x} {y-5}v-14" stroke="{INK}" stroke-width="3"/>'
SKY=['#141238','#1f1b4d','#30255f','#472f70','#64397a','#86487c']
def sky(x0,x1,y0,h):
    o=f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{-y0+2}" fill="{SKY[0]}"/>'
    for i,c in enumerate(SKY): o+=f'<rect x="{x0}" y="{i*h/6:.0f}" width="{x1-x0}" height="{h/6+2:.0f}" fill="{c}"/>'
    for _ in range(int((x1-x0)/9)): o+=f'<circle cx="{R.uniform(x0,x1):.0f}" cy="{R.uniform(y0,h*.45):.0f}" r="{R.uniform(.8,2):.1f}" fill="#fff" opacity="{R.uniform(.4,.95):.2f}"/>'
    return o
def city(L,by): return ''.join(f'<path d="M{x} {by}V{y}H{x+w}V{by}Z" fill="#2a2150"/>'+''.join(f'<rect x="{x+8+a*15}" y="{y+16+b*24}" width="7" height="10" fill="{R.choice(["#ffcf6b","#3a2f66","#3a2f66"])}"/>' for a in range(int(w/16)) for b in range(9)) for x,y,w in L)
def cobble(x0,x1,y0,y1):
    o=f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#3a3352"/>'; r=0; yy=y0+6
    while yy<y1:
        xx=x0-R.uniform(0,30)
        while xx<x1: q=R.uniform(34,56)*(.8+r*.06); o+=f'<rect x="{xx:.0f}" y="{yy}" width="{q-4:.0f}" height="15" rx="7" fill="{R.choice(["#544b72","#5d5480","#4b4368"])}"/><path d="M{xx+8:.0f} {yy+4}h{q*.4:.0f}" stroke="#fff" stroke-width="2" opacity=".12" stroke-linecap="round"/>'; xx+=q
        yy+=19; r+=1
    return o
def chim(): 
    o=bricks(318,120,34,150,['#8a4a58','#7d4250'],'#4a2638',20,12,'ch')+f'<rect x="318" y="120" width="34" height="150" fill="none" stroke="{INK}" stroke-width="3"/>'+pl(312,110,46,14,'#a35a63')
    for x,y,r,a in((336,94,11,.85),(350,74,15,.7),(340,48,20,.55),(362,20,26,.4)): o+=f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ff7bf0" opacity="{a}"/><circle cx="{x-r*.3}" cy="{y-r*.3}" r="{r*.4}" fill="#ffd0fa" opacity="{a}"/>'
    return o
def gable(): # x 14 ~ 398 · y 56 ~ 330
    o=sh([(206,76),(384,322),(28,322)],'#55407e',w=3.4)+'<defs><clipPath id="gb"><path d="M206 80L380 320H32Z"/></clipPath></defs><g clip-path="url(#gb)">'; x=28
    while x<384: q=R.uniform(26,36); o+=pl(x,70,q,256,R.choice(['#5b4587','#644c92','#523d7b']),2.2,.1); x+=q
    o+='</g>'
    for s in(-1,1):
        for i in range(8):
            t0=i/8; t1=(i+1)/8; ax=206+s*(t0*192); ay=62+t0*264; bx=206+s*(t1*192); by=62+t1*264; o+=sh([(ax,ay-6),(bx+s*4,by-6),(bx+s*2,by+17),(ax,ay+17)],['#9b3f58','#8a354d','#a84962'][i%3],w=2.6)
    o+='<circle cx="206" cy="196" r="58" fill="#3b2a5c" stroke="#1e1230" stroke-width="3.4"/><circle cx="206" cy="196" r="48" fill="#bfe0ff"/><defs><clipPath id="rw"><circle cx="206" cy="196" r="47"/></clipPath></defs><g clip-path="url(#rw)"><circle cx="206" cy="196" r="34" fill="#e9f5ff"/><path d="M150 130H176C184 170 178 215 158 250H150Z" fill="#b3283f" stroke="#1e1230" stroke-width="2.4"/><path d="M262 130H236C228 170 234 215 254 250H262Z" fill="#b3283f" stroke="#1e1230" stroke-width="2.4"/></g><circle cx="206" cy="196" r="48" fill="none" stroke="#1e1230" stroke-width="3"/>'
    return o+lampglow(206,196,120,'#bfe0ff',.45,'g1')
def gsign(): return sign(100,264,212,54,'룬 경매장','#a8374f',36,1)
def mid(): # 환전소 x 28 ~ 384 · y 318 ~ 566
    o=rc(40,330,332,226,'#3f7a6d',sw=3.4)
    for _ in range(26): x,y=R.uniform(56,350),R.uniform(344,540); o+=f'<path d="M{x:.0f} {y:.0f}q8 -4 16 0" fill="none" stroke="#2c5a50" stroke-width="2" opacity=".55"/>'
    for x in(40,358): o+=pl(x-4,326,20,234,'#6b3f2a')
    o+=pl(28,318,356,18,'#7a4a30')+pl(28,548,356,18,'#7a4a30')
    o+=g(rc(0,0,206,46,'#d8e6e2',sw=3)+txt(168,31,'세탁소',22,'#8fb0a8','none',0),154,346,1,-1.5)+sign(66,358,176,56,'환전소','#d0913f',38,-2)
    o+=rc(62,430,128,100,'#6b3f2a',sw=3)+rc(70,438,112,84,'#ffd98a',sw=2.6)+rc(214,432,140,118,'#6b3f2a',sw=3)+rc(222,440,124,110,'#ffcf6b',sw=2.6)
    o+=rc(84,452,56,70,'#e8eef2',sw=2.6)+el(112,492,20,20,'#8fd0ea')+pa('M96 494q8 -7 16 0t16 0','none','#fff',3)+f'<circle cx="94" cy="462" r="3" fill="{INK}"/><circle cx="104" cy="462" r="3" fill="#e0352b"/>'
    for i in range(3): o+=f'<path d="M72 {443+i*7}H180" stroke="#fff6dc" stroke-width="4.6"/><path d="M72 {446+i*7}H180" stroke="{INK}" stroke-width="1.3" opacity=".6"/>'
    return o+lant(332,386,'l1')
def base(): # 대장장이 x 32 ~ 380 · y 556 ~ 812
    o=stones(32,556,348,256,['#6c6a86','#77748f','#615f7c','#7e7a94'],'#38344f',42,'st')+f'<rect x="32" y="556" width="348" height="256" fill="none" stroke="{INK}" stroke-width="3.6"/>'
    o+=pa('M214 812V672C214 612 354 612 354 672V812Z','#4a4562',w=3.4)+pa('M228 812V676C228 628 340 628 340 676V812Z','#6a1f77',w=3)
    o+='<defs>'+rad('fg',284,760,110,[(0,'#ff8af5',.95),(.6,'#d81cf5',.55),(1,'#d81cf5',0)])+'<clipPath id="ar"><path d="M230 811V676C230 630 338 630 338 676V811Z"/></clipPath></defs><g clip-path="url(#ar)"><rect x="220" y="620" width="130" height="192" fill="url(#fg)"/>'+pl(230,664,110,8,'#8a5129',2,0)+bottle(250,664,.42,'#52e0a0',0,.7)+bottle(276,664,.4,'#ffb629',1,.6)+bottle(304,664,.42,'#58b8ff',2,.7)+bottle(326,664,.4,'#ff6b6b',3,.7)+'</g>'
    for a in range(7):
        t=math.pi*(1-a/6); o+=g(rc(-13,-11,26,22,['#8c88a6','#9994b0'][a%2],sw=2.6),284+76*math.cos(t),672-54*math.sin(t),1,90-math.degrees(t))
    o+=sign(52,596,156,58,'대장장이','#5e4a8c',33,-1)+rc(66,676,86,66,'#4a4562',sw=3)+rc(74,684,70,50,'#ff9df6',sw=2.6)+bottle(94,734,.5,'#52e0a0',0,.7)+bottle(124,734,.5,'#ffb629',2,.7)+rc(60,740,98,11,'#8a87a4')
    return o
def stuff():
    o=barrel(34,762,52,62)+pl(98,776,64,16,'#b97a42')+pl(98,792,64,16,'#a96c38')+pl(98,808,64,14,'#b97a42')
    return o+pa('M112 776C106 760 114 750 120 750L122 740L130 747H138L146 740L148 751C156 756 156 768 152 776Z','#2a1f3c',w=2.6)+'<circle cx="128" cy="757" r="3.2" fill="#ffe94a"/><circle cx="141" cy="757" r="3.2" fill="#ffe94a"/>'+pa('M152 772q16 2 14 -14','none','#2a1f3c',7)
def want(x,y,r=4): return g(rc(-19,0,38,48,'#f2dfb4',sw=2.4)+txt(0,14,'현상수배',8.5,INK,'none',0)+f'<circle cx="0" cy="28" r="9" fill="none" stroke="{INK}" stroke-width="2.2"/><path d="M-4 27v2M4 27v2" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>',x,y,1,r)
def street(x,y,h,i): return lampglow(x,y,110,'#ffd98a',.5,i)+pl(x-6,y+20,12,h,'#4b4566',2.6,0)+f'<path d="M{x-14} {y-12}h28l5 34h-38z" fill="#ffe08a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M{x-19} {y-12}h38l-9 -13h-20z" fill="#3a3452" stroke="{INK}" stroke-width="2.8" stroke-linejoin="round"/>'
def alley_ph():
    seed(5); o=sky(-100,512,-60,648)+moon(70,128,31)+cloud(96,152,.62,'#3a2f6b')+cloud(356,96,.5,'#2c2759')
    o+=city([(-96,310,56),(-40,350,40),(-6,330,60),(40,300,44),(330,290,46),(366,340,60),(424,300,50),(470,350,50)],700)
    o+=bricks(-104,392,154,450,['#4b2f56','#54345c','#432a50'],'#2b1b3a',34,16,'bl')+bricks(364,356,154,490,['#3f3560','#483c69','#392f58'],'#241d3e',34,16,'br')+pl(-104,384,162,14,'#6a4a6e')+pl(356,348,166,14,'#5a4f7e')
    o+=cobble(-100,512,806,1040)+chim()+base()+mid()+gable()+gsign()+stuff()+want(390,560)+street(14,520,284,'l3')+'<path d="M232 812H336L420 1035H100Z" fill="#ff7bf0" opacity=".2"/>'
    save('alley-ph',412,915,o+shade('ph',206,470,620,'#0a0620',.42),**PH)
def alley_pc(ban=False):
    seed(6); o=sky(-260,1540,-120,620)+moon(196,112,40)+cloud(236,142,.9,'#3a2f6b')+cloud(1080,86,.8,'#2c2759')+cloud(420,60,.6,'#241f52')
    o+=city([(-250+i*92,R.uniform(230,330),R.uniform(56,86)) for i in range(20)],620)
    o+=bricks(-264,262,376,360,['#4b2f56','#54345c','#432a50'],'#2b1b3a',34,16,'bl')+pl(-264,252,386,16,'#6a4a6e')+bricks(1236,300,310,320,['#3f3560','#483c69','#392f58'],'#241d3e',34,16,'br')+pl(1226,290,320,16,'#5a4f7e')
    o+=cobble(-260,1540,606,845)
    # 대장장이 (오른쪽)
    o+=g(chim(),500,96,1.05)
    o+=''.join(sh([(862+52*(1-(r)/3)+(x)*(384-104*(1-r/3))/7,222+r*36),(862+52*(1-r/3)+(x+1)*(384-104*(1-r/3))/7,222+r*36),(862+52*(1-(r+1)/3)+(x+1)*(384-104*(1-(r+1)/3))/7,262+r*36),(862+52*(1-(r+1)/3)+x*(384-104*(1-(r+1)/3))/7,262+r*36)],['#5a4a86','#64539a','#50417a'][(x+r)%3],w=2.4) for r in range(3) for x in range(7))
    o+=g(base(),846,-287,1.1)
    # 환전소 (왼쪽)
    o+=pa('M250 330V262M222 286L250 262L278 286M232 270H268','none',INK,4)+el(300,300,26,15,'#c9d3e2',w=3)+pa('M300 300L318 280','none',INK,3)+pl(292,306,16,26,'#6d7688',2.4,0)
    o+=pl(100,322,430,20,'#7a4a30')+g(mid(),84,-28,1.12)
    # 경매장 (가운데)
    o+=bricks(448,386,384,220,['#6d4668','#784e72','#633f5f'],'#3a2440',38,18,'bc')+f'<rect x="448" y="386" width="384" height="220" fill="none" stroke="{INK}" stroke-width="3.6"/>'
    o+=rc(566,438,148,168,'#6b3f2a',sw=3.4)+rc(576,448,64,158,'#a8374f',sw=2.8)+rc(640,448,64,158,'#97304a',sw=2.8)+''.join(rc(586+i*64,462+j*70,44,56,'#8a2a42',sw=2.2) for i in(0,1) for j in(0,1))+el(632,532,5,5,'#ffc93c',w=2.2)+el(648,532,5,5,'#ffc93c',w=2.2)+pa('M556 440H724L742 414H538Z','#c98f3a',w=3.2)+lant(520,450,'c1')+lant(760,450,'c2')+want(486,512,-3)+want(800,518,5)
    o+=g(gable()+gsign(),393,-10,1.2)
    o+=g(stuff(),900,-214)+street(420,392,196,'s1')+street(1262,392,196,'s2')+'<path d="M1100 606H1216L1300 840H1010Z" fill="#ff7bf0" opacity=".2"/><path d="M570 606H710L790 840H490Z" fill="#ffd36b" opacity=".12"/>'
    if ban: o+=pic('thief',560,130,160)+f'<svg x="333" y="465" width="138" height="123" viewBox="0 0 138 123">{pic("spy",9,5,118)}</svg>'+pic('witch',1100,462,118); save('ban',1190,560,g(o,-96,-60),s=.68); return
    save('alley-pc',1280,720,o+shade('pc',640,380,900,'#0a0620',.42),**PC)
def paper(m):
    x0,x1,y1=(-100,512,1035) if m=='ph' else(-260,1540,840); o=rect(m,'#2f6358')
    for i in range(int((x1-x0)/24)+1): o+=f'<rect x="{x0+i*24}" y="-120" width="12" height="{y1+120}" fill="#2a5a50"/>'
    for r in range(int(y1/40)):
        for c in range(int((x1-x0)/48)+1): o+=f'<path d="M{x0+c*48+6+(24 if r%2 else 0)} {r*40+20}l6 -9l6 9l-6 9z" fill="#3f7a6b" opacity=".7"/>'
    return o+g(ceil(x1-x0,34).replace('#1c0d04','#0b1a16'),x0)+f'<rect x="{x0}" y="-120" width="{x1-x0}" height="122" fill="#241433"/>'
def cab(x,y): 
    o=rc(x,y,140,196,'#6d7688',sw=3.2)
    for q in range(3): o+=rc(x+10,y+10+q*62,120,54,'#828ca0',sw=2.6)+rc(x+52,y+28+q*62,36,12,'#f4ecd2',sw=2)+pa(f'M{x+58} {y+52+q*62}h24',w=5)
    return o
def exch():
    seed(8); save('exch-ph',412,915,paper('ph')+cab(258,452)+lampglow(206,40,470,'#ffe3a0',.42,'a')+shade('ph',206,220,640,'#07140f',.66),**PH)
    o=paper('pc')+cab(1090,344)+cab(1240,344)
    # 비밀 금고
    o+=rc(-190,300,200,240,'#6d7688',sw=3.4)+rc(-176,314,172,212,'#828ca0',sw=2.8)+el(-90,420,44,44,'#5b6478',w=3.4)+pa('M-90 382V458M-128 420H-52','none','#c9d3e2',7)+el(-90,420,12,12,'#ffc93c')
    save('exch-pc',1280,720,o+lampglow(640,40,800,'#ffe3a0',.42,'a')+shade('pc',640,260,900,'#07140f',.66),**PC)
    for n,w,h in(('cnt-ph',612,460),('cnt-pc',1800,340)):
        seed(3); save(n,w,h,wall(-4,26,w+8,h,['#5a3328','#63392c','#512d23'],52,72)+f'<rect y="26" width="{w}" height="16" fill="#120608" opacity=".45"/>'+pl(-6,0,w+12,30,'#a8653f',3.2,.1)+f'<defs>{lin("cs",0,30,0,h,[(0,"#0b0618",0),(1,"#0b0618",.5)])}</defs><rect y="30" width="{w}" height="{h}" fill="url(#cs)"/>',s=1.5 if w>1000 else 2)
def cork(n,w,h):
    seed(12); o=pl(0,0,w,h,'#7a4a30',3.4,0)+f'<rect x="12" y="12" width="{w-24}" height="{h-24}" fill="#c99058" stroke="{INK}" stroke-width="2.6"/>'
    for _ in range(int(w*h/320)): o+=f'<circle cx="{R.uniform(16,w-16):.0f}" cy="{R.uniform(16,h-16):.0f}" r="{R.uniform(.7,2):.1f}" fill="{R.choice(["#a86f3c","#e0b07a","#93602f"])}" opacity=".7"/>'
    save(n,w,h,o+f'<path d="M12 12H{w-12}V24H24V{h-12}H12Z" fill="#3a1d0c" opacity=".3"/>',2,2,2)
def attic(m):
    seed(21); x0,x1,y1=(-100,512,1035) if m=='ph' else(-260,1540,840); wx,fy=(206,540) if m=='ph' else(400,520); o=''; x=x0
    while x<x1: q=R.uniform(36,50); o+=pl(x-2,-120,q+2,fy+140,R.choice(['#43366e','#4b3d79','#3d3165']),2.4,.25).replace('#ffe2b0','#a99be8').replace('#2a1508','#140c2c'); x+=q
    w='<circle cx="206" cy="196" r="136" fill="#6b4a8c" stroke="#1e1230" stroke-width="3.4"/><circle cx="206" cy="196" r="124" fill="#573a78" stroke="#1e1230" stroke-width="2"/><defs><clipPath id="w"><circle cx="206" cy="196" r="113"/></clipPath></defs><g clip-path="url(#w)">'
    for i,c in enumerate(['#17205a','#223079','#304597','#4461b4']): w+=f'<rect x="80" y="{80+i*58}" width="260" height="60" fill="{c}"/>'
    for _ in range(26): w+=f'<circle cx="{R.uniform(96,316):.0f}" cy="{R.uniform(84,250):.0f}" r="{R.uniform(1,2.2):.1f}" fill="#fff" opacity=".85"/>'
    w+=moon(206,186,72,'#fff7d8')+cloud(142,232,.9,'#5b78c6',.95)+cloud(290,252,1,'#6d8ad4',.95)+cloud(276,140,.5,'#4461b4',.9)+'<path d="M80 312V276H112L128 258L146 276H176V268H200V282H236L262 256L288 282H340V312Z" fill="#121840"/></g><circle cx="206" cy="196" r="113" fill="none" stroke="#1e1230" stroke-width="3"/>'+pl(201,84,10,226,'#6b4a8c',2.6,0)+pl(94,192,224,10,'#6b4a8c',2.6,0)
    o+=g(w,wx-206,0 if m=='ph' else 14)
    half=206 if m=='ph' else 640
    for s in(-1,1):
        X=lambda v: half+s*(v+half-206); E=520 if m=='ph' else 480; o+=sh([(X(-90 if m=='pc' else 30),-10),(X(-50 if m=='pc' else 66),-10),(X(236),196),(X(236),248)],'#5c3d5a',w=3.2)
        o+=pa(f'M{X(96)} 46C{X(120)} 180 {X(130)} 280 {X(168)} 352C{X(150)} 420 {X(150)} 480 {X(146)} {fy+8}H{X(E)}V46Z','#b02842',w=3.2)
        for a in(0,48,96,144,192,240): 
            if m=='ph' and a>96: continue
            o+=pa(f'M{X(118+a)} 56C{X(134+a)} 190 {X(150+a*1.02)} 280 {X(172+a)} 346M{X(168+a)} 366C{X(160+a)} 430 {X(160+a)} 480 {X(158+a)} {fy+2}','none','#7d1730',4)
        o+=pa(f'M{X(110)} 60C{X(130)} 180 {X(146)} 270 {X(172)} 336','none','#e2566d',3,'opacity=".7"')+pa(f'M{X(158)} 344L{X(E)} {330-(E-214)*.25:.0f}V{360-(E-214)*.25:.0f}L{X(164)} 370Z','#ffc93c',w=2.8)+pa(f'M{X(166)} 368l{-s*4} 30h{s*14}l{-s*2} -30Z','#ffc93c',w=2.4)
    o+=pl(x0-6,30,x1-x0+12,20,'#c98f3a',3.2,0)+''.join(el(x0+12+i*48.5,54,6,6,'#ffd75c',w=2.2) for i in range(int((x1-x0)/48.5)+1))
    o+=wall(x0-4,fy+8,x1-x0+8,y1-fy,['#4a2f4e','#533657','#432a47'],54,80)+f'<rect x="{x0}" y="{fy+20}" width="{x1-x0}" height="20" fill="#0b0618" opacity=".4"/>'+pl(x0-6,fy,x1-x0+12,22,'#8a5a5a',3.2,0)
    o+=f'<defs>{lin("mb",206,120,206,fy+20,[(0,"#dfeaff",0),(.4,"#dfeaff",.34),(1,"#dfeaff",.03)])}</defs>'+g(f'<path d="M150 150H262L372 {fy+20}H70Z" fill="url(#mb)"/>'+''.join(f'<circle cx="{R.uniform(120,300):.0f}" cy="{R.uniform(300,fy):.0f}" r="{R.uniform(1,2.4):.1f}" fill="#fff" opacity="{R.uniform(.25,.7):.2f}"/>' for _ in range(22)),wx-206)
    if m=='ph': save('attic-ph',412,915,o+shade(m,206,260,640,'#0a0620',.6),**PH)
    else: save('attic-pc',1280,720,o+shade(m,640,280,900,'#0a0620',.6),**PC)
def arch(cx,by):
    o=pa(f'M{cx-110} {by}V210C{cx-110} 70 {cx+110} 70 {cx+110} 210V{by}Z','#332a48',w=3.4)+f'<defs>{rad("nk",cx,300,240,[(0,"#c65be0",.6),(1,"#c65be0",0)])}</defs><path d="M{cx-108} {by-2}V210C{cx-108} 72 {cx+108} 72 {cx+108} 210V{by-2}Z" fill="url(#nk)"/>'
    for a in range(11): t=math.pi*(1-a/10); o+=g(rc(-17,-14,34,28,['#857f9c','#918ba8','#7a7492'][a%3],sw=2.8),cx+122*math.cos(t),196-112*math.sin(t),1,90-math.degrees(t))
    for y in range(212,by,34):
        for X in(cx-122,cx+122): o+=rc(X-14,y,28,31,R.choice(['#857f9c','#918ba8','#7a7492']),sw=2.8)
    return o
def herb(x,c,L): return pa(f'M{x} 36V{36+L*.4}',w=2.4)+''.join(pa(f'M{x} {36+L*.4}q{d} {L*.3} {d*1.5:.0f} {L*.62}','none',INK,9)+pa(f'M{x} {36+L*.4}q{d} {L*.3} {d*1.5:.0f} {L*.62}','none',c,5) for d in(-12,-4,5,13))+el(x,36+L*.42,8,5,'#e0b070',w=2.2)
PO=['#52e0a0','#ffb629','#ff5f7a','#58b8ff','#e85bf5','#ff8a3c','#8f7bff','#ffe04a']
def shf(x,y,w,xs):
    q=f'<rect x="{x+4}" y="{y+13}" width="{w-8}" height="11" fill="#0b0618" opacity=".4"/>'+''.join(bottle(a,y,R.uniform(.56,.68),PO[(i*3+int(y))%8],(i+int(y/9))%4,R.uniform(.5,.85)) for i,a in enumerate(xs))
    return q+pl(x,y,w,13,'#a8653f',2.8,0)+pa(f'M{x+10} {y+13}v14l12 -14M{x+w-10} {y+13}v14l-12 -14','none',INK,3.4)
def skull(x,y): return g(rc(-11,-18,22,18,'#f1ead8',sw=2.4,j=.6)+f'<circle cx="-4" cy="-10" r="3" fill="{INK}"/><circle cx="4" cy="-10" r="3" fill="{INK}"/>',x,y,.9)
def work(n,m,cx,table):
    seed(31); x0,x1,y1=(-100,512,1035) if m=='ph' else(-260,1540,840); o=stones(x0,-120,x1-x0,y1+120,['#5b5570','#645e7a','#524c67','#6a6480'],'#2d273e',52,'s')+arch(cx,560)+g(ceil(x1-x0,30),x0)+f'<rect x="{x0}" y="-120" width="{x1-x0}" height="122" fill="#1b1428"/>'
    if m=='ph':
        o+=herb(40,'#5f9a52',66)+herb(74,'#c98f55',44)+herb(346,'#5f9a52',50)+herb(380,'#b9529a',70)+herb(-40,'#b9529a',60)+herb(452,'#5f9a52',60)
        o+=shf(-104,178,186,[-84,-52,-20,12,40,66])+shf(-104,274,186,[-76,-44,-14,16,48])+shf(330,164,186,[346,374,400,430,460,490])+shf(330,268,186,[350,380,430,464])+skull(404,268)
        C=[(20,372,34),(392,366,26)]; o+=pl(-104,372,170,12,'#a8653f',2.8,0)+pl(350,366,166,12,'#a8653f',2.8,0)
    elif table:
        o+=''.join(herb(x,c,L) for x,c,L in((60,'#5f9a52',70),(110,'#c98f55',50),(470,'#5f9a52',60),(-60,'#b9529a',60),(1240,'#b9529a',70),(1300,'#5f9a52',54)))+shf(-264,190,410,[-240,-206,-170,-130,-90,-50,-10,26,64,104])+shf(-264,300,410,[-230,-190,-150,-100,-60,-20,20,60,110])+shf(430,170,120,[456,490,524])+shf(430,280,120,[460,500])+skull(528,280)+shf(1200,210,340,[1226,1262,1300,1340,1380,1430,1480])+shf(1200,330,340,[1230,1270,1310,1360,1410,1460])
        C=[(60,430,34),(490,410,28),(1240,460,34)]; o+=pl(-264,430,400,12,'#a8653f',2.8,0)+pl(430,410,120,12,'#a8653f',2.8,0)+pl(1200,460,340,12,'#a8653f',2.8,0)
    else:
        o+=''.join(herb(x,PO[0] if i%2 else '#b9529a',R.uniform(46,76)) for i,x in enumerate((60,120,300,360,900,960,1150,1220,-80,1360)))
        for y in(180,300): o+=shf(-264,y,730,[-240+i*47 for i in range(15)])+shf(812,y,730,[840+i*47 for i in range(15)])
        C=[(90,430,34),(400,430,26),(880,430,28),(1190,430,34)]; o+=pl(-264,430,730,12,'#a8653f',2.8,0)+pl(812,430,730,12,'#a8653f',2.8,0)
    for i,(x,y,h) in enumerate(C): o+=candle(x,y,.9,h)+lampglow(x,y-46,90,'#ffb629',.45,f'k{i}')
    if table: seed(9); ty=650 if m=='ph' else 560; o+=wall(x0-4,ty,x1-x0+8,y1-ty,['#6d4032','#76473a','#63392d'],60,90)+f'<rect x="{x0}" y="{ty+6}" width="{x1-x0}" height="18" fill="#0b0618" opacity=".42"/>'
    if m=='ph': save(n,412,915,o+shade(m,206,290,640,'#0a0418',.62),**PH)
    else: save(n,1280,720,o+shade(m,640,300,900,'#0a0418',.62),**PC)
def cauld():
    seed(17); o=''
    for x,h,c in((90,96,'#ff7a1f'),(140,124,'#ffa62b'),(230,110,'#ff7a1f'),(310,128,'#ffa62b'),(366,96,'#ff7a1f')): o+=pa(f'M{x-34} 420C{x-46} {420-h*.5} {x-10} {420-h*.55} {x} {420-h}C{x+14} {420-h*.6} {x+44} {420-h*.45} {x+34} 420Z',c,w=3)
    o+=el(74,392,20,18,'#3a3148')+el(388,392,20,18,'#3a3148')+pa('M36 74C-8 170 4 330 92 382H368C456 330 468 170 424 74Z','#2b2539',w=4)+pa('M44 96C14 180 22 300 96 360C60 280 58 170 72 96Z','#4a4260','none',0)+pa('M400 110C430 200 416 300 352 362','none','#17121f',12,'opacity=".7"')
    o+=pa('M12 186C120 220 340 220 448 186L452 268C340 304 120 304 8 268Z','#5b5570',w=3.6)+pa('M14 194C120 228 340 228 446 194','none','#8d86a8',4,'opacity=".8"')+el(230,74,212,40,'#3a3250',w=4)+el(230,70,190,29,'#d81cf5',w=3)+'<path d="M48 66C100 46 350 44 412 66C360 54 110 54 48 66Z" fill="#ffb3fa" opacity=".8"/>'
    for x,y,r in((120,72,15),(168,80,9),(262,66,18),(330,76,12),(300,84,7),(206,62,7)): o+=el(x,y,r,r*.8,'#f36bff',w=2.4)+f'<circle cx="{x-r*.35}" cy="{y-r*.3}" r="{r*.25}" fill="#fff" opacity=".9"/>'
    save('cauld',460,420,o)
# ═══ 소품
GB=lambda x,y,k=1: g(sh([(0,0),(34,0),(41,13),(-7,13)],'#ffd84a',w=2.4,j=.4)+sh([(0,0),(34,0),(31,-7),(4,-7)],'#ffeb94',w=2.4,j=.4),x,y,k)
def case(k):
    o='<ellipse cx="106" cy="166" rx="106" ry="9" fill="#0b0618" opacity=".45"/>'+pa('M14 84L8 10Q8 2 18 2H194Q204 2 204 10L198 84Z','#3b2a44',w=3.4)+pa('M22 78L17 14H195L190 78Z','#a83a4c',w=2.6)
    if k==0: o+=pa('M17 14Q50 30 60 14M17 40Q40 34 44 14','none','#fff',1.6,'opacity=".6"')
    o+=pa('M4 88H208L200 160Q200 164 194 164H18Q12 164 12 160Z','#4a3556',w=3.4)+pa('M4 88H208L206 102H6Z','#7d2233',w=2.6)
    for x,y in [(),((22,88),(66,88),(110,88)),((20,86),(62,86),(104,86),(146,86),(40,70),(84,70),(126,70),(62,54),(104,54),(84,38))][k]: o+=GB(x,y)
    return o+rc(30,108,22,16,'#ffc93c',sw=2.4,j=.4)+rc(160,108,22,16,'#ffc93c',sw=2.4,j=.4)+pa('M86 112V106Q86 102 90 102H122Q126 102 126 106V112','none',INK,8)+pa('M86 112V106Q86 102 90 102H122Q126 102 126 106V112','none','#ffc93c',3.4)+'<path d="M20 118V152" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".18"/>'
def props():
    seed(40)
    for k in range(3): save(f'case{k}',212,178,case(k),4,4)
    save('gold',190,70,''.join(GB(x,y,1.05) for x,y in((12,50),(56,50),(134,50),(34,34))),2)
    save('crown',190,100,g(sh([(150,40),(120,-130),(230,-50),(310,-170),(380,-56),(500,-150),(486,30)],'#ffd21f',w=13,j=4)+''.join(f'<circle cx="{x}" cy="{y}" r="17" fill="{q}" stroke="{INK}" stroke-width="8"/>' for x,y,q in((222,-8,'#e0352b'),(316,-14,'#58b8ff'),(414,-14,'#52e0a0'))),0,60,.31))
    S=sh([(150,282),(300,268),(292,366),(168,374)],'#1a1524',w=8,j=4)+sh([(340,262),(490,246),(484,338),(356,352)],'#1a1524',w=8,j=4)+pa('M140 290L500 252','none',INK,18)+'<path d="M176 300l40 -4l-14 46M366 284l36 -4l-12 40" fill="#fff" opacity=".35"/>'+pa('M176 530Q290 720 404 546','none',INK,40)+pa('M176 530Q290 720 404 546','none','#ffd21f',22,'stroke-dasharray="26 10"')+f'<circle cx="292" cy="668" r="46" fill="#ffd21f" stroke="{INK}" stroke-width="12"/><path d="M292 640v56M270 668h44" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
    save('spyup',572,964,pic('spy',0,0,572)+sh([(150,40),(120,-130),(230,-50),(310,-170),(380,-56),(500,-150),(486,30)],'#ffd21f',w=13,j=4)+''.join(f'<circle cx="{x}" cy="{y}" r="17" fill="{q}" stroke="{INK}" stroke-width="8"/>' for x,y,q in((222,-8,'#e0352b'),(316,-14,'#58b8ff'),(414,-14,'#52e0a0')))+S,0,180,-180,s=1)
    save('pouch',150,150,g(pa('M-26 -40C-60 -18 -66 40 -38 52H38C66 40 60 -18 26 -40Z','#b9763f',w=3.6)+pa('M-30 -44L-22 -66L-8 -56L4 -70L14 -56L28 -64L30 -44Z','#d08c4a',w=3.4)+pa('M-30 -42H30','none','#e0352b',7)+f'<circle cx="0" cy="8" r="22" fill="#ffd21f" stroke="{INK}" stroke-width="3"/><circle cx="0" cy="8" r="13" fill="none" stroke="#c98f00" stroke-width="3"/>',75,85,1.05))
    st=sh([(-34,-30),(-18,-46),(20,-46),(36,-28),(38,26),(20,44),(-22,44),(-37,24)],'#ffc21a',w=3.4,j=1)+pa('M-28 -28L-16 -40H18L30 -26L31 22L17 37H-19L-31 21Z','#ffdf6e','#d48d00',2.4)+'<path d="M-26 -22l10 -11" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
    save('stone',84,98,g(st,42,49),s=4)
    o='<ellipse cx="66" cy="262" rx="66" ry="10" fill="#0b0618" opacity=".45"/>'+pl(8,238,116,20,'#8a86a8',3.2,0).replace('#2a1508','#4a4668')+rc(22,150,88,90,'#a29ec0',sw=3.2)+''.join(pa(f'M{x} 160V230','none','#7a7698',5) for x in(38,56,76,94))+pl(10,136,112,18,'#b8b4d2',3.2,0).replace('#2a1508','#6a668a')+pa('M20 136C14 122 26 116 66 118C106 116 118 122 112 136Z','#b3283f',w=3)+el(18,134,5,5,'#ffc93c',w=2)+el(114,134,5,5,'#ffc93c',w=2)
    save('ped',132,274,o+lampglow(66,72,66,'#ffe27a',.75,'rg'),4,12)
    save('dome',132,140,pa('M14 126V54C14 -8 118 -8 118 54V126Z','#dff0ff',w=3,ex='fill-opacity=".16"')+'<path d="M26 104V56C27 34 38 22 50 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/><path d="M106 60V84" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>'+el(66,2,7,7,'#ffc93c',w=2.6),4,12)
    for i,c in enumerate(('#d08c4a','#a87bd8','#e0b03a','#5aa7dc','#e0352b','#58b06a')): save(f'pad{i}',84,136,pl(35,74,14,58,'#9a5d30',2.8,0)+el(42,42,39,39,c,w=3.4)+el(42,42,30,30,'#fff',w=2.6)+'<path d="M12 32Q18 14 36 9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>',s=3)
    save('seal',62,62,g(pa('M29 3C38 0 42 8 48 11C57 15 53 24 55 30C56 39 48 42 45 48C39 56 31 52 26 55C17 56 14 48 9 44C1 39 5 31 3 25C2 16 11 14 14 9C18 2 24 5 29 3Z','#c9243a',w=3)+'<circle cx="29" cy="29" r="17" fill="none" stroke="#8c1226" stroke-width="3"/>'+pa('M20 34H38M23 34V20H35V34','none','#fff3d6',3.6),2,2),s=3)
    save('jc',48,48,'<path d="M24 3C37 2 46 11 45 24C45 37 36 45 24 45C11 46 3 37 3 24C2 11 11 3 24 3Z" fill="#c22a48" stroke="#1e1230" stroke-width="3.4"/><circle cx="24" cy="24" r="14.5" fill="none" stroke="#ffd0a8" stroke-width="2.4" stroke-dasharray="4 3.4"/><path d="M18 18v5M30 17v5M17 28C20 34 29 34 31 27" fill="none" stroke="#fff3d6" stroke-width="3.4" stroke-linecap="round"/>',s=4)
    for n,f,f2,s,q in(('c1','#ffd21f','#ffec8a','#7a4a00','M22 42C27 53 44 53 49 41'),('c0','#85829a','#a9a6bd','#34314a','M23 50C30 42 42 42 49 50')): save(n,72,72,f'<path d="M36 3C56 2 70 17 69 36C69 57 55 69 36 69C15 70 3 55 3 36C2 16 17 3 36 3Z" fill="{f}" stroke="#1e1230" stroke-width="4"/><circle cx="36" cy="36" r="25" fill="none" stroke="{f2}" stroke-width="4"/><path d="M14 24Q20 13 32 10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M26 24v8M46 23v8{q}" fill="none" stroke="{s}" stroke-width="5.4" stroke-linecap="round"/>',s=3)
    for i,(c,fl) in enumerate((('#ffc21a',.26),('#3fce86',.95),('#58a8f0',.5),('#a04be0',.26))): save(f'btl{i}',94,122,'<ellipse cx="47" cy="113" rx="42" ry="7" fill="#0b0618" opacity=".5"/>'+bottle(47,111,1.6,c,0,fl),s=2)
    o='<ellipse cx="200" cy="282" rx="198" ry="12" fill="#0b0618" opacity=".5"/>'+pa('M2 18Q0 8 12 8H388Q400 8 398 18L402 272Q402 282 392 282H8Q-2 282 -2 272Z','#6b2a5c',w=3.6)+pa('M0 8h24l-24 26Z','#ffc93c',w=2.4)+pa('M400 8h-24l24 26Z','#ffc93c',w=2.4)+pa('M12 14Q106 -2 200 16Q294 -2 388 14V262Q294 250 200 268Q106 250 12 262Z','#e6cf9d',w=2.8)+pa('M16 10Q106 -8 200 10Q294 -8 384 10V256Q294 244 200 261Q106 244 16 256Z','#fdf1d2',w=2.8)
    save('book',400,294,o+f'<defs>{lin("gt",170,0,230,0,[(0,"#8a5a2a",0),(.5,"#8a5a2a",.5),(1,"#8a5a2a",0)])}</defs><path d="M170 6Q186 6 200 10Q214 6 230 6V254Q214 256 200 261Q186 256 170 254Z" fill="url(#gt)"/>',6,4)
    save('sign',280,130,pa('M44 0V44M236 0V44',w=5)+pa('M44 0V44M236 0V44','none','#9a97b0',2)+pl(0,40,280,88,'#c98a4b',3.6,0)+'<rect x="9" y="49" width="262" height="70" rx="3" fill="none" stroke="#ffe2b0" stroke-width="2.4" opacity=".55"/>'+nail(14,54)+nail(266,54)+nail(14,114)+nail(266,114),3)
    save('tray',388,152,rc(0,0,388,152,'#2c161c',sw=3.4)+'<rect x="8" y="8" width="372" height="136" rx="4" fill="#451f2a" stroke="#6d3342" stroke-width="2"/>',3,3,3)
if __name__=='__main__':
    alley_ph(); alley_pc(); alley_pc(True); exch(); cork('cork-ph',380,352); cork('cork-pc',700,400); attic('ph'); attic('pc'); work('work-ph','ph',206,1); work('work2-ph','ph',206,0); work('work-pc','pc',290,1); work('work2-pc','pc',640,0); cauld(); props()
    json.dump(SC,open(OUT+'/list.json','w'))
