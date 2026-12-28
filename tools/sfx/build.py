"""효과음 만들기: 받아 둔 CC0 음원 (docs/sfx/README.md 의 묶음) 을 잘라 · 겹쳐 · 음량을 맞춰 sfx/<이름>.mp3 로 쓴다.
사용법: python tools/sfx/build.py <음원 폴더> [이름,이름…]     (음원 폴더 = 묶음마다 풀어 둔 곳 · ffmpeg 필요)
조각 하나 = (파일 이름, {옵션}) · 여러 조각은 겹친다
  pre  가장 큰 순간 앞에 남길 ms (작을수록 누른 순간 바로 들린다) · at 시작을 늦춤 ms · g 크기 · st 반음 (음높이) · fr 원본의 시작 ms · d 길이 ms · fo 끝을 줄이는 ms
"""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'sfx')
PZ = 'jingles_PIZZA16'  # 피치카토 한 음 (A#4) 을 오케스트라 악장의 화음으로


def arp(*f):  # 네 음을 차례로 뜯는다
    return [(PZ, dict(fr=100, st=12 * np.log2(q / 466.16), at=i * 95, d=430, fo=120, pre=6)) for i, q in enumerate(f)]


R = {
    # 누르기 · 화면은 Dustyroom 캐주얼 묶음 (DM-CGS-번호 · 둥근 말렛 · 거품 · 짧은 통 소리) · 전투는 rubberduck · Kenney 의 녹음한 타격음 (사용자가 고름)
    # ── 누르기 (index.html 의 TAP) ──
    'click': [('DM-CGS-32', {}), ('DM-CGS-21', dict(g=.45))],
    'tap_back': [('DM-CGS-47', dict(st=3))],
    'tap_tab': [('drop_003', {}), ('DM-CGS-32', dict(g=.5))],
    'tap_go': [('DM-CGS-31', {}), ('DM-CGS-22', dict(g=.4))],
    # ── 화면 ──
    'place': [('DM-CGS-03', {}), ('DM-CGS-22', dict(g=.45))],
    'merge': [('DM-CGS-26', {})],
    'buy': [('DM-CGS-15', {}), ('item_coins_02', dict(g=.35, at=40))],
    'mail': [('DM-CGS-27', {})],
    'ev_tick': [('DM-CGS-21', {})],
    'ev_flip': [('DM-CGS-32', {}), ('card-shove-2', dict(g=.5))],
    'ev_sel': [('DM-CGS-41', {})],
    'ev_land': [('DM-CGS-30', {}), ('sfx100v2_wood_hit_02', dict(g=.35))],
    'emo': [('pop1', {}), ('DM-CGS-07', dict(at=60, g=.6))],
    'rentdoor': [('doorOpen_1', dict(pre=150))],
    'rentbell': [('bell_03', dict(pre=60))],
    'rentstamp': [('DM-CGS-22', dict(st=-3)), ('bookPlace3', dict(pre=15, g=.7))],
    # ── 모집 ──
    'gacha_common': [('DM-CGS-07', {}), ('card-shove-1', dict(d=220, fo=80, g=.4))],
    'gacha_rare': [('DM-CGS-28', {})],
    'gacha_epic': [('DM-CGS-07', dict(g=.7)), ('DM-CGS-18', dict(at=40))],
    'gacha_legend': [('Rise05', {})],
    'sign': [('u_letsgo', {})],
    # ── 라운드 · 경기 (u_… = 사용자가 준 파일) ──
    'battle_start': [('u_knife', dict(pre=25))],
    'round_win': [('jingles_PIZZA10', {})],
    'round_lose': [('u_eom', {})],
    'match_win': [('u_wow', {})],
    'fanfare': [('jingles_STEEL02', {}), ('jingles_PIZZA02', dict(g=.6)), ('DM-CGS-33', dict(at=560, g=.3))],
    'match_lose': [('u_jje', {})],
    'levelup': [('DM-CGS-45', {})],
    # ── 전투 (뒤에 _2 · _3 은 번갈아 나는 소리) ──
    'attack': [('hit10', dict(pre=12, d=240, fo=120))], 'attack_2': [('hit17', dict(pre=12, d=240, fo=120))], 'attack_3': [('hit12', dict(pre=12, d=240, fo=120))], 'attack_4': [('hit15', dict(pre=12, d=240, fo=120))],
    'swing': [('swosh-12', dict(pre=20)), ('sword.6', dict(g=.35, pre=10, d=220, fo=120))], 'swing_2': [('swosh-20', dict(pre=20)), ('sword.8', dict(g=.3, pre=10, d=220, fo=100))], 'swing_3': [('swosh-11', dict(pre=20)), ('sword.6', dict(g=.35, pre=10, st=2, d=220, fo=120))],
    'bash': [('impactMetal_004', {}), ('metal_hit_04@sfx_breaking', dict(g=.6))], 'bash_2': [('impactMetal_000', {}), ('metal_hit_02@sfx_breaking', dict(g=.6, pre=12))],
    'fire': [('spell_fire_06', dict(pre=20, d=420, fo=200))], 'fire_2': [('spell_fire_04', dict(pre=25, d=420, fo=200))],
    'ice': [('LedasLuzta', dict(d=260, fo=100))], 'ice_2': [('LedasLuzta2', dict(pre=15))], 'ice_3': [('glass_hit_02', dict(d=200, fo=80))],
    'shot': [('swish-11', dict(pre=12)), ('drop_004', dict(g=.35))], 'shot_2': [('swish-12', dict(pre=10)), ('drop_004', dict(g=.35, st=-2))], 'shot_3': [('swish-13', dict(pre=10)), ('drop_004', dict(g=.35, st=2))],
    'death': [('hit37', dict(pre=15)), ('bfh1_falling_06', dict(g=.35, at=40, pre=20))], 'death_2': [('hit25', dict(pre=15)), ('bfh1_rock_falling_02', dict(g=.35, at=40))],
    'boom': [('explosionCrunch_000', {}), ('cannon_04', dict(g=.7, pre=8))],
    'gun': [('shot_01@25-CC0', {}), ('shot_02@25-CC0', dict(g=.6))],
    'break': [('sword_clash.1', dict(pre=8)), ('glass_breaking_05', dict(at=50, g=.6))],
    'thump': [('qubodupPunch03', {})],
    # ── 배치 ──
    'land': [('wood_hit_03@sfx_breaking', {}), ('item_wood_02', dict(g=.35))],
    'land_big': [('sfx100v2_wood_hit_02', {}), ('qubodupPunch02', dict(g=.7)), ('bfh1_rock_falling_02', dict(g=.4, at=30))],
    'land_up': [('item_gem_01', dict(pre=10)), ('item_gem_03', dict(at=70, g=.8, st=5))],
    # ── 필살기 ──
    'uf_charge': [('swosh-35', dict(pre=540, d=640, fo=60))],
    'uf_skill': [('spell_02', dict(pre=15, d=300, fo=120))],
    'uf_cut': [('sword.6', dict(pre=8)), ('sword_clash.8', dict(g=.5, pre=8, at=20))],
    'uf_hit': [('cannon_04', dict(pre=8)), ('qubodupPunch02', {}), ('explosionCrunch_000', dict(g=.6))],
    'uf_buff': [('magical_6_0', dict(d=1000, fo=350))],
    'uf_cc': [('chain_03', dict(pre=30)), ('spring_05', dict(g=.5, pre=20))],
    'uf_summon': [('stones_02', dict(pre=120)), ('creature_roar_02', dict(g=.6, pre=120))],
    'sk_fire': [('spell_fire_02', dict(pre=40)), ('cannon_02', dict(g=.5, pre=10))],
    'sk_ice': [('LedasLuzta', {}), ('glass_breaking_02', dict(g=.7, at=30))],
    'sk_bolt': [('electricspell', dict(fr=3150, d=380, fo=200)), ('cannon_01', dict(g=.9, pre=15))],
    'sk_wave': [('splash_02', dict(pre=12)), ('splash_05', dict(g=.5, at=50, pre=12))],
    'sk_dark': [('creature_roar_03', dict(pre=60)), ('spell_fire_07', dict(g=.6, pre=60))],
    'sk_holy': [('magical_7_0', dict(fr=590, d=950, fo=400)), ('bell_01', dict(g=.4, pre=20))],
    'sk_bullet': [('shot_01@25-CC0', dict(at=0, g=.9)), ('shot_01@25-CC0', dict(at=85, g=.9, st=1)), ('shot_01@25-CC0', dict(at=170, g=1.1, st=-1)), ('chips-stack-1', dict(at=340, g=.25)), ('chips-stack-3', dict(at=430, g=.2))],
    'sk_pop': [('plop_02', dict(pre=20)), ('spring_04', dict(g=.6, pre=15)), ('plop_01', dict(at=70, g=.8, st=4))],
    'sk_slash': [('sword.8', dict(pre=8)), ('sword_clash.7', dict(g=.6, at=25))],
    # ── 오케스트라 ──
    'oc1': arp(294, 370, 440, 587), 'oc2': arp(220, 277, 330, 554), 'oc3': arp(247, 294, 370, 494), 'oc4': arp(185, 220, 277, 440), 'oc5': arp(196, 247, 294, 494), 'oc6': arp(294, 370, 440, 740), 'oc7': arp(220, 330, 440, 880),
    'ocW': [('gong_02', dict(d=600, fo=250)), (PZ, dict(fr=100, st=-1, g=.7, d=430, fo=150, pre=6))],
    'ocB': [('wood_breaking_03', dict(pre=20)), ('spring_07', dict(g=.8, at=30)), (PZ, dict(fr=100, st=-10, g=.5, at=60, d=350, fo=150, pre=6))],
}


def main():
    src, only = sys.argv[1], set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
    idx = {}
    for d, _, L in os.walk(src):
        if '__MACOSX' in d: continue
        for f in L:
            m = re.match(r'(.+?)(\.mp3)?\.(ogg|wav|flac|aif|mp3)$', f, re.I)
            if m: idx.setdefault(m[1], []).append(os.path.join(d, f))

    def find(n):
        n, _, w = n.partition('@')
        c = [p for p in idx.get(n, []) + idx.get('bfh1_' + n, []) if w in p.replace('\\', '/')]
        assert c, f'{n} 이 없다'
        return sorted(c)[0]

    def piece(n, o):
        q = 2 ** (o.get('st', 0) / 12)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', find(n), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64)[int(o.get('fr', 0) * SR / 1000):]
        if q != 1: x = np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
        x = x / np.abs(x).max()
        a = max(0, int(np.argmax(np.abs(x) > .03)) - 44)  # 앞의 무음
        if 'pre' in o: a = max(a, int(np.argmax(np.abs(x))) - int(o['pre'] * SR / 1000))
        x = x[a:]
        x = x[:len(x) - int(np.argmax(np.abs(x[::-1]) > .004))]  # 뒤의 무음
        if 'd' in o: x = x[:int(o['d'] * SR / 1000)]
        x = x.copy(); k = min(len(x), 66); x[:k] *= np.linspace(0, 1, k)
        k = min(len(x), int(o.get('fo', 12) * SR / 1000)); x[-k:] *= np.linspace(1, 0, k) ** 1.5
        return np.concatenate([np.zeros(int(o.get('at', 0) * SR / 1000)), x * o.get('g', 1)])

    def loud(x):  # 귀에 들리는 크기: A 보정 뒤 가장 큰 80ms
        n = len(x); f = np.fft.rfftfreq(n, 1 / SR); f2 = f * f + 1e-9
        a = 12194 ** 2 * f2 ** 2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.26
        y = np.fft.irfft(np.fft.rfft(x) * a, n) ** 2; w = int(.08 * SR)
        return np.sqrt(max(np.convolve(y, np.ones(w) / w)[:n].max(), 1e-12))

    def make(k):
        P = [piece(*p) for p in R[k]]; x = np.zeros(max(map(len, P)))
        for p in P: x[:len(p)] += p
        x *= .13 / loud(x)
        over = np.abs(x) > .7; x[over] = np.sign(x[over]) * (.7 + .25 * np.tanh((np.abs(x[over]) - .7) / .25))  # 튀는 끝만 눌러 준다
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', os.path.join(OUT, k + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
        return k, len(x) / SR, np.abs(x).max(), loud(x), int(np.argmax(np.abs(x) > np.abs(x).max() * .3) / SR * 1000)

    ks = [k for k in R if not only or k in only]
    with ThreadPoolExecutor(6) as ex:
        for k, d, p, l, a in ex.map(make, ks): print(f'{k:13} {d:5.2f}초  최대 {p:.2f}  크기 {l:.3f}  울리기까지 {a}ms')
    print(len(ks), '개 ·', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')


main()
