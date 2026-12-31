/* ── 신년 1. 윷판 규칙 (화면을 모른다) ──
   칸: 0 대기 · 1~20 바깥 (5 · 10 · 15 모서리, 20 참먹이) · 21·22 (5→가운데) · 23 가운데 · 24·25 (가운데→15) · 26·27 (10→가운데) · 28·29 (가운데→20) · 30 완주
   판 g = { P: [내 말 넷, 상대 말 넷], s: 차례, q: 남은 던지기, L: 안 쓴 결과, n: 몇째 차례, w: 이긴 편 (-1) } */
const YT_LINE = [[20, 1, 2, 3, 4, 5], [5, 6, 7, 8, 9, 10], [10, 11, 12, 13, 14, 15], [15, 16, 17, 18, 19, 20], [5, 21, 22, 23, 24, 25, 15], [10, 26, 27, 23, 28, 29, 20]];
const YT_ID = ['fire', 'lament', 'wolf', 'burglar', 'bomb', 'chessm', 'shield', 'heal', 'teemo', 'warp', 'revive', 'courier', 'minifire', 'kickr', 'reaper', 'train', 'spy', 'slot', 'gravj', 'coin'];
const YT_FW = { 0: 1, 5: 21, 10: 26, 20: 30, 22: 23, 23: 28, 25: 15, 27: 23, 29: 20 }, YT_BW = { 1: 20, 21: 5, 23: 27, 24: 23, 26: 10, 28: 23 }, YT_WARP = { 6: 5, 11: 10, 24: 23 };
function ytThrow(rng) { let n = 0, back = 0; for (let i = 0; i < 4; i++) if (rng() < .5) { n++; if (!i) back = 1; } return n === 0 ? 5 : n === 1 ? (back ? -1 : 1) : n; }
function ytNew(a, b, first) { const mk = L => L.map(id => ({ id, p: 0, ab: [id], rv: 0, hs: 0, st: '', rt: -1 })); return { P: [mk(a), mk(b)], s: first ? 1 : 0, q: 1, L: [], n: 0, w: -1 }; }
function ytPath(p, n) {
  if (p >= 30) return []; if (n < 0) return p ? [YT_BW[p] || p - 1] : [];
  const o = []; let a = p; for (let i = 0; i < n && a < 30; i++) { let b; if (!i) b = YT_FW[a] || a + 1; else if (a === 23) b = (o[i - 2] || p) === 27 ? 28 : 24; else b = a === 5 ? 6 : a === 10 ? 11 : YT_FW[a] || a + 1; o.push(b); a = b; } return o;
}
const ytOn = p => p > 0 && p < 30, ytSame = (a, b) => ytOn(a) && ytOn(b) && YT_LINE.some(L => L.includes(a) && L.includes(b));
/* 지금 쓸 수 있는 능력 (완주하면 없음 · 같은 줄에 적 티모가 있으면 봉인 · 티모의 능력은 봉인되지 않는다) */
function ytAb(g, s, k) { const c = g.P[s][k]; if (c.p >= 30) return []; if (ytOn(c.p) && g.P[1 - s].some(e => e.ab.includes('teemo') && ytSame(e.p, c.p))) return c.ab.filter(a => a === 'teemo'); return c.ab; }
const ytWho = (g, s, K, id) => K.filter(k => ytAb(g, s, k).includes(id)), ytAt = (g, s, p) => ytOn(p) ? [0, 1, 2, 3].filter(k => g.P[s][k].p === p) : [];
function ytPut(g, v) { g.q--; g.L.push(v); if (v >= 4) g.q++; return g; }
function ytStep(g, s, K, path, ev, by) { const to = path[path.length - 1]; K.forEach(k => { g.P[s][k].p = to; }); ev.push(by ? { t: 'more', s, k: K.slice(), by, path } : { t: 'move', s, k: K.slice(), path }); return to; }
function ytGoal(g, s, K, ev) { if (g.P[s][K[0]].p !== 30) return; ev.push({ t: 'goal', s, k: K.slice() }); if (g.P[s].every(c => c.p === 30) && g.w < 0) { g.w = s; g.q = 0; g.L = []; ev.push({ t: 'win', s }); } }
/* s 편의 K 가 c 칸의 적을 잡는다 → 잡힌 말들 · 막는 순서는 쉴드, 힐, 배달, 부활 */
function ytHit(g, s, K, c, ev) {
  const o = 1 - s, T = ytAt(g, o, c); if (!T.length) return [];
  const all = [0, 1, 2, 3], plan = T.map(k => { const ab = ytAb(g, o, k); if (ab.includes('shield')) return { k, by: 'shield', h: k }; const h = ytWho(g, o, all.filter(j => j !== k && ytOn(g.P[o][j].p) && ytSame(g.P[o][j].p, c)), 'heal'); if (h.length) return { k, by: 'heal', h: h[0] };
    const r = ab.includes('courier') ? [] : ytWho(g, o, all.filter(j => !T.includes(j) && ytOn(g.P[o][j].p)), 'courier'); return { k, ab: ab.slice(), ride: r.length ? r[0] : -1, back: ab.includes('revive') }; });
  for (const by of ['shield', 'heal']) { const B = plan.filter(x => x.by === by); if (B.length) ev.push({ t: 'block', s: o, k: B.map(x => x.k), by, h: B[0].h, p: c }); }
  const H = plan.filter(x => !x.by); if (!H.length) return H; ev.push({ t: 'hit', s: o, k: H.map(x => x.k), p: c, by: K.slice() });
  for (const x of H) { const e = g.P[o][x.k]; e.hs = 0; e.p = 0; if (x.ride >= 0) { e.p = g.P[o][x.ride].p; ev.push({ t: 'ride', s: o, k: [x.k], h: x.ride, p: e.p }); } else if (x.back) { e.rv = 1; ev.push({ t: 'revive', s: o, k: [x.k] }); } }
  for (const x of H) all.forEach(j => { const e = g.P[o][j], id = g.P[o][x.k].id; if (!H.some(y => y.k === j) && e.p < 30 && !e.ab.includes(id) && ytAb(g, o, j).includes('spy')) { e.ab.push(id); ev.push({ t: 'steal', s: o, k: [j], id, by: 'spy' }); } });
  return H;
}
/* 멈춘 칸들에서 잡고, 잡은 뒤 능력과 사신까지 · once = 이번 이동에서 한 번뿐인 것 */
function ytSettle(g, s, K, stops, ev, once, main) {
  const o = 1 - s, me = g.P[s], pos = () => me[K[0]].p, cells = [...new Set(stops.filter(ytOn))];
  if (ytOn(pos()) && ytWho(g, s, K, 'fire').length) { const f = ytPath(pos(), 1)[0]; if (ytOn(f) && !cells.includes(f)) cells.push(f); }
  const chain = ytWho(g, s, K, 'lament').length, H = []; for (const c of cells) { const h = ytHit(g, s, K, c, ev); H.push(...h); if (h.length && chain) for (const x of new Set(g.P[o].map(e => e.p).filter(p => p !== c && !cells.includes(p) && ytSame(p, c)))) H.push(...ytHit(g, s, K, x, ev)); }
  if (H.length) {
    if (s === g.s && !once.q) { once.q = 1; g.q++; const w = ytWho(g, s, K, 'wolf'); if (w.length) { g.q++; ev.push({ t: 'yut', s, k: [w[0]], n: 2 }); } } /* 잡으면 한 번 더 · 늑대는 두 번 더 */

    for (const k of ytWho(g, s, K, 'burglar')) { const c = me[k], id = g.P[o][H[H.length - 1].k].id; if (c.st) c.ab = c.ab.filter(a => a !== c.st); c.st = ''; if (!c.ab.includes(id)) { c.ab.push(id); c.st = id; } ev.push({ t: 'steal', s, k: [k], id, by: 'burglar' }); }
    const b = H.find(x => x.ab.includes('bomb')); if (b && ytOn(pos())) { const p = pos(); K.forEach(k => { me[k].p = 0; me[k].hs = 0; }); ev.push({ t: 'bomb', s, k: K.slice(), h: b.k, p }); }
  }
  if (main && ytOn(pos()) && ytWho(g, s, K, 'chessm').length) { const a = pos(), f = ytPath(a, 1)[0], E = ytAt(g, o, f); if (E.length) { const M = ytAt(g, s, a); M.forEach(k => { me[k].p = f; }); E.forEach(k => { g.P[o][k].p = a; }); ev.push({ t: 'swap', s, k: M, o: E, a, b: f }); } }
  const U = ytAt(g, s, pos()); if (U.length > K.length) ev.push({ t: 'up', s, k: U, p: pos() });
  if (H.length) for (const z of [s, o]) for (let j = 0; j < 4; j++) { const c = g.P[z][j]; if (g.w >= 0 || !ytOn(c.p) || c.rt === g.n || !ytAb(g, z, j).includes('reaper')) continue; const G = ytAt(g, z, c.p); ytWho(g, z, G, 'reaper').forEach(k => { g.P[z][k].rt = g.n; }); const to = ytStep(g, z, G, ytPath(c.p, 2), ev, 'reaper'); ytGoal(g, z, G, ev); ytSettle(g, z, G, [to], ev, once, false); }
}
function ytDo(g, mv) {
  const ev = [], s = g.s, me = g.P[s], v = g.L.splice(mv.i, 1)[0], K = mv.k.slice(), many = K.length > 1, who = id => ytWho(g, s, K, id); K.forEach(k => { me[k].hs = v >= 4 ? me[k].hs + 1 : 0; me[k].rv = 0; });
  let p = ytStep(g, s, K, ytPath(me[K[0]].p, v), ev); const stops = [p], more = (path, by) => { if (p < 30) { p = ytStep(g, s, K, path, ev, by); stops.push(p); } };
  if (p < 30) {
    if (who('slot').some(k => me[k].hs >= 2)) more([30], 'slot'); else if (v === -1 && who('coin').length) { if (p !== 23) more([23], 'coin'); }
    else { const B = []; if (v === 1) who('kickr').forEach(() => B.push([2, 'kickr'])); if (v >= 4) who('train').forEach(() => B.push([v - 3, 'train'])); if (many) who('minifire').forEach(() => B.push([1, 'minifire'])); for (const [n, by] of B) if (p < 30) more(ytPath(p, n), by);
      if (p < 30 && v > 0 && YT_WARP[p] && who('warp').length) more([YT_WARP[p]], 'warp'); const f = p < 30 ? ytPath(p, 1)[0] : 0; if (ytOn(f) && ytAt(g, s, f).some(k => !K.includes(k)) && who('gravj').length) more([f], 'gravj'); }
  }
  ytGoal(g, s, K, ev); ytSettle(g, s, K, stops, ev, {}, true); if (g.w >= 0) { g.q = 0; g.L = []; } return ev;
}
const ytCopy = g => ({ ...g, L: g.L.slice(), P: g.P.map(S => S.map(c => ({ ...c, ab: c.ab.slice() }))) });
function ytMoves(g) {
  if (g.w >= 0) return []; const out = [], me = g.P[g.s], G = [], seen = {}; me.forEach((c, k) => { if (c.p >= 30) return; if (!c.p) G.push([k]); else if (seen[c.p]) seen[c.p].push(k); else G.push(seen[c.p] = [k]); });
  g.L.forEach((v, i) => { if (g.L.indexOf(v) !== i) return; for (const k of G) { if (v < 0 && !me[k[0]].p) continue; const mv = { i, k: k.slice() }, h = ytCopy(g); mv.ev = ytDo(h, mv); mv.to = h.P[g.s][k[0]].p; out.push(mv); } }); return out;
}
/* 차례 넘기기 · 부활이 기다리던 말은 가운데로 (적이 서 있으면 다음으로) */
function ytEnd(g) { const ev = []; if (g.w >= 0) return ev; g.s = 1 - g.s; g.n++; g.q = 1; g.L = []; g.P[g.s].forEach((c, k) => { if (!c.rv) return; if (c.p) { c.rv = 0; return; } if (ytAt(g, 1 - g.s, 23).length) return; c.rv = 0; c.p = 23; ev.push({ t: 'back', s: g.s, k: [k], p: 23 }); }); return ev; }
if (typeof module !== 'undefined') module.exports = { YT_ID, YT_LINE, YT_FW, ytThrow, ytNew, ytPath, ytMoves, ytPut, ytDo, ytEnd, ytAb, ytCopy, ytOn, ytSame, ytAt };
