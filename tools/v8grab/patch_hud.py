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
# 화면 폭 규칙은 실제 화면이 아니라 판 (#u8root) 폭으로: 게임은 폰에서 폭 1170 판을 줄여 그린다 (화면 폭 780 으로 보면 지후가 한 줄 3명이 된다)
port = re.sub(r'@media (?=\((?:max|min)-width)', '@container ', rd(sys.argv[1]))
s = s[:a] + '\n'.join(cur.get(norm(x), x) for x in port.rstrip('\n').split('\n')) + s[b:]
# 2. 감싸개 CSS
wb, we = '/* u8hud-css:begin */\n', '/* u8hud-css:end */\n'
B = ':not(.reels):not(.cw):not(.df2)'; H = 'html body.u5-on.u4-on.u8-on'  # 전장 CSS 의 @F · @C 머리를 펼친다
def field(t):
    t = t.replace('body.b-nogrid@F', H + '.b-nogrid #screen-battle.h4.tl' + B).replace('@F.tutorial', H + ' #screen-battle.h4.tl.tutorial' + B)
    return t.replace('@F ', H + ' #screen-battle.h4.tl' + B + ' ').replace('@C ', H + ' #screen-battle.h4.tl.combat' + B + ' ')
fc = rd(os.path.join(HERE, 'u8field.css')); i = fc.index('*/', fc.index('@F =')) + 2  # 머리 주석의 @F 는 그대로
WH = 'html body.u5-on.u5-on.u4-on.u3-on.u8-on.u8-on.u8-on '  # 작은 창 (@W 창 · @T 제목 · @X 닫기 · @P 주 버튼 · @Q 보조)
WIN = {'W': '#codeModal .box, #rsModal .box, #statsModal .box, #rkUp .box, #presOv .ps-box, #coLobby .col-c, #skinAd:not(.wnx-ad) .sa-card, #supAsk .sk-card, #cpMatch .cpm-card, #charModal .box.cdp.c4m, #bsetFull .u5bs-pop, #screen-battle .emp',
 'T': '#codeModal .box > h3, #rsModal .box > h3, #statsModal .ms-head h3, #presOv .ps-tt b, #coLobby .col-h h2, #skinAd:not(.wnx-ad) .sa-en, #supAsk .sk-en, #cpMatch #cpmTitle, #rkUp .rku-h, #screen-battle .emp .hd b, #charModal .c4m .c4l h3, #bsetFull .u5q-tt, #rkUp .box h3, #rkUp .box h2',
 'X': '#codeModal h3 .btn, #rsModal h3 .btn, #statsModal #btnStatsClose, #presOv .ps-hd button, #coLobby .col-x, #screen-battle .emp .hd .x, #charModal .c4m > .x, #bsetFull #bsetX',
 'P': '#btnCodeOk, #rkUp .rku-ok, #coLobby .col-go, #skinAd:not(.wnx-ad) .sa-bt .go, #supAsk .sk-bt .go, #rsModal .dfrw button, #bsetFull #bsetGo',
 'Q': '#cpMatch #cpmCancel, #skinAd:not(.wnx-ad) .sa-bt button:not(.go), #supAsk .sk-bt button:not(.go), #coLobby .col-go.off'}
def wins(t):
    out = []
    for m in re.finditer(r'([^{}]*)\{([^{}]*)\}', t):
        sel, body = m.group(1), m.group(2); pre = sel[:len(sel) - len(sel.lstrip())]; c = re.match(r'\s*(/\*.*?\*/\s*)*', sel, re.S).group(0); sel = sel[len(c):]
        L = []
        for one_ in re.split(r',\s*(?=@)', sel.strip()):
            k = re.match(r'@([WTXPQ])', one_)
            L += [WH + x.strip() + one_[2:] for x in WIN[k.group(1)].split(', ')] if k else [one_]
        out.append(c + ', '.join(L) + ' {' + body + '}')
    return '\n'.join(x.strip('\n') for x in out) + '\n'
wc = rd(os.path.join(HERE, 'u8win.css')); j = wc.index('/* 작은 창의 공통 틀'); j = wc.index('*/', j) + 2
css = wb + rd(os.path.join(HERE, 'u8hud.css')) + fc[:i] + field(fc[i:]) + wc[:j] + '\n' + wins(wc[j:]) + we
if wb in s: s = s[:s.index(wb)] + css + s[s.index(we) + len(we):]
else: one('/* u8-css-end */', css + '/* u8-css-end */')
# 3. JS
jb, je = '// u8hud-js:begin\n', '// u8hud-js:end\n'
js = jb + rd(os.path.join(HERE, 'u8hud.js')) + rd(os.path.join(HERE, 'u8field.js')) + rd(os.path.join(HERE, 'u8win.js')) + je
if jb in s: s = s[:s.index(jb)] + js + s[s.index(je) + len(je):]
else: one("const LBY_TH = [...U5TH, ['u3', '크림슨']];", js + "const LBY_TH = [...U5TH, ['u3', '크림슨']];")
# 4. 게임 쪽 연결: 전장 여백 · 크기 감시 · 이모티콘 창 자리
one("if (s.classList.contains('active') && (v.t || v.b)) VIEW.i = v; return (CAM.vi = v); }", "if (document.body.classList.contains('u8-hud')) u8Ins(s, v); /* 지후배틀1 HUD */ if (s.classList.contains('active') && (v.t || v.b)) VIEW.i = v; return (CAM.vi = v); }")
one("ro.observe($('screen-battle').querySelector('.hud'));", "VIEW.ro = ro; ro.observe($('screen-battle').querySelector('.hud'));")
one("else p.classList.add('free'); }\n  p.addEventListener('click', event => {", "else if (U8H.on && $('u8_btnEmo')) { const u = $('u8_btnEmo').getBoundingClientRect(); p.style.right = Math.max(8, Math.min(scr.right - u.right, scr.width - pw - 8)) + 'px'; p.style.top = Math.max(8, Math.min(u.bottom - scr.top + 10, scr.height - ph - 8)) + 'px'; } /* 지후배틀1 HUD: 위 띠 버튼 바로 아래 */\n    else p.classList.add('free'); }\n  p.addEventListener('click', event => {")
one("if (!event.target.closest('.emp, #btnEmo')) emoSheetClose();", "if (!event.target.closest('.emp, #btnEmo, #u8_btnEmo')) emoSheetClose();")
one("function renderPool() { t3Draw();", "function renderPool() { u8Soon(); t3Draw();")
one("function tokBar() { // 배치 카드 위 토큰 줄: 토큰 · 수입 · 업그레이드 · 리롤 · 전투 시작\n", "function tokBar() { // 배치 카드 위 토큰 줄: 토큰 · 수입 · 업그레이드 · 리롤 · 전투 시작\n  u8Soon(); /* 지후배틀1 HUD */\n")
# 5. 전장: 2D 고정 · 지후 그리기 · 피해 숫자 · 라운드 연출
one("function b2dOn() { try { return !!BSET.flat2d;", "function b2dOn() { try { if (u8On()) return true; /* 지후배틀1 테마는 2D 고정 */ } catch (e) {} try { return !!BSET.flat2d;")
one("u5Th.v = k; try { localStorage.setItem(U5TH_KEY, k); } catch (e) {} u2Render(); }", "const o8 = u5Th() === 'v8'; u5Th.v = k; try { localStorage.setItem(U5TH_KEY, k); } catch (e) {} if (o8 !== (k === 'v8')) u8ThApply(); /* 2D 고정 · 전장 모양 */ u2Render(); }")
one("function cvBody(u, q, low) { // 몸통 그림: 그림자 · 테두리 (진영 · 변장) · 빛나는 둘레 · 흰 바탕 + 초상화\n", "function cvBody(u, q, low) { // 몸통 그림: 그림자 · 테두리 (진영 · 변장) · 빛나는 둘레 · 흰 바탕 + 초상화\n  if (CV.v8) return u8Body(u, q, low); /* 지후배틀1 */\n")
one("  const nohp = !BSET.hpnum, low = BSET.low, L = CV_L; L.length = 0;", "  CV.v8 = u8On(); /* 지후배틀1 전장 모양 */\n  const nohp = !BSET.hpnum, low = BSET.low, L = CV_L; L.length = 0;")
one("  if (ew) { for (let i = 0; i < L.length; i += 3) { const u = L[i], s = u._cvS, R = cvD(u) / 2 * s;", "  if (ew && !CV.v8) { for (let i = 0; i < L.length; i += 3) { const u = L[i], s = u._cvS, R = cvD(u) / 2 * s;")
one("      const g = clamp(Math.min((u.shield || 0) + (u.satSh || 0), Math.max(0, u.hp)) / full, 0, f), h = hbEv(", "      if (CV.v8) { u8Bar(c, u, q, R, f, spv, hasSk, fu, ally, nohp); continue; }\n      const g = clamp(Math.min((u.shield || 0) + (u.satSh || 0), Math.max(0, u.hp)) / full, 0, f), h = hbEv(")
one("    if (u.lv > 1 && ew) { c.font = `400 16px ${R3_FONT}`;", "    if (u.lv > 1 && CV.v8) u8Lv(c, u, q, R); else if (u.lv > 1 && ew) { c.font = `400 16px ${R3_FONT}`;")
one("iy = Y - R - (u.lv > 1 ? 50 : 34) - 1", "iy = Y - R - (u.lv > 1 && !CV.v8 ? 50 : 34) - 1")
one("  let txt, fill = '#fff', col = '#1a1a1a', fs = 22, stamp", "  if (CV.v8) return u8Num(t, amount, opts, isNum);\n  let txt, fill = '#fff', col = '#1a1a1a', fs = 22, stamp")
one("    else if (e.k === 'num') { const m = dnK(p)", "    else if (e.v8) u8NumDraw(c, e, p, X, Y);\n    else if (e.k === 'num') { const m = dnK(p)")
one("if (tlOn()) tlRound(n); else", "if (u8On()) u8Round(n); else if (tlOn()) tlRound(n); else")
one("if (tlOn()) tlRes(n, r, sub, loser, en); else", "if (u8On()) u8Res(n, r, sub, loser); else if (tlOn()) tlRes(n, r, sub, loser, en); else")
one("$('fieldWrap').classList.add('final-moment');", "u8FmTx(); $('fieldWrap').classList.add('final-moment');")
one("{ name, sub } = r3SkillInfo(u), L = bfxLayer();\n", "{ name, sub } = r3SkillInfo(u), L = bfxLayer();\n  if (u8On() && !PVW) { u8Call(u); return; } /* 지후배틀1 스킬 콜아웃 */\n")
one("      if (!p) continue;\n      const u = makeUnit(side, p.id, p.lv, x, y);", "      if (!p) continue; tile.classList.add('fl');\n      const u = makeUnit(side, p.id, p.lv, x, y);")
one("el.classList.add('merge'); // 겹치거나", "{ el.classList.add('merge'); tile.classList.add('mg'); } // 겹치거나")
# 6. 전투 설정: 2D 는 켜진 채 잠금 · 회전 카메라는 안 보인다
s = s.replace("BSET_ROWS.map(", "bsRows().map(").replace("BSET_ROWS.filter(", "bsRows().filter(").replace("bsRows().filter(x => x[0] !== 'cam3d')", "BSET_ROWS.filter(x => x[0] !== 'cam3d')")
s = re.sub(r"\$\{BSET\[k\] \? ' on' : ''\}(\" data-bset=)", r"${bsOn(k) ? ' on' : ''}\1", s)
one("const k = b.dataset.bset; BSET[k] = !BSET[k];", "const k = b.dataset.bset; if (bsLock(k)) return; BSET[k] = !BSET[k];")
one("function u3BsetToggle(k) { if", "function u3BsetToggle(k) { if (bsLock(k)) return; if")
# 7. 매칭 · VS · 결과
one("function mmSides(found, o) { /*", "function mmSides(found, o) { U8W.op = found ? { n: (o ? o.n : S.nick && S.nick[OPP()]) || '', lv: o ? o.lv : S.lvl && S.lvl[OPP()] } : null; /* 지후배틀1 매칭 */ /*")
one("  el.classList.toggle('tli', tlUse()); if (tlUse()) el.innerHTML = tlIntro(spec, bg); else", "  const v8 = u8On() && !t3On() && !!S.deck[OPP()] && S.deck[OPP()].length > 0; el.classList.toggle('u8vs', v8); /* 지후배틀1 VS */\n  el.classList.toggle('tli', tlUse() && !v8); if (v8) { el.innerHTML = u8Vs(spec); u8VsGo(el); } else if (tlUse()) el.innerHTML = tlIntro(spec, bg); else")
one("  if (u5Use()) { resU5(el, o, items, R); return bind(); }", "  if (u5Use()) { if (u8On() && !o.ob && !t3On() && !(S.arc && S.arc.kind === 'tutorial')) u8Settle(el, o, items, R); else resU5(el, o, items, R); return bind(); } /* 지후배틀1 결과 */")
# 8. 지후 탭: 이름 전체 · 랭크 그림 · 처음에는 고른 카드 없음
one("src: d.src, nm: d.nm, rk: d.rk, rkc:", "src: d.src, nm: (CHARS[(profile.deck || [])[i]] || {}).name || d.nm, rk: d.rk, rkc:")
one("(c.sel ? ' u8-sel' : ''), rc: rc(r)", "(c.sel && UI2.st.u3sel ? ' u8-sel' : ''), rc: rc(r)")
one("src: c.src, nm: c.nm, rk: c.rk, rkc:", "src: c.src, nm: ch.name || c.nm, rk: c.rk, rki: 'icons/u8/' + (U8_RK[c.have ? c.rk : 'A'] || 'ra') + '.webp', rkc:")
one("}, 0); }, sel: c.sel } }); });", "}, 0); }, sel: c.sel && !!UI2.st.u3sel } }); });")
one('<span class="rank-badge rank-{{ g.c.rkc }}">{{ g.c.rk }}</span>', '<span class="rank-badge has-art"><img src="{{ g.c.rki }}" alt="{{ g.c.rk }}"></span>')
open(P, 'w', encoding='utf-8', newline='').write(s); print('ok')
