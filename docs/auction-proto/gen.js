// 시안 만들기: node gen.js <local|pub>  → out/<local|pub>/*.dc.html
const fs = require('fs'), D = __dirname, mode = process.argv[2] || 'local';
const up = fs.readdirSync(D + '/up'), urls = mode === 'pub' ? JSON.parse(fs.readFileSync(D + '/urls.json', 'utf8')) : null;
const U = f => (urls ? urls[f] : '../../up/' + f), logic = fs.readFileSync(D + '/logic.js', 'utf8');
const LAY = {
  ph: { id: 'ph', W: 412, H: 915, ph: 414, py: 222, k: 1, gh: 176, lot: { 1: 176, 2: 156, 3: 122, 4: 92 }, lgap: 14, lx: 206, bg: 25, co: [[0.205, 0.79], [0.205, 0.21], [0.795, 0.21], [0.795, 0.79]], px: [55, 156, 257, 358], pw: 100, fy: 430, us: 52, rs: 146, cs: 94, cw: 88, rn: 6 },
  pc: { id: 'pc', W: 1280, H: 720, ph: 350, py: 152, k: 1.05, gh: 262, lot: { 1: 240, 2: 226, 3: 178, 4: 134 }, lgap: 20, lx: 360, bg: 40, co: [[0.17, 0.74], [0.17, 0.28], [0.83, 0.28], [0.83, 0.74]], px: [120, 330, 540, 750], pw: 180, fy: 320, us: 66, rs: 176, cs: 170, cw: 128, rn: 12 },
};
const ab = (x, y, w, h, m = '') => `position: absolute; left: ${x}px; top: ${y}px; ${w != null ? `width: ${w}px; ` : ''}${h != null ? `height: ${h}px; ` : ''}${m}`;
const OF = (v, hint, b) => `<sc-if value="{{ ${v} }}" hint-placeholder-val="{{ ${hint} }}">${b}</sc-if>`;
const FOR = (l, a, n, b) => `<sc-for list="{{ ${l} }}" as="${a}" hint-placeholder-count="${n}">${b}</sc-for>`;
// 부품
const corners = (s, c, o = 5, op = 1) => [['left', 'top', ''], ['right', 'top', 'scaleX(-1)'], ['left', 'bottom', 'scaleY(-1)'], ['right', 'bottom', 'scale(-1)']].map(([a, b, t]) => `<span class="j ${c}" style="position: absolute; ${a}: ${o}px; ${b}: ${o}px; width: ${s}px; height: ${s}px; opacity: ${op}; display: block;${t ? ` transform: ${t};` : ''} pointer-events: none"></span>`).join('');
const paper = (x, y, w, h, cs, m = '', b = '') => `<div class="pp" style="${ab(x, y, w, h, m)}"><span style="position: absolute; inset: 6px; border: 1px solid #b08a50; display: block; pointer-events: none"></span>${corners(cs, 'o_ci', 9)}${b}</div>`;
// 액자: F 크기 · 안쪽 비율 .158
const fr = (F, cl, bg, pad = 2) => { const b = Math.round(F * 0.15); return `<span style="position: absolute; inset: ${b}px; background: ${bg}; box-shadow: inset 0 3px 8px rgba(40,20,5,.55); display: block"></span><span class="j ${cl}" style="position: absolute; inset: ${b + pad}px; display: block"></span><span class="f_sq fx" style="position: absolute; inset: 0; display: block"></span>`; };

function tpl(L) {
  const P = L.id === 'ph', W = L.W, H = L.H, bt = L.py + L.ph, mid = W / 2;
  // 배경
  const lay = (cl, v, h, sz) => `<div class="${cl}" style="${ab(0, 0, W, h, `background-size: ${sz}; background-position: 50% 0; opacity: {{ bgs.${v} }}; transition: opacity .3s`)}"></div>`;
  const tw = P ? 146 : 170, th = P ? 38 : 44, ty = P ? 180 : 108;
  const [nx, ny, nw, nh] = P ? [14, 99, 240, 72] : [560, 24, 430, 82];
  const head = `
${lay('b_hall-' + L.id, 'hall', bt, '100% 100%')}${lay('b_wood-' + L.id, 'wood', bt, '100% auto')}${lay('b_red-' + L.id, 'red', bt, '100% auto')}${lay('b_mar-' + L.id, 'mar', bt, '100% auto')}${lay('b_ext-' + L.id, 'ext', H, '100% 100%')}${lay('d_hall-' + L.id, 'night', bt, '100% 100%')}
<div style="${ab(0, 0, W, P ? 190 : 170, 'mix-blend-mode: multiply; background: linear-gradient(90deg, #5e3016, #a86d3c 30%, #fff4e0 48%, #fff4e0 53%, #b98250 72%); -webkit-mask-image: linear-gradient(#000 45%, transparent); mask-image: linear-gradient(#000 45%, transparent)')}"></div>
<div style="${ab(P ? 18 : 44, P ? 15 : 24, null, null, 'z-index: 5')}">
<div style="font-size: ${P ? 15 : 19}px; line-height: 1.3; color: #ecc67c; font-weight: 700; text-shadow: 0 1px 4px #000">라운드 {{ rd }} / 4</div>
<h1 style="margin: 0; font-size: ${P ? 37 : 50}px; line-height: 1.25; color: #fdf4dc; font-weight: 900; white-space: nowrap; text-shadow: 0 2px 10px rgba(0,0,0,.7)">{{ head }}</h1>
</div>
<div style="${ab(P ? 246 : 1010, P ? 20 : -2, P ? 172 : 196, P ? 170 : 193, 'z-index: 4; pointer-events: none; animation: bob 3s ease-in-out infinite')}">
${OF('lit', true, '<div class="j t_0 w0" style="position: absolute; inset: 0"></div><div class="j t_1 w1" style="position: absolute; inset: 0; opacity: 0"></div><div class="j t_2 w2" style="position: absolute; inset: 0; opacity: 0"></div>')}${OF('dark', false, '<div class="j t_d" style="position: absolute; inset: 0"></div>')}
</div>
${OF('gav', false, `<div class="j p_gavel" style="${ab(P ? 176 : 1160, P ? 10 : 24, P ? 92 : 108, P ? 110 : 130, 'z-index: 9; transform-origin: 20% 90%; animation: gav .7s both')}"></div>`)}
<div class="pp" style="${ab(nx, ny, nw, nh, 'z-index: 6; transform: rotate(-1.2deg)')}"><span style="position: absolute; inset: 5px; border: 1px solid #b08a50; display: block"></span>
<div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${P ? 1 : 2}px">
<div style="font-size: ${P ? 19 : 24}px; line-height: 1.25; color: #7a0f1c; font-weight: 900; white-space: nowrap">{{ rt }}</div>
<div style="font-size: ${P ? 13.5 : 18}px; line-height: 1.35; color: #3a2415; font-weight: 700; white-space: nowrap; letter-spacing: -.3px">{{ rs }}</div>
</div>
<span class="j p_bolt" style="position: absolute; right: ${P ? -11 : -14}px; top: ${P ? -13 : -14}px; width: ${P ? 34 : 42}px; height: ${P ? 34 : 42}px; display: block; filter: drop-shadow(0 2px 3px rgba(0,0,0,.5))"></span></div>
<div style="${ab(mid - tw / 2, ty, tw, th, 'z-index: 7; box-sizing: border-box; background: linear-gradient(#1d1a36, #100e22); border: 1px solid #d9ab58; box-shadow: 0 0 0 3px #100e22, 0 0 0 4px #8a6428, 0 6px 14px rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; gap: 8px')}">
${OF('clk', true, '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9.5" fill="#fbf3df" stroke="#d9ab58" stroke-width="2"></circle><path d="M11 5.5V11L15 13.4" fill="none" stroke="#2a1a10" stroke-width="2" stroke-linecap="round"></path></svg>')}
<div style="font-weight: 900; font-size: ${P ? 24 : 28}px; line-height: 1; color: {{ tc }}; animation: {{ tan }}; white-space: nowrap">{{ tm }}</div>
</div>
<div style="position: absolute; left: 0; top: 0; width: ${W}px; height: ${bt}px; z-index: 1; pointer-events: none; background: #06050f; opacity: calc({{ dk }} * .5); transition: opacity .28s"></div>
${OF('hit', false, '<div style="position: absolute; inset: 0; z-index: 20; pointer-events: none; background: #fff0c8; opacity: 0; animation: flash .5s both"></div>')}`;

  // 경매: 유리 진열장
  const LY = P ? 40 : 46, LH = L.gh, ped = P ? 52 : 66, gH = LH - ped;
  const glass = `<svg width="100%" height="${gH}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none"><path d="M0 0H100V100H0Z" fill="#dfe8ff" fill-opacity=".07"></path><path d="M0 0L10 8H90L100 0Z" fill="#ffffff" fill-opacity=".22"></path><path d="M8 100L34 0H50L24 100Z" fill="#fff" fill-opacity=".10"></path><path d="M66 100L90 8V44L76 100Z" fill="#fff" fill-opacity=".07"></path><path d="M10 8V90M90 8V90M10 8H90M0 0L10 8M100 0L90 8" fill="none" stroke="#fff" stroke-opacity=".38" vector-effect="non-scaling-stroke"></path><path d="M0 100V0H100V100" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.5" vector-effect="non-scaling-stroke"></path></svg>`;
  const bx = P ? 24 : 716, bw = P ? 364 : 480, by = P ? 238 : 34, pill = P ? 56 : 74, yp = by + (P ? 25 : 40), yc = yp + pill + (P ? 9 : 20), yg = yc + (P ? 40 : 52) + (P ? 5 : 18);
  const rb = (fn, sign, side) => `<button type="button" class="rb" aria-label="${sign === '+' ? '5 올리기' : '5 내리기'}" onClick="{{ ${fn} }}" style="position: absolute; ${side}: ${P ? 8 : 20}px; top: ${P ? 2 : 4}px; width: ${pill - (P ? 4 : 8)}px; height: ${pill - (P ? 4 : 8)}px"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20${sign === '+' ? 'M12 4V20' : ''}" stroke="#2a1405" stroke-width="3.6" stroke-linecap="round"></path></svg></button>`;
  const auc = `
<svg width="${L.bg * 14 + 60}" height="34" viewBox="0 0 ${L.bg * 14 + 60} 34" aria-hidden="true" style="position: absolute; left: ${L.lx - L.bg * 7 - 30}px; top: 0; z-index: 5"><path d="M6 4Q${L.bg * 7 + 30} 18 ${L.bg * 14 + 54} 4" fill="none" stroke="#5d3d14" stroke-width="5" stroke-linecap="round"></path><path d="M6 3.4Q${L.bg * 7 + 30} 17.4 ${L.bg * 14 + 54} 3.4" fill="none" stroke="#e6bd6c" stroke-width="2" stroke-linecap="round"></path></svg>
${FOR('bulbs', 'b', 15, `<div style="position: absolute; left: {{ b.x }}px; top: {{ b.y }}px; width: 16px; height: 22px; z-index: 5"><span style="position: absolute; left: 4px; top: 0; width: 8px; height: 6px; background: linear-gradient(90deg, #7a5320, #f0cf85, #7a5320); display: block"></span><span style="position: absolute; left: 2px; top: 5px; width: 12px; height: 16px; border-radius: 50% 50% 50% 50% / 36% 36% 64% 64%; background: {{ b.bg }}; opacity: {{ b.k }}; box-shadow: {{ b.sh }}; transition: background .15s, box-shadow .15s; display: block"></span></div>`)}
${OF('rays', false, `<div style="${ab(L.lx - (P ? 206 : 330), LY - 20, P ? 412 : 660, LH + 40, 'z-index: 1; background: radial-gradient(closest-side, rgba(255,214,130,.62), rgba(255,190,90,.18) 62%, transparent); animation: glow 1.6s ease-in-out infinite')}"></div>`)}
${FOR('conf', 'o', 14, `<div style="position: absolute; left: ${L.lx}px; top: ${LY + LH / 2}px; z-index: 8; transform: rotate({{ o.r }}deg)"><span style="display: block; width: 8px; height: 13px; margin: -6px 0 0 -4px; background: {{ o.c }}; opacity: 0; animation: {{ o.an }}"></span></div>`)}
<div style="${ab(P ? 0 : 60, LY, P ? 412 : 600, LH, `display: flex; align-items: center; justify-content: center; gap: ${L.lgap}px; z-index: 6`)}">
${FOR('cards', 'c', 2, `<div style="position: relative; width: {{ c.w }}px; height: ${LH}px; animation: {{ c.an }}">
<div style="position: absolute; left: 8%; right: 8%; top: 0; height: ${gH}px; background: linear-gradient(rgba(255,240,205,.62), rgba(255,226,170,.16) 70%, rgba(255,226,170,.06)); clip-path: polygon(36% 0, 64% 0, 96% 100%, 4% 100%); filter: blur(4px)"></div>
<div style="position: absolute; left: 13%; right: 13%; top: ${gH - (P ? 17 : 24)}px; height: ${P ? 15 : 21}px; border-radius: 50%; background: rgba(8,4,8,.55); filter: blur(3px)"></div>
${OF('c.cl', true, `<div class="j {{ c.cl }}" style="position: absolute; left: 11%; right: 11%; top: ${P ? 14 : 20}px; height: ${gH - (P ? 22 : 31)}px; filter: drop-shadow(0 4px 5px rgba(20,8,2,.5)); transform: {{ c.tf }}; opacity: {{ c.op }}; transition: {{ c.tr }}; z-index: {{ c.zi }}"></div>`)}
${OF('c.hasq', false, `<div class="j p_cloth" style="position: absolute; left: 3%; right: 3%; top: ${P ? 9 : 13}px; height: ${gH - (P ? 11 : 16)}px; transform: {{ c.clt }}; opacity: {{ c.clo }}; transition: transform .5s cubic-bezier(.5,0,.8,.6), opacity .5s"></div>`)}
${glass}
${OF('c.lv', false, `<div style="position: absolute; opacity: {{ c.op }}; right: 7px; top: 9px; padding: 1px 7px 2px; background: #14122a; border: 1px solid #d9ab58; color: #ffe2a0; font-weight: 900; font-size: ${P ? 14 : 17}px; line-height: 1.25">{{ c.lt }}</div>`)}
<div style="position: absolute; left: -5px; right: -5px; top: ${gH}px; height: 6px; background: linear-gradient(#f6dc9c, #a87a34)"></div>
<div style="position: absolute; left: 0; right: 0; top: ${gH + 6}px; bottom: 0; background: linear-gradient(90deg, #0d0b1c, #252147 22%, #1b1836 70%, #0b0918); box-shadow: 0 10px 16px rgba(0,0,0,.5)"><div style="position: absolute; left: 5px; right: 5px; top: 4px; bottom: 4px; background: linear-gradient(#fbf3df, #e6d4ad); border-top: 3px solid {{ c.rc }}; display: flex; flex-direction: column; align-items: center; justify-content: center"><span style="font-size: ${P ? 12 : 14.5}px; line-height: 1.2; color: {{ c.rc }}; font-weight: 900">{{ c.tag }}</span><span style="font-size: ${P ? 15 : 19}px; line-height: 1.2; color: #24160c; font-weight: 900; white-space: nowrap; letter-spacing: -.4px">{{ c.name }}</span></div></div>
</div>`)}
</div>
${paper(P ? 12 : 696, P ? 226 : 14, P ? 388 : 520, P ? 184 : 306, P ? 50 : 78, 'z-index: 5; filter: {{ pdim }}; transition: filter .2s')}
<div style="${ab(bx, by, bw, null, `text-align: center; font-size: ${P ? 17 : 22}px; line-height: 1.2; color: #6b4a28; font-weight: 700; z-index: 6; white-space: nowrap`)}">{{ lab }}</div>
<div style="${ab(bx, yp, bw, pill, 'z-index: 6')}">
${OF('x.bid', true, rb('dn', '-', 'left') + rb('up', '+', 'right'))}
<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 9px; pointer-events: none"><span class="j i_coin" style="width: ${P ? 34 : 44}px; height: ${P ? 34 : 44}px; display: block"></span><span style="font-weight: 900; font-size: ${P ? 46 : 62}px; line-height: 1; color: #24130a; animation: {{ pan }}">{{ shown }}</span></div>
</div>
${OF('x.bid', true, `<div style="${ab(bx + (P ? 8 : 20), yc, bw - (P ? 16 : 40), P ? 40 : 52, `display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: ${P ? 7 : 10}px; z-index: 6`)}">${FOR('chips', 'h', 5, `<button type="button" class="cb" onClick="{{ h.go }}" style="font-size: ${P ? 18 : 22}px">{{ h.n }}</button>`)}</div>
<div style="${ab(bx, yg, bw, 26, `display: flex; align-items: center; justify-content: center; gap: 6px; font-size: ${P ? 16 : 20}px; color: #6b4a28; font-weight: 700; white-space: nowrap; z-index: 6`)}">내 골드 <span class="j i_coin" style="width: 21px; height: 21px; display: block"></span><b style="color: #24130a; font-weight: 900">{{ gold }}</b></div>`)}
${OF('x.sold', false, `<div style="${ab(bx, yc + (P ? 4 : 10), bw, null, `text-align: center; font-weight: 900; font-size: ${P ? 27 : 38}px; line-height: 1.25; color: {{ wc }}; z-index: 6`)}">{{ wn }}</div>`)}
${OF('stamp', false, `<div style="${ab(P ? 270 : 1046, P ? 284 : 128, P ? 126 : 164, P ? 126 : 164, 'z-index: 9; pointer-events: none; animation: stamp .28s both')}"><span class="j p_seal" style="position: absolute; inset: 0; display: block; filter: drop-shadow(0 6px 7px rgba(30,5,0,.5))"></span><span style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: ${P ? 35 : 45}px; color: #5c0812; text-shadow: 0 1.5px 0 #ef7a72, 0 -1px 0 #3a0208; transform: rotate(-9deg); white-space: nowrap">낙찰</span></div>`)}`;

  // 전장 (파밍 · 난투): 대리석 바닥
  const v = P ? 134 : 160, cx = W / 2, cy = L.ph / 2, us = L.us;
  const rug = L.co.map(([a, b], i) => { const w = P ? 152 : 250, h = P ? 116 : 124; return `<div class="b_rug${i}" style="${ab(Math.round(a * W - w / 2), Math.round(b * L.ph - h / 2), w, h, 'background-size: 100% 100%; box-shadow: 0 5px 12px rgba(0,0,0,.6)')}"></div>`; }).join('');
  const field = `<div style="position: absolute; inset: 0; z-index: 2">${rug}
${FOR('marks', 'm', 2, `<svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true" style="position: absolute; left: {{ m.x }}px; top: {{ m.y }}px"><path d="M4 4L26 22M25 3L5 23" stroke="{{ m.c }}" stroke-width="4" stroke-linecap="round" opacity=".75"></path></svg>`)}
${OF('x.farm', true, `<div style="${ab(cx - v / 2, cy - v / 2, v, v)}"><div style="position: absolute; left: 4px; right: 4px; bottom: -6px; height: 30px; border-radius: 50%; background: #000; opacity: .6; filter: blur(6px)"></div><div class="j p_vault" style="position: absolute; inset: 0; animation: shake .24s infinite"></div>${FOR('coins', 'o', 6, `<div style="position: absolute; left: 50%; top: 40%; transform: {{ o.f }}"><span class="j i_coin" style="display: block; width: 26px; height: 26px; opacity: 0; animation: {{ o.an }}"></span></div>`)}</div>`)}
${FOR('un', 'u', 16, `<div style="position: absolute; left: 0; top: 0; transform: translate({{ u.x }}px, {{ u.y }}px) scale({{ u.sc }}); opacity: {{ u.op }}; z-index: {{ u.z }}; width: ${us}px; height: ${us}px; transition: transform .12s linear, opacity .25s"><span style="position: absolute; left: 14%; right: 14%; bottom: -3px; height: 10px; border-radius: 50%; background: rgba(0,0,0,.45); display: block"></span><div class="j {{ u.cl }}" style="position: absolute; inset: 0; animation: {{ u.an }}"></div>${OF('u.bar', false, `<div style="position: absolute; left: 6px; right: 6px; top: -7px; height: 5px; background: #120d10; overflow: hidden; box-shadow: 0 0 0 1px #120d10"><div style="height: 100%; width: {{ u.hp }}%; background: {{ u.c }}"></div></div>`)}</div>`)}
${FOR('hits', 'n', 5, `<div style="font-weight: 900; position: absolute; left: {{ n.x }}px; top: {{ n.y }}px; transform: translateX(-50%); z-index: 900; font-size: ${P ? 20 : 25}px; color: #fff3cf; text-shadow: 0 0 4px #1c0c04, 0 2px 3px #1c0c04; animation: {{ n.an }}">{{ n.n }}</div>`)}
${OF('x.farm', true, `<div style="${ab(W / 2 - 38, P ? 374 : 312, 76, 27, 'z-index: 901; box-sizing: border-box; background: #14122a; border: 1px solid #d9ab58; color: #ffe2a0; font-weight: 700; font-size: 15px; display: flex; align-items: center; justify-content: center')}">2배속</div>`)}</div>`;

  // 뽑기: 붉은 벽의 액자
  const fw = L.rs - 18, fh = Math.round(fw * 320 / 260), ry = P ? 74 : 28, fb = Math.round(fw * 0.146);
  const roll = `<div style="${ab(mid - fw * 1.1, -10, fw * 2.2, ry + fh + 30, 'z-index: 2; background: linear-gradient(rgba(255,226,160,.5), rgba(255,200,120,.10) 80%, transparent); clip-path: polygon(36% 0, 64% 0, 100% 100%, 0 100%); pointer-events: none; filter: blur(8px)')}"></div>
<div style="${ab(0, ry - 14, W, fh + (P ? 76 : 84), 'overflow: hidden; z-index: 3; -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,.25), #000 34%, #000 66%, rgba(0,0,0,.25)); mask-image: linear-gradient(90deg, rgba(0,0,0,.25), #000 34%, #000 66%, rgba(0,0,0,.25))')}">
<div style="position: absolute; left: ${mid - fw / 2}px; top: 14px; transform: translateX({{ rx }}px); transition: transform {{ rd2 }}s cubic-bezier(.12,.62,.12,1)">
${FOR('list', 'm', 6, `<div style="position: absolute; left: {{ m.x }}px; top: 0; width: ${fw}px; height: ${fh}px"><span style="position: absolute; inset: 0; box-shadow: 0 10px 18px rgba(20,0,2,.65); display: block"></span><div style="position: absolute; inset: ${fb}px; background: radial-gradient(circle at 50% 30%, rgba(255,240,205,.5), rgba(255,240,205,0) 75%), {{ m.bg }}; box-shadow: inset 0 3px 9px rgba(20,8,2,.6)"><div class="j {{ m.cl }}" style="position: absolute; inset: 9%"></div><div style="font-weight: 900; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: ${P ? 38 : 52}px; color: #fbf3df; text-shadow: 0 2px 6px rgba(0,0,0,.5); white-space: nowrap">{{ m.tx }}</div></div><span class="f_pt fx" style="position: absolute; inset: 0; display: block"></span>
<div style="position: absolute; left: 50%; top: ${fh + 11}px; transform: translateX(-50%); padding: ${P ? '3px 12px 4px' : '4px 16px 6px'}; background: linear-gradient(#f3d696, #b98a42); box-shadow: 0 3px 5px rgba(0,0,0,.5); color: #2a1405; font-weight: 900; font-size: ${P ? 16 : 20}px; line-height: 1.3; white-space: nowrap">{{ m.n }}</div></div>`)}
</div></div>
<svg width="120" height="26" viewBox="0 0 120 26" aria-hidden="true" style="position: absolute; left: ${mid - 60}px; top: ${ry - 27}px; z-index: 4"><path d="M60 0V10" stroke="#8a6428" stroke-width="4"></path><rect x="14" y="9" width="92" height="11" rx="5.5" fill="#e6bd6c"></rect><rect x="14" y="15" width="92" height="5" rx="2.5" fill="#8a6428"></rect><rect x="22" y="20" width="76" height="3" rx="1.5" fill="#fff6d8"></rect></svg>
<div style="${ab(P ? 18 : mid - 270, P ? 330 : 286, P ? 376 : 540, P ? 62 : 48, `z-index: 5; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: ${P ? 8 : 12}px`)}">
${FOR('rw', 'w', 4, `<div class="pp" style="display: flex; flex-direction: ${P ? 'column' : 'row'}; align-items: center; justify-content: center; gap: ${P ? 0 : 10}px; font-size: 15px; font-weight: 700; color: #6b4a28; line-height: 1.3"><span>{{ w.n }}</span><span style="display: flex; align-items: center; gap: 4px; font-weight: 900; font-size: 20px; line-height: 1.2; color: #24130a"><span class="j i_coin" style="width: 20px; height: 20px; display: block"></span>{{ w.v }}</span></div>`)}
</div>`;

  // 야바위: 책상 위 괴도의 모자
  const cw = L.cw, ch = Math.round(cw * 0.86), ct = P ? 150 : 128;
  const cups = FOR('cups', 'q', 4, `<div style="position: absolute; left: 0; top: ${ct}px; width: ${cw}px; height: ${ch}px; transform: translateX({{ q.x }}px); transition: transform .1s linear">
<span style="position: absolute; left: 2%; right: 2%; bottom: -5px; height: 26%; border-radius: 50%; background: #120300; opacity: {{ q.shw }}; filter: blur(5px); display: block"></span>
${OF('q.has', false, `<div class="j j_minifire" style="position: absolute; left: 14%; right: 14%; top: 14%; bottom: 2%"></div>`)}
<button type="button" aria-label="{{ q.nm }}" onClick="{{ q.go }}" disabled="{{ q.dis }}" style="position: absolute; inset: 0; padding: 0; border: 0; background: none; cursor: {{ q.cur }}; transform: {{ q.up }}; transition: transform .25s cubic-bezier(.3,1.5,.5,1)"><span class="j p_hat" style="position: absolute; inset: 0; display: block"></span></button>
<div style="position: absolute; left: -10px; right: -10px; top: ${ch + (P ? 22 : 18)}px; display: flex; justify-content: center; gap: 3px">${FOR('q.who', 'w', 1, `<span style="width: ${P ? 44 : 56}px; height: ${P ? 44 : 56}px; position: relative; display: block">${fr(P ? 44 : 56, '{{ w.cl }}', '{{ w.b }}', 0)}</span>`)}</div>
</div>`);

  // 준비 시간: 책상 위 도록 카드
  const iw = P ? 120 : 168, ih = P ? 158 : 190, iy = P ? 62 : 30;
  const prep = `<div style="${ab(0, iy, W, ih, `z-index: 2; display: flex; justify-content: center; gap: ${P ? 10 : 24}px`)}">
${FOR('its', 'i', 3, `<button type="button" onClick="{{ i.go }}" style="position: relative; width: ${iw}px; height: ${ih}px; box-sizing: border-box; padding: 0; border: 2px solid {{ i.bd }}; background: linear-gradient(#fbf3df, #e6d4ad); cursor: pointer; font: inherit; transform: {{ i.tf }}; transition: transform .18s cubic-bezier(.3,1.6,.5,1); box-shadow: {{ i.sh }}"><span style="position: absolute; inset: 4px; border: 1px solid #c4a36a; display: block"></span><span style="position: absolute; left: 10px; right: 10px; top: 10px; bottom: ${P ? 43 : 53}px; background: radial-gradient(circle at 50% 35%, #2c2850, #100e22); display: block"></span><span class="j {{ i.cl }}" style="position: absolute; left: 20px; right: 20px; top: 16px; bottom: ${P ? 49 : 59}px; display: block"></span><span style="position: absolute; left: 0; right: 0; bottom: ${P ? 12 : 14}px; color: #24130a; font-weight: 900; font-size: ${P ? 15.5 : 20}px; line-height: 1.3; text-align: center; white-space: nowrap; letter-spacing: -.4px">{{ i.n }}</span></button>`)}
</div>
<div style="${ab(P ? 16 : mid - 280, iy + ih + (P ? 26 : 14), P ? 380 : 560, null, `text-align: center; font-weight: 700; font-size: ${P ? 17 : 21}px; line-height: 1.4; color: #fdf0d2; text-shadow: 0 1px 5px #1c0500, 0 0 10px #1c0500`)}">{{ eff }}</div>
${OF('tgt', false, `<div style="${ab(P ? 96 : mid - 120, iy + ih + (P ? 66 : 54), P ? 220 : 240, 44, `background: #7a0f1c; border: 1px solid #e2b766; box-sizing: border-box; box-shadow: 0 5px 10px rgba(0,0,0,.45); color: #fdf0d2; font-weight: 900; font-size: ${P ? 18 : 20}px; display: flex; align-items: center; justify-content: center; gap: 8px`)}">상대를 고르세요<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2V15M3 9L9 15L15 9" stroke="#f3d696" stroke-width="2.5" fill="none"></path></svg></div>`)}
${OF('usable', false, `<button type="button" class="yb" onClick="{{ use }}" style="${ab(P ? 126 : mid - 95, iy + ih + (P ? 64 : 52), P ? 160 : 190, 50, 'font-size: 22px')}">사용</button>`)}`;

  // 결과: 밤의 박물관 앞
  const F1 = P ? 168 : 226, F1h = Math.round(F1 * 320 / 260), b1 = Math.round(F1 * 0.146), F2 = P ? 92 : 134;
  const plate = (n, d, w, big) => `<div class="pp" style="width: ${w}px; margin: 0 auto; box-sizing: border-box; padding: ${big ? '6px 0 8px' : '4px 0 5px'}; text-align: center"><div style="font-weight: 900; font-size: ${big ? (P ? 21 : 27) : P ? 15 : 20}px; line-height: 1.25; color: #24130a; white-space: nowrap">${n}</div><div style="display: flex; align-items: center; justify-content: center; gap: 4px; font-weight: 900; font-size: ${big ? (P ? 19 : 24) : P ? 16 : 20}px; line-height: 1.25; color: #6b4a28"><span class="j i_gem" style="width: ${big ? 24 : 19}px; height: ${big ? 24 : 19}px; display: block"></span>${d}</div></div>`;
  const over = `${FOR('top', 'r', 1, `<div style="${ab(P ? 206 - 100 : 190, P ? 12 : 6, P ? 200 : 270, null, 'z-index: 3; animation: {{ r.an }}')}"><div style="position: relative; width: ${F1}px; height: ${F1h}px; margin: 0 auto 8px"><span style="position: absolute; inset: 0; box-shadow: 0 0 50px 14px rgba(255,205,120,.45), 0 14px 24px rgba(0,0,0,.6); display: block"></span><span style="position: absolute; inset: ${b1}px; background: radial-gradient(circle at 50% 35%, #fff3d6, {{ r.b }}); box-shadow: inset 0 4px 10px rgba(40,20,5,.5); display: block"></span><span class="j {{ r.cl }}" style="position: absolute; inset: ${b1 + 6}px; display: block"></span><span class="f_pt fx" style="position: absolute; inset: 0; display: block"></span><span style="position: absolute; left: 50%; bottom: ${P ? -5 : -4}px; transform: translateX(-50%); padding: 1px 14px 3px; background: linear-gradient(#ffe9ad, #c8953f); box-shadow: 0 3px 6px rgba(0,0,0,.5); color: #2a1405; font-weight: 900; font-size: ${P ? 18 : 24}px; line-height: 1.3; white-space: nowrap">{{ r.r }}</span></div>${plate('{{ r.name }}', '{{ r.d }}', P ? 150 : 200, true)}</div>`)}
<div style="${ab(P ? 14 : 540, P ? 306 : 78, P ? 384 : 600, null, `z-index: 3; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: ${P ? 8 : 20}px`)}">
${FOR('rest', 'r', 3, `<div style="animation: {{ r.an }}"><div style="position: relative; width: ${F2}px; height: ${F2}px; margin: 0 auto 8px; box-shadow: 0 8px 14px rgba(0,0,0,.6)">${fr(F2, '{{ r.cl }}', '{{ r.b }}')}<span style="position: absolute; left: 50%; bottom: -4px; transform: translateX(-50%); padding: 0 9px 1px; background: linear-gradient(#e9dfc8, #a89870); color: #2a1405; font-weight: 900; font-size: ${P ? 13 : 17}px; line-height: 1.35; white-space: nowrap">{{ r.r }}</span></div>${plate('{{ r.name }}', '{{ r.d }}', P ? 104 : 144)}</div>`)}
</div>`;

  // 아래: 남색 벽에 걸린 네 액자
  const F = P ? 94 : 108, bb = P ? 46 : 46, ay = P ? 66 : 58, fx = (L.pw - F) / 2, lb = Math.round(F * 0.15);
  const env = `<span style="position: relative; width: ${P ? 62 : 66}px; height: ${P ? 43 : 46}px; display: block; filter: {{ p.fl }}"><svg width="100%" height="100%" viewBox="0 0 62 43" aria-hidden="true" style="position: absolute; inset: 0"><rect x=".5" y=".5" width="61" height="42" fill="#f3e6c8" stroke="#a88650"></rect><path d="M1 42L25 20M61 42L37 20" stroke="#b99a66" fill="none"></path><path d="M.5 .5L31 26L61.5 .5Z" fill="#fbf3df" stroke="#a88650" stroke-linejoin="round"></path></svg><span class="j {{ p.wx }}" style="position: absolute; left: 50%; top: 50%; width: 26px; height: 26px; margin: -11px 0 0 -13px; display: block"></span></span>`;
  const players = `<div class="b_nv-${L.id}" style="${ab(0, bt, W, H - bt, 'background-size: 100% 100%; background-color: #0c0b1b; z-index: 2')}"></div><div style="${ab(0, bt - 4, W, 9, 'z-index: 3; background: linear-gradient(#4a2f0e, #f3d696 28%, #b98a42 55%, #5d3d14 82%, #1c1005); box-shadow: 0 5px 10px rgba(0,0,0,.55)')}"></div>
${FOR('ps', 'p', 4, `<div style="position: absolute; left: {{ p.x }}px; top: ${bt + 6}px; width: ${L.pw}px; height: ${P ? 202 : 208}px; z-index: 5">
${OF('p.beam', false, `<div style="position: absolute; left: ${(L.pw - F) / 2 - 14}px; top: 0; width: ${F + 28}px; height: ${ay + F + 8}px; background: linear-gradient(rgba(255,236,190,.75), rgba(255,226,160,.12)); clip-path: polygon(38% 0, 62% 0, 96% 100%, 4% 100%); filter: blur(5px); animation: flash2 .25s both"></div>`)}
${OF('p.show', true, `<div style="position: absolute; left: 0; right: 0; top: ${P ? 13 : 6}px; height: ${bb}px; display: flex; justify-content: center; z-index: 2; transform: scale({{ p.sc }}); transform-origin: 50% 100%; transition: transform .2s cubic-bezier(.3,1.7,.5,1)">${OF('p.hand', false, env)}${OF('p.pad', true, `<div style="position: relative; min-width: ${P ? 58 : 66}px; height: ${bb - 4}px; animation: {{ p.an }}; transform-origin: 50% 110%"><span style="position: absolute; left: 50%; top: 88%; width: 7px; height: 20px; margin-left: -3.5px; background: linear-gradient(90deg, #5a2c10, #b06a34, #4a230c); display: block"></span><div style="position: relative; height: 100%; box-sizing: border-box; padding: 0 9px 2px; border: 3px solid {{ p.c }}; border-radius: 7px; background: {{ p.bg }}; box-shadow: 0 4px 8px rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; gap: 3px; font-weight: 900; font-size: ${P ? 23 : 25}px; line-height: 1; color: {{ p.fg }}; white-space: nowrap">${OF('p.coin', false, '<span class="j i_coin" style="width: 20px; height: 20px; display: block"></span>')}{{ p.tx }}</div></div>`)}</div>`)}
${OF('p.tg', false, `<div style="position: absolute; left: 0; right: 0; top: ${P ? 22 : 14}px; text-align: center; animation: bob .7s ease-in-out infinite; z-index: 2"><svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 3V28M5 18L15 29L25 18" stroke="#ffe2a0" stroke-width="4" fill="none"></path></svg></div>`)}
<div style="position: absolute; left: ${fx}px; top: ${ay}px; width: ${F}px; height: ${F}px; opacity: {{ p.op }}; filter: {{ p.gs }}; transition: filter .16s; animation: {{ p.av }}"><span style="position: absolute; inset: 2px; box-shadow: 0 7px 12px rgba(0,0,0,.65); display: block"></span>${fr(F, '{{ p.cl }}', '{{ p.b }}')}<span style="position: absolute; left: ${lb}px; right: ${lb}px; bottom: ${lb}px; height: 5px; background: {{ p.c }}; display: block"></span></div>
${OF('p.eyes', false, `<div style="position: absolute; left: ${fx + F * 0.34}px; top: ${ay + F * 0.42}px; width: ${F * 0.32}px; display: flex; justify-content: space-between; animation: blink 2.6s {{ p.ed }}s infinite"><span class="ey"></span><span class="ey"></span></div>`)}
<div style="position: absolute; left: -4px; right: -4px; top: ${ay + F + 2}px; text-align: center; font-weight: 900; font-size: ${P ? 16 : 18}px; line-height: 1.3; color: {{ p.nc }}; white-space: nowrap; text-shadow: 0 1px 4px #000">{{ p.name }}</div>
<div style="position: absolute; left: -4px; right: -4px; top: ${ay + F + (P ? 22 : 25)}px; text-align: center; font-weight: 500; font-size: ${P ? 12.5 : 14.5}px; line-height: 1.3; color: #b9b2c8; white-space: pre; letter-spacing: -.3px">{{ p.sub }}</div>
${OF('p.tg', false, `<button type="button" aria-label="{{ p.name }} 고르기" onClick="{{ p.go }}" style="position: absolute; inset: 0; z-index: 3; border: 0; background: none; cursor: pointer"></button>`)}
</div>`)}`;
  const fc = P ? 38 : 52;
  const face = FOR('mine', 'm', 4, `<span style="position: relative; flex: none; width: ${fc}px; height: ${fc}px; box-sizing: border-box; background: linear-gradient(#fbf3df, #dcc89c); border: 1px solid #d9ab58; display: block"><span class="j {{ m.cl }}" style="position: absolute; inset: 2px; display: block"></span>${OF('m.up', false, `<span style="position: absolute; right: -3px; bottom: -4px; padding: 0 4px 1px; background: #14122a; border: 1px solid #d9ab58; color: #ffe2a0; font-weight: 900; font-size: 11.5px; line-height: 1.2">{{ m.lv }}</span>`)}</span>`);
  const itm = FOR('myit', 'm', 2, `<span style="flex: none; width: ${P ? 29 : fc}px; height: ${P ? 34 : fc}px; position: relative; display: block${P ? '' : '; box-sizing: border-box; border: 1px solid #5a5478; background: #1d1a36'}"><span class="j {{ m.cl }}" style="position: absolute; inset: ${P ? 0 : 5}px; display: block"></span></span>`);
  const tray = 'box-sizing: border-box; background: rgba(8,7,20,.72); border: 1px solid #8a6428; z-index: 5; ';
  const roster = P
    ? `<div style="${ab(12, 850, 388, 56, tray + 'display: flex; align-items: center; gap: 5px; padding: 0 8px')}">${face}<span style="flex: 1"></span>${itm}</div>`
    : `<div style="${ab(884, 524, 372, 180, tray + 'padding: 9px 14px')}"><div style="font-weight: 700; font-size: 16px; color: #ecc67c; line-height: 1.3; margin-bottom: 8px">내 지후와 아이템</div><div style="display: flex; flex-wrap: wrap; gap: 9px 6px">${face}${itm}</div></div>`;
  const end = P
    ? `<div style="${ab(0, 706, 412, 60, 'z-index: 5; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 700; font-size: 18px; color: #f4ead2; text-shadow: 0 1px 6px #000')}">받은 보상<span class="j i_gem" style="width: 46px; height: 46px; display: block"></span><span style="font-weight: 900; font-size: 46px; line-height: 1; color: #fff6dc">200</span></div><div style="${ab(20, 816, 372, 62, 'z-index: 5; display: grid; grid-template-columns: 1fr 1.6fr; gap: 12px')}"><button type="button" class="gb" style="font-size: 20px">나가기</button><button type="button" class="yb" style="font-size: 24px">다시 하기</button></div>`
    : `<div style="${ab(190, 604, 440, 72, 'z-index: 5; display: flex; align-items: center; gap: 14px; font-weight: 700; font-size: 23px; color: #f4ead2; text-shadow: 0 1px 6px #000')}">받은 보상<span class="j i_gem" style="width: 58px; height: 58px; display: block"></span><span style="font-weight: 900; font-size: 60px; line-height: 1; color: #fff6dc">200</span></div><div style="${ab(700, 606, 440, 68, 'z-index: 5; display: grid; grid-template-columns: 1fr 1.5fr; gap: 16px')}"><button type="button" class="gb" style="font-size: 23px">나가기</button><button type="button" class="yb" style="font-size: 27px">다시 하기</button></div>`;
  return `<div class="rt {{ cls }}" style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background-color: #0b0a18; font-family: 'Noto Serif KR', 'Nanum Myeongjo', serif; color: #f4ead2; user-select: none">
${head}
<div style="${ab(0, L.py, W, L.ph)}">
${OF('x.auc', true, auc)}
${OF('x.field', false, field)}
${OF('x.roll', false, roll)}
${OF('x.cups', false, cups)}
${OF('x.prep', false, prep)}
${OF('x.over', false, over)}
</div>
${OF('x.ps', true, players + roster)}
${OF('x.over', false, end)}
</div>`;
}

const css = `body{margin:0}
.j{background:center/contain no-repeat}.fx{background-size:100% 100%;background-repeat:no-repeat}
${up.filter(f => /^[jpitbdofs]_/.test(f)).map(f => `.${f.replace(/\.\w+$/, '')}{background-image:url(${U(f)})}`).join('')}
.pp{background:linear-gradient(168deg,#fdf6e4,#f1e3c2 62%,#e2cf a5);box-shadow:0 7px 16px rgba(10,3,0,.5),0 0 0 1px #8a6a3c}
.ey{width:9px;height:11px;border-radius:50%;background:#fff3cf;box-shadow:0 0 7px 2px rgba(255,220,140,.7);display:block}
.w0{animation:fr0 1.08s steps(1) infinite}.w1{animation:fr1 1.08s steps(1) infinite}.w2{animation:fr2 1.08s steps(1) infinite}
.rb,.cb,.yb,.gb{font-family:inherit;font-weight:900;cursor:pointer;padding:0;box-sizing:border-box}
.rb{border-radius:50%;border:1px solid #7a5320;background:radial-gradient(circle at 36% 28%,#ffeebc,#e3b45c 52%,#a87432);box-shadow:0 3px 6px rgba(50,22,0,.45),inset 0 0 0 3px rgba(255,240,196,.35);display:flex;align-items:center;justify-content:center}
.cb{border:1px solid #9a7238;background:linear-gradient(#fffaf0,#ead8b0);color:#3a1d0c;box-shadow:0 2px 4px rgba(50,22,0,.3)}
.yb{border:1px solid #fff0c0;background:linear-gradient(#ffe9ad,#dca94e 58%,#b07c34);color:#2a1405;box-shadow:0 0 0 2px #6b4718,0 6px 14px rgba(0,0,0,.5)}
.gb{border:1px solid #d9ab58;background:rgba(18,16,38,.9);color:#f4ead2;box-shadow:0 6px 14px rgba(0,0,0,.5)}
.rb:active,.cb:active,.yb:active,.gb:active{transform:translateY(2px)}
${['A', 'B'].map(n => `@keyframes pop${n}{0%{transform:translateY(16px) scale(.8)}55%{transform:translateY(-3px) scale(1.08)}100%{transform:none}}@keyframes num${n}{0%{transform:translateY(9px) scale(.85)}100%{transform:none}}@keyframes drop${n}{0%{transform:translateY(-26px);opacity:0}100%{transform:none;opacity:1}}`).join('')}
@keyframes bob{50%{transform:translateY(-4px)}}@keyframes glow{50%{opacity:.7}}@keyframes wob{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}@keyframes tick{0%{transform:scale(1.28)}30%{transform:scale(1)}}
@keyframes gav{0%{transform:rotate(-46deg);opacity:0}25%{opacity:1;transform:rotate(-52deg)}55%{transform:rotate(22deg)}70%{transform:rotate(4deg)}100%{transform:rotate(12deg)}}
@keyframes shake{0%,100%{transform:translate(-2px,1px) rotate(-1deg)}50%{transform:translate(2px,-1px) rotate(1.2deg)}}@keyframes jabR{0%,100%{transform:none}45%{transform:translateX(11px) rotate(9deg)}}@keyframes jabL{0%,100%{transform:none}45%{transform:translateX(-11px) rotate(-9deg)}}
@keyframes rise{0%{transform:translate(-50%,14px) scale(.7);opacity:0}20%{opacity:1;transform:translate(-50%,0) scale(1.1)}100%{transform:translate(-50%,-26px);opacity:0}}
@keyframes coin0{0%{opacity:1;transform:translate(0,0)}40%{transform:translate(38px,-62px)}100%{transform:translate(74px,34px);opacity:0}}@keyframes coin1{0%{opacity:1;transform:translate(0,0)}40%{transform:translate(20px,-80px)}100%{transform:translate(44px,48px);opacity:0}}@keyframes coin2{0%{opacity:1;transform:translate(0,0)}40%{transform:translate(56px,-40px)}100%{transform:translate(100px,20px);opacity:0}}
@keyframes flash{0%{opacity:.7}100%{opacity:0}}@keyframes stamp{0%{transform:scale(2.4);opacity:0}70%{transform:scale(.93);opacity:1}100%{transform:scale(1);opacity:1}}@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes conf0{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-230px) rotate(300deg)}}@keyframes conf1{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-170px) rotate(-260deg)}}@keyframes conf2{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-280px) rotate(420deg)}}
@keyframes flash2{0%{opacity:0}40%{opacity:1}60%{opacity:.4}100%{opacity:1}}@keyframes fr0{0%{opacity:1}33.4%{opacity:0}100%{opacity:0}}@keyframes fr1{0%{opacity:0}33.4%{opacity:1}66.7%{opacity:0}100%{opacity:0}}@keyframes fr2{0%{opacity:0}66.7%{opacity:1}100%{opacity:1}}
@keyframes inL{0%{transform:translateY(24px);opacity:0}100%{transform:none;opacity:1}}
.still *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.rt *{animation:none!important;transition:none!important}}`.replace('#e2cf a5', '#e2cfa5');

const O = `${D}/out/${mode}${mode === 'pub' ? '/project' : ''}`; fs.mkdirSync(O, { recursive: true });
function page(file, L, start, title) {
  const props = { $preview: { width: L.W, height: L.H } }; if (start.at == null) props.scene = { editor: 'enum', default: 'auc1', options: ['auc1', 'sold1', 'auc2', 'prep', 'farm', 'roll', 'cups', 'dm', 'over'], section: '장면' };
  fs.writeFileSync(`${O}/${file}.dc.html`, `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700;900&display=swap">
<style>
${css}
</style>
</helmet>
${tpl(L)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${JSON.stringify(props)}'>
const START = ${JSON.stringify(start)}, LAY = ${JSON.stringify(L)};
${logic}
</script>
</body>
</html>
`);
}
const ST = [['1', 'auc1', 9.6, '공개 입찰'], ['2', 'auc1', 13.2, '비공개 입찰'], ['3', 'sold1', 1.2, '한 명씩 공개'], ['4', 'sold1', 2.6, '낙찰'], ['5', 'prep', 2.2, '준비 시간'], ['6', 'farm', 8, '파밍'], ['7', 'roll', 3.4, '미니게임 뽑기'], ['8', 'cups', 11.4, '야바위'], ['9', 'dm', 7.4, '데스매치'], ['10', 'over', 3, '결과']];
page('Main', LAY.ph, { scene: '', at: null }, '경매 모드 폰'); page('Pc', LAY.pc, { scene: '', at: null }, '경매 모드 PC');
for (const [n, s, at, t] of ST) { page('Ph' + n, LAY.ph, { scene: s, at }, '폰 ' + t); page('Pc' + n, LAY.pc, { scene: s, at }, 'PC ' + t); }
fs.writeFileSync(D + '/st.json', JSON.stringify(ST));
if (mode === 'local') fs.copyFileSync(D + '/shim.js', O + '/support.js');
console.log(mode, fs.readdirSync(O).length, fs.statSync(O + '/Main.dc.html').size);
