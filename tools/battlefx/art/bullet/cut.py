"""탄환 지후 원본 두 장을 컷신 그림판에 쓸 크기로 옮긴다 (선은 하나도 안 바꾼다 · 사용자: 서 있는 인물은 변형 없는 탄환 지후 자체)
  fig.png 온몸 (머리 안은 흰색 · 둘레에 흰 테) · gun.png 총 든 팔 (가까이서 본 장면) · ill.jpg 각성 그림 (띠 장면)
사용법: python3 tools/battlefx/art/bullet/cut.py   (원본: 지후초상화/newjihu22/탄환 지후.PNG 400 x 400 · 탄환 지후 (각성).PNG 1000 x 1000)"""
import os, unicodedata
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../../../지후초상화/newjihu22')
def op(n):  # 투명한 바탕은 흰색으로
    i = Image.open(os.path.join(D, next(x for x in os.listdir(D) if unicodedata.normalize('NFC', x) == n))).convert('RGBA'); w = Image.new('RGBA', i.size, (255, 255, 255, 255)); w.alpha_composite(i); return w.convert('L')
def ink(im, box, k):
    """선을 k 배로: 크게 늘린 뒤 다시 또렷하게 (0 바탕 ~ 1 선)"""
    x0, y0, x1, y1 = box; c = im.crop(box).resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.BICUBIC).filter(ImageFilter.GaussianBlur(k * .34)); v = np.asarray(c).astype(float); lo, hi = 150 - 210 / k, 150 + 210 / k
    t = np.clip((hi - v) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)
def cut(im, box, k, rim, name, tone=46):
    m = ink(im, box, k); h, w = m.shape; g = Image.fromarray((m * 255).astype(np.uint8)); pad = Image.new('L', (w + 2, h + 2), 0); pad.paste(g, (1, 1)); solid = pad.point(lambda v: 255 if v > 110 else 0); ImageDraw.floodfill(solid, (0, 0), 128)
    inside = solid.point(lambda v: 0 if v == 128 else 255).crop((1, 1, w + 1, h + 1)); body = ImageChops.lighter(g, inside.filter(ImageFilter.GaussianBlur(.8)))  # 닫힌 안쪽 (머리 · 총의 빈틈) 은 흰색
    big = body.filter(ImageFilter.GaussianBlur(rim * .55)).point(lambda v: min(255, int(max(0, v - 26) * 5))) if rim else body; a = np.asarray(ImageChops.lighter(big, body)).astype(float) / 255
    o = np.zeros((h, w, 4), np.uint8); o[..., :3] = (255 - (255 - tone) * m)[..., None].astype(np.uint8); o[..., 3] = (a * 255).astype(np.uint8); Image.fromarray(o).save(os.path.join(H, name)); print(name, w, h)
b = op('탄환 지후.PNG'); print(b.size)
cut(b, (94, 84, 352, 374), 3.3, 9, 'fig.png'); cut(b, (94, 232, 352, 352), 4.5, 10, 'gun.png')
a = op('탄환 지후 (각성).PNG').crop((78, 20, 938, 1000)).resize((560, 638), Image.LANCZOS); a.save(os.path.join(H, 'ill.jpg'), quality=90)
