/* ── 신년 2. 윷 AI (화면을 모른다) ── YT_SLIP = 둘째로 좋은 수를 두는 비율 (승률은 이것으로만 맞춘다) */
const YT_SLIP = .4, YT_REM = p => p >= 30 ? 0 : p === 5 || p === 10 ? 7 : p === 23 ? 4 : p === 21 || p === 26 ? 6 : p === 22 || p === 27 ? 5 : p === 24 ? 8 : p === 25 ? 7 : p === 28 ? 3 : p === 29 ? 2 : 21 - p;
function ytScore(g, mv) {
  const s = g.s, h = ytCopy(g), ev = ytDo(h, mv); if (h.w === s) return 1e6; if (h.w >= 0) return -1e6; let v = (h.q - g.q) * 5;
  for (const e of ev) { if (e.t === 'goal') v += (e.s === s ? 40 : -40) * e.k.length; if (e.t === 'yut') v += 1; }
  const sum = (q, z) => q.P[z].reduce((a, c) => a + YT_REM(c.p), 0); v += (sum(g, s) - sum(h, s)) * 1.2 + (sum(h, 1 - s) - sum(g, 1 - s)) * 1.4;
  for (const c of h.P[s]) if (ytOn(c.p) && !c.ab.includes('shield')) for (const e of h.P[1 - s]) if (e.p < 30) for (const [n, w] of [[1, .19], [2, .37], [3, .25], [4, .06], [5, .06]]) { const t = ytPath(e.p, n); if (t[t.length - 1] === c.p) v -= w * (21 - YT_REM(c.p)) * .5; }
  if (ev.some(e => e.t === 'up' && e.s === s)) v += 2.5; return v;
}
function ytBot(g, rng) { const M = ytMoves(g); if (!M.length) return null; const R = M.map(m => [ytScore(g, m), m]).sort((a, b) => b[0] - a[0]); return R.length > 1 && R[0][0] < 1e6 && rng() < YT_SLIP ? R[1][1] : R[0][1]; }
function ytDeck(rng) { const q = YT_ID.slice(); return [0, 1, 2, 3].map(() => q.splice(Math.floor(rng() * q.length), 1)[0]); }
if (typeof module !== 'undefined') module.exports = { YT_SLIP, YT_REM, ytScore, ytBot, ytDeck };
