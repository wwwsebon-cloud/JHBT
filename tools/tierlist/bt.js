// 티어 계산 공용 (R3.10 · agg.js 에서 떼어 냄) — agg.js (집계) · tier.js (정밀 적응형 표본) 가 같이 쓴다
// 팀 실력 모델 (Bradley-Terry): 지후마다 점수 s · P(아군 승) = σ(Σ아군 s − Σ적 s) 가 모든 판의 결과 점수 y 에 가장 잘 맞게 (L2 λ 0.5 · 뉴턴법)
// 티어 = 점수가 크게 벌어지는 곳에서 6개 (1차원 최적 k-평균 · 한 티어 최소 2기)
const TIERS = ['SS', 'S', 'A', 'B', 'C', 'D'];
const sig = z => 1 / (1 + Math.exp(-z));
function solve(A, b) { const n = b.length, x = Float64Array.from(b); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [x[c], x[p]] = [x[p], x[c]]; const d = A[c][c] || 1e-12; for (let r = c + 1; r < n; r++) { const f = A[r][c] / d; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; x[r] -= f * x[c]; } } for (let r = n - 1; r >= 0; r--) { let t = x[r]; for (let k = r + 1; k < n; k++) t -= A[r][k] * x[k]; x[r] = t / (A[r][r] || 1e-12); } return x; }
function invDiag(H) { const n = H.length, A = H.map((row, i) => { const r = new Float64Array(2 * n); r.set(row); r[n + i] = 1; return r; }); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-12; for (let k = c; k < 2 * n; k++) A[c][k] /= d; for (let r = 0; r < n; r++) { if (r === c) continue; const f = A[r][c]; if (!f) continue; for (let k = c; k < 2 * n; k++) A[r][k] -= f * A[c][k]; } } return Float64Array.from({ length: n }, (_, i) => A[i][n + i]); }
function fit(games, n, lambda = 0.5) { // games: [{ x: [[지후 번호, ±1]…], y }]
  const s = new Float64Array(n); let H = null;
  for (let it = 0; it < 30; it++) {
    const g = new Float64Array(n); H = Array.from({ length: n }, () => new Float64Array(n));
    for (let i = 0; i < n; i++) { g[i] = -lambda * s[i]; H[i][i] = lambda; }
    for (const r of games) { let z = 0; for (const [i, xi] of r.x) z += s[i] * xi;
      const p = sig(z), w = p * (1 - p), d = r.y - p, xs = r.x;
      for (const [i, xi] of xs) { g[i] += d * xi; const Hi = H[i]; for (const [j, xj] of xs) Hi[j] += w * xi * xj; } }
    const step = solve(H.map(row => Float64Array.from(row)), g); let mx = 0;
    for (let i = 0; i < n; i++) { s[i] += step[i]; mx = Math.max(mx, Math.abs(step[i])); }
    if (mx < 1e-6) break;
  }
  const mean = s.reduce((t, v) => t + v, 0) / n; for (let i = 0; i < n; i++) s[i] -= mean;
  return { s, H };
}
const SIZE_W = +(process.env.TIER_SIZE_W ?? 0.05); // R3.10 build 6: 티어 크기 목표의 무게 (0 = 예전 순수 k-평균)
const sizeGoal = n => { const e = Math.max(2, Math.round(n * 8 / 152)), m = (n - 2 * e) / 4; return [e, m, m, m, m, e]; }; // 1 · 6티어 약 8기 (152기 기준 · 비율) · 나머지 넷은 고르게 (사용자)
function breaks(vals, k = TIERS.length, minSize = 2) { // 내림차순 점수 → 티어 번호 (1차원 k-평균 + 크기 목표 · 점수가 크게 벌어지는 곳을 고르되 크기가 목표에서 멀면 벌점)
  const n = vals.length; if (n <= k) return vals.map((_, i) => i);
  const pre = [0], pre2 = [0]; vals.forEach(v => { pre.push(pre[pre.length - 1] + v); pre2.push(pre2[pre2.length - 1] + v * v); });
  const sst = Math.max(1e-12, pre2[n] - pre[n] * pre[n] / n), goal = k === 6 ? sizeGoal(n) : null;
  const cost0 = (i, j) => { const m = j - i, t = pre[j] - pre[i]; return (pre2[j] - pre2[i] - t * t / m) / sst; }; // 티어 안 흩어짐 (전체 흩어짐 대비)
  let cc = 0; const cost = (i, j) => cost0(i, j) + (goal ? SIZE_W * ((j - i - goal[cc]) / goal[cc]) ** 2 : 0);
  const D = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(Infinity)), B = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0)); D[0][0] = 0;
  for (let c = 1; c <= k; c++) { cc = c - 1; for (let j = c * minSize; j <= n; j++) for (let i = (c - 1) * minSize; i <= j - minSize; i++) { const v = D[c - 1][i] + cost(i, j); if (v < D[c][j]) { D[c][j] = v; B[c][j] = i; } } }
  const cls = new Array(n); let j = n; for (let c = k; c >= 1; c--) { const i = B[c][j]; for (let t = i; t < j; t++) cls[t] = c - 1; j = i; } return cls;
}
const tierOf = s => { const o = Object.keys(s).sort((a, b) => s[b] - s[a]), c = breaks(o.map(k => s[k])), m = {}; o.forEach((k, i) => { m[k] = TIERS[c[i]]; }); return m; };
// 판 기록 [{ a, e, r: { w, y } }] → 모델 입력 · 점수 · 오차 · 티어 · 티어 경계까지 거리 (적응형 표본이 쓴다)
function score(recs, ids0) {
  const idx = new Map(), ids = [], I = k => { if (!idx.has(k)) { idx.set(k, idx.size); ids.push(k); } return idx.get(k); };
  (ids0 || []).forEach(I); const games = [];
  for (const r of recs) { if (!r.r || r.r.w === 'err') continue; const a = r.a.map(I), e = r.e.map(I); games.push({ y: r.r.y, x: [...a.map(i => [i, 1]), ...e.map(i => [i, -1])] }); }
  const { s, H } = fit(games, ids.length), inv = invDiag(H), S0 = {}, se = {}; ids.forEach((k, i) => { S0[k] = s[i]; se[k] = Math.sqrt(Math.max(0, inv[i])); });
  const T = tierOf(S0), ord = ids.slice().sort((a, b) => S0[b] - S0[a]), cuts = [];
  for (let i = 1; i < ord.length; i++) if (T[ord[i]] !== T[ord[i - 1]]) cuts.push((S0[ord[i]] + S0[ord[i - 1]]) / 2);
  const z = {}; ids.forEach(k => { const d = cuts.length ? Math.min(...cuts.map(c => Math.abs(S0[k] - c))) : Infinity; z[k] = se[k] > 0 ? d / se[k] : Infinity; }); // 경계까지 거리 ÷ 오차 (작을수록 티어가 흔들린다)
  return { ids, games, s: S0, se, tier: T, z };
}
module.exports = { TIERS, sig, solve, invDiag, fit, breaks, tierOf, score };
