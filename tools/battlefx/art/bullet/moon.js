// 달에 분필로 낙서한 지후 얼굴 (-_-) : 베레모 · 눈 둘 · 입 (한 획씩 나타나게 따로) · 달의 반지름 = 250 · 잡는 점은 모두 달의 한가운데
'use strict';
const { rr, n1, ln } = require('../bullet.js');
const C = '#eeeef1', P = (L, c = 5) => 'M' + L.map(([x, y]) => `${n1(x + rr(-c, c))} ${n1(y + rr(-c, c))}`).join(' L');
/* 여러 번 겹쳐 그은 분필 줄 */ const chalk = (L, w, n, c = 5) => Array.from({ length: n }, (_, i) => ln(cv(L, c), C, n1(w * (i ? rr(.35, .7) : 1)), `opacity="${i ? .75 : 1}"`)).join('');
const cv = (L, c) => { const p = L.map(([x, y]) => [x + rr(-c, c), y + rr(-c, c)]); let d = `M${n1(p[0][0])} ${n1(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += ` Q${n1(p[i][0])} ${n1(p[i][1])} ${n1((p[i][0] + p[i + 1][0]) / 2)} ${n1((p[i][1] + p[i + 1][1]) / 2)}`; const e = p[p.length - 1]; return d + ` L${n1(e[0])} ${n1(e[1])}`; };
const X = 290, Y = 345; /* 모자 그림 안에서 달의 한가운데 */
const brim = u => [X - 262 + 500 * u, Y - 78 - 84 * u - 62 * Math.sin(u * 3.14)], dome = u => [X - 262 + 500 * u, Y - 78 - 84 * u - 62 * Math.sin(u * 3.14) - 148 * Math.pow(Math.sin(Math.min(1, u * .96 + .02) * 3.14), .62)];
const mhat = () => { const A = Array.from({ length: 13 }, (_, i) => brim(i / 12)), B = Array.from({ length: 15 }, (_, i) => dome(i / 14)), Z = []; for (let i = 1; i < 40; i++) { const u = Math.min(.985, Math.max(.02, i / 40 + rr(-.012, .012))), a = brim(u), b = dome(Math.min(1, u + .05)); Z.push(i % 2 ? [a[0], a[1] - 10] : [b[0], b[1] + 14]); } const t = dome(.5); return `<g filter="url(#rf)"><path d="${P([...A, ...B.reverse()], 0)} Z" fill="#08080a"/>${ln(P(Z, 9), C, 6, 'opacity=".86"')}${ln(P(Z.filter((_, i) => i % 5 < 3), 13), C, 4.5, 'opacity=".55"')}${chalk(A, 15, 3)}${chalk(B, 11, 3)}${chalk([[t[0] - 6, t[1] + 4], [t[0] - 2, t[1] - 20], [t[0] + 12, t[1] - 40]], 12, 2, 3)}</g>`; };
const dash = (w, dy, s) => () => `<g filter="url(#rf)">${chalk([[14, 30], [w * .35, 30 + dy * .3], [w * .7, 30 + dy * .7], [w - 14, 30 + dy]], s, 4, 5)}</g>`;
module.exports = { mhat: [570, 300, X, Y, mhat], mey1: [140, 60, 140 + 34, 30 + 8, dash(140, 4, 15)], mey2: [140, 60, -34, 30 + 20, dash(140, -5, 15)], mmou: [130, 60, 62, 30 - 92, dash(130, 3, 13)] };
