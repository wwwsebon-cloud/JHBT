# 배포용 게임 페이지 나누기 — python tools/site/split.py <_site 폴더>
# 2026-12-21: 구글봇은 HTML 을 앞 2MB 까지만 읽는다 (압축 풀기 전) → 7MB 짜리 index.html 은 서치콘솔 「색인 생성 요청」이 「문제가 발생했습니다」로 실패했다
# → 배포 (GitHub Actions · .github/workflows/pages.yml) 때만 큰 <style> · <script> 를 g-<해시>.css / .js 로 빼고 그 자리에 <link> · <script src> 를 둔다
#   (같은 자리 · 같은 순서라 실행 순서와 CSS 우선순위가 그대로 · 저장소의 index.html 과 도구들은 바뀌지 않는다)
# 파일은 사이트 맨 위에 둔다 (CSS 안의 url(icons/…) 가 index.html 기준 상대 주소라서) · 이름에 내용 해시 → 옛 사본과 섞이지 않는다 (sw.js 는 g- 파일을 받아 둔 것부터)
import hashlib, re, sys, os

MIN = 100_000   # 이보다 큰 덩어리만 뺀다
LIMIT = 2_000_000  # 구글봇 한도

def main(site):
    p = os.path.join(site, 'index.html')
    s = open(p, 'rb').read()
    out, pos, made = [], 0, []
    for m in re.finditer(rb'<(style|script)>', s):  # 속성 없는 덩어리만 (type · src · id 가 있는 것은 그대로)
        if m.start() < pos:
            continue
        tag = m.group(1)
        e = s.lower().find(b'</' + tag, m.end())
        body = s[m.end():e]
        if e < 0 or len(body) < MIN:
            continue
        if tag == b'script' and re.search(rb'<script', body, re.I):
            continue  # HTML 파서가 다른 곳에서 끝낼 수 있는 모양은 건드리지 않는다
        close = s.find(b'>', e) + 1
        ext = 'css' if tag == b'style' else 'js'
        name = 'g-%s.%s' % (hashlib.sha256(body).hexdigest()[:12], ext)
        open(os.path.join(site, name), 'wb').write(body)
        made.append((name, len(body)))
        tagnew = (b'<link rel="stylesheet" href="%s">' if ext == 'css' else b'<script src="%s"></script>') % name.encode()
        out += [s[pos:m.start()], tagnew]
        pos = close
    out.append(s[pos:])
    t = b''.join(out)
    if b'jihoo-version' not in t[:20000]:
        sys.exit('split: 버전 메타가 앞에 없다')
    open(p, 'wb').write(t)
    print('split: index.html %d -> %d bytes · %s' % (len(s), len(t), ', '.join('%s %d' % x for x in made)))
    if len(t) >= LIMIT:
        sys.exit('split: 아직 2MB 이상 (%d)' % len(t))

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '_site')
