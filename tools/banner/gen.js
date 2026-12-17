// 프로필 배너 그림 파일 생성기 (R4.4) · node tools/banner/gen.js → icons/bn/<id>.svg · 움직이는 배너는 <id>-s.svg (멈춘 판) 도
// 시안 캔버스 https://claude.ai/artifact/VUNuw1qSwYGQixcKSTw3Ts 의 그림을 그대로 옮김 · 글꼴은 그림 파일이라 바깥 글꼴을 못 불러 시스템 글꼴로 대신 보인다
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', '..', 'icons', 'bn');
function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n = v => +(+v).toFixed(1);
const E = (tag, a = {}, inner = '') => `<${tag}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('')}>${inner}</${tag}>`;
const stops = s => s.map(([o, c, op]) => E('stop', op === undefined ? { offset: o, 'stop-color': c } : { offset: o, 'stop-color': c, 'stop-opacity': op })).join('');
const lin = (id, s, a = {}) => E('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0, ...a }, stops(s));
const rad = (id, s, a = {}) => E('radialGradient', { id, ...a }, stops(s));
const blur = (id, d) => E('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, E('feGaussianBlur', { stdDeviation: d }));
const rect = a => E('rect', a), circ = a => E('circle', a), pth = a => E('path', a), g = (a, i) => E('g', a, i);
const star4 = (x, y, s) => `M${n(x)} ${n(y - s)}Q${n(x)} ${n(y)} ${n(x + s)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + s)}Q${n(x)} ${n(y)} ${n(x - s)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - s)}Z`;
const BG = (fill) => rect({ width: 1000, height: 160, fill });

function laurel(x, y, len, dir, fill, stroke, k = 1) { // 줄기를 따라 잎 · dir 1 오른쪽으로 휨 · -1 왼쪽
  let s = '';
  const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, a = (-90 + dir * 70 * t) * Math.PI / 180; pts.push([x + dir * Math.sin(t * 1.4) * len * .55, y - t * len]); }
  s += pth({ d: 'M' + pts.map(p => n(p[0]) + ' ' + n(p[1])).join('L'), fill: 'none', stroke, 'stroke-width': 1.6 * k, 'stroke-linecap': 'round' });
  for (let i = 1; i < 8; i++) {
    const [px, py] = pts[i], [qx, qy] = pts[i + 1], ang = Math.atan2(qy - py, qx - px) * 180 / Math.PI;
    for (const side of [-1, 1]) s += E('ellipse', { cx: 0, cy: 0, rx: 7 * k * (1 - i / 14), ry: 2.8 * k * (1 - i / 16), fill, stroke, 'stroke-width': .7, transform: `translate(${n(px)} ${n(py)}) rotate(${n(ang + side * 42)}) translate(${n(6 * k)} 0)` });
  }
  return s;
}

// ═════ 정적 배너 ═════
function deco() {
  let s = `<defs>${lin('dcBg', [[0, '#2c2822'], [.5, '#100f0d'], [1, '#211e19']], { x2: 1, y2: 1 })}${lin('dcGold', [[0, '#fff1c8'], [.45, '#e3be70'], [1, '#9a7230']], { x2: 0, y2: 1 })}${rad('dcGlow', [[0, '#f6d58a', .34], [1, '#f6d58a', 0]], { cx: 820, cy: 170, r: 320, gradientUnits: 'userSpaceOnUse' })}${lin('dcSheen', [[0, '#fff', 0], [.5, '#fff', .09], [1, '#fff', 0]])}</defs>`;
  s += BG('url(#dcBg)') + rect({ width: 1000, height: 160, fill: 'url(#dcGlow)' });
  let pin = ''; for (let x = 7; x < 1000; x += 14) pin += `M${x} 22V138`; s += pth({ d: pin, stroke: '#d9b56b', 'stroke-width': .6, opacity: .07 });
  const cx = 820, cy = 172; let ray = '';
  for (let a = 186, i = 0; a <= 354; a += 6, i++) { const r = a * Math.PI / 180, r1 = 74, r2 = i % 2 ? 260 : 196; ray += `M${n(cx + Math.cos(r) * r1)} ${n(cy + Math.sin(r) * r1)}L${n(cx + Math.cos(r) * r2)} ${n(cy + Math.sin(r) * r2)}`; }
  s += pth({ d: ray, stroke: '#d9b56b', 'stroke-width': .9, opacity: .5 });
  for (let a = 180, i = 0; a < 360; a += 15, i++) if (i % 2 === 0) { const a1 = a * Math.PI / 180, a2 = (a + 15) * Math.PI / 180; s += pth({ d: `M${n(cx + Math.cos(a1) * 74)} ${n(cy + Math.sin(a1) * 74)}L${n(cx + Math.cos(a1) * 112)} ${n(cy + Math.sin(a1) * 112)}A112 112 0 0 1 ${n(cx + Math.cos(a2) * 112)} ${n(cy + Math.sin(a2) * 112)}L${n(cx + Math.cos(a2) * 74)} ${n(cy + Math.sin(a2) * 74)}A74 74 0 0 0 ${n(cx + Math.cos(a1) * 74)} ${n(cy + Math.sin(a1) * 74)}Z`, fill: '#d9b56b', opacity: .13 }); }
  for (const [r, w] of [[120, 2], [127, .7], [74, 1.4], [62, 1], [48, 1]]) s += pth({ d: `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`, fill: 'none', stroke: '#e3c27a', 'stroke-width': w, opacity: .85 });
  s += pth({ d: `M${cx - 34} ${cy}A34 34 0 0 1 ${cx + 34} ${cy}Z`, fill: 'url(#dcGold)' });
  // 왼쪽 계단 무늬 (위 · 아래 대칭)
  const zig = (y0, d) => { let p = `M0 ${y0}`; for (let i = 0; i < 6; i++) p += `H${18 + i * 22}V${y0 + d * (i + 1) * 9}`; return p + `H190`; };
  s += pth({ d: zig(22, 1) + zig(138, -1), fill: 'none', stroke: '#d9b56b', 'stroke-width': 1.1, opacity: .55 });
  s += pth({ d: 'M0 12H1000M0 17H1000M0 143H1000M0 148H1000', stroke: '#d9b56b', 'stroke-width': 1, opacity: .7 });
  let dia = ''; for (let x = 250; x < 1000; x += 125) dia += `M${x} 10.5L${x + 4} 14.5L${x} 18.5L${x - 4} 14.5ZM${x} 141.5L${x + 4} 145.5L${x} 149.5L${x - 4} 145.5Z`;
  s += pth({ d: dia, fill: '#f0d590' });
  s += E('polygon', { points: '420,0 520,0 380,160 280,160', fill: 'url(#dcSheen)' });
  s += rect({ x: 4, y: 4, width: 992, height: 152, fill: 'none', stroke: '#d9b56b', 'stroke-width': 1, opacity: .4 });
  return s;
}

function frostFlake(cx, cy, r, sw, col, op) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a), P = (t, o) => [cx + ca * r * t - sa * o, cy + sa * r * t + ca * o];
    const [ex, ey] = P(1, 0); d += `M${n(cx)} ${n(cy)}L${n(ex)} ${n(ey)}`;
    for (const [t, l] of [[.42, .26], [.7, .2]]) for (const sd of [-1, 1]) { const [bx, by] = P(t, 0), [tx, ty] = P(t + l * .7, sd * l * r * .9 / r * r); d += `M${n(bx)} ${n(by)}L${n(tx)} ${n(ty)}`; }
  }
  let hx = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; hx += (k ? 'L' : 'M') + n(cx + Math.cos(a) * r * .16) + ' ' + n(cy + Math.sin(a) * r * .16); }
  return pth({ d: d + hx + 'Z', fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op });
}
function frost() {
  const R = rng(7);
  let s = `<defs>${lin('frBg', [[0, '#f6fcff'], [.45, '#cfeafb'], [1, '#86bce4']], { x2: 1, y2: 1 })}${lin('frIce', [[0, '#ffffff', .95], [1, '#9fcff2', .55]], { x2: 0, y2: 1 })}${lin('frRay', [[0, '#fff', 0], [.5, '#fff', .45], [1, '#fff', 0]])}${blur('frB', 2)}</defs>`;
  s += BG('url(#frBg)');
  for (const [a, b] of [[140, 210], [360, 400], [600, 690]]) s += E('polygon', { points: `${a},0 ${b},0 ${b - 150},160 ${a - 150},160`, fill: 'url(#frRay)', opacity: .5 });
  const flakes = [[870, 74, 60, 3.4], [735, 128, 30, 2.4], [968, 18, 30, 2.4], [610, 34, 16, 1.6], [470, 118, 22, 2], [300, 32, 14, 1.4], [150, 120, 18, 1.6], [40, 40, 24, 2], [540, 82, 9, 1.2], [800, 18, 11, 1.2]];
  for (const [x, y, r, w] of flakes) { s += g({ transform: 'translate(1.5 2)' }, frostFlake(x, y, r, w + 1.2, '#4f8fc0', .28)); s += frostFlake(x, y, r, w, '#ffffff', .95); }
  let pk = 'M-5 160', x = -5; while (x < 1005) { const w = 18 + R() * 26, h = 10 + R() * (x > 600 ? 48 : 30); pk += `L${n(x + w * (.3 + R() * .4))} ${n(160 - h)}L${n(x + w)} 160`; x += w; } pk += 'Z';
  s += pth({ d: pk, fill: 'url(#frIce)', stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  let sp = ''; for (let i = 0; i < 40; i++) sp += star4(R() * 1000, R() * 150, 1.2 + R() * 3);
  s += pth({ d: sp, fill: '#fff' });
  s += rect({ x: 3, y: 3, width: 994, height: 154, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .7 });
  return s;
}

function ink() {
  const R = rng(11);
  let s = `<defs>${rad('inV', [[0, '#fbf6ea'], [1, '#e6d8b8']], { cx: .5, cy: .4, r: .8 })}${lin('inM1', [[0, '#1b1712', .55], [1, '#1b1712', 0]], { x2: 0, y2: 1 })}${lin('inM2', [[0, '#1b1712', .32], [1, '#1b1712', 0]], { x2: 0, y2: 1 })}${blur('inB', 1.6)}${blur('inB2', .6)}</defs>`;
  s += BG('url(#inV)');
  let dots = ''; for (let i = 0; i < 260; i++) dots += `M${n(R() * 1000)} ${n(R() * 160)}h.9v.9h-.9Z`; s += pth({ d: dots, fill: '#6b5a3c', opacity: .22 });
  const ridge = (x0, x1, base, amp, seed) => { const r = rng(seed); let d = `M${x0} 160`; for (let x = x0; x <= x1; x += 10) { const t = (x - x0) / (x1 - x0); d += `L${x} ${n(base - amp * Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.sin(t * 9 + seed)) - r() * 5)}`; } return d + `L${x1} 160Z`; };
  s += pth({ d: ridge(480, 1000, 120, 78, 3), fill: 'url(#inM2)', filter: 'url(#inB)' });
  s += pth({ d: ridge(620, 1000, 140, 92, 5), fill: 'url(#inM1)', filter: 'url(#inB)' });
  s += circ({ cx: 760, cy: 50, r: 24, fill: '#c8402e', opacity: .88 });
  // 붓 획
  const top = [], bot = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, x = 330 + t * 670, y = 134 - Math.sin(t * 3.1) * 10 - t * 8, w = 3 + 14 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), .6); top.push([x, y - w + (R() - .5) * 2]); bot.push([x, y + w * .7 + (R() - .5) * 2.4]); }
  s += pth({ d: 'M' + top.map(p => n(p[0]) + ' ' + n(p[1])).join('L') + 'L' + bot.reverse().map(p => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z', fill: '#17130f', opacity: .9, filter: 'url(#inB2)' });
  for (let k = 0; k < 7; k++) { let d = ''; const off = -8 + k * 2.6; for (let i = 0; i <= 30; i++) { const t = i / 30, x = 360 + t * 560, y = 134 - Math.sin((x - 330) / 670 * 3.1) * 10 - (x - 330) / 670 * 8 + off; d += (i ? 'L' : 'M') + n(x) + ' ' + n(y); } s += pth({ d, fill: 'none', stroke: '#17130f', 'stroke-width': .8, 'stroke-dasharray': `${n(20 + R() * 60)} ${n(6 + R() * 20)}`, opacity: .5 }); }
  let birds = ''; for (const [x, y, k] of [[640, 40, 1], [662, 30, .8], [690, 46, .7], [600, 28, .6]]) birds += `M${x - 7 * k} ${y - 2 * k}Q${x - 3 * k} ${y - 5 * k} ${x} ${y}Q${x + 3 * k} ${y - 5 * k} ${x + 7 * k} ${y - 2 * k}`;
  s += pth({ d: birds, fill: 'none', stroke: '#17130f', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .8 });
  s += g({ transform: 'translate(944 44) rotate(-4)' }, rect({ x: -19, y: -24, width: 38, height: 48, rx: 4, fill: '#b8322a' }) + rect({ x: -15, y: -20, width: 30, height: 40, rx: 2, fill: 'none', stroke: '#f6e6d6', 'stroke-width': 1.2, opacity: .85 }) + E('text', { x: 0, y: -2, 'text-anchor': 'middle', 'font-family': 'Noto Serif KR, serif', 'font-weight': 900, 'font-size': 15, fill: '#f8ece0' }, '지') + E('text', { x: 0, y: 15, 'text-anchor': 'middle', 'font-family': 'Noto Serif KR, serif', 'font-weight': 900, 'font-size': 15, fill: '#f8ece0' }, '후'));
  return s;
}

function wob(cx, cy, r, R, k = 22) { const pts = []; for (let i = 0; i <= k + 1; i++) { const a = i / k * Math.PI * 2 + .3, rr = r + (R() - .5) * r * .1; pts.push(n(cx + Math.cos(a) * rr) + ' ' + n(cy + Math.sin(a) * rr)); } return 'M' + pts.join('L'); }
function jihoo(x, y, s, col, rot, mood, R) {
  const mouth = mood === 'smile' ? 'M-6 8Q0 13 6 8' : mood === 'frown' ? 'M-6 11Q0 6 6 11' : 'M-6 9L6 9';
  const brow = mood === 'frown' ? '<path d="M-10 -7L-3 -4M10 -7L3 -4" stroke="' + col + '"></path>' : '';
  return g({ transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})`, fill: 'none', stroke: col, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    pth({ d: wob(0, 0, 17, R) }) + pth({ d: 'M-20 -7C-23 -21 -5 -28 8 -26C21 -24 27 -15 22 -9C13 -5 -9 -3 -20 -7Z', fill: col }) + circ({ cx: -6, cy: -1, r: 1.6, fill: col }) + circ({ cx: 6, cy: -1, r: 1.6, fill: col }) + brow + pth({ d: mouth }) +
    pth({ d: 'M0 17L1 42M0 25L-17 33M0 25L18 18M1 42L-8 56M1 42L10 55' }));
}
function doodle() {
  const R = rng(5);
  let s = `<defs>${lin('ddTape', [[0, '#ffd3df', .85], [1, '#ffc0d3', .85]])}</defs>`;
  s += BG('#fdfcf6');
  let ln = ''; for (let y = 22; y < 160; y += 20) ln += `M0 ${y}H1000`; s += pth({ d: ln, stroke: '#a9c9ea', 'stroke-width': 1, opacity: .65 });
  s += pth({ d: 'M52 0V160', stroke: '#f09090', 'stroke-width': 1.5, opacity: .8 });
  s += jihoo(170, 66, 1.05, '#e53935', -8, 'frown', R) + jihoo(430, 74, .95, '#1e4fd8', 6, 'smile', R) + jihoo(690, 64, 1.02, '#13b8d6', -5, 'frown', R) + jihoo(915, 70, 1.1, '#5a5a5a', 8, 'flat', R);
  const st5 = (x, y, r, rot) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 + rot) * Math.PI / 180, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + n(x + Math.sin(a) * rr) + ' ' + n(y - Math.cos(a) * rr); } return d + 'Z'; };
  s += pth({ d: st5(300, 40, 15, 8), fill: '#ffd54a', stroke: '#2b2b2b', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
  s += pth({ d: st5(800, 130, 10, -12), fill: '#ffd54a', stroke: '#2b2b2b', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  s += pth({ d: 'M560 50C552 40 538 44 540 56C542 66 560 74 560 74C560 74 578 66 580 56C582 44 568 40 560 50Z', fill: '#ff8fb1', stroke: '#2b2b2b', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
  s += pth({ d: 'M812 18L798 42H808L800 62L820 34H809Z', fill: '#ffe14d', stroke: '#2b2b2b', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  let sp = 'M90 128'; for (let i = 0; i < 46; i++) { const a = i * .5, r = 1 + i * .32; sp += `L${n(90 + Math.cos(a) * r)} ${n(128 + Math.sin(a) * r)}`; } s += pth({ d: sp, fill: 'none', stroke: '#7a5cff', 'stroke-width': 2, 'stroke-linecap': 'round' });
  s += pth({ d: 'M240 130Q270 112 300 120M292 112L301 120L290 127', fill: 'none', stroke: '#2b2b2b', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  s += E('text', { x: 540, y: 140, 'font-family': 'Gaegu, cursive', 'font-weight': 700, 'font-size': 30, fill: '#e53935', transform: 'rotate(-6 540 140)' }, 'VS');
  s += E('text', { x: 360, y: 150, 'font-family': 'Gaegu, cursive', 'font-weight': 700, 'font-size': 20, fill: '#2b2b2b', opacity: .7 }, 'ㅋㅋㅋ');
  s += E('text', { x: 960, y: 150, 'font-family': 'Gaegu, cursive', 'font-weight': 700, 'font-size': 18, fill: '#1e4fd8', opacity: .8, 'text-anchor': 'end' }, '지후배틀!!');
  s += rect({ x: -14, y: -10, width: 80, height: 24, fill: 'url(#ddTape)', transform: 'rotate(-28 26 2)' });
  s += rect({ x: 950, y: 140, width: 80, height: 22, fill: 'url(#ddTape)', transform: 'rotate(-24 990 151)' });
  return s;
}

function crest() {
  let s = `<defs>${rad('crBg', [[0, '#bf2443'], [.55, '#73102a'], [1, '#3a0513']], { cx: .72, cy: .25, r: .9 })}${lin('crGold', [[0, '#fff0bf'], [.5, '#e6c06a'], [1, '#a7782a']], { x2: 0, y2: 1 })}${lin('crVig', [[0, '#000', .5], [.28, '#000', 0], [.7, '#000', 0], [1, '#000', .3]])}${rad('crGlow', [[0, '#ffd77a', .35], [1, '#ffd77a', 0]], { cx: 830, cy: 84, r: 120, gradientUnits: 'userSpaceOnUse' })}`;
  s += E('pattern', { id: 'crDam', width: 36, height: 36, patternUnits: 'userSpaceOnUse' }, pth({ d: 'M18 3L33 18L18 33L3 18Z', fill: 'none', stroke: '#e8c46c', 'stroke-width': 1, opacity: .2 }) + pth({ d: 'M18 12L24 18L18 24L12 18Z', fill: '#e8c46c', opacity: .16 }) + circ({ cx: 0, cy: 0, r: 1.6, fill: '#e8c46c', opacity: .3 }) + circ({ cx: 36, cy: 0, r: 1.6, fill: '#e8c46c', opacity: .3 }) + circ({ cx: 0, cy: 36, r: 1.6, fill: '#e8c46c', opacity: .3 }) + circ({ cx: 36, cy: 36, r: 1.6, fill: '#e8c46c', opacity: .3 })) + '</defs>';
  s += BG('url(#crBg)') + rect({ width: 1000, height: 160, fill: 'url(#crDam)' }) + rect({ width: 1000, height: 160, fill: 'url(#crVig)' });
  s += rect({ y: 0, width: 1000, height: 7, fill: 'url(#crGold)' }) + rect({ y: 10.5, width: 1000, height: 1.2, fill: '#e6c06a', opacity: .7 }) + rect({ y: 153, width: 1000, height: 7, fill: 'url(#crGold)' }) + rect({ y: 148.3, width: 1000, height: 1.2, fill: '#e6c06a', opacity: .7 });
  let rv = ''; for (let x = 13; x < 1000; x += 26) rv += `M${x - 1.3} 3.5a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0M${x - 1.3} 156.5a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0`; s += pth({ d: rv, fill: '#6a4a12', opacity: .7 });
  const cx = 830, cy = 86;
  s += rect({ width: 1000, height: 160, fill: 'url(#crGlow)' });
  s += laurel(cx - 30, cy + 52, 92, -1, '#e6c06a', '#7a5214', 1.1) + laurel(cx + 30, cy + 52, 92, 1, '#e6c06a', '#7a5214', 1.1);
  const sh = (k) => `M${cx - 34 * k} ${cy - 38 * k}H${cx + 34 * k}V${cy - 2 * k}C${cx + 34 * k} ${cy + 26 * k} ${cx + 12 * k} ${cy + 42 * k} ${cx} ${cy + 50 * k}C${cx - 12 * k} ${cy + 42 * k} ${cx - 34 * k} ${cy + 26 * k} ${cx - 34 * k} ${cy - 2 * k}Z`;
  s += pth({ d: sh(1), fill: 'url(#crGold)', stroke: '#5a3a0c', 'stroke-width': 1.6 }) + pth({ d: sh(.8), fill: '#8e1430', stroke: '#5a3a0c', 'stroke-width': 1 });
  s += pth({ d: 'M0 26C-14 26 -20 14 -16 2C-13 -6 -6 -10 -6 -18C2 -12 4 -6 3 0C7 -4 8 -10 7 -14C15 -6 18 6 14 14C11 22 6 26 0 26Z', fill: 'url(#crGold)', stroke: '#5a3a0c', 'stroke-width': 1, transform: `translate(${cx} ${cy - 6}) scale(1.05)` });
  s += pth({ d: `M${cx - 26} ${cy - 44}L${cx - 30} ${cy - 66}L${cx - 15} ${cy - 54}L${cx} ${cy - 72}L${cx + 15} ${cy - 54}L${cx + 30} ${cy - 66}L${cx + 26} ${cy - 44}Z`, fill: 'url(#crGold)', stroke: '#5a3a0c', 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  s += circ({ cx, cy: cy - 52, r: 3.2, fill: '#2f6fd6', stroke: '#5a3a0c', 'stroke-width': .8 }) + circ({ cx: cx - 16, cy: cy - 49, r: 2.4, fill: '#e33b4f', stroke: '#5a3a0c', 'stroke-width': .8 }) + circ({ cx: cx + 16, cy: cy - 49, r: 2.4, fill: '#e33b4f', stroke: '#5a3a0c', 'stroke-width': .8 });
  s += pth({ d: 'M610 0V34L626 26L642 34V0Z', fill: '#e6c06a', opacity: .85 }) + pth({ d: 'M960 0V40L976 31L992 40V0Z', fill: '#e6c06a', opacity: .85 });
  return s;
}

// ═════ 움직이는 배너 ═════
function moon() {
  const R = rng(3);
  let s = `<defs>${lin('mnBg', [[0, '#36448e'], [.55, '#1a1f4f'], [1, '#0b0d26']], { x2: 0, y2: 1 })}${rad('mnHalo', [[0, '#ffe9a8', .5], [.4, '#ffe9a8', .14], [1, '#ffe9a8', 0]], { cx: 838, cy: 50, r: 120, gradientUnits: 'userSpaceOnUse' })}${rad('mnWay', [[0, '#b8c4ff', .22], [1, '#b8c4ff', 0]])}${lin('mnShoot', [[0, '#fff', 0], [1, '#fff', 1]], { gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 90, y2: 0 })}${blur('mnB', 5)}${blur('mnG', 1.2)}`;
  s += E('mask', { id: 'mnMask' }, rect({ width: 1000, height: 160, fill: '#fff' }) + circ({ cx: 851, cy: 42, r: 27, fill: '#000' })) + '</defs>';
  s += BG('url(#mnBg)');
  s += E('ellipse', { cx: 430, cy: 70, rx: 420, ry: 40, fill: 'url(#mnWay)', transform: 'rotate(-8 430 70)' });
  let st = ''; for (let i = 0; i < 130; i++) st += circ({ cx: n(R() * 1000), cy: n(R() * 120), r: n(.4 + R() * R() * 1.6), fill: '#fff6dc', opacity: n(.35 + R() * .6) });
  s += st;
  for (let i = 0; i < 12; i++) { const x = n(30 + R() * 940), y = n(8 + R() * 90), sz = n(2.5 + R() * 3.5); s += pth({ class: 'tw', d: star4(x, y, sz), fill: '#fff8e2', style: `animation-delay:${n(-R() * 3)}s;animation-duration:${n(2.2 + R() * 2)}s` }); }
  s += rect({ class: 'pl', width: 1000, height: 160, fill: 'url(#mnHalo)' });
  s += circ({ cx: 838, cy: 50, r: 30, fill: '#fff2c9', mask: 'url(#mnMask)' });
  s += circ({ cx: 838, cy: 50, r: 30, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .25, mask: 'url(#mnMask)', filter: 'url(#mnG)' });
  s += g({ class: 'sh' }, pth({ d: 'M0 0L90 0', stroke: 'url(#mnShoot)', 'stroke-width': 1.8, 'stroke-linecap': 'round', transform: 'translate(300 18) rotate(16)' }) + circ({ cx: 0, cy: 0, r: 2, fill: '#fff', transform: 'translate(386.5 42.8)' }));
  s += g({ class: 'cl' }, E('ellipse', { cx: 300, cy: 84, rx: 130, ry: 6, fill: '#c6d0ff', opacity: .14, filter: 'url(#mnB)' }) + E('ellipse', { cx: 720, cy: 96, rx: 160, ry: 7, fill: '#c6d0ff', opacity: .12, filter: 'url(#mnB)' }) + E('ellipse', { cx: 1080, cy: 78, rx: 120, ry: 6, fill: '#c6d0ff', opacity: .12, filter: 'url(#mnB)' }));
  const ridge = (base, amp, seed) => { const ph = [seed, seed * 1.7, seed * .3]; const f = x => base - amp * (.5 + .25 * Math.sin(x / 90 + ph[0]) + .15 * Math.sin(x / 37 + ph[1]) + .1 * Math.sin(x / 13 + ph[2])); let d = 'M-10 160'; for (let x = -10; x <= 1010; x += 8) d += `L${x} ${n(f(x))}`; return [d + 'L1010 160Z', f]; };
  const [b1] = ridge(122, 46, 1.3), [b2, f2] = ridge(140, 34, 4.1), [b3] = ridge(158, 20, 2.7);
  s += pth({ d: b1, fill: '#2b3675' });
  s += pth({ d: b2, fill: '#1c2357' });
  const cy0 = n(f2(600)) + 4; let cs = `M570 ${cy0}V${cy0 - 22}H578V${cy0 - 30}L584 ${cy0 - 40}L590 ${cy0 - 30}V${cy0 - 22}H604V${cy0 - 34}L612 ${cy0 - 50}L620 ${cy0 - 34}V${cy0 - 22}H634V${cy0 - 30}L640 ${cy0 - 40}L646 ${cy0 - 30}V${cy0 - 22}H654V${cy0}Z`;
  s += pth({ d: cs, fill: '#1c2357' }) + pth({ d: `M612 ${cy0 - 50}V${cy0 - 60}L622 ${cy0 - 56}L612 ${cy0 - 53}`, fill: '#1c2357', stroke: '#1c2357', 'stroke-width': 1 });
  s += g({ class: 'win' }, rect({ x: 609, y: cy0 - 28, width: 6, height: 7, rx: 3, fill: '#ffd36b' }) + rect({ x: 582, y: cy0 - 20, width: 4, height: 5, fill: '#ffd36b' }) + rect({ x: 638, y: cy0 - 20, width: 4, height: 5, fill: '#ffd36b' }));
  s += pth({ d: b3, fill: '#0e1333' });
  return s;
}

function blaze() {
  const R = rng(9);
  let s = `<defs>${lin('bzBg', [[0, '#1d0606'], [.55, '#4f0c0b'], [1, '#a1250f']], { x2: 0, y2: 1 })}${rad('bzGlow', [[0, '#ff7a2a', .55], [1, '#ff7a2a', 0]], { cx: 820, cy: 175, r: 360, gradientUnits: 'userSpaceOnUse' })}${lin('bzL1', [[0, '#ff3d1f', .0], [.35, '#e0261e', .85], [1, '#c81e2a']], { x2: 0, y2: 1 })}${lin('bzL2', [[0, '#ff8a2b', 0], [.3, '#ff7a2b', .9], [1, '#ff5a1b']], { x2: 0, y2: 1 })}${lin('bzL3', [[0, '#ffd23a', 0], [.3, '#ffc21a', .95], [1, '#ff9a1a']], { x2: 0, y2: 1 })}${lin('bzL4', [[0, '#fff6c0', 0], [.4, '#fff3b0', .9], [1, '#ffd86a']], { x2: 0, y2: 1 })}${lin('bzTop', [[0, '#120303', .7], [.45, '#120303', 0]], { x2: 0, y2: 1 })}${blur('bzB', 2.2)}${blur('bzE', 1.4)}</defs>`;
  s += BG('url(#bzBg)') + rect({ width: 1000, height: 160, fill: 'url(#bzGlow)' });
  const layer = (cls, fill, hMin, hMax, wMin, wMax, seed, extra = {}) => {
    const r = rng(seed); let out = '', x = -30;
    while (x < 1020) {
      const w = wMin + r() * (wMax - wMin), bias = .55 + .45 * (x / 1000), h = (hMin + r() * (hMax - hMin)) * bias, lean = (r() - .5) * w * .5, xm = x + w / 2 + lean;
      out += pth({ class: cls, style: `animation-delay:${n(-r() * 1.6)}s;animation-duration:${n(1.1 + r() * .9)}s`, d: `M${n(x)} 162C${n(x + w * .12)} ${n(162 - h * .45)} ${n(xm - w * .18)} ${n(162 - h * .75)} ${n(xm)} ${n(162 - h)}C${n(xm + w * .14)} ${n(162 - h * .7)} ${n(x + w * .9)} ${n(162 - h * .42)} ${n(x + w)} 162Z`, fill, ...extra });
      x += w * (.45 + r() * .4);
    }
    return out;
  };
  s += layer('fl', 'url(#bzL1)', 50, 150, 60, 130, 21, { filter: 'url(#bzB)' });
  s += layer('fl', 'url(#bzL2)', 30, 110, 50, 100, 22);
  s += layer('fl', 'url(#bzL3)', 18, 70, 40, 80, 23);
  s += layer('fl', 'url(#bzL4)', 8, 32, 30, 56, 24);
  for (let i = 0; i < 46; i++) { const x = n(R() * 1000), rr = n(.8 + R() * 2), c = R() < .5 ? '#ffb347' : '#ffe08a'; s += circ({ class: 'em', cx: x, cy: n(120 + R() * 40), r: rr, fill: c, filter: R() < .4 ? 'url(#bzE)' : undefined, style: `animation-delay:${n(-R() * 4)}s;animation-duration:${n(2.4 + R() * 2.4)}s;--dx:${n((R() - .5) * 40)}px` }).replace(' filter="undefined"', ''); }
  s += rect({ width: 1000, height: 160, fill: 'url(#bzTop)' });
  return s;
}

function circuit() {
  const R = rng(17);
  let s = `<defs>${lin('ciBg', [[0, '#112030'], [.5, '#070a10'], [1, '#0e1824']], { x2: 1, y2: 1 })}${blur('ciG', 2.4)}${rad('ciChip', [[0, '#39e6ff', .35], [1, '#39e6ff', 0]], { cx: 860, cy: 80, r: 150, gradientUnits: 'userSpaceOnUse' })}`;
  s += E('pattern', { id: 'ciGrid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, pth({ d: 'M20 0V20H0', fill: 'none', stroke: '#39e6ff', 'stroke-width': .5, opacity: .1 }));
  s += E('pattern', { id: 'ciScan', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, rect({ width: 4, height: 1, fill: '#000', opacity: .3 })) + '</defs>';
  s += BG('url(#ciBg)') + rect({ width: 1000, height: 160, fill: 'url(#ciGrid)' }) + rect({ class: 'pl', width: 1000, height: 160, fill: 'url(#ciChip)' });
  let traces = [], glow = '', main = '', nodes = '', pulses = '';
  for (let i = 0; i < 20; i++) {
    let x = Math.round(R() * 70) * 10 - 40, y = 10 + Math.round(R() * 14) * 10, d = `M${x} ${y}`, len = 0;
    const segs = 3 + Math.floor(R() * 3);
    for (let k = 0; k < segs; k++) {
      const h = 40 + Math.round(R() * 12) * 10; x += h; d += `H${x}`; len += h;
      if (k < segs - 1) { let dy = (R() < .5 ? -1 : 1) * (10 + Math.round(R() * 3) * 10); if (y + dy < 10 || y + dy > 150) dy = -dy; x += Math.abs(dy); y += dy; d += `L${x} ${y}`; len += Math.abs(dy) * 1.414; }
    }
    const col = i % 6 === 2 ? '#ff4fd8' : '#39e6ff';
    glow += pth({ d, fill: 'none', stroke: col, 'stroke-width': 4, opacity: .35 });
    main += pth({ d, fill: 'none', stroke: col, 'stroke-width': 1.5, opacity: .85 });
    pulses += pth({ class: 'pu', d, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': `16 ${n(len + 40)}`, style: `--L:${n(len + 56)};animation-delay:${n(-R() * 3)}s;animation-duration:${n(1.8 + R() * 1.6)}s` });
    nodes += circ({ class: R() < .4 ? 'nb' : '', cx: x, cy: y, r: 3.2, fill: '#070a10', stroke: col, 'stroke-width': 1.6, style: `animation-delay:${n(-R() * 2)}s` }).replace(' class=""', '');
  }
  s += g({ filter: 'url(#ciG)' }, glow) + main + pulses + nodes;
  const cx = 860, cy = 80; let pins = '';
  for (let k = -3; k <= 3; k++) pins += `M${cx + k * 13} ${cy - 40}V${cy - 52}M${cx + k * 13} ${cy + 40}V${cy + 52}`;
  for (let k = -2; k <= 2; k++) pins += `M${cx - 60} ${cy + k * 13}H${cx - 72}M${cx + 60} ${cy + k * 13}H${cx + 72}`;
  s += pth({ d: pins, stroke: '#39e6ff', 'stroke-width': 2, opacity: .8 });
  s += rect({ x: cx - 60, y: cy - 40, width: 120, height: 80, rx: 8, fill: '#0a141d', stroke: '#39e6ff', 'stroke-width': 2 }) + rect({ x: cx - 50, y: cy - 30, width: 100, height: 60, rx: 4, fill: 'none', stroke: '#39e6ff', 'stroke-width': .8, opacity: .5 });
  s += E('text', { class: 'ct', x: cx, y: cy + 8, 'text-anchor': 'middle', 'font-family': 'Chakra Petch, monospace', 'font-weight': 700, 'font-size': 22, 'letter-spacing': 3, fill: '#7ff1ff' }, 'JHBT');
  s += rect({ width: 1000, height: 160, fill: 'url(#ciScan)' });
  return s;
}

function prism() {
  const R = rng(23);
  let s = `<defs>${lin('pmBg', [[0, '#ffc9e6'], [.25, '#c3e3ff'], [.5, '#c9f7d8'], [.74, '#fff0b8'], [1, '#dccbff']])}${lin('pmIr', [[0, '#ff9ad5', .55], [.5, '#8fe3ff', .55], [1, '#fff08a', .55]], { x2: 1, y2: 1 })}${lin('pmHolo', [[0, '#fff', 0], [.35, '#ff8ad8', .0], [.45, '#ffffff', .55], [.5, '#8ff0ff', .35], [.58, '#fff7a8', .3], [.7, '#fff', 0], [1, '#fff', 0]])}${blur('pmB', 3)}${blur('pmS', 1.5)}</defs>`;
  s += BG('url(#pmBg)');
  for (let i = 0; i < 4; i++) { const x = 120 + i * 260 + R() * 60; s += E('polygon', { points: `${n(x)},0 ${n(x + 50)},0 ${n(x - 70)},160 ${n(x - 120)},160`, fill: '#fff', opacity: .28, filter: 'url(#pmB)' }); }
  for (let i = 0; i < 34; i++) {
    const cx = (i < 12 ? 620 + R() * 380 : R() * 1000), cy = R() * 160, sz = 10 + R() * (i < 12 ? 42 : 22), k = 3 + (R() < .4 ? 1 : 0); let pts = [];
    for (let j = 0; j < k; j++) { const a = j / k * Math.PI * 2 + R(); pts.push(n(cx + Math.cos(a) * sz * (.5 + R() * .6)) + ',' + n(cy + Math.sin(a) * sz * (.5 + R() * .6))); }
    s += E('polygon', { points: pts.join(' '), fill: R() < .3 ? 'url(#pmIr)' : '#ffffff', 'fill-opacity': R() < .3 ? .8 : n(.06 + R() * .16), stroke: '#fff', 'stroke-width': 1, 'stroke-opacity': .85 });
  }
  s += g({ class: 'hl' }, rect({ x: -400, y: -20, width: 500, height: 200, fill: 'url(#pmHolo)', transform: 'skewX(-24)' }));
  for (let i = 0; i < 14; i++) { const x = n(R() * 1000), y = n(10 + R() * 140), sz = n(3 + R() * 7); s += g({ class: 'sp', style: `animation-delay:${n(-R() * 3)}s;animation-duration:${n(1.8 + R() * 1.8)}s` }, pth({ d: star4(x, y, sz * 1.4), fill: '#fff', filter: 'url(#pmS)', opacity: .9 }) + pth({ d: star4(x, y, sz), fill: '#fff' })); }
  s += rect({ x: 3, y: 3, width: 994, height: 154, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .8 });
  return s;
}

function royal() {
  const R = rng(31);
  let s = `<defs>${lin('rgBg', [[0, '#6b4410'], [.2, '#c8962f'], [.38, '#f6dc8a'], [.46, '#fff4c9'], [.6, '#d9a845'], [.85, '#8a5f18'], [1, '#5c3b0c']], { x2: 1, y2: 1 })}${lin('rgC', [[0, '#fff5cf'], [.5, '#f0c85a'], [1, '#a8741c']], { x2: 0, y2: 1 })}${lin('rgSh', [[0, '#fff', 0], [.5, '#fff', .75], [1, '#fff', 0]])}${rad('rgGlow', [[0, '#fff6d0', .7], [1, '#fff6d0', 0]], { cx: 750, cy: 84, r: 150, gradientUnits: 'userSpaceOnUse' })}${blur('rgB', 1.6)}`;
  s += E('pattern', { id: 'rgEm', width: 26, height: 26, patternUnits: 'userSpaceOnUse' }, pth({ d: 'M13 0L26 13L13 26L0 13Z', fill: 'none', stroke: '#5c3b0c', 'stroke-width': .8, opacity: .22 }) + pth({ d: 'M13 1L25 13', fill: 'none', stroke: '#fff', 'stroke-width': .8, opacity: .28 })) + '</defs>';
  s += BG('url(#rgBg)') + rect({ width: 1000, height: 160, fill: 'url(#rgEm)' }) + rect({ width: 1000, height: 160, fill: 'url(#rgGlow)' });
  s += laurel(60, 150, 120, 1, '#7a5214', '#4a3008', 1.2) + laurel(940, 150, 120, -1, '#7a5214', '#4a3008', 1.2);
  const cx = 750, cy = 92;
  s += pth({ d: `M${cx - 52} ${cy + 22}L${cx - 60} ${cy - 26}L${cx - 30} ${cy - 2}L${cx} ${cy - 44}L${cx + 30} ${cy - 2}L${cx + 60} ${cy - 26}L${cx + 52} ${cy + 22}Z`, fill: 'url(#rgC)', stroke: '#5c3b0c', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
  s += rect({ x: cx - 54, y: cy + 20, width: 108, height: 14, rx: 3, fill: 'url(#rgC)', stroke: '#5c3b0c', 'stroke-width': 2.2 });
  s += circ({ class: 'gl', cx, cy: cy + 27, r: 4.5, fill: '#d62f3a', stroke: '#5c3b0c', 'stroke-width': 1 }) + circ({ class: 'gl', cx: cx - 30, cy: cy + 27, r: 3.5, fill: '#2f6fd6', stroke: '#5c3b0c', 'stroke-width': 1, style: 'animation-delay:-.6s' }) + circ({ class: 'gl', cx: cx + 30, cy: cy + 27, r: 3.5, fill: '#2f6fd6', stroke: '#5c3b0c', 'stroke-width': 1, style: 'animation-delay:-1.2s' });
  for (const [x, y] of [[cx - 60, cy - 26], [cx, cy - 44], [cx + 60, cy - 26]]) s += circ({ cx: x, cy: y - 4, r: 4.5, fill: '#fff3c4', stroke: '#5c3b0c', 'stroke-width': 1.4 });
  s += rect({ x: 5, y: 5, width: 990, height: 150, fill: 'none', stroke: '#fff3c4', 'stroke-width': 1.4, opacity: .75 }) + rect({ x: 10, y: 10, width: 980, height: 140, fill: 'none', stroke: '#5c3b0c', 'stroke-width': .8, opacity: .45 });
  s += g({ class: 'sw' }, rect({ x: -260, y: -20, width: 140, height: 200, fill: 'url(#rgSh)', transform: 'skewX(-22)' }));
  for (let i = 0; i < 12; i++) { const x = n(R() * 1000), y = n(12 + R() * 136), sz = n(3 + R() * 6); s += pth({ class: 'tw', d: star4(x, y, sz), fill: '#fffbe8', style: `animation-delay:${n(-R() * 3)}s;animation-duration:${n(1.6 + R() * 2)}s` }); }
  return s;
}

const ANIM_CSS = `@keyframes bnTw{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}
@keyframes bnPl{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes bnSh{0%,62%{transform:translate(-120px,-40px);opacity:0}66%{opacity:1}80%{transform:translate(260px,72px);opacity:0}100%{transform:translate(260px,72px);opacity:0}}
@keyframes bnCl{from{transform:translateX(0)}to{transform:translateX(-220px)}}
@keyframes bnWin{0%,100%{opacity:1}45%{opacity:.55}50%{opacity:1}}
@keyframes bnFl{0%,100%{transform:scaleY(1) skewX(0deg)}30%{transform:scaleY(1.14) skewX(-2deg)}65%{transform:scaleY(.9) skewX(2deg)}}
@keyframes bnEm{0%{transform:translate(0,0);opacity:0}12%{opacity:1}100%{transform:translate(var(--dx),-150px);opacity:0}}
@keyframes bnPu{from{stroke-dashoffset:0}to{stroke-dashoffset:calc(var(--L) * -1)}}
@keyframes bnNb{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes bnCt{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes bnHl{0%{transform:translateX(0)}100%{transform:translateX(1700px)}}
@keyframes bnSw{0%,55%{transform:translateX(0)}100%{transform:translateX(1500px)}}
@keyframes bnGl{0%,100%{opacity:1}50%{opacity:.6}}
.bn .tw,.bn .em,.bn .fl,.bn .sp,.bn .gl{transform-box:fill-box;transform-origin:center}
.bn .fl{transform-origin:50% 100%;animation:bnFl 1.6s ease-in-out infinite}
.bn .tw{animation:bnTw 3s ease-in-out infinite}
.bn .sp{transform-box:fill-box;animation:bnTw 2.4s ease-in-out infinite}
.bn .pl{animation:bnPl 4s ease-in-out infinite}
.bn .sh{animation:bnSh 6s linear infinite}
.bn .cl{animation:bnCl 26s linear infinite alternate}
.bn .win{animation:bnWin 5s steps(1) infinite}
.bn .em{animation:bnEm 3.4s linear infinite}
.bn .pu{animation:bnPu 2.4s linear infinite}
.bn .nb{animation:bnNb 1.6s ease-in-out infinite}
.bn .ct{animation:bnCt 2.4s ease-in-out infinite}
.bn .hl{animation:bnHl 4.5s cubic-bezier(.45,.05,.55,.95) infinite}
.bn .sw{animation:bnSw 3.6s ease-in-out infinite}
.bn .gl{animation:bnGl 1.8s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.bn *{animation:none!important}}`;

const ANIM2 = `@keyframes bnRot{to{transform:rotate(360deg)}}
@keyframes bnFlap{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.2)}}
@keyframes bnDrift{0%{transform:translate(0,0)}25%{transform:translate(26px,-14px)}50%{transform:translate(52px,4px)}75%{transform:translate(24px,16px)}100%{transform:translate(0,0)}}
@keyframes bnSlash{0%,62%{transform:scaleX(0);opacity:0}66%{opacity:1}74%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
@keyframes bnFlick{0%,100%{opacity:1}4%{opacity:.3}6%{opacity:1}52%{opacity:1}54%{opacity:.15}57%{opacity:1}}
@keyframes bnRip{0%{transform:scale(.4);opacity:.9}100%{transform:scale(2.4);opacity:0}}
@keyframes bnRain{from{transform:translate(0,-60px)}to{transform:translate(-40px,200px)}}
@keyframes bnBolt{0%,84%,100%{opacity:0}86%{opacity:1}89%{opacity:.15}92%{opacity:1}96%{opacity:0}}
@keyframes bnPump{0%,100%{transform:scale(1)}14%{transform:scale(1.3)}28%{transform:scale(1)}42%{transform:scale(1.15)}56%{transform:scale(1)}}
@keyframes bnHex{0%,100%{opacity:.15}50%{opacity:.6}}
@keyframes bnBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.bn .rot{transform-box:fill-box;transform-origin:center;animation:bnRot 24s linear infinite}
.bn .rotR{transform-box:fill-box;transform-origin:center;animation:bnRot 40s linear infinite reverse}
.bn .fp{transform-box:fill-box;transform-origin:center;animation:bnFlap .42s ease-in-out infinite}
.bn .dr{animation:bnDrift 7s ease-in-out infinite}
.bn .sl{transform-box:fill-box;transform-origin:0% 50%;animation:bnSlash 2.6s cubic-bezier(.2,.8,.3,1) infinite}
.bn .fk{animation:bnFlick 3.4s linear infinite}
.bn .rp{transform-box:fill-box;transform-origin:center;animation:bnRip 2.6s ease-out infinite}
.bn .rn{animation:bnRain .8s linear infinite}
.bn .bo{animation:bnBolt 2.6s linear infinite}
.bn .pm{transform-box:fill-box;transform-origin:center;animation:bnPump 1.2s ease-in-out infinite}
.bn .hx{animation:bnHex 2.4s ease-in-out infinite}
.bn .bb{animation:bnBob 2.4s ease-in-out infinite}
@keyframes bnQs{0%{transform:scaleX(0);opacity:1}3%{transform:scaleX(1);opacity:1}10%,100%{transform:scaleX(1);opacity:0}}
@keyframes bnFin{0%{transform:scaleX(0);opacity:1}5%{transform:scaleX(1);opacity:1}22%{opacity:.9}40%,100%{transform:scaleX(1);opacity:0}}
@keyframes bnFla{0%{opacity:0}1%{opacity:.65}12%,100%{opacity:0}}
.bn .qs{opacity:0;transform-box:fill-box;transform-origin:0% 50%;animation:bnQs 3.2s linear infinite both}
.bn .fin{transform-box:fill-box;transform-origin:0% 50%;animation:bnFin 3.2s cubic-bezier(.2,.9,.3,1) infinite both}
.bn .fla{opacity:0;animation:bnFla 3.2s linear infinite both}`;

const sweep = (w = 140, op = .7) => `<defs>${lin('swG' + w, [[0, '#fff', 0], [.5, '#fff', op], [1, '#fff', 0]])}</defs>` + g({ class: 'sw' }, rect({ x: -260, y: -20, width: w, height: 200, fill: `url(#swG${w})`, transform: 'skewX(-22)' }));
const sparks = (R, cnt, col, maxS = 6, y0 = 10, y1 = 150) => { let s = ''; for (let i = 0; i < cnt; i++) { const x = n(R() * 1000), y = n(y0 + R() * (y1 - y0)), sz = n(2.5 + R() * maxS); s += pth({ class: 'tw', d: star4(x, y, sz), fill: col, style: `animation-delay:${n(-R() * 3)}s;animation-duration:${n(1.6 + R() * 2.2)}s` }); } return s; };
const embers = (R, cnt, cols, rMax = 2, fil = '') => { let s = ''; for (let i = 0; i < cnt; i++) s += circ({ class: 'em', cx: n(R() * 1000), cy: n(110 + R() * 50), r: n(.8 + R() * rMax), fill: cols[i % cols.length], style: `animation-delay:${n(-R() * 4)}s;animation-duration:${n(2.6 + R() * 2.6)}s;--dx:${n((R() - .5) * 40)}px` }); return fil ? g({ filter: fil }, s) : s; };
const hexP = (cx, cy, r) => { let d = ''; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; d += (k ? 'L' : 'M') + n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r); } return d + 'Z'; };

// ── 경쟁전 티어 (한 틀 · 재질과 장식이 단계마다 늘어난다)
const TIERS2 = [
  { k: 't_iron', nm: '아이언', en: 'IRON', ch: 'I', bg: ['#4a4f57', '#2a2e34', '#3b4047'], m: ['#e6e9ee', '#9aa2ad', '#5a616b', '#22262c'], acc: '#c4cbd4', lv: 0 },
  { k: 't_bronze', nm: '브론즈', en: 'BRONZE', ch: 'B', bg: ['#7a4a26', '#3e2412', '#6a3e1e'], m: ['#ffe0b8', '#d99a5b', '#8f5624', '#3a1f0b'], acc: '#f0b070', lv: 1 },
  { k: 't_silver', nm: '실버', en: 'SILVER', ch: 'S', bg: ['#9aa6b4', '#5d6875', '#8894a2'], m: ['#ffffff', '#d4dbe3', '#8994a1', '#3c4550'], acc: '#ffffff', lv: 2 },
  { k: 't_gold', nm: '골드', en: 'GOLD', ch: 'G', bg: ['#8a5c12', '#4a3006', '#7a500f'], m: ['#fff5cf', '#f0c85a', '#b07c1c', '#4a3006'], acc: '#ffe28a', lv: 3 },
  { k: 't_plat', nm: '플래티넘', en: 'PLATINUM', ch: 'P', bg: ['#1f6a6a', '#0d3236', '#1b5a5e'], m: ['#f2fffd', '#9ff0e4', '#3fb5a6', '#0d3236'], acc: '#b8fff3', lv: 4 },
  { k: 't_dia', nm: '다이아', en: 'DIAMOND', ch: 'D', bg: ['#1d4fa8', '#0b1d4a', '#2a63c4'], m: ['#ffffff', '#a8d8ff', '#3f8be8', '#0b1d4a'], acc: '#bfe6ff', lv: 5 },
  { k: 't_ace', nm: '에이스', en: 'ACE', ch: 'A', bg: ['#a8132f', '#3d0412', '#7c0d24'], m: ['#ffe9ec', '#ff7f95', '#c41c3c', '#3d0412'], acc: '#ffb3c0', lv: 6 },
  { k: 't_master', nm: '마스터', en: 'MASTER', ch: 'M', bg: ['#6a1fb0', '#1d0638', '#4c138a'], m: ['#f6e8ff', '#d3a2ff', '#8a3fe0', '#1d0638'], acc: '#e2c2ff', lv: 7 },
  { k: 't_gm', nm: '그랜드마스터', en: 'GRANDMASTER', ch: 'GM', bg: ['#b31d1d', '#2a0505', '#6e0f0f'], m: ['#fff0d8', '#ffb35a', '#e0491f', '#2a0505'], acc: '#ffc27a', lv: 8 },
  { k: 't_chal', nm: '챌린저', en: 'CHALLENGER', ch: 'C', bg: ['#0f2a4a', '#060c1c', '#1a3a5e'], m: ['#fffbe8', '#ffe07a', '#d9a62a', '#3a2a06'], acc: '#7ff0ff', lv: 9 },
];
function tierSvg(t, seed) {
  const R = rng(seed), id = t.k, [m0, m1, m2, m3] = t.m, L = t.lv, cx = 830, cy = 80;
  let s = `<defs>${lin(id + 'bg', [[0, t.bg[0]], [.55, t.bg[1]], [1, t.bg[2]]], { x2: 1, y2: 1 })}${lin(id + 'm', [[0, m0], [.45, m1], [1, m2]], { x2: 0, y2: 1 })}${rad(id + 'gl', [[0, t.acc, .55], [1, t.acc, 0]], { cx, cy, r: 170, gradientUnits: 'userSpaceOnUse' })}${lin(id + 'ray', [[0, t.acc, .5], [1, t.acc, 0]], { x2: 0, y2: 1 })}${blur(id + 'b', 2)}</defs>`;
  s += BG(`url(#${id}bg)`);
  // 바탕 무늬
  if (L <= 4) { let br = ''; for (let i = 0; i < 70; i++) { const y = n(R() * 160); br += pth({ d: `M${n(R() * 600)} ${y}H${n(400 + R() * 600)}`, stroke: R() < .5 ? '#fff' : '#000', 'stroke-width': n(.4 + R() * .8), opacity: n(.03 + R() * .07) }); } s += br; }
  if (L === 5) { for (let i = 0; i < 26; i++) { const x = R() * 1000, y = R() * 160, z = 20 + R() * 50; s += E('polygon', { points: `${n(x)},${n(y - z)} ${n(x + z * .7)},${n(y)} ${n(x)},${n(y + z)} ${n(x - z * .7)},${n(y)}`, fill: '#fff', 'fill-opacity': n(.03 + R() * .08), stroke: '#bfe6ff', 'stroke-opacity': .25, 'stroke-width': .8 }); } }
  if (L === 6) { const suit = 'M0 -9C-3 -4 -10 0 -10 5C-10 9 -6 11 -3 9C-2 8 -1 7 0 6L-2 12H2L0 6C1 7 2 8 3 9C6 11 10 9 10 5C10 0 3 -4 0 -9Z'; for (let y = 16; y < 160; y += 32) for (let x = ((y / 32) % 2) * 24 + 12; x < 1000; x += 48) s += pth({ d: suit, fill: '#fff', opacity: .07, transform: `translate(${x} ${y})` }); }
  if (L === 7 || L === 8) { s += rect({ class: 'pl', width: 1000, height: 160, fill: `url(#${id}gl)` }); let rn = ''; for (let i = 0; i < 3; i++) rn += circ({ cx, cy, r: 92 + i * 18, fill: 'none', stroke: t.acc, 'stroke-width': .8, 'stroke-dasharray': `${2 + i} ${6 + i * 2}`, opacity: .45 }); s += g({ class: 'rotR' }, rn); }
  if (L === 9) { let st = ''; for (let i = 0; i < 120; i++) st += circ({ cx: n(R() * 1000), cy: n(R() * 160), r: n(.4 + R() * R() * 1.5), fill: '#fff', opacity: n(.3 + R() * .6) }); s += st + E('ellipse', { cx: 500, cy: 80, rx: 520, ry: 30, fill: '#7ff0ff', opacity: .08, filter: `url(#${id}b)`, transform: 'rotate(-6 500 80)' }); }
  // 큰 글자
  s += E('text', { x: 36, y: 128, 'font-family': 'Chakra Petch, sans-serif', 'font-weight': 700, 'font-size': L === 8 || L === 9 ? 92 : 112, 'letter-spacing': 6, fill: '#fff', opacity: .07 }, t.en);
  // 오른쪽 사선 띠
  for (let i = 0; i < 3; i++) s += E('polygon', { points: `${640 + i * 26},0 ${652 + i * 26},0 ${592 + i * 26},160 ${580 + i * 26},160`, fill: m1, opacity: .16 + i * .06 });
  s += pth({ d: 'M0 6H1000M0 154H1000', stroke: m1, 'stroke-width': 1.4, opacity: .7 });
  // 엠블럼 뒤 빛
  s += rect({ width: 1000, height: 160, fill: `url(#${id}gl)`, opacity: L >= 3 ? .9 : .5 });
  if (L >= 3) { let ry = ''; const k = 12 + L * 2; for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, a2 = a + Math.PI / k * .5; ry += `M0 0L${n(Math.cos(a) * 150)} ${n(Math.sin(a) * 150)}L${n(Math.cos(a2) * 150)} ${n(Math.sin(a2) * 150)}Z`; } s += g({ transform: `translate(${cx} ${cy})` }, g({ class: 'rot' }, pth({ d: ry, fill: t.acc, opacity: .16 }))); }
  // 날개 (다이아부터)
  if (L >= 5) for (const sd of [-1, 1]) { let w = ''; for (let f = 0; f < 4; f++) w += E('ellipse', { cx: 0, cy: 0, rx: 30 - f * 4, ry: 7, fill: `url(#${id}m)`, stroke: m3, 'stroke-width': 1.2, transform: `translate(${cx + sd * (52 + f * 6)} ${cy - 18 + f * 12}) rotate(${sd * (-28 + f * 16)})` }); s += g({ class: 'bb', style: `animation-delay:${sd < 0 ? 0 : -.2}s` }, w); }
  // 방패 엠블럼
  s += pth({ d: hexP(cx, cy, 50), fill: m3, transform: 'translate(0 4)', opacity: .6 });
  s += pth({ d: hexP(cx, cy, 48), fill: `url(#${id}m)`, stroke: m3, 'stroke-width': 2.4 });
  s += pth({ d: hexP(cx, cy, 39), fill: 'none', stroke: m0, 'stroke-width': 1.4, opacity: .8 });
  s += pth({ d: hexP(cx, cy, 34), fill: m2, opacity: .35 });
  s += E('text', { x: cx, y: cy + (t.ch.length > 1 ? 12 : 15), 'text-anchor': 'middle', 'font-family': 'Chakra Petch, sans-serif', 'font-weight': 700, 'font-size': t.ch.length > 1 ? 32 : 42, fill: m3 }, t.ch);
  if (L >= 8) s += pth({ d: `M${cx - 22} ${cy - 44}L${cx - 26} ${cy - 66}L${cx - 12} ${cy - 54}L${cx} ${cy - 72}L${cx + 12} ${cy - 54}L${cx + 26} ${cy - 66}L${cx + 22} ${cy - 44}Z`, fill: `url(#${id}m)`, stroke: m3, 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
  // 움직이는 것들
  if (L >= 4) s += embers(R, 10 + L * 3, [t.acc, m0, m1], 1.6);
  s += sparks(R, 4 + L * 2, m0, 4 + L * .4);
  s += sweep(120 + L * 8, .35 + L * .04);
  s += rect({ x: 3, y: 3, width: 994, height: 154, fill: 'none', stroke: m0, 'stroke-width': 1.2, opacity: .45 });
  return s;
}
TIERS2.forEach((t, i) => { t.svg = tierSvg(t, 101 + i * 7); t.mv = 1; });

// ── 지후 배너 (게임 그림체 지후가 오른쪽에)
const ZM = (x, y, k, inner) => g({ transform: `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})` }, inner);
function jh2(x, y, s, col, mood, extra = '', rot = 0) { const R = rng(x | 0); return ZM(x, y + 16, 1.4, g({ class: 'bb' }, jihoo(x, y, s, col, rot, mood, R) + extra)); }
function shieldB() {
  const R = rng(41), C = '#00bbff';
  let s = `<defs>${lin('shBg', [[0, '#0b3a66'], [.55, '#06182e'], [1, '#0d4a7c']], { x2: 1, y2: 1 })}${rad('shGl', [[0, '#5fd8ff', .5], [1, '#5fd8ff', 0]], { cx: 860, cy: 84, r: 180, gradientUnits: 'userSpaceOnUse' })}${lin('shSd', [[0, '#7fe3ff'], [.5, '#1e9ee6'], [1, '#0a4f8a']], { x2: 0, y2: 1 })}${blur('shB', 2.4)}</defs>`;
  s += BG('url(#shBg)');
  let hd = '', hx = ''; const r = 16; for (let row = 0; row < 8; row++) for (let col = 0; col < 40; col++) { const x = col * r * 1.732 + (row % 2) * r * .866, y = row * r * 1.5, d = hexP(x, y, r - 1.5); hd += d; if (R() < .12) hx += pth({ class: 'hx', d, fill: 'none', stroke: C, 'stroke-width': 1.4, style: `animation-delay:${n(-R() * 2.4)}s` }); }
  s += pth({ d: hd, fill: 'none', stroke: C, 'stroke-width': 1, opacity: .18 }) + hx + rect({ class: 'pl', width: 1000, height: 160, fill: 'url(#shGl)' });
  for (let i = 0; i < 3; i++) s += circ({ class: 'rp', cx: 860, cy: 82, r: 56, fill: 'none', stroke: '#8fe6ff', 'stroke-width': 2, style: `animation-delay:${-i * .86}s` });
  s += circ({ cx: 860, cy: 82, r: 76, fill: '#5fd8ff', 'fill-opacity': .08, stroke: '#bff0ff', 'stroke-width': 2, opacity: .8 });
  s += pth({ d: 'M806 50Q816 32 836 24', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .7 });
  const prop = g({ transform: 'translate(888 92)' }, E('ellipse', { cx: 0, cy: 0, rx: 9, ry: 24, fill: '#06182e', stroke: C, 'stroke-width': 3 }) + E('ellipse', { cx: 0, cy: 0, rx: 4, ry: 16, fill: 'none', stroke: '#bff0ff', 'stroke-width': 1.6 }));
  s += g({ class: 'bb' }, circ({ cx: 860, cy: 86, r: 46, fill: '#03101e', opacity: .5 }) + circ({ cx: 860, cy: 82, r: 46, fill: 'url(#shSd)', stroke: '#bff0ff', 'stroke-width': 3 }) + circ({ cx: 860, cy: 82, r: 36, fill: 'none', stroke: '#0b3a66', 'stroke-width': 2.4 }) + pth({ d: 'M860 50V114M828 82H892', stroke: '#bff0ff', 'stroke-width': 7, opacity: .9 }) + circ({ cx: 860, cy: 82, r: 11, fill: '#e8fbff', stroke: '#0b3a66', 'stroke-width': 2 }) + pth({ d: 'M832 62Q840 50 854 45', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }));
  s += sparks(R, 10, '#dff8ff', 4) + sweep(110, .4);
  return s;
}
function assassinB() {
  const R = rng(43), C = '#fe01aa';
  let s = `<defs>${lin('asBg', [[0, '#2a0630'], [.6, '#0c0412'], [1, '#3a0a3a']], { x2: 0, y2: 1 })}${rad('asMoon', [[0, '#ff7fd4', .45], [1, '#ff7fd4', 0]], { cx: 860, cy: 36, r: 90, gradientUnits: 'userSpaceOnUse' })}${lin('asSl', [[0, '#ff4fc8', 0], [.25, '#ff4fc8', .9], [.6, '#ffe3f6', 1], [1, '#ffffff', 0]])}${lin('asFin', [[0, '#ff2fb8', 0], [.08, '#ff4fc8', 1], [.5, '#ffffff', 1], [.92, '#ff4fc8', 1], [1, '#ff2fb8', 0]])}${rad('asFl', [[0, '#ffd6f2', .9], [1, '#ff4fc8', 0]], { cx: 500, cy: 80, r: 520, gradientUnits: 'userSpaceOnUse' })}${blur('asB', 3)}${blur('asB2', 6)}</defs>`;
  s += BG('url(#asBg)') + rect({ width: 1000, height: 160, fill: 'url(#asMoon)' }) + circ({ cx: 860, cy: 36, r: 18, fill: '#ffd1f0', opacity: .85 });
  let sky = ''; let x = -10; while (x < 1010) { const w = 30 + R() * 60, h = 26 + R() * 62; sky += `M${n(x)} 160V${n(160 - h)}H${n(x + w)}V160Z`; if (R() < .4) sky += `M${n(x + w * .4)} ${n(160 - h)}V${n(160 - h - 14)}H${n(x + w * .44)}V${n(160 - h)}Z`; x += w + 2; }
  s += pth({ d: sky, fill: '#160818' });
  let wn = ''; for (let i = 0; i < 70; i++) wn += rect({ x: n(R() * 1000), y: n(108 + R() * 48), width: 3, height: 4, fill: R() < .5 ? C : '#ffb3e6', opacity: n(.3 + R() * .6) });
  s += g({ class: 'fk' }, wn);
  // 가운데 연속 베기 (쓍쓍쓍쓍쓍) → 마무리 일섬
  const QS = [[-28, 320, 0], [24, 340, .12], [-62, 280, .24], [68, 290, .36], [-8, 360, .48], [44, 310, .6], [-44, 300, .72]];
  for (const [a, L, t] of QS) {
    const sl = `M0 0Q${L / 2} -7 ${L} 0Q${L / 2} 2.5 0 0Z`;
    s += g({ transform: `translate(500 80) rotate(${a}) translate(${-L / 2} 0)` }, pth({ class: 'qs', d: sl, fill: C, filter: 'url(#asB)', style: `animation-delay:${t}s` }) + pth({ class: 'qs', d: sl, fill: 'url(#asSl)', style: `animation-delay:${t}s` }));
  }
  const fin = 'M0 0Q550 -12 1100 0Q550 4 0 0Z';
  s += g({ transform: 'translate(-50 84) rotate(-3 550 0)' }, pth({ class: 'fin', d: fin, fill: C, filter: 'url(#asB2)', style: 'animation-delay:1.05s' }) + pth({ class: 'fin', d: fin, fill: 'url(#asFin)', style: 'animation-delay:1.05s' }));
  s += rect({ class: 'fla', width: 1000, height: 160, fill: 'url(#asFl)', style: 'animation-delay:1.1s' });
  let pt = ''; for (let i = 0; i < 26; i++) pt += circ({ class: 'em', cx: n(420 + R() * 160), cy: n(70 + R() * 30), r: n(.8 + R() * 1.6), fill: R() < .5 ? '#ff8ad8' : '#ffe3f6', style: `animation-delay:${n(-R() * 3)}s;animation-duration:${n(1.6 + R() * 1.4)}s;--dx:${n((R() - .5) * 160)}px` }); s += pt;
  return s;
}
function swordB() {
  const R = rng(47), C = '#898d96';
  let s = `<defs>${lin('swBg', [[0, '#e4e7eb'], [.5, '#a9afb7'], [1, '#5f656e']], { x2: 1, y2: 1 })}${lin('swBl', [[0, '#ffffff'], [.5, '#d8dce2'], [1, '#7d838c']], { x2: 0, y2: 1 })}${lin('swArc', [[0, '#fff', 0], [.7, '#ffffff', .95], [1, '#9fdcff', 1]])}${blur('swB', 1.6)}</defs>`;
  s += BG('url(#swBg)');
  let br = ''; for (let i = 0; i < 60; i++) br += pth({ d: `M${n(R() * 600)} ${n(R() * 160)}h${n(200 + R() * 400)}`, stroke: '#fff', 'stroke-width': .6, opacity: n(.1 + R() * .25) }); s += br;
  for (let i = 0; i < 9; i++) { const x = 60 + i * 110 + R() * 40, h = 60 + R() * 60, a = -18 + R() * 36; s += g({ transform: `translate(${n(x)} 164) rotate(${n(a)})` }, pth({ d: `M-3 0V${-h}L0 ${-h - 10}L3 ${-h}V0Z`, fill: '#3d4148', opacity: .38 }) + rect({ x: -9, y: -14, width: 18, height: 3, fill: '#3d4148', opacity: .38 })); }
  for (const [x0, y0, sc, ang, dl] of [[560, 120, 1, -22, 0], [300, 40, .7, 14, -1.1], [700, 40, .8, 28, -1.8]]) s += g({ transform: `translate(${x0} ${y0}) rotate(${ang}) scale(${sc})` }, pth({ class: 'sl', d: 'M0 0C90 -46 230 -46 320 0C230 -26 90 -26 0 0Z', fill: 'url(#swArc)', style: `animation-delay:${dl}s` }));
  const blade = g({ transform: 'translate(900 92) rotate(-24)' }, pth({ d: 'M-3 0V-58L0 -68L3 -58V0Z', fill: 'url(#swBl)', stroke: '#3d4148', 'stroke-width': 1.4 }) + rect({ x: -10, y: -1, width: 20, height: 4, rx: 1, fill: '#3d4148' }) + rect({ x: -2, y: 3, width: 4, height: 10, fill: '#3d4148' }));
  s += g({ class: 'bb' }, g({ transform: 'translate(846 92) rotate(-38) scale(.72)' }, pth({ d: 'M-7 44V-92L0 -112L7 -92V44Z', fill: '#2a2d33', opacity: .35, transform: 'translate(3 4)' }) + pth({ d: 'M-7 44V-92L0 -112L7 -92V44Z', fill: 'url(#swBl)', stroke: '#2a2d33', 'stroke-width': 1.8 }) + pth({ d: 'M0 40V-96', stroke: '#8d939c', 'stroke-width': 1.4 }) + rect({ x: -24, y: 42, width: 48, height: 8, rx: 2, fill: '#2a2d33' }) + rect({ x: -4, y: 50, width: 8, height: 24, rx: 2, fill: '#3d4148' }) + circ({ cx: 0, cy: 78, r: 6, fill: '#2a2d33' })) + pth({ class: 'tw', d: star4(812, 40, 9), fill: '#fff' }));
  let sp = ''; for (let i = 0; i < 18; i++) { const x = 600 + R() * 380, y = 20 + R() * 120, l = 4 + R() * 8, a = R() * 6.28; sp += pth({ class: 'tw', d: `M${n(x)} ${n(y)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`, stroke: '#ffffff', 'stroke-width': 1.6, 'stroke-linecap': 'round', style: `animation-delay:${n(-R() * 2)}s;animation-duration:${n(1.2 + R())}s` }); } s += sp;
  s += sweep(130, .6) + rect({ x: 3, y: 3, width: 994, height: 154, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .7 });
  return s;
}
function butterfly(x, y, s, col, dl) { const w = 'M0 0C-6 -14 -18 -16 -16 -6C-15 0 -8 2 0 0ZM0 0C-5 4 -14 10 -10 14C-6 17 -2 8 0 0Z'; return g({ class: 'dr', style: `animation-delay:${dl}s;animation-duration:${n(6 + (x % 5))}s` }, g({ transform: `translate(${x} ${y}) scale(${s}) rotate(${(x * 7) % 40 - 20})` }, g({ class: 'fp', style: `animation-delay:${dl}s` }, pth({ d: w, fill: col, stroke: '#111', 'stroke-width': 1 }) + pth({ d: w, fill: col, stroke: '#111', 'stroke-width': 1, transform: 'scale(-1 1)' })) + pth({ d: 'M0 -6V8', stroke: '#111', 'stroke-width': 2, 'stroke-linecap': 'round' }))); }
function lamentB() {
  const R = rng(53), W = '#f3f2ee', K = '#0c0c0e';
  let s = `<defs>${lin('lmTrK', [[0, K, 0], [1, K, .85]])}${lin('lmTrW', [[0, '#fff', 0], [1, '#fff', .9]])}${blur('lmB', 1.2)}</defs>`;
  s += BG(W) + E('polygon', { points: `518,0 1000,0 1000,160 482,160`, fill: K });
  let dk = '', dw = ''; for (let i = 0; i < 220; i++) { const x = R() * 1000, y = R() * 160, onK = x > 500 - (y - 80) * .225; (onK ? (dw += `M${n(x)} ${n(y)}h.9v.9h-.9Z`) : (dk += `M${n(x)} ${n(y)}h.9v.9h-.9Z`)); }
  s += pth({ d: dk, fill: K, opacity: .25 }) + pth({ d: dw, fill: '#fff', opacity: .3 });
  s += E('text', { x: 40, y: 122, 'font-family': 'Chakra Petch, sans-serif', 'font-weight': 700, 'font-size': 72, 'letter-spacing': 8, fill: K, opacity: .08 }, 'SOLEMN') + E('text', { x: 960, y: 122, 'text-anchor': 'end', 'font-family': 'Chakra Petch, sans-serif', 'font-weight': 700, 'font-size': 72, 'letter-spacing': 8, fill: '#fff', opacity: .09 }, 'LAMENT');
  // 총알 — 흰 쪽은 검은 탄 (왼쪽으로) · 검은 쪽은 흰 탄 (오른쪽으로)
  for (const [y, dl] of [[44, 0], [116, -.9], [80, -1.5]]) s += g({ transform: `translate(470 ${y}) scale(-1 1)` }, rect({ class: 'sl', x: 0, y: -1, width: 430, height: 2, fill: 'url(#lmTrK)', style: `animation-delay:${dl}s;animation-duration:1.8s` }));
  for (const [y, dl] of [[36, -.4], [124, -1.2], [70, -.7]]) s += g({ transform: `translate(530 ${y})` }, rect({ class: 'sl', x: 0, y: -1, width: 430, height: 2, fill: 'url(#lmTrW)', style: `animation-delay:${dl}s;animation-duration:1.8s` }));
  // 가운데 문장 (배경과 반대로 갈린 원)
  const cx = 500, cy = 80, r = 50;
  s += g({ transform: `translate(${cx} ${cy})` }, g({ class: 'rotR' }, circ({ cx: 0, cy: 0, r: 66, fill: 'none', stroke: '#8a8a8a', 'stroke-width': 1.2, 'stroke-dasharray': '3 7' })) );
  s += pth({ d: `M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}Z`, fill: K }) + pth({ d: `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z`, fill: W }) + circ({ cx, cy, r, fill: 'none', stroke: '#8a8a8a', 'stroke-width': 2 }) + circ({ cx, cy, r: r - 6, fill: 'none', stroke: '#8a8a8a', 'stroke-width': .8, opacity: .7 });
  const wing = 'M0 0C-8 -20 -26 -24 -24 -9C-23 0 -12 3 0 0ZM0 0C-7 6 -20 14 -15 20C-9 25 -3 12 0 0Z';
  s += g({ transform: `translate(${cx} ${cy})` }, g({ class: 'fp', style: 'animation-duration:1.4s' }, pth({ d: wing, fill: W, stroke: '#8a8a8a', 'stroke-width': 1 }) + pth({ d: wing, fill: K, stroke: '#8a8a8a', 'stroke-width': 1, transform: 'scale(-1 1)' })) + pth({ d: 'M0 -9V12', stroke: '#8a8a8a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  // 나비 — 흰 쪽은 검은 나비 · 검은 쪽은 흰 나비
  s += butterfly(130, 40, 1.4, K, 0) + butterfly(300, 112, 1.1, K, -1.6) + butterfly(400, 34, .9, K, -2.6) + butterfly(220, 70, .7, K, -.8);
  s += butterfly(640, 120, 1.2, '#ffffff', -.4) + butterfly(760, 40, 1.5, '#ffffff', -2) + butterfly(900, 100, 1, '#ffffff', -1.1) + butterfly(960, 30, .8, '#ffffff', -3);
  let pk = '', pw = ''; for (let i = 0; i < 24; i++) { const onL = i % 2 === 0, x = onL ? R() * 440 : 560 + R() * 440, e = E('ellipse', { class: 'em', cx: n(x), cy: n(120 + R() * 40), rx: 2.2, ry: 1, fill: onL ? K : '#fff', opacity: .7, style: `animation-delay:${n(-R() * 4)}s;animation-duration:${n(4 + R() * 3)}s;--dx:${n((R() - .5) * 50)}px` }); onL ? (pk += e) : (pw += e); }
  s += pk + pw;
  s += pth({ d: 'M518 0L482 160', stroke: '#8a8a8a', 'stroke-width': 1.4 });
  s += rect({ x: 3, y: 3, width: 994, height: 154, fill: 'none', stroke: '#8a8a8a', 'stroke-width': 1, opacity: .5 });
  return s;
}

function berserkB() {
  const R = rng(59), C = '#8b01cb';
  let s = `<defs>${lin('bkBg', [[0, '#1a0428'], [.55, '#3a0860'], [1, '#12021c']], { x2: 0, y2: 1 })}${rad('bkAu', [[0, '#d86bff', .7], [.5, '#a020f0', .25], [1, '#a020f0', 0]], { cx: 860, cy: 90, r: 170, gradientUnits: 'userSpaceOnUse' })}${lin('bkF', [[0, '#e9a8ff', 0], [.4, '#b84dff', .85], [1, '#6a00a8']], { x2: 0, y2: 1 })}${blur('bkB', 2.4)}</defs>`;
  s += BG('url(#bkBg)') + rect({ class: 'pl', width: 1000, height: 160, fill: 'url(#bkAu)' });
  let x = -20; let fl = ''; while (x < 1020) { const w = 40 + R() * 50, h = (30 + R() * 70) * (.5 + x / 1600), xm = x + w / 2 + (R() - .5) * 16; fl += pth({ class: 'fl', style: `animation-delay:${n(-R() * 1.4)}s;animation-duration:${n(.9 + R() * .7)}s`, d: `M${n(x)} 162C${n(x + w * .15)} ${n(162 - h * .5)} ${n(xm - w * .2)} ${n(162 - h * .7)} ${n(xm)} ${n(162 - h)}C${n(xm + w * .15)} ${n(162 - h * .7)} ${n(x + w * .85)} ${n(162 - h * .45)} ${n(x + w)} 162Z`, fill: 'url(#bkF)' }); x += w * .55; }
  s += g({ filter: 'url(#bkB)', opacity: .9 }, fl);
  const bolt = (pts, dl) => pth({ class: 'bo', d: 'M' + pts.join('L'), fill: 'none', stroke: '#f3d4ff', 'stroke-width': 2, 'stroke-linejoin': 'round', style: `animation-delay:${dl}s` });
  s += g({ filter: 'url(#bkB)' }, bolt(['640 0', '628 30', '646 44', '620 82', '636 92', '612 130'], 0) + bolt(['980 0', '966 24', '984 40', '958 70'], -1.3)) + bolt(['640 0', '628 30', '646 44', '620 82', '636 92', '612 130'], 0) + bolt(['980 0', '966 24', '984 40', '958 70'], -1.3) + bolt(['300 0', '290 22', '306 34', '284 60'], -.7);
  const vein = (tx, ty, sc, dl) => g({ transform: `translate(${tx} ${ty}) scale(${sc})` }, pth({ class: 'pm', d: 'M-3 -10Q-3 -3 -10 -3M3 -10Q3 -3 10 -3M-3 10Q-3 3 -10 3M3 10Q3 3 10 3', fill: 'none', stroke: '#ff4d6d', 'stroke-width': 3.2, 'stroke-linecap': 'round', style: `animation-delay:${dl}s` }));
  const big = g({ transform: 'translate(900 90) rotate(-30)' }, pth({ d: 'M-4 0V-64L0 -76L5 -64V0Z', fill: '#3a0860', stroke: '#e9a8ff', 'stroke-width': 1.6 }) + rect({ x: -12, y: -1, width: 24, height: 5, rx: 1, fill: '#e9a8ff' }));
  const gs = 'M-14 40V-80L-6 -92L-10 -70L0 -104L10 -70L6 -92L14 -80V40Z';
  s += g({ class: 'bb' }, g({ transform: 'translate(860 78) rotate(-30) scale(.78)' }, pth({ d: gs, fill: '#d86bff', filter: 'url(#bkB)', opacity: .9, class: 'pl' }) + pth({ d: gs, fill: '#2a0544', stroke: '#e9a8ff', 'stroke-width': 2 }) + pth({ d: 'M0 34V-88', stroke: '#b84dff', 'stroke-width': 2 }) + rect({ x: -30, y: 38, width: 60, height: 9, rx: 2, fill: '#e9a8ff' }) + rect({ x: -5, y: 47, width: 10, height: 24, rx: 2, fill: '#5a0f8a' }) + circ({ cx: 0, cy: 75, r: 7, fill: '#e9a8ff' })) + vein(900, 30, 1.2, 0));
  s += vein(120, 40, .9, -.4) + vein(470, 30, .7, -.8) + vein(760, 130, .8, -.2);
  s += embers(R, 30, ['#e9a8ff', '#c25bff', '#ffffff'], 1.8);
  return s;
}
const JH = [
  { k: 'j_shield', nm: '쉴드 지후', en: 'SHIELD', f: shieldB },
  { k: 'j_assassin', nm: '암살 지후', en: 'ASSASSIN', f: assassinB },
  { k: 'j_sword', nm: '검 지후', en: 'SWORD', f: swordB },
  { k: 'j_lament', nm: '솔렘라멘트 지후', en: 'SOLEMN LAMENT', f: lamentB },
  { k: 'j_berserk', nm: '광폭화 지후', en: 'BERSERK', f: berserkB },
];
JH.forEach(b => { b.svg = b.f(); b.mv = 1; });


const ID = { t_bronze: 't_brz', t_silver: 't_slv', t_master: 't_mst', j_shield: null, j_sword: null, j_berserk: null, j_assassin: 'j_as', j_lament: 'j_lm' };
const ST = [['deco', deco], ['frost', frost], ['ink', ink], ['doodle', doodle], ['crest', crest]];
const MV = [['moon', moon], ['blaze', blaze], ['circuit', circuit], ['prism', prism], ['royal', royal]];
const CSS = ANIM_CSS + '\n' + ANIM2;
const svg = (inner, css) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" width="1000" height="160" preserveAspectRatio="xMidYMid slice"><style>${css}</style><g class="bn">${inner}</g></svg>`;
fs.mkdirSync(OUT, { recursive: true });
let n0 = 0;
const write = (id, inner, moving) => {
  fs.writeFileSync(path.join(OUT, id + '.svg'), svg(inner, moving ? CSS.replace(/\.bn \*\{animation:none!important\}/, '.bn *{animation:none!important}') : '.bn *{animation:none}')); n0++;
  if (moving) { fs.writeFileSync(path.join(OUT, id + '-s.svg'), svg(inner, CSS.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '').replace(/animation:[^;}]*/g, 'animation:none') + '\n.bn *{animation:none}')); n0++; }
};
ST.forEach(([id, f]) => write(id, f(), false));
MV.forEach(([id, f]) => write(id, f(), true));
TIERS2.forEach(t => write(ID[t.k] || t.k, t.svg, true));
JH.forEach(b => { const id = b.k in ID ? ID[b.k] : b.k; if (id) write(id, b.svg, true); });
console.log('배너 파일', n0, '개 →', OUT);
