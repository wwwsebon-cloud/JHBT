// ── 경매 모드 규칙: 상태 G 하나를 바꾼다 (진행자 화면만 · 화면과 서버를 모른다) ──
const AUM_W = ['#d8303a', '#2f6fed', '#d2921a', '#25874a']; /* 자리 색 */
const AUM_BOTN = ['경매왕', '눈치백단', '알뜰살뜰', '큰손', '스나이퍼', '한탕', '올인', '짠돌이'];
const AUM_R = ['일반', '희귀', '영웅', '전설'], AUM_RK = ['common', 'rare', 'epic', 'legend'];
const AUM_IT = { /* 준비 시간에만 쓴다 · w 매물에 붙는 무게 · val 봇이 매기는 값 · tg 상대를 고른다 · gold 골드 아이템 · once 전투마다 하나 */
  crush: { n: '지후 분쇄권', w: 12, val: 18, tg: 1, d: '고른 상대의 지후 하나를 무작위로 없앱니다.' },
  imtegi: { n: '휴대용 임테기', w: 12, val: 22, d: '무작위 등급의 지후 하나를 얻습니다.' },
  levelup: { n: '전체 레벨업권', w: 8, val: 30, d: '내 모든 지후의 레벨이 1 오릅니다.' },
  gsteal: { n: '골드 강탈권', w: 7, val: 20, tg: 1, gold: 1, d: '고른 상대 골드의 25%를 빼앗습니다.' },
  gcrush: { n: '골드 분쇄권', w: 7, val: 14, tg: 1, gold: 1, d: '고른 상대 골드의 35%를 없앱니다.' },
  gswap: { n: '골드 바꾸기권', w: 5, val: 18, tg: 1, gold: 1, d: '고른 상대와 골드를 맞바꿉니다.' },
  isteal: { n: '아이템 강탈권', w: 6, val: 16, tg: 1, d: '고른 상대의 아이템 하나를 무작위로 빼앗습니다.' },
  icrush: { n: '아이템 분쇄권', w: 6, val: 12, tg: 1, d: '고른 상대의 아이템 하나를 무작위로 없앱니다.' },
  clone: { n: '유닛 복제권', w: 8, val: 26, d: '등급이 가장 높은 내 지후 하나를 복제합니다.' },
  awaken: { n: '각성권', w: 10, val: 10, once: 1, d: '다음 전투 첫 5초 동안 공격력과 공격속도가 20% 오릅니다.' },
  power: { n: '힘의 물약', w: 10, val: 12, d: '내 지후 하나의 공격력이 다음 전투 동안 50% 오릅니다.' },
  shield: { n: '개쩌는 방패', w: 10, val: 12, d: '내 지후 하나가 다음 전투 동안 피해를 50% 덜 받습니다.' },
  tough: { n: '맷집', w: 10, val: 10, once: 1, d: '다음 전투 첫 5초 동안 피해를 35% 덜 받습니다.' }
};
var AUM = null; /* 지금 판 { G 상태, seat 내 자리, host 진행자, … } · var: 이 줄보다 먼저 불리는 곳이 있다 */
const AUM_T = { now: () => Date.now(), set: (f, ms) => setTimeout(f, ms), clear: t => clearTimeout(t) }; /* 시험은 이것을 가짜 시계로 바꾼다 */
const aumNow = () => AUM_T.now(), aumRnd = () => Math.random(); /* 진행 난수 (전투 난수 rng 와 따로) */
function aumOn() { return !!(AUM_GO || (AI_TEST && /[?&]aum=1/.test(location.search))); } /* 모드 목록이 이 줄보다 먼저 묻는다: 함수 선언 */
const aumAll = () => Object.keys(CHARS).filter(id => !AUM_NO.has(id) && !isLim(id)), aumPool = r => aumAll().filter(id => CHARS[id].rarity === r);
const aumOf = L => L[Math.floor(aumRnd() * L.length)], aumPick = r => aumOf(aumPool(r)) || 'fire';
function aumShuf(L) { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(aumRnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function aumWt(L) { const t = L.reduce((s, x) => s + x[1], 0); let r = aumRnd() * t; for (const [k, w] of L) { r -= w; if (r <= 0) return k; } return L[L.length - 1][0]; }
const aumP = side => (AUM && AUM.G ? AUM.G.ps.find(p => p.side === side) : null), aumMe = () => (AUM && AUM.G && AUM.seat >= 0 ? AUM.G.ps[AUM.seat] : null);
const aumItN = p => Object.values(p.items).reduce((s, n) => s + n, 0), aumLeft = ph => (ph && ph.endsAt ? Math.max(0, ph.endsAt - aumNow()) : 0);
const aumSc = id => (TIER_SC[id] != null ? TIER_SC[id] : 50) / 100;
const aumPow = (id, lv) => ({ common: 1, rare: 1.35, epic: 1.75, legend: 2.3 }[CHARS[id].rarity] || 1) * (0.55 + 0.9 * aumSc(id)) * Math.pow(1.6, (lv || 1) - 1), aumFP = p => p.units.reduce((t, [id, lv]) => t + aumPow(id, lv), 0);
function aumLater(ms, fn) { const a = AUM, t = AUM_T.set(() => { if (AUM === a) fn(); }, ms); a.tm.push(t); return t; }
function aumPush(force) { if (!AUM || !AUM.host || !AUM.G) return; AUM.G.v++; if (AUM.net) AUM.net.push(force); if (AUM.draw) AUM.draw(); }
function aumFx(k, d) { const G = AUM.G; G.fx.push(Object.assign({ id: ++G.fxN, k, pid: G.ph.id }, d)); if (G.fx.length > 12) G.fx.shift(); }
function aumGo(k, d, ms, next) { /* 다음 단계 */ const G = AUM.G; AUM_T.clear(AUM.phT); G.ph = Object.assign({ k, id: ++G.pid, endsAt: ms ? aumNow() + ms : 0, ms: ms || 0 }, d || {}); if (ms && next) AUM.phT = aumLater(ms, next); aumPush(true); }
function aumNew(o) { /* 판 만들기 · o.humans [{ uid, name, fr, ph }] (빈 자리는 봇) */
  AUM = { G: null, seat: o.seat != null ? o.seat : 0, host: true, tm: [], phT: 0, bots: {}, sec: {}, ui: {}, draw: null, net: null, fight: null };
  const H = (o.humans || []).slice(0, 4), nm = aumShuf(AUM_BOTN.filter(n => !H.some(h => h.name === n))), P = aumShuf(aumAll());
  AUM.G = { v: 0, pid: 0, round: 0, ai: 0, aiTotal: 0, fight: 0, seed: Math.floor(aumRnd() * 2147483647), fx: [], fxN: 0, ph: { k: 'wait', id: 0, endsAt: 0 },
    ps: FF_S.map((side, i) => { const h = H[i], L = h || { name: nm[i - H.length], ph: P[i], fr: aumOf(['none', 'none'].concat(FRAMES.filter(f => !f.how).map(f => f.id))) }; return { side, name: String(L.name || '?').slice(0, 12), uid: h ? h.uid || 'me' : null, bot: !h, fr: L.fr || 'none', ph: L.ph || 'fire', gold: AUM_C.GOLD, units: [[AUM_C.UNIT, 1]], items: {}, buffs: {}, rank: 0 }; }) };
  AUM.G.ps.forEach(p => { if (p.bot) AUM.bots[p.side] = aumMind(); }); return AUM; }
function aumRound() { const G = AUM.G; G.round++; G.ai = 0; const last = G.round >= AUM_C.ROUNDS; aumGo('banner', {}, 1700, () => (last ? aumAuction() : aumPrep('farm'))); }
function aumPrep(to) { const G = AUM.G; if (to === 'farm' && !G.ps.some(p => aumItN(p) > 0)) return aumFight('farm');
  const ms = (to === 'dm' ? AUM_C.DM_PREP : AUM_C.PREP) * 1000; aumGo('prep', { to }, ms, () => aumFight(to)); const ph = G.ph; G.ps.forEach(p => p.bot && aumBotPrep(p, ph, ms)); }
function aumFight(k) { const G = AUM.G; G.fight++; aumGo(k, {}, 0); if (AUM.fight) AUM.fight(k); }
const aumGain = d => Math.min(AUM_C.FARM_CAP, Math.floor((d || 0) / AUM_C.FARM_PER) * AUM_C.FARM_G);
function aumFightDone(k, r) { /* 전투 결과 (진행자 화면 기준) */ const G = AUM.G; if (G.ph.k !== k) return; G.ps.forEach(p => { p.buffs = {}; });
  if (k === 'farm') { const dmg = {}, gain = {}; G.ps.forEach(p => { dmg[p.side] = Math.round(r.dmg[p.side] || 0); gain[p.side] = aumGain(dmg[p.side]); p.gold += gain[p.side]; }); aumGo('farmres', { dmg, gain }, 3000, aumMgRoll); }
  else { r.order.forEach((s, i) => { const p = aumP(s); if (p) p.rank = i + 1; }); aumGo('over', { order: r.order, timedOut: !!r.timedOut }, 0); } }
function aumRollLot(pg) { /* 매물 · pg 0 ~ 1 = 경매가 얼마나 진행됐나 */ const lg = 0.27 + 0.15 * clamp(pg, 0, 1), re = (1 - lg) / 3, R = () => aumWt([['common', re], ['rare', re], ['epic', re], ['legend', lg]]);
  const units = Array.from({ length: aumRnd() < 0.3 ? 2 : 1 }, () => { const r = R(), x = aumRnd(); return { r, id: aumRnd() < 0.22 ? null : aumPick(r), lv: x < 0.03 ? 3 : x < 0.15 ? 2 : 1 }; }), ex = [];
  if (aumRnd() < 0.42) for (let i = aumRnd() < 0.18 ? 2 : 1; i > 0; i--) { const k = aumWt([['gold', 30], ...Object.keys(AUM_IT).map(k => [k, AUM_IT[k].w])]); ex.push(k === 'gold' ? { k, n: aumWt([[30, 5], [50, 3], [70, 1]]) } : { k }); }
  return { units, ex }; }
function aumGrant(p, lot) { const got = []; lot.units.forEach(u => { const id = u.id || aumPick(u.r); p.units.push([id, u.lv]); got.push(id); }); lot.ex.forEach(e => { if (e.k === 'gold') p.gold += e.n; else p.items[e.k] = (p.items[e.k] || 0) + 1; }); return got; }
const aumOpenNow = ph => ph.k === 'auction' && aumLeft(ph) > (AUM_C.SEC - AUM_C.OPEN) * 1000; /* 입찰가가 보이는 앞 10초 */
const aumLeftN = () => AUM_C.AUCS.reduce((a, b) => a + b, 0) - AUM.G.aiTotal;
function aumAuction() { const G = AUM.G, of = AUM_C.AUCS[G.round - 1], N = AUM_C.AUCS.reduce((a, b) => a + b, 0), bids = {}; G.ps.forEach(p => { bids[p.side] = 0; });
  aumGo('auction', { lot: aumRollLot(G.aiTotal / (N - 1)), bids, n: G.ai + 1, of }, AUM_C.SEC * 1000, aumAucEnd); const ph = G.ph; AUM.sec.plan = {}; G.ps.forEach(p => p.bot && aumBotPlan(p, ph));
  const loop = () => { if (G.ph !== ph) return; G.ps.forEach(p => p.bot && aumBotBid(p, ph)); aumLater(380 + aumRnd() * 420, loop); }; aumLater(500, loop); }
function aumAucEnd() { const G = AUM.G, ph = G.ph, B = {}; G.ps.forEach(p => { B[p.side] = Math.min(ph.bids[p.side] || 0, p.gold); }); const max = Math.max(...Object.values(B)), win = max > 0 ? FF_S.filter(s => B[s] === max) : [], got = {};
  win.forEach(s => { const p = aumP(s); p.gold -= max; got[s] = aumGrant(p, ph.lot); }); G.aiTotal++;
  aumGo('aucres', { lot: ph.lot, bids: B, win, price: max, got, n: ph.n, of: ph.of }, win.length ? AUM_C.SOLD : 3000, () => { G.ai++; if (G.ai < ph.of) aumAuction(); else if (G.round < AUM_C.ROUNDS) aumRound(); else aumPrep('dm'); }); }
function aumAct(a) { if (!AUM || AUM.seat < 0) return; if (AUM.host) aumHandle(AUM.seat, a); else if (AUM.net) AUM.net.send(a); }
function aumHandle(seat, a) { /* 사람 · 봇 · 참가자의 행동이 모두 여기로 */ const G = AUM.G, p = G.ps[seat], ph = G.ph; if (!p || !a || typeof a !== 'object') return;
  if (a.k === 'bid' && ph.k === 'auction') { const n = Number(a.v), st = AUM_C.BID; if (!Number.isFinite(n)) return; const v = clamp(Math.round(n / st) * st, 0, Math.floor(p.gold / st) * st); if (ph.bids[p.side] === v) return; ph.bids[p.side] = v; aumPush(); }
  else if (a.k === 'item' && ph.k === 'prep') aumUse(p, a.item, a.to);
  else if (ph.k === 'mg' && ph.mg && !ph.mg.ended && a.k === ph.mg.k) AUM_MG[a.k].input(p, a, ph.mg); }
function aumUse(p, key, to) { /* 아이템 쓰기 · 됐으면 true */ const G = AUM.G, it = hasKey(AUM_IT, key) && AUM_IT[key]; if (!it || !(p.items[key] > 0) || G.ph.k !== 'prep') return false; const t = it.tg ? aumP(to) : null; if (it.tg && (!t || t === p) || it.once && p.buffs[key]) return false;
  const fx = { by: p.side, item: key };
  if (key === 'crush') { if (t.units.length <= 1) return false; const i = Math.floor(aumRnd() * t.units.length); fx.id = t.units.splice(i, 1)[0][0]; }
  else if (key === 'imtegi') { fx.id = aumPick(aumOf(AUM_RK)); p.units.push([fx.id, 1]); }
  else if (key === 'levelup') p.units.forEach(u => { u[1] = Math.min(AUM_C.MAXLV, u[1] + 1); });
  else if (key === 'gsteal' || key === 'gcrush') { const n = Math.floor(t.gold * (key === 'gsteal' ? 0.25 : 0.35)); t.gold -= n; if (key === 'gsteal') p.gold += n; }
  else if (key === 'gswap') { const g = p.gold; p.gold = t.gold; t.gold = g; }
  else if (key === 'isteal' || key === 'icrush') { const L = []; Object.keys(t.items).forEach(k => { for (let i = 0; i < t.items[k]; i++) L.push(k); }); if (!L.length) return false; const k = aumOf(L); if (!--t.items[k]) delete t.items[k]; if (key === 'isteal') p.items[k] = (p.items[k] || 0) + 1; fx.what = k; }
  else if (key === 'clone') { const R = u => AUM_RK.indexOf(CHARS[u[0]].rarity), m = Math.max(...p.units.map(R)), u = aumOf(p.units.filter(x => R(x) === m)); p.units.push([u[0], u[1]]); fx.id = u[0]; }
  else if (it.once) p.buffs[key] = 1;
  else { const i = Math.floor(aumRnd() * p.units.length); (p.buffs[key] = p.buffs[key] || []).push(i); fx.id = p.units[i][0]; }
  if (t) fx.to = t.side; if (!--p.items[key]) delete p.items[key]; aumFx('item', fx); aumPush(true); return true; }
// ── 미니게임 공통 ──
function aumMgRoll() { const G = AUM.G, L = Object.keys(AUM_MG).filter(k => k !== 'portal' || G.round > 1), k = AUM.sec.force || aumOf(L); aumGo('mgroll', { pick: k, r: aumRnd() }, 4400, () => AUM_MG[k].start()); }
function aumMgEnd(ranks, fixed) { /* 순위 골드 40 · 30 · 20 · 10 (공동은 높은 쪽) · fixed 는 정해진 골드 */ const G = AUM.G, mg = G.ph.mg, gain = {}; if (!mg || mg.ended) return; mg.ended = true;
  if (fixed) G.ps.forEach(p => { p.gold += gain[p.side] = Math.max(0, Math.floor(fixed[p.side] || 0)); }); else if (ranks) G.ps.forEach(p => { const r = ranks[p.side]; if (r) p.gold += gain[p.side] = AUM_C.MG_G[r - 1] || 0; });
  aumGo('mgres', { mg, ranks, gain }, 2800, aumAuction); }
const aumRank = (L, better) => { const o = {}; L.forEach(s => { o[s] = 1 + L.filter(x => x !== s && better(x, s)).length; }); return o; }; /* 나보다 확실히 잘한 사람 수 + 1 */
const aumMgOk = mg => !!mg && AUM && AUM.G && AUM.G.ph.mg === mg && !mg.ended;
function aumMgT(ph, sec) { return (aumNow() - (ph.endsAt - sec * 1000)) / 1000; } /* 시작부터 흐른 초 (준비 중이면 음수) */
