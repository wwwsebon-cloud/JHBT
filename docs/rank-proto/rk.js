/* 랭크 보상 시안 · 랭크업 장면과 해금 장면은 모든 움직임을 한 시계 (ms) 위에 놓는다 */
{
const $ = i => document.getElementById(i), cl = (v, a, b) => Math.max(a, Math.min(b, v)), RD = matchMedia('(prefers-reduced-motion: reduce)').matches;
const POP = 'cubic-bezier(.3,1.7,.5,1)', OUT = 'cubic-bezier(.15,.85,.25,1)', IN = 'cubic-bezier(.6,0,.9,.4)', IO = 'cubic-bezier(.6,0,.2,1)';
const HERO = { 2: ['lightning', 'lament', 'cowboy'], 3: ['arcane', 'dragon', 'jaws'], 4: ['clock', 'moon', 'sommelier'], 5: ['gumiho', 'blizzard', 'lock'], 6: ['witch', 'minifire', 'necro'], 8: ['nuke', 'orchestra', 'bomb'] };
const ROLE = { 2: ['딜러'], 3: ['탱커', '어쌔신'], 4: ['서포터'], 5: ['컨트롤러'], 6: ['소환형', '보조형', '하이브리드'], 8: ['폭발형', '고수용'] }, PLUS = { 3: [['battle', '이벤트 모드']], 4: [['event', '이벤트'], ['rune', '룬'], ['relic', '유물']] };
const RKS = [2, 3, 4, 5, 6, 7, 8, 10, 13, 22], IC = { 다이아: 'dpile', 골드: 'gpile', 별쪼가리: 'rsh', '상급 지후 상자': 'bxh', 곡괭이: 'pick', '10회 뽑기권': 'p10', '선택 전설 지후 모집권': 'tkl', '랜덤 전설 지후 모집권': 'tklr', '영웅 지후 S랭크권': 's6e', '전설 지후 S랭크권': 's6l', '빛나는 전설조각': 'gll', '고급 임테기': 'kitp' };
const X = '<svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19" stroke="#1f2227" stroke-width="8.500" stroke-linecap="round"/><path d="M5 5 19 19M19 5 5 19" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>', CK = '<svg viewBox="0 0 16 16"><path d="M2.500 8.500 6.500 12.500 13.500 4" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SRC = p => (window.IMG && IMG[p]) || p, ic = n => SRC(`img/i-${n}.webp`); Object.values(D.K).flat().forEach(c => { c.f = SRC(c.f); }); /* 아티팩트에서는 그림이 img.js 안에 있다 */
const md = (r, px) => `<span class="md" style="${px ? `font-size:${px}px` : ''}">${D.M[r]}</span>`;
const gift = (g, r, ok) => { const n = g.a.toLocaleString('en-US'), num = g.k === 'diamonds' || g.k === 'gold' || g.k === 'pz', big = !num && g.k !== 'runeSh' && !/곡괭이|조각|임테기/.test(g.n); return `<span class="gt${big ? ' y' : ''}">${g.k === 'frame' ? `<i class="fr" style="--t:${D.N[r][1]}"></i>` : g.k === 'title' ? '<i class="ti" style="font-style:normal">칭호</i>' : g.k === 'pz' ? `<span class="pz">${g.ic}</span>` : `<img src="${ic(IC[g.n])}" alt="">`}<b class="ol${n.length > 5 ? ' s' : ''}">${g.k === 'frame' ? '테두리' : g.k === 'title' ? '' : num ? n : '×' + n}</b>${ok ? `<i class="ck">${CK}</i>` : ''}</span>`; };
let st, AN = [], END = 0, T9 = 2600, dev = innerWidth > innerHeight ? 'pc' : 'mo', sc = 'all', rk = 2, part = 'up', now = 0, on = false, slow = false, last = 0, W = 412, H = 915;
function E(cls, html, par, css) { const e = document.createElement('div'); e.className = cls; if (html != null) e.innerHTML = html; if (css) e.style.cssText = css; (par || st).appendChild(e); return e; }
/* A(요소, [ms, 값, 다음까지 가속] …) */
function A(el, ...K) { const P = {}; K.forEach(([t, p, ez]) => Object.entries(p).forEach(([k, v]) => (P[k] = P[k] || []).push([t, v, ez]))); Object.entries(P).forEach(([k, L]) => { const kf = []; L.forEach((x, i) => { if (i && x[0] < L[i - 1][0]) x[0] = L[i - 1][0]; }); if (L[0][0] > 0) kf.push({ [k]: L[0][1], offset: 0 }); L.forEach(([t, v, ez]) => kf.push({ [k]: v, offset: cl(t / T9, 0, 1), easing: ez || 'linear' })); if (L[L.length - 1][0] < T9) kf.push({ [k]: L[L.length - 1][1], offset: 1 }); const a = el.animate(kf, { duration: T9, fill: 'both' }); a.pause(); AN.push(a); }); return el; }
const xy = (x, y, s = 1, r = 0) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})` }), at = (html, par, z) => { const e = E('z', `<div class="c">${html}</div>`, par); if (z) e.style.zIndex = z; return e; };
const jag = (L, amp, sd) => { const o = []; for (let i = 0; i * 46 <= L + 46; i++) o.push([i * 46, ((Math.sin(sd + i * 2.399) + Math.sin(sd * 3 + i * 5.1)) * .25 + .5) * amp]); return o; }, rnd = s => { let q = s >>> 0; return () => { q = (Math.imul(q ^ (q >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return q / 4294967296; }; };
const shake = (el, t, k) => A(el, [t, xy(0, 0)], [t + 35, xy(-8 * k, 6 * k)], [t + 85, xy(7 * k, -6 * k)], [t + 145, xy(-4 * k, 3 * k)], [t + 210, xy(0, 0)]);
const pop = (el, x, y, t, s = 1) => A(el, [t - 1, { opacity: 0 }], [t, { opacity: 1 }]) && A(el, [t, xy(x, y, s * 1.9), OUT], [t + 120, xy(x, y, s * .9), OUT], [t + 230, xy(x, y, s)]);
const drop = (el, x, y, t) => { A(el, [t - 1, { opacity: 0 }], [t, { opacity: 1 }]); A(el, [t, xy(x, y - H * .5, 1, -7), IN], [t + 230, xy(x, y + 5, 1, 3), OUT], [t + 300, xy(x, y - 13, 1, -1), IN], [t + 390, xy(x, y, 1, 0)]); };

/* ① 랭크업 */
function sceneUp() {
  const V = dev === 'mo', nw = D.N[rk], od = D.N[rk - 1], tier = nw[0] !== od[0], cx = W / 2, my = V ? H * .335 : tier ? 212 : 216, ms = (V ? 214 : 236) * (tier ? 1.18 : 1), G = D.W[rk] || [], b = 900, gy = V ? Math.max(H * .675, my + ms * .58 + 136) : 534, by = H - (V ? 92 : 58);
  T9 = 2900; END = 1560 + G.length * 170 + 420; st.style.background = '#1b1d21';
  /* 바탕: 메달 색 · 등급이 바뀌면 옛 색에서 새 색으로 터진다 */
  const bg = c => `repeating-conic-gradient(from 0deg at 50% 50%, ${c} 0 15deg, transparent 15deg 30deg)`, R9 = Math.hypot(W, H) * 1.15, ray = (c, o) => E('', '', st, `position:absolute;left:${cx - R9}px;top:${my - R9}px;width:${R9 * 2}px;height:${R9 * 2}px;background:${bg(c)};opacity:${o};border-radius:50%`), base = E('', '', st, `position:absolute;inset:0;background:${od[2]}`), fill = E('', '', st, `position:absolute;left:${cx - R9}px;top:${my - R9}px;width:${R9 * 2}px;height:${R9 * 2}px;border-radius:50%;background:${nw[2]}`);
  A(base, [0, { opacity: 0 }], [180, { opacity: 1 }]); A(fill, [b, xy(0, 0, 0), OUT], [b + 420, xy(0, 0, 1)]);
  const r1 = ray(nw[1], 1); A(r1, [b, { opacity: 0 }], [b + 60, { opacity: .85 }], [b + 700, { opacity: .3 }]); A(r1, [b, xy(0, 0, .1), OUT], [b + 380, xy(0, 0, 1, 6)], [T9, xy(0, 0, 1, 16)]);
  const cam = E('z', null); shake(cam, b, tier ? 1.9 : 1.3); const S0 = st; st = cam;
  /* 옛 메달: 떨리다가 둘로 깨진다 */
  const cut = [[50, -30], [44, 20], [57, 38], [43, 58], [56, 78], [48, 130]], side = s => `polygon(${cut.map(([x, y]) => `${x}% ${y}%`).join(',')},${s < 0 ? '-40% 130%,-40% -30%' : '140% 130%,140% -30%'})`;
  [-1, 1].forEach(s => { const e = at(`<span style="clip-path:${side(s)}">${md(rk - 1, ms)}</span>`), K = [[120, xy(cx, my, .3), POP], [330, xy(cx, my, 1)], [470, xy(cx, my, 1)]]; for (let i = 0; i < 9; i++) { const a = 2 + i * 1.15; K.push([500 + i * 44, xy(cx + (i % 2 ? a : -a), my, 1 + i * .012, (i % 2 ? 1 : -1) * a * .5)]); } K.push([b, xy(cx, my, 1.12), OUT], [b + 260, xy(cx + s * (V ? 150 : 250), my + 10, 1.05, s * 34), IN], [b + 760, xy(cx + s * (V ? 230 : 400), my + H * .8, 1, s * 120)]); A(e, ...K); A(e, [0, { opacity: 0 }], [120, { opacity: 0 }], [121, { opacity: 1 }]); });
  const wh = at(md(rk - 1, ms)); A(wh, [120, xy(cx, my, .3), POP], [330, xy(cx, my, 1)]); A(wh, [0, { opacity: 0 }], [120, { opacity: 0 }], [121, { opacity: 1 }], [499, { opacity: 1 }], [500, { opacity: 0 }]); /* 금이 가기 전 */
  /* 파편과 색종이 */
  const q = rnd(rk * 977 + 5), PC = [nw[1], nw[3], '#ffc21a', '#ffffff', '#4f86cc'];
  for (let i = 0; i < (tier ? 46 : 26); i++) { const an = q() * 6.283, d = (V ? 130 : 210) + q() * (V ? 260 : 460), w = 9 + q() * 11, e = E('z', `<i style="position:absolute;left:${-w / 2}px;top:${-w / 2}px;width:${w}px;height:${w * (.55 + q() * .5)}px;background:${PC[i % 5]}"></i>`), x = cx + Math.cos(an) * d, y = my + Math.sin(an) * d * .8, rr = (q() - .5) * 900; A(e, [b, { opacity: 0 }], [b + 1, { opacity: 1 }]); A(e, [b, xy(cx, my, 1), OUT], [b + 460, xy(x, y, 1, rr * .6), 'cubic-bezier(.4,0,.8,.7)'], [b + 1500 + q() * 500, xy(x + (q() - .5) * 60, H + 60, 1, rr)]); }
  /* 새 메달 */
  const nm = at(md(rk, ms), cam, 3); A(nm, [b, { opacity: 0 }], [b + 1, { opacity: 1 }]); A(nm, [b, xy(cx, my, 2.7, -14), IN], [b + 150, xy(cx, my, .84, 4), OUT], [b + 270, xy(cx, my, 1.09, -2), IO], [b + 380, xy(cx, my, 1)]);
  const fl = E('', '', S0, 'position:absolute;inset:0;background:#fff;z-index:9;pointer-events:none'); A(fl, [b - 1, { opacity: 0 }], [b, { opacity: .95 }], [b + 60, { opacity: .8 }], [b + 260, { opacity: 0 }]);
  const tt = at(`<b class="ol" style="font-size:${V ? 58 : 66}px;color:#ffd22e">${tier ? nw[0] + ' 메달' : '랭크 업'}</b>`, cam, 4); pop(tt, cx, my + ms * (V ? .58 : .5) + (V ? 34 : 38), b + 330);
  /* 선물 */
  const gw = V ? 96 : 124, gp = V ? 12 : 16; G.forEach((g, i) => { const e = at(gift(g, rk), cam, 4); e.firstChild.style.cssText = `--w:${gw}px;--h:${V ? 106 : 134}px`; drop(e, cx + (i - (G.length - 1) / 2) * (gw + gp), gy, 1560 + i * 170); });
  st = S0; const bt = at(`<button type="button" class="yb" data-go style="width:${V ? 220 : 240}px"><span class="ol">확인</span></button>`, st, 6); A(bt, [END - 220, { opacity: 0 }], [END - 100, { opacity: 1 }]); A(bt, [END - 220, xy(cx, by + 26), OUT], [END - 60, xy(cx, by)]);
}

/* ② 해금 */
function sceneUn() {
  const V = dev === 'mo', K = D.K[rk], hs = HERO[rk].map(i => K.find(c => c.id === i)), cr = K.filter(c => !HERO[rk].includes(c.id)), cx = W / 2;
  T9 = 3000; END = 2350; st.style.background = D.N[rk][2];
  /* 노란 종이가 아래에서 덮어 올라온다 */
  const top = jag(W + 60, 26, 3), pa = E('', '', st, `position:absolute;left:-30px;top:-40px;width:${W + 60}px;height:${H + 90}px;background:linear-gradient(#ffd04a 0 ${V ? 37 : 40}%, #ffc21a 0);clip-path:polygon(${top.map(([x, y]) => `${x}px ${y}px`).join(',')},100% 100%,0 100%)`); A(pa, [0, xy(0, H + 60), OUT], [340, xy(0, 0)]);
  const my = V ? 88 : 66, ms = V ? 104 : 96, m = at(md(rk, ms), st, 5); A(m, [0, xy(cx, V ? H * .335 : 236, V ? 2.05 : 2.6), IO], [340, xy(cx, my, 1)]);
  const t1 = at(`<b class="ol" style="font-size:${V ? 50 : 52}px;color:#fff">지후 해금</b>`, st, 5); pop(t1, cx, V ? 176 : 146, 400);
  const pl = PLUS[rk] || [], rl = ROLE[rk], row = (h, y, t) => { const e = at(`<div class="rl">${h}</div>`, st, 5); A(e, [t, { opacity: 0 }], [t + 90, { opacity: 1 }]); A(e, [t, xy(cx, y + 22), POP], [t + 220, xy(cx, y)]); }, h1 = rl.map(x => `<span>${x}</span>`).join(''), h2 = pl.map(([i, n]) => `<span class="p"><img src="${ic(i)}" alt="">${n}</span>`).join('');
  if (V) { row(h1, 230, 560); if (h2) row(h2, 274, 680); } else row(h1 + h2, 202, 560);
  /* 무리: 뒷줄부터 검은 그림자로 몰려와 한꺼번에 색이 든다 */
  const nr = V ? Math.ceil(cr.length / 7) : 2, per = Math.ceil(cr.length / nr), y0 = V ? (h2 ? 390 : 372) - (915 - H) * .28 : 326, dy = V ? ((H - 915) / 7 + 76) * (nr > 3 ? .9 : 1) : 80;
  cr.forEach((c, i) => { const r = Math.floor(i / per), n = Math.min(per, cr.length - r * per), k = i % per, gap = (V ? W - 34 : Math.min(W - 120, n * 104)) / n, x = cx + (k - (n - 1) / 2) * gap, y = y0 + r * dy, sz = (V ? (nr > 3 ? 62 : 70) : 96) + r * 5, s = Math.min(sz * 1.08 / c.w, sz / c.h), t = 620 + r * 170 + Math.abs(k - (n - 1) / 2) * 26, tc = 1290 + Math.abs(x - cx) * (V ? .7 : .28), w = c.w * s, h = c.h * s, e = E('pp', `<img class="sd" src="${c.f}" alt="" style="width:${w}px;height:${h}px"><img src="${c.f}" alt="${c.n}" style="width:${w}px;height:${h}px">`, st, `z-index:${1 + r}`); A(e, [t, xy(x, H + sz + 40), OUT], [t + 330, xy(x, y - 16), IN], [t + 430, xy(x, y)], [tc, xy(x, y), OUT], [tc + 90, xy(x, y - 14), IN], [tc + 190, xy(x, y)]); A(e.lastChild, [tc, { opacity: 0 }], [tc + 70, { opacity: 1 }]); });
  /* 대표 셋 */
  const hy = V ? H - 196 : H - 152, HX = V ? [[-128, 0, 116], [0, 14, 158], [128, 0, 116]] : [[-250, 0, 158], [0, 4, 196], [250, 0, 158]], sh = E('', '', st, `position:absolute;left:0;top:${hy - (V ? 64 : 74)}px;width:100%;bottom:0;background:linear-gradient(rgba(255,194,26,0), #ffc21a ${V ? 60 : 66}px);z-index:4`); A(sh, [900, { opacity: 0 }], [1100, { opacity: 1 }]);
  hs.forEach((c, i) => { const [ox, oy, sz] = HX[i], t = 1360 + [130, 0, 260][i], s = Math.min(sz * 1.12 / c.w, sz / c.h), w = c.w * s, h = c.h * s, x = cx + ox, y = hy + oy, e = E('pp', `<img src="${c.f}" alt="${c.n}" style="width:${w}px;height:${h}px;transform-origin:50% 100%">`, st, `z-index:${i === 1 ? 7 : 6}`); A(e, [t, xy(x, H + 260), OUT], [t + 260, xy(x, y - 46), IN], [t + 400, xy(x, y)]); const im = e.firstChild; A(im, [t + 400, { transform: 'translateX(-50%) scale(1,1)' }], [t + 450, { transform: 'translateX(-50%) scale(1.14,.82)' }], [t + 560, { transform: 'translateX(-50%) scale(.96,1.05)' }], [t + 650, { transform: 'translateX(-50%) scale(1,1)' }]);
    const np = at(`<div class="np"><b class="ol" style="font-size:${V ? (c.n.length > 4 ? 20 : 25) : 30}px">${c.n}</b><i class="${c.r}">${c.r === 'legend' ? '전설' : '영웅'}</i></div>`, st, 8); pop(np, x, y + (V ? 22 : 24) , t + 470); });
  const by = H - (V ? 52 : 46), bw = V ? [112, 232] : [150, 270], g = 12, L = cx - (bw[0] + bw[1] + g) / 2, bt = (h, x, t) => { const e = at(h, st, 9); A(e, [t, { opacity: 0 }], [t + 100, { opacity: 1 }]); A(e, [t, xy(x, by + 26), OUT], [t + 170, xy(x, by)]); };
  bt(`<button type="button" class="gb" data-go style="width:${bw[0]}px"><span class="ol">닫기</span></button>`, L + bw[0] / 2, 2150); bt(`<button type="button" class="yb" data-go style="width:${bw[1]}px;background:linear-gradient(#8fc4ff 0 46%, #5ba6f7 46%);box-shadow:inset 0 -5px 0 #2f6fc0"><span class="ol">납치하러 가기</span></button>`, L + bw[0] + g + bw[1] / 2, 2150);
}

/* ③ 보상 길 */
function road() {
  const V = dev === 'mo', tr = D.T[rk] + Math.round((D.T[rk + 1] - D.T[rk]) * .45), R = E('rd ' + dev, ''), p = (tr - D.T[rk]) / (D.T[rk + 1] - D.T[rk]);
  const crowd = (r, lk, w, h) => { const L = [...HERO[r].map(i => D.K[r].find(c => c.id === i)), ...D.K[r].filter(c => !HERO[r].includes(c.id))].slice(0, V ? 5 : 6), x0 = V ? 92 : 14, n = L.length, g = (w - x0 - 16) / n; return '<div class="cw">' + L.map((c, i) => { const s = Math.min(h / c.h, h * 1.05 / c.w); return `<img src="${c.f}" alt="" style="width:${(c.w * s).toFixed(1)}px;height:${(c.h * s).toFixed(1)}px;left:${(x0 + g * (i + .5) - c.w * s / 2).toFixed(1)}px;z-index:${n - i}">`; }).join('') + '</div>'; };
  R.innerHTML = `<div class="rh"><b class="ol">랭크 보상</b><div class="pg">${md(rk)}<div class="br"><i style="width:${p * 100}%"></i><b class="ol">${tr.toLocaleString('en-US')} / ${D.T[rk + 1].toLocaleString('en-US')}</b></div>${md(rk + 1)}</div><button type="button" class="x" aria-label="닫기">${X}</button></div><div class="sv" tabindex="0">${Object.keys(D.W).map(Number).map(r => { const ok = r <= rk, nx = r === rk + 1, f = r < rk ? 1 : 0, U = D.K[r], pl = PLUS[r], G = D.W[r], uw = V ? 308 : Math.max(250, G.length * 122 - 10, r === 3 || r === 6 ? 290 : 0);
    return `<div class="rw ${ok ? 'ok' : 'no'}${nx ? ' nx' : ''}" data-r="${r}"><div class="ax"><i style="${V ? 'height' : 'width'}:${r < rk ? 100 : r === rk ? 50 + p * 50 : nx ? Math.max(0, (p - .5) * 100) : 0}%"></i></div><div class="nd">${md(r)}<span class="tp"><img src="${ic('trophy')}" alt="">${D.T[r].toLocaleString('en-US')}</span></div><div class="cl">${pl ? `<div class="un fx${ok ? '' : ' lk'}">${pl.map(([i, n]) => `<span><img src="${ic(i)}" alt="">${n}</span>`).join('')}</div>` : ''}${U ? `<div class="un${ok ? '' : ' lk'}" style="${V ? '' : `width:${uw}px`}"><div class="t">${ROLE[r].length > 2 && V ? ROLE[r].map(x => `<span style="font-size:14px">${x}</span>`).join('') : ROLE[r].join(V ? '<br>' : ' · ')}${ROLE[r].length > 2 && V ? '' : `<small>새 지후 ${U.length}</small>`}</div>${crowd(r, !ok, uw, V ? 62 : 84)}</div>` : ''}<div class="gs">${G.map(g => gift(g, r, ok)).join('')}</div></div></div>`; }).join('')}</div>`;
  const sv = R.querySelector('.sv'), t = sv.querySelector(`[data-r="${rk}"]`); requestAnimationFrame(() => { if (V) sv.scrollTop = t.offsetTop - sv.offsetTop - 40; else sv.scrollLeft = t.offsetLeft - 120; }); if (!V) sv.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sv.scrollLeft += e.deltaY / scale; e.preventDefault(); } }, { passive: false });
}

let scale = 1;
function draw(keep) {
  AN.forEach(a => a.cancel()); AN = []; const f = $('fit').getBoundingClientRect(), V = dev === 'mo'; W = V ? 412 : 1280; H = V ? cl(Math.round(W * f.height / Math.max(f.width, 1)), 732, 915) : 720; if (V && f.width > f.height) H = 915; scale = Math.min((f.width - 8) / W, (f.height - 4) / H);
  $('box').style.cssText = `width:${W * scale}px;height:${H * scale}px;margin:${-H * scale / 2}px 0 0 ${-W * scale / 2}px`; st = $('st'); st.innerHTML = ''; st.style.cssText = `width:${W}px;height:${H}px;transform:scale(${scale})`;
  if (sc !== 'all') part = sc; $('ft').className = part === 'road' ? 'off' : ''; if (part === 'road') { on = false; return road(); }
  part === 'up' ? sceneUp() : sceneUn(); if (!keep) { now = RD ? T9 : 0; on = !RD; last = 0; } seek(now);
}
function seek(t) { now = cl(t, 0, T9); AN.forEach(a => { a.currentTime = Math.min(now, T9 - .01); }); $('sk').value = now / T9 * 1000; }
function tick(t) { if (on) { const d = last ? Math.min(50, t - last) : 0; last = t; seek(now + d * (slow ? .25 : 1)); if (now >= T9) on = false; } else last = 0; requestAnimationFrame(tick); }
function next() { if (sc === 'all') { if (part === 'up' && D.K[rk]) part = 'un'; else part = 'road'; draw(); } }
function ui() { document.querySelectorAll('#dev button').forEach(b => { b.className = b.dataset.v === dev ? 'on' : ''; }); document.querySelectorAll('#sc button').forEach(b => { b.className = b.dataset.v === sc ? 'on' : ''; }); $('rk').innerHTML = RKS.map(r => `<button type="button" data-v="${r}" class="${r === rk ? 'on' : ''}"${sc === 'un' && !D.K[r] ? ' disabled' : ''} aria-label="랭크 ${r}">${r}</button>`).join(''); }
$('dev').onclick = e => { const v = e.target.dataset.v; if (v) { dev = v; ui(); draw(); } };
$('sc').onclick = e => { const v = e.target.dataset.v; if (v) { sc = v; part = v === 'all' ? 'up' : v; if (v === 'un' && !D.K[rk]) rk = 8; ui(); draw(); } };
$('rk').onclick = e => { const v = +e.target.dataset.v; if (v) { rk = v; if (sc === 'all') part = 'up'; ui(); draw(); } };
$('box').onclick = e => { if (part === 'road') { if (e.target.closest('.x') && sc === 'all') { part = 'up'; draw(); } return; } if (now < END) { seek(T9); on = false; return; } next(); };
$('play').onclick = () => { if (sc === 'all') part = 'up'; draw(); }; $('slow').onclick = () => { slow = !slow; $('slow').setAttribute('aria-pressed', slow); }; $('sk').oninput = () => { on = false; seek($('sk').value / 1000 * T9); };
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => draw(true), 120); });
window.__p = { set: (d, s, r, t) => { dev = d; sc = s; part = s === 'all' ? 'up' : s; rk = r; ui(); draw(); on = false; if (t != null && s !== 'road') seek(t); }, end: () => END };
ui(); draw(); requestAnimationFrame(tick);
}
