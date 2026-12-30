"""암시장 그림 도우미: 지후 대여소 (tools/rent-art/art.py) 의 손그림 선을 그대로 쓰고 벽돌 · 돌 · 약병 · 달 … 을 더한다"""
import re,math,random,os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\','/')
src=open(ROOT+'/tools/rent-art/art.py',encoding='utf-8').read().split('\nGL=')[0].replace("INK='#36200f'","INK='#1e1230'").replace('#36200f','#1e1230')
exec(src)
D=os.path.dirname(os.path.abspath(__file__))
def seed(n): R.seed(n)
def el(cx,cy,rx,ry,f,s=INK,w=2.6,ex=''): return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{f}" stroke="{s}" stroke-width="{w}" {ex}/>'
def pa(d,f='none',s=INK,w=2.6,ex=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {ex}/>'
def g(b,x=0,y=0,k=1,r=0,ex=''): return f'<g transform="translate({x} {y}) rotate({r}) scale({k})" {ex}>{b}</g>'
def op(b,o): return f'<g opacity="{o}">{b}</g>'
def rad(i,cx,cy,r,st): return f'<radialGradient id="{i}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{a}" stop-color="{c}" stop-opacity="{o}"/>' for a,c,o in st)+'</radialGradient>'
def lin(i,x1,y1,x2,y2,st): return f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{a}" stop-color="{c}" stop-opacity="{o}"/>' for a,c,o in st)+'</linearGradient>'
def bricks(x,y,w,h,cs,m,bw=38,bh=17,cid='b'):
    o=f'<defs><clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath></defs><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{m}"/><g clip-path="url(#{cid})">'
    r=0; yy=y
    while yy<y+h:
        xx=x-(bw/2 if r%2 else 0)-R.uniform(0,6)
        while xx<x+w:
            q=bw*R.uniform(.82,1.12); c=R.choice(cs); o+=f'<path d="{wb([(xx+1.5,yy+1.5),(xx+q-1.5,yy+1.5),(xx+q-1.5,yy+bh-1.5),(xx+1.5,yy+bh-1.5)],.9)}" fill="{c}"/><path d="M{xx+5:.0f} {yy+4:.0f}H{xx+q-8:.0f}" stroke="#fff" stroke-width="1.6" opacity=".09"/>'; xx+=q
        yy+=bh; r+=1
    return o+'</g>'
def stones(x,y,w,h,cs,m,s=46,cid='s'):
    o=f'<defs><clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath></defs><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{m}"/><g clip-path="url(#{cid})">'
    yy=y; r=0
    while yy<y+h:
        bh=s*R.uniform(.62,.86); xx=x-R.uniform(0,s)
        while xx<x+w:
            q=s*R.uniform(.8,1.7); a=5; c=R.choice(cs)
            p=[(xx+a+2,yy+2),(xx+q-a,yy+2),(xx+q-2,yy+a+2),(xx+q-2,yy+bh-a),(xx+q-a,yy+bh-2),(xx+a+2,yy+bh-2),(xx+2,yy+bh-a),(xx+2,yy+a+2)]
            o+=f'<path d="{wb(p,1.3)}" fill="{c}"/><path d="M{xx+9:.0f} {yy+6:.0f}H{xx+q*.6:.0f}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".13"/><path d="M{xx+q*.3:.0f} {yy+bh-5:.0f}H{xx+q-8:.0f}" stroke="#000" stroke-width="3" stroke-linecap="round" opacity=".2"/>'
            if R.random()<.18: o+=f'<path d="M{xx+q*.5:.0f} {yy+6:.0f}l5 8l-4 7" fill="none" stroke="#000" stroke-width="1.6" opacity=".35"/>'
            xx+=q
        yy+=bh; r+=1
    return o+'</g>'
def bottle(x,y,k,c,kind=0,fill=.6,cork=True,lab=''): # 바닥 가운데 (x,y)
    if kind==0: body='M-9 -58V-40C-24 -34 -27 -22 -27 -14C-27 -3 -20 0 0 0C20 0 27 -3 27 -14C27 -22 24 -34 9 -40V-58Z'; H=40
    elif kind==1: body='M-8 -70V-52L-17 -44V-4Q-17 0 -12 0H12Q17 0 17 -4V-44L8 -52V-70Z'; H=48
    elif kind==2: body='M-7 -64V-44L-25 -6Q-27 0 -20 0H20Q27 0 25 -6L7 -44V-64Z'; H=44
    else: body='M-10 -46V-36C-22 -34 -22 -2 -14 0H14C22 -2 22 -34 10 -36V-46Z'; H=34
    i=f'bt{R.randrange(10**8)}'; top={0:-58,1:-70,2:-64,3:-46}[kind]; ly=-H*fill
    o=f'<clipPath id="{i}"><path d="{body}"/></clipPath><path d="{body}" fill="#dff0f5" opacity=".34"/><g clip-path="url(#{i})"><path d="M-40 {ly}Q-14 {ly-4} 0 {ly}T40 {ly}V4H-40Z" fill="{c}"/><path d="M-40 {ly}Q-14 {ly-4} 0 {ly}T40 {ly}v5Q14 {ly+9} 0 {ly+5}T-40 {ly+5}Z" fill="#fff" opacity=".35"/><circle cx="7" cy="{ly*.45}" r="3" fill="#fff" opacity=".5"/><circle cx="-4" cy="{ly*.25}" r="2" fill="#fff" opacity=".5"/><path d="M12 6V-60H40V6Z" fill="#000" opacity=".13"/></g>'
    o+=pa(body)+f'<path d="M{-18 if kind!=1 else -11} -12V-24" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>'
    if cork: o+=rc(-7,top-11,14,14,'#c98f55',sw=2.4,j=.5)
    return g(o,x,y,k)
def candle(x,y,k,h=34): return g(rc(-8,-h,16,h,'#fff3d2',sw=2.4,j=.6)+pa(f'M-8 {-h+3}q3 11 6 3q3 14 7 0','#fff3d2',INK,2)+pa(f'M0 {-h}v-7',w=2.4)+pa(f'M0 {-h-32}C11 {-h-19} 9 {-h-6} 0 {-h-6}C-9 {-h-6} -11 {-h-18} 0 {-h-32}Z','#ffb629',INK,2.4)+f'<path d="M0 {-h-20}C5 {-h-14} 4 {-h-8} 0 {-h-8}C-4 {-h-8} -5 {-h-13} 0 {-h-20}Z" fill="#fff4b8"/>',x,y,k)
def cloud(x,y,k,c,o=1): return g(f'<path d="M-70 12C-86 12 -84 -8 -64 -7C-62 -26 -34 -30 -24 -16C-12 -34 20 -32 24 -12C40 -22 60 -12 56 0C74 -2 76 12 62 12Z" fill="{c}" opacity="{o}"/>',x,y,k)
def moon(x,y,r,c='#fff3cf'): return f'<circle cx="{x}" cy="{y}" r="{r*1.7}" fill="{c}" opacity=".1"/><circle cx="{x}" cy="{y}" r="{r*1.32}" fill="{c}" opacity=".16"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/><circle cx="{x-r*.3}" cy="{y-r*.25}" r="{r*.2}" fill="#e6d3a0" opacity=".7"/><circle cx="{x+r*.35}" cy="{y+r*.2}" r="{r*.28}" fill="#e6d3a0" opacity=".6"/><circle cx="{x-r*.15}" cy="{y+r*.5}" r="{r*.13}" fill="#e6d3a0" opacity=".6"/>'
def pin(x,y,c='#e0352b',r=6): return f'<ellipse cx="{x+3}" cy="{y+5}" rx="{r}" ry="{r*.6}" fill="#000" opacity=".28"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{INK}" stroke-width="2"/><circle cx="{x-r*.3}" cy="{y-r*.35}" r="{r*.3}" fill="#fff" opacity=".85"/>'
def barrel(x,y,w,h):
    o=pa(f'M{x+w*.1} {y}Q{x-w*.08} {y+h/2} {x+w*.1} {y+h}H{x+w*.9}Q{x+w*1.08} {y+h/2} {x+w*.9} {y}Z','#8a5129',w=3)
    for i in (.32,.5,.68): o+=pa(f'M{x+w*i} {y+3}Q{x+w*(i+(i-.5)*.3)} {y+h/2} {x+w*i} {y+h-3}',w=1.8,ex='opacity=".5"')
    for q in (.2,.72): o+=pa(f'M{x+w*.03} {y+h*q}H{x+w*.97}v{h*.09}H{x+w*.03}Z','#6f7389',w=2.2)
    return o+el(x+w/2,y,w*.4,h*.07,'#a96c38')
def vig(W,H,c='#0b0618',o=.6,cx=None,cy=None,r=None,i='vv'):
    cx=W/2 if cx is None else cx; cy=H*.38 if cy is None else cy; r=r or H*.68
    return f'<defs>{rad(i,cx,cy,r,[(0.4,c,0),(1,c,o)])}</defs><rect width="{W}" height="{H}" fill="url(#{i})"/>'
def lampglow(cx,cy,r,c='#ffd98a',o=.55,i='lg'): return f'<defs>{rad(i,cx,cy,r,[(0,c,o),(.45,c,o*.3),(1,c,0)])}</defs><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{i})"/>'
OUT=os.path.join(D,'out'); os.makedirs(OUT,exist_ok=True); SC={}
def save(n,w,h,b,px=0,pt=0,pb=0,s=2): # px 좌우 · pt 위 · pb 아래 여백 (비율이 다른 화면용)
    SC[n]=(w+2*px,h+pt+pb,s); open(f'{OUT}/{n}.svg','w',encoding='utf-8').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w+2*px}" height="{h+pt+pb}" viewBox="{-px} {-pt} {w+2*px} {h+pt+pb}">{b}</svg>')
def pic(n,x,y,w,ex=''): return f'<image href="file:///{ROOT}/icons/bmk/{n}.webp" x="{x}" y="{y}" width="{w}" {ex}/>'
