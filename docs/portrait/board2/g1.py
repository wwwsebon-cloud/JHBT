from lib import *
# ───────── 로비 ─────────
def lobby():
    def ico(pic,l,x,y,h=54,dot='',cap=''):
        d=f'<span class="dot n" style="right:-6px;top:-6px">{dot}</span>' if dot and dot!='1' else ('<span class="dot" style="right:-3px;top:-3px"></span>' if dot else '')
        lab=cap or f'<span style="font-size:14px;color:#44484d;white-space:nowrap">{l}</span>'
        return f'<button type="button" aria-label="{l}" class="ab c" style="left:{x}px;top:{y}px;width:72px;height:80px;padding:0;border:0;background:none;align-items:center;justify-content:flex-end;gap:5px"><span style="position:relative">{im(pic,h+6,h)}{d}</span>{lab}</button>'
    kb='<span style="position:relative;width:68px;height:19px;border:1.5px solid #17375f;border-radius:6px;background:#2f4a6b;overflow:hidden;display:flex;align-items:center;justify-content:center"><i style="position:absolute;left:0;top:0;bottom:0;width:95%;background:#ffc21a"></i>'+ol('38/40',13,3,'position:relative')+'</span>'
    # 주사위 5 모양: 가운데 = 1번 칸 · 네 모서리 = 2~5번 칸 · 점선은 가만히
    P=[('lightning',206,362,138,0),('orchestra',138,216,98,3),('lament',274,216,98,6),('fire',76,492,100,9),('magic',336,492,100,12)]
    ln=''.join(f'<path d="M{206+(x-206)*a:.1f} {362+(y-362)*a:.1f}L{206+(x-206)*b:.1f} {362+(y-362)*b:.1f}"/>' for (_,x,y,s,_d),a,b in zip(P[1:],[.42,.42,.4,.4],[.7,.7,.74,.74]))
    ch=''.join(f'<span class="ab" style="left:{x-s/2:g}px;top:{y-s/2:g}px;width:{s}px;height:{s}px;transform-origin:50% 92%;animation:hop 15s ease-in-out {d-13.6:g}s infinite;mix-blend-mode:multiply"><span style="display:block;animation:bob 3.6s ease-in-out infinite">{im(n,s,alt="",st="mix-blend-mode:multiply")}</span></span>' for n,x,y,s,d in P)
    b=f'''<img src="{A('home')}" alt="" class="ab" style="left:0;top:0;width:412px;height:915px">
<svg class="ab" viewBox="0 0 412 915" width="412" height="915" fill="none" stroke="#c4cad0" stroke-width="4.5" stroke-linecap="round" stroke-dasharray=".1 11" aria-hidden="true" style="left:0;top:0">{ln}</svg>
{ch}
{ico('i-quest','퀘스트',10,158,50,'2')}{ico('bat','픽업',10,246)}{ico('assassin','암살해라!',10,334,54,'1')}
{ico('i-keybox','열쇠 상자',330,158,54,'',kb)}{ico('snowball','겨울',330,246,54,'1')}{ico('lament','애도해라!',330,334)}'''
    board('Main','로비',b)
# ───────── 지후 납치 ─────────
def rec(f,title,cid,big,nm,sig,a,bb,role,tok,film,foe,tabs,on,text,pity,sel):
    T=[('papar','#f50d6a'),('termj','#2fbf4c'),('chessm','#737782'),('funcj','#03c913'),('chihua','#febd67'),('queuej','#fb5a01'),('courier','#1cb0ab')]
    th=''.join(f'<button type="button" aria-label="{n}" style="position:relative;padding:0;border:0;background:none;border-radius:13px;{"box-shadow:0 0 0 4px #ffc21a,0 0 0 6.5px #1f2227" if n==sel else ""}">{tile(n,46,c,"",3,12)}</button>' for n,c in T)
    od=''.join(f'<span class="r" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:{c}"></i><span style="color:#5a6068">{n}</span><b>{v}</b></span>' for n,v,c in [('일반','86.5%','#8d9196'),('희귀','8%','#1c86d8'),('영웅','3.3%','#8f35d6'),('전설','2.2%','#e59a00')])
    tb=''.join(f'<button type="button" class="{"on" if i==on else ""}" style="flex:{w};height:40px;{"" if i==on else "background:#e4e6e8"}">{t}</button>' for i,(t,w) in enumerate(tabs))
    b=f'''<img src="{A('top-rec')}" alt="" class="ab" style="left:0;top:0;width:412px;height:126px">
<div class="ab st" style="left:0;top:126px;width:412px;height:170px;--a:{a};--b:{bb};overflow:hidden">
<span class="ab" style="right:-24px;top:-22px;width:226px;height:226px;border-radius:50%;background:#fff;box-shadow:0 0 0 7px rgba(255,255,255,.34)"></span>
<img src="{A(big)}" alt="{nm}" class="ab" style="right:4px;top:-4px;width:182px;height:182px;object-fit:contain;mix-blend-mode:multiply">
<div class="ab r" style="left:14px;top:15px;gap:7px"><span class="r" style="height:29px;padding:0 11px;border:2px solid #1f2227;border-radius:6px;background:linear-gradient(#ffd75c 0 48%,#ffbf14 48%)">{ol('전설',16,3.6)}</span><span class="r" style="height:29px;padding:0 11px;border:2px solid #1f2227;border-radius:6px;background:#e0201b">{ol('신규',16,3.6)}</span></div>
<h1 style="margin:0;position:absolute;left:13px;top:58px">{ol(nm,44 if len(nm)<5 else 37,7.5,'','span')}</h1>
<div class="ab r" style="left:14px;top:116px;gap:7px"><span class="r" style="height:32px;padding:0 11px;border-radius:7px;background:rgba(20,22,26,.55);color:#fff;font-size:15px">{role}</span><span class="r" style="height:32px;padding:0 11px;border-radius:7px;background:rgba(20,22,26,.55);color:#fff;font-size:15px">토큰 {tok}</span></div>
</div>
<div class="ab" style="left:0;top:296px;width:412px;height:206px;border-top:3px solid #1f2227;border-bottom:3px solid #1f2227;background:#fff;overflow:hidden"><img src="{A(film)}" alt="{nm} 전투 장면" style="width:412px;height:214px;margin-top:-7px"><span class="ab r" style="left:0;bottom:0;height:27px;padding:0 11px 0 12px;background:#1f2227;color:#fff;font-size:13.5px;gap:7px"><b>{nm}</b><b style="color:#ff6b57">VS</b><b>{foe}</b></span></div>
<div class="ab sg" style="left:14px;top:512px;width:384px">{tb}</div>
<p class="ab" style="margin:0;left:18px;top:560px;width:376px;font-size:15px;line-height:1.5;color:#2f3338">{text}</p>
<p class="ab" style="margin:0;left:14px;top:630px;width:384px;text-align:center;font-size:13px;color:#5a6068">전설이 나오면 <b style="color:#b0480a">66.6%</b>, 영웅이 나오면 <b style="color:#b0480a">33%</b>로 이 중 하나</p>
<div class="ab r" style="left:14px;top:652px;width:384px;justify-content:space-between;padding:0 4px">{th}</div>
<div class="ab r" style="left:18px;top:707px;width:376px;justify-content:space-between;font-size:13px">{od}</div>
<div class="ab r" style="left:14px;top:728px;width:384px;height:21px;border:1.5px solid #1f2227;border-radius:6px;background:#3f4347;overflow:hidden;justify-content:center"><i class="ab" style="left:0;top:0;bottom:0;width:{pity/80*100:g}%;background:linear-gradient(#ffd75c 0 48%,#ffbf14 48%)"></i>{ol(f'{80-pity}회 안에 전설 확정',13.5,3.2,'position:relative')}</div>
<div class="ab r" style="left:14px;top:756px;width:384px;gap:9px;align-items:stretch"><span class="c" style="width:88px;gap:6px"><button type="button" style="flex:1;border:0;border-radius:7px;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.35);font-size:13px;color:#43474c">뽑기권 28</button><button type="button" style="flex:1;border:0;border-radius:7px;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.35);font-size:13px;color:#43474c">마일리지</button></span>
<button type="button" class="yb c" style="width:118px;height:62px;gap:3px">{ol('1회',22,5)}<span class="r" style="gap:4px">{im('i-gem',19)}{ol('100',16)}</span></button><button type="button" class="yb c" style="flex:1;height:62px;gap:3px">{ol('10회',25,5.5)}<span class="r" style="gap:4px">{im('i-gem',19)}{ol('1,000',16)}</span></button></div>
<img src="{A('nav-shop')}" alt="" class="ab" style="left:0;top:819px;width:412px;height:96px;mix-blend-mode:multiply">'''
    board(f,title,b)
def k(t,c): return f'<b style="color:{c}">{t}</b>'
def main():
    lobby(); p='#d1005a'
    rec('Recruit-1','지후 납치 · 파파라치','papar','papar','파파라치','#f50d6a','#ff5a9c','#e30a5f','하이브리드',4,'ad-papar','검 · 활 · 선인장',[('능력',1),('필살기 단독 특종',1.7),('수치',.8)],0,f'날아다니는 {k("카메라",p)}가 벽과 지후에 튕기며, 부딪힌 적에게 공격력의 {k("40%",p)} 피해를 주고 부딪힌 아군은 회복시킵니다.',12,'papar')
    g='#4b4f59'
    rec('Recruit-2','지후 납치 · 다른 지후로 넘겼을 때','chessm','chessm','체스마스터','#737782','#969ca8','#565b66','딜러',5,'ad-chessm','검 · 활 · 선인장',[('능력',1),('필살기 블리츠',1.7),('수치',.8)],1,f'남은 기물을 {k("0.35초","#b0480a")}마다 하나씩 모두 쓰고, 쓴 기물의 {k("절반이 다시","#b0480a")} 돌아옵니다.',12,'chessm')
if __name__=='__main__': main()
