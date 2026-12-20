# 인게임 HUD 를 index.html 에 넣는다 (다시 돌려도 된다 · 있으면 바꾼다)
# python tools/v8grab/patch_hud.py <v8port 결과 all.css>
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, '..', '..', 'index.html')
s = open(P, encoding='utf-8', newline='').read()
rd = lambda p: open(p, encoding='utf-8').read().replace('\r\n', '\n')

def one(old, new):
    global s
    if s.count(new) == 1: return
    if s.count(old) != 1: sys.exit(f'개수 {s.count(old)} != 1: {old[:90]!r}')
    s = s.replace(old, new)

# 1. v8grab CSS (크롬 버전 차이 none / transparent 만 다른 줄은 있던 줄 그대로)
a = s.index('/* v8grab:begin'); b = s.index('/* v8grab:end */') + len('/* v8grab:end */')
norm = lambda x: x.replace('transparent', 'none')
cur = {norm(x): x for x in s[a:b].replace('\r\n', '\n').split('\n')}
s = s[:a] + '\n'.join(cur.get(norm(x), x) for x in rd(sys.argv[1]).rstrip('\n').split('\n')) + s[b:]
# 2. 감싸개 CSS
wb, we = '/* u8hud-css:begin */\n', '/* u8hud-css:end */\n'
css = wb + rd(os.path.join(HERE, 'u8hud.css')) + we
if wb in s: s = s[:s.index(wb)] + css + s[s.index(we) + len(we):]
else: one('/* u8-css-end */', css + '/* u8-css-end */')
# 3. JS
jb, je = '// u8hud-js:begin\n', '// u8hud-js:end\n'
js = jb + rd(os.path.join(HERE, 'u8hud.js')) + je
if jb in s: s = s[:s.index(jb)] + js + s[s.index(je) + len(je):]
else: one("const LBY_TH = [...U5TH, ['u3', '크림슨']];", js + "const LBY_TH = [...U5TH, ['u3', '크림슨']];")
# 4. 게임 쪽 연결: 전장 여백 · 크기 감시 · 이모티콘 창 자리
one("if (s.classList.contains('active') && (v.t || v.b)) VIEW.i = v; return (CAM.vi = v); }", "if (document.body.classList.contains('u8-hud')) u8Ins(s, v); /* 지후배틀1 HUD */ if (s.classList.contains('active') && (v.t || v.b)) VIEW.i = v; return (CAM.vi = v); }")
one("ro.observe($('screen-battle').querySelector('.hud'));", "VIEW.ro = ro; ro.observe($('screen-battle').querySelector('.hud'));")
one("else p.classList.add('free'); }\n  p.addEventListener('click', event => {", "else if (U8H.on && $('u8_btnEmo')) { const u = $('u8_btnEmo').getBoundingClientRect(); p.style.right = Math.max(8, Math.min(scr.right - u.right, scr.width - pw - 8)) + 'px'; p.style.top = Math.max(8, Math.min(u.bottom - scr.top + 10, scr.height - ph - 8)) + 'px'; } /* 지후배틀1 HUD: 위 띠 버튼 바로 아래 */\n    else p.classList.add('free'); }\n  p.addEventListener('click', event => {")
one("if (!event.target.closest('.emp, #btnEmo')) emoSheetClose();", "if (!event.target.closest('.emp, #btnEmo, #u8_btnEmo')) emoSheetClose();")
one("function renderPool() { t3Draw();", "function renderPool() { u8Soon(); t3Draw();")
one("function tokBar() { // 배치 카드 위 토큰 줄: 토큰 · 수입 · 업그레이드 · 리롤 · 전투 시작\n", "function tokBar() { // 배치 카드 위 토큰 줄: 토큰 · 수입 · 업그레이드 · 리롤 · 전투 시작\n  u8Soon(); /* 지후배틀1 HUD */\n")
open(P, 'w', encoding='utf-8', newline='').write(s); print('ok')
