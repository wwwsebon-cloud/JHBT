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
# 특수전용 (R3.19~ · 지후 id:줄): (화면 글 · {v} = 값, 열쇠, 신화 기준 값) · 전투는 rnV(u, '<id><줄 번호>') · 배치 단계는 rnS(진영, id, 열쇠)
# 열쇠가 F 로 끝나면 고정 (마릿수 · 칸 · 켜고 끄기) = 등급 배율 없음 · 아니면 전설 ×0.6 · 신화 ×1 · 불멸 ×1.6 · 초월 ×2.2 · needF = 스킬 SP 를 그만큼 줄임
# 새 지후: 전용 표에 줄을 쓰고 · 코드에 rnV 를 넣고 · 여기 한 줄
FX = {
    # R4.8 build 7 신규 4종
    'queuej:s0': ('호명 피해 +{v}%p', 'queuej0', 6),
    'queuej:s1': ('번호표 번호 +{v}', 'queuej1', 10),
    'courier:s0': ('[포장] 쉴드 +{v}', 'courier0', 150),
    'courier:s1': ('택배 피해 +{v}%p', 'courier1', 80),
    'chihua:s0': ('[분노] 공격력 +{v}%p', 'chihua0', 20),
    'chihua:s1': ('대형견 확률 +{v}%p', 'chihua1', 10),
    'funcj:s0': ('[잉크] 피해 +{v}%', 'funcj0', 20),
    'funcj:s1': ('[불연속] SP 증가 −1', 'funcj1F', 1),
    # R4.9 build 2
    'chessm:s0': ('[포크] 피해 +{v}%p', 'chessm0', 25),
    'chessm:s1': ('[희생] 횟수 +1', 'chessm1F', 1),
    'termj:s0': ('[서버 검증] 피해 +{v}%p', 'termj0', 2),
    'termj:s1': ('[서버 검증]까지 −{v}초', 'termj1', 1.5),
    'papar:s0': ('레이저 피해 +{v}%p', 'papar0', 25),
    'papar:s1': ('최대 사진 +3장', 'papar1F', 3),
    # R3.19 신규 9종
    'gravj:s0': ('[과중력] +{v}초', 'gravj0', 1.5),
    'gravj:s1': ('추가 공격 +{v}%p', 'gravj1', 25),
    'sixsev:s0': ('자신도 던질 수 있음', 'sixsev0F', 1),
    'sixsev:s1': ('위쪽 강화 +{v}%p', 'sixsev1', 20),
    'minifire:s0': ('소환 화염 능력치 +{v}%p', 'minifire0', 15),
    'minifire:s1': ('피해 감소 +{v}%p', 'minifire1', 10),
    'spamj:s0': ('틀린 답 공속 감소 +{v}%p', 'spamj0', 4),
    'spamj:s1': ('최대 명중률 감소 +{v}%p', 'spamj1', 10),
    'cupid:s0': ('[매혹] +{v}초', 'cupid0', 0.6),
    'cupid:s1': ('끊기는 횟수 +5번', 'cupid1F', 5),
    'golf:s0': ('퍼터 오차 −1m', 'golf0F', 1),
    'golf:s1': ('드라이버 피해 +{v}%', 'golf1', 40),
    'kickr:s0': ('돌진 −{v}초', 'kickr0', 0.7),
    'kickr:s1': ('넉백 +{v}칸', 'kickr1', 0.6),
    'spider:s0': ('실 유지 +{v}초', 'spider0', 0.3),
    'spider:s1': ('삼각형 안쪽 피해 +{v}%p', 'spider1', 25),
    'soju:s0': ('주량이 3 이상 오름', 'soju0F', 1),
    'soju:s1': ('주량마다 공격력 +{v}%p', 'soju1', 1),
    'roulette:s0': ('첫 발은 늘 적에게 쏨', 'roulette0F', 1),
    'dimension:s0': ('[아공간] 안에서 공격력 +{v}%', 'dimension0', 20),
    'growth:s0': ('놓을 때 {v}% 확률로 Lv2', 'growth0', 20),
    'matrix:s0': ('[홀로그램] 지속 +{v}%', 'matrix0', 30),
    'levelup:s0': ('합성할 때 {v}% 확률로 [레벨] 1 더', 'levelup0', 50),
    'combo:s0': ('{v}% 확률로 [콤보] 2번 쌓임', 'combo0', 50),
    'forge:s0': ('모든 강화 확률 +{v}%p', 'forge0', 2),
    'dice:s0': ('10번째 공격마다 최대 피해', 'dice0F', 1),
    'atom:s0': ('전자 +1개', 'atom0F', 1),
    'clock:s0': ('공격 {v}% 확률로 0.25초 [잠금]', 'clock0', 20),
    'biker:s0': ('돌진 전에는 무적', 'biker0F', 1),
    'biker:s1': ('늘 직선으로 돌진', 'biker1F', 1),
    'laser:s0': ('차징 −{v}초', 'laser0', 0.5),
    'warp:s0': ('[왜곡] 깎는 체력 +{v}%p', 'warp0', 25),
    'warp:s1': ('스킬 SP −2', 'needF', 2),
    'pan:s0': ('후라이팬 회전 속도 +{v}%', 'pan0', 20),
    'rush:s0': ('돌진을 마친 뒤 {v}초 무적', 'rush0', 1.5),
    'accel:s0': ('스킬 공속 +{v}%p', 'accel0', 8),
    'devour:s0': ('사거리 · 포식 거리 +1칸', ['rngF', 'devour0F'], 1),
    'wolf:s0': ('스킬 뒤 1초 받는 피해 −{v}%', 'wolf0', 25),
    'jaws:s0': ('떠오른 뒤 3초 받는 피해 −{v}%', 'jaws0', 20),
    'chicken:s0': ('소환체 체력 +{v}%', 'chicken0', 25),
    'chicken:s1': ('닭 소환 확률 +{v}%p', 'chicken1', 1),
    'syringe:s0': ('[독] 피해 +{v}%', 'syringe0', 30),
    'syringe:s1': ('아군 회복량 +{v}%', 'syringe1', 30),
    'mushroom:s0': ('독버섯 확률 −{v}%p', 'mushroom0', 5),
    'rot:s0': ('[부패] 최대 +{v}%p', 'rot0', 10),
    'frog:s0': ('왕자 변신 확률 +{v}%p', 'frog0', 8),
    'heal:s0': ('[회복] SP −2', 'needF', 2),
    'slime:s0': ('쓰러지면 작은 슬라임 3기', 'slime0F', 1),
    'mutant:s0': ('성공작 확률 +{v}%p', 'mutant0', 8),
    'bee:s0': ('[꿀 지대] 반경 +0.5칸', 'bee0F', 0.5),
    'bee:s1': ('꿀벌 공격력 +{v}%', 'bee1', 20),
    'frostj:s0': ('[빙결] +{v}초', 'frostj0', 1),
    'titanium:s0': ('맞을 때 얻는 쉴드 +{v}%', 'titanium0', 30),
    'mercury:s0': ('[수은 보호막] +{v}%p', 'mercury0', 15),
    'metal:s0': ('치명타에도 체력 2만 깎임', 'metal0F', 1),
    'burner:s0': ('켜진 시간 +{v}초', 'burner0', 1.5),
    'stainless:s0': ('[흡수] 회복 +{v}%p', 'stainless0', 15),
    'litmus:s0': ('[중화] 효과 +{v}%', 'litmus0', 30),
    'phase:s0': ('[페이즈] 공격력 감소 −{v}%p', 'phase0', 20),
    'venom:s0': ('공격 대상 +1기', 'venom0F', 1),
    'dryice:s0': ('고드름 1발 더', 'dryice0F', 1),
    'radiation:s0': ('피해 범위 +1칸', 'radiation0F', 1),
    'radiation:s1': ('방사능 지대 시간 +{v}%', 'radiation1', 50),
    'fire:s0': ('[화상] +{v}초', 'fire0', 2),
    'lightning:s0': ('[낙뢰] 피해 +{v}%p', 'lightning0', 150),
    'blizzard:s0': ('[눈보라] 빙결 +{v}초', 'blizzard0', 1),
    'whirl:s0': ('[회오리] 받는 피해 −{v}%p', 'whirl0', 15),
    'weather:s0': ('자기 날씨에 맞지 않음', 'weather0F', 1),
    'typhoon:s0': ('[태풍] 지속 +{v}%', 'typhoon0', 30),
    'volcano:s0': ('마그마 1발 더', 'volcano0F', 1),
    'raincloud:s0': ('번개 에너지 +{v}%', 'raincloud0', 30),
    'snowball:s0': ('눈덩이에 적 1기 더 태움', 'snowball0F', 1),
    'water:s0': ('[해일] 피해 +{v}%', 'water0', 25),
    'dust:s0': ('황사 지대 확률 +{v}%p', 'dust0', 4.5),
    'archaeo:s0': ('유물 확률 +{v}%p', 'archaeo0', 15),
    'tailwind:s0': ('1초마다 주는 피해 +{v}%', 'tailwind0', 30),
    'rain:s0': ('[가랑비] 뒤 쉬는 시간 없음', 'rain0F', 1),
    'ice:s0': ('느려짐 효과 +{v}%p', 'ice0', 10),
    'antigrav:s0': ('[잠금] +{v}초', 'antigrav0', 0.5),
    'blackhole:s0': ('끌어당기는 힘 +{v}%p', 'blackhole0', 5),
    'portal:s0': ('차원체 소환 간격 −{v}초', 'portal0', 2),
    'moon:s0': ('효과 2배 조건 3기 이하', 'moon0F', 1),
    'star:s0': ('[졸음] 돌진 피해 +{v}%p', 'star0', 150),
    'monolith:s0': ('레이저 대상 +1기', 'monolith0F', 1),
    'satj:s0': ('인공위성 쉴드 +{v}%', 'satj0', 30),
    'gumiho:s0': ('[매혹] 시간 +{v}%', 'gumiho0', 30),
    'dragon:s0': ('[드래곤 브레스] SP −3', 'needF', 3),
    'jason:s0': ('[공포] +{v}초', 'jason0', 0.5),
    'berserk:s0': ('[광폭화] 지속 +{v}초', 'berserk0', 0.5),
    'berserk:s1': ('첫 분노 체력 +{v}%p', 'berserk1', 14),
    'cowboy:s0': ('반격 +2발', 'cowboy0F', 2),
    'vampire:s0': ('흡혈량 +{v}%p', 'vampire0', 0.8),
    'train:s0': ('부딪힌 피해 +{v}%', 'train0', 40),
    'train:s1': ('신호기 +1개', 'train1F', 1),
    'charge:s0': ('[급속 충전] 대상 2기', 'charge0F', 1),
    'exynos:s0': ('[화상] 피해 +{v}%p', 'exynos0', 25),
    'cyborg:s0': ('변신 −{v}초', 'cyborg0', 6),
    'rcj:s0': ('첫 스킬에 드론 둘 다 소환', 'rcj0F', 1),
    'engineer:s0': ('포탑 조립 −{v}초', 'engineer0', 2),
    'engineer:s1': ('포탑 체력 · 공격력 +{v}%', 'engineer1', 25),
    'barrier:s0': ('쉴드 +{v}%', 'barrier0', 40),
    'barrier:s1': ('[배리어] 지속 +{v}%', 'barrier1', 50),
    'nuke:s0': ('[핵 발사] −{v}초', 'nuke0', 3),
    'emp:s0': ('[침묵] +{v}초', 'emp0', 1),
    'c4:s0': ('C4 폭발 피해 +{v}%', 'c40', 30),
    'spy:s0': ('[변장]하면 체력 모두 회복', 'spy0F', 1),
    'radar:s0': ('[불침번] 대상 +1기', 'radar0F', 1),
    'triage:s0': ('[보급] 쉴드 +{v}%p', 'triage0', 25),
    'bomb:s0': ('폭발 범위 +1칸', 'bomb0F', 1),
    'gun:s0': ('Lv1 동시 대상 +1기', 'gun0F', 1),
    'rifle:s0': ('연발 +1발', 'rifle0F', 1),
    'sniper:s0': ('가까워도 피해가 줄지 않음', 'sniper0F', 1),
    'tank:s0': ('폭발 반경 +0.7칸', 'tank0F', 0.7),
    'assassin:s0': ('첫 공격 피해 +{v}%p', 'assassin0', 400),
    'deathnote:s0': ('[즉사]까지 −{v}초', 'deathnote0', 1.5),
    'thief:s0': ('[예고장] −{v}초', 'thief0', 2),
    'tyrant:s0': ('분노 폭발이 아군을 치지 않음', 'tyrant0F', 1),
    'mafia:s0': ('부하 체력 · 공격력 +{v}%', 'mafia0', 25),
    'burglar:s0': ('은신이 풀리면 훔친 스킬을 바로 1번 씀', 'burglar0F', 1),
    'nou:s0': ('[NO U] +{v}초', 'nou0', 1),
    'impeach:s0': ('[탄핵]까지 −2번', 'impeach0F', 2),
    'lock:s0': ('[잠금] 확률 +{v}%p', 'lock0', 4),
    'stopj:s0': ('기절 +{v}초', 'stopj0', 0.5),
    'dealer:s0': ('카드 뽑는 간격 −{v}초', 'dealer0', 0.5),
    'stand:s0': ('레모네이드 회복 +{v}', 'stand0', 200),
    'fisher:s0': ('찌 던지고 감는 속도 +{v}%', 'fisher0', 25),
    'farmer:s0': ('빵을 줄 때 토큰 +0.1', 'farmer0F', 0.1),
    'coin:s0': ('공격력이 기본 아래로 안 떨어짐', 'coin0F', 1),
    'slot:s0': ('슬롯 간격 −{v}초', 'slot0', 0.3),
    'bat:s0': ('[홈런] 확률 +{v}%p', 'bat0', 5),
    'bbgun:s0': ('튕김 +1번', 'bbgun0F', 1),
    'hong:s0': ('패스 1번 더', 'hong0F', 1),
    'duelist:s0': ('베기 회복 +{v}%p', 'duelist0', 20),
    'berserker:s0': ('공속이 오르는 체력 +{v}%p', 'berserker0', 20),
    'bow:s0': ('황금 화살 확률 +{v}%p', 'bow0', 4),
    'dj:s0': ('파동 +1번', 'dj0F', 1),
    'orchestra:s0': ('[피날레] 피해 +{v}%', 'orchestra0', 30),
    'joker:s0': ('변한 지후 능력치가 줄지 않음', 'joker0F', 1),
    'sommelier:s0': ('와인을 마셔도 체력이 줄지 않음', 'sommelier0F', 1),
    'cake:s0': ('조각 케이크 +4기', 'cake0F', 4),
    'bubble:s0': ('[버블]이 2번 막음', 'bubble0F', 1),
    'melody:s0': ('종 간격 −{v}초', 'melody0', 2),
    'prophecy:s0': ('[아르카나] 공격력 +{v}%', 'prophecy0', 30),
    'revive:s0': ('영혼 7개마다 되살림', 'revive0F', 1),
    'guardian:s0': ('[수호] 범위에 대각선 칸 추가', 'guardian0F', 1),
    'god:s0': ('관통 +1칸', 'god0F', 1),
    'god:s1': ('트루폼 사거리 무한', 'god1F', 1),
    'holy:s0': ('성검 떨어질 확률 +{v}%p', 'holy0', 5),
    'phoenix:s0': ('[불사조 쉴드] 버티는 시간 −{v}초', 'phoenix0', 1),
    'ruin:s0': ('폭발 −{v}초', 'ruin0', 2),
    'taegeuk:s0': ('[적] · [청] 효과 +{v}%p', 'taegeuk0', 100),
    'paladin:s0': ('팔라딘나이트 +1기', 'paladin0F', 1),
    'blessj:s0': ('더 좋은 축복 확률 +{v}%p', 'blessj0', 5),
    'arcane:s0': ('흡혈 +{v}%p', 'arcane0', 10),
    'scythe:s0': ('[힘줄 끊기] 피해 +{v}%p', 'scythe0', 50),
    'lament:s0': ('[침잠] 고정 피해 +{v}%', 'lament0', 30),
    'reaper:s0': ('[사신강림] 망령 6개', 'reaper0F', 1),
    'magic:s0': ('마탄 얻을 확률 +{v}%p', 'magic0', 20),
    'soulcaller:s0': ('영혼 1개 더', 'soulcaller0F', 1),
    'sans:s0': ('밀치기 +1번', 'sans0F', 1),
    'pumpkin:s0': ('폭발 스껄 피해 +{v}%p', 'pumpkin0', 25),
    'lurker:s0': ('[공포] +{v}초', 'lurker0', 0.7),
    'witch:s0': ('빈 물병이 안 나옴', 'witch0F', 1),
    'witch:s1': ('물약 효과 +{v}%', 'witch1', 20),
    'curse:s0': ('3번째 공격에서 [즉사]', 'curse0F', 1),
    'voodoo:s0': ('같이 받는 피해 +{v}%p', 'voodoo0', 20),
    'wisp:s0': ('[영속] 대상 +1기', 'wisp0F', 1),
    'soulsteal:s0': ('영혼 공격력 +{v}%p', 'soulsteal0', 4),
    'necro:s0': ('소환체 1기 더', 'necro0F', 1),
    'hypno:s0': ('[최면] +{v}초', 'hypno0', 0.7),
    'skul:s0': ('다시 일어날 확률 +{v}%p', 'skul0', 15),
}
ST = {'공격력': 'atk', '체력': 'hp', '공속': 'aspd', '공격속도': 'aspd', '이속': 'spd', '이동속도': 'spd', 'SP': 'sp'}


def chars():
    js = 'JSON.stringify(Object.keys(CHARS).map(id => [id, CHARS[id].name]))'
    out = subprocess.run(['node', os.path.join(ROOT, 'tools', 'aitest', 'ai.js'), '--js', js], capture_output=True, text=True, encoding='utf-8', cwd=ROOT).stdout
    return json.loads(json.loads(out)['result'])


def strip(n):
    return n.replace(' 지후', '').strip()


def stat_line(k, txt, cid=''):
    """스탯 모양 줄이면 {k, t, v, st, ok:True} · 아니면 기능 줄 {k, t, ok:False}"""
    f = FX.get(cid + ':' + k)
    if f:
        return {'k': k, 't': f[0], 'v': f[2], 'st': f[1], 'ok': True}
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
                L.append(stat_line('s' + str(i), part, cid))
        rex[cid] = L
    for key in FX:
        i, k = key.split(':')
        if not any(x['k'] == k for x in rex.get(i, [])): exmiss.append('FX ' + key)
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
