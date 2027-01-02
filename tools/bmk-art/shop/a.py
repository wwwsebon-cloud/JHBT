import json,sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))) # 새 건물과 가게 안 그림 (2026-12-30) · python tools/bmk-art/shop/in.py → node tools/bmk-art/render.js
from lib2 import *
B=open(ROOT+'/tools/bmk-art/art.py',encoding='utf-8').read().split('def alley_ph')[0].split('from lib import *')[1]
exec(B)
OUTL='#1e1230'
def coins(x,y,n): return ''.join(el(x,y-i*6,15,6,'#ffc93c' if i%2 else '#ffd84a',w=2.4) for i in range(n))
def ex(): # 환전소 372 x 404 (바닥 404)
    seed(21); o=''
    for x in(84,276): o+=pl(x,120,13,48,'#5a5670',2.8,0)
    o+=pa('M90 162L282 132M90 132L282 162','none',INK,5)+pa('M90 162L282 132M90 132L282 162','none','#77738f',2.4)
    o+=rc(34,6,304,126,'#4a3f66',sw=3.6)+rc(46,18,280,102,'#130b24',sw=3)
    for x,y in((40,12),(332,12),(40,126),(332,126)): o+=nail(x,y)
    o+=rc(14,176,344,228,'#3f7a6d',sw=3.6)
    for _ in range(30): x,y=R.uniform(36,320),R.uniform(196,384); o+=f'<path d="M{x:.0f} {y:.0f}q8 -4 16 0" fill="none" stroke="#2c5a50" stroke-width="2" opacity=".55"/>'
    for x in(14,338): o+=pl(x-3,172,22,232,'#6b3f2a')
    o+=pl(0,160,372,20,'#7a4a30')
    o+=g(rc(0,0,152,42,'#d8e6e2',sw=3)+txt(116,29,'세탁소',21,'#8fb0a8','none',0),180,190,1,-1.5)
    # 세탁기 창
    o+=rc(36,254,130,118,'#6b3f2a',sw=3)+rc(44,262,114,102,'#ffd98a',sw=2.6)+rc(60,270,82,94,'#e8eef2',sw=2.8)+f'<path d="M60 288H142" stroke="{INK}" stroke-width="2.4"/><circle cx="72" cy="279" r="3.6" fill="{INK}"/><circle cx="84" cy="279" r="3.6" fill="#e0352b"/><rect x="104" y="275" width="28" height="8" rx="2" fill="#52e0a0" stroke="{INK}" stroke-width="2"/>'+el(101,326,31,31,'#c3cfd8',w=2.8)+el(101,326,24,24,'#5ab4dc',w=2.6)
    o+=pl(28,370,146,13,'#9a5d30')
    # 창구
    o+=rc(188,250,150,124,'#6b3f2a',sw=3)+rc(197,258,132,116,'#ffcf6b',sw=2.6)+f'<path d="M197 300H329" stroke="#e8a53a" stroke-width="5" opacity=".7"/>'
    for x,c in((208,'#58b8ff'),(222,'#e0352b'),(300,'#52a06a'),(312,'#fff3d6')): o+=rc(x,280,11,18,c,sw=2,j=.5)
    x=180; w=166/7
    o+=''.join(pa(f'M{x+i*w:.1f} 238H{x+(i+1)*w:.1f}V262Q{x+(i+.5)*w:.1f} 276 {x+i*w:.1f} 262Z',['#e0a42e','#fff3d6'][i%2],w=2.6) for i in range(7))+pl(174,230,178,12,'#8a5129',2.8,0)
    o+=pl(178,368,170,16,'#b4703d')
    o+=pl(14,390,344,14,'#6b3f2a',2.6,0)
    save('ex',372,404,o,16,10,8,3)
def sm(): # 대장장이 392 x 430 (바닥 430)
    seed(22); o=g(bricks(0,0,38,150,['#8a4a58','#7d4250'],'#4a2638',20,12,'ch')+f'<rect width="38" height="150" fill="none" stroke="{INK}" stroke-width="3.2"/>'+pl(-7,-12,52,15,'#a35a63'),304,62)
    # 돌벽
    o+=stones(24,190,344,240,['#6c6a86','#77748f','#615f7c','#7e7a94'],'#38344f',42,'st')+f'<rect x="24" y="190" width="344" height="240" fill="none" stroke="{INK}" stroke-width="3.6"/>'
    # 마녀 모자 지붕
    H='M40 206C62 160 96 104 112 58C120 32 142 6 186 -2C214 -7 236 4 240 22C224 16 212 22 214 38C222 82 300 150 350 206Z'
    o+=f'<defs><clipPath id="hat"><path d="{H}"/></clipPath></defs><path d="{H}" fill="#55407e"/><g clip-path="url(#hat)">'
    r=0; y=-10
    while y<210:
        x=-20-R.uniform(0,30)
        while x<400: q=R.uniform(34,52); o+=pa(f'M{x:.0f} {y}H{x+q:.0f}V{y+20}Q{x+q/2:.0f} {y+32} {x:.0f} {y+20}Z',R.choice(['#5a4a86','#64539a','#50417a','#6d5aa6']),w=2.2); x+=q
        y+=24; r+=1
    o+=f'<path d="M230 0C240 60 320 140 370 210H300C250 150 214 100 206 40Z" fill="#1e1230" opacity=".22"/><path d="M30 160Q196 186 370 158V188Q196 216 20 190Z" fill="#b3283f" stroke="{INK}" stroke-width="3"/><path d="M40 166Q196 191 360 164" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/></g>'
    o+=f'<path d="{H}" fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    o+=rc(172,166,46,38,'#ffc93c',sw=3)+rc(183,176,24,18,'#b3283f',sw=2.6)
    o+=pa('M-4 212C40 190 100 200 196 202C292 200 352 190 396 212C404 226 380 232 340 230C250 226 142 226 52 230C12 232 -12 226 -4 212Z','#64539a',w=3.6)+pa('M10 213Q100 202 196 209T382 213','none','#8f7bd0',3)
    # 문 (바닥 812 → 430)
    d=pa('M214 812V672C214 612 354 612 354 672V812Z','#4a4562',w=3.4)+pa('M228 812V676C228 628 340 628 340 676V812Z','#6a1f77',w=3)
    d+='<defs>'+rad('fg',284,760,110,[(0,'#ff8af5',.95),(.6,'#d81cf5',.55),(1,'#d81cf5',0)])+'<clipPath id="ar"><path d="M230 811V676C230 630 338 630 338 676V811Z"/></clipPath></defs><g clip-path="url(#ar)"><rect x="220" y="620" width="130" height="192" fill="url(#fg)"/>'+pl(230,664,110,8,'#8a5129',2,0)+bottle(250,664,.42,'#52e0a0',0,.7)+bottle(276,664,.4,'#ffb629',1,.6)+bottle(304,664,.42,'#58b8ff',2,.7)+bottle(326,664,.4,'#ff6b6b',3,.7)+'</g>'
    for a in range(7):
        t=math.pi*(1-a/6); d+=g(rc(-13,-11,26,22,['#8c88a6','#9994b0'][a%2],sw=2.6),284+76*math.cos(t),672-54*math.sin(t),1,90-math.degrees(t))
    d+=rc(66,692,86,62,'#4a4562',sw=3)+rc(74,700,70,46,'#ff9df6',sw=2.6)+bottle(94,746,.46,'#52e0a0',0,.7)+bottle(124,746,.46,'#ffb629',2,.7)+rc(60,752,98,11,'#8a87a4')
    o+=g(d,-14,-382)
    # 모루
    o+=pl(66,402,44,28,'#8a5129',2.8,0)+pa('M36 372H142C140 384 128 388 112 388L108 398H116V406H60V398H68L64 388C50 388 40 382 36 372Z','#5b5f78',w=3.2)+pa('M48 377H130','none','#a3a8c4',3)
    o+=barrel(148,378,46,54)
    save('sm',392,430,o,14,24,8,3)
def sg(n,t,c,w,sz): seed(5+w); save(n,w,64,g(sign(0,0,w,54,t,c,sz),0,0),6,18,6,3)
def bg_ph():
    seed(31); o=sky(-100,512,-60,560)+moon(346,196,35)
    o+=city([(-96,250,56),(-40,300,40),(300,360,40),(338,330,46),(380,300,50),(424,350,50),(470,320,50)],560)
    o+=bricks(388,300,130,190,['#3f3560','#483c69','#392f58'],'#241d3e',34,16,'br')+pl(380,290,140,16,'#5a4f7e')+bricks(-104,230,112,260,['#4b2f56','#54345c','#432a50'],'#2b1b3a',34,16,'bl')+pl(-104,220,120,16,'#6a4a6e')
    # 윗길 · 옹벽
    o+=stones(-100,496,612,350,['#4d4668','#554d72','#453e60','#5b5378'],'#2a2342',48,'ow')+f'<rect x="-100" y="496" width="612" height="350" fill="#120a26" opacity=".28"/>'
    o+=rc(-104,462,620,36,'#5d5480',sw=3.2)
    x=-104
    while x<512: q=R.uniform(44,70); o+=rc(x+3,466,q-6,13,R.choice(['#6f6596','#7a70a2','#675d8c']),'none',0,.8); x+=q
    # 계단
    o+=f'<rect x="-14" y="470" width="98" height="372" fill="#241c3c"/>'
    n=11; h=372/n
    for i in range(n): y=470+i*h; o+=rc(-12,y,94,h*.36,'#8d83b4',sw=2.6,j=.8)+rc(-12,y+h*.36,94,h*.64,'#5a517d',sw=2.6,j=.8)
    o+=pl(82,458,13,386,'#4b4566',2.8,0)+pl(78,448,21,14,'#6a6290',2.8,0)+pl(-24,458,13,386,'#4b4566',2.8,0)
    o+=cobble(-100,512,836,1040)
    save('bg-ph',412,915,o+shade('ph',206,450,640,'#0a0620',.4),100,60,120,2)
def poster(x,y,r): return g(rc(-30,0,60,78,'#f2dfb4',sw=2.6)+txt(0,17,'현상수배',13,INK,'none',0)+pic('thief',-22,20,44)+pin(0,3,'#e0352b',4),x,y,1,r)
def bg_pc():
    seed(32); o=sky(-260,1540,-120,620)+moon(640,150,56)
    o+=city([(-250+i*92,R.uniform(250,350),R.uniform(56,86)) for i in range(20)],620)
    o+=bricks(-264,300,380,330,['#4b2f56','#54345c','#432a50'],'#2b1b3a',34,16,'bl')+pl(-264,290,390,16,'#6a4a6e')+bricks(1200,320,340,300,['#3f3560','#483c69','#392f58'],'#241d3e',34,16,'br')+pl(1190,310,350,16,'#5a4f7e')
    # 가운데 골목: 담 + 계단
    o+=bricks(470,404,360,220,['#3c3058','#443762','#352a50'],'#221a38',36,17,'bc')+pl(460,392,380,18,'#5a4f7e')
    o+=f'<path d="M566 624V470C566 428 714 428 714 470V624Z" fill="#17102c" stroke="{INK}" stroke-width="3.6"/>'
    for i in range(6): y=612-i*24; w=128-i*9; o+=rc(640-w/2,y,w,9,'#8d83b4',sw=2.4,j=.6)+rc(640-w/2,y-15,w,15,'#5a517d',sw=2.4,j=.6)
    o+='<path d="M590 470C596 446 684 446 690 470L676 478H604Z" fill="#ffcf6b" opacity=".3"/>'
    for a in range(9):
        t=math.pi*(1-a/8); o+=g(rc(-12,-10,24,20,['#6a6290','#776fa0'][a%2],sw=2.6),640+84*math.cos(t),478-52*math.sin(t),1,90-math.degrees(t))
    o+=poster(520,470,-4)+poster(766,474,5)
    o+=cobble(-260,1540,616,845)+'<path d="M1010 616H1126L1210 840H920Z" fill="#ff7bf0" opacity=".18"/><path d="M310 616H470L520 840H260Z" fill="#ffd36b" opacity=".12"/>'
    save('bg-pc',1280,720,o+shade('pc',640,400,920,'#0a0620',.4),260,120,120,1.25)
if __name__=='__main__':
    ex(); sm(); sg('sg-ex','환전소','#d0913f',164,36); sg('sg-sm','대장장이','#5e4a8c',158,32); bg_ph(); bg_pc()
    json.dump(SC,open(OUT+'/list.json','w'))
