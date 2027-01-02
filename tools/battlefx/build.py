"""tools/battlefx/src 의 원본을 index.html 의 전투 연출 구간 (kx-begin ~ kx-end) 에 넣는다 · 사용법: python tools/battlefx/build.py"""
import glob, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); P = os.path.join(R, 'index.html')
s = open(P, encoding='utf-8', newline='').read(); n0 = s.count('\n'); NL = '\r\n' if s.count('\r\n') * 2 > n0 else '\n'  # 윈도우 체크아웃은 CRLF · 리눅스는 LF
def rd(k): return ''.join(open(f, encoding='utf-8').read().rstrip('\n') + '\n' for f in sorted(glob.glob(os.path.join(R, 'tools/battlefx/src', k)))).replace('\r', '').replace('\n', NL)
def mark(a, b, before):
    global s
    if a not in s: assert s.count(before) == 1, before; s = s.replace(before, a + NL + b + NL + before)
def put(a, b, t):
    global s
    assert s.count(a) == 1 and s.count(b) == 1, (a, s.count(a), s.count(b)); i = s.index(a) + len(a); s = s[:i] + NL + t + s[s.index(b):]
mark('// kx-begin', '// kx-end', '// ═════════ R3.0 전투 연출 (디자인 handoff battle-fx.js) ═════════'); mark('/* kx-css-begin */', '/* kx-css-end */', '/* ny-css-begin */')
put('// kx-begin', '// kx-end', rd('*.js')); put('/* kx-css-begin */', '/* kx-css-end */', rd('*.css'))
open(P, 'w', encoding='utf-8', newline='').write(s); print('넣음', s.count('\n') - n0, '줄')
