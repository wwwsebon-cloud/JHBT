# 지후 설명글 추출기 (docs/superpowers/specs/2026-12-07-voice-rewrite-design.md)
# extract(s) → { id: { 칸: {'v', 'a', 'b'} } } · 칸 = flav · passive · desc · info · r6 · ult
# 'a' · 'b' = s 안에서 따옴표 안쪽 (info 는 [[ … ]] 전체) 시작 · 끝
import json, os, re, sys
from collections import OrderedDict

STR = r"'((?:[^'\\]|\\.)*)'"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def _block(s, head):
    a = s.index(head); b = s.index('\n};', a)
    return a, b

def _strip_comments(t):
    # 위치를 지키려고 주석을 같은 길이의 공백으로
    out = list(t); i = 0; n = len(t); q = None
    while i < n:
        c = t[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in "'`":
            q = c
        elif t.startswith('/*', i):
            j = t.find('*/', i + 2); j = n if j < 0 else j + 2
            for k in range(i, j):
                if out[k] not in '\r\n': out[k] = ' '
            i = j; continue
        elif t.startswith('//', i):
            j = t.find('\n', i); j = n if j < 0 else j
            for k in range(i, j):
                if out[k] != '\r': out[k] = ' '
            i = j; continue
        i += 1
    return ''.join(out)

def _f(m, g, off):
    return {'v': m.group(g), 'a': off + m.start(g), 'b': off + m.end(g)}

def _pairs(lit):
    return [[a, b] for a, b in re.findall(r"\[\s*" + STR + r"\s*,\s*" + STR + r"\s*\]", lit)]

def extract(s):
    E = OrderedDict()
    a, b = _block(s, 'const CHARS = {')
    body = _strip_comments(s[a:b])
    heads = list(re.finditer(r"\n  ([a-z0-9_]+): \{ name: " + STR, body))
    for k, h in enumerate(heads):
        ca = h.start(); cb = heads[k + 1].start() if k + 1 < len(heads) else len(body)
        seg = body[ca:cb]; off = a + ca; d = E.setdefault(h.group(1), OrderedDict())
        m = re.search(r"\bflav: " + STR, seg)
        if m: d['flav'] = _f(m, 1, off)
        m = re.search(r"\bpassive: " + STR, seg)
        if m: d['passive'] = _f(m, 1, off)
        sk = re.search(r"\bskill: \{", seg)
        if sk:
            m = re.compile(r"\bdesc: " + STR).search(seg, sk.end())
            if m: d['desc'] = _f(m, 1, off)
    a, b = _block(s, 'const CHAR_INFO = {')
    body = _strip_comments(s[a:b])
    for m in re.finditer(r"\n  ([a-z0-9_]+): (\[\[.*?\]\]),?\r?(?=\n|$)", body):
        if m.group(1) in E:
            E[m.group(1)]['info'] = {'v': _pairs(m.group(2)), 'a': a + m.start(2), 'b': a + m.end(2)}
    a, b = _block(s, 'const ENH_SKILL = {')
    body = _strip_comments(s[a:b])
    for m in re.finditer(r"\b([a-z0-9_]+): \{ 6: \{ name: " + STR + r", desc: " + STR, body):
        if m.group(1) in E: E[m.group(1)]['r6'] = _f(m, 3, a)
    a, b = _block(s, 'const ULT = {')
    body = _strip_comments(s[a:b])
    for m in re.finditer(r"\n  ([a-z0-9_]+): \{ name: " + STR + r"[^\n]*?\bdesc: " + STR, body):
        if m.group(1) in E: E[m.group(1)]['ult'] = _f(m, 3, a)
    return E

def plain(t):
    t = re.sub(r'<[^>]*>', '', t)
    return t.replace("\\'", "'").replace('\\n', '\n').replace('\\\\', '\\')

def nums(t):
    return re.findall(r'\d+(?:\.\d+)?', plain(t))

def texts(f):
    # 칸 하나의 글 목록 (info 는 줄마다 값)
    return [v for _, v in f['v']] if isinstance(f['v'], list) else [f['v']]

def numset(d):
    out = {}
    for k, f in d.items():
        if k == 'flav': continue
        out[k] = [n for t in texts(f) for n in nums(t)]
    return out

def load(p=None):
    return open(p or os.path.join(ROOT, 'index.html'), encoding='utf-8', newline='').read()

if __name__ == '__main__':
    if '--save' in sys.argv:
        E = extract(load())
        base = {i: numset(d) for i, d in E.items()}
        json.dump(base, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'base.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('지후', len(E), '· 칸', sum(len(d) for d in E.values()))
