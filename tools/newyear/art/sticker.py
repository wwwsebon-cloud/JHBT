"""윷말 스티커: icons/ny/j/<지후>.webp (선을 따라 오린 그림) → icons/ny/k/<지후>.webp
팔다리 사이까지 흰 종이로 메우고 · 두꺼운 흰 테두리 · 얇은 가장자리 선 · 아래 그림자. python tools/newyear/art/sticker.py [지후 …]"""
import os, re, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..')); J = os.path.join(R, 'icons', 'ny', 'j'); K = os.path.join(R, 'icons', 'ny', 'k'); os.makedirs(K, exist_ok=True)
src = open(os.path.join(R, 'tools/newyear/src/10-yut.js'), encoding='utf-8').read(); ids = sys.argv[1:] or re.findall(r"'(\w+)'", re.search(r'YT_ID = \[(.*?)\]', src, re.S).group(1))
S = 250  # 긴 쪽 · 화면에서는 60 ~ 130 으로 줄어든다
def grow(m, r): return ndimage.distance_transform_edt(~m) <= r
def soft(m, r): return np.asarray(Image.fromarray((np.clip(m.astype(np.float32), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def edge(m, r): return np.clip((soft(m, r) - .5) * 2.2 * r + .5, 0, 1)  # 매끈한 가장자리
tot = 0
for i in ids:
    a = Image.open(os.path.join(J, i + '.webp')).convert('RGBA'); a = a.crop(a.getchannel('A').getbbox()); q = S / max(a.size); a = a.resize((round(a.width * q), round(a.height * q)), Image.LANCZOS)
    P = 24; W, H = a.width + 2 * P, a.height + 2 * P; art = Image.new('RGBA', (W, H)); art.paste(a, (P, P)); A = np.asarray(art).astype(np.float32) / 255
    m = np.pad(A[..., 3] > .5, 40); m = ndimage.binary_fill_holes(~grow(~grow(m, 17), 17))  # 틈과 구멍을 메운다
    m = grow(m, 9); m = soft(m, 5) > .5; m = m[40:-40, 40:-40]
    w, ln = edge(m, 1.2), edge(grow(m, 3), 1.2); sh = soft(np.roll(grow(m, 2), 7, 0), 3) * .42
    out = np.zeros((H, W, 4), np.float32)
    def over(rgb, al):
        global out; al = al[..., None]; oa = out[..., 3:]; na = al + oa * (1 - al); out = np.concatenate([(np.asarray(rgb, np.float32) * al + out[..., :3] * oa * (1 - al)) / np.maximum(na, 1e-6), na], -1)
    over((.16, .09, .04), sh); over((.62, .55, .45), ln); over((1, 1, 1), w); over(A[..., :3], A[..., 3])
    im = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()); p = os.path.join(K, i + '.webp'); im.save(p, quality=88, method=6); tot += os.path.getsize(p)
print(f'스티커 {len(ids)}장 · {tot // 1024} KB')
