"""지후 대여소 배경 그림 (icons/rent) 을 만든다: python3 tools/rent-art/art.py → node tools/rent-art/render.js
가운데 412 × 915 (폰) · 1280 × 720 (PC) 가 화면이고 바깥은 비율이 다른 화면을 위한 여백"""
import random,math,json,os,sys
R=random.Random(11); INK='#36200f'
def wb(p,j=1.4,step=64):
    d=f'M{p[0][0]:.1f} {p[0][1]:.1f}'
    for i in range(len(p)):
        a,b=p[i],p[(i+1)%len(p)]; L=math.dist(a,b); n=max(1,round(L/step)); px,py=a
        for k in range(1,n+1):
            t=k/n; x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t
            if k<n: x+=R.uniform(-j,j); y+=R.uniform(-j,j)
            d+=f'Q{(px+x)/2+R.uniform(-j,j):.1f} {(py+y)/2+R.uniform(-j,j):.1f} {x:.1f} {y:.1f}'; px,py=x,y
    return d+'Z'
def sh(p,f,s=INK,w=2.6,j=1.4,ex=''): return f'<path d="{wb(p,j)}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" {ex}/>'
def rc(x,y,w,h,f,s=INK,sw=2.6,j=1.4): return sh([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],f,s,sw,j)
def ln(x1,y1,x2,y2,c,w,o=1,j=3):
    L=math.dist((x1,y1),(x2,y2)); n=max(2,round(L/70)); d=f'M{x1:.1f} {y1:.1f}'; px,py=x1,y1
    for k in range(1,n+1):
        t=k/n; x=x1+(x2-x1)*t; y=y1+(y2-y1)*t; d+=f'Q{(px+x)/2+R.uniform(-j,j):.1f} {(py+y)/2+R.uniform(-j,j):.1f} {x:.1f} {y:.1f}'; px,py=x,y
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{o}"/>'
def pl(x,y,w,h,c,sw=2.6,knot=.35):
    o=rc(x,y,w,h,c,sw=sw,j=1.1); v=h>w; L,B=(h,w) if v else (w,h)
    for k in range(max(1,int(B/16))):
        q=R.uniform(.18,.85)*B; a=R.uniform(0,.45)*L; b=min(L-6,a+R.uniform(.2,.5)*L)
        o+=ln(*( (x+q,y+a+5,x+q,y+b) if v else (x+a+5,y+q,x+b,y+q)),'#2a1508',1.7,.22)
    o+=ln(*((x+4,y+5,x+4,y+h-5) if v else (x+5,y+4,x+w-5,y+4)),'#ffe2b0',2.2,.28,1)
    if R.random()<knot and L>120:
        kx,ky=(x+w*R.uniform(.35,.65),y+h*R.uniform(.15,.85)) if v else (x+w*R.uniform(.15,.85),y+h*.5)
        o+=f'<ellipse cx="{kx:.0f}" cy="{ky:.0f}" rx="{5 if v else 8}" ry="{8 if v else 4.5}" fill="#2a1508" opacity=".32"/><ellipse cx="{kx:.0f}" cy="{ky:.0f}" rx="{9 if v else 13}" ry="{13 if v else 7.5}" fill="none" stroke="#2a1508" stroke-width="1.5" opacity=".25"/>'
    return o
def wall(x,y,w,h,cs,a=44,b=62,v=True):
    o='';p=0;T=w if v else h
    while p<T-1:
        q=R.uniform(a,b); q=T-p if T-p-q<a*.6 else q
        o+=pl(x+p,y,q,h,R.choice(cs)) if v else pl(x,y+p,w,q,R.choice(cs)); p+=q
    return o
def nail(x,y,r=2.6): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#22140a"/><circle cx="{x-.7}" cy="{y-.8}" r="{r*.35}" fill="#fff" opacity=".6"/>'
def txt(x,y,s,sz,f='#fff0cf',st='#36200f',sw=7,fam='U5 Title',rot=0): return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{fam}" font-weight="700" font-size="{sz}" fill="{f}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" paint-order="stroke" letter-spacing="-.5" transform="rotate({rot} {x} {y})">{s}</text>'
def cam(x,y,k,on=True): # 지붕 위 나무 카메라
    g=rc(20,0,46,24,'#8f5429')+rc(0,18,150,84,'#c27d41')+ln(12,40,138,40,'#2a1508',2,.25)+ln(10,84,140,84,'#2a1508',2,.25)
    g+=f'<circle cx="75" cy="61" r="33" fill="#6b3b1b" stroke="{INK}" stroke-width="3"/><circle cx="75" cy="61" r="23" fill="{"#ffd873" if on else "#2c2238"}" stroke="{INK}" stroke-width="3"/><circle cx="75" cy="61" r="11" fill="{"#fff6d0" if on else "#4a3d5c"}"/><circle cx="66" cy="51" r="5" fill="#fff" opacity=".8"/>'
    g+=rc(112,26,26,15,'#fff3cf' if on else '#837a8f')
    return f'<g transform="translate({x} {y}) scale({k})">{g}</g>'
def photo(x,y,w,rot,c): return f'<g transform="translate({x} {y}) rotate({rot})">'+rc(-w/2,0,w,w*1.2,'#fffaf0',sw=2,j=.5)+f'<rect x="{-w/2+4}" y="4" width="{w-8}" height="{w-8}" fill="{c}"/><circle cx="0" cy="{w*.45}" r="{w*.16}" fill="none" stroke="#36200f" stroke-width="2"/><path d="M0 {w*.6}V{w*.78}" stroke="#36200f" stroke-width="2"/></g>'
def window(x,y,w,h,on):
    o=rc(x-9,y-9,w+18,h+18,'#7a4522',sw=3)+rc(x,y,w,h,'#ffd06a' if on else '#2a2140',sw=2.6)
    if on:
        o+=f'<path d="M{x+3} {y+h*.24}Q{x+w/2} {y+h*.36} {x+w-3} {y+h*.24}" fill="none" stroke="#6b3b1b" stroke-width="2"/>'
        n=2 if w<90 else 3
        for i in range(n): o+=photo(x+w*(i+.5)/n,y+h*.29,w/n*.72,[-5,4,-3][i],['#ffe9b8','#ffdf9c','#fff0cc'][i])
    else:
        o+=sh([(x+2,y+2),(x+w*.42,y+2),(x+w*.3,y+h-2),(x+2,y+h-2)],'#4a2a3f',w=2)+sh([(x+w*.58,y+2),(x+w-2,y+2),(x+w-2,y+h-2),(x+w*.7,y+h-2)],'#4a2a3f',w=2)
    o+=rc(x+w/2-3.5,y,7,h,'#7a4522',sw=2)+rc(x,y+h/2-3.5,w,7,'#7a4522',sw=2)+rc(x-15,y+h+7,w+30,13,'#9a5d30')
    return o
def ext(W,H,g,on):
    ox,oy=g['pad']; W0,H0=W,H
    SK=['#2d2a5e','#4a3a78','#7b4a86','#b95f7d','#ee8a5f','#ffb765'] if on else ['#14132e','#1a1a3b','#212248','#292a54','#31335f','#3a3c69']
    gy=g['gy']; o=''
    o+=f'<rect x="{-ox}" y="{-oy}" width="{W+2*ox}" height="{oy+2}" fill="{SK[0]}"/>'
    for i,c in enumerate(SK): o+=f'<rect x="{-ox}" y="{gy*i/6:.0f}" width="{W+2*ox}" height="{gy/6+2:.0f}" fill="{c}"/>'
    for _ in range(int((W+2*ox)/12)):
        x,y=R.uniform(-ox,W+ox),R.uniform(-oy,gy*(.4 if on else .7)); o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(.8,2):.1f}" fill="#fff" opacity="{R.uniform(.4,.95):.2f}"/>'
    mx,my=g['moon']; o+=f'<circle cx="{mx}" cy="{my}" r="24" fill="#fff3cf"/><circle cx="{mx+9}" cy="{my-5}" r="20" fill="{SK[0] if my<gy/6 else SK[1]}"/>'
    hc=('#5a3a62','#3f2b4f') if on else ('#1c1d3d','#15162f')
    for k,c in enumerate(hc):
        b=gy-90+k*46; o+=f'<path d="M{-ox} {b+8}Q{-ox*.5} {b-40+k*14} 0 {b}Q{W*.2} {b-60+k*20} {W*.42} {b-6}T{W*.8} {b-20}T{W} {b-30}T{W+ox} {b-6}V{gy+4}H{-ox}Z" fill="{c}"/>'
    gr=('#55612f','#465226') if on else ('#232c3a','#1b2331')
    o+=f'<rect x="{-ox}" y="{gy}" width="{W+2*ox}" height="{H+oy-gy}" fill="{gr[0]}"/>'
    for _ in range(int((W+2*ox)/6)):
        x,y=R.uniform(-ox,W+ox),R.uniform(gy+8,H+oy); o+=f'<path d="M{x:.0f} {y:.0f}l-3 -9M{x:.0f} {y:.0f}l1 -11M{x:.0f} {y:.0f}l5 -8" stroke="{gr[1]}" stroke-width="2.4" stroke-linecap="round"/>'
    dx,dy,dw,dh=g['door']; cx=dx+dw/2
    o+=sh([(dx-12,gy),(dx+dw+12,gy),(cx+dw*1.25+oy*.55,H+oy+6),(cx-dw*1.25-oy*.55,H+oy+6)],'#a98a63' if on else '#474a5c',w=3)
    for _ in range(16):
        t=R.uniform(.1,.95); y=gy+t*(H-gy); hw=dw*.5+t*dw*.62; x=cx+R.uniform(-hw,hw); o+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{8+t*16:.0f}" ry="{4+t*7:.0f}" fill="{"#c4a57c" if on else "#5a5d70"}" stroke="{INK}" stroke-width="2" opacity=".9"/>'
    for tx,ts in g['trees']:
        c='#3a4a2a' if on else '#171f2c'; o+=pl(tx-9*ts,gy-70*ts,18*ts,74*ts,'#5a3519')
        for q in range(3): o+=sh([(tx,gy-(250-q*52)*ts),(tx+(46+q*16)*ts,gy-(150-q*46)*ts),(tx-(46+q*16)*ts,gy-(150-q*46)*ts)],c,w=3)
    x,y,w,h=g['body']; cs=['#a86536','#b4703d','#9c5c30'] if on else ['#6b4a48','#735049','#634344']
    o+=wall(x,y,w,h,cs,34,46,False)
    o+=pl(x-7,y,20,h,'#7a4522' if on else '#4b3238')+pl(x+w-13,y,20,h,'#7a4522' if on else '#4b3238')
    for wn in g['win']: o+=window(*wn,on)
    # 지붕
    rx,ry,rw,rh=g['roof']; ins=g['ins']; o+=pl(rx+rw*.76,ry-34,38,80,'#8a5a48' if on else '#4a3540')
    if on: o+=f'<g fill="#fff" opacity=".22"><circle cx="{rx+rw*.76+22}" cy="{ry-52}" r="11"/><circle cx="{rx+rw*.76+36}" cy="{ry-76}" r="15"/><circle cx="{rx+rw*.76+28}" cy="{ry-106}" r="19"/></g>'
    o+=cam(cx-75*g['ck'],ry-96*g['ck'],g['ck'],on)
    n=g['rn']
    for i in range(n):
        t0,t1=i/n,(i+1)/n; yy=ry+rh*t0; xl=rx+ins*(1-t0); xr=rx+rw-ins*(1-t0); xl2=rx+ins*(1-t1); xr2=rx+rw-ins*(1-t1); m=max(3,round((xr2-xl2)/54)); off=.5*(i%2)
        for k in range(-1,m+1):
            a=min(1,max(0,(k+off)/m)); b=min(1,max(0,(k+1+off)/m))
            if b-a<.02: continue
            o+=sh([(xl+(xr-xl)*a,yy),(xl+(xr-xl)*b,yy),(xl2+(xr2-xl2)*b,yy+rh/n+7),(xl2+(xr2-xl2)*a,yy+rh/n+7)],R.choice(['#8c3f2f','#9b4a35','#7f3829'] if on else ['#4a2b38','#53313d','#432633']),w=2.4)
    o+=pl(rx-6,ry+rh+2,rw+12,16,'#6b3b1b' if on else '#3f2a2e')
    # 간판
    sx,sy,sw,shh=g['sign']; o+=ln(sx+26,sy-16,sx+26,sy+6,INK,4,1,.5)+ln(sx+sw-26,sy-16,sx+sw-26,sy+6,INK,4,1,.5)+pl(sx,sy,sw,shh,'#d08c4a' if on else '#7d5a50',3.4,0)+nail(sx+12,sy+12)+nail(sx+sw-12,sy+12)+nail(sx+12,sy+shh-12)+nail(sx+sw-12,sy+shh-12)
    o+=txt(cx,sy+shh*.72,'지후 대여소',g['fs'],'#fff0cf' if on else '#cbbcae')
    # 문틀과 안쪽
    o+=rc(dx-13,dy-15,dw+26,dh+15,'#6b3b1b' if on else '#3f2a2e',sw=3.4)
    o+=f'<rect x="{dx}" y="{dy}" width="{dw}" height="{dh}" fill="{"#ffcf6b" if on else "#1a1428"}" stroke="{INK}" stroke-width="3"/>'
    if on:
        o+=f'<path d="M{dx+16} {dy+40}H{dx+dw-16}M{dx+16} {dy+96}H{dx+dw-16}" stroke="#c98838" stroke-width="7"/>'
        for r in range(2):
            for i in range(3): o+=photo(dx+36+i*(dw-72)/2,dy+8+r*56,24,0,'#fff2c9')
        o+=f'<path d="M{dx+14} {dy+dh}V{dy+dh*.62}H{dx+dw-14}V{dy+dh}Z" fill="#d99a4e"/><path d="M{dx+8} {dy+dh*.6}H{dx+dw-8}v12H{dx+8}Z" fill="#f0b765"/>'
    # 등불
    for s in (-1,1):
        lx=cx+s*(dw/2+g['lx']); ly=dy+g['ly']
        if on: o+=f'<circle cx="{lx}" cy="{ly+14}" r="46" fill="url(#gl)"/>'
        o+=f'<path d="M{lx-10} {ly}h20l4 26h-28z" fill="{"#ffe08a" if on else "#4a4660"}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M{lx-13} {ly}h26l-6 -9h-14z" fill="#4a2c16" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M{lx} {ly-9}v-10" stroke="{INK}" stroke-width="3"/>'
    if on: o+=f'<path d="M{dx} {gy}H{dx+dw}L{cx+dw*1.05+oy*.45} {H+oy}H{cx-dw*1.05-oy*.45}Z" fill="#ffd36b" opacity=".3"/>'
    for bx,by,bw,bh in g['crate']:
        o+=pl(bx,by,bw,bh/3,'#b97a42' if on else '#5d4348')+pl(bx,by+bh/3,bw,bh/3,'#a96c38' if on else '#553d43')+pl(bx,by+bh*2/3,bw,bh/3,'#b97a42' if on else '#5d4348')+pl(bx+4,by,11,bh,'#8a5129' if on else '#4b3238')+pl(bx+bw-15,by,11,bh,'#8a5129' if on else '#4b3238')
        if on: o+=photo(bx+bw*.36,by-26,30,-9,'#ffe9b8')+photo(bx+bw*.66,by-22,30,8,'#ffdf9c')
    if not on: o+=f'<rect width="{W}" height="{H}" fill="#0f0f2c" opacity=".22" transform="translate({-ox} {-oy}) scale({(W+2*ox)/W} {(H+2*oy)/H})"/>'
    return o
def door(w,h,sign,on=True):
    c=['#8e5227','#99592c','#84491f'] if on else ['#5b3b3c','#634143','#543537']
    o=wall(0,0,w,h,c,w/4-1,w/4+1)
    for yy in (.1,.82): o+=pl(3,h*yy,w-6,20,'#6b3b1b' if on else '#432c30')+nail(14,h*yy+10)+nail(w-14,h*yy+10)
    o+=f'<circle cx="{w/2}" cy="{h*.33}" r="31" fill="#6b3b1b" stroke="{INK}" stroke-width="3"/><circle cx="{w/2}" cy="{h*.33}" r="22" fill="{"#ffd873" if on else "#2a2140"}" stroke="{INK}" stroke-width="2.6"/><path d="M{w/2} {h*.33-22}v44M{w/2-22} {h*.33}h44" stroke="{INK}" stroke-width="3"/>'
    o+=f'<circle cx="{w-20}" cy="{h*.6}" r="8" fill="#ffc94a" stroke="{INK}" stroke-width="2.6"/><circle cx="{w-22}" cy="{h*.6-2}" r="2.2" fill="#fff"/>'
    o+=f'<path d="M{w/2-26} {h*.55}L{w/2} {h*.485}L{w/2+26} {h*.55}" fill="none" stroke="{INK}" stroke-width="2.4"/>'+nail(w/2,h*.485)+rc(w/2-38,h*.545,76,34,'#fff0cf',sw=2.8)+txt(w/2,h*.545+25,sign,23,'#b3261c' if not on else '#2f7a34','none',0)
    return o
def glow(cx,cy,r): return f'<radialGradient id="lt" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset=".45" stop-color="#ffc766" stop-opacity=".16"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient><radialGradient id="vg" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r*1.25}"><stop offset=".45" stop-color="#1c0d04" stop-opacity="0"/><stop offset="1" stop-color="#1c0d04" stop-opacity=".62"/></radialGradient>'
WC=['#a5663a','#ad6d3f','#9a5d33','#a1623a']
def nosign(x,y,k=1): return f'<g transform="translate({x} {y}) rotate(4) scale({k})">'+rc(-40,0,80,74,'#fffaf0',sw=2.6)+f'<circle cx="0" cy="29" r="20" fill="#fff" stroke="#e0352b" stroke-width="5"/><rect x="-10" y="22" width="20" height="14" rx="2" fill="#36200f"/><circle cx="0" cy="29" r="4" fill="#fff"/><path d="M-14 15L14 43" stroke="#e0352b" stroke-width="5"/>'+txt(0,67,'촬영 금지',14,'#36200f','none',0)+nail(0,5)+'</g>'
def shelf(x,y,w,h,ys):
    o=rc(x,y,w,h,'#4d2a14',sw=3.4)
    p=x+8
    while p<x+w-10: q=min(R.uniform(52,74),x+w-8-p); o+=pl(p,y+6,q,h-12,R.choice(['#6d4021','#643a1d','#74452400'[:7]]),1.8,.15); p+=q
    for yy in ys: o+=f'<rect x="{x+6}" y="{yy+12}" width="{w-12}" height="16" fill="#1c0d04" opacity=".35"/>'+pl(x+2,yy,w-4,13,'#d69a58',2.6,0)
    o+=pl(x-6,y-8,14,h+14,'#8a5129')+pl(x+w-8,y-8,14,h+14,'#8a5129')+pl(x-10,y-14,w+20,14,'#a96c38',2.8,0)
    return o
def ceil(W,h):
    o=wall(0,0,W,h,['#5d3519','#663b1d','#573116'],h/2-1,h/2+1,False); n=max(3,round(W/190))
    for i in range(n+1): o+=pl(W*i/n-14,h-18,28,34,'#7a4522',2.8,0)
    return o+f'<rect x="0" y="{h+2}" width="{W}" height="16" fill="#1c0d04" opacity=".25"/>'
def intph():
    W,H=412,915; o=wall(0,0,W,H,WC)+ceil(W,66)+shelf(14,352,384,338,[462,574,684])
    return f'<defs>{glow(206,190,560)}</defs>'+o+f'<rect width="{W}" height="{H}" fill="url(#lt)"/><rect width="{W}" height="{H}" fill="url(#vg)"/>'
def counter(W,H,y,top):
    o=f'<g transform="translate(0 {-y+14})">'; b=wall(-4,y+top-2,W+8,H-y-top+8,['#8a5129','#7f4822','#93572c'],64,86)+f'<rect x="0" y="{y+top}" width="{W}" height="14" fill="#1c0d04" opacity=".38"/>'+pl(-6,y,W+12,top,'#dca262',3,.2)
    return o+b+'</g>'
def intpc():
    W,H=1280,720; o=wall(0,0,W,H,WC,52,74)+ceil(W,52)
    o+=window(96,124,150,150,False).replace('#2a2140','#3b3470')+''.join(f'<circle cx="{R.uniform(150,192):.0f}" cy="{R.uniform(134,262):.0f}" r="1.6" fill="#fff"/>' for _ in range(8))+nosign(318,140,1.05)+shelf(392,352,872,262,[482,606])
    return f'<defs>{glow(760,150,900)}</defs>'+o+f'<rect width="{W}" height="{H}" fill="url(#lt)"/><rect width="{W}" height="{H}" fill="url(#vg)"/>'
def lamp():
    return f'<defs><radialGradient id="g"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset=".4" stop-color="#ffd36b" stop-opacity=".3"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs><circle cx="90" cy="104" r="88" fill="url(#g)"/><path d="M90 0V66" stroke="{INK}" stroke-width="4"/>'+sh([(74,64),(106,64),(134,98),(46,98)],'#c8502f',w=3)+f'<path d="M66 78L72 70" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><path d="M74 99a16 15 0 0 0 32 0z" fill="#fffbe0" stroke="{INK}" stroke-width="2.6"/>'
def desk(W,H):
    o=wall(0,0,W,H,['#b97a45','#c1824b','#b07140'],74,104,False)
    o+=f'<g fill="none" stroke="#5a3012" stroke-width="5" opacity=".22"><circle cx="{W*.86:.0f}" cy="{H*.9:.0f}" r="42"/></g>'
    return f'<defs>{glow(W/2,H*.4,max(W,H)*.72)}</defs>'+o+f'<rect width="{W}" height="{H}" fill="url(#lt)"/><rect width="{W}" height="{H}" fill="url(#vg)"/>'
GL='<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffe08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient></defs>'
PH=dict(pad=(150,60),lx=54,ly=-34,gy=782,door=(131,500,150,282),body=(18,282,376,500),roof=(-4,150,420,132),ins=52,rn=4,ck=.86,sign=(70,330,272,74),fs=42,win=[(44,546,62,100),(306,546,62,100)],moon=(58,66),trees=[(-108,.8),(-30,1.15),(440,1.25),(536,.85)],crate=[(306,722,92,66)])
PC=dict(pad=(260,120),lx=32,ly=34,gy=606,door=(565,338,150,268),body=(330,190,620,416),roof=(292,96,696,104),ins=70,rn=3,ck=.72,sign=(494,222,292,76),fs=44,win=[(384,372,128,118),(768,372,128,118)],moon=(150,84),trees=[(-196,.95),(-70,1.4),(70,1.25),(214,.85),(1066,.95),(1206,1.35),(1350,1),(1470,1.45)],crate=[(800,544,112,72),(376,560,84,56)])
A={}
def add(n,w,h,b,px=0,py=0): A[n]=(w+2*px,h+2*py,f'<g transform="translate({px} {py})">{b}</g>')
def room(W,H,ox,oy,ch,lx,ly,lr,a,b,extra=''):
    o=wall(-ox,-oy,W+2*ox,H+2*oy,WC,a,b)
    o+=f'<g transform="translate({-ox} 0)">{ceil(W+2*ox,ch)}</g>'+f'<rect x="{-ox}" y="{-oy}" width="{W+2*ox}" height="{oy+3}" fill="#3a1f0d"/>'+extra
    q=f'x="{-ox}" y="{-oy}" width="{W+2*ox}" height="{H+2*oy}"'
    return f'<defs>{glow(lx,ly,lr)}</defs>'+o+f'<rect {q} fill="url(#lt)"/><rect {q} fill="url(#vg)"/>'
def shrow(w,h,n):
    o=f'<rect width="{w}" height="{h}" fill="#5d3519"/>'
    for i in range(n): o+=f'<rect x="{w*i/n:.1f}" width="{w/n:.1f}" height="{h}" fill="{["#643a1d","#6d4021","#5d3519"][i%3]}"/><path d="M{w*i/n:.1f} 0V{h}" stroke="{INK}" stroke-width="2"/><path d="M{w*(i+.5)/n:.1f} {h*.2}V{h*.6}" stroke="#2a1508" stroke-width="1.6" opacity=".3"/>'
    return o+f'<rect width="{w}" height="15" fill="#1c0d04" opacity=".4"/>'+pl(-6,h-14,w+12,13,'#d69a58',2.6,0)
def counter2(W,H,top): return wall(-4,top-2,W+8,H-top+8,['#8a5129','#7f4822','#93572c'],64,86)+f'<rect x="0" y="{top}" width="{W}" height="14" fill="#1c0d04" opacity=".38"/>'+pl(-6,0,W+12,top,'#dca262',3,.2)
add('ext-ph',412,915,GL+ext(412,915,PH,True),150,60); add('ext-ph-x',412,915,GL+ext(412,915,PH,False)+f'<g transform="translate(131 500)">{door(150,282,"닫힘",False)}</g>',150,60)
add('ext-pc',1280,720,GL+ext(1280,720,PC,True),260,120); add('ext-pc-x',1280,720,GL+ext(1280,720,PC,False)+f'<g transform="translate(565 338)">{door(150,268,"닫힘",False)}</g>',260,120)
add('door',150,282,door(150,282,'열림')); add('lamp',180,196,lamp()); add('nosign',92,86,'<g transform="translate(46 4)">'+nosign(0,0)+'</g>')
add('room-ph',412,1040,room(412,1040,75,0,66,206,190,560,44,62),75,0)
add('room-pc',1280,720,room(1280,720,260,120,52,760,150,900,52,74,window(96,124,150,150,False).replace('#2a2140','#3b3470')+''.join(f'<circle cx="{R.uniform(150,192):.0f}" cy="{R.uniform(134,262):.0f}" r="1.6" fill="#fff"/>' for _ in range(8))),260,120)
add('row-ph',384,112,shrow(384,112,6)); add('row-pc',872,124,shrow(872,124,13))
add('crown',872,18,pl(1,2,870,14,'#a96c38',2.8,0)); add('post',14,240,pl(1,-8,12,256,'#8a5129',2.4,0))
add('cnt-ph',562,140,counter2(562,140,30)); add('cnt-pc',1800,240,counter2(1800,240,32))
add('desk-ph',562,1040,desk(562,1040)); add('desk-pc',1800,960,desk(1800,960))
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'); os.makedirs(OUT,exist_ok=True)
for n,(w,h,b) in A.items(): open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{b}</svg>')
json.dump({n:[w,h] for n,(w,h,_) in A.items()},open(f'{OUT}/list.json','w'))
