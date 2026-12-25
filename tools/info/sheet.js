// 인포그래픽 틀 (2026-12-25 확정 · 시안 https://claude.ai/artifact/8MjXWCLjs81UvcUx8cVnDn · 설명 docs/infographic/README.md)
// 흰 종이 + 큰 글씨 + 평평한 색. 글 높이를 화면에서 실제로 재고 장 (1080 × 1350) 을 나눈다 → tools/pn-shot.js · tools/tier-shot.js 가 찍는다
'use strict';
const H = 1350, OUT = document.getElementById('out'), LAB = document.getElementById('lab');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const lab = (node, w) => { LAB.innerHTML = ''; LAB.style.width = (w || 1080) + 'px'; LAB.appendChild(node); return node; };
const hOf = (node, w) => lab(node, w).getBoundingClientRect().height;
// 숫자 사이 간격: 이 글꼴은 1 의 양옆이 넓고 4 는 넘친다 → 보이는 틈이 같아지게 (양옆 여백 · em)
const SB = { '.': [.032, .032], '%': [.001, .001], '~': [.052, .051] };
[[-5, 605], [107, 424], [-1, 572], [-3, 567], [-19, 641], [6, 577], [7, 598], [11, 583], [-1, 601], [2, 593]].forEach(([l, r], i) => { SB[i] = [l / 900, (600 - r) / 900]; });
function nz(t, ls = 0, gap = .035) {
  let o = '', p = null;
  for (const c of String(t == null ? '' : t)) {
    if (SB[c] && SB[p]) { const d = gap - SB[p][1] - SB[c][0] - ls; o += Math.abs(d) > .012 ? `<span style="margin-left:${d.toFixed(3)}em">${c}</span>` : c; }
    else if (c === '1' && p === null) o += '<span style="margin-left:-.1em">1</span>';
    else if (p === '1' && c >= '가') o += `<span style="margin-left:-.11em">${c}</span>`;
    else o += esc(c);
    p = c;
  }
  return o;
}
const tri = (up, px, st = '') => `<svg aria-hidden="true" width="${px}" height="${Math.round(px * .86)}" viewBox="0 0 100 86" style="${st}"><path d="${up ? 'M50 0 100 86H0Z' : 'M0 0H100L50 86Z'}" fill="currentColor"/></svg>`;
const shrink = (node, max, min) => { let f = parseFloat(getComputedStyle(node).fontSize); while (f > min && node.scrollWidth > max) node.style.fontSize = (f -= 1) + 'px'; return f; }; /* 한 줄이 넘치면 글씨를 줄인다 */
const ver = v => String(v).replace(/^[Rv]/, '');
const NM = { event: '이벤트', char: '신규 지후', rework: '리워크', ult: '필살기', rank: 'S랭크', defense: '디펜스', system: '시스템', balance: '밸런스', fix: '버그 수정' };
const ORDER = ['event', 'char', 'rework', 'ult', 'rank', 'balance', 'defense', 'system', 'fix'];
let C = {}; /* 지후 { id: { n 이름, i 그림, o 큰 원본, c 시그니처 색 } } */
const nameOf = id => (C[id] || {}).n || id, imgOf = (id, big) => { const c = C[id] || {}; return (big && c.o) || c.i || ''; };
const loadImg = src => new Promise(r => { const m = new Image(); m.onload = () => r(m); m.onerror = () => r(null); m.src = src; });

function hsl(hex) { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - Math.abs(2 * l - 1)), l]; }
function band(col) { /* 신규 지후 색 면: 시그니처 색을 밝고 평평하게 · 무채색이면 검정 */
  const x = /^#[0-9a-f]{6}/i.test(col || '') ? hsl(col.slice(0, 7)) : [0, 0, 0]; if (x[1] < .15) return ['#0b0b0c', '#fff'];
  return [`hsl(${Math.round(x[0])} ${Math.round(Math.max(.8, Math.min(1, x[1])) * 100)}% ${x[0] > 200 && x[0] < 290 ? 72 : 66}%)`, '#0b0b0c'];
}
const page = cls => { const p = el(`<section class="pg ${cls || ''}"></section>`); OUT.appendChild(p); return p; };
const head = (t, r, mid) => `<div class="hd${mid ? ' mid' : ''}"><h2>${esc(t)}</h2><b>${r ? nz(r) : ''}</b></div>`;

// ── 표지 ──
async function bbox(src) { /* 그림에서 흰 여백을 뺀 자리 (0~1) */
  const m = await loadImg(src); if (!m) return null; const n = 200, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(m, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data; let l = n, t = n, r = 0, b = 0; for (let i = 0; i < n * n; i++) if (Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 228) { const X = i % n, Y = i / n | 0; if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; if (Y > b) b = Y; }
  return r > l ? { src, l: l / n, t: t / n, w: (r - l + 1) / n, h: (b - t + 1) / n } : null;
}
async function cover(n) {
  const V = ver(n.v), sec = k => n.sections.filter(s => s.k === k).flatMap(s => s.items || []), chars = sec('char').map(x => x.id).filter(id => C[id]);
  let hl = (n.hl || []).slice(), who = chars; if (!hl.length) hl = [{ t: n.title }];
  if (chars.length) { const i = hl.findIndex(x => /^신규 지후 \d+종/.test(x.t)); if (i > 0) hl.unshift(hl.splice(i, 1)[0]); else if (i < 0) hl.unshift({ t: `신규 지후 ${chars.length}종` }); }
  else who = [...new Set(['rework', 'ult', 'rank', 'balance'].flatMap(k => sec(k).map(x => x.id)))].filter(id => C[id]).slice(0, 4); /* 신규가 없는 날은 바뀐 지후들 */
  hl = hl.slice(0, 6); const F = (await Promise.all(who.slice(0, 10).map(id => bbox(imgOf(id, true))))).filter(Boolean);
  const p = page('cv'), one = !chars.length && hl[0].s;
  p.innerHTML = `<h1 style="font-size:466px">${nz(V, 0, .02)}</h1><div class="dt">RE : 지후배틀<br>${nz(n.date, -.015)}</div>
    <div class="bk${F.length ? '' : ' big'}"><h2 style="font-size:112px">${esc(hl[0].t)}</h2>${one ? `<p class="s1">${nz(hl[0].s, -.015)}</p>` : ''}<i class="sp"></i>${hl.slice(1).map(x => `<div class="hl"><b>${esc(x.t)}</b>${x.s ? `<span class="s">${nz(x.s, -.015)}</span>` : ''}</div>`).join('')}</div>`;
  const h1 = p.querySelector('h1'), bk = p.querySelector('.bk'), h2 = bk.querySelector('h2'); let f = 466; while (f > 200 && h1.getBoundingClientRect().width > 752) h1.style.fontSize = (f -= 4) + 'px'; h1.style.top = 71 - f * .111 + 'px';
  let g = F.length ? 112 : 168; h2.style.fontSize = g + 'px'; if (!F.length) while (g > 112 && h2.getBoundingClientRect().height > g * 1.3) h2.style.fontSize = (g -= 2) + 'px'; while (g > 76 && h2.getBoundingClientRect().height > g * 1.3) h2.style.fontSize = (g -= 2) + 'px'; /* 되도록 한 줄 · 아니면 두 줄 */
  const top0 = 71 + f * .8 + 34; if (!F.length) { bk.style.top = top0 + 20 + 'px'; return; }
  let T = H - bk.offsetHeight; const rows = F.length > 5 ? [F.slice(0, Math.ceil(F.length / 2)), F.slice(Math.ceil(F.length / 2))] : [F], area = T - top0, rh = area / rows.length;
  rows.forEach((R, ri) => { /* 한 줄: 폭을 꽉 채우고 발끝을 검은 면에 맞춘다 */
    const cap = Math.min(rh - 6, 440), base = T - (rows.length - 1 - ri) * rh, S = R.map(b => Math.min(cap / b.h, 470)), pad = 26, need = R.reduce((a, b, i) => a + b.w * S[i], 0), k = Math.min(1, (1080 - pad * 2 - (R.length - 1) * 6) / need), gapX = (1080 - pad * 2 - need * k) / Math.max(1, R.length); let x = pad + gapX / 2;
    R.forEach((b, i) => { const s = S[i] * k, flush = b.t + b.h > .985; p.insertBefore(el(`<img class="fig" alt="" src="${b.src}" style="width:${s}px;height:${s}px;left:${x - b.l * s}px;top:${base - (b.t + b.h) * s - (flush ? -2 : 10)}px">`), bk); x += b.w * s + gapX; });
  });
}

// ── 신규 지후 (한 장에 3~5명) ──
function charPages(items, V) {
  const n = items.length, k = Math.ceil(n / (n > 8 ? 5 : 4)), out = []; let at = 0; for (let i = 0; i < k; i++) { const c = Math.ceil((n - at) / (k - i)); out.push(items.slice(at, at + c)); at += c; }
  out.forEach(L => { const p = page(), bh = (H - 132) / L.length, sm = L.length > 3, im = Math.min(392, bh - 18), lw = Math.max(im + 26, sm ? 300 : 418);
    p.innerHTML = head(NM.char, V) + L.map(x => { const [bg, fg] = band((C[x.id] || {}).c), s = String(x.s || '').split(' · '); return `<div class="bd${sm ? ' sm' : ''}"><div class="l" style="width:${lw}px"><img alt="" src="${imgOf(x.id, true)}" style="width:${im}px;height:${im}px"></div><div class="r" style="background:${bg};color:${fg}"><p>${esc(s[0])}${s.length > 1 ? (bh > 260 ? '<br>' : ' · ') + nz(s.slice(1).join(' · '), -.015) : ''}</p><h2 style="font-size:${Math.min(138, bh * .42)}px">${esc(nameOf(x.id))}</h2></div></div>`; }).join('');
    p.querySelectorAll('.r h2').forEach(h => shrink(h, 1080 - lw - 80, 60));
  });
}

// ── 줄 (이벤트 · 리워크 · 필살기 · S랭크 · 디펜스 · 시스템 · 수정) ──
const TAG = { new: ['신규', ''], chg: ['변경', ''], up: ['상향', 'up'], dn: ['하향', 'dn'], rw: ['리워크', ''], fix: ['수정', ''] }, PIC = [118, 96, 78];
function rowEl(k, it, d) {
  const s = it.s ? `<span class="s">${nz(it.s, -.015)}</span>` : '';
  if (k === 'fix') return el(`<div class="rw fx"><div class="x"><b>${nz(it.t, -.015)}</b>${s}</div></div>`);
  if (it.id && C[it.id]) { const nm = nameOf(it.id), has = String(it.t).startsWith(nm); return el(`<div class="rw"><div class="p"><img alt="" src="${imgOf(it.id)}" width="${PIC[d]}" height="${PIC[d]}"></div><div class="x">${has ? '' : `<span class="w">${esc(nm)}</span>`}<b>${nz(it.t, -.015)}</b>${s}</div></div>`); }
  const [t, c] = TAG[it.tag] || TAG.chg; return el(`<div class="rw"><div class="t ${c}">${t}</div><div class="x"><b>${nz(it.t, -.015)}</b>${s}</div></div>`);
}

// ── 밸런스: 지후 한 명 = 그림 하나 + 바뀐 것마다 색 칸 ──
const BD = [{ st: 99, one: 136, gap: 28, pic: 120, nm: 28, k: 28, a: 30, z: 48 }, { st: 88, one: 116, gap: 20, pic: 104, nm: 27, k: 27, a: 29, z: 43 }, { st: 79, one: 100, gap: 13, pic: 92, nm: 26, k: 26, a: 28, z: 39 }];
const COLW = (1080 - 82 - 26) / 2;
function whoEl(x, d) {
  const q = BD[d], one = x.ch.length === 1, pw = one ? Math.min(q.pic, q.one - 30) : q.pic;
  const e = el(`<div class="wh"><div class="f"><img alt="" src="${imgOf(x.id)}" style="width:${pw}px;height:${pw}px"><b style="font-size:${q.nm}px">${esc(nameOf(x.id))}</b></div><div class="c">${x.ch.map(([s, k, v]) => { const m = String(v || '').split('→').map(t => t.trim()), two = m.length === 2;
    return `<div class="st${s === '-' ? ' dn' : ''}" style="min-height:${one ? q.one : q.st}px"><div class="k nw" style="font-size:${q.k}px">${nz(k, -.015)}</div><div class="v">${two ? `<i style="font-size:${q.a}px">${nz(m[0])}</i><u style="font-size:${q.a + 2}px">→</u>` : ''}<b style="font-size:${two ? q.z : q.z - 6}px">${nz(two ? m[1] : v)}</b>${tri(s !== '-', 27)}</div></div>`; }).join('')}</div></div>`);
  lab(e, COLW); shrink(e.querySelector('.f b'), 146, 20);
  e.querySelectorAll('.st').forEach(t => { const k = t.querySelector('.k'), v = t.querySelector('.v'), W = t.clientWidth - 36;
    if (shrink(k, W, 24) <= 24 && k.scrollWidth > W) { k.classList.remove('nw'); k.style.fontSize = '26px'; }
    const b = v.querySelector('b'), i = v.querySelector('i'); let z = parseFloat(b.style.fontSize), a = i ? parseFloat(i.style.fontSize) : 0; const over = () => v.scrollWidth > v.clientWidth + 1;
    while (over() && z > 36) { b.style.fontSize = (z -= 1) + 'px'; if (i && a > 26) i.style.fontSize = (a -= .5) + 'px'; }
    if (over()) { t.classList.add('wr'); b.before(' '); b.style.fontSize = '36px'; if (i) i.style.fontSize = '27px'; } }); /* 아주 긴 값은 두 줄로 */
  return e;
}
function split(W, n) { /* 순서 그대로 n 단으로 · 가장 긴 단이 가장 짧게 → [높이, 자르는 곳] */
  const m = {}; const go = (i, k) => { const key = i + ',' + k; if (m[key]) return m[key]; const sum = (a, b) => W.slice(a, b).reduce((x, y) => x + y, 0); if (k === 1 || i >= W.length) return m[key] = [sum(i), [W.length]];
    let r = null; for (let j = i + 1; j <= Math.max(i + 1, W.length - k + 1); j++) { const [h, c] = go(j, k - 1), t = Math.max(h, sum(i, j)); if (!r || t < r[0]) r = [t, [j, ...c]]; } return m[key] = r; };
  return go(0, n);
}

// ── 장 나누기 ──
const FOOT = 190, END = 34;
function layout(n, o) { /* o { dl 줄 촘촘함, db 밸런스 촘촘함, even 밸런스를 여러 장에 고르게 } → 장 목록 */
  const P = []; let cur = null; const open = () => { cur = { b: [], used: 0 }; P.push(cur); }, close = () => { cur = null; };
  for (const sec of n.secs) {
    if (sec.k === 'char') continue;
    if (sec.k === 'balance') {
      const g = BD[o.db].gap, W = sec.h[o.db].map(h => h + g); let at = 0; if (!cur) open();
      while (at < W.length) {
        const hd = cur.b.length ? 120 : 132, av = H - cur.used - hd - END + g, R = W.slice(at); if (cur.b.length && split(R, 2)[0] > av && (av < 420 || R[0] > av)) { open(); continue; }
        const all = split(R, 2);
        if (all[0] <= av) { cur.b.push({ k: 'bal', sec, L: cut(sec, at, all[1]), hd, h: all[0] - g, db: o.db }); cur.used += hd + all[0] - g; break; }
        if (o.even && !cur.b.length) { let k = 2; while (split(R, k * 2)[0] > H - 132 - END + g) k++; const [, c] = split(R, k * 2); let s = 0; for (let i = 0; i < k; i++) { const L = [[s, c[i * 2]], [c[i * 2], c[i * 2 + 1] || W.length]]; s = c[i * 2 + 1] || W.length; const h = Math.max(...L.map(([a, b]) => R.slice(a, b).reduce((x, y) => x + y, 0))) - g; if (i) open(); cur.b.push({ k: 'bal', sec, L: L.map(([a, b]) => [at + a, at + b]), hd: 132, h, db: o.db }); cur.used = 132 + h; } break; }
        let e = 1; while (e < R.length && split(R.slice(0, e + 1), 2)[0] <= av) e++;
        const c = split(R.slice(0, e), 2); cur.b.push({ k: 'bal', sec, L: cut(sec, at, c[1]), hd, h: c[0] - g, db: o.db }); cur.used += hd + c[0] - g; at += e; open();
      }
      continue;
    }
    const h = sec.h[o.dl]; let at = 0; if (!cur) open();
    while (at < h.length) {
      const hd = cur.b.length ? 120 : 132; let e = at, u = hd; while (e < h.length && cur.used + u + h[e] <= H - END) u += h[e++];
      if (cur.b.length && e < h.length && e - at < 2) { open(); continue; } if (e === at) e++;
      cur.b.push({ k: 'ls', sec, a: at, e, hd, h: u - hd, dl: o.dl }); cur.used += u; at = e; if (at < h.length) open();
    }
  }
  return P.filter(x => x.b.length);
}
const cut = (sec, at, c) => [[at, at + c[0]], [at + c[0], at + (c[1] == null ? c[0] : c[1])]];
function score(P, extra, cap) { const n = P.length + extra; let s = n * 1.2 + Math.max(0, n - cap) * 100; P.forEach((p, i) => { const last = i === P.length - 1, f = (p.used + (last ? FOOT : 0)) / H; if (f < .72) s += (.72 - f) * 9; }); return s; }
function draw(P, V) {
  P.forEach((q, qi) => {
    const last = qi === P.length - 1, free = H - q.used, ft = last ? (free >= FOOT + 16 ? FOOT : free >= 116 ? 100 : 0) : 0, p = page(), room = H - (ft ? ft + 14 : END) - q.used, G = q.b.map(b => b.k === 'ls' ? b.h * .5 : b.h * .22), sum = G.reduce((a, b) => a + b, 0), k = Math.min(1, room / sum); /* 남는 자리는 줄 · 칸이 나눠 가진다 (줄 1.5배 · 밸런스 1.22배까지) */
    q.b.forEach((b, i) => { const h = b.h + G[i] * k; p.appendChild(el(head(b.sec.title || NM[b.sec.k], i ? '' : V, i)));
      if (b.k === 'ls') { const w = el(`<div class="ls d${b.dl}"></div>`), hs = b.sec.h[b.dl]; b.sec.items.slice(b.a, b.e).forEach((it, j) => { const r = rowEl(b.sec.k, it, b.dl); r.style.height = hs[b.a + j] * h / b.h + 'px'; w.appendChild(r); }); p.appendChild(w); }
      else { const g = BD[b.db].gap, w = el(`<div class="bl" style="height:${h}px"></div>`); b.L.forEach(([a, e]) => { const c = el(`<div class="co" style="gap:${g}px"></div>`), L = b.sec.items.slice(a, e), hs = b.sec.h[b.db].slice(a, e), full = hs.reduce((x, y) => x + y, 0) + g * (L.length - 1); w.appendChild(c); L.forEach((x, j) => { const n = whoEl(x, b.db); n.style.flex = `${full > b.h * .8 ? hs[j] : 0} 0 ${hs[j]}px`; c.appendChild(n); }); }); p.appendChild(w); }
    });
    if (ft) p.appendChild(el(`<div class="ft" style="height:${ft}px"><b style="font-size:${ft > 120 ? 84 : 52}px">지후배틀</b><span style="font-size:${ft > 120 ? 44 : 34}px">jihoobattle.kr</span></div>`));
  });
}
async function ready() { await Promise.all([700, 800, 900].map(w => document.fonts.load(`${w} 40px Paperlogy`, '가1'))); await document.fonts.ready; }
const settle = () => Promise.all([...OUT.querySelectorAll('img')].map(m => m.complete ? 0 : new Promise(r => { m.onload = m.onerror = r; })));
async function patch(notes, chars, maxPages = 10) { // 패치노트 (버전 하나 또는 여러 개) → 장 수
  C = chars; OUT.innerHTML = ''; await ready(); const cap = Math.max(3, Math.floor(maxPages / notes.length)), info = [];
  for (const n of notes) {
    const V = ver(n.v); n.secs = (n.old ? n.sections : ORDER.map(k => ({ k, items: n.sections.filter(s => s.k === k).flatMap(s => s.items || []) }))).filter(s => s.items && s.items.length).map(s => Object.assign({}, s));
    for (const s of n.secs) { if (s.k === 'char') continue;
      if (s.k === 'balance') { const mx = s.items.length === 1 ? Math.max(2, Math.ceil(s.items[0].ch.length / 2)) : 6; s.items = s.items.flatMap(x => { const L = x.ch || [], k = Math.ceil(L.length / mx) || 1, c = Math.ceil(L.length / k); return Array.from({ length: k }, (_, i) => ({ id: x.id, ch: L.slice(i * c, i * c + c) })); }); s.h = [0, 1, 2].map(d => s.items.map(x => hOf(whoEl(x, d), COLW))); } /* 한 명에 너무 많으면 나눠 쌓는다 */
      else s.h = [0, 1, 2].map(d => s.items.map(it => { const w = el(`<div class="ls d${d}"></div>`); w.appendChild(rowEl(s.k, it, d)); return hOf(w); })); }
    await cover(n); const ch = n.secs.find(s => s.k === 'char'); if (ch) charPages(ch.items, V);
    const extra = OUT.children.length - info.reduce((a, b) => a + b.pages, 0); let best = null;
    for (const dl of [0, 1, 2]) for (const db of [0, 1, 2]) for (const even of [true, false]) { const P = layout(n, { dl, db, even }), s = score(P, extra, cap) + dl * .55 + db * .5; if (!best || s < best.s - 1e-6) best = { s, P, dl, db, even }; }
    draw(best.P, V); info.push({ v: n.v, pages: extra + best.P.length, dl: best.dl, db: best.db, fill: best.P.map(p => Math.round(p.used / H * 100)) });
  }
  LAB.innerHTML = ''; await settle(); return JSON.stringify({ pages: OUT.children.length, info, bad: check() });
}
function check() { /* 넘친 글 · 잘린 칸 찾기 */
  const bad = []; [...OUT.children].forEach((p, i) => { const r = p.getBoundingClientRect(), ft = p.querySelector('.ft'), bot = ft ? ft.getBoundingClientRect().top : r.bottom;
    p.querySelectorAll('.rw, .wh, .st, .bd, .ce, .bk').forEach(x => { const b = x.getBoundingClientRect(); if (b.bottom > bot + 1 && !x.closest('.cv')) bad.push(`${i + 1}장 아래로 넘침: ${x.textContent.trim().slice(0, 20)}`); if (x.scrollHeight > x.clientHeight + 4 && !x.matches('.ce, .bk, .bd')) bad.push(`${i + 1}장 칸 넘침: ${x.textContent.trim().slice(0, 20)}`); });
    p.querySelectorAll('b, .k, .v, .s, h2, .nm').forEach(x => { if (!x.textContent) return; const b = x.getBoundingClientRect(); if (b.right > r.right - 8 || b.left < r.left) bad.push(`${i + 1}장 옆으로 넘침: ${x.textContent.trim().slice(0, 20)}`); }); });
  OUT.querySelectorAll('.st .v').forEach(v => { const b = v.querySelector('b').getBoundingClientRect(), t = v.querySelector('svg').getBoundingClientRect(); if (b.right > t.left - 2 && b.bottom > t.top && b.top < t.bottom) bad.push('화살표와 겹침: ' + v.textContent.trim().slice(0, 24)); });
  return [...new Set(bad)].slice(0, 12);
}

// ── 티어표 (네 장 · 위아래로 이으면 한 장) ──
const TC = { 1: '#ff5a47', 2: '#a878ff', 3: '#4d9dff', 4: '#b9c0c8', 5: '#e0a468', 6: '#a07a63' }, RC = { common: '#b4b9c0', normal: '#b4b9c0', rare: '#4d9dff', epic: '#9a5cff', legend: '#ffb300' };
const MV = { up: ['▲', '#0a8f47'], up2: ['▲▲', '#0a8f47'], down: ['▼', '#df2f1c'], down2: ['▼▼', '#df2f1c'], new: ['NEW', '#0b0b0c'] };
async function tier(d, chars) {
  C = chars; OUT.innerHTML = ''; await ready(); const T = d.tiers.filter(t => t.ids.length), by = Object.fromEntries(T.map(t => [t.t, t])), known = [['1', '2'], ['3'], ['4'], ['5', '6']], rest = T.map(t => t.t).filter(t => !known.flat().includes(t));
  const PG = known.map(k => k.filter(t => by[t])).filter(k => k.length); if (rest.length) PG.push(rest);
  PG.forEach((ks, pi) => { const p = page(), first = !pi, last = pi === PG.length - 1; if (first) p.insertAdjacentHTML('beforeend', head(d.title || '지후 티어표', ver(d.version)));
    const foot = last ? el(`<div class="tn">숫자는 기대 승률 (50 = 평균) · 회색 승률은 티어가 자주 바뀌는 지후<br>${tri(1, 24)} ${tri(0, 24)} 는 지난 티어보다 오르거나 내린 지후 · 검은 칸은 토큰 (5 이상)</div>`) : null, av = H - (first ? 132 : 0) - (last ? hOf(foot.cloneNode(true)) : 0) - ks.length * 26;
    let col = 7, cw, w, rh; for (; col <= 12; col++) { cw = (1080 - 108 - 28) / col; const big = cw > 118, rows = ks.reduce((a, t) => a + Math.ceil(by[t].ids.length / col), 0); rh = av / rows; w = Math.min(cw - 6, rh - (big ? 80 : 69), 140); if (w >= Math.min(cw - 14, 128)) break; } col = Math.min(col, 12);
    const big = cw > 118; w = Math.floor(w); rh = Math.min(rh, w + 118);
    ks.forEach(t => { const L = by[t].ids, rows = Math.ceil(L.length / col), r = el(`<div class="tr" style="flex:${rows} 0 ${rows * rh}px"><div class="n0" style="background:${TC[t] || '#fff'}"><b>${esc(t)}</b>${L.length}명</div><div class="g" style="grid-template-columns:repeat(${col},minmax(0,1fr))"></div></div>`), g = r.querySelector('.g'); p.appendChild(r);
      L.forEach(x => { const m = MV[x.mv], nm = String(x.name).replace(/ 지후$/, ''); g.appendChild(el(`<div class="ce" style="height:${Math.floor(Math.min(rh, w + 84)) - (big ? 0 : 6)}px"><img alt="" src="${imgOf(x.id)}" width="${w}" height="${w}">${x.tok >= 5 ? `<div class="tk">${x.tok}</div>` : ''}<div class="b" style="width:${w - 8}px;background:${RC[x.rarity] || RC.common}"></div><div class="nm" style="font-size:${big ? 28 : 24}px;line-height:${big ? 31 : 27}px">${esc(nm)}</div><div class="r${x.unsure ? ' u' : ''}" style="font-size:${big ? 28 : 23}px">${x.wr == null ? '' : nz((+x.wr).toFixed(1), -.02, .02)}${m ? `<span class="m" style="color:${m[1]};margin-left:${big ? 5 : 3}px;font-size:${big ? 20 : 17}px">${m[0] === 'NEW' ? 'NEW' : [...m[0]].map(c => tri(c === '▲', big ? 17 : 13, 'margin-left:1px')).join('')}</span>` : ''}</div></div>`)); });
      g.querySelectorAll('.nm').forEach(e => shrink(e, cw - 5, 17)); });
    if (foot) p.appendChild(foot); });
  LAB.innerHTML = ''; await settle(); return JSON.stringify({ pages: OUT.children.length, bad: check() });
}
window.INFO = { patch, tier };
