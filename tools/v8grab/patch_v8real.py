# 4화면을 v8.1 실제 화면에서 뽑은 CSS · 마크업으로 바꾼다
import sys
P = 'C:/Users/User/Desktop/JHBT/index.html'
SP = 'C:/Users/User/Desktop/JHBT/tools/v8grab/'
s = open(P, encoding='utf-8', newline='').read()
rd = lambda n: open(SP + n, encoding='utf-8').read()

def one(old, new, cnt=1):
    global s
    c = s.count(old)
    if c != cnt: sys.exit(f'개수 {c} != {cnt}: {old[:80]!r}')
    s = s.replace(old, new)

# 1. CSS
end = s.find('/* u8-css-end */'); a = s.rfind('u8-css-begin', 0, end)
c1 = s.find('/* 2단계 지후 탭 (C · v8.1 screen-draft', a); c2 = s.find('/* 5단계 인게임 HUD', c1)
d1 = s.find('/* v8port:draft begin */', c2); d2 = s.find('/* v8port:draft end */', d1) + len('/* v8port:draft end */')
assert a < c1 < c2 < d1 < d2 < end, (a, c1, c2, d1, d2, end)
wrap = r'''/* v8 판 감싸개 (v8.1 의 #app 자리 · 규칙은 v8grab 블록 · 위 u8-un.u8-ov 는 ui5 필터 · 정보 창을 그 위에 띄운다) */
body.u8-on #ui2 #u8root { position: absolute; inset: 0; z-index: 5; overflow: hidden; background: #fff; text-align: left; }
body.u8-on #ui2 #u8root #u8_app { position: absolute; inset: 0; }
body.u8-on #ui2 #u8root .screen { overflow-y: auto; }
body.u8-on #ui2 .u4.u5.u8 .u8-un.u8-ov { position: absolute; inset: 0; padding: 0; background: transparent !important; pointer-events: none; z-index: 30; }
body.u8-on #ui2 .u4.u5.u8 .u8-un.u8-ov > .u8-ph, body.u8-on #ui2 .u4.u5.u8 .u8-un.u8-ov > .u5-unt, body.u8-on #ui2 .u4.u5.u8 .u8-un.u8-ov .u5-unb { display: none !important; }
body.u8-on #ui2 .u4.u5.u8 .u8-un.u8-ov .u5-inf { pointer-events: auto; }
body.u8-on #u8root .v4-seg.u8-x { margin-left: 8px; }
body.u8-on #u8root .v44-achtabs.u8-sub2 { margin-left: 8px; }
body.u8-on #u8root .char-card.u8-sel { outline: 4px solid #ffd23f; outline-offset: 2px; }
body.u8-on #u8root .u8-cact { position: absolute; left: 78px; right: 8px; bottom: 9px; z-index: 3; display: flex; gap: 6px; } body.u8-on #u8root .char-card.u8-sel .char-mini-stats { visibility: hidden; } /* 그림 · 이름을 가리지 않게 역할 줄 자리에만 */
body.u8-on #u8root .u8-cact button { all: revert; flex: 1; height: 26px; padding: 0 4px; white-space: nowrap; border: 2px solid #000; background: #fff; box-shadow: 2px 2px 0 #000; font: 900 12px var(--v7-kr); color: #000; cursor: pointer; }
body.u8-on #u8root .u8-cact .u8-use { background: #ffd23f; } body.u8-on #u8root .u8-cact .u8-use.off { background: #e9e9e6; color: #6b6b66; }
body.u8-on #u8root .u8-eq { display: flex; align-items: center; gap: 10px; }
body.u8-on #u8root .u8-tix { margin-top: 8px; }
'''
s = s[:c1] + s[c2:d1] + rd('v8all.css') + wrap + s[d2:]

# 2. 지후 탭 마크업
t0 = s.find('id="ui8Tpl"')
one('<div id="u8app" class="u8x"><div id="u8s-draft" class="screen v4-page active">', '<div id="u8root"><div id="u8_app"><div id="u8_screen-draft" class="screen v4-page active">')
one('<button type="button" class="v4-back" onClick="{{ u8.back }}">← 로비</button><h2>지후 선택</h2>', '<button type="button" class="v4-back" onClick="{{ u8.back }}">← 로비</button><h2>덱 설정</h2>')
one('<span class="rank-badge rank-{{ d.rkc }}">{{ d.rk }}</span><span>{{ d.nm }}</span></sc-if>', '<span class="rank-badge rank-{{ d.rkc }}">{{ d.rk }}</span><span>{{ d.nm }}</span><span class="m6-out-x" role="button" onClick="{{ d.out }}">빼기</span></sc-if>')
k = s.find('<div class="u5-un u8-un', t0); e = s.rfind('    </div></div></sc-if>', t0, k)
assert e > 0 and s.count('    </div></div></sc-if>', t0, k) >= 1
s = s[:e] + '    </div></div></div></sc-if>' + s[e + len('    </div></div></sc-if>'):]

# 3. 모집 · 퀘스트 칸 통째로
t0 = s.find('id="ui8Tpl"'); te = s.find('</template>', t0)
g1 = s.find('<div data-u8="{{ u5.isShop }}">', t0); q1 = s.find('<div data-u8="{{ u5.q9 }}">', t0)
assert t0 < g1 < q1 < te
tail = s[q1:te]; qe = tail.rfind('</div>') + len('</div>')
s = s[:g1] + rd('tpl-gacha.html') + rd('tpl-q.html').rstrip('\n') + s[q1 + qe:]

# 4. u8Extra 값
one("  const q9 = u5.q9; o.qT = !q9 ? '' : q9.isD ? '일일 퀘스트' : q9.isM ? '메인 퀘스트' : '퀘스트 · 업적'; /* 4단계 */\r\n",
    "  const q9 = u5.q9; o.qT = !q9 ? '' : q9.isD ? '일일 퀘스트' : q9.isM ? '메인 퀘스트' : '퀘스트 · 업적'; /* 4단계 */\r\n" + rd('u8gq.js'))
one("no: String(i + 1), cls: 'draft-deck-card'", "no: String(i + 1), out: e => { if (e && e.stopPropagation) e.stopPropagation(); const id = (profile.deck || [])[i]; if (!id || (profile.deck || []).filter(Boolean).length <= 1) return; profile.deck = profile.deck.filter(x => x !== id); save(); u2Render(); }, cls: 'draft-deck-card'")
one("l.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Noto+Sans+KR:wght@500;700;900&display=swap'; document.head.appendChild(l);",
    "l.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@600;800&family=Noto+Sans+KR:wght@500;700;900&display=swap'; document.head.appendChild(l); const p = document.createElement('link'); p.rel = 'stylesheet'; p.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'; document.head.appendChild(p);")
open(P, 'w', encoding='utf-8', newline='').write(s)
print('ok')
