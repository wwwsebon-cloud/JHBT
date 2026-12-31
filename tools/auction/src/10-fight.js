// ═════════ 경매 모드 (지후배틀1 이식 · 설계 docs/superpowers/specs/2026-12-30-auction-mode-design.md) ═════════
// 이 구간은 tools/auction/src/ 의 파일을 tools/auction/build.py 가 넣은 것 → 여기서 고치지 말고 src 를 고친다
var AUM_GO = 1; /* 공개 스위치 */
const AUM_C = {
  MAP: [960, 960], GOLD: 100, UNIT: 'gun', ROUNDS: 4, AUCS: [2, 2, 2, 4], BID: 5, SEC: 15, OPEN: 10, SOLD: 5000,
  FARM_SEC: 15, FARM_X: 2, FARM_PER: 400, FARM_G: 5, FARM_CAP: 150, FARM_CR: 0.05, FARM_CX: 5, FARM_IMM: 10000, /* 때린 피해 FARM_PER 마다 5골드 · 한 방이 FARM_IMM 을 넘으면 무효 (즉사 · 체력 비례) */
  PREP: 8, DM_PREP: 10, DM_SEC: 100, MAXLV: 5, MG_G: [40, 30, 20, 10], BJ: 10000, DIA: [200, 100, 50, 10], DAY: 300
};
const AUM_NO = new Set(['slot', 'nuke', 'loan', 'taxj']); /* 안 나오는 지후: 혼자 판을 끝내거나 토큰을 다룬다 */
// ── 전투: 전장을 만들고 결과만 돌려준다 (경매는 모른다) ──
function ffVault(src, t, d, o) { /* 금고가 맞음: 소환체 · 지속 피해도 주인 진영 몫 */
  const X = S.ffX; S.lastDmgAt = S.time; if (!src || !X || !(src.side in X.dmg)) return 0;
  if (d > AUM_C.FARM_IMM) { if (!o.dot) dmgNum(t, '무효', { crit: true }); return 0; }
  const cr = rng() < AUM_C.FARM_CR, v = Math.round(d * (cr ? AUM_C.FARM_CX : 1)); X.dmg[src.side] += v; X.hit = S.time; src.dmgDealt = (src.dmgDealt || 0) + v;
  dmgNum(t, v, { critHit: cr, stamp: cr, dot: o.dot }); if (!S.fast && !o.dot) sfxHit(!!o.skill); return v; }
function ffVaultDraw(c, u, D) { /* 금고: 동그라미에 넣지 않고 손그림 그대로 · 맞으면 흔들린다 */ const im = cvImg(u.picSrc || ''); if (!im.complete || !im.naturalWidth) return; const p = clamp((S.time - ((S.ffX && S.ffX.hit) || -9)) / .22, 0, 1), W = D * 1.55, x = Math.sin(p * 12.6) * 4 * (1 - p); c.drawImage(im, x - W / 2, -W / 2, W, W); }
function ffVaultTop(c, W) { /* 불꽃 위에 금고 선만 한 번 더 (곱하기 = 흰 바탕은 비친다) */ const u = S.ffX && S.ffX.v; if (!u || !u.alive) return; const s = P3.m ? proj3(u.x, u.y).s : 1; c.save(); c.translate(W.x(u.x, u.y), W.y(u.x, u.y)); c.scale(s, s); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; ffVaultDraw(c, u, cvD(u)); c.restore(); }
const ffSum = (side, f) => S.units.reduce((n, u) => n + (u.side === side ? f(u) : 0), 0);
const ffDealt = side => ffSum(side, u => u.dmgDealt || 0);
function ffOrder(X) { /* 지금 순위: 남은 체력 + 쉴드 → 준 피해 → 자리 · 그 뒤로 늦게 전멸한 순 */
  const hp = k => ffSum(k, u => (u.alive ? Math.max(0, u.hp) + Math.max(0, u.shield || 0) : 0));
  return FF_S.filter(k => !X.elim.includes(k)).sort((a, b) => hp(b) - hp(a) || ffDealt(b) - ffDealt(a) || FF_S.indexOf(a) - FF_S.indexOf(b)).concat(X.elim.slice().reverse()); }
function ffJudge() {
  const X = S.ffX; if (!X || X.done) return; const v = X.v; if (v) { v.hp = v.maxHp; v.x = FW() / 2; v.y = FH() / 2; }
  if (S.ffa === 'farm') { if (S.time >= AUM_C.FARM_SEC * AUM_C.FARM_X - 1e-9) ffDone({ dmg: X.dmg }); return; }
  const live = FF_S.filter(k => !X.elim.includes(k)), dead = live.filter(k => !S.units.some(u => u.alive && u.side === k));
  if (dead.length) dead.sort((a, b) => ffDealt(a) - ffDealt(b) || FF_S.indexOf(b) - FF_S.indexOf(a)).forEach(k => X.elim.push(k)); /* 같은 순간이면 피해를 적게 준 쪽이 아래 */
  if (live.length - dead.length <= 1 && !(S.timed || []).some(q => q.hold)) return ffDone({ order: ffOrder(X), timedOut: false });
  if (S.time >= AUM_C.DM_SEC - 1e-9 || S.time - (S.lastDmgAt || 0) >= CFG.STALL) ffDone({ order: ffOrder(X), timedOut: true }); }
function ffDone(res) { const X = S.ffX; X.done = true; X.res = res; S.phase = 'roundEnd'; if (X.end) X.end(res); }
function aumBuffs(sd, b) { /* 준비 시간에 쓴 아이템 { awaken, tough, power: [번호], shield: [번호] } */
  const M = S.units.filter(u => u.side === sd && u.aumI != null), n = {}; (b.shield || []).forEach(i => { n[i] = (n[i] || 0) + 1; });
  M.forEach(u => { const k = Math.pow(0.5, n[u.aumI] || 0); if (k < 1) A.buff(u, 'aumS', { tk: k - 1 }, 999); if (b.tough) A.buff(u, 'aumT', { tk: -0.35 * k }, 5); if (b.awaken) A.buff(u, 'aumA', { atk: 0.2, aspd: 0.2 }, 5); });
  const p = {}; (b.power || []).forEach(i => { p[i] = (p[i] || 0) + 1; }); for (const i in p) { const u = M.find(x => x.aumI === +i); if (u) A.buff(u, 'aumP', { atk: 0.5 * p[i] }, 999); } }
function aumField(teams, kind, seed, buffs, end) { /* teams: 자리 순서대로 [[지후, 레벨], …] 네 개 */
  rng = mulberry32(seed >>> 0); uidSeq = 1; S.ffa = kind; /* four() 가 본다 */
  Object.assign(S, { ffa: kind, ffX: { dmg: { a: 0, e: 0, b: 0, c: 0 }, elim: [], done: false, end: end || null, v: null, hit: -9 }, arc: { kind: 'aum' }, eng: 2, phase: 'combat', time: 0, started: false, lastDmgAt: 0, stallEnded: false, odds: [], timed: [], units: [], shots: [], lines: [], zones: [], barriers: [], deaths: 0, _ix: null,
    spm: null, spmA: false, loan: null, kn: null, vcK: null, vAsh: [], vLava: [], pzK: null, pz: [], tgQ: null, tax: null, tl: null, tlS: null, dvL: null, tmB: null, tmN: 0, vdN: 0, rn: null, rel: null, relLog: [], relAcc: 0, clover: four(() => 0), evOn: false, ev: four(() => []), evc: four(() => ({})), scU: null, qjn: null, qjN: false, qjo: null, ulk: null, rnB: null, put: null, bls: null, cheap: null, njF: null, ptK: null, ocM: null, airN: false, airW: null, art: null, artB: false, enh: null, weak: false, cw: null, t3: null, net: null, replay: null, skin: null, paused: false, coinSlot: 0, lastDeath: null, placedOnce: null, roundStart: null, prop: four(() => []), deck: four(() => []), place: four(() => []) });
  ENG.use(2);
  FF_S.forEach((sd, i) => { const L = teams[i] || []; L.forEach(([id, lv], k) => { if (!CHARS[id]) return; const q = ffSpot(i, k, L.length), u = makeUnit(sd, id, lv, q.x, q.y); u.tile = k; u.aumI = k; S.place[sd][k] = { id, lv }; S.units.push(u); }); });
  if (kind === 'farm') { const u = makeUnit('v', 'castle', 1, FW() / 2, FH() / 2); u.vault = true; u.big = true; u.atk = 0; u.range = 0; u.maxHp = u.hp = u.baseMaxHp = 1e9; S.units.push(u); S.ffX.v = u; }
  (buffs || []).forEach((b, i) => b && aumBuffs(FF_S[i], b)); }
