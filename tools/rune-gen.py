# 룬 데이터 표 생성기 (R3.17)
# docs/rune-attr-draft.md (과목) + docs/rune-exclusive.md (전용) → index.html 의 // RUNE-DATA-BEGIN ~ // RUNE-DATA-END
#   python tools/rune-gen.py --check   표를 읽어 검사만
#   python tools/rune-gen.py --write   index.html 에 넣기 (처음이면 normProfile 바로 앞에 표시 줄과 함께)
# 지후 이름 → id 는 헤드리스 게임 (tools/aitest/ai.js) 의 CHARS 에서 읽는다.
import json, re, subprocess, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P_HTML = os.path.join(ROOT, 'index.html')
P_ATTR = os.path.join(ROOT, 'docs', 'rune-attr-draft.md')
P_EX = os.path.join(ROOT, 'docs', 'rune-exclusive.md')
BEGIN, END = '// RUNE-DATA-BEGIN', '// RUNE-DATA-END'
# 구현된 특수전용 기능 줄 (R3.17 build 7~): (전용 표의 글 정규식, 화면 글, 열쇠) · 값은 신화 기준이라 등급 배율이 붙는다 · 전투는 u.rnF[열쇠] (runeUnit)
# 새 지후의 특수전용을 구현하면 여기에 한 줄 → 뽑기에 나온다 (없으면 ok: false = 아직 구현 안 됨)
FN = [
    (r'^세금 \+([\d.]+)%p$', '세금 +{v}%p', 'taxP'),  # 세무 지후
    (r'^\[세금\] 적에게 피해 \+([\d.]+)%$', '[세금] 적에게 피해 +{v}%', 'taxD'),  # 세무 지후
    (r'^\[지휘\] 피해 감소 \+([\d.]+)%p$', '[지휘] 피해 감소 +{v}%p', 'bkDr'),  # 흑기사 지후
    (r'^\[지휘\] 1기당 공격력 \+([\d.]+)%p$', '[지휘] 1기당 공격력 +{v}%p', 'bkAt'),  # 흑기사 지후
    (r'^\[호위\] 피해 감소 \+([\d.]+)%p$', '[호위] 피해 감소 +{v}%p', 'wkDr'),  # 백기사 지후
    (r'^스킬 SP 충전 \+([\d.]+)%$', '스킬 SP 충전 +{v}%', 'wkSp'),  # 백기사 지후
    (r'^\[빨간불\] 레이저 \+([\d.]+)%p$', '[빨간불] 레이저 +{v}%p', 'tlLz'),  # 신호등 지후
    (r'^\[노란불\] 보호막 \+([\d.]+)%p$', '[노란불] 보호막 +{v}%p', 'tlSh'),  # 신호등 지후
    (r'^\[연체\] 공속 \+([\d.]+)%p$', '[연체] 공속 +{v}%p', 'lnA'),  # 사채업자 지후
    (r'^기절 \+([\d.]+)초$', '기절 +{v}초', 'lnS'),  # 사채업자 지후
    (r'^\[교환\] 바뀔 확률 \+([\d.]+)%p$', '[교환] 바뀔 확률 +{v}%p', 'scP'),  # 저울 지후
    (r'^\[교환\] 공격력 \+([\d.]+)%$', '[교환] 공격력 +{v}%', 'scA'),  # 저울 지후
]
ST = {'공격력': 'atk', '체력': 'hp', '공속': 'aspd', '공격속도': 'aspd', '이속': 'spd', '이동속도': 'spd', 'SP': 'sp'}


def chars():
    js = 'JSON.stringify(Object.keys(CHARS).map(id => [id, CHARS[id].name]))'
    out = subprocess.run(['node', os.path.join(ROOT, 'tools', 'aitest', 'ai.js'), '--js', js], capture_output=True, text=True, encoding='utf-8', cwd=ROOT).stdout
    return json.loads(json.loads(out)['result'])


def strip(n):
    return n.replace(' 지후', '').strip()


def stat_line(k, txt):
    """스탯 모양 줄이면 {k, t, v, st, ok:True} · 아니면 기능 줄 {k, t, ok:False}"""
    m = re.match(r'^(?:\S+ 지후 )?(체력 · 공격력|공격력|체력|공속|공격속도|이속|이동속도|SP) \+([\d.]+)(%?)$', txt)
    if m:
        name, v, pct = m.group(1), float(m.group(2)), m.group(3)
        v = int(v) if v == int(v) else v
        if name == '체력 · 공격력':
            return {'k': k, 't': '체력 · 공격력 +{v}%', 'v': v, 'st': ['hp', 'atk'], 'ok': True}
        st = ST[name]
        if not pct:  # 이동속도 +0.5 처럼 고정값 (칸/초) · 등급 배율 없음
            return {'k': k, 't': name + ' +' + str(v), 'v': v, 'st': st + 'F', 'ok': True}
        return {'k': k, 't': name + ' +{v}%', 'v': v, 'st': st, 'ok': True}
    m = re.match(r'^사거리 \+([\d.]+)칸$', txt)
    if m:  # 칸 수는 등급 배율 없음
        v = float(m.group(1)); v = int(v) if v == int(v) else v
        return {'k': k, 't': '사거리 +' + str(v) + '칸', 'v': v, 'st': 'rngF', 'ok': True}
    for pat, t, st in FN:
        m = re.match(pat, txt)
        if m:
            v = float(m.group(1)); v = int(v) if v == int(v) else v
            return {'k': k, 't': t, 'v': v, 'st': st, 'ok': True}
    return {'k': k, 't': txt, 'ok': False}


def build():
    C = chars()
    by = {}
    for cid, nm in C:
        by[nm] = cid; by[strip(nm)] = cid
    attr = open(P_ATTR, encoding='utf-8').read()
    subj, rsj, miss = [], {}, []
    for sj, names in re.findall(r'^\| \*\*(.+?)\*\* \|.*?\|.*?\| (.+?) \|$', attr, re.M):
        subj.append(sj)
        for n in names.split(' · '):
            k = n.replace('★', '').replace('🔀', '').strip()
            cid = by.get(k)
            if cid is None: miss.append(k); continue
            rsj[cid] = len(subj) - 1
    ex = open(P_EX, encoding='utf-8').read()
    rex, exmiss = {}, []
    for line in ex.split('\n'):
        if not line.startswith('| ') or line.startswith('| 지후 ') or line.startswith('|---'): continue
        c = [x.strip() for x in line.split('|')[1:-1]]
        if len(c) < 7: continue
        cid = by.get(c[0]) or by.get(strip(c[0]))
        if cid is None: exmiss.append(c[0]); continue
        L = [stat_line('c0', c[4]), stat_line('c1', c[5])]
        sp = c[6]
        if sp and not sp.startswith('없음'):
            for i, part in enumerate(x.strip() for x in sp.split(' / ')):
                L.append(stat_line('s' + str(i), part))
        rex[cid] = L
    for cid, _ in C:
        if cid not in rex: exmiss.append(cid)
    return subj, rsj, rex, miss, exmiss, C


def js(subj, rsj, rex):
    d = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    return '\n'.join([BEGIN + ' (tools/rune-gen.py 가 만든다 · 손으로 고치지 말 것)',
                      'const RSUBJ = ' + d(subj) + ';',
                      'const RSJ = ' + d(rsj) + ';',
                      'const REX = ' + d(rex) + ';',
                      END])


def main():
    subj, rsj, rex, miss, exmiss, C = build()
    print(f'{len(rsj)} 지후 · 과목 누락 {len(miss)} · 전용 누락 {len(exmiss)}')
    if miss or exmiss: print('누락:', miss, exmiss)
    print('fire 과목 =', subj[rsj['fire']] if 'fire' in rsj else None, '· 화학 확인', rsj.get('fire') == subj.index('화학'))
    ok = sum(1 for L in rex.values() for x in L if x['ok']); print('줄', sum(len(L) for L in rex.values()), '· 스탯 모양', ok)
    if miss or exmiss or len(rsj) != len(C): sys.exit(1)
    if '--write' in sys.argv:
        s = open(P_HTML, encoding='utf-8', newline='').read()
        nl = '\r\n' if '\r\n' in s[:5000] else '\n'
        block = js(subj, rsj, rex).replace('\n', nl)
        if BEGIN in s:
            i = s.index(BEGIN); j = s.index(END, i) + len(END)
            s = s[:i] + block + s[j:]
        else:
            k = s.index('function normProfile(p) {')
            s = s[:k] + block + nl + s[k:]
        open(P_HTML, 'w', encoding='utf-8', newline='').write(s)
        print('index.html 에 썼다')


if __name__ == '__main__':
    main()
