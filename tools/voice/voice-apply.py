# 지후 설명글 묶음 적용기 (docs/superpowers/specs/2026-12-07-voice-rewrite-design.md)
# python tools/voice/voice-apply.py tools/voice/batches/NN.json
# 묶음: {"ids": {id: {flav?, passive?, desc?, info?: [[k, v]], r6?, ult?, drop?, add?}}, "raw"?: [[old, new, cnt]]}
# 글은 사람이 읽는 원문 (따옴표 이스케이프 없이 · info 줄바꿈은 진짜 줄바꿈)
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from voice_lib import extract, load, STR, ROOT

def esc(t):
    return t.replace('\\', '\\\\').replace("'", "\\'").replace('\r\n', '\\n').replace('\n', '\\n')

def lit(rows):
    return '[' + ', '.join(f"['{esc(k)}', '{esc(v)}']" for k, v in rows) + ']'

def apply(s, batch):
    for old, new, cnt in batch.get('raw', []):
        if s.count(old) != cnt: raise ValueError(f'raw 개수 {s.count(old)} ≠ {cnt}: {old[:60]}')
    E = extract(s); cut = []
    ca = s.index('const CHARS = {'); cb = s.index('\n};', ca)
    for i, ch in batch.get('ids', {}).items():
        if i not in E: raise ValueError(f'없는 지후 {i}')
        for k in ('flav', 'passive', 'desc', 'info', 'r6', 'ult'):
            if k not in ch: continue
            new = lit(ch[k]) if k == 'info' else esc(ch[k])
            if k in E[i]:
                cut.append((E[i][k]['a'], E[i][k]['b'], new))
            elif k == 'flav':
                m = re.compile(r"\n  " + re.escape(i) + r": \{ name: " + STR + r", ").search(s, ca, cb)
                cut.append((m.end(), m.end(), f"flav: '{new}', "))
            else:
                raise ValueError(f'{i} 에 {k} 칸이 없음 (새로 만들지 않는다)')
    for a, b, new in sorted(cut, reverse=True):
        s = s[:a] + new + s[b:]
    for old, new, cnt in batch.get('raw', []):
        s = s.replace(old, new)
    return s

def main():
    bp = sys.argv[1]; batch = json.load(open(bp, encoding='utf-8'))
    P = os.path.join(ROOT, 'index.html'); s = load(P)
    try:
        s2 = apply(s, batch)
    except ValueError as e:
        print('멈춤 (아무것도 안 씀):', e); sys.exit(1)
    open(P, 'w', encoding='utf-8', newline='').write(s2)
    ap = os.path.join(D, 'allow.json'); al = json.load(open(ap, encoding='utf-8')) if os.path.exists(ap) else {}
    for i, ch in batch.get('ids', {}).items():
        for k in ('drop', 'add'):
            if ch.get(k): al.setdefault(i, {}).setdefault(k, []).extend(x for x in ch[k] if x not in al[i].get(k, []))
    json.dump(al, open(ap, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('적용', len(batch.get('ids', {})), '명 · raw', len(batch.get('raw', [])))

if __name__ == '__main__':
    main()
