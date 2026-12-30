"""tools/auction/src 의 원본을 index.html 의 경매 모드 구간 (aum-begin ~ aum-end) 에 넣는다 · 사용법: python tools/auction/build.py"""
import glob, os, re
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); P = os.path.join(R, 'index.html')
s = open(P, encoding='utf-8', newline='').read()
def rd(k): return ''.join(open(f, encoding='utf-8').read().rstrip('\n') + '\n' for f in sorted(glob.glob(os.path.join(R, 'tools/auction/src', k)))).replace('\r', '').replace('\n', '\r\n')
def put(a, b, t):
    global s
    assert s.count(a) == 1 and s.count(b) == 1, (a, s.count(a), s.count(b)); i = s.index(a) + len(a); s = s[:i] + '\r\n' + t + s[s.index(b):]
put('// aum-begin', '// aum-end', rd('*.js'))
if '/* aum-css-begin */' in s: put('/* aum-css-begin */', '/* aum-css-end */', rd('*.css'))
open(P, 'w', encoding='utf-8', newline='').write(s); print('넣음')
