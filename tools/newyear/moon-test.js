// 달 비행 규칙과 윷 AI 시험 · node --test tools/newyear/moon-test.js
const { test } = require('node:test'), A = require('assert');
Object.assign(global, require('./src/10-yut.js')); const { moNew, moNeedle, moBase, moBoost, moPay, moPhase, moRed } = require('./src/30-moon.js'), { ytBot, ytDeck } = require('./src/20-yutbot.js');
const S = []; for (let i = 1; i <= 2000; i++) S.push(moNew(i * 7919)); const mid = a => a.sort((x, y) => x - y)[a.length >> 1], avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const at = (lo, hi) => { const o = []; for (const f of S) for (let t = 100; t < f.T; t += 35) { const v = moNeedle(f, t); if (v >= lo && v < hi) o.push(moBoost(f, t)); } return o; };
test('바늘은 3 ~ 10초 안에 꼭 끝에 닿고 그 전엔 안 닿는다', () => { for (const f of S) { A.ok(f.T >= 3000 && f.T <= 10000); A.strictEqual(moNeedle(f, f.T), 1); A.strictEqual(moNeedle(f, f.T + 500), 1); for (let t = 0; t < f.T; t += 10) { const v = moNeedle(f, t); A.ok(v >= 0 && v < 1, v + ''); } } });
test('같은 시드면 늘 같다', () => { const a = moNew(12345), b = moNew(12345); A.deepStrictEqual(a, b); A.strictEqual(moNeedle(a, 1234), moNeedle(b, 1234)); });
test('바늘은 갑자기 순간이동하지 않는다', () => { for (const f of S.slice(0, 400)) for (let t = 16; t < f.T; t += 16) A.ok(Math.abs(moNeedle(f, t) - moNeedle(f, t - 16)) < .12); });
test('폭발 거리', () => { for (const f of S) { const d = moBase(f, f.T); A.ok(d >= 600 && d <= 1500 && Number.isInteger(d)); A.strictEqual(d, f.b0); } });
test('끝에 가까울수록 멀리', () => { const a = [[.25, .35], [.65, .75], [.86, .93], [.97, 1]].map(q => avg(at(...q))); A.ok(a[0] < a[1] && a[1] < a[2] && a[2] < a[3], a.join(' ')); const m = mid(at(.7, .9)); A.ok(m >= 1500 && m <= 4000, '빨간 구간 ' + m); const t = mid(at(.97, 1)); A.ok(t >= 6000, '직전 ' + t); });
test('부스트는 폭발 거리보다 짧지 않다', () => { for (const f of S) for (let t = 0; t < f.T; t += 90) A.ok(moBoost(f, t) >= f.b0); });
test('1,000m 를 넘는 것은 직전 부스트의 3 ~ 15%', () => { const t = at(.94, 1), p = t.filter(d => d > 10000).length / t.length; A.ok(p >= .03 && p <= .15, p + ''); });
test('세뱃돈', () => { A.strictEqual(moPay(1060, false), 20); A.strictEqual(moPay(1060, true), 40); A.strictEqual(moPay(99999, false), 110); });
test('달', () => { A.ok(moPhase(0) > .1 && moPhase(0) < .2); A.strictEqual(moPhase(14), 1); for (let i = 1; i < 15; i++) A.ok(moPhase(i) > moPhase(i - 1)); A.strictEqual(moRed, .7); });
const mk = (a, e, L) => { const g = ytNew(['a', 'b', 'c', 'd'], ['w', 'x', 'y', 'z'], 0); a.forEach((p, i) => g.P[0][i].p = p); e.forEach((p, i) => g.P[1][i].p = p); g.L = L; g.q = 0; return g; }, best = () => 1;
test('AI 는 이길 수 있으면 이긴다', () => { const g = mk([30, 30, 30, 19], [16, 0, 0, 0], [1, 3]); const m = ytBot(g, best); A.strictEqual(g.L[m.i], 3); });
test('AI 는 완주 > 잡기 > 지름길 > 업기', () => { let g = mk([19, 2, 0, 0], [4, 0, 0, 0], [2]); A.deepStrictEqual(ytBot(g, best).k, [0]); g = mk([3, 12, 0, 0], [14, 0, 0, 0], [2]); A.deepStrictEqual(ytBot(g, best).k, [1]); g = mk([3, 12, 14, 0], [0, 0, 0, 0], [2]); A.deepStrictEqual(ytBot(g, best).k, [0]); g = mk([11, 13, 7, 0], [0, 0, 0, 0], [2]); A.deepStrictEqual(ytBot(g, best).k, [0]); });
test('둘 수 없으면 null, 덱은 서로 다른 넷', () => { A.strictEqual(ytBot(mk([0, 0, 0, 0], [0, 0, 0, 0], [-1]), best), null); for (let i = 0; i < 200; i++) A.strictEqual(new Set(ytDeck(Math.random)).size, 4); });
