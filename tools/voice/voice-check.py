# 지후 설명글 말투 · 숫자 검사기 (docs/superpowers/specs/2026-12-07-voice-rewrite-design.md)
# python tools/voice/voice-check.py [--ids a,b | --ids all]  · 실패가 있으면 종료 코드 1
import json, os, re, sys
from collections import Counter
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from voice_lib import extract, load, plain, nums, numset, texts

BAN = [(' · ', '가운뎃점'), ('「', '「」'), ('」', '「」'), ('그 누구보다', '상투어'), ('고 합니다', '전해 들은 말'), ('라는 소문', '전해 들은 말'), ('(패시브)', '꼬리표'), ('(스킬)', '꼬리표')]
FRAG = re.compile(r'^(SP\s*)?\d+(\.\d+)?\s*(초|칸|%)?[.!]?$')
LIST = re.compile(r'^[♠♣♥♦\w]{1,3}\s*:')
SHORT = 15

def sentences(t):
    out = []
    for line in plain(t).split('\n'):
        line = line.strip()
        if not line or LIST.match(line): continue
        out += [x.strip() for x in re.split(r'(?<=[.!?])\s+', line) if x.strip()]
    return out

def check(E, base, allow):
    fails, warns = [], []
    for i, d in E.items():
        for k, f in d.items():
            for t in texts(f):
                p = plain(t)
                for w, why in BAN:
                    if w in p: fails.append(f'{i} {k}: {why} 「{w.strip()}」')
                for x in sentences(t):
                    if x.startswith('그는 '): fails.append(f'{i} {k}: 「그는」 으로 시작')
                    if FRAG.match(x): fails.append(f'{i} {k}: 숫자 조각 문장 「{x}」')
                    elif len(x) < SHORT: warns.append(f'{i} {k}: 짧은 문장 「{x}」')
                if k == 'flav' and re.search(r'지후입니다[.!]?$', p.strip()): fails.append(f'{i} flav: 「~지후입니다」 정체 소개')
        now = Counter(n for v in numset(d).values() for n in v)
        old = Counter(n for v in base.get(i, {}).values() for n in v)
        al = allow.get(i, {})
        for n, c in (old - now).items():
            if n not in al.get('drop', []): fails.append(f'{i}: 숫자 {n} 빠짐 ({c}번)')
        for n, c in (now - old).items():
            if n not in al.get('add', []): fails.append(f'{i}: 숫자 {n} 생김 ({c}번)')
    fl = [(i, plain(d['flav']['v']).strip()) for i, d in E.items() if 'flav' in d]
    if fl:
        ex = sum(t.endswith('!') for _, t in fl); yo = sum(bool(re.search(r'요[.!]?$', t)) for _, t in fl)
        if ex * 3 > len(fl): warns.append(f'전체 flav: 느낌표 {ex}/{len(fl)} (1/3 넘음)')
        if yo * 10 > len(fl): warns.append(f'전체 flav: 해요체 {yo}/{len(fl)} (1/10 넘음)')
        first = Counter()
        for _, t in fl:
            w = t.split()
            j = 2 if len(w) > 2 and w[1].startswith('지후') else 0
            if len(w) > j: first[w[j]] += 1
        for w, c in first.items():
            if c >= 3: warns.append(f'전체 flav: 첫 어절 「{w}」 {c}번')
    return fails, warns

def main():
    E = extract(load())
    base = json.load(open(os.path.join(D, 'base.json'), encoding='utf-8'))
    ap = os.path.join(D, 'allow.json'); allow = json.load(open(ap, encoding='utf-8')) if os.path.exists(ap) else {}
    a = sys.argv[sys.argv.index('--ids') + 1] if '--ids' in sys.argv else ''
    ids = list(E) if a == 'all' else a.split(',') if a else [i for i, d in E.items() if 'flav' in d]
    f, w = check({i: E[i] for i in ids if i in E}, base, allow)
    for x in f: print('실패', x)
    for x in w: print('경고', x)
    print(f'지후 {len(ids)} · 실패 {len(f)} · 경고 {len(w)}')
    sys.exit(1 if f else 0)

if __name__ == '__main__':
    main()
