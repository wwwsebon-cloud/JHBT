"""신년 이벤트 그림 (icons/ny): python tools/newyear/art/art.py → node tools/newyear/art/render.js [이름 …] · 폰 412 × 915 (좌우 160, 위아래 60 더) · PC 1280 × 720 (좌우 170, 위아래 90 더) · 달은 m1 ~ m15 로 따로"""
import os,math,json
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=HERE+'/../../bmk-art/lib.py'
exec(open(LIB,encoding='utf-8').read().replace("os.path.abspath(__file__)","os.path.abspath(LIB)").replace("os.makedirs(OUT,exist_ok=True)","None"))
OUT=os.path.join(HERE,'out'); os.makedirs(OUT,exist_ok=True); SC={}
INK='#1b1a3a'; BR='#36200f'
def rc(x,y,w,h,f,s=None,sw=2.6,j=1.4): return sh([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],f,s or INK,sw,j)
def P(d,f='none',w=2.6,s=None,ex=''): return pa(d,f,s or INK,w,ex)
def E(cx,cy,rx,ry,f,w=2.6,s=None,ex=''): return el(cx,cy,rx,ry,f,s or INK,w,ex)
W,H=412,915; X=160; T0=-70; B0=985
SKY=['#141544','#1b2160','#25337f','#32509e','#4a78bb','#7fa8d2']
def sky(y0,y1,cs=SKY,x=None,w=None):
    x=-X if x is None else x; w=W+2*X if w is None else w
    n=len(cs); q=(y1-y0)/n; return ''.join(f'<rect x="{x}" y="{y0+q*i:.0f}" width="{w}" height="{q+2:.0f}" fill="{c}"/>' for i,c in enumerate(cs))
def stars(n,y0,y1,w=W+2*X,x=-X): return ''.join(f'<circle cx="{R.uniform(x,x+w):.0f}" cy="{R.uniform(y0,y1):.0f}" r="{R.choice([.8,1.1,1.5,2.1])}" fill="#fff" opacity="{R.uniform(.45,1):.2f}"/>' for _ in range(n))
def mph(x,y,r,d): # d 1..15 달 모양
    k=.07+.93*(d-1)/14; c=math.cos(math.pi*k); rx=abs(c)*r; sw=0 if c>0 else 1
    lit=f'M0 {-r}A{r} {r} 0 0 1 0 {r}A{rx:.1f} {r} 0 0 {sw} 0 {-r}Z'
    i=f'm{R.randrange(10**8)}'
    cr=''.join(f'<ellipse cx="{a*r:.1f}" cy="{b*r:.1f}" rx="{q*r:.1f}" ry="{q*r*.86:.1f}" fill="#e9cf87"/>' for a,b,q in [(.35,-.35,.2),(.55,.2,.14),(.12,.3,.25),(-.4,-.1,.22),(-.3,.55,.13),(-.15,-.6,.1),(.42,.62,.1)])
    return g(f'<circle r="{r*1.55}" fill="#fff1b8" opacity="{.05+.07*k:.2f}"/><circle r="{r*1.24}" fill="#fff1b8" opacity="{.08+.1*k:.2f}"/><circle r="{r}" fill="#2a3576"/><defs><clipPath id="{i}"><path d="{lit}"/></clipPath></defs><path d="{lit}" fill="#fff0b3"/><g clip-path="url(#{i})">{cr}<path d="M{-r} {r*.2}Q0 {r*1.25} {r} {r*.2}V{r}H{-r}Z" fill="#f0c86a" opacity=".35"/></g><circle r="{r}" fill="none" stroke="{INK}" stroke-width="2.8"/>',x,y)
def lant(x,y,k=1,c='#e8392f'): return g(f'<circle r="46" cy="16" fill="#ffc24a" opacity=".16"/><circle r="28" cy="16" fill="#ffc24a" opacity=".22"/>'+P('M0 -16V-4',w=2.2)+P('M-15 4Q-20 16 -15 28H15Q20 16 15 4Z',c)+P('M-6 4Q-9 16 -6 28M6 4Q9 16 6 28',w=1.5,ex='opacity=".45"')+rc(-11,-4,22,8,'#ffc83a',sw=2.2,j=.4)+rc(-11,28,22,7,'#ffc83a',sw=2.2,j=.4)+P('M0 35V50M-5 35V46M5 35V46',w=2,s='#ffc83a')+f'<ellipse cx="-7" cy="14" rx="3" ry="7" fill="#fff" opacity=".4"/>',x,y,k)
def rope(x1,y1,x2,y2,sag,n,k=.6):
    mx,my=(x1+x2)/2,(y1+y2)/2+sag*2; o=P(f'M{x1} {y1}Q{mx} {my} {x2} {y2}',w=2.4)
    for i in range(n):
        t=(i+.5)/n; x=(1-t)**2*x1+2*t*(1-t)*mx+t*t*x2; y=(1-t)**2*y1+2*t*(1-t)*my+t*t*y2; o+=lant(x,y+9*k,k,['#e8392f','#2f86e8','#f0a81e'][i%3])
    return o
def pine(x,y,k,c='#1f4a52',snow=True):
    o=rc(-6,-12,12,16,'#4a2f28',sw=2.4)
    for i,(w,t,b) in enumerate([(40,-62,-10),(32,-92,-44),(22,-118,-76)]):
        o+=sh([(0,t),(w,b),(-w,b)],c,w=2.6,j=1)
        if snow: o+=P(f'M0 {t}L{w*.62:.0f} {t+(b-t)*.62:.0f}Q{w*.36:.0f} {t+(b-t)*.5:.0f} {w*.2:.0f} {t+(b-t)*.66:.0f}Q0 {t+(b-t)*.48:.0f} {-w*.25:.0f} {t+(b-t)*.64:.0f}Q{-w*.4:.0f} {t+(b-t)*.5:.0f} {-w*.6:.0f} {t+(b-t)*.6:.0f}Z','#eef6ff',2.2)
    return g(o,x,y,k)
def house(x,y,k,lit=True): # 눈 쌓인 기와집
    o=rc(-86,-62,172,62,'#e9d9b6')
    for q in (-86,-32,22,76): o+=rc(q,-64,10,64,'#7a4a2c',sw=2.4,j=.7)
    for q in (-72,-16,38):
        o+=rc(q,-50,34,40,'#ffd67a' if lit else '#6a6a8a',sw=2.4,j=.6)+P(f'M{q+11} -50V-10M{q+22} -50V-10M{q} -37H{q+34}M{q} -23H{q+34}',w=1.6,ex='opacity=".7"')
    o+=rc(-96,-4,192,9,'#8c5a38')
    o+=P('M-118 -58Q-96 -66 -78 -108H78Q96 -66 118 -58Q60 -66 0 -65Q-60 -66 -118 -58Z','#3d4a78')
    for i in range(-5,6): o+=P(f'M{i*13} -106Q{i*16} -84 {i*18.5} -65',w=2,ex='opacity=".55"')
    o+=P('M-84 -100Q-82 -116 -70 -114H70Q82 -116 84 -100Q72 -88 60 -96Q48 -84 34 -95Q16 -84 2 -95Q-14 -83 -30 -95Q-46 -85 -58 -96Q-74 -86 -84 -100Z','#f2f8ff')
    return g(o,x,y,k)
def ground(y,c='#dcebfa',c2='#b9d3ee',b=H+80,amp=9):
    return P(f'M{-X-5} {y+6}Q40 {y-amp} 130 {y+2}T300 {y-2}T{W+X+5} {y+4}V{b}H{-X-5}Z',c)+f'<path d="M{-X} {y+30}Q80 {y+18} 200 {y+32}T{W+X} {y+26}V{y+44}Q300 {y+36} 190 {y+48}T{-X} {y+44}Z" fill="{c2}" opacity=".5"/>'
def mounds(n,y0,y1,c='#a9c7e6'): return ''.join(f'<path d="M{x-14:.0f} {y:.0f}q14 -8 28 0" fill="none" stroke="{c}" stroke-width="2.6" stroke-linecap="round"/>' for x,y in [(R.uniform(-X,W+X),R.uniform(y0,y1)) for _ in range(n)])
def ramp(x,y,k): # 나무 점프대, 오른쪽 위로
    o=P('M-150 2Q-40 6 40 -30Q92 -58 116 -98L132 -92V6H-150Z','#8a5a38',3)
    for q in range(6): o+=P(f'M{-20+q*26} {[-6,-15,-29,-46,-66,-90][q]}V4',w=2.2,ex='opacity=".5"')
    o+=P('M20 4L128 -60M70 4L128 -34',w=5,s='#5d3822')+P('M-150 2Q-40 6 40 -30Q92 -58 116 -98',w=11)+P('M-150 2Q-40 6 40 -30Q92 -58 116 -98',w=6.5,s='#ffcf4a')
    o+=P('M-150 2Q-40 6 40 -30Q92 -58 116 -98',w=6.5,s='#e8392f',ex='stroke-dasharray="14 16"')
    return g(o,x,y,k)
defs='<defs><pattern id="mat" width="34" height="16" patternUnits="userSpaceOnUse"><rect width="34" height="16" fill="#dcb164"/><path d="M1 4Q9 1 16 4T33 4M-16 12Q-8 9 0 12T17 12T34 12" stroke="#b98a3f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M1 7Q9 4 16 7M18 15Q26 12 33 15" stroke="#f2d08a" stroke-width="1.8" fill="none" stroke-linecap="round"/></pattern></defs>'
def mat(x,y,w,h,j=2): return defs+f'<path d="{wb([(x+5,y+10),(x+w+5,y+10),(x+w+5,y+h+10),(x+5,y+h+10)],j)}" fill="#0d1030" opacity=".28"/>'+sh([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],'url(#mat)',w=3,j=j)+f'<path d="{wb([(x+9,y+9),(x+w-9,y+9),(x+w-9,y+h-9),(x+9,y+h-9)],1.2)}" fill="none" stroke="#a8392c" stroke-width="6"/><path d="{wb([(x+9,y+9),(x+w-9,y+9),(x+w-9,y+h-9),(x+9,y+h-9)],1.2)}" fill="none" stroke="#f3d38c" stroke-width="1.6" stroke-dasharray="7 6"/>'
def nodes(cx,cy,a):
    q=2*a/5; L=[]
    for i in range(5): L.append((cx+a,cy+a-q*i))
    for i in range(5): L.append((cx+a-q*i,cy-a))
    for i in range(5): L.append((cx-a,cy-a+q*i))
    for i in range(5): L.append((cx-a+q*i,cy+a))
    D=[(cx+a*s*f,cy+a*t*f) for s,t in [(1,-1),(-1,-1),(-1,1),(1,1)] for f in (.68,.35)]
    return L,D
def board(cx,cy,a,r=15,big=22,sc=True):
    L,D=nodes(cx,cy,a); o=''
    m=a+30
    o+=f'<path d="{wb([(cx-m+4,cy-m+8),(cx+m+4,cy-m+8),(cx+m+4,cy+m+8),(cx-m+4,cy+m+8)],2)}" fill="#5b3a12" opacity=".35"/>'+sh([(cx-m,cy-m),(cx+m,cy-m+1),(cx+m,cy+m),(cx-m,cy+m-1)],'#fff6dd',w=3,j=2)
    o+=f'<path d="M{cx-m+4} {cy+m*.4}Q{cx} {cy+m*.7} {cx+m-4} {cy+m*.3}V{cy+m-4}H{cx-m+4}Z" fill="#efdcae" opacity=".45"/>'
    for z in ([(cx-a,cy-a),(cx+a,cy-a),(cx+a,cy+a),(cx-a,cy+a)],): o+=f'<path d="{wb(z,1)}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>'
    o+=ln(cx-a,cy-a,cx+a,cy+a,INK,4,1,1)+ln(cx+a,cy-a,cx-a,cy+a,INK,4,1,1)
    for i,(x,y) in enumerate(L):
        if i%5==0:
            c={0:'#ffc93a',5:'#ff9d8c',10:'#8fc6ff',15:'#a5dfa0'}[i]; o+=E(x,y,big,big,'#fffdf2',3.2)+E(x,y,big-6,big-6,c,2.2)
        else: o+=E(x,y,r,r,'#fffdf2',3)+f'<circle cx="{x}" cy="{y}" r="{r*.42}" fill="#e4d3a6"/>'
    for x,y in D: o+=E(x,y,r,r,'#fffdf2',3)+f'<circle cx="{x}" cy="{y}" r="{r*.42}" fill="#e4d3a6"/>'
    o+=E(cx,cy,big+3,big+3,'#fffdf2',3.2)+E(cx,cy,big-4,big-4,'#f2a7e0',2.2)
    return o
def stone(x,y,k): return g(P('M-20 6Q-22 -8 -6 -13Q12 -16 20 -2Q24 10 8 12H-10Q-18 12 -20 6Z','#8a93b5')+f'<path d="M-10 -5Q-3 -10 6 -8" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>',x,y,k)
def stick(x,y,k,r,up,bk=False): # up 1 = 배 (평평한 면) · 0 = 등
    b='M-12 -66Q0 -76 12 -66Q15 0 12 66Q0 76 -12 66Q-15 0 -12 -66Z'
    o=f'<path d="{b}" transform="translate(5 8)" fill="#0d1030" opacity=".3"/>'
    if up: o+=P(b,'#ffe7b0',3)+f'<path d="M-6 -58Q-8 0 -6 58" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M6 -50Q8 -10 5 20M1 -20Q3 20 1 50" stroke="#c99a4a" stroke-width="1.8" fill="none" opacity=".7"/>'
    else: o+=P(b,'#a5633a',3)+f'<path d="M-6 -56Q-8 0 -6 56" stroke="#e0a070" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>'+''.join(P(f'M-7 {q-7}L7 {q+7}M7 {q-7}L-7 {q+7}',w=3.4) for q in (-36,0,36))
    if bk: o+=E(0,0,9,9,'#e8392f',2.4)
    return g(o,x,y,k,r)
def chest(st,c): # st 0 닫힘 1 받기 2 열림
    o='<ellipse cx="0" cy="4" rx="42" ry="7" fill="#0d1030" opacity=".3"/>'
    if st==1: o='<circle cy="-28" r="54" fill="#ffd65a" opacity=".28"/><circle cy="-28" r="40" fill="#ffe78a" opacity=".4"/>'+o
    if st==2: o+=P('M-34 -36L-30 -62Q0 -74 30 -62L34 -36Z','#5b3a2a')+P('M-30 -38Q0 -48 30 -38',f'#2a1c33')
    o+=rc(-36,-36,72,38,c,sw=3)
    if st!=2: o+=P('M-38 -34Q-38 -62 0 -62Q38 -62 38 -34Z',c,3)+f'<path d="M-28 -44Q-24 -55 -4 -56" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>'
    o+=rc(-38,-38,76,8,'#ffc93a',sw=2.4,j=.6)+rc(-9,-42,18,20,'#ffc93a',sw=2.6,j=.6)+f'<circle cy="-33" r="3" fill="{INK}"/>'+P('M0 -32V-27',w=2.6)
    return g(o,48,72)
def env(k=1): # 세뱃돈 봉투
    return g(P('M-24 -32H24V32H-24Z','#e8392f',3)+P('M-24 -32L0 -8L24 -32','#ff6a55',2.6)+E(0,6,11,11,'#ffc93a',2.4)+rc(-4,2,8,8,'#e8392f',sw=1.8,j=.3)+f'<path d="M-18 24V-18" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>',32,38,k)
def plank(w,h,c='#b9783f',rot=0):
    o=pl(0,0,w,h,c,3); return o+''.join(f'<circle cx="{a}" cy="{b}" r="3" fill="{INK}"/>' for a,b in [(10,h/2),(w-10,h/2)])
def far(y): 
    return P(f'M{-X} {y}L-10 {y-46}L40 {y-14}L104 {y-78}L160 {y-26}L214 {y-60}L290 {y-10}L350 {y-52}L{W+X} {y-8}V{y+90}H{-X}Z','#2b4a8e',2.4)+f'<path d="M104 {y-78}l16 15l-9 4l-8 -5l-9 7l-6 -5zM214 {y-60}l13 12l-9 3l-7 -4l-8 4l-3 -6zM350 {y-52}l13 12l-8 3l-8 -4l-8 5l-3 -6z" fill="#e6f1ff"/>'
def eq():
    seed(14); o=rc(-X,-5,W+2*X,330,'#e9d9b6')
    for q in (-188,-46,96,238,380,522):
        o+=rc(q,26,126,276,'#fff3d2',sw=3)
        for i in range(1,5): o+=ln(q+i*25,28,q+i*25,300,'#7a4a2c',3.4,1,.6)
        for i in (1,2,3,8,9,10): o+=ln(q+2,26+i*25,q+124,26+i*25,'#7a4a2c',3.4,1,.6)
    for q in (-200,-58,84,226,368,510): o+=pl(q,0,16,318,'#7a4a2c')
    o+=pl(-X,T0,W+2*X,70,'#5a3420')+pl(-X,-6,W+2*X,34,'#6b3f26')+wall(-X,312,W+2*X,B0-312,['#b0713f','#a86a3a','#b97a45','#a26334'],50,70,False)
    o+=f'<rect x="{-X}" y="312" width="{W+2*X}" height="26" fill="#1b0f08" opacity=".25"/>'
    return o+f'<defs>{lin("eg",0,0,0,915,[(0,"#ffcf70",.12),(.45,"#ffb84a",.1),(1,"#1c0f2a",.5)])}</defs><rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="url(#eg)"/>'
def hill(day):
    seed(21); o=sky(-60,640,['#0f1038','#151a50','#1d2a6e','#2a4390','#3d66ad','#6796c8'])+stars(130,-50,480)+cloud(54,300,.85,'#3a59a6',.75)+cloud(392,392,.8,'#5a82c4',.75)+far(610)
    o+=P(f'M{-X} 560Q60 580 150 640Q250 700 {W+X} 690V{B0}H{-X}Z','#dcebfa',3)+pine(18,590,.9)+pine(388,692,.95)
    o+=P(f'M{-X} 596Q60 612 118 676Q150 736 206 741H{W+X}V{B0}H{-X}Z','#dcebfa',3)
    d=f'M{-X} 596Q60 612 118 676Q150 736 206 741'; o+=P(d,w=17)+P(d,w=11,s='#50557e')+P(d,w=2.6,s='#ffd65a',ex='stroke-dasharray="14 13"')
    return o+ramp(292,742,.98)+mounds(14,770,900)
def dash():
    seed(3); o=P(f'M{-X} 60Q80 6 206 6T{W+X} 60V320H{-X}Z','#e2661c',3.4)+f'<path d="M{-X+4} 70Q80 18 206 18T{W+X-4} 70" stroke="#ffb070" stroke-width="7" fill="none" opacity=".9"/>'
    o+=P(f'M{-X} 96Q80 44 206 44T{W+X} 96V320H{-X}Z','#2b2744',3)+f'<path d="M{-X} 108Q80 56 206 56T{W+X} 108" stroke="#4d4772" stroke-width="5" fill="none"/>'
    return o
def shadow(x,y,w,h,o=.22,j=2,dx=5,dy=9): return f'<path d="{wb([(x+dx,y+dy),(x+w+dx,y+dy),(x+w+dx,y+h+dy),(x+dx,y+h+dy)],j)}" fill="#0b0d2a" opacity="{o}"/>'
def sheet(x,y,w,h,c='#fbf3dc',j=2): return shadow(x,y,w,h,.2,j)+f'<path d="{wb([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],j)}" fill="{c}"/>'
def mat2(x,y,w,h): return defs+shadow(x,y,w,h,.22,2.5)+f'<path d="{wb([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],3)}" fill="url(#mat)"/><path d="{wb([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],3)}" fill="none" stroke="#8d3a2b" stroke-width="13" opacity=".92"/>'
def blob(x,y,r,w=3.2,f='#fbf3dc',c='#2a2320',n=9,j=.07): # 붓으로 그린 동그라미 (끝이 살짝 어긋난다)
    a0=R.uniform(0,6.28); p=[(x+math.cos(a0+i*2*math.pi/n)*r*R.uniform(1-j,1+j),y+math.sin(a0+i*2*math.pi/n)*r*R.uniform(1-j,1+j)) for i in range(n+1)]
    d=f'M{p[0][0]:.1f} {p[0][1]:.1f}'
    for i in range(1,len(p)):
        q=p[i-1]; m=((q[0]+p[i][0])/2,(q[1]+p[i][1])/2); k=1.13; d+=f'Q{x+(m[0]-x)*k:.1f} {y+(m[1]-y)*k:.1f} {p[i][0]:.1f} {p[i][1]:.1f}'
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w*R.uniform(.85,1.2):.1f}" stroke-linecap="round"/>'
def brush(x1,y1,x2,y2,w=4):
    o=ln(x1,y1,x2,y2,'#2a2320',w,1,1.6); t=R.uniform(.2,.6); return o+ln(x1+(x2-x1)*t,y1+(y2-y1)*t,x1+(x2-x1)*(t+.25),y1+(y2-y1)*(t+.25),'#2a2320',w*1.45,1,1)
def board2(cx,cy,a,pap=True):
    L,D=nodes(cx,cy,a); o=''; m=a+32
    if pap: o+=sheet(cx-m,cy-m,2*m,2*m,'#fbf3dc',3)+f'<path d="M{cx-m+3} {cy-20}Q{cx} {cy-28} {cx+m-3} {cy-16}M{cx+6} {cy-m+3}Q{cx-4} {cy} {cx+8} {cy+m-3}" stroke="#d9c896" stroke-width="2.4" fill="none" opacity=".55"/>'
    for p,q in [((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1)),((-1,-1),(1,1)),((1,-1),(-1,1))]: o+=brush(cx+p[0]*a,cy+p[1]*a,cx+q[0]*a,cy+q[1]*a)
    for i,(x,y) in enumerate(L):
        o+=blob(x,y,21,3.6)+blob(x,y,12,2.8,'#c9402f' if i==0 else '#fbf3dc','#2a2320' if i else '#c9402f') if i%5==0 else blob(x,y,12.5)
    for x,y in D: o+=blob(x,y,12.5)
    return o+blob(cx,cy,23,3.6)+blob(cx,cy,13,2.8)
NS=['#12133d','#181c55','#20296e','#2c3f88','#3d5da3','#6286bd']
def snowy(y,b=B0): return f'<path d="M{-X} {y}Q60 {y-14} 190 {y+2}T{W+X} {y-6}V{b}H{-X}Z" fill="#cfdff2"/><path d="M{-X} {y+46}Q100 {y+26} 220 {y+48}T{W+X} {y+36}V{b}H{-X}Z" fill="#dde9f7"/>'
def tracks(x,y,n,dx,dy): return ''.join(f'<ellipse cx="{x+i*dx+(5 if i%2 else -5)}" cy="{y+i*dy}" rx="5" ry="3" fill="#a9c1de"/>' for i in range(n))
def stall(x,y,k):
    o='<ellipse cx="0" cy="4" rx="104" ry="11" fill="#0b0d2a" opacity=".16"/>'
    o+=rc(-84,-118,10,120,'#7a4a2c',BR)+rc(74,-118,10,120,'#7a4a2c',BR)+f'<rect x="-76" y="-112" width="152" height="70" fill="#4a2c1b"/>'
    o+=pl(-94,-44,188,46,'#b0713f')
    w=200/8
    for i in range(8): o+=f'<path d="M{-100+i*w+(8 if i<4 else 8-0):.0f} -146H{-100+(i+1)*w+(8 if i<4 else 8-0)-0:.0f}L{-108+(i+1)*27:.0f} -106q{-13.5} 13 -27 0Z" fill="{"#c9402f" if i%2 else "#f6ead0"}" stroke="{BR}" stroke-width="2.4" stroke-linejoin="round"/>'
    return g(o,x,y,k)
def bbs(x,y,k): # 방 붙이는 나무판
    o='<ellipse cx="0" cy="4" rx="86" ry="9" fill="#0b0d2a" opacity=".16"/>'+rc(-70,-126,11,128,'#7a4a2c',BR)+rc(59,-126,11,128,'#7a4a2c',BR)+pl(-82,-120,164,30,'#a56a3c')+pl(-82,-90,164,30,'#b17645')+pl(-82,-60,164,28,'#a56a3c')
    o+=P('M-96 -122L0 -150L96 -122L90 -114H-90Z','#5a3a28',2.6,BR)+f'<path d="M-92 -124L0 -152L92 -124Q60 -128 40 -122Q20 -134 0 -128Q-24 -136 -44 -123Q-66 -130 -92 -124Z" fill="#eef5fd"/>'
    o+=g(sheet(-28,0,56,66),-36,-112,1,-3)+''.join(ln(-54,-98+i*11,-20-(i%2)*8,-99+i*11,'#6b5a45',3,.7) for i in range(4))
    return g(o,x,y,k)
def signb(x,y,w,h,r=-2): return g(rc(w/2-5,h-4,10,38,'#6b4026',BR)+pl(0,0,w,h,'#b9783f'),x,y,1,r)
def hub2(day):
    seed(5); o=sky(-60,440,NS)+stars(90,-50,300)+cloud(66,126,.7,'#4a68b0',.6)+far(396)
    o+=pine(14,436,.8)+f'<path d="M{-X} 452Q40 404 130 414Q240 434 300 428Q380 422 {W+X} 438V620H{-X}Z" fill="#b9cfe8"/>'+ramp(198,428,.94)+pine(396,452,1)+pine(362,464,.7)+pine(-120,452,1.1)+pine(500,460,1.2)+pine(-78,466,.7)+rc(438,476,8,92,'#7a4a2c',BR)
    o+=snowy(500)+house(66,532,.7)+rope(128,486,W+30,470,12,5,.5)
    o+=mat2(98,548,262,148)+g(board2(206,318,150),124,498,.0001)
    o+=tracks(206,716,6,-13,13)+tracks(262,712,5,13,15)
    return o+stall(100,880,1.0)+bbs(312,880,1.0)+signb(8,350,132,40,-3)+signb(262,506,136,38,2)
def yb2():
    seed(9); o=f'<rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="#b7cbe6"/>'+snowy(-60)+mounds(16,10,90,'#a3bcdb')+mounds(26,600,900,'#b3c9e4')
    o+=mat2(2,98,408,440)+board2(206,318,150)+stone(27,139,.8)+stone(385,142,.72)+stone(28,496,.7)+stone(386,495,.8)
    o+=tracks(60,640,7,34,8)
    return o+f'<defs>{rad("yv",206,330,620,[(.35,"#1b2458",0),(1,"#1b2458",.55)])}</defs><rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="url(#yv)"/>'
def quest():
    seed(17); o=wall(-X,T0,W+2*X,B0-T0,['#a9683a','#b0713f','#a26334','#b67844'],52,70,True)
    for y in (150,262): o+=f'<rect x="{-X}" y="{y+14}" width="{W+2*X}" height="16" fill="#1b0f08" opacity=".28"/>'+pl(-X,y,W+2*X,15,'#7a4a2c',2.6)
    o+=f'<defs>{rad("qg",206,180,640,[(0,"#ffd27a",.34),(.5,"#ffb84a",.06),(1,"#1c0f2a",.5)])}</defs><rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="url(#qg)"/>'
    return o
def shop():
    seed(23); o=wall(-X,T0,W+2*X,B0-T0,['#7d4a2a','#84502e','#764526'],56,74,True)
    n=16; w=(W+2*X)/n
    for i in range(n): x=-X+i*w; o+=f'<path d="M{x:.0f} {T0}H{x+w:.0f}V104q{-w/2:.0f} 26 {-w:.0f} 0Z" fill="{"#c9402f" if i%2 else "#f6ead0"}" stroke="{BR}" stroke-width="2.6" stroke-linejoin="round"/>'
    o+=f'<path d="M{-X} 76H{W+X}V104H{-X}Z" fill="#2a0f12" opacity=".1"/><path d="M{-X} 118H{W+X}V160H{-X}Z" fill="#1b0f08" opacity=".26"/>'
    for y in (340,494,640): o+=f'<rect x="{-X}" y="{y+13}" width="{W+2*X}" height="18" fill="#1b0f08" opacity=".3"/>'+pl(-X,y,W+2*X,16,'#b9783f',2.6)
    o+=f'<defs>{rad("sg",206,300,600,[(0,"#ffd27a",.32),(.5,"#ffb84a",.05),(1,"#1c0f2a",.42)])}</defs><rect x="{-X}" y="118" width="{W+2*X}" height="810" fill="url(#sg)"/>'
    return o+lant(24,150,.8)+lant(388,150,.8,'#f0a81e')+pl(-X,846,W+2*X,B0-846,'#a3683a',2.6)
def bundle(c,c2,k=0): # 보자기로 싼 물건
    o='<ellipse cx="0" cy="2" rx="62" ry="8" fill="#0b0514" opacity=".3"/>'
    o+=P('M-60 -6Q-68 -60 -38 -86Q0 -104 38 -86Q68 -58 60 -6Q0 8 -60 -6Z',c,2.6,BR)+f'<path d="M-46 -12Q-50 -56 -10 -90M46 -14Q48 -58 12 -90M-14 -4Q-22 -50 -3 -88" stroke="{c2}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>'
    o+=P('M-3 -90Q-40 -132 -52 -104Q-50 -84 -5 -84Z',c,2.6,BR)+P('M3 -90Q34 -136 50 -110Q52 -86 5 -84Z',c,2.6,BR)+P('M-12 -96Q0 -104 12 -95Q14 -84 2 -80Q-13 -82 -12 -96Z',c2,2.6,BR)
    return g(o,72,134)
def tok(on): # 말패
    o='<ellipse cx="2" cy="6" rx="36" ry="35" fill="#1b0f08" opacity=".35"/>'+E(0,0,36,35,'#d8a566' if on else '#6e4427',2.4,BR)+E(0,-1,29,28,'#f3dcae' if on else '#7d5030',1.6,BR if on else '#55331c')
    if not on: o+=''.join(f'<path d="M{-15+i*4} {-12+i*9}Q0 {-17+i*9} {15-i*3} {-11+i*9}" stroke="#55331c" stroke-width="2" fill="none" opacity=".8"/>' for i in range(4))
    return g(o,40,40)
def cush(c,c2): return g(f'<ellipse cx="0" cy="8" rx="46" ry="13" fill="#1b0f08" opacity=".3"/>'+P('M-44 0Q-46 -12 0 -13Q46 -12 44 0Q46 13 0 14Q-46 13 -44 0Z',c,2.4,BR)+f'<path d="M-30 -5Q0 -11 30 -5" stroke="{c2}" stroke-width="4" fill="none" stroke-linecap="round"/>'+f'<circle cy="-2" r="3" fill="{BR}" opacity=".5"/>',50,20)
def puff():
    seed(77); o=''
    for c,n,rr,q in [('#2b2738',13,(36,54),98),('#4a4560',11,(26,40),88)]:
        for i in range(n): t=i*2*math.pi/n+R.uniform(-.2,.2); o+=f'<circle cx="{math.cos(t)*q*R.uniform(.86,1.1):.0f}" cy="{math.sin(t)*q*R.uniform(.82,1.02):.0f}" r="{R.uniform(*rr):.0f}" fill="{c}"/>'
    for c,n,lo,hi in [('#e2521c',17,(58,74),(98,142)),('#ffb02e',13,(30,42),(56,88))]:
        p=[]
        for i in range(2*n): t=i*math.pi/n+R.uniform(-.07,.07); r=R.uniform(*(hi if i%2 else lo)); p.append(f'{math.cos(t)*r:.0f} {math.sin(t)*r*.94:.0f}')
        o+=f'<path d="M{"L".join(p)}Z" fill="{c}" stroke="{c}" stroke-width="5" stroke-linejoin="round"/>'
    for i in range(16): t=R.uniform(0,6.28); a_=R.uniform(34,60); o+=ln(math.cos(t)*a_,math.sin(t)*a_,math.cos(t+.1)*(a_+R.uniform(20,46)),math.sin(t+.1)*(a_+R.uniform(20,46)),'#17131f',R.uniform(2.6,4.4),1,5)
    return g(o,170,170)
def rocks(): 
    seed(51); o=sky(-60,985,['#07071f','#0b0c2e','#10133f','#171d55','#20296e','#2c3f88','#3d5da3','#5a80ba'])+stars(230,-50,780)
    for x,y,k,c in [(330,250,.7,'#24316f'),(60,420,.8,'#2f4585'),(350,560,.9,'#4263a5'),(80,690,1.1,'#5c82bd')]: o+=cloud(x,y,k,c,.75)
    return o

# ── 폰
def sv(n,b): save(n,W,H,b,X,60,60,2 if W<500 else 1.5)
for d in range(1,16): seed(100+d); save(f'm{d}',360,360,mph(180,180,110,d),s=1.5)
sv('hub-ph',hub2(0)); sv('yut-ph',yb2()); sv('quest-ph',quest()); sv('shop-ph',shop()); sv('hall-ph',eq().replace('stroke="#1b1a3a"','stroke="#36200f"')); sv('hill-ph',hill(0).replace('stroke="#1b1a3a" stroke-width="17"','stroke="#1b1a3a" stroke-width="15"')); sv('rk-ph',rocks()+'<path d="M-170 806Q100 782 230 800T590 792V990H-170Z" fill="#dde9f7"/>')
seed(41); save('mini',150,150,g(board2(206,318,150),-6.5,-49,.395))
seed(6); save('bun0',144,144,bundle('#b8322c','#e0675a')); save('bun1',144,144,bundle('#2c4f9e','#6f93d8'))
save('tok1',82,84,tok(1)); save('tok0',82,84,tok(0))
for i,(a_,b_) in enumerate([('#c9402f','#ea7d6c'),('#2f62ab','#7aa4e0'),('#3f8a4f','#83c28e'),('#d09a2c','#f1cd74')]): save(f'cu{i}',100,44,cush(a_,b_))
seed(3); save('env',64,76,env()); save('s1',60,170,stick(30,85,1,0,1)); save('s0',60,170,stick(30,85,1,0,0)); save('sb',60,170,stick(30,85,1,0,1,True))
save('puz',80,80,'<g transform="scale(2) rotate(-8 20 20)"><path d="M6 13h9q-3-8 4-8t4 8h9v8q-7-2-7 4t7 4v7H6v-8q7 2 7-4t-7-4Z" fill="#57c46a" stroke="#1b1712" stroke-width="2.4" stroke-linejoin="round"/></g>')
seed(5); save('ramp',460,190,g(ramp(0,0,1),240,165,1.5)); save('pine',100,140,pine(50,128,1))
X=60; save('dash-ph',W,300,dash(),X); X=160
# ── PC
W,H,X,T0,B0=1280,720,170,-100,820
def sv(n,b): save(n,W,H,b,X,90,90,1.5)
def far2(y,n=11): # 넓은 산
    p=[(-X-20+i*(W+2*X+40)/n/2,y-(R.uniform(46,104) if i%2 else R.uniform(4,26))) for i in range(2*n+1)]
    o=P('M'+'L'.join(f'{a:.0f} {b:.0f}' for a,b in p)+f'V{y+160}H{-X-20}Z','#2b4a8e',2.4)
    return o+''.join(f'<path d="M{a:.0f} {b:.0f}l15 14l-9 4l-7 -5l-8 7l-7 -6z" fill="#e6f1ff"/>' for i,(a,b) in enumerate(p) if i%2)
def snow2(y,c='#cfdff2',c2='#dde9f7'): return f'<path d="M{-X} {y}Q180 {y-22} 520 {y+4}T1010 {y-6}T{W+X} {y+2}V{B0}H{-X}Z" fill="{c}"/><path d="M{-X} {y+70}Q260 {y+44} 640 {y+74}T{W+X} {y+56}V{B0}H{-X}Z" fill="{c2}"/>'
def pcbg(cs): return f'<rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="{cs}"/>'
def vg(i,cx,cy,r,st): return f'<defs>{rad(i,cx,cy,r,st)}</defs><rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="url(#{i})"/>'
def stars2(n,y0,y1): return stars(n,y0,y1,W+2*X,-X)
def hub_pc():
    seed(6); o=sky(-90,400,NS)+stars2(190,-80,260)+cloud(150,120,1,'#4a68b0',.6)+cloud(690,86,.8,'#4a68b0',.5)+cloud(1190,250,.9,'#4a68b0',.55)+far2(366)
    o+=pine(24,404,1)+pine(-60,412,1.2)+f'<path d="M{-X} 412Q120 350 360 372T760 392T{W+X} 380V600H{-X}Z" fill="#b9cfe8"/>'+ramp(430,396,1.45)+pine(690,404,1.1)+pine(742,416,.8)+pine(1240,404,1.2)+pine(1330,410,1)
    o+=snow2(446)+house(860,444,.86)+house(1090,450,1.02)+rc(596,372,9,96,'#7a4a2c',BR)+rope(600,378,1330,378,30,9,.62)
    o+=mat2(500,474,420,206)+g(board2(206,318,150),558,474+10,.0001)+tracks(390,560,8,-14,9)+tracks(960,560,7,14,10)
    return o+stall(230,704,1.42)+bbs(1098,704,1.42)+signb(66,300,196,54,-3)+signb(742,424,170,48,2)
sv('hub-pc',hub_pc())
def yut_pc():
    seed(9); o=pcbg('#b7cbe6')+snow2(-60)+mounds(40,10,700,'#b3c9e4')+mat2(60,40,640,640)+g(board2(0,0,150),380,360,1.56)
    o+=stone(96,86,1.1)+stone(664,84,1)+stone(98,640,1)+stone(662,642,1.1)+tracks(760,560,9,48,9)
    return o+vg('yv',560,340,900,[(.4,'#1b2458',0),(1,'#1b2458',.5)])
sv('yut-pc',yut_pc())
def quest_pc():
    seed(17); o=wall(-X,T0,W+2*X,B0-T0,['#a9683a','#b0713f','#a26334','#b67844'],58,80,True)
    o+=f'<rect x="{-X}" y="222" width="{W+2*X}" height="20" fill="#1b0f08" opacity=".28"/>'+pl(-X,206,W+2*X,18,'#7a4a2c',2.8)
    return o+vg('qg',640,200,900,[(0,'#ffd27a',.34),(.5,'#ffb84a',.06),(1,'#1c0f2a',.5)])+lant(44,60,1)+lant(1236,60,1,'#f0a81e')
sv('quest-pc',quest_pc())
def shop_pc():
    seed(23); o=wall(-X,T0,W+2*X,B0-T0,['#7d4a2a','#84502e','#764526'],60,82,True); n=26; w=(W+2*X)/n
    for i in range(n): x=-X+i*w; o+=f'<path d="M{x:.0f} {T0}H{x+w:.0f}V74q{-w/2:.0f} 28 {-w:.0f} 0Z" fill="{"#c9402f" if i%2 else "#f6ead0"}" stroke="{BR}" stroke-width="2.6" stroke-linejoin="round"/>'
    o+=f'<path d="M{-X} 88H{W+X}V130H{-X}Z" fill="#1b0f08" opacity=".26"/>'
    for y in (356,570): o+=f'<rect x="{-X}" y="{y+16}" width="1130" height="20" fill="#1b0f08" opacity=".3"/>'+pl(-X,y,1130,19,'#b9783f',2.8)
    o+=vg('sg',560,300,900,[(0,'#ffd27a',.32),(.5,'#ffb84a',.05),(1,'#1c0f2a',.42)])
    return o+lant(34,120,1)+lant(1246,120,1,'#f0a81e')+pl(960,608,W+X-960,220,'#a3683a',2.8)
sv('shop-pc',shop_pc())
def hall_pc(pan=1):
    seed(14); o=pcbg('#e9d9b6')
    for i in range(-2,11):
        q=i*142-24; o+=rc(q,34,126,300,'#fff3d2',BR,3)
        for k in range(1,5): o+=ln(q+k*25,36,q+k*25,332,'#7a4a2c',3.4,1,.6)
        for k in (1,2,3,9,10,11): o+=ln(q+2,34+k*25,q+124,34+k*25,'#7a4a2c',3.4,1,.6)
        o+=pl(q-12,0,16,346,'#7a4a2c')
    o+=pl(-X,T0,W+2*X,100,'#5a3420')+pl(-X,-6,W+2*X,40,'#6b3f26')+wall(-X,338,W+2*X,B0-338,['#b0713f','#a86a3a','#b97a45','#a26334'],54,74,False)+f'<rect x="{-X}" y="338" width="{W+2*X}" height="28" fill="#1b0f08" opacity=".25"/>'
    if pan: o+=pl(612,84,622,566,'#8a5530',3.4,1)+f'<path d="M626 98H1220V636H626Z" fill="#6b3f26" opacity=".55"/>'
    return o+f'<defs>{lin("eg",0,0,0,720,[(0,"#ffcf70",.12),(.45,"#ffb84a",.08),(1,"#1c0f2a",.45)])}</defs><rect x="{-X}" y="{T0}" width="{W+2*X}" height="{B0-T0}" fill="url(#eg)"/>'
sv('hall-pc',hall_pc()); sv('win-pc',hall_pc(0))
def hill_pc():
    seed(21); o=sky(-90,560,['#0f1038','#151a50','#1d2a6e','#2a4390','#3d66ad','#6796c8'])+stars2(210,-80,420)+cloud(560,230,1,'#3a59a6',.7)+cloud(1180,440,1,'#5a82c4',.7)+cloud(180,130,.8,'#3a59a6',.6)+far2(540)
    o+=P(f'M{-X} 470Q240 480 460 560T{W+X} 600V{B0}H{-X}Z','#c6dbf0',3)+pine(960,592,1.1)+pine(1050,604,.8)+pine(1260,596,1.3)
    d=f'M{-X} 400Q60 400 190 500Q300 590 440 604'; o+=P(d+f'H{W+X}V{B0}H{-X}Z','#dcebfa',3)+P(d,w=22)+P(d,w=17,s='#50557e')+P(d,w=3.4,s='#ffd65a',ex='stroke-dasharray="18 16"')
    return o+ramp(610,606,1.3)+pine(26,398,1)+pine(-70,398,1.3)+mounds(20,640,790)
sv('hill-pc',hill_pc())
def rk_pc():
    seed(51); o=sky(-90,810,['#07071f','#0b0c2e','#10133f','#171d55','#20296e','#2c3f88','#3d5da3','#5a80ba'])+stars2(330,-80,680)
    for x,y,k,c in [(980,180,1,'#24316f'),(60,300,1,'#2f4585'),(700,420,1.1,'#34509a'),(1200,470,1.2,'#4263a5'),(420,560,1.3,'#4f74b2')]: o+=cloud(x,y,k,c,.7)
    return o+f'<path d="M{-X} 640Q300 612 640 638T{W+X} 626V{B0}H{-X}Z" fill="#dde9f7"/>'
sv('rk-pc',rk_pc())
def dash_pc():
    seed(3); o=P(f'M{-X} 70Q220 8 640 8T{W+X} 70V330H{-X}Z','#e2661c',3.4)+f'<path d="M{-X+4} 82Q220 20 640 20T{W+X-4} 82" stroke="#ffb070" stroke-width="7" fill="none" opacity=".9"/>'
    return o+P(f'M{-X} 106Q220 44 640 44T{W+X} 106V330H{-X}Z','#2b2744',3)+f'<path d="M{-X} 118Q220 56 640 56T{W+X} 118" stroke="#4d4772" stroke-width="5" fill="none"/>'
save('dash-pc',W,300,dash_pc(),X,s=1.5)
json.dump(SC,open(OUT+'/list.json','w'))
