/* ── 신년 3. 달 비행 규칙 (화면을 모른다 · 거리는 모두 0.1m 단위 정수) ── f = { seed, H: 바늘이 끝에 달라붙는 ms, T: 터지는 ms (H 뒤로 무작위로 뜸을 들인다), b0: 폭발 거리 = 보통 부스트의 절반, j: 그 판의 운 } */
const moRed = .7, moCache = {};
function moRnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function moNew(seed) { seed = seed >>> 0; const r = moRnd(seed), H = Math.round(2400 + 3800 * r()), T = H + Math.round(800 + 2800 * r()), j = Math.exp(.1 * (r() + r() + r() + r() - 2) * 1.7); return { seed, H, T, b0: Math.round(1650 * j), j }; }
/* 바늘 성격 셋: 천천히 오르다 튀는 것 · 끝 앞에서 되돌아오는 것 · 빨간 구간에서 떠는 것 */
function moKind(f) { if (moCache.seed === f.seed) return moCache.k; const r = moRnd(f.seed ^ 0x5bd1e995), k = { m: Math.floor(r() * 3), p: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 1.8, 8.4 + r() * 2.6, 1.2 + r() * .7], u: .25 + r() * .5, end: 170 + r() * 330 }; moCache.seed = f.seed; moCache.k = k; return k; }
function moRaw(f, k, ms) {
  const x = ms / 1000, u = ms / f.H, b = k.m === 0 ? .1 + .5 * u + .34 * Math.exp(-Math.pow((x - k.u * f.H / 1000) / .28, 2)) : k.m === 1 ? .16 + .74 * Math.abs(Math.sin(k.w[2] * x + k.p[2] * .2)) : .7 + .08 * Math.sin(k.w[2] * x * 2);
  let v = b + .13 * Math.sin(k.w[0] * x + k.p[0]) + .08 * Math.sin(k.w[1] * x + k.p[1]); if (v > .82) v = .82 + .11 * (1 - Math.exp(-(v - .82) / .11)); if (v < .06) v = .06 * Math.exp((v - .06) / .06); const q = Math.min(1, ms / 450); return v * q * q * (3 - 2 * q);
}
function moNeedle(f, ms) { if (ms >= f.T) return 1; if (ms <= 0) return 0; const k = moKind(f), a = f.H - k.end; if (ms <= a) return moRaw(f, k, ms);
  if (ms < f.H) { const v = moRaw(f, k, a), q = (ms - a) / k.end; return Math.min(.9399, v + (.94 - v) * q * (.55 + .45 * q)); }
  const x = (ms - f.H) / 1000, q = Math.min(1, x / .35); return .94 + q * (.03 + .017 * Math.sin(k.w[1] * 2.1 * x) + .009 * Math.sin(k.w[0] * 5.3 * x + k.p[2])); } /* 끝에 붙어 떤다: 언제 터질지는 보이지 않는다 */
const moHot = (f, ms) => Math.max(0, ms - f.H) / 1000; /* 뜸 들인 초 */
function moBase(f, ms) { return Math.round(f.b0 * Math.max(0, Math.min(1, ms / f.T))); }
function moBoost(f, ms) { const v = moNeedle(f, ms), h = moHot(f, ms), a = h > 0 ? 330 + 45 * h : v < .7 ? 200 + v * 70 : 249 + (v - .7) * 330; return Math.round(a * 10 * f.j); } /* 버틸수록 1초에 45m */
const moPay = (d, full) => Math.min(110, 10 + Math.floor(d / 100)) * (full ? 2 : 1), moPhase = d => Math.max(0, Math.min(1, .17 + .83 * d / 14));
if (typeof module !== 'undefined') module.exports = { moRed, moRnd, moNew, moNeedle, moBase, moBoost, moPay, moPhase, moKind, moHot };
