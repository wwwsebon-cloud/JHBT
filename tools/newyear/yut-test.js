// 윷판 규칙 시험 · node --test tools/newyear/yut-test.js
const { test } = require('node:test'), A = require('assert');
const { YT_ID, YT_LINE, ytThrow, ytNew, ytPath, ytMoves, ytPut, ytDo, ytEnd, ytAb } = require('./src/10-yut.js');
const eq = (a, b, m) => A.deepStrictEqual(a, b, m), last = a => a[a.length - 1];
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const FILL = ['x1', 'x2', 'x3', 'x4'];
/* at({ fire: 2 }, { a: 3 }) = 말을 직접 놓은 판 (능력 없는 말은 아무 이름) · 모자란 말은 대기 */
function at(a, e, s = 0) { const mk = (o, z) => { const L = Object.entries(o); while (L.length < 4) L.push([z + FILL[L.length], 0]); return L; }, x = mk(a, 'a'), y = mk(e, 'e'), g = ytNew(x.map(q => q[0]), y.map(q => q[0]), s); x.forEach((q, i) => g.P[0][i].p = q[1]); y.forEach((q, i) => g.P[1][i].p = q[1]); return g; }
const go = (g, v, id) => { g.L = [v]; g.q = 0; const m = ytMoves(g).find(m => m.k.some(k => g.P[g.s][k].id === id)); A.ok(m, '움직일 수 있어야 한다: ' + id); return ytDo(g, m); };
const P = (g, id) => { for (const s of [0, 1]) for (const c of g.P[s]) if (c.id === id) return c; };
const has = (ev, t) => ev.some(e => e.t === t);

test('칸과 줄', () => { eq(YT_ID.length, 20); eq(new Set(YT_ID).size, 20); eq(YT_LINE.length, 6); eq(new Set(YT_LINE.flat()).size, 29); });
test('지름길', () => { eq(ytPath(3, 2), [4, 5]); eq(ytPath(5, 3), [21, 22, 23]); eq(ytPath(4, 3), [5, 6, 7]); eq(ytPath(23, 3), [28, 29, 20]); eq(ytPath(22, 2), [23, 24]); eq(ytPath(27, 2), [23, 28]); eq(ytPath(10, 4), [26, 27, 23, 28]); eq(ytPath(25, 2), [15, 16]); eq(ytPath(0, 3), [1, 2, 3]); });
test('완주는 참먹이를 지나야', () => { eq(last(ytPath(18, 2)), 20); eq(last(ytPath(18, 3)), 30); eq(last(ytPath(20, 1)), 30); eq(last(ytPath(29, 5)), 30); });
test('빽도', () => { eq(ytPath(1, -1), [20]); eq(ytPath(21, -1), [5]); eq(ytPath(26, -1), [10]); eq(ytPath(23, -1), [27]); eq(ytPath(28, -1), [23]); eq(ytPath(0, -1), []); const g = at({}, {}); g.L = [-1]; g.q = 0; eq(ytMoves(g).length, 0); });
test('던지기 분포', () => { const c = {}, r = rnd(7); for (let i = 0; i < 160000; i++) { const v = ytThrow(r); c[v] = (c[v] || 0) + 1; } for (const [k, p] of [[-1, 1], [1, 3], [2, 6], [3, 4], [4, 1], [5, 1]]) A.ok(Math.abs(c[k] / 160000 - p / 16) < .005, k + ' ' + c[k] / 160000); });
test('윷과 모는 한 번 더', () => { const g = at({}, {}); eq(g.q, 1); ytPut(g, 4); eq(g.q, 1); ytPut(g, 5); eq(g.q, 1); ytPut(g, 2); eq(g.q, 0); eq(g.L, [4, 5, 2]); });
test('잡으면 처음으로 보내고 한 번 더', () => { const g = at({ a: 2 }, { b: 3 }); const ev = go(g, 1, 'a'); eq(P(g, 'b').p, 0); eq(P(g, 'a').p, 3); eq(g.q, 1); A.ok(has(ev, 'hit')); });
test('업으면 함께 움직이고 함께 잡힌다', () => { const g = at({ a: 2, b: 3 }, { c: 1 }); A.ok(has(go(g, 1, 'a'), 'up')); g.L = [2]; const m = ytMoves(g).filter(m => m.k.includes(0)); eq(m.length, 1); eq(m[0].k, [0, 1]); ytDo(g, m[0]); eq([P(g, 'a').p, P(g, 'b').p], [5, 5]); ytEnd(g); go(g, 4, 'c'); eq([P(g, 'a').p, P(g, 'b').p], [0, 0]); eq(g.q, 1); });
test('넷이 나면 이긴다', () => { const g = at({ a: 20, b: 30, c: 30, d: 30 }, {}); const ev = go(g, 1, 'a'); eq(g.w, 0); A.ok(has(ev, 'goal') && has(ev, 'win')); });
test('차례 넘기기', () => { const g = at({}, {}); g.q = 0; ytEnd(g); eq([g.s, g.q, g.L], [1, 1, []]); });
test('미리 보기는 판을 바꾸지 않는다', () => { const g = at({ a: 2 }, { b: 3 }); g.L = [1]; g.q = 0; const j = JSON.stringify(g); const m = ytMoves(g); eq(JSON.stringify(g), j); eq(m.find(x => x.k[0] === 0).ev, ytDo(g, m.find(x => x.k[0] === 0))); });

test('화염', () => { const g = at({ fire: 2 }, { b: 3, c: 4 }); go(g, 1, 'fire'); eq([P(g, 'fire').p, P(g, 'b').p, P(g, 'c').p, g.q], [3, 0, 0, 1]); });
test('솔렘라멘트', () => { const g = at({ lament: 2 }, { b: 3, c: 1, d: 7 }); go(g, 1, 'lament'); eq([P(g, 'b').p, P(g, 'c').p, P(g, 'd').p, g.q], [0, 0, 7, 1]); });
test('늑대', () => { const g = at({ wolf: 2 }, { b: 3 }); const ev = go(g, 1, 'wolf'); eq(ev.filter(e => e.t === 'yut').map(e => [e.s, e.n]), [[0, 2]]); eq(g.q, 2); const h = at({ wolf: 2 }, { b: 5 }); go(h, 1, 'wolf'); eq(h.q, 0); const f = at({ fire: 2 }, { b: 3 }); go(f, 1, 'fire'); eq(f.q, 1); });
test('도둑', () => { const g = at({ burglar: 2 }, { teemo: 3, heal: 9 }); go(g, 1, 'burglar'); eq(P(g, 'burglar').ab, ['burglar', 'teemo']); P(g, 'heal').p = 4; go(g, 1, 'burglar'); eq(P(g, 'burglar').ab, ['burglar', 'heal']); });
test('폭탄', () => { const g = at({ a: 2, c: 2 }, { bomb: 3 }); const ev = go(g, 1, 'a'); eq([P(g, 'a').p, P(g, 'c').p, P(g, 'bomb').p], [0, 0, 0]); A.ok(has(ev, 'bomb')); });
test('체스마스터', () => { const g = at({ chessm: 2 }, { b: 4 }); const ev = go(g, 1, 'chessm'); eq([P(g, 'chessm').p, P(g, 'b').p, g.q], [4, 3, 0]); A.ok(has(ev, 'swap') && !has(ev, 'hit')); });
test('쉴드', () => { const g = at({ a: 2 }, { shield: 3 }); const ev = go(g, 1, 'a'); eq([P(g, 'a').p, P(g, 'shield').p, g.q], [3, 3, 0]); A.ok(has(ev, 'block')); const h = at({ a: 2 }, { shield: 3, b: 3 }); go(h, 1, 'a'); eq([P(h, 'shield').p, P(h, 'b').p, h.q], [3, 0, 1]); });
test('힐', () => { const g = at({ a: 2 }, { heal: 1, b: 3 }); go(g, 1, 'a'); eq([P(g, 'b').p, g.q], [3, 0]); const h = at({ a: 2 }, { heal: 3 }); go(h, 1, 'a'); eq([P(h, 'heal').p, h.q], [0, 1]); });
test('티모', () => { const g = at({ a: 2, teemo: 1 }, { shield: 3 }); eq(ytAb(g, 1, 0), []); go(g, 1, 'a'); eq([P(g, 'shield').p, g.q], [0, 1]); const h = at({ a: 2, teemo: 12 }, { shield: 3 }); eq(ytAb(h, 1, 0), ['shield']); });
test('왜곡', () => { for (const [f, n, t] of [[4, 2, 5], [9, 2, 10], [22, 2, 23]]) { const g = at({ warp: f }, {}); go(g, n, 'warp'); eq(P(g, 'warp').p, t); } });
test('부활', () => { const g = at({ a: 2 }, { revive: 3 }); go(g, 1, 'a'); eq([P(g, 'revive').p, P(g, 'revive').rv], [0, 1]); const ev = ytEnd(g); eq(P(g, 'revive').p, 23); A.ok(has(ev, 'back')); const h = at({ a: 2, z: 23 }, { revive: 3 }); go(h, 1, 'a'); ytEnd(h); eq(P(h, 'revive').p, 0); ytEnd(h); P(h, 'z').p = 28; ytEnd(h); eq(P(h, 'revive').p, 23); });
test('배달', () => { const g = at({ a: 2 }, { b: 3, courier: 8 }); const ev = go(g, 1, 'a'); eq([P(g, 'b').p, g.q], [8, 1]); A.ok(has(ev, 'ride')); });
test('미니 화염', () => { const g = at({ a: 6, minifire: 6 }, {}); go(g, 2, 'a'); eq([P(g, 'a').p, P(g, 'minifire').p], [9, 9]); const h = at({ minifire: 6 }, {}); go(h, 2, 'minifire'); eq(P(h, 'minifire').p, 8); });
test('킥라니', () => { const g = at({ kickr: 6 }, { b: 7 }); go(g, 1, 'kickr'); eq([P(g, 'kickr').p, P(g, 'b').p], [9, 0]); });
test('사신', () => { const g = at({ a: 2, reaper: 11 }, { b: 3 }); go(g, 1, 'a'); eq(P(g, 'reaper').p, 13); const h = at({ a: 2 }, { b: 3, reaper: 11 }); go(h, 1, 'a'); eq(P(h, 'reaper').p, 13); const w = at({ a: 2, reaper: 0 }, { b: 3 }); go(w, 1, 'a'); eq(P(w, 'reaper').p, 0); P(g, 'b').p = 4; go(g, 1, 'a'); eq(P(g, 'reaper').p, 13, '한 차례에 한 번'); });
test('신칸센', () => { const g = at({ train: 1 }, {}); go(g, 4, 'train'); eq(P(g, 'train').p, 21); const h = at({ train: 11 }, {}); go(h, 5, 'train'); eq(P(h, 'train').p, 18); });
test('스파이', () => { const g = at({ a: 2 }, { spy: 12, kickr: 3, bomb: 14 }); go(g, 1, 'a'); eq(P(g, 'spy').ab, ['spy', 'kickr']); P(g, 'a').p = 13; go(g, 1, 'a'); eq(P(g, 'spy').ab, ['spy', 'kickr', 'bomb']); });
test('슬롯머신', () => { const g = at({ slot: 0, a: 4 }, {}); go(g, 4, 'slot'); eq(P(g, 'slot').p, 4); go(g, 5, 'slot'); eq([P(g, 'slot').p, P(g, 'a').p], [30, 30]); const h = at({ slot: 0 }, {}); go(h, 4, 'slot'); go(h, 3, 'slot'); go(h, 5, 'slot'); A.notStrictEqual(P(h, 'slot').p, 30); });
test('만유인력', () => { const g = at({ gravj: 6, a: 9 }, {}); const ev = go(g, 2, 'gravj'); eq(P(g, 'gravj').p, 9); A.ok(has(ev, 'up')); });
test('코인', () => { const g = at({ coin: 7 }, {}); go(g, -1, 'coin'); eq(P(g, 'coin').p, 23); });

test('쉴드가 힐보다 먼저', () => { const g = at({ a: 2 }, { shield: 3, heal: 1 }); const ev = go(g, 1, 'a'); eq(ev.filter(e => e.t === 'block').map(e => e.by), ['shield']); });
test('완주한 말은 능력이 없다', () => { const g = at({ a: 2 }, { b: 3, heal: 30, courier: 30, reaper: 30 }); go(g, 1, 'a'); eq([P(g, 'b').p, P(g, 'reaper').p], [0, 30]); });
test('폭탄이 터져도 이미 난 말은 그대로', () => { const g = at({ kickr: 19 }, { bomb: 20 }); go(g, 1, 'kickr'); eq([P(g, 'kickr').p, P(g, 'bomb').p], [30, 0]); });
test('사신이 많아도 끝난다', () => { for (let i = 1; i < 29; i++) { const g = ytNew(['reaper', 'reaper', 'reaper', 'reaper'], ['reaper', 'reaper', 'reaper', 'reaper'], 0); g.P[0].forEach((c, k) => c.p = 1 + (i + k * 2) % 28); g.P[1].forEach((c, k) => c.p = 1 + (i + 1 + k * 2) % 28); g.L = [1]; g.q = 0; const ev = ytDo(g, ytMoves(g)[0]); A.ok(ev.length <= 40, ev.length + ''); } });
test('무작위 덱 2,000판이 모두 끝난다', () => { const r = rnd(99); let mx = 0; for (let n = 0; n < 2000; n++) { const dk = () => { const q = YT_ID.slice(); return [0, 1, 2, 3].map(() => q.splice(Math.floor(r() * q.length), 1)[0]); }, g = ytNew(dk(), dk(), n % 2); let t = 0; while (g.w < 0 && t < 400) { t++; let z = 0; while (g.w < 0 && z++ < 60) { while (g.q > 0) ytPut(g, ytThrow(r)); const m = ytMoves(g); if (!m.length) break; const ev = ytDo(g, m[Math.floor(r() * m.length)]); A.ok(ev.length <= 40); for (const S of g.P) for (const c of S) A.ok(c.p >= 0 && c.p <= 30); } A.ok(z < 60, '한 차례가 끝나야 한다'); if (g.w < 0) ytEnd(g); } A.ok(g.w >= 0, '400차례 안에'); mx = Math.max(mx, t); } });
