// 지후 지문 (2026-12-07 · 티어표 ⑤ 바뀐 지후만 다시 재기) — 게임 안에서 g.js 로 실행 · 마지막 식 = JSON { id: 해시 }
// 지문 = CHARS[id] (함수는 글로) + ENH_SKILL · ULT · TOK_COST · DF2_TOK · 그 정의가 부르는 「그 지후 근처에서만 쓰는」 전역 이름 (함수 · 상수 객체 · 한 단계)
//   여러 지후 (4기 이상) 가 함께 부르는 공용 함수 (dealDamage …) 는 지문에 안 넣는다 → 엔진이 바뀐 것은 tier.js 가 지난 경기를 다시 돌려 맞춰 보는 검사로 잡는다
(() => {
  const ids = Object.getOwnPropertyNames(CHARS);
  const ser = (v, d = 0) => {
    if (typeof v === 'function') return v.toString();
    if (v === null || typeof v !== 'object') return String(v);
    if (d > 4) return '…';
    if (Array.isArray(v)) return '[' + v.map(x => ser(x, d + 1)).join(',') + ']';
    return '{' + Object.keys(v).sort().map(k => { const g = Object.getOwnPropertyDescriptor(v, k); return k + ':' + (g && g.get ? 'get ' + g.get.toString() : ser(v[k], d + 1)); }).join(',') + '}'; /* getter (코인 시세 설명 …) 는 값이 시각마다 바뀌니 코드 글로 */
  };
  const tbl = (t, id) => { try { const T = eval(t); return T && T[id] !== undefined ? ser(T[id]) : ''; } catch (e) { return ''; } };
  const own = {}, refs = {}, users = {};
  const WORD = /\b[A-Za-z_$][\w$]{2,}\b/g;
  for (const id of ids) {
    own[id] = ser(CHARS[id]) + '|' + ['ENH_SKILL', 'ULT', 'TOK_COST', 'DF2_TOK', 'CHAR_INFO'].map(t => tbl(t, id)).join('|');
    refs[id] = [...new Set(own[id].match(WORD) || [])];
    refs[id].forEach(w => { (users[w] = users[w] || new Set()).add(id); });
  }
  const val = {};
  const look = w => { if (w in val) return val[w]; let s = ''; try { const v = (0, eval)(w); if (typeof v === 'function' || (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype && v !== CHARS && v !== S)) s = ser(v); /* 평범한 객체만 (self · window · document · 경기 상태 S 는 뺀다) */ } catch (e) {} return (val[w] = s); };
  const h = s => { let a = 2166136261 >>> 0, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = ((b * 33) ^ c) >>> 0; } return a.toString(36) + b.toString(36); };
  const out = {};
  for (const id of ids) {
    const near = refs[id].filter(w => users[w].size <= 3 && w !== 'CHARS').sort();
    let s = own[id]; for (const w of near) { const v = look(w); if (v) s += '\n' + w + '=' + v; }
    out[id] = h(s);
  }
  return JSON.stringify(out);
})()
