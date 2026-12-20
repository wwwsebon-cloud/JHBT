# v8.1 실제 화면에서 뽑은 CSS (scratchpad v8grab.js 결과 JSON) 를 지금 게임에 옮긴다.
# python tools/v8port.py out.css grab/draft.json grab/gacha.json …
# - 규칙 순서는 v8.1 문서 순서 그대로 (여러 화면을 합쳐 같은 규칙은 한 번만)
# - 맨 앞 html / body / :root / [data-theme] 묶음은 지운다 → 클래스 수만큼 .u8-on 을 붙인 body 로 (우선순위 그대로)
# - 모든 규칙 앞에 #u8root (id 하나를 똑같이 더한다) · id 는 u8_ 를 붙인다 (#app → #u8_app)
# - 키프레임 이름은 u8k- 를 붙인다 · 변수는 #u8root 한 곳에
import json, re, sys

out_path, files = sys.argv[1], sys.argv[2:]
rules, kf, vars_, inh = {}, {}, {}, None
for f in files:
    d = json.load(open(f, encoding='utf-8'))
    for r in d['rules']:
        k = (r['i'], tuple(r['w']))
        if k in rules:
            rules[k]['s'] = list(dict.fromkeys(rules[k]['s'] + r['s']))
        else:
            rules[k] = dict(r)
    for t in d['kf']:
        m = re.match(r'@keyframes\s+([^\s{]+)', t)
        if m: kf[m.group(1)] = t
    vars_.update(d['vars'])
    inh = inh or d['inh']

def split_top(s, seps):
    out, cur, d = [], '', 0
    for ch in s:
        if ch in '([': d += 1
        elif ch in ')]': d -= 1
        if d == 0 and ch in seps:
            out.append(cur); out.append(ch); cur = ''
        else:
            cur += ch
    out.append(cur)
    return out

def compounds(sel):
    sel = re.sub(r'\s*([>+~])\s*', r'\1', sel.strip())
    sel = re.sub(r'\s+', ' ', sel)
    return split_top(sel, ' >+~')

DOC = re.compile(r'^(html|:root|body)?((\.[\w-]+)|(\[[^\]]+\])|(:not\([^)]*\)))*$')
def is_doc(c):
    if not c: return False
    if c.startswith(('html', ':root', 'body')): return bool(DOC.match(c))
    toks = re.findall(r'\.[\w-]+|\[[^\]]+\]', c)
    return bool(toks) and ''.join(toks) == c and all(t.startswith('[data-theme') or t.startswith('.ui-') or t == '.preview-mode' for t in toks)

def nclass(c):
    return len(re.findall(r'\.[\w-]+|\[[^\]]+\]|:not\(', c)) + (1 if c.startswith(':root') else 0)

def ids(c):
    return re.sub(r'#([\w-]+)', lambda m: '#u8_' + m.group(1), c)

def conv(sel):
    parts = compounds(sel)
    n, k = 0, 0
    while k + 1 < len(parts) and is_doc(parts[k]) and parts[k + 1] in (' ', '>'):
        n += nclass(parts[k]); k += 2
    rest = ''.join(ids(p) for p in parts[k:])
    head = ('body' + '.u8-on' * max(1, n) + ' ') if k else ''
    return head + '#u8root ' + rest

kre = None
if kf:
    kre = re.compile(r'(?<![\w-])(' + '|'.join(re.escape(x) for x in sorted(kf, key=len, reverse=True)) + r')(?![\w-])')

# CSSOM 이 var() 가 든 font 줄임말을 잃는 곳 (v8.1 원문에서 찾아 넣음 · 선택자 끝 → 원문 값)
SHFIX = {'.cs-word': 'font:900 44px/1 var(--v7-exo, sans-serif);', '.cs-row em': 'font:900 17px var(--v7-exo, sans-serif);', 'gachaSpotlightName': 'font:900 44px var(--v4-display);', '.gacha-odds': 'font:700 11px var(--v4-mono);', '.m6-tag': 'font:700 11px var(--v7-kr);', '.gacha-nav em': 'font:700 14px var(--v7-exo);', '.m6-bar em': 'font:600 13px var(--v7-exo);'}
def shfix(sel, b):
    if '__SH__' not in b: return b
    for k, v in SHFIX.items():
        if sel.rstrip().endswith(k): return re.sub(r'__SH__[^_]*__', v, b)
    raise SystemExit('font 줄임말을 못 찾음: ' + sel)

def body(b):
    if kre: b = re.sub(r'(animation(?:-name)?\s*:[^;}]*)', lambda m: kre.sub(lambda q: 'u8k-' + q.group(1), m.group(1)), b)
    return b

# 규칙이 실제로 쓰는 변수만 (변수 안의 변수도)
used, todo = set(), set(re.findall(r'var\((--[\w-]+)', ''.join(r['b'] for r in rules.values())))
while todo:
    v = todo.pop()
    if v in used or v not in vars_: continue
    used.add(v); todo |= set(re.findall(r'var\((--[\w-]+)', vars_[v]))
vars_ = {k: v for k, v in vars_.items() if k in used}
lines = ['/* v8grab:begin — v8.1 실제 화면에서 뽑은 규칙 (tools/v8port.py · 손으로 고치지 않는다) */']
lines.append('#u8root{' + ';'.join(f'{k}:{v}' for k, v in sorted(vars_.items())) + ';' + ';'.join(f'{k}:{v}' for k, v in inh.items() if v) + '}')
# 지금 게임의 공용 규칙 (ui5 · .u4 button 초기화 …) 이 새어 들지 않게 브라우저 기본값으로 되돌린다 · v8.1 규칙이 모두 이것보다 세다
lines.append('#u8root :where(div,span,button,b,i,em,strong,small,p,h1,h2,h3,h4,h5,section,header,footer,nav,ul,ol,li,img,input,select,label,a,canvas,svg){all:revert}')
for k in sorted(rules):
    r = rules[k]
    sels = list(dict.fromkeys(conv(s) for s in r['s']))
    txt = ','.join(sels) + body(shfix(r['s'][-1], r['b']))
    for w in reversed(r['w']):
        txt = w + '{' + txt + '}'
    lines.append(txt)
for name, t in kf.items():
    lines.append(t.replace('@keyframes ' + name, '@keyframes u8k-' + name, 1))
lines.append('/* v8grab:end */')
open(out_path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('규칙', len(rules), '키프레임', len(kf), '변수', len(vars_), '크기', sum(map(len, lines)))
