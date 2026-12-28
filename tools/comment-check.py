# 줄 주석(//) 뒤에 코드가 묻혔는지 검사 — python tools/comment-check.py [파일=index.html]
# index.html 은 한 줄에 여러 속성을 쓰는 경우가 많아서, 줄 끝에 「// 설명」을 단 뒤 같은 줄에 코드를 더 붙이면 그 코드가 통째로 주석이 된다
# (예: R2.26 지후 상세 heroH · picD 가 주석에 묻혀 초상화 · 이름이 사라졌다). 수정 뒤 이걸 돌려서 아무것도 안 나와야 한다.
import re, sys
try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # 윈도우 콘솔 (cp949) 에서 「—」 를 못 찍어 죽던 것
except Exception: pass
path = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
L = open(path, 'rb').read().decode('utf-8', 'replace').split('\n')
bad = 0
# R2.29: 주석 뒤에 묻힌 호출 · 선언 · if 도 (예: R2.25.4 「… [침묵] A.portrait(u, u.def.portraitRealm);」 — 아공간 초상화가 안 바뀌었다)
CODE = re.compile(r"(\b[A-Za-z_$][\w$]*(?:\.[\w$]+)+\([^()]*\);|\bconst [\w$]+ = [^;]+;|\bif \([^)]+\) \{|\breturn [\w$.]+\([^)]*\);|\)\.(?:forEach|push|sort|map|filter)\(.*\);|\b[\w$]+\([^)]*=>)")  # R2.31: 괄호가 든 호출 · 화살표 함수도 (도움말 티어표의 .forEach(id => …) 가 묻혀 티어표가 비어 있었다)
for i, l in enumerate(L):
    for m in re.finditer(r'(?<![:"\'])//', l):  # http:// 같은 주소는 뺀다
        tail = l[m.start():]
        if (re.search(r'\b[a-zA-Z_$][\w$]*: [^,]{1,80}, [a-zA-Z_$][\w$]*: ', tail) and ('=>' in tail or '?' in tail)) or CODE.search(tail):
            print(f'{i + 1}: {tail[:140]}'); bad += 1
        break
print('의심 0줄 · 통과' if not bad else f'의심 {bad}줄 — 주석을 /* … */ 로 바꾸거나 줄을 나누세요')
# 2026-11-17: 패치노트 감시 — 예전 파일을 그대로 올려 (「Add files via upload」) R2.10.3 · R2.11.0 패치노트가 조용히 사라진 적이 있다.
# 버전마다 항목 수를 tools/pn-count.json 에 기록해 두고, 줄어들면 실패한다 (늘어난 만큼은 저절로 기록 · 일부러 지울 때만 --pn-ok)
import json, os
if os.path.basename(path) == 'index.html':
    src = '\n'.join(L); a = src.find('const PATCH_NOTES')
    if a >= 0:
        blk = src[a:src.find('\n];', a)]; vs = [(m.start(), m.group(1)) for m in re.finditer(r"^\s*\{ v: '([^']+)'", blk, re.M)]
        seg = lambda k, p0: blk[p0:(vs[k + 1][0] if k + 1 < len(vs) else len(blk))]
        now = {v: seg(k, p0).count("desc: '") + seg(k, p0).count(" t: '") + seg(k, p0).count("ch: [") for k, (p0, v) in enumerate(vs)}  # R3.13 새 형식 (t · ch) 도 센다
        top = vs[0][1] if vs else None  # 맨 위 (오늘) 버전은 하루 안에서 합치면 줄 수 있다 (작성 규칙 5)
        snap = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pn-count.json')
        old = json.load(open(snap, encoding='utf-8')) if os.path.exists(snap) else {}
        lost = [f'{v} {n} → {now.get(v, 0)}' for v, n in old.items() if now.get(v, 0) < n and v != top]
        if lost and '--pn-ok' not in sys.argv:
            print('⚠ 패치노트가 줄었어요 (지워졌을 수 있음): ' + ' · '.join(lost)); print('  일부러 지운 거라면 --pn-ok 로 다시'); sys.exit(1)
        new = {v: n if ('--pn-ok' in sys.argv or v == top) else max(n, old.get(v, 0)) for v, n in now.items()}
        if new != old: json.dump(new, open(snap, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(f'패치노트 {len(now)}개 버전 · 줄어든 것 없음')
    # 2026-12-25: 컬렉션 (COLS) 에는 지후 하나가 한 곳에만 (주사위 · 레벨업 · 67 을 두 컬렉션에 넣은 적이 있다)
    i = src.find('const COLS = ['); seen = {}
    for name, ids in re.findall(r"\['\w+', '([^']+)', \[([^\]]*)\]\]", src[i:src.find('\n];', i)] if i >= 0 else ''):
        for x in re.findall(r"'(\w+)'", ids): seen.setdefault(x, []).append(name)
    dup = [f'{x} ({" · ".join(n)})' for x, n in seen.items() if len(n) > 1]
    if dup: print('⚠ 컬렉션 두 곳에 있는 지후: ' + ' / '.join(dup)); bad += 1
    # 2026-12-28: 칭호 · 이미지 · 테두리는 저마다 업적 조각 표 (ACG) 의 한 칸에 (새로 만들고 빼먹으면 조각이 안 나온다)
    blk = lambda a, b: src[src.find(a):src.find(b, src.find(a))]
    acg = blk('const ACG = {', '\n};') if 'const ACG = {' in src else ''
    if acg:
        have = {k: [x for m in re.findall(k + r": '([^']*)'", acg) for x in m.split()] for k in 'taf'}
        need = {'t': re.findall(r"\{ id: '(\w+)'", blk('const TITLES = [', '\n];')), 'f': re.findall(r"\{ id: '(\w+)'", blk('const FRAMES = [', '\n];')),
                'a': [m[0] for m in re.findall(r"\b(av_\w+): \{(.*?)(?=\bav_\w+: \{|$)", blk('const AVATARS = {', '\n};').replace('\n', ' ')) if 'title:' not in m[1]]}
        miss = [f'{k}:{x}' for k in 'taf' for x in need[k] if have[k].count(x) != 1]
        if miss or not all(need.values()): print('⚠ 업적 조각 표 ACG 에 한 번씩 있어야 하는 것: ' + ' '.join(miss or ['(목록을 못 읽음)'])); bad += 1
        else: print('업적 조각 표 ' + ' · '.join(f'{n} {len(need[k])}' for k, n in (('t', '칭호'), ('a', '이미지'), ('f', '테두리'))))
sys.exit(1 if bad else 0)
