"""경매 모드 장면 전환의 붉은 막 (왼쪽 반 · 오른쪽 끝이 가운데로 온다) → icons/auction/cu.webp · 사용법: python tools/auction/curtain.py"""
import numpy as np
from PIL import Image, ImageFilter
W, H = 640, 900; rng = np.random.default_rng(7)
y, x = np.mgrid[0:H, 0:W].astype(float); u, v = x / W, y / H
warp = u + .011 * np.sin(2 * np.pi * 2.3 * u + 1.1) + .006 * np.sin(2 * np.pi * 5.7 * u) + .0035 * np.sin(2 * np.pi * (1.1 * v + 1.7 * u)) * (.4 + v)
ph = 2 * np.pi * 8.5 * warp; h = np.cos(ph); s = np.sin(ph)
amp = .82 + .18 * np.sin(2 * np.pi * (1.35 * u + .4))
L = .40 + .30 * h * amp + .20 * s * amp + .07 * np.cos(2 * ph + .7) + .04 * np.cos(3 * ph + 2 * np.pi * v * .25)
L = np.clip(L, 0, 1) ** 1.25
L *= .80 + .26 * np.clip(1 - np.abs(v - .42) * 1.5, 0, 1); L *= 1 - .45 * np.exp(-v * 16)
n = rng.normal(0, 1, (H, W)); n = np.asarray(Image.fromarray(((n * 24) + 128).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))).astype(float) / 255 - .5; L = np.clip(L + n * .05, 0, 1)
P = np.array([[0, 22, 2, 8], [.18, 62, 6, 16], [.42, 128, 14, 28], [.66, 178, 30, 40], [.86, 214, 66, 66], [1, 238, 118, 104]], float)
rgb = np.stack([np.interp(L, P[:, 0], P[:, k]) for k in (1, 2, 3)], -1)
G = np.array([[0, 58, 32, 8], [.35, 142, 96, 32], [.62, 214, 164, 78], [.85, 246, 216, 150], [1, 255, 242, 204]], float)
gold = lambda t: np.stack([np.interp(np.clip(t, 0, 1), G[:, 0], G[:, k]) for k in (1, 2, 3)], -1)
# 가운데 끝의 금실 띠
bw = 13; b = np.clip((x - (W - bw)) / bw, 0, 1); m = (x >= W - bw)[..., None]
braid = .5 + .34 * np.sin((y + np.abs(b - .5) * 34) / 11 * 2 * np.pi) ; t = braid * (.62 + .5 * np.sin(np.pi * b)) ; t[(b < .09) | (b > .93)] = .3
rgb = np.where(m, gold(t), rgb); sh = np.clip(1 - (W - bw - x) / 16, 0, 1) * (x < W - bw); rgb *= (1 - .5 * sh)[..., None]
# 아래 술
fy = H - 58; band = (y >= fy) & (y < fy + 15); rgb = np.where(band[..., None], gold(.45 + .35 * np.sin((x + y) / 5.5) + .2 * h), rgb)
fr = y >= fy + 15; st = .5 + .5 * np.sin(x / 6.2 * 2 * np.pi + .8 * np.sin(y / 17 + x / 31)); rgb = np.where(fr[..., None], gold(.12 + .62 * st ** 1.3 * (.75 + .3 * h)), rgb)
ed = np.clip((y - (H - 9 - 5 * np.sin(x / 6.2 * 2 * np.pi))) / 7, 0, 1); a = 255 * (1 - ed)
top = np.clip(1 - np.abs(y - fy + 5) / 10, 0, 1) * (y < fy); rgb *= (1 - .45 * top)[..., None]
Image.fromarray(np.dstack([rgb.clip(0, 255), a]).astype('uint8'), 'RGBA').save('icons/auction/cu.webp', quality=78, method=6)
