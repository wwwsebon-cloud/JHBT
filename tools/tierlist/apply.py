"""티어 시뮬 결과 반영 (R2.22.2 · R1 tools/tierlist/apply.py 를 R2 에 맞게)
사용법: python3 tools/tierlist/apply.py <작업폴더> <버전> <날짜 YYYY.MM.DD>
  1) index.html 의 TIER_SC (봇 덱 고르기 · 전투력) — 티어마다 점수 띠 (S 80~100 · A 65~79 · B 40~64 · C 20~39 · D 0~19) 안에 승률 순으로 고르게
  2) infographics/tier-<버전>.json (make.py "type": "tierlist") — 지난 티어보다 오르면 ▲ · 내리면 ▼ · 처음이면 NEW · 안정도가 낮으면 「경계」
  3) tools/tierlist/history/<버전>.json (판 수 · 지후별 점수 · 오차 · 실제 승률 · 피해 비중 · 안정도)
"""
import json, os, re, shutil, sys

W, ver, date = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
d = json.load(open(os.path.join(W, 'agg.json'), encoding='utf-8'))
info = json.load(open(os.path.join(W, 'info.json'), encoding='utf-8'))
meta, rows = d['meta'], d['rows']
BAND = {'SS': (90, 100), 'S': (80, 89), 'A': (65, 79), 'B': (40, 64), 'C': (20, 39), 'D': (0, 19)}  # R2.26: SS 추가
ORDER = ['SS', 'S', 'A', 'B', 'C', 'D']
UNSURE = 60  # 안정도(%)가 이보다 낮으면 경계 지후

DEV = re.findall(r"'([a-z0-9_]+)'", (re.search(r"const DEV_CH = \[([^\]]*)\]", open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()) or [0, ''])[1])  # 개발자 전용 지후: 그림에만 나오고 게임 점수 (TIER_SC) 에는 넣지 않는다
# 1) TIER_SC
sc = {}
for t in ORDER:
    L = [x for x in rows if x['tier'] == t and x['id'] not in DEV]  # 이미 점수 내림차순
    lo, hi = BAND[t]
    for k, x in enumerate(L):
        sc[x['id']] = round(hi - (hi - lo) * (k / (len(L) - 1) if len(L) > 1 else 0))
p = os.path.join(ROOT, 'index.html')
s = open(p, 'rb').read().decode('utf-8')
m = re.search(r'const TIER_SC = \{[^}]*\}', s)
assert m, 'TIER_SC 를 못 찾았다'
s = s[:m.start()] + 'const TIER_SC = ' + json.dumps(sc, ensure_ascii=False, separators=(',', ':')) + s[m.end():]
bm = re.search(r'<meta name="jihoo-build" content="(\d+)"', s)  # 잠수함: 코드 티어표 버전 (서버 등재표가 이보다 오래면 매거진 · 도움말이 코드 표를 쓴다)
s, k = re.subn(r"const TIER_VER = '[^']*'", "const TIER_VER = '%s b%s'" % (ver, bm.group(1) if bm else '0'), s)
assert k == 1, 'TIER_VER 를 못 찾았다'
open(p, 'wb').write(s.encode('utf-8'))

# 2) 티어표 인포그래픽 JSON (2026-11-17 보완: S 를 S · A+ 로 나눔 · ? 티어 · 2티어 이상 변동은 화살표 2개 · 토큰 5 이상 딱지)
# ? 티어: 판을 넘겨 쌓이거나 판 밖에서 갈리는 능력이라 한 판 시뮬로 잴 수 없는 지후 (티어 점수 TIER_SC 는 그대로 · 표에서만 따로)
PRECISE = meta.get('mode') == 'precise'  # R3.10 정밀 티어표 (tier.js precise · 한 경기씩 · 토큰과 쌓이는 능력 반영)
UNKNOWN = [] if PRECISE else ['devour', 'sommelier', 'prophecy', 'nuke', 'thief', 'slot']
step = lambda x: (ORDER.index(x['prev']) - ORDER.index(x['tier'])) if x['prev'] in ORDER else 0  # + 오름 · − 내림 (기본 6티어 기준)
mv = lambda x: '' if not x['prev'] or (os.environ.get('LEGACY_PREV') and x['prev'] == 'S' and x['tier'] == 'SS') else (
     'up2' if step(x) >= 2 else 'up' if step(x) == 1 else 'down2' if step(x) <= -2 else 'down' if step(x) == -1 else '')
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
TOKC = {}  # 지후 토큰 값: CHARS 의 tok 이 먼저 · 없으면 TOK_COST · 그것도 없으면 3
m = re.search(r'const TOK_COST = \{([^}]*)\}', src)
if m:
    for k, v in re.findall(r'([a-z0-9_]+):\s*(\d+(?:\.\d+)?)', re.sub(r'/\*.*?\*/', '', m.group(1))): TOKC[k] = float(v) if '.' in v else int(v)
for k, v in re.findall(r"\n  ([a-z0-9_]+): \{ name: '[^']*'[^\n]*?\btok: (\d+(?:\.\d+)?)", src): TOKC[k] = float(v) if '.' in v else int(v)
for k in DEV:
    if k in info: TOKC[k] = info[k].get('tok', 3)
def split_s(L):  # S 를 두 무리로 (1차원 k-평균 · 위 = S · 아래 = A+)
    if len(L) < 6: return L, []
    w = [x['wr'] for x in L]; c1, c2 = max(w), min(w)
    for _ in range(50):
        g1 = [v for v in w if abs(v - c1) <= abs(v - c2)]; g2 = [v for v in w if abs(v - c1) > abs(v - c2)]
        if not g1 or not g2: break
        n1, n2 = sum(g1) / len(g1), sum(g2) / len(g2)
        if (n1, n2) == (c1, c2): break
        c1, c2 = n1, n2
    cut = (c1 + c2) / 2
    return [x for x in L if x['wr'] > cut], [x for x in L if x['wr'] <= cut]
card = lambda x: {'id': x['id'], 'name': info.get(x['id'], {}).get('name', x['id']), 'rarity': info.get(x['id'], {}).get('rarity', ''), 'wr': x['wr'],
                  'mv': mv(x) or ('new' if not x['prev'] else ''), 'unsure': x['stab'] is not None and x['stab'] < UNSURE, 'tok': TOKC.get(x['id'], 3)}
known = [x for x in rows if x['id'] not in UNKNOWN]
tiers = []
for t in ORDER:
    L = [x for x in known if x['tier'] == t]
    tiers.append({'t': str(ORDER.index(t) + 1), 'ids': [card(x) for x in L]})  # R3.10 build 6: 표는 숫자 1 ~ 6 티어 딱 여섯 (사용자 · 예전 SS ~ D + S 를 S · A+ 로 나눈 7줄은 너무 많았다 · TIER_SC 띠와 ▲▼ 는 그대로 SS ~ D 순서)
unk = [x for x in rows if x['id'] in UNKNOWN]
if unk: tiers.append({'t': '?', 'ids': [dict(card(x), wr=None, mv='') for x in unk]})
up = sum(1 for x in known if mv(x) in ('up', 'up2')); down = sum(1 for x in known if mv(x) in ('down', 'down2'))
note = (f"무작위 10기로 5:5 자동 대전 {meta['games']:,}판 — 같은 10기를 진영만 바꿔 두 번씩 · 지후마다 나오는 판 수를 고르게 (Lv1 · 랭크 없음 · 이벤트 없음 · 60초가 지나면 남은 체력으로 판정). "
        f"숫자는 팀 실력 모델로 계산한 기대 승률이에요 (50% = 평균). ▲ ▼ 는 지난 티어보다 오르거나 내린 지후 (▲ {up} · ▼ {down} · 2티어 이상은 두 개) · 흐린 테두리는 판을 다시 뽑아 보면 티어가 자주 바뀌는 경계 지후 · "
        f"🪙 숫자는 토큰 5 이상인 지후 (비싼 만큼 세도 괜찮아요). ? 티어는 판을 넘겨 쌓이는 능력이라 한 판 시뮬로 잴 수 없는 지후예요.")
if PRECISE:
    note = (f"무작위 덱 5:5 로 처음부터 끝까지 자동 경기 {meta['games']:,}번 — 라운드마다 토큰을 받아 양쪽 봇이 사고 · 놓고 · 합치며 라이프 3개를 겨뤄요 (같은 덱을 진영만 바꿔 두 번씩 · 티어 경계에 걸린 지후는 더 많이). 모두 랭크 A · A+ · SS 인 경기를 1/3씩 재고 필살기는 쓸 수 있을 때마다 써요. "
            f"비싼 지후는 그만큼 적게 놓이고, 라운드를 넘겨 쌓이는 능력도 그대로 들어가요. 숫자는 팀 실력 모델로 계산한 기대 승률이에요 (50% = 평균). ▲ ▼ 는 지난 티어보다 오르거나 내린 지후 (▲ {up} · ▼ {down} · 2티어 이상은 두 개) · 흐린 테두리는 경기를 다시 뽑아 보면 티어가 자주 바뀌는 지후예요.")
tj = {'type': 'tierlist', 'version': ver, 'date': date, 'title': '지후 티어표', 'subtitle': ('정밀 · 경기 시뮬레이션 기준' if PRECISE else '간이 · 자동 대전 시뮬레이션 기준'), 'note': note, 'tiers': tiers}
json.dump(tj, open(os.path.join(ROOT, 'infographics', f'tier-{ver}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 3) 기록
hd = os.path.join(ROOT, 'tools', 'tierlist', 'history'); os.makedirs(hd, exist_ok=True)
json.dump({'version': ver, 'date': date, 'meta': meta, 'tier_sc': sc, 'rows': rows}, open(os.path.join(hd, f'{ver}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
shutil.copy(os.path.join(W, 'result.txt'), os.path.join(hd, f'{ver}.txt'))
print('반영', ver, {x['t']: len(x['ids']) for x in tiers}, f'▲{up} ▼{down}', '경계', sum(1 for x in rows if x['stab'] is not None and x['stab'] < UNSURE))
