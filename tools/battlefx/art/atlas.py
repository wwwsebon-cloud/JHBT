"""전투 연출 (KX) 의 재료 그림을 만든다: 참격 · 방사 파열 · 잉크 자국 · 연기 · 결정 · 붓띠 · 붓고리 · 파편 (모두 흑백 한 장 · 색은 셰이더가 입힌다)
사용법: python tools/battlefx/art/atlas.py [--sheet <확인표.png>]  →  icons/kx/atlas.webp + tools/battlefx/src/05-atlas.js
밝기 = 색 순서: 0 없음 · 0.2 먹선 · 0.55 지후 색 · 0.8 밝은 색 · 1 흰 심"""
import os, sys, math, json
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
A = 2048  # 한 장 크기

def rs(seed): return np.random.default_rng(seed)
def sm(a, b, x): t = np.clip((x - a) / (b - a + 1e-9), 0, 1); return t * t * (3 - 2 * t)
def fft_noise(h, w, seed, beta=1.6, ax=1.0, ay=1.0, lo=0.0):
    """이어 붙일 수 있는 노이즈 (0~1 · 고르게 편 값) · ax, ay: 1 보다 작으면 그 방향으로 잘게 (다른 방향이 긴 결이 된다)"""
    g = rs(seed).standard_normal((h, w)); F = np.fft.fft2(g); fy = np.fft.fftfreq(h)[:, None] * h * ay; fx = np.fft.fftfreq(w)[None, :] * w * ax
    f = np.sqrt(fx * fx + fy * fy); f[0, 0] = 1; k = f ** (-beta); k[f < lo] = 0; k[0, 0] = 0; n = np.real(np.fft.ifft2(F * k))
    o = np.argsort(np.argsort(n.ravel())).reshape(n.shape) / (n.size - 1); return o.astype(np.float32)
def samp(img, y, x, wrapx=True):
    return ndi.map_coordinates(img, [y, x], order=1, mode='grid-wrap' if wrapx else 'nearest')
def down(a, k=2):
    h, w = a.shape; return a[:h - h % k, :w - w % k].reshape(h // k, k, w // k, k).mean((1, 3))
def grid(h, w): y, x = np.mgrid[0:h, 0:w].astype(np.float32); return y, x

# ── 참격: 첫 프레임부터 다 그려진 초승달 · 바깥 흰 심 → 색 → 먹 · 안쪽은 붓털처럼 갈라짐 ──
def slash(seed, H=640, W=320, th=1.24, thick=0.40, lead=0.18, bris=1.0, lines=3):
    k = 2; h, w = H * k, W * k; y, x = grid(h, w); s = h / 2 * 0.985; Y = (y - h / 2) / s
    Rr = 1.0 / math.sin(th); cx = w / s - Rr - 0.035; X = x / s - cx; r = np.hypot(X, Y) / Rr; a = np.arctan2(Y, X) / th   # a: -1 꼬리 → 1 머리
    n1 = fft_noise(1024, 1024, seed * 7 + 1, 1.25, 0.05, 1.0); n2 = fft_noise(1024, 1024, seed * 7 + 2, 1.7); n3 = fft_noise(1024, 1024, seed * 7 + 3, 1.0, 0.018, 1.0)
    ua = (a * 0.5 + 0.5) * 1023
    st = samp(n1, np.clip(ua * 0.8, 0, 1023), r * 1100 % 1024); st2 = samp(n3, np.clip(ua * 0.7, 0, 1023), r * 1900 % 1024); bl = samp(n2, ua * 1.3 % 1024, r * 900 % 1024)
    t = np.clip(a, -1, 1); pr = np.power(np.clip(np.cos((t - lead) / np.where(t > lead, 1 - lead, 1 + lead) * math.pi / 2), 0, 1), 0.92)   # 두께: 머리 쪽이 더 두껍다
    wd = thick * pr + 1e-4; edge = 1 - r + (bl - 0.5) * 0.006; q = edge / wd   # q 0 바깥 → 1 안쪽
    body = sm(0, 0.012, edge) * (np.abs(a) < 1)
    v = np.where(q < 0.06, 0.35 + 10.8 * q, np.where(q < 0.29, 1.0, np.where(q < 0.52, 1.0 - (q - 0.29) * 1.85, 0.575 - (q - 0.52) * 0.86)))
    v = np.clip(v, 0.12, 1)
    tail = np.clip((-a - 0.25) / 0.75, 0, 1); cut = st * 0.62 + st2 * 0.38
    keep = sm(-0.05, 0.05, cut - (np.clip(q - 0.34, 0, 2) * 0.88 * bris + tail * 0.42 * np.clip(q * 2.2, 0, 1) + np.clip(np.abs(a) - 0.82, 0, 1) * 1.6))
    v = v * (0.80 + 0.42 * (st2 - 0.5) * np.clip(q * 3, 0, 1) + 0.2); m = np.clip(v, 0, 1) * body * keep * (q < 1.45)
    g = rs(seed + 90)
    for i in range(lines):   # 바깥으로 튄 가는 선
        r0 = 1 + g.uniform(0.012, 0.03) + i * 0.0; r0 = 1 - g.uniform(-0.028, -0.008); a0, a1 = sorted(g.uniform(-0.8, 0.85, 2)); 
        if a1 - a0 < 0.25: a1 = min(0.9, a0 + 0.35)
        z = np.clip((a - a0) / (a1 - a0), 0, 1); ln = np.exp(-((r - r0) / (0.0035 * np.sin(np.pi * z) + 1e-4)) ** 2) * (a > a0) * (a < a1); m = np.maximum(m, ln * 0.8)
    for i in range(16):   # 꼬리에서 떨어져 나간 조각
        aa = g.uniform(-1.0, -0.2) if g.random() < 0.7 else g.uniform(0.3, 0.95); rr = 1 - g.uniform(0.02, thick * 0.95) ; L = g.uniform(0.03, 0.13); B = g.uniform(0.0025, 0.009)
        z = (a - aa) / L; ln = sm(0, 0.5, 1 - np.abs(z)) * sm(0, 1, 1 - np.abs(r - rr) / (B * (1 - np.abs(z)).clip(0.05, 1) + 1e-5)); m = np.maximum(m, ln * g.uniform(0.35, 0.9))
    return down(np.clip(m, 0, 1), k)

# ── 방사 파열: 목판화처럼 곧고 굵기 차이가 큰 쐐기 · 사이사이 가는 칼집 ──
def burst(seed, N=512, n=92, fan=None, hole=0.05, jag=0.3, mx=1.0):
    k = 2; h = N * k; y, x = grid(h, h); c = h / 2; X = (x - c) / c; Y = (y - c) / c; r = np.hypot(X, Y); a = np.arctan2(Y, X); g = rs(seed)
    wob = fft_noise(512, 512, seed + 5, 1.5); aw = a + (samp(wob, r * 260, (a / 6.2832 + 0.5) * 511) - 0.5) * 0.07 * jag; m = np.zeros_like(r)
    for i in range(n):
        big = i % 6 == 0; mid = i % 3 == 1
        if fan is None: th = (i + g.uniform(-0.5, 0.5)) / n * 2 * math.pi; L = (g.uniform(0.82, 1.0) if big else g.uniform(0.5, 0.78) if mid else g.uniform(0.28, 0.6)) * mx
        else: th = g.normal(0, fan); L = (0.36 + 0.64 * math.exp(-(th / (fan * 1.05)) ** 2)) * (g.uniform(0.85, 1.0) if big else g.uniform(0.45, 0.85)) * mx
        r0 = hole + (g.uniform(0.0, 0.06) if big else g.uniform(0.04, 0.34)); hw = g.uniform(0.045, 0.085) if big else g.uniform(0.02, 0.05) if mid else g.uniform(0.007, 0.022)
        d = np.abs((aw - th + math.pi) % (2 * math.pi) - math.pi); z = (r - r0) / max(0.05, L - r0); pk = 0.30 if big else 0.42
        wd = hw * np.where(z < pk, np.clip(z / pk, 0, 1) ** 0.75, np.clip(1 - (z - pk) / (1 - pk), 0, 1) ** 1.15) * (0.32 / (0.18 + r)) ** 0.5
        b = sm(0, 0.004 / (r + 0.04), wd - d) * (z > 0) * (z < 1); tone = np.clip((1.18 if big else 1.0) - z * (0.62 if big else 0.8) + g.uniform(-0.14, 0.08), 0.16, 1); m = np.where(b > 0.5, np.maximum(tone * b, m * (0.4 if g.random() < 0.3 else 1)), np.maximum(m, b * tone))
    for i in range(int(n * 0.5)):   # 파낸 칼집
        th = g.uniform(-math.pi, math.pi) if fan is None else g.normal(0, fan); r0 = g.uniform(0.12, 0.5); L = r0 + g.uniform(0.1, 0.34); d = np.abs((aw - th + math.pi) % (2 * math.pi) - math.pi); z = (r - r0) / (L - r0); m = m * (1 - sm(0, 0.003 / (r + 0.04), 0.011 * np.clip(np.sin(np.clip(z, 0, 1) * math.pi), 0, 1) - d))
    return down(np.clip(m, 0, 1), k)

# ── 흰 별: 한 방의 중심 (들쭉날쭉) ──
def star(seed, N=384, n=15):
    k = 3; h = N * k; im = Image.new('L', (h, h)); d = ImageDraw.Draw(im); g = rs(seed); c = h / 2; P = []
    for i in range(n):
        a = (i + g.uniform(-0.32, 0.32)) / n * 2 * math.pi; L = c * (g.uniform(0.78, 0.99) if i % 4 == 0 else g.uniform(0.3, 0.62)); P.append((c + math.cos(a) * L, c + math.sin(a) * L)); b = a + math.pi / n; q = c * g.uniform(0.10, 0.17); P.append((c + math.cos(b) * q, c + math.sin(b) * q))
    d.polygon(P, fill=255); return down(np.asarray(im, np.float32) / 255, k)

# ── 잉크 튄 자국: 몸통 · 가늘어지다 끝이 맺히는 다리 · 방울 (부드럽게 이어 붙임) ──
def spray(seed, N=256):
    """한쪽으로 튄 자국: 부딪친 점은 가늘고 앞으로 갈수록 갈라져 끝이 맺힌다"""
    k = 2; h = N * k; y, x = grid(h, h); X = x / h * 2 - 0.10; Y = (y / h * 2 - 1); g = rs(seed); wob = fft_noise(512, 512, seed + 3, 1.7); X = X + (samp(wob, y / h * 511, x / h * 511) - 0.5) * 0.10; Y = Y + (samp(wob, x / h * 511, y / h * 511 + 200) - 0.5) * 0.09
    def smin(a, b, q): z = np.clip(0.5 + 0.5 * (b - a) / q, 0, 1); return b + (a - b) * z - q * z * (1 - z)
    f = np.full_like(X, 9.0); n = 27
    for i in range(n):
        th = (i / (n - 1) * 2 - 1); th = np.sign(th) * abs(th) ** 1.25 * 0.92 + g.uniform(-0.05, 0.05); L = (1.82 - 1.05 * min(1, abs(th))) * g.uniform(0.45, 1.0); u = X * math.cos(th) + Y * math.sin(th); v = -X * math.sin(th) + Y * math.cos(th) - g.uniform(-0.05, 0.05) * np.clip(u, 0, 2) ** 2; z = np.clip(u / L, 0, 1)
        wd = (0.012 + 0.052 * np.sin(np.clip(z * 1.1, 0, 1) * math.pi) ** 1.3 * (1 - 0.55 * z)) * g.uniform(0.6, 1.3); f = smin(f, np.hypot(u - np.clip(u, 0.0, L), v) - wd, 0.045); hd = g.uniform(0.014, 0.036); f = smin(f, np.hypot((u - L) / 1.9, v) - hd, 0.02)
        for _ in range(2): q = L + g.uniform(0.05, 0.32); w = v - g.uniform(-0.05, 0.05); f = np.minimum(f, np.hypot((u - q) / g.uniform(1.2, 2.8), w) - g.uniform(0.007, 0.022))
    m = sm(0.006, -0.008, f) * sm(2.0, 1.86, X + 0.1); lg = samp(fft_noise(512, 512, seed + 9, 1.35), y / h * 511, x / h * 511); rim = sm(-0.04, -0.004, f); return down(np.clip(m * (0.50 + 0.18 * lg + 0.22 * rim), 0, 1), k)

def splat(seed, N=256, dirx=0.0):
    k = 2; h = N * k; y, x = grid(h, h); c = h / 2; X = (x - c * (1 - 0.5 * dirx)) / c; Y = (y - c) / c; g = rs(seed); wob = fft_noise(512, 512, seed + 3, 1.75)
    nx = samp(wob, y / h * 511, x / h * 511) - 0.5; ny = samp(wob, x / h * 511, y / h * 511 + 200) - 0.5; X = X + nx * 0.10; Y = Y + ny * 0.10
    def smin(a, b, q): z = np.clip(0.5 + 0.5 * (b - a) / q, 0, 1); return b + (a - b) * z - q * z * (1 - z)
    f = np.hypot(X, Y) - (0.24 - 0.04 * dirx)
    for i in range(int(g.integers(3, 6))): th = g.uniform(-math.pi, math.pi); q = g.uniform(0.10, 0.22); f = smin(f, np.hypot(X - math.cos(th) * q, Y - math.sin(th) * q) - g.uniform(0.10, 0.18), 0.08)
    for i in range(int(g.integers(13, 19))):   # 다리
        th = g.uniform(-math.pi, math.pi) if dirx == 0 else g.normal(0, 0.5); L = (g.uniform(0.36, 0.60) if i % 3 else g.uniform(0.62, 0.86)) * (1 + 0.55 * dirx * math.exp(-th * th * 3)); w0 = g.uniform(0.035, 0.085); hd = g.uniform(0.012, 0.034)
        u = X * math.cos(th) + Y * math.sin(th); v = -X * math.sin(th) + Y * math.cos(th) - g.uniform(-0.05, 0.05) * np.clip(u, 0, 1) ** 2; z = np.clip(u / L, 0, 1); wd = w0 * (1 - z) ** 1.5 + 0.0055; f = smin(f, np.hypot(u - np.clip(u, 0, L), v) - wd, 0.035); f = smin(f, np.hypot((u - L) / 1.7, v) - hd, 0.02)
    for i in range(int(g.integers(18, 30))):   # 방울
        th = g.uniform(-math.pi, math.pi) if dirx == 0 else g.normal(0, 0.44); D = g.uniform(0.46, 0.95) * (1 + 0.5 * dirx); q = g.uniform(0.006, 0.034) * (1.4 - D * 0.5); e = 1 + g.uniform(0, 1.3); px, py = math.cos(th) * D, math.sin(th) * D
        u = (X - px) * math.cos(th) + (Y - py) * math.sin(th); v = -(X - px) * math.sin(th) + (Y - py) * math.cos(th); f = np.minimum(f, np.hypot(u / e, v) - q)
    m = sm(0.006, -0.008, f); lg = samp(fft_noise(512, 512, seed + 9, 1.35), y / h * 511, x / h * 511); rim = sm(-0.05, -0.005, f)
    return down(np.clip(m * (0.46 + 0.20 * lg + 0.16 * rim), 0, 1), k)

# ── 연기 뭉치: 밝은 위 · 어두운 아래 (판화 느낌으로 네 단) ──
def puff(seed, N=256):
    y, x = grid(N, N); c = N / 2; X = (x - c) / c; Y = (y - c) / c; g = rs(seed); H = np.zeros_like(X)
    for i in range(26):
        a = g.uniform(0, 6.283); d = g.uniform(0, 0.56); s = g.uniform(0.16, 0.40) * (1.12 - d * 0.75); px, py = math.cos(a) * d, math.sin(a) * d; q = 1 - ((X - px) ** 2 + (Y - py) ** 2) / (s * s); H = np.maximum(H, np.where(q > 0, np.sqrt(np.clip(q, 0, 1)) * s + 0.25 * (0.6 - d), 0))
    n = fft_noise(N, N, seed + 4, 1.7); H = H * (0.86 + 0.3 * n); m = sm(0.13, 0.17, H); gy, gx = np.gradient(ndi.gaussian_filter(H, 1.6)); L = np.clip(0.55 + (gx * 0.55 + gy * 1.0) * 16, 0, 1); L = 0.55 * L + 0.45 * np.floor(L * 4) / 3.4
    return np.clip(m * (0.16 + 0.8 * np.clip(L, 0, 1)), 0, 1)

# ── 얼음 결정: 면마다 밝기가 다른 긴 조각 ──
def crystal(seed, W=128, H=320):
    k = 4; w, h = W * k, H * k; im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); g = rs(seed); c = w / 2; b = h * 0.985; tip = (c + g.uniform(-0.1, 0.1) * w, h * 0.01); s1 = h * g.uniform(0.30, 0.44); s2 = h * g.uniform(0.34, 0.52); l = w * g.uniform(0.03, 0.12); r = w * g.uniform(0.88, 0.97); m = w * g.uniform(0.36, 0.6); s3 = h * g.uniform(0.42, 0.56); bl = w * g.uniform(0.18, 0.3); br = w * g.uniform(0.7, 0.82)
    d.polygon([tip, (l, s1), (m, s3)], fill=235); d.polygon([tip, (r, s2), (m, s3)], fill=128); d.polygon([(l, s1), (m, s3), ((bl + br) / 2, b), (bl, b)], fill=176); d.polygon([(m, s3), (r, s2), (br, b), ((bl + br) / 2, b)], fill=84)
    for p, q, f, z in [(tip, (l, s1), 255, 9), (tip, (m, s3), 255, 6), ((m, s3), ((bl + br) / 2, b), 235, 5), ((l, s1), (bl, b), 255, 7), ((l, s1), (m, s3), 230, 4), ((m, s3), (r, s2), 170, 4), (tip, (r, s2), 170, 5), ((r, s2), (br, b), 140, 5)]: d.line([p, q], fill=f, width=z)
    for i in range(3): yy = g.uniform(0.4, 0.8) * h; d.line([(bl + 8, yy), (m, yy + g.uniform(-40, 60))], fill=250, width=4)
    a = down(np.asarray(im, np.float32) / 255, k); f = sm(0, 0.35, 1 - np.linspace(0, 1, H))[:, None]; return a * (0.25 + 0.75 * f)

# ── 붓띠: 이름표 · 컷인 뒤 배경 ──
def brush(seed, W=1024, H=224, dry=0.55):
    k = 2; w, h = W * k, H * k; y, x = grid(h, w); u = x / w; v = (y / h - 0.5) * 2; n = fft_noise(512, 2048, seed, 1.2, 1.0, 0.03); n2 = fft_noise(512, 2048, seed + 1, 1.4, 1.0, 0.12); n3 = fft_noise(512, 2048, seed + 2, 1.9)
    s = samp(n, v * 255 % 512, u * 2047); s2 = samp(n2, v * 200 % 512, u * 2047); wob = samp(n3, v * 0 + 40, u * 2047) - 0.5; wob2 = samp(n3, v * 0 + 300, u * 2047) - 0.5
    top = 0.80 + wob * 0.22; bot = 0.80 + wob2 * 0.22; e = np.minimum(1 - (-v) / top, 1 - v / bot); st = sm(0.0, 0.05, u - 0.012 - 0.05 * s2 * np.abs(v)); en = u + (s - 0.5) * 0.34 + np.abs(v) * 0.05
    m = sm(-0.015, 0.03, e + (s - 0.52) * 0.24) * st * sm(0.02, -0.02, en - 0.90); gap = sm(-0.05, 0.05, s - (dry * np.clip((u - 0.30) / 0.7, 0, 1) ** 1.3 * 0.86)); m = m * gap
    return down(np.clip(m * (0.52 + 0.20 * (s - 0.5) + 0.10 * (s2 - 0.5)), 0, 1), k)

# ── 붓고리: 충격파 · 바닥 ──
def ring(seed, N=512, r0=0.80, w0=0.15, gap=0.5):
    k = 2; h = N * k; y, x = grid(h, h); c = h / 2; X = (x - c) / c; Y = (y - c) / c; r = np.hypot(X, Y); a = (np.arctan2(Y, X) / (2 * math.pi) + 0.5); n = fft_noise(1024, 1024, seed, 1.2, 1.0, 0.04); n2 = fft_noise(1024, 1024, seed + 1, 1.8)
    s = samp(n, r * 1300 % 1024, a * 1023); b = samp(n2, r * 0 + 77, a * 1023); wd = w0 * (0.55 + 0.9 * b); rr = r0 + 0.13 + (samp(n2, r * 0 + 400, a * 1023) - 0.5) * 0.05; q = (rr - r) / wd
    v = np.where(q < 0.10, 0.3 + q * 7.0, np.where(q < 0.32, 1.0, 1.0 - (q - 0.32) * 1.2)); keep = sm(-0.05, 0.05, s - np.clip(q - 0.18, 0, 2) * 0.95 - sm(gap * 0.40, gap * 0.12, b) * (0.35 + 0.5 * np.clip(q, 0, 1)))
    return down(np.clip(v, 0.1, 1) * sm(0, 0.02, q) * (q < 1.5) * keep * 1.0, k)

# ── 바닥 균열: 가운데가 굵은 가지 ──
def crack(seed, N=512):
    k = 3; h = N * k; im = Image.new('L', (h, h)); d = ImageDraw.Draw(im); g = rs(seed); c = h / 2
    def arm(x, y, a, L, w, n, dep):
        for i in range(n):
            t = i / n; s = L / n * g.uniform(0.6, 1.4); a2 = a + g.uniform(-0.55, 0.55); nx, ny = x + math.cos(a2) * s, y + math.sin(a2) * s; w0, w1 = w * (1 - t) ** 0.8, w * (1 - (i + 1) / n) ** 0.8; px, py = -math.sin(a2), math.cos(a2)
            d.polygon([(x + px * w0, y + py * w0), (nx + px * w1, ny + py * w1), (nx - px * w1, ny - py * w1), (x - px * w0, y - py * w0)], fill=int(255 * (1 - 0.72 * (dep * 0.35 + t * 0.65))))
            if dep < 2 and g.random() < 0.42: arm(nx, ny, a2 + g.choice([-1, 1]) * g.uniform(0.5, 1.1), L * (1 - t) * g.uniform(0.25, 0.5), w1 * 0.62, max(3, int(n * 0.5)), dep + 1)
            x, y = nx, ny
    m = 9
    for i in range(m): arm(c, c, (i + g.uniform(-0.3, 0.3)) / m * 6.283, c * g.uniform(0.6, 0.97), h * 0.0115, 10, 0)
    return down(np.asarray(im, np.float32) / 255, k)

# ── 작은 조각 (파편 · 물방울 · 꽃잎 · 네 갈래 별 · 색종이 · 눈송이 · 불티) ──
def small():
    k = 8; N = 64; h = N * k; O = {}
    def sh(name, fn): im = Image.new('L', (h, h)); fn(ImageDraw.Draw(im), h); O[name] = down(np.asarray(im, np.float32) / 255, k)
    P = lambda d, L, f: d.polygon([(x * h, y * h) for x, y in L], fill=f)
    sh('sh0', lambda d, h: (P(d, [(.02, .55), (.42, .3), (.98, .46), (.5, .72)], 120), P(d, [(.02, .55), (.42, .3), (.98, .46)], 245)))
    sh('sh1', lambda d, h: (P(d, [(.2, .9), (.4, .1), (.86, .62)], 140), P(d, [(.2, .9), (.4, .1), (.52, .6)], 250)))
    sh('sh2', lambda d, h: (P(d, [(.0, .5), (.7, .42), (1, .5), (.7, .6)], 255),))
    sh('sh3', lambda d, h: (P(d, [(.1, .62), (.3, .22), (.76, .16), (.92, .5), (.6, .86)], 110), P(d, [(.1, .62), (.3, .22), (.76, .16), (.52, .5)], 210), P(d, [(.3, .22), (.76, .16), (.52, .5)], 255)))
    y, x = grid(N, N); X = (x - 31.5) / 31.5; Y = (y - 31.5) / 31.5
    O['star4'] = np.clip(sm(0, 0.10, 0.17 / (np.abs(X) * np.abs(Y) * 26 + 0.17) - np.maximum(np.abs(X), np.abs(Y)) - 0.02), 0, 1)
    dr = np.hypot(X * 0.62 + 0.18 * 0, Y); tx = (X + 1) / 2; wd = np.where(tx > 0.62, np.sqrt(np.clip(1 - ((tx - 0.62) / 0.36) ** 2, 0, 1)), np.clip(tx / 0.62, 0, 1) ** 1.6) * 0.46; O['drop'] = sm(0, 0.08, wd - np.abs(Y)) * np.clip(0.55 + 0.45 * sm(0.3, -0.1, np.hypot(X - 0.32, Y + 0.12)) + 0.25 * (Y < -0.05), 0, 1)
    wp = np.clip(np.sin(np.clip(tx, 0, 1) * math.pi), 0, 1) ** 0.75 * 0.42; O['petal'] = sm(0, 0.07, wp - np.abs(Y - 0.10 * np.sin(tx * 3.1))) * np.clip(0.62 + 0.3 * (-Y / 0.42) + 0.2 * tx, 0.3, 1)
    O['conf'] = sm(0, 0.05, 0.86 - np.abs(X)) * sm(0, 0.05, 0.5 - np.abs(Y)) * np.where(X + Y * 0.6 < 0.05, 0.9, 0.55)
    def snow(d, h):
        c = h / 2
        for i in range(6):
            a = i * math.pi / 3; dx, dy = math.cos(a), math.sin(a); d.line([(c, c), (c + dx * c * .94, c + dy * c * .94)], fill=255, width=int(h * .06))
            for t in (.45, .7):
                for s in (-1, 1): b = a + s * .9; d.line([(c + dx * c * t, c + dy * c * t), (c + dx * c * t + math.cos(b) * c * .26, c + dy * c * t + math.sin(b) * c * .26)], fill=235, width=int(h * .045))
    sh('snow', snow)
    O['leaf'] = O['petal'][:, ::-1]
    return O

JOBS = [  # 이름 · 함수 · 값 (바뀐 것만 다시 만든다 · 5개씩 같이)
    ('slash0', slash, (3, 640, 320, 1.24, .40, .18)), ('slash1', slash, (11, 640, 320, 1.10, .30, .30)), ('slash2', slash, (23, 640, 320, 1.34, .52, .05)), ('slash3', slash, (31, 512, 256, 1.18, .22, .38)),
    ('burst0', burst, (5, 480, 104)), ('burst1', burst, (17, 448, 60, None, .03, .5)), ('fan0', burst, (8, 448, 88, .46, .03)), ('fan1', burst, (21, 448, 64, .70, .02, .5)),
    ('star0', star, (4, 288)), ('star1', star, (12, 288, 11)), ('ring0', ring, (400, 480)), ('ring1', ring, (410, 416, .80, .24, .9)), ('crack0', crack, (500, 416)),
    ('brush0', brush, (300, 1024, 208)), ('brush1', brush, (310, 736, 160, .8))] + [(f'splat{i}', splat, (40 + i * 3,)) for i in range(4)] + [(f'spray{i}', spray, (70 + i * 5, 224)) for i in range(3)] + [(f'puff{i}', puff, (100 + i, 224)) for i in range(4)] + [(f'ice{i}', crystal, (200 + i, 112, 288)) for i in range(4)]

def job(j):
    import hashlib, inspect, tempfile
    n, f, a = j; key = hashlib.md5((inspect.getsource(f) + repr(a) + inspect.getsource(fft_noise)).encode()).hexdigest()[:12]; d = os.path.join(tempfile.gettempdir(), 'jhbt-kx-art'); os.makedirs(d, exist_ok=True); q = os.path.join(d, f'{n}-{key}.npy')
    if os.path.exists(q): return n, np.load(q)
    r = f(*a).astype(np.float32); np.save(q, r); return n, r

def build():
    from multiprocessing import Pool
    with Pool(5) as p: S = dict(p.map(job, JOBS, chunksize=1))
    S.update(small()); return S

def pack(S):
    """가장 짧은 변이 덜 남는 자리에 (maxrects)"""
    g = 6; F = [(g, g, A - g, A - g)]; T = {}; im = np.zeros((A, A), np.float32); low = 0
    for n, a in sorted(S.items(), key=lambda q: (-max(q[1].shape), -min(q[1].shape))):
        h, w = a.shape; W, H = w + g, h + g; C = [(min(fw - W, fh - H), fy, x, y0) for x, fy, fw, fh in F for y0 in [fy] if fw >= W and fh >= H]; assert C, (n, w, h); _, _, x, y = min(C)
        im[y:y + h, x:x + w] = a; T[n] = [x, y, w, h]; low = max(low, y + h); N = []
        for fx, fy, fw, fh in F:
            if x >= fx + fw or x + W <= fx or y >= fy + fh or y + H <= fy: N.append((fx, fy, fw, fh)); continue
            if x > fx: N.append((fx, fy, x - fx, fh))
            if x + W < fx + fw: N.append((x + W, fy, fx + fw - x - W, fh))
            if y > fy: N.append((fx, fy, fw, y - fy))
            if y + H < fy + fh: N.append((fx, y + H, fw, fy + fh - y - H))
        F = [r for i, r in enumerate(N) if not any(j != i and q[0] <= r[0] and q[1] <= r[1] and q[0] + q[2] >= r[0] + r[2] and q[1] + q[3] >= r[1] + r[3] and (q != r or j < i) for j, q in enumerate(N))]
    return im, T, low

if __name__ == '__main__':
    S = build(); im, T, low = pack(S); I = Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8))
    out = os.path.join(R, 'icons/kx/atlas.webp'); I.convert('RGB').save(out, quality=80, method=4)
    js = '/* 만든 것: tools/battlefx/art/atlas.py (손대지 않는다) · 이름: [x, y, 폭, 높이] */\nconst KXA = ' + json.dumps(T, separators=(',', ':')) + ';\n'
    open(os.path.join(R, 'tools/battlefx/src/05-atlas.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print(len(T), '개', os.path.getsize(out) // 1024, 'KB', '아래쪽', low)
    if '--sheet' in sys.argv: I.save(sys.argv[sys.argv.index('--sheet') + 1])
