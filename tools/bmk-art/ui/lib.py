# 암시장 화면의 부품 (시안 원본 2026-12-30) · build.py 가 쓴다 · 그림은 @@이름@@ (icons/bmk · icons/u5)
import json
# ── 공용 조각
def im(n,x,y,w,ex='',cls='',alt=''): return f'<img src="@@{n}@@" alt="{alt}" draggable="false"{f""" class="{cls}" """ if cls else " "}style="position:absolute;left:{x}px;top:{y}px;width:{w}px;max-width:none;pointer-events:none;{ex}">'
def ol(t,sz,sw=None,ex='',c='#1f2227'): return f'<span class="ol" style="font-size:{sz}px;-webkit-text-stroke:{sw or max(2.6,round(sz*.19,1))}px {c};{ex}">{t}</span>'
CHART=[100,101.2,99.4,103,106.1,104.2,108.8,112,109.6,111.4,118.2,116,121.5,119.8,124.1,123.45,127.4]
def chart(x,y,w,h):
    lo,hi=min(CHART)-2,max(CHART)+3; P=[(x+i*w/(len(CHART)-1),y+h-(v-lo)/(hi-lo)*h) for i,v in enumerate(CHART)]; return ' '.join(f'{a:.1f},{b:.1f}' for a,b in P),P[-1]
def shop_ex(k,x,y,mode='full'):
    """환전소: 404 x 422 자리 (건물 372 x 404 · 바닥 = 414)"""
    pts,e=chart(14,16,148,70); o=im('ex',0,0,404)
    if mode=='full':
        led=f'''<svg width="280" height="102" viewBox="0 0 280 102" aria-hidden="true" style="position:absolute;left:62px;top:28px"><path d="M14 26H166M14 51H166M14 76H166M52 12V90M90 12V90M128 12V90" stroke="#3a2a5c" stroke-width="1.6"/><polyline class="draw" points="{{{{ apts }}}}" fill="none" stroke="{{{{ lc }}}}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle class="ping" cx="162" cy="{{{{ aey }}}}" r="7" fill="{{{{ lc }}}}"/><circle cx="162" cy="{{{{ aey }}}}" r="4.6" fill="#fff"/><g font-family="'U5 Body',sans-serif" text-anchor="end"><text x="270" y="42" font-size="31" fill="#ffe27a">{{{{ px }}}}</text><path d="{{{{ tri }}}}" fill="{{{{ dc }}}}" transform="translate(184 50)"/><text x="270" y="64" font-size="18" fill="{{{{ dc }}}}">{{{{ pct }}}}</text><text x="270" y="89" font-size="16" fill="#b9a8e0">{{{{ left }}}}</text></g></svg>'''
    else:
        led=f'''<svg width="280" height="102" viewBox="0 0 280 102" aria-hidden="true" style="position:absolute;left:62px;top:28px"><polyline class="draw" points="{{{{ mpts }}}}" fill="none" stroke="{{{{ lc }}}}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><circle class="ping" cx="116" cy="{{{{ mey }}}}" r="9" fill="{{{{ lc }}}}"/><g font-family="'U5 Body',sans-serif" text-anchor="end"><text x="272" y="52" font-size="43" fill="#ffe27a">{{{{ px }}}}</text><path d="{{{{ tri }}}}" fill="{{{{ dc }}}}" transform="translate(142 71) scale(1.25)"/><text x="272" y="87" font-size="28" fill="{{{{ dc }}}}">{{{{ pct }}}}</text></g></svg>'''
    o+=led
    o+='<svg class="spin" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true" style="position:absolute;left:91px;top:310px"><path d="M8 30C14 16 24 22 30 14C38 8 46 20 42 30C38 42 14 44 8 30Z" fill="#fff3d6" stroke="#1e1230" stroke-width="2.4"/><path d="M14 34C20 26 30 34 38 26C44 34 32 46 22 44Z" fill="#e0352b" stroke="#1e1230" stroke-width="2.4"/></svg><div style="position:absolute;left:213px;top:278px;width:132px;height:100px;overflow:hidden">'+im('spy',22,8,92,'','peek','스파이 지후')+'</div>'
    o+=im('sg-ex',42,178,176,'transform-origin:50% 14px','sway')
    return f'<div class="lit" style="position:absolute;left:{x}px;top:{y}px;width:404px;height:422px;transform:scale({k});transform-origin:0 0">{o}</div>'
def shop_sm(k,x,y,mode='full'):
    """연금공방: 420 x 462 자리 (건물 392 x 430 · 바닥 = 454)"""
    puff=''.join(f'<circle class="puff" cx="{337+d}" cy="66" r="{r}" fill="#ff7bf0" style="animation-delay:{-i*.95:.2f}s"/>' for i,(d,r) in enumerate(((0,11),(5,14),(-5,12),(3,15))))
    bub=''.join(f'<circle class="bub" cx="{c}" cy="404" r="{r}" fill="#e06bff" stroke="#1e1230" stroke-width="1.6" style="animation-delay:{-i*.55:.2f}s"/>' for i,(c,r) in enumerate(((242,5),(252,7),(259,4),(247,6))))
    o=f'<svg width="420" height="462" viewBox="0 0 420 462" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">{puff}</svg>'+im('lab',0,0,420)
    o+='<div class="glow" style="position:absolute;left:230px;top:272px;width:108px;height:182px;border-radius:54px 54px 0 0;background:radial-gradient(circle at 50% 68%,rgba(255,190,250,.75),rgba(255,120,240,0) 62%)"></div>'
    o+=im('witch',224,304,122,'transform-origin:50% 96%','stir','마녀 지후')+f'<svg width="420" height="462" viewBox="0 0 420 462" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">{bub}'
    o+='''<g class="bob"><circle cx="102" cy="360" r="30" fill="#ffd36b" opacity=".28"/><path d="M102 332L120 352L112 386H92L84 352Z" fill="#ffc21a" stroke="#1e1230" stroke-width="3.2" stroke-linejoin="round"/><path d="M102 332L104 352L92 386L84 352Z" fill="#ffe88a"/><path d="M84 352H120" stroke="#c98a00" stroke-width="2"/><path d="M102 332L120 352L112 386H92L84 352Z" fill="none" stroke="#1e1230" stroke-width="3.2" stroke-linejoin="round"/></g>
<g><path class="tail" d="M202 396q18 2 15-18" fill="none" stroke="#120b22" stroke-width="7" stroke-linecap="round"/><path d="M165 402C158 384 168 372 174 371L176 358L186 366H194L203 358L205 372C214 378 212 392 208 402Z" fill="#1d1333" stroke="#8f7bd0" stroke-width="2.4" stroke-linejoin="round"/><g class="blink"><circle cx="181" cy="379" r="3.6" fill="#ffe94a"/><circle cx="197" cy="379" r="3.6" fill="#ffe94a"/></g></g></svg>'''
    o+=im('sg-lab',53,222,170,'transform-origin:50% 14px;animation-delay:-1.4s','sway')
    return f'<div class="lit l2" style="position:absolute;left:{x}px;top:{y}px;width:420px;height:462px;transform:scale({k});transform-origin:0 0">{o}</div>'
def bulbs(w,y0,y1,sag,n):
    o=''; f=lambda t:(w*t,(1-t)**2*y0+2*t*(1-t)*((y0+y1)/2+sag*2)+t*t*y1)
    p=f'M0 {y0}Q{w/2} {(y0+y1)/2+sag*2} {w} {y1}'
    for i in range(n):
        x,y=f((i+.5)/n); c=['#ffd45e','#ff7bf0','#7ad7ff'][i%3]; o+=f'<path d="M{x-3.4:.1f} {y-1:.1f}h6.8v6h-6.8z" fill="#1e1230"/><circle class="bulb" cx="{x:.1f}" cy="{y+11:.1f}" r="14" fill="{c}" opacity=".3" style="animation-delay:{-(i%4)*.45:.2f}s"/><circle cx="{x:.1f}" cy="{y+10.5:.1f}" r="6" fill="{c}" stroke="#1e1230" stroke-width="2.2"/><circle cx="{x-2:.1f}" cy="{y+8.5:.1f}" r="1.7" fill="#fff"/>'
    return f'<svg width="{w}" height="160" viewBox="0 0 {w} 160" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none"><path d="{p}" fill="none" stroke="#1e1230" stroke-width="3.4"/>{o}</svg>'
def cloud(x,y,k,d,c='#3a2f6b'): return f'<svg class="drift" width="150" height="50" viewBox="-78 -36 150 50" aria-hidden="true" style="position:absolute;left:{x}px;top:{y}px;width:{150*k:.0f}px;height:{50*k:.0f}px;animation-delay:{d}s"><path d="M-70 12C-86 12 -84 -8 -64 -7C-62 -26 -34 -30 -24 -16C-12 -34 20 -32 24 -12C40 -22 60 -12 56 0C74 -2 76 12 62 12Z" fill="{c}"/></svg>'
CLO=['<path d="M-16 0H16L24 12L15 17V40H-15V17L-24 12Z" fill="#f2f4ff" stroke="#1e1230" stroke-width="2.6" stroke-linejoin="round"/>','<path d="M-9 0H9V26Q11 32 18 33V41H-3Q-9 40 -9 33Z" fill="#e0352b" stroke="#1e1230" stroke-width="2.6" stroke-linejoin="round"/><path d="M-9 7H9" stroke="#fff3d6" stroke-width="3"/>','<path d="M-15 0H15L18 44H4L0 18L-4 44H-18Z" fill="#5598f2" stroke="#1e1230" stroke-width="2.6" stroke-linejoin="round"/>','<path d="M-19 0H19L16 21Q0 32 -16 21Z" fill="#ffd45e" stroke="#1e1230" stroke-width="2.6" stroke-linejoin="round"/>']
def laundry(x,y,w,sag,L,k=1):
    o=''
    for i,(t,c) in enumerate(L):
        px=w*t; py=4+2*t*(1-t)*sag*2; o+=f'<g transform="translate({px:.0f} {py:.0f}) scale({k})"><g class="wind" style="animation-delay:{-i*.7:.1f}s">{CLO[c]}</g><path d="M-9 -4v8M9 -4v8" stroke="#d9a05a" stroke-width="4.4" stroke-linecap="round"/></g>'
    return f'<svg width="{w}" height="{int(sag+70)}" viewBox="0 0 {w} {int(sag+70)}" aria-hidden="true" style="position:absolute;left:{x}px;top:{y}px;overflow:visible;pointer-events:none"><path d="M0 4Q{w/2} {4+sag*2} {w} 4" fill="none" stroke="#1e1230" stroke-width="3"/>{o}</svg>'
CSS_ALLEY='''.sway{animation:sway 3.6s ease-in-out infinite}@keyframes sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
.spin{animation:spin 2.6s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.peek{animation:peek 7s ease-in-out infinite}@keyframes peek{0%,34%{transform:none}40%,46%{transform:translateY(96px)}50%{transform:translateY(96px) scaleX(-1)}58%,88%{transform:scaleX(-1)}93%{transform:translateY(96px) scaleX(-1)}94%{transform:translateY(96px)}}
.stir{animation:stir 1.5s ease-in-out infinite}@keyframes stir{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-3px)}}
.glow{animation:glow 2.4s ease-in-out infinite}@keyframes glow{50%{opacity:.35}}
.puff{transform-box:fill-box;transform-origin:50% 50%;animation:puff 3.8s ease-out infinite}@keyframes puff{0%{transform:scale(.3);opacity:0}15%{opacity:.85}100%{transform:translate(26px,-150px) scale(2.1);opacity:0}}
.bub{transform-box:fill-box;animation:bub 2.2s ease-out infinite}@keyframes bub{0%{transform:scale(.3);opacity:0}25%{opacity:1}80%{opacity:.9}100%{transform:translateY(-54px) scale(1.3);opacity:0}}
.bob{animation:bob 2.2s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-8px)}}
.tail{transform-box:fill-box;transform-origin:0 100%;animation:tail 2.8s ease-in-out infinite}@keyframes tail{50%{transform:rotate(26deg)}}
.blink{transform-box:fill-box;transform-origin:50% 50%;animation:blink 4.4s infinite}@keyframes blink{0%,93%,100%{transform:none}96%{transform:scaleY(.1)}}
.ping{transform-box:fill-box;transform-origin:50% 50%;animation:ping 1.4s ease-out infinite}@keyframes ping{from{transform:scale(.6);opacity:.9}to{transform:scale(2.4);opacity:0}}
.draw{stroke-dasharray:420;animation:draw 1.5s .5s ease-out both}@keyframes draw{from{stroke-dashoffset:420}to{stroke-dashoffset:0}}
.lit{animation:lit .9s .25s steps(1) both}.l2{animation-delay:.6s}@keyframes lit{0%{filter:brightness(.22)}30%{filter:brightness(1)}42%{filter:brightness(.3)}60%{filter:brightness(1)}70%{filter:brightness(.5)}80%,100%{filter:brightness(1)}}
.bulb{animation:bulb 1.8s ease-in-out infinite}@keyframes bulb{50%{opacity:.04}}
.wind{animation:wind 3.2s ease-in-out infinite}@keyframes wind{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
.drift{animation:drift 46s linear infinite}@keyframes drift{50%{transform:translateX(90px)}}'''
def box(x,y,w,h,st='',inner='',cls=''): return f'<div{f""" class="{cls}" """ if cls else " "}style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;box-sizing:border-box;{st}">{inner}</div>'
