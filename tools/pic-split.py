"""index.html 안의 큰 그림 (data:image … base64) 을 icons/pt/<이름>-<해시>.webp 로 빼고 주소로 바꾼다 (R3.11 build 13 · 느린 인터넷).
사용법: python tools/pic-split.py   (새 지후 · 스킨을 PORTRAITS 에 base64 로 넣은 뒤 한 번 · 이어서 python tools/sw_assets.py)
- 그림이 페이지 안에 있으면 그림을 다 받을 때까지 게임이 시작되지 않는다 (예전 7.7MB → 400kbps 에서 2분 30초)
- 이름에 내용의 해시가 들어가 파일은 절대 바뀌지 않는다 (서비스 워커가 다시 확인하지 않는다 · sw.js 의 PT) → 그림을 바꾸면 새 파일이 생긴다
- 안 쓰게 된 예전 파일은 열려 있는 옛 화면이 쓰므로 바로 지우지 않는다 (목록만 보여 준다 · --prune 이면 지움)
- base64 로 남아 있어도 게임은 된다 (웹으로 index.html 만 올린 때) · 작은 그림 (3000자 미만) 은 그대로 둔다
"""
import base64, hashlib, io, os, re, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HTML, OUT, MIN = os.path.join(ROOT, 'index.html'), os.path.join(ROOT, 'icons', 'pt'), 3000
os.makedirs(OUT, exist_ok=True)
s = open(HTML, encoding='utf-8', newline='').read()
before, n, size = len(s.encode()), 0, 0

def webp(raw):
    im = Image.open(io.BytesIO(raw))
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA') or 'transparency' in im.info else 'RGB')
    best = None
    for kw in ({'quality': 90}, {'lossless': True}):
        o = io.BytesIO(); im.save(o, 'WEBP', method=4, **kw)
        if best is None or o.tell() < len(best): best = o.getvalue()
    return best

def out(m):
    global n, size
    b64 = m.group('b')
    if len(b64) < MIN: return m.group(0)
    raw = base64.b64decode(b64); name = m.group('k') or 'img'
    f = f"{name}-{hashlib.sha1(raw).hexdigest()[:8]}.webp"; p = os.path.join(OUT, f)
    if not os.path.exists(p): open(p, 'wb').write(webp(raw))
    n += 1; size += os.path.getsize(p)
    return (m.group('pre') or '') + 'icons/pt/' + f

s = re.sub(r"(?P<pre>(?P<k>[A-Za-z_]\w*)(?:: ?| = )')?data:image/(?:png|jpeg|webp);base64,(?P<b>[A-Za-z0-9+/=]+)", out, s)
open(HTML, 'w', encoding='utf-8', newline='').write(s)
print(f'뺀 그림 {n}장 · {size / 1048576:.2f}MB · index.html {before / 1048576:.1f} → {len(s.encode()) / 1048576:.1f}MB')
old = sorted(f for f in os.listdir(OUT) if f not in s)
if old: print(f'지금 안 쓰는 파일 {len(old)}개: ' + ', '.join(old[:10]))
if '--prune' in sys.argv:
    for f in old: os.remove(os.path.join(OUT, f))
