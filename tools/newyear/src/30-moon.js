/* ── 신년 3. 달 비행 규칙 (화면을 모른다 · 거리는 모두 0.1m 단위 정수) ── f = { seed, T: 바늘이 끝에 닿는 ms, b0: 폭발 거리 } */
const moRed = .7, moCache = {};
function moRnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function moNew(seed) { seed = seed >>> 0; const u = moRnd(seed)(); return { seed, T: Math.round(3000 + 7000 * u), b0: Math.round(600 + 900 * u) }; }
/* 바늘 성격 셋: 천천히 오르다 튀는 것 · 끝 앞에서 되돌아오는 것 · 빨간 구간에서 떠는 것 */
function moKind(f) { if (moCache.seed === f.seed) return moCache.k; const r = moRnd(f.seed ^ 0x5bd1e995), k = { m: Math.floor(r() * 3), p: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 1.8, 8.4 + r() * 2.6, 1.2 + r() * .7], u: .25 + r() * .5, end: 170 + r() * 330, j: Math.exp(.17 * (r() + r() + r() + r() - 2) * 1.7) }; moCache.seed = f.seed; moCache.k = k; return k; }
function moRaw(f, k, ms) {
  const x = ms / 1000, u = ms / f.T, b = k.m === 0 ? .1 + .5 * u + .34 * Math.exp(-Math.pow((x - k.u * f.T / 1000) / .28, 2)) : k.m === 1 ? .16 + .74 * Math.abs(Math.sin(k.w[2] * x + k.p[2] * .2)) : .7 + .08 * Math.sin(k.w[2] * x * 2);
  let v = b + .13 * Math.sin(k.w[0] * x + k.p[0]) + .08 * Math.sin(k.w[1] * x + k.p[1]); if (v > .82) v = .82 + .15 * (1 - Math.exp(-(v - .82) / .15)); if (v < .06) v = .06 * Math.exp((v - .06) / .06); const q = Math.min(1, ms / 450); return v * q * q * (3 - 2 * q);
}
function moNeedle(f, ms) { if (ms >= f.T) return 1; if (ms <= 0) return 0; const k = moKind(f), a = f.T - k.end; if (ms <= a) return moRaw(f, k, ms); const v = moRaw(f, k, a), q = (ms - a) / k.end; return Math.min(.9995, v + (1 - v) * q * (.55 + .45 * q)); }
function moBase(f, ms) { return Math.round(f.b0 * Math.max(0, Math.min(1, ms / f.T))); }
function moBoost(f, ms) { const v = moNeedle(f, ms), a = v < .7 ? 40 + v * 100 : v < .85 ? 110 + (v - .7) * 1000 : v < .94 ? 260 + (v - .85) * 3700 : 593 + (v - .94) * 5200; return Math.max(f.b0 + 10, moBase(f, ms) + Math.round(a * 10 * moKind(f).j)); }
const moPay = (d, full) => Math.min(110, 10 + Math.floor(d / 100)) * (full ? 2 : 1), moPhase = d => Math.max(0, Math.min(1, .07 + .93 * d / 14));
if (typeof module !== 'undefined') module.exports = { moRed, moRnd, moNew, moNeedle, moBase, moBoost, moPay, moPhase, moKind };
