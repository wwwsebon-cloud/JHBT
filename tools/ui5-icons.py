"""ui5 임시 SVG 아이콘 목록 (사용자가 그려야 할 그림) · index.html 의 U5_ICONS 를 읽는다.
사용법: python tools/ui5-icons.py [--core] [--sheet]
  (없음)   docs/ui5-icons.md 를 다시 쓰고 요약을 출력 (그릴 것 · 이미 그림 있음)
  --core   켜기 전에 꼭 필요한 것 (core: 1) 만 출력
  --sheet  docs/ui5/icons-sheet.html (지금 SVG 를 한눈에 · 브라우저로 열기)
그림을 그리면 icons/u5/<id>.webp (정사각 · size 크기 이상 · 투명 배경) 로 두고 U5_ICONS 의 그 줄에 pic: 1.
"""
import os, re, sys, html
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def parse(src):
    m = re.search(r'const U5_ICONS = \{(.*?)\r?\n\};', src, re.S)
    if not m:
        raise SystemExit('U5_ICONS 를 못 찾았다')
    out = []
    for line in m.group(1).splitlines():
        k = re.match(r"\s*(\w+): \{ (.*) \},?\s*$", line)
        if not k:
            continue
        body = k.group(2)
        g = lambda key: (re.search(key + r": '([^']*)'", body) or [None, ''])[1]
        n = lambda key: int((re.search(key + r': (\d+)', body) or [None, '0'])[1])
        out.append({'id': k.group(1), 'use': g('use'), 'size': n('size'), 'core': n('core'), 'pic': n('pic'), 'svg': g('svg')})
    return out


def main(argv):
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    L = parse(src)
    for x in L:
        x['have'] = os.path.isfile(os.path.join(ROOT, 'icons', 'u5', x['id'] + '.webp'))
    todo = [x for x in L if not x['have']]
    if '--core' in argv:
        for x in L:
            if x['core']:
                print(('완료 ' if x['have'] else '필요 ') + f"{x['id']:10} {x['size']}px  {x['use']}")
        return
    if '--sheet' in argv:
        p = os.path.join(ROOT, 'docs', 'ui5', 'icons-sheet.html')
        cells = ''.join(f"<div><div class=i>{x['svg']}</div><b>{x['id']}</b><small>{html.escape(x['use'])}{' · 핵심' if x['core'] else ''}</small></div>" for x in L)
        open(p, 'w', encoding='utf-8').write('<!DOCTYPE html><meta charset=utf-8><title>ui5 아이콘</title><style>body{font:14px sans-serif;display:flex;flex-wrap:wrap;gap:12px;padding:16px}body>div{width:150px;text-align:center;border:2px solid #2b2f36;border-radius:10px;padding:10px}.i svg{width:80px;height:80px}b,small{display:block}small{color:#6b727a}</style>' + cells)
        print(p)
        return
    rows = ''.join(f"| `{x['id']}` | {x['use']} | {x['size']} | {'●' if x['core'] else ''} | {'있음' if x['have'] else '그려야 함'} |\n" for x in L)
    md = ('# ui5 아이콘 (임시 SVG → 그림으로 바꿀 것)\n\n'
          '`python tools/ui5-icons.py` 가 `index.html` 의 `U5_ICONS` 에서 만든다 (손으로 고치지 말 것).\n'
          '그림: `icons/u5/<id>.webp` · 정사각 · 투명 배경 · 아래 크기 이상 · 다 두면 `U5_ICONS` 그 줄에 `pic: 1`.\n'
          '핵심 (●) = ui5 를 기본으로 켜기 전에 꼭 있어야 하는 그림.\n\n'
          f'모두 {len(L)}개 · 그려야 함 {len(todo)}개 (핵심 {sum(1 for x in todo if x["core"])}개)\n\n'
          '| id | 쓰는 곳 | 크기 px | 핵심 | 상태 |\n|---|---|---|---|---|\n' + rows)
    open(os.path.join(ROOT, 'docs', 'ui5-icons.md'), 'w', encoding='utf-8').write(md)
    print(f'모두 {len(L)}개 · 그려야 함 {len(todo)}개 (핵심 {sum(1 for x in todo if x["core"])}개) → docs/ui5-icons.md')


if __name__ == '__main__':
    main(sys.argv[1:])
