// 달에 분필로 낙서한 지후 얼굴 (-_-) : 눈 둘 · 입 · 달의 반지름 = 250 · 잡는 점은 모두 달의 한가운데 (모자는 뺐다 · 사용자)
'use strict';
const { rr, n1, ln } = require('../bullet.js');
const C = '#eeeef1';
/* 여러 번 겹쳐 그은 분필 줄 */ const chalk = (L, w, n, c = 5) => Array.from({ length: n }, (_, i) => ln(cv(L, c), C, n1(w * (i ? rr(.35, .7) : 1)), `opacity="${i ? .75 : 1}"`)).join('');
const cv = (L, c) => { const p = L.map(([x, y]) => [x + rr(-c, c), y + rr(-c, c)]); let d = `M${n1(p[0][0])} ${n1(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += ` Q${n1(p[i][0])} ${n1(p[i][1])} ${n1((p[i][0] + p[i + 1][0]) / 2)} ${n1((p[i][1] + p[i + 1][1]) / 2)}`; const e = p[p.length - 1]; return d + ` L${n1(e[0])} ${n1(e[1])}`; };
const dash = (w, dy, s) => () => `<g filter="url(#rf)">${chalk([[14, 30], [w * .35, 30 + dy * .3], [w * .7, 30 + dy * .7], [w - 14, 30 + dy]], s, 4, 5)}</g>`;
module.exports = { mey1: [140, 60, 140 + 34, 30 + 8, dash(140, 4, 15)], mey2: [140, 60, -34, 30 + 20, dash(140, -5, 15)], mmou: [130, 60, 62, 30 - 92, dash(130, 3, 13)] };
