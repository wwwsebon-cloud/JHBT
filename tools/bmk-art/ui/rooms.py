# 환전소 · 연금공방 안 (시안 원본 2026-12-30 · 게임에서는 세로 길이에 맞춰 gA 위 · gM 기계 · gL 아래 묶음이 줄어든다)
from lib import *
INK='#1e1230'
def o2(t,sz,sw=None,ex='',c='#fff'): return ol(t,sz,sw,f'color:{c};{ex}',INK)
KC=dict(y='#fdd668 #fec01d #c97a08',g='#7fe08f #45c463 #1f8a3c',p='#f08bfb #d94ff0 #8e1fa6',n='#a7a9bd #8d8fa6 #5b5d75',w='#b9794a #a4663a #6b3f22',v='#8a63b8 #7650a5 #4f3278')
def sk(k,r=11):
    a,b,c=KC[k].split(); return f'border:3px solid {INK};border-radius:{r}px;background:linear-gradient({a} 0 46%,{b} 46%);box-shadow:inset 0 -6px 0 {c},inset 0 0 0 1.5px rgba(255,255,255,.3);box-sizing:border-box;padding-bottom:5px'
def bt(k,x,y,w,h,inner,act='',cls='p',lab=''): 
    st=f'position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{sk(k)};display:flex;align-items:center;justify-content:center;gap:8px'
    if not act: return f'<div style="{st}">{inner}</div>'
    return f'<button type="button" onClick="{{{{ {act} }}}}" class="{cls}"{f""" aria-label="{lab}" """ if lab else " "}style="{st}">{inner}</button>'
def sif(k,b,on=False): return f'<sc-if value="{{{{ {k} }}}}" hint-placeholder-val="{{{{ {"true" if on else "false"} }}}}">{b}</sc-if>'
BK='<svg width="14" height="17" viewBox="0 0 15 17" aria-hidden="true"><path d="M11 2 4 8.5 11 15" fill="none" stroke="#fff3d6" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
G=lambda g,o,b: f'<div style="position:absolute;inset:0;pointer-events:none;transform-origin:{o};transform:{{{{ {g} }}}}">{b}</div>'
def head(w,k,back,cur,link=None,act='goBack'):
    st=f'height:46px;{sk(k,10)};padding:0 13px 5px;display:flex;align-items:center;gap:7px'
    b=f'<a href="{link}" aria-label="{back}" class="p" style="{st}">{BK}{o2(back,18,3.6,c="#fff3d6")}</a>' if link else f'<button type="button" aria-label="{back}" onClick="{{{{ {act} }}}}" class="p" style="{st}">{BK}{o2(back,18,3.6,c="#fff3d6")}</button>'
    c=''.join(f'<div style="{st}"><img src="@@{n}@@" alt="{a}" style="width:{s}px;height:{s}px;object-fit:contain">{o2(v,18,3.6,c="#fff3d6")}</div>' for n,a,v,s in cur)
    return f'<div style="position:absolute;z-index:2;left:12px;top:12px;width:{w-24}px;display:flex;gap:8px;align-items:center">{b}<span style="flex:1"></span>{c}</div>'
CUR=(('gem','다이아','{{ gem }}',26),('gold','골드','{{ gold }}',24))
def bubble(x,y,t,side='l'):
    return f'<div class="say" style="position:absolute;left:{x}px;top:{y}px;padding:10px 14px 11px;border:3px solid {INK};border-radius:14px;background:#fff;color:#2a1a40;font-size:16px;line-height:1;white-space:nowrap">{t}<svg width="20" height="15" viewBox="0 0 20 15" aria-hidden="true" style="position:absolute;{"left:26px" if side=="l" else "right:26px"};bottom:-14px"><path d="M2 0L8 12L18 0" fill="#fff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M1 -1H19V1.4H1Z" fill="#fff"/></svg></div>'
CSS_ROOM='''.p{transition:transform .08s}.p:active{transform:translateY(3px)}a{color:inherit;text-decoration:none}
.in .shut{animation:shut .62s .1s cubic-bezier(.6,0,.3,1) both}@keyframes shut{from{transform:none}to{transform:translateY(-104%)}}
.in .iris{animation:iris .6s .05s cubic-bezier(.5,0,.2,1) both}@keyframes iris{from{clip-path:circle(0 at 50% 42%)}to{clip-path:circle(130% at 50% 42%)}}
.in .pop{animation:pop .5s .5s cubic-bezier(.3,1.5,.5,1) both}@keyframes pop{from{transform:translateY(112%)}}
.nod{animation:nod 3.4s ease-in-out infinite;transform-origin:50% 100%}@keyframes nod{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1.4deg) translateY(-3px)}}
.say{transform-origin:30% 120%}.in .say{animation:say .3s .8s cubic-bezier(.3,1.7,.5,1) both}.shut{transform:translateY(-104%)}.soot{opacity:0}@keyframes say{from{transform:scale(0)}}
.run{animation:run .5s linear infinite}@keyframes run{0%,100%{transform:translate(0,0)}25%{transform:translate(1px,-1px)}50%{transform:translate(-1px,0)}75%{transform:translate(1px,1px)}}
.run2{animation:run2 .34s linear infinite;transform-origin:50% 100%}@keyframes run2{0%,100%{transform:rotate(-1.3deg)}50%{transform:rotate(1.3deg) translateY(-3px)}}
.tum{animation:gspin 2.8s linear infinite;transform-origin:50% 50%}@keyframes gspin{to{transform:rotate(360deg)}}.tum2{animation-duration:1.5s}
.wave{animation:wave 2.2s ease-in-out infinite}@keyframes wave{0%,100%{transform:translateX(-14px) rotate(-3deg)}50%{transform:translateX(10px) rotate(4deg)}}
.soap{transform-box:fill-box;animation:soap 4.4s ease-out infinite;opacity:0}@keyframes soap{0%{transform:scale(.3);opacity:0}15%{opacity:.95}80%{opacity:.8}100%{transform:translate(14px,var(--h)) scale(1.1);opacity:0}}
.in .gdraw{stroke-dasharray:1400;animation:gdraw 1.5s .7s ease-out both}@keyframes gdraw{from{stroke-dashoffset:1400}to{stroke-dashoffset:0}}
.gping{transform-box:fill-box;transform-origin:50% 50%;animation:gping 1.4s ease-out infinite}@keyframes gping{from{transform:scale(.6);opacity:.9}to{transform:scale(2.6);opacity:0}}
.in .ledon{animation:ledon .8s .45s steps(1) both}@keyframes ledon{0%{opacity:0}25%{opacity:1}38%{opacity:.15}60%{opacity:1}70%{opacity:.4}80%,100%{opacity:1}}
.hum{animation:hum 2.4s infinite}@keyframes hum{0%,8%,14%,100%{opacity:1}10%{opacity:.45}}
.gfly{opacity:0;animation:flyg .62s cubic-bezier(.4,0,.6,1) both}@keyframes flyg{0%{transform:translate(var(--a),var(--b)) scale(1.3);opacity:1}80%{opacity:1}100%{transform:none;opacity:0}}
.gush{opacity:0;animation:gush .95s cubic-bezier(.2,.6,.5,1) both}@keyframes gush{0%{transform:scale(.4);opacity:1}45%{opacity:1}100%{transform:translate(var(--a),var(--b)) rotate(320deg) scale(1.1);opacity:0}}
.rain{opacity:0;animation:rain 1.7s cubic-bezier(.3,.1,.7,1) infinite}@keyframes rain{0%{transform:translate(0,0) scale(.6);opacity:1}35%{transform:translate(calc(var(--a)*.6),-74px) rotate(120deg)}90%{opacity:1}100%{transform:translate(var(--a),150px) rotate(330deg);opacity:0}}
.puls{animation:puls .8s ease-in-out infinite}@keyframes puls{50%{transform:scale(1.03)}}.puls:active{animation:none;transform:translateY(3px)}
.cop{animation:cop 1.8s ease-in-out infinite}@keyframes cop{0%,100%{opacity:.1}50%{opacity:.75}}
.go .slam{animation:slam .36s 1.5s cubic-bezier(.3,1.4,.5,1) both}@keyframes slam{from{transform:rotate(-24deg) scale(3);opacity:0}}
.gstir{animation:gstir 1.7s ease-in-out infinite;transform-origin:50% 90%}@keyframes gstir{0%,100%{transform:rotate(-2.6deg)}50%{transform:rotate(2.6deg) translateY(-4px)}}
.joy{animation:joy .5s cubic-bezier(.3,0,.6,1) 4 alternate;transform-origin:50% 90%}@keyframes joy{to{transform:translateY(-22px) rotate(3deg)}}
.gbub{transform-box:fill-box;animation:gbub 2.4s ease-in infinite}@keyframes gbub{0%{transform:scale(0)}70%{transform:scale(1);opacity:1}82%,100%{transform:scale(1.35);opacity:0}}
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flame .5s ease-in-out infinite alternate}@keyframes flame{to{transform:scaleY(1.22) skewX(5deg)}}
.flick{animation:flick 1.3s ease-in-out infinite}@keyframes flick{0%,100%{opacity:.95}30%{opacity:.6}55%{opacity:.85}75%{opacity:.5}}
.orb{animation:orb 3s ease-in-out infinite}@keyframes orb{50%{transform:translateY(-12px) rotate(7deg)}}
.drip{animation:drip 1.5s ease-in infinite;transform-box:fill-box}@keyframes drip{0%{transform:scale(.2)}35%{transform:none;opacity:1}85%{transform:translateY(24px);opacity:1}100%{transform:translateY(26px);opacity:0}}
.go .drop{animation:drop .6s .22s cubic-bezier(.3,1.5,.5,1) both}@keyframes drop{from{transform:translateY(-190px)}}
.hang{animation:hang 2.6s ease-in-out infinite;transform-origin:50% 0}@keyframes hang{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
.go .toss{animation:toss .64s cubic-bezier(.35,.1,.6,1) both}@keyframes toss{0%{transform:translate(var(--a),-120px) scale(.5)}40%{transform:translate(calc(var(--a)*.5),-250px) scale(1.15,.12)}60%{transform:translate(calc(var(--a)*.25),-190px) scale(1.15)}78%{transform:translate(0,-70px) scale(1.05,.12)}92%{transform:scale(1.2,.9)}100%{transform:none}}
.go .up2{animation:up2 .55s cubic-bezier(.2,1.6,.4,1) both}@keyframes up2{from{transform:translateY(130px) scale(.2);opacity:0}}
.ray{animation:gspin 14s linear infinite}
.star{transform-box:fill-box;transform-origin:50% 50%;animation:star 1.1s ease-in-out infinite}@keyframes star{0%,100%{transform:scale(.2)}50%{transform:scale(1)}}
.soot{transform-box:fill-box;transform-origin:50% 50%}.go .soot{animation:soot 2.2s ease-out both}@keyframes soot{0%{transform:scale(.2);opacity:.95}60%{opacity:.8}100%{transform:translateY(-90px) scale(2);opacity:0}}
.cam{transition:transform .55s cubic-bezier(.4,0,.2,1)}.low{transition:transform .42s cubic-bezier(.5,0,.3,1),visibility .42s}'''
# ───────── 환전소 안: 세탁소
def ex_room(ph,link=None):
    m='ph' if ph else 'pc'; W,H=(412,915) if ph else(1280,720)
    LX,LY,LW,LH=(12,66,388,214) if ph else(590,74,668,336)
    wx,wy,k=(8,298,1) if ph else(40,128,1.45); ct=588 if ph else 556
    sx,sw=(254,152) if ph else(408,184); sh=sw*784/572; uh=sw*964/572; ch=sw*824/612
    o=im('lw-'+m,-100 if ph else -260,-60 if ph else -120,612 if ph else 1800); bg=''
    # 뒤 세탁기 돌아가는 빨래
    for x,y in(((402,374),(402,570)) if ph else((750,508),(934,508),(1118,508),(1210,408))): o+=f'<svg class="tum" width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="position:absolute;left:{x-19}px;top:{y-19}px;opacity:.8"><path d="M5 22Q12 9 21 14T34 21Q28 34 19 33T5 22Z" fill="#fff3d6" stroke="{INK}" stroke-width="2"/></svg>'
    # 전광판
    f=lambda a,b: a if ph else b
    led=im('led-'+m,-4,-80,LW+8)
    led+=f'''<svg class="ledon" width="{LW}" height="{LH}" viewBox="0 0 {LW} {LH}" role="img" aria-label="시세" style="position:absolute;left:0;top:0;overflow:visible;font-family:'U5 Body',sans-serif">'''
    y0,y1,x0,x1=f((92,194,26,364),(140,308,38,630))
    led+=''.join(f'<path d="M{x0} {y0+(y1-y0)*i/3:.0f}H{x1}" stroke="#3a2a5c" stroke-width="1.6"/>' for i in range(4))+''.join(f'<path d="M{x0+(x1-x0)*i/7:.0f} {y0}V{y1}" stroke="#2c2048" stroke-width="1.6"/>' for i in range(8))
    led+=sif('has',f'<path d="{{{{ avgD }}}}" stroke="#58b8ff" stroke-width="{f(2.4,3)}" stroke-dasharray="4 7" stroke-linecap="round"/><text x="{x0+4}" y="{{{{ avgY }}}}" font-size="{f(14,18)}" fill="#7cc8ff">산 시세 {{{{ avg }}}}</text>',True)
    led+=sif('out',f'<rect x="{x0}" y="{y1-f(26,42)}" width="{x1-x0}" height="{f(26,42)}" fill="#ff4a3a" opacity=".28"/>')
    led+=f'<polyline class="gdraw" points="{{{{ pts }}}}" fill="none" stroke="{{{{ lc }}}}" stroke-width="{f(4.4,6)}" stroke-linejoin="round" stroke-linecap="round"/><circle class="gping" cx="{{{{ ex }}}}" cy="{{{{ ey }}}}" r="{f(8,11)}" fill="{{{{ lc }}}}"/><circle cx="{{{{ ex }}}}" cy="{{{{ ey }}}}" r="{f(5,7)}" fill="#fff"/>'
    led+=f'<text x="{f(26,38)}" y="{f(65,98)}" font-size="{f(48,78)}" fill="{{{{ pc }}}}">{{{{ px }}}}</text><path d="{{{{ tri }}}}" fill="{{{{ dc }}}}" transform="translate({f(182,300)} {f(48,72)}) scale({f(1,1.6)})"/><text x="{f(200,328)}" y="{f(62,94)}" font-size="{f(20,32)}" fill="{{{{ dc }}}}">{{{{ pct }}}}</text>'
    led+=sif('live',f'<g text-anchor="end"><text x="{f(364,630)}" y="{f(38,54)}" font-size="{f(14,19)}" fill="#b9a8e0">다음 시세</text><text x="{f(364,630)}" y="{f(66,96)}" font-size="{f(26,40)}" fill="#fff3d6">{{{{ left }}}}</text></g>',True)+'</svg>'
    led+=sif('up',f'<div class="cop" style="position:absolute;inset:4px;border-radius:6px;box-shadow:0 0 0 5px #ffd84a,0 0 34px 8px rgba(255,214,74,.8);pointer-events:none"></div>')
    led+=sif('out',f'<div style="position:absolute;left:0;right:0;top:{f(96,150)}px;display:grid;place-items:center;transform:rotate(-8deg)"><div class="slam" style="padding:{f("9px 18px 11px","14px 30px 17px")};border:{f(5,7)}px solid #ff3b30;border-radius:10px;background:#1a0612;color:#ff5a4a;font:400 {f(40,66)}px/1 \'U5 Title\',sans-serif">상장폐지</div></div>')
    bg=o; o=''; A_=box(LX,LY,LW,LH,'',led); M_=''
    o+=sif('up',f'<div style="position:absolute;left:{sx-120}px;top:{ct-uh-60:.0f}px;width:{sw+240}px;height:{uh+120:.0f}px;background:radial-gradient(closest-side,rgba(255,220,90,.75),rgba(255,190,40,0));pointer-events:none"></div>')
    # 스파이
    spy=lambda n,h,c: f'<div style="position:absolute;left:{sx-20}px;top:{ct-h-40:.0f}px;width:{sw+40}px;height:{h+40:.0f}px;overflow:hidden;pointer-events:none"><div class="pop">'+im(n,20,40,sw,'',c,'스파이 지후')+f'<div style="height:{h+40:.0f}px"></div></div></div>'
    o+=sif('calm0',spy('spy',sh,'nod'),True)+sif('up',spy('spyup',uh,'nod'))+sif('out',im('chalk',sx,ct-ch+4,sw,'','','스파이 지후가 있던 자리'))
    # 세탁기
    g=lambda n,x,y,w,r=0: f'<img src="@@{n}@@" alt="" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;transform:rotate({r}deg)">'
    gems=g('gem',52,96,50,10)+g('gem',14,62,40,-40)+g('gem',92,50,44,70)+g('gem',50,16,38,150)
    coins=''.join(g('gold',x,y,42,r) for x,y,r in((10,58,0),(34,92,20),(70,100,-10),(100,78,30),(46,54,40),(80,44,-30),(26,20,10),(64,8,0),(104,30,14)))
    water=f'<svg class="wave" width="190" height="120" viewBox="0 0 190 120" aria-hidden="true" style="position:absolute;left:-18px;top:62px"><path d="M0 18Q24 4 48 18T96 18T144 18T192 18V120H0Z" fill="{{{{ wat }}}}" opacity=".8"/><path d="M0 18Q24 4 48 18T96 18T144 18T192 18" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/></svg>'
    glass='<svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="M24 62A58 58 0 0 1 66 22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/><path d="M22 82v6" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/><circle cx="78" cy="78" r="76" fill="none" stroke="#0b0618" stroke-width="7" opacity=".35"/></svg>'
    drum=sif('has',water,True)+sif('gemIn',f'<div class="tum" style="position:absolute;inset:0">{gems}</div>',True)+sif('up',f'<div class="tum tum2" style="position:absolute;inset:0">{coins}</div>')+sif('out','<svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="M20 30Q60 46 92 6M10 62Q70 74 126 20M14 14L88 92M58 2Q56 40 6 66" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/></svg>')
    soap=''.join(f'<circle class="soap" cx="{x}" cy="{y}" r="{r}" fill="#dff6ff" fill-opacity=".55" stroke="#fff" stroke-width="2.4" style="animation-delay:{-i*.9:.1f}s"/>' for i,(x,y,r) in enumerate(((60,10,9),(110,6,13),(160,12,8),(200,8,11),(84,2,6))))
    wm=im('wm',-4,-4,258)+f'<div style="position:absolute;left:91px;top:23px;width:86px;height:30px;display:grid;place-items:center;font-size:23px;line-height:1;color:{{{{ rateC }}}};white-space:nowrap">{{{{ rate }}}}</div>'+f'<div style="position:absolute;left:47px;top:100px;width:156px;height:156px;border-radius:50%;overflow:hidden">{drum}{glass}</div>'+sif('has',f'<svg width="250" height="60" viewBox="0 0 250 60" aria-hidden="true" style="--h:{f(-26,-110)}px;position:absolute;left:0;top:0;overflow:visible;pointer-events:none">{soap}</svg>',True)
    wm+=sif('up',''.join(f'<img class="rain" src="@@gold@@" alt="" style="--a:{a}px;position:absolute;left:104px;top:150px;width:42px;animation-delay:{-i*.24:.2f}s">' for i,a in enumerate((-130,96,-60,150,20,-100,70))))
    wm+=sif('flying',''.join(f'<img class="gfly" src="@@gem@@" alt="" style="--a:{a}px;--b:{b}px;position:absolute;left:{100+i*8}px;top:{150+i%2*14}px;width:44px;animation-delay:{i*.06:.2f}s">' for i,(a,b) in enumerate(f(((-60,300),(30,310),(110,300),(190,310),(60,330)),((330,260),(400,250),(470,262),(540,250),(600,262))))))
    wm+=sif('gushing',''.join(f'<img class="gush" src="@@gold@@" alt="" style="--a:{a}px;--b:{b}px;position:absolute;left:104px;top:150px;width:46px;animation-delay:{i*.03:.2f}s">' for i,(a,b) in enumerate(((250,-400),(210,-360),(280,-330),(-90,-200),(60,-260),(150,-300),(-40,-280),(230,-250),(100,-190),(10,-220),(190,-420),(-110,-90)))))
    o+=f'<div style="position:absolute;left:{wx}px;top:{wy}px;width:250px;height:296px;transform:scale({k});transform-origin:0 0"><div class="{{{{ shake }}}}" style="width:250px;height:296px">{wm}</div></div>'
    o+=sif('out',f'<div style="position:absolute;inset:-300px -700px;background:rgba(18,4,26,.42);pointer-events:none"></div><div class="cop" style="position:absolute;left:-30%;top:0;width:90%;height:80%;background:radial-gradient(closest-side,rgba(255,50,60,.6),rgba(255,50,60,0));pointer-events:none"></div><div class="cop" style="position:absolute;right:-30%;top:0;width:90%;height:80%;background:radial-gradient(closest-side,rgba(60,110,255,.65),rgba(60,110,255,0));animation-delay:-.9s;pointer-events:none"></div>')
    M_=o; o=''
    # 카운터
    o+=im('ct-'+m,-100 if ph else -260,ct,612 if ph else 1800)
    B_=sif('calm',bubble(*f((222,320,'{{ say }}','r'),(432,250,'{{ say }}'))),True)+sif('up',bubble(*f((252,288,'{{ say }}','r'),(428,190,'{{ say }}','r'))))+sif('notime',bubble(*f((222,320,'{{ say }}','r'),(432,250,'{{ say }}')))); o+=sif('out',f'<div style="position:absolute;left:{f(272,430)}px;top:{ct-34}px;padding:13px 16px;transform:rotate(-5deg);background:#fffdf2;border:2.5px solid {INK};font-size:18px;line-height:1">찾지 마세요</div>')
    # 세탁표 + 팔기
    tx,ty,tw,th=f((12,626,388,76),(40,604,470,88)); hw=f(168,206)
    row=lambda a,b: f'<span style="display:flex;justify-content:space-between;align-items:center;font-size:{f(15,18)}px;line-height:1"><span style="color:#6a4f2c">{a}</span><span style="display:flex;align-items:center;gap:3px;font-size:{f(18,21)}px">{b}</span></span>'
    tk=box(0,0,hw,th,f'border:3px solid {INK};border-right:0;border-radius:10px 0 0 10px;background:#fff6da;padding:0 {f(14,18)}px 0 {f(12,16)}px;display:flex;flex-direction:column;justify-content:center;gap:{f(9,12)}px;color:#2a1a40',row('내 주식','<img src="@@gem@@" alt="다이아" style="width:22px;height:22px">{{ dia }}')+row('산 시세','{{ avg }}'))+f'<svg width="12" height="{th}" viewBox="0 0 12 {th}" aria-hidden="true" style="position:absolute;left:{hw-6}px;top:0"><path d="M6 8V{th-6}" stroke="{INK}" stroke-width="3" stroke-dasharray="5 6"/></svg>'
    sell=lambda c: bt('y',hw,0,tw-hw,th,f'<span style="display:flex;flex-direction:column;align-items:center;gap:6px">{o2("모두 팔기",f(18,21),3.8)}<span style="display:flex;align-items:center;gap:5px"><img src="@@gold@@" alt="골드" style="width:{f(28,34)}px">{o2("{{ worth }}",f(26,32),5)}</span></span>','sell',c)
    o+=sif('open',box(tx,ty,tw,th,'',sif('has',tk,True)+sif('gemIn',sell('p'),True)+sif('up',sell('puls'))+sif('none',f'<div style="position:absolute;inset:0;{sk("n")};display:grid;place-items:center">{o2("가진 주식이 없습니다",f(20,23),4,c="#eceaf6")}</div>')),True)
    # 사기
    ax,ay,aw,ah=f((12,714,388,190),(540,584,712,124))
    am=''
    for i,v in enumerate((10,50,100,200)):
        q=f((12+i*92,40,88,72),(16+i*106,44,98,66)); z=(24,28,32,36)[i]
        am+=f'<button type="button" onClick="{{{{ a{v}.go }}}}" aria-label="다이아 {v}" aria-pressed="{{{{ a{v}.on }}}}" class="p" style="position:absolute;left:{q[0]}px;top:{q[1]}px;width:{q[2]}px;height:{q[3]}px;border:3px solid {INK};border-radius:11px;box-sizing:border-box;background:{{{{ a{v}.bg }}}};box-shadow:{{{{ a{v}.sh }}}};opacity:{{{{ a{v}.op }}}};padding-bottom:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px"><img src="@@gem@@" alt="" style="width:{z}px;height:{z}px">{o2(v,19,4)}</button>'
    b=f((12,122,362,56),(452,36,242,76)); on=bt('g',*b,o2('사기',26,5),'buy'); off=f'<div style="position:absolute;left:{b[0]}px;top:{b[1]}px;width:{b[2]}px;height:{b[3]}px;{sk("n")};display:grid;place-items:center">{o2("사기",26,5,c="#eceaf6")}</div>'
    o+=sif('open',box(ax,ay,aw,ah,f'border:3px solid {INK};border-radius:14px;background:#4a1f2c;box-shadow:inset 0 0 0 2px #7a3a48',f'<div style="position:absolute;left:14px;right:14px;top:10px;display:flex;justify-content:space-between;align-items:center">{o2("주식 사기",20,4,c="#fff3d6")}<span style="display:flex;align-items:center;gap:4px;font-size:16px;line-height:1;color:#ffdcc4">오늘 <img src="@@gem@@" alt="다이아" style="width:20px;height:20px">{{{{ quota }}}} 남음</span></div>'+am+sif('can',on,True)+sif('cant',off)),True)
    # 상장폐지 정산
    qx,qy,qw,qh=f((12,640,388,250),(400,592,560,112))
    o+=sif('out',box(qx,qy,qw,qh,f'border:3px solid {INK};border-radius:14px;background:#4a1f2c;box-shadow:inset 0 0 0 2px #7a3a48',f'<div style="position:absolute;left:{f(0,26)}px;top:{f(30,20)}px;width:{f(382,250)}px;display:flex;flex-direction:column;align-items:{f("center","flex-start")};gap:{f(16,12)}px"><span style="font-size:18px;line-height:1;color:#ffdcc4">자동으로 팔렸습니다</span><span style="display:flex;align-items:center;gap:8px"><img src="@@gold@@" alt="골드" style="width:{f(56,42)}px">{o2("{{ worth }}",f(52,40),f(8,6.4))}</span></div>'+bt('y',*f((14,164,354,68),(320,18,218,72)),o2('확인',26,5),'deadOk')))
    o+=sif('notime',box(*f((12,714,388,190),(540,584,712,124)),sk('n')+';display:grid;place-items:center',o2('서버 시간 확인 중',f(22,28),4.4,c='#eceaf6')))
    o=bg+f'<div style="position:absolute;inset:0;pointer-events:none;z-index:{{{{ lz }}}}">{G("gA","206px 66px",A_)}</div>'+G('gM',f'206px {ct}px',M_)+G('gL','206px 915px',o)+G('gU',f'206px {ct}px',B_)+head(W,'w','골목',CUR,link)
    o+=f'<div class="shut" aria-hidden="true" style="position:absolute;z-index:3;{{{{ rx }}}};background:repeating-linear-gradient(#5d7a74 0 26px,#48635e 26px 32px,#1e2f2b 32px 35px);border-bottom:14px solid #1e2f2b;box-sizing:border-box;pointer-events:none"></div>'
    return f'<div class="{{{{ mv }}}}" style="{{{{ rt }}}}"><div style="{{{{ rc }}}}">{o}</div></div>'
# ───────── 연금공방 안
GR=dict(common=('glc','일반'),rare=('glr','희귀'),epic=('gle','영웅'),legend=('gll','전설'))
def lab_room(ph,link=None):
    m='ph' if ph else 'pc'; W,H=(412,915) if ph else(1280,720); f=lambda a,b: a if ph else b
    cx,cy,ck=f((63,206,.62),(92,330,.86)); ww,wx,wy=f((196,108,88),(270,155,170))
    s=im('work-'+m,f(-100,-260),f(-60,-120),f(612,1800))
    for i,(x,y,h) in enumerate(f(((20,372,34),(392,366,26)),((60,430,34),(490,410,28),(1240,460,34)))): s+=f'<div class="flick" style="position:absolute;left:{x-60}px;top:{y-h-78}px;width:120px;height:120px;background:radial-gradient(closest-side,rgba(255,206,110,.7),rgba(255,182,41,0));animation-delay:{-i*.5}s"></div>'
    bg=s; s=''
    if not ph: s+=im('alb',496,424,142)+'<svg width="142" height="149" viewBox="-4 -4 218 228" aria-hidden="true" style="position:absolute;left:496px;top:424px"><circle class="drip" cx="180" cy="134" r="6" fill="#e06bff" stroke="#1e1230" stroke-width="2.4"/>'+''.join(f'<circle class="gbub" cx="{x}" cy="{y}" r="{r}" fill="#b6ffd6" stroke="#1e1230" stroke-width="2" style="animation-delay:{-i*.7}s"/>' for i,(x,y,r) in enumerate(((44,136,7),(74,134,9),(92,138,6))))+'</svg>'
    s+=f'<div style="position:absolute;left:{wx-60}px;top:{wy-10}px;width:{ww+120}px;height:{ww+120}px;background:radial-gradient(closest-side,{{{{ glow }}}},transparent);opacity:.55;pointer-events:none"></div>'
    s+=sif('win',f'<div class="ray" aria-hidden="true" style="position:absolute;left:{wx+ww/2-f(230,330)}px;top:{cy-f(250,330)}px;width:{f(460,660)}px;height:{f(460,660)}px;background:repeating-conic-gradient(rgba(255,226,120,.6) 0 12deg,transparent 12deg 30deg);-webkit-mask-image:radial-gradient(closest-side,#000 20%,transparent);mask-image:radial-gradient(closest-side,#000 20%,transparent)"></div>')
    s+=f'<div class="{{{{ wit }}}}" style="position:absolute;left:{wx}px;top:{wy}px;width:{ww}px;height:{ww*1.24:.0f}px;{{{{ witF }}}}">'+im('witch',0,0,ww,'','','마녀 지후')+'</div>'
    # 떠 있는 조각
    P=f(((70,150,50),(300,136,56),(322,216,42)),((96,232,74),(420,206,84),(452,320,60)))
    for q,(n,_) in GR.items(): s+=sif('f_'+q,''.join(f'<img class="orb" src="@@{n}@@" alt="" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;filter:drop-shadow(0 0 7px rgba(255,255,255,.65));animation-delay:{-i*.9}s">' for i,(x,y,w) in enumerate(P)),q=='epic')
    # 솥
    if ph:
        q='<rect x="-460" y="470" width="1332" height="190" fill="#2d273e"/>'
        for i in range(5):
            x=-460+(i%2)*-34
            while x<860: w_=62+((x*7+i*13)%5)*6; q+=f'<rect x="{x}" y="{486+i*34}" width="{w_-5}" height="29" rx="6" fill="{["#5b5570","#645e7a","#524c67","#6a6480"][(x+i*3)%4]}"/><path d="M{x+8} {493+i*34}h{w_*.4:.0f}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".14"/>'; x+=w_
        s+=f'<svg width="412" height="200" viewBox="0 462 412 200" aria-hidden="true" style="position:absolute;left:0;top:462px;overflow:visible">{q}<rect x="-460" y="462" width="1332" height="17" rx="3" fill="#8a84a4" stroke="{INK}" stroke-width="3"/><path d="M-450 467H860" stroke="#fff" stroke-width="2.4" opacity=".25"/><path d="M-460 484H872" stroke="#0b0618" stroke-width="8" opacity=".35"/></svg>'
    c=im('cauld',0,0,460)+f'<svg width="460" height="420" viewBox="0 0 460 420" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible"><ellipse cx="230" cy="70" rx="190" ry="29" fill="{{{{ liq }}}}" stroke="{INK}" stroke-width="3" style="transition:fill .35s"/><path d="M50 64C110 46 350 44 410 64C356 54 110 54 50 64Z" fill="#fff" opacity=".55"/>'
    c+=''.join(f'<ellipse class="gbub" cx="{x}" cy="{y}" rx="{r}" ry="{r*.82:.1f}" fill="{{{{ liq2 }}}}" stroke="{INK}" stroke-width="2.6" style="animation-delay:{-i*.43:.2f}s"/>' for i,(x,y,r) in enumerate(((110,72,17),(170,82,11),(262,64,22),(334,76,14),(300,84,9),(210,62,9))))
    c+=''.join(f'<path class="flame" d="M{x-32} 424C{x-46} {424-h*.5:.0f} {x-8} {424-h*.55:.0f} {x} {424-h}C{x+14} {424-h*.6:.0f} {x+44} {424-h*.45:.0f} {x+32} 424Z" fill="{q}" stroke="{INK}" stroke-width="3.4" stroke-linejoin="round" style="animation-delay:{-i*.17:.2f}s"/>' for i,(x,h,q) in enumerate(((96,62,'#ff7a1f'),(150,46,'#ffa62b'),(214,58,'#ff7a1f'),(274,44,'#ffa62b'),(330,64,'#ff7a1f'),(376,44,'#ffa62b'))))+'</svg>'
    for j in range(5):
        x,y=230+(j-2)*75-32,200+(-14,2,8,2,-14)[j]
        c+=f'<div style="position:absolute;left:{x}px;top:{y}px;width:64px;height:64px;box-sizing:border-box;border:4px solid {INK};border-radius:50%;background:#1a1426;box-shadow:inset 0 5px 0 rgba(0,0,0,.5)"></div>'+''.join(sif(f'c{j}.{a}',f'<img class="{{{{ c{j}.cls }}}}" src="@@{n}@@" alt="{t}" style="--a:{(2-j)*75}px;position:absolute;left:{x-3}px;top:{y-3}px;width:70px">') for a,n,t in(('g','c1','금'),('s','c0','은')))
    s+=f'<div style="position:absolute;left:{cx}px;top:{cy}px;width:460px;height:420px;transform:scale({ck});transform-origin:0 0">{c}</div>'
    # 결과
    ry=cy+f(14,26)
    s+=sif('bad',f'<svg width="300" height="260" viewBox="0 0 300 260" aria-hidden="true" style="position:absolute;left:{wx+ww/2-150}px;top:{cy-120}px">'+''.join(f'<circle class="soot" cx="{x}" cy="{y}" r="{r}" fill="#2b2338" style="animation-delay:{i*.09:.2f}s"/>' for i,(x,y,r) in enumerate(((90,170,40),(150,150,54),(210,172,42),(120,120,36),(184,116,40))))+'</svg>')
    res=''.join(sif('t_'+q,f'<img src="@@{n}@@" alt="{t} 조각" style="width:{f(92,120)}px;height:{f(92,120)}px;margin-right:-4px;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 9px #fff)">') for q,(n,t) in GR.items())
    s+=sif('done',f'<div class="up2" style="position:absolute;left:{wx+ww/2-160}px;top:{ry}px;width:320px;height:{f(92,120)}px;display:flex;align-items:center;justify-content:center">{res}{o2("+{{ got }}",f(58,76),f(9,11))}</div>')
    s+=sif('win',f'<svg width="{f(360,480)}" height="260" viewBox="0 0 360 260" aria-hidden="true" style="position:absolute;left:{wx+ww/2-f(180,240)}px;top:{ry-90}px;pointer-events:none">'+''.join(f'<path class="star" d="M{x} {y-r}Q{x+r*.15:.1f} {y-r*.15:.1f} {x+r} {y}Q{x+r*.15:.1f} {y+r*.15:.1f} {x} {y+r}Q{x-r*.15:.1f} {y+r*.15:.1f} {x-r} {y}Q{x-r*.15:.1f} {y-r*.15:.1f} {x} {y-r}Z" fill="#fff" stroke="{INK}" stroke-width="2" style="animation-delay:{-i*.27:.2f}s"/>' for i,(x,y,r) in enumerate(((40,90,18),(320,70,22),(300,180,15),(60,190,14),(110,40,12),(250,30,14))))+'</svg>')
    o=f'<div class="cam" style="position:absolute;inset:0;transform-origin:{f("206px 330px","290px 470px")};{{{{ camL }}}}">{bg}{G("gS",f("206px 0px","0 0"),s)}</div>'
    # 던지기 간판
    T_=sif('toss',f'<div class="drop" style="position:absolute;left:{W/2-143}px;top:{f(34,-6)}px;width:286px;height:130px"><div class="hang" style="width:286px;height:130px">'+im('sign',0,0,286)+f'<div style="position:absolute;left:0;right:0;top:39px;height:82px;display:grid;place-items:center">'+sif('tossing',o2('금 {{ need }}개 필요',37,7,c='#fff3d6'),True)+sif('done',o2('{{ rs }}',48,8.4,c='{{ rsc }}'))+'</div></div></div>'); o+=G('gT','206px 0px',T_)
    # 아래 판: 책 + 약병
    bx,by,bw,bh=f((8,482,396,232),(640,116,604,408)); rh=f(64,116); tw_,thh=f((128,50),(160,58))
    L_=f'<div class="lowsay">{bubble(*f((250,64,"{{ lsay }}"),(402,150,"{{ lsay }}")))}</div>'; low=''
    for i,(d,t) in enumerate((('dU','등급 올리기'),('dD','등급 내리기'))): low+=f'<button type="button" onClick="{{{{ {d}.go }}}}" aria-pressed="{{{{ {d}.on }}}}" style="position:absolute;left:{bx+18+i*(tw_+6)}px;top:{{{{ {d}.y }}}};width:{tw_}px;height:{thh}px;border:3px solid {INK};border-radius:12px 12px 0 0;background:{{{{ {d}.bg }}}};padding-bottom:8px;box-sizing:border-box">{o2(t,f(17,21),4)}</button>'
    low+=im('bk-'+m,bx-3,by-3,bw+6)
    def rows(T):
        r=''
        for i,(a,c_,b) in enumerate(T):
            z=f(46,76); r+=f'<button type="button" onClick="{{{{ r_{a}.go }}}}" aria-pressed="{{{{ r_{a}.on }}}}" style="position:absolute;left:{f(18,24)}px;top:{f(17,22)+i*rh}px;width:{bw-f(36,48)}px;height:{rh-4}px;border-radius:8px;box-sizing:border-box;border:3px solid {{{{ r_{a}.bd }}}};background:{{{{ r_{a}.bg }}}};color:#2a1a40"><span style="position:absolute;left:{f(6,14)}px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:{f(6,12)}px;text-align:left"><img src="@@{GR[a][0]}@@" alt="" style="width:{z}px;height:{z}px"><span style="line-height:1"><span style="display:block;font-size:{f(20,31)}px">{GR[a][1]} {{{{ r_{a}.c }}}}</span><span style="display:block;margin-top:{f(6,10)}px;font-size:{f(14,19)}px;color:{{{{ r_{a}.hc }}}}">{{{{ r_{a}.hv }}}}개 있음</span></span></span><svg width="{f(38,56)}" height="{f(28,42)}" viewBox="0 0 40 28" aria-hidden="true" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"><path d="M3 10H21V2L37 14L21 26V18H3Z" fill="#d81cf5" stroke="{INK}" stroke-width="2.8" stroke-linejoin="round"/></svg><span style="position:absolute;left:{f("62%","63%")};top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:{f(6,12)}px;font-size:{f(22,34)}px;line-height:1"><img src="@@{GR[b][0]}@@" alt="" style="width:{z}px;height:{z}px">{GR[b][1]}</span></button>'
        return r
    low+=box(bx,by,bw,bh,'',sif('dU.on',rows((('epic',60,'legend'),('rare',100,'epic'),('common',100,'rare'))),True)+sif('dD.on',rows((('legend',10,'epic'),('epic',10,'rare'),('rare',10,'common')))))
    fx,fy,fg=f((14,722,97),(646,536,102)); fz=f(62,78)
    for i,(t,p) in enumerate((('대성공','{{ o0 }}'),('성공','{{ o1 }}'),('실패','{{ o2 }}'),('대실패','{{ o3 }}'))):
        low+=box(fx+i*fg,fy,94,f(110,136),'display:flex;flex-direction:column;align-items:center',f'<span style="line-height:1">{o2(t,f(15,18),3.6)}</span><span style="position:relative;display:block;width:{fz}px;height:{round(fz*1.3)}px;margin-top:-1px"><img src="@@btl{i}@@" alt="" style="width:{fz}px;display:block"><span style="position:absolute;left:0;right:0;top:{f(34,44)}px;text-align:center">{o2(f"{{{{ n{i} }}}}",f(27,34),5.4)}</span></span><span style="margin-top:-4px;font-size:{f(14,17)}px;line-height:1;color:#ffe0c4">{p}</span>')
    pb=f((12,838,388,64),(1064,574,180,86)); low+=sif('enough',bt('p',*pb,o2('솥에 넣기',f(25,27),5),'put'),True)+sif('lack',f'<div style="position:absolute;left:{pb[0]}px;top:{pb[1]}px;width:{pb[2]}px;height:{pb[3]}px;{sk("n")};display:grid;place-items:center">{o2("솥에 넣기",f(25,27),5,c="#eceaf6")}</div>')
    o+=f'<div class="low" style="position:absolute;inset:0;{{{{ lowS }}}}">{G("gV",f("206px 0px","0 0"),L_)}{G("gL","206px 915px",low)}</div>'
    tb=f((12,836,388,66),(490,634,300,70)); o+=G('gB','206px 915px',sif('tossing',bt('y',*tb,o2('동전 던지기',27,5.2),'flip'))+sif('done',bt('y',*tb,o2('받기',28,5.2),'take')))
    o+=head(W,'v','골목',(('gll','전설 조각','{{ leg }}',26),),link)
    return f'<div class="{{{{ mv }}}}" style="{{{{ rt }}}}"><div class="iris" style="position:absolute;inset:0;overflow:hidden;background:#1b0b2e"><div style="{{{{ rc }}}}">{o}</div></div></div>'
