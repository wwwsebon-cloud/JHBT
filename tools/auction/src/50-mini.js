// ── 경매 모드 미니게임 판정 (지후배틀1 코드를 이름만 바꿔 옮김 · 화면은 60-mini-view.js) ──
const AUM_CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const AUM_QUIZ_SEC = 30, AUM_QUIZ_N = 3, AUM_QUIZ_CHO = 6000, AUM_QUIZ_SYL = 4000;
const AUM_RR = { turnSec: 12, shotMs: 1800, capSec: 180, chambers: 6 };
const AUM_NUNCHI_SEC = 12;
const AUM_NUNCHI_SETS = [[25, 30, 35, 40], [10, 20, 40, 80], [15, 25, 45, 60], [5, 30, 50, 70], [20, 25, 30, 100], [10, 35, 55, 65], [30, 40, 50, 60], [5, 15, 45, 90], [20, 40, 60, 80], [10, 15, 20, 120]];
const AUM_CROSS = { cols: 11, lanes: 10, sec: 40, ready: 4, cd: 100 };
const AUM_CROSS_COL0 = [2, 4, 6, 8];
const AUM_AI = { W: 760, H: 560, npc: 46, speed: 150, r: 19, bat: 56, cd: 5, sec: 30, ready: 4 };
const AUM_AI_D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => { const m = Math.hypot(x, y); return [x / m, y / m]; });
function aumBjStart() {
  const G = AUM.G, hands = {};
  G.ps.forEach(p => { hands[p.side] = { cards: [], sum: 0, stop: false, bust: false }; });
  aumGo('mg', { mg: { k: 'bj', hands } }, 30 * 1000, aumBjEnd);
  const mg = G.ph.mg;
  G.ps.filter(p => p.bot).forEach(p => {
    const goal = AUM_C.BJ * (0.714 + aumRnd() * 0.18) * AUM.bots[p.side].greed;
    const step = () => { if (!aumMgOk(mg)) return; const h = mg.hands[p.side]; if (h.stop) return; if (h.sum < goal) aumBjInput(p, { k: 'bj', v: 'draw' }, mg); else aumBjInput(p, { k: 'bj', v: 'stop' }, mg); aumLater(800 + aumRnd() * 1100, step); };
    aumLater(1000 + aumRnd() * 1500, step);
  });
}
function aumBjInput(p, a, mg) {
  const h = mg.hands[p.side];
  if (!h || h.stop) return;
  if (a.v === 'draw') {
    const all = aumAll().filter(id => CHARS[id]);
    const id = all[Math.floor(aumRnd() * all.length)];
    h.cards.push(id); h.sum += CHARS[id].hp || 0;
    if (h.sum > AUM_C.BJ) { h.bust = true; h.stop = true; }
  } else h.stop = true;
  aumPush(true);
  if (Object.values(mg.hands).every(x => x.stop)) aumLater(1100, aumBjEnd);
}
function aumBjEnd() {
  const mg = AUM.G.ph.mg; if (!mg || mg.k !== 'bj' || mg.ended) return;
  const sides = Object.keys(mg.hands), H = mg.hands;
  const ranks = aumRank(sides, (o, s) => !H[o].bust && (H[s].bust || H[o].sum > H[s].sum));
  sides.forEach(s => { if (H[s].bust) ranks[s] = 4; });
  aumMgEnd(ranks);
}
function aumPortalStart() {
  const G = AUM.G, offer = {}, choice = {};
  G.ps.forEach(p => { offer[p.side] = p.units.length > 1 ? Math.floor(aumRnd() * p.units.length) : -1; choice[p.side] = offer[p.side] < 0 ? false : null; });
  G.ps.forEach(p => { if (offer[p.side] >= 0) offer[p.side] = { i: offer[p.side], id: p.units[offer[p.side]][0] }; });
  aumGo('mg', { mg: { k: 'portal', offer, choice, stage: 'pick', res: {} } }, 10000, aumPortalResolve);
  const mg = G.ph.mg;
  G.ps.filter(p => p.bot && mg.offer[p.side] !== -1).forEach(p => {
    const r = CHARS[mg.offer[p.side].id]?.rarity, want = { common: 0.7, rare: 0.6, epic: 0.4, legend: 0.2 }[r] ?? 0.3;
    aumLater(1500 + aumRnd() * 5500, () => aumPortalInput(p, { k: 'portal', v: aumRnd() < want }, mg));
  });
}
function aumPortalInput(p, a, mg) {
  if (mg.stage !== 'pick' || mg.offer[p.side] === -1 || mg.choice[p.side] != null) return;
  mg.choice[p.side] = !!a.v;
  aumPush(true);
  if (Object.values(mg.choice).every(c => c != null)) aumLater(700, aumPortalResolve);
}
function aumPortalResolve() {
  const G = AUM.G, mg = G.ph.mg; if (!mg || mg.k !== 'portal' || mg.stage !== 'pick') return;
  mg.stage = 'in';
  G.ph.endsAt = aumNow() + 3600; AUM_T.clear(AUM.phT);
  G.ps.forEach(p => { if (mg.choice[p.side]) mg.res[p.side] = { ok: aumRnd() < 0.5 }; });
  aumPush(true);
  aumLater(1100, () => {
    if (!aumMgOk(mg)) return;
    G.ps.forEach(p => {
      const r = mg.res[p.side], o = mg.offer[p.side]; if (!r || o === -1) return;
      const idx = p.units.findIndex((u, i) => i === o.i && u[0] === o.id);
      const at = idx >= 0 ? idx : p.units.findIndex(u => u[0] === o.id);
      if (at < 0) return;
      if (r.ok) { const rr = CHARS[o.id]?.rarity; r.add = aumPick(rr); p.units.push([r.add, 1]); }
      else p.units.splice(at, 1);
    });
    mg.stage = 'out';
    aumPush(true);
    aumLater(2400, () => aumMgEnd(null));
  });
}
function aumQuizSec(n) { return Math.max(AUM_QUIZ_SEC, Math.ceil((AUM_QUIZ_CHO * n + AUM_QUIZ_SYL * Math.max(1, n - 1)) / 1000) + 5); }
function aumCho(ch) { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? AUM_CHO[Math.floor(c / 588)] : ch; }
function aumStem(name) { return String(name || '').replace(/\s*지후\s*$/, '').replace(/\s+/g, ''); }
function aumQuizStart() {
  const stems = [...new Set(aumAll().map(id => aumStem(CHARS[id].name)).filter(s => /^[가-힣]{2,5}$/.test(s)))];
  AUM.sec.quiz = aumShuf(stems).slice(0, AUM_QUIZ_N);
  aumGo('mg', { mg: { k: 'quiz', q: -1, of: AUM_QUIZ_N, pts: {}, solved: {}, miss: {}, disp: [], stage: 'ask', ans: null } }, 1, null);
  AUM.G.ps.forEach(p => { AUM.G.ph.mg.pts[p.side] = 0; });
  aumLater(900, () => aumQuizAsk(0)); /* 장면 전환이 열릴 때 첫 문제 */
}
function aumQuizAsk(q) {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg)) return;
  const stem = AUM.sec.quiz[q], syl = [...stem];
  const cur = AUM.sec.cur = { q, stem, syl, order: aumShuf(syl.map((_, i) => i)), step: 0, at: aumNow() };
  mg.q = q; mg.disp = syl.map(() => '_'); mg.solved = {}; mg.stage = 'ask'; mg.ans = null;
  const qsec = cur.sec = aumQuizSec(syl.length);
  G.ph.endsAt = aumNow() + qsec * 1000; AUM_T.clear(AUM.phT);
  aumPush(true);
  const reveal = () => {
    if (!aumMgOk(mg) || mg.q !== q || mg.stage !== 'ask') return;
    const k = cur.step++, n = syl.length;
    if (k < n) mg.disp[cur.order[k]] = aumCho(syl[cur.order[k]]);
    else if (k < n * 2 - 1) mg.disp[cur.order[k - n]] = syl[cur.order[k - n]];
    aumPush(true);
    aumQuizBots(mg, q);
    aumLater(cur.step < n ? AUM_QUIZ_CHO : AUM_QUIZ_SYL, reveal);
  };
  aumLater(AUM_QUIZ_CHO, reveal);
  aumLater(qsec * 1000, () => aumQuizClose(q));
  aumQuizBots(mg, q);
}
function aumQuizBots(mg, q) {
  AUM.G.ps.filter(p => p.bot && !mg.solved[p.side]).forEach(p => {
    const shown = mg.disp.filter(x => x !== '_').length / Math.max(1, mg.disp.length);
    if (aumRnd() < 0.08 + shown * 0.45) aumLater(900 + aumRnd() * 2400, () => { if (mg.q === q) aumQuizInput(p, { k: 'quiz', v: AUM.sec.cur.stem }, mg); });
  });
}
function aumQuizInput(p, a, mg) {
  const cur = AUM.sec.cur;
  if (mg.stage !== 'ask' || !cur || mg.solved[p.side]) return;
  const v = String(a.v || '').replace(/\s+/g, '').replace(/지후$/, '').slice(0, 20);
  if (!v) return;
  if (v !== cur.stem) { mg.miss[p.side] = (mg.miss[p.side] || 0) + 1; aumPush(true); return; }
  const t = (aumNow() - cur.at) / 1000;
  const pts = Math.max(50, Math.round(100 - 50 * t / (cur.sec || AUM_QUIZ_SEC)));
  mg.solved[p.side] = pts; mg.pts[p.side] = (mg.pts[p.side] || 0) + pts;
  aumPush(true);
  if (AUM.G.ps.every(x => mg.solved[x.side])) aumLater(600, () => aumQuizClose(mg.q));
}
function aumQuizClose(q) {
  const mg = AUM.G.ph.mg; if (!aumMgOk(mg) || mg.q !== q || mg.stage !== 'ask') return;
  mg.stage = 'reveal'; mg.ans = AUM.sec.cur.stem; mg.disp = AUM.sec.cur.syl.slice();
  AUM.G.ph.endsAt = aumNow() + 2200;
  aumPush(true);
  aumLater(2200, () => {
    if (q + 1 < AUM_QUIZ_N) aumQuizAsk(q + 1);
    else { const sides = Object.keys(mg.pts); aumMgEnd(aumRank(sides, (o, s) => mg.pts[o] > mg.pts[s])); }
  });
}
function aumRaceSim(seed) {
  const rng = mulberry32(seed), dt = 0.1, pos = [0, 0, 0, 0], v = [0, 1, 2, 3].map(() => 0.08 + rng() * 0.04), order = [], frames = [];
  const ev = [0, 0, 0, 0], evV = [0, 0, 0, 0];
  let t = 0;
  while (order.length < 4 && t < 30) {
    const running = [0, 1, 2, 3].filter(i => !order.includes(i));
    const rankOf = i => running.filter(j => pos[j] > pos[i]).length;
    for (const i of running) {
      const rk = rankOf(i), late = pos[i] > 0.55 ? 3.5 : 1;
      if (ev[i] > 0) { ev[i]--; v[i] = evV[i]; }
      else {
        v[i] += (rng() - 0.5) * 0.05 * late;
        const pStumble = (0.012 + (rk === 0 ? 0.09 : 0) + (rk === 1 ? 0.03 : 0)) * late;
        const pBoost = (0.012 + (rk === running.length - 1 ? 0.08 : 0) + 0.008 * rk) * late;
        const r = rng();
        if (r < pStumble) { ev[i] = 4 + Math.floor(rng() * 9); evV[i] = 0.005 + rng() * 0.02; }
        else if (r < pStumble + pBoost) { ev[i] = 3 + Math.floor(rng() * 7); evV[i] = 0.22 + rng() * 0.16; }
      }
      v[i] = Math.max(0.003, Math.min(0.4, v[i]));
      if (!ev[i]) v[i] = Math.max(0.035, Math.min(0.18, v[i]));
      pos[i] += v[i] * dt;
      if (pos[i] >= 1) { pos[i] = 1; order.push(i); }
    }
    frames.push(pos.slice()); t += dt;
  }
  [0, 1, 2, 3].forEach(i => { if (!order.includes(i)) order.push(i); });
  return { frames, order, dur: frames.length * 100 };
}
function aumHorseStart() {
  const G = AUM.G;
  const ids = aumShuf(aumAll().filter(id => CHARS[id])).slice(0, 4);
  aumGo('mg', { mg: { k: 'horse', ids, picks: {}, stage: 'bet', seed: Math.floor(aumRnd() * 2147483647) } }, 8000, aumHorseRun);
  const mg = G.ph.mg;
  G.ps.filter(p => p.bot).forEach(p => aumLater(1200 + aumRnd() * 5000, () => aumHorseInput(p, { k: 'horse', v: Math.floor(aumRnd() * 4) }, mg)));
}
function aumHorseInput(p, a, mg) {
  if (mg.stage !== 'bet') return;
  const i = Number(a.v); if (!(i >= 0 && i < 4)) return;
  mg.picks[p.side] = i; aumPush(true);
}
function aumHorseRun() {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg) || mg.stage !== 'bet') return;
  const race = aumRaceSim(mg.seed);
  mg.stage = 'race'; mg.dur = race.dur;
  G.ph.endsAt = aumNow() + race.dur + 400;
  aumPush(true);
  aumLater(race.dur + 700, () => {
    if (!aumMgOk(mg)) return;
    mg.stage = 'done'; mg.order = race.order;
    aumPush(true);
    const ranks = {};
    G.ps.forEach(p => { const pick = mg.picks[p.side]; ranks[p.side] = pick == null ? 4 : race.order.indexOf(pick) + 1; });
    aumLater(1500, () => aumMgEnd(ranks));
  });
}
function aumCupsPlan(seed) {
  const rng = mulberry32(seed), start = Math.floor(rng() * 4), swaps = [];
  let ball = start, dur = 0;
  const n = 26 + Math.floor(rng() * 8);
  for (let k = 0; k < n; k++) {
    const a = Math.floor(rng() * 4); let b = Math.floor(rng() * 3); if (b >= a) b++;
    const ms = Math.round(80 + rng() * 60);
    swaps.push([a, b, ms]); dur += ms;
    if (ball === a) ball = b; else if (ball === b) ball = a;
  }
  return { start, swaps, end: ball, dur };
}
function aumCupsStart() {
  const G = AUM.G, seed = Math.floor(aumRnd() * 2147483647), plan = aumCupsPlan(seed);
  aumGo('mg', { mg: { k: 'cups', seed, stage: 'show', picks: {} } }, 2900, null); /* 앞 1.1초는 장면 전환에 가린다 */
  const mg = G.ph.mg;
  aumLater(2900, () => {
    if (!aumMgOk(mg)) return;
    mg.stage = 'shuffle'; G.ph.endsAt = aumNow() + plan.dur + 300; aumPush(true);
    aumLater(plan.dur + 500, () => {
      if (!aumMgOk(mg)) return;
      mg.stage = 'pick'; G.ph.endsAt = aumNow() + 6000; aumPush(true);
      G.ps.filter(p => p.bot).forEach(p => aumLater(1200 + aumRnd() * 3800, () => { const right = aumRnd() < 0.27; let v = plan.end; if (!right) { v = Math.floor(aumRnd() * 3); if (v >= plan.end) v++; } aumCupsInput(p, { k: 'cups', v }, mg); }));
      aumLater(6000, () => {
        if (!aumMgOk(mg)) return;
        mg.stage = 'done'; mg.ans = plan.end; G.ph.endsAt = aumNow() + 1800; aumPush(true);
        const ranks = {}; G.ps.forEach(p => { ranks[p.side] = mg.picks[p.side] === plan.end ? 1 : 4; });
        aumLater(1800, () => aumMgEnd(ranks));
      });
    });
  });
}
function aumCupsInput(p, a, mg) {
  if (mg.stage !== 'pick') return;
  const v = Number(a.v); if (!(v >= 0 && v < 4)) return;
  mg.picks[p.side] = v; aumPush(true);
}
function aumRrLoad(mg) {
  const n = AUM_RR.chambers, live = 1 + Math.floor(aumRnd() * 3);
  const shells = Array.from({ length: n }, (_, i) => i < live);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(aumRnd() * (i + 1)); [shells[i], shells[j]] = [shells[j], shells[i]]; }
  AUM.sec.rr = shells;
  mg.mag = { live, blank: n - live, total: n }; mg.spent = []; mg.loads = (mg.loads || 0) + 1;
}
function aumRrStart() {
  const G = AUM.G, seats = G.ps.map(p => p.side);
  const first = seats[Math.floor(aumRnd() * seats.length)];
  aumGo('mg', { mg: { k: 'roulette', seats, alive: Object.fromEntries(seats.map(s => [s, true])), out: [], turn: first, stage: 'aim', shot: 0, tok: 0, last: null, mag: null, spent: [], loads: 0, turnMs: AUM_RR.turnSec * 1000 } }, AUM_RR.capSec * 1000, aumRrEnd);
  const mg = G.ph.mg;
  aumRrLoad(mg);
  aumRrTurn(mg, first);
}
function aumRrNext(mg, from) { const s = mg.seats, i = s.indexOf(from); for (let k = 1; k <= s.length; k++) { const c = s[(i + k) % s.length]; if (mg.alive[c]) return c; } return null; }
function aumRrTurn(mg, side) {
  if (!aumMgOk(mg) || mg.stage === 'done') return;
  mg.turn = side; mg.stage = 'aim';
  const tok = ++mg.tok;
  aumPush(true);
  const p = AUM.G.ps.find(x => x.side === side);
  if (p && p.bot) aumLater(1200 + aumRnd() * 1600, () => { if (mg.tok === tok) aumRrInput(p, { k: 'roulette', v: aumRrBotPick(mg, p) }, mg); });
  aumLater(mg.turnMs, () => {
    if (mg.tok !== tok || mg.stage !== 'aim' || !aumMgOk(mg)) return;
    const foes = mg.seats.filter(s => s !== side && mg.alive[s]);
    aumRrFire(mg, side, foes.length ? foes[Math.floor(aumRnd() * foes.length)] : side, true);
  });
}
function aumRrBotPick(mg, p) {
  const left = mg.mag.live + mg.mag.blank, pLive = left ? mg.mag.live / left : 0;
  const foes = mg.seats.filter(s => s !== p.side && mg.alive[s]);
  const foe = foes[Math.floor(aumRnd() * foes.length)];
  if (!foe || pLive <= 0) return p.side;
  if (pLive >= 1) return foe;
  return aumRnd() < pLive + (aumRnd() - 0.5) * 0.3 ? foe : p.side;
}
function aumRrInput(p, a, mg) {
  if (mg.stage !== 'aim' || mg.turn !== p.side || !mg.alive[p.side]) return;
  const at = String(a.v || '');
  if (!mg.seats.includes(at) || !mg.alive[at]) return;
  aumRrFire(mg, p.side, at, false);
}
function aumRrFire(mg, by, at, auto) {
  if (!aumMgOk(mg) || mg.stage !== 'aim') return;
  mg.tok++;
  if (!AUM.sec.rr || !AUM.sec.rr.length) aumRrLoad(mg);
  const live = !!AUM.sec.rr.shift();
  if (live) mg.mag.live--; else mg.mag.blank--;
  mg.spent.push(live ? 1 : 0);
  mg.shot++; mg.last = { by, at, live, auto: !!auto, n: mg.shot };
  mg.stage = 'shot';
  if (live) { mg.alive[at] = false; mg.out.push(at); }
  aumPush(true);
  aumLater(AUM_RR.shotMs, () => {
    if (!aumMgOk(mg) || mg.stage === 'done') return;
    if (mg.seats.filter(s => mg.alive[s]).length <= 1) { aumRrEnd(); return; }
    if (!AUM.sec.rr.length) aumRrLoad(mg);
    aumRrTurn(mg, !live && at === by ? by : aumRrNext(mg, by));
  });
}
function aumRrRanks(mg) { const score = s => mg.alive[s] ? 99 : mg.out.indexOf(s); return aumRank(mg.seats, (o, s) => score(o) > score(s)); }
function aumRrEnd() {
  const mg = AUM.G.ph.mg; if (!mg || mg.k !== 'roulette' || mg.ended || mg.stage === 'done') return;
  mg.stage = 'done'; mg.tok++;
  aumPush(true);
  aumLater(1300, () => aumMgEnd(aumRrRanks(mg)));
}
function aumNunchiVals() {
  if (aumRnd() < 0.55) return AUM_NUNCHI_SETS[Math.floor(aumRnd() * AUM_NUNCHI_SETS.length)].slice();
  const set = new Set(); while (set.size < 4) set.add(5 * (1 + Math.floor(aumRnd() * 20)));
  return [...set].sort((a, b) => a - b);
}
function aumNunchiStart() {
  const G = AUM.G, vals = aumNunchiVals();
  aumGo('mg', { mg: { k: 'nunchi', vals, picks: {}, stage: 'pick', got: null } }, AUM_NUNCHI_SEC * 1000, aumNunchiReveal);
  const mg = G.ph.mg;
  G.ps.filter(p => p.bot).forEach(p => aumLater(1500 + aumRnd() * 8000, () => {
    aumNunchiInput(p, { k: 'nunchi', v: Number(aumWt(vals.map((v, i) => [String(i), Math.pow(v, 0.45)]))) }, mg);
  }));
}
function aumNunchiInput(p, a, mg) {
  if (mg.stage !== 'pick' || mg.picks[p.side] != null) return;
  const i = Number(a.v); if (!(i >= 0 && i < 4)) return;
  mg.picks[p.side] = i; aumPush(true);
  if (AUM.G.ps.every(x => mg.picks[x.side] != null)) aumLater(700, aumNunchiReveal);
}
function aumNunchiReveal() {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg) || mg.k !== 'nunchi' || mg.stage !== 'pick') return;
  AUM_T.clear(AUM.phT);
  mg.stage = 'reveal'; mg.got = {};
  G.ps.forEach(p => { const i = mg.picks[p.side]; mg.got[p.side] = i != null && G.ps.filter(x => mg.picks[x.side] === i).length === 1 ? mg.vals[i] : 0; });
  G.ph.endsAt = aumNow() + 3200;
  aumPush(true);
  aumLater(3200, () => aumMgEnd(aumRank(G.ps.map(p => p.side), (o, s) => mg.got[o] > mg.got[s]), mg.got));
}
function aumJnStart() {
  const G = AUM.G;
  let r = aumWt([['common', 2], ['rare', 3], ['epic', 3], ['legend', 2]]);
  if (aumPool(r).length < 4) r = 'epic';
  const ids = aumShuf(aumPool(r)).slice(0, 4);
  aumGo('mg', { mg: { k: 'jnunchi', r, ids, picks: {}, stage: 'pick', got: null } }, AUM_NUNCHI_SEC * 1000, aumJnReveal);
  const mg = G.ph.mg;
  G.ps.filter(p => p.bot).forEach(p => aumLater(1500 + aumRnd() * 8000, () => {
    aumJnInput(p, { k: 'jnunchi', v: Number(aumWt(ids.map((id, i) => [String(i), Math.pow(aumPow(id), 1.5)]))) }, mg);
  }));
}
function aumJnInput(p, a, mg) {
  if (mg.stage !== 'pick' || mg.picks[p.side] != null) return;
  const i = Number(a.v); if (!(i >= 0 && i < 4)) return;
  mg.picks[p.side] = i; aumPush(true);
  if (AUM.G.ps.every(x => mg.picks[x.side] != null)) aumLater(700, aumJnReveal);
}
function aumJnReveal() {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg) || mg.k !== 'jnunchi' || mg.stage !== 'pick') return;
  AUM_T.clear(AUM.phT);
  mg.stage = 'reveal'; mg.got = {};
  G.ps.forEach(p => { const i = mg.picks[p.side], solo = i != null && G.ps.filter(x => mg.picks[x.side] === i).length === 1; mg.got[p.side] = solo ? mg.ids[i] : null; if (solo) p.units.push([mg.ids[i], 1]); });
  G.ph.endsAt = aumNow() + 3200;
  aumPush(true);
  aumLater(3200, () => aumMgEnd(null));
}
function aumCrossLanes(seed) {
  const rng = mulberry32(seed), out = [];
  for (let i = 0; i < AUM_CROSS.lanes; i++) {
    const len = 1.1 + rng() * 1.6, gap = 2.6 + rng() * 2.2;
    out.push({ dir: rng() < 0.5 ? 1 : -1, len, period: len + gap, speed: 3.2 + rng() * 3.6 + i * 0.12, phase: rng() * (len + gap), kind: Math.floor(rng() * 4), walk: (i + 1) % 2 === 0 && i + 1 <= 8 });
  }
  return out;
}
function aumCrossBase(L, t) { return L.phase + L.dir * L.speed * t; }
function aumCrossHit(L, t, cx) {
  if (L.walk) return false;
  const c = cx + 0.5, r = 0.32, d = (((c - aumCrossBase(L, t)) % L.period) + L.period) % L.period;
  return d < L.len + r || d > L.period - r;
}
function aumCrossHitBetween(lanes, x, y, t0, t1) {
  if (y < 1 || y > AUM_CROSS.lanes) return false;
  const L = lanes[y - 1];
  for (let t = t0; t < t1; t += 0.02) if (aumCrossHit(L, t, x)) return true;
  return aumCrossHit(L, t1, x);
}
function aumCrossStart() {
  const G = AUM.G, seed = Math.floor(aumRnd() * 2147483647), pos = {}, best = {};
  G.ps.forEach((p, i) => { pos[p.side] = [AUM_CROSS_COL0[i], 0]; best[p.side] = 0; });
  aumGo('mg', { mg: { k: 'cross', seed, pos, best, fin: [], hits: {} } }, (AUM_CROSS.ready + AUM_CROSS.sec) * 1000, aumCrossEnd);
  const mg = G.ph.mg, lanes = aumCrossLanes(seed);
  G.ps.filter(p => p.bot).forEach((p, k) => aumCrossBot(p, mg, lanes));
}
function aumCrossInput(p, a, mg) {
  const v = a.v || {}; if (mg.fin.includes(p.side)) return;
  const x = Math.max(0, Math.min(AUM_CROSS.cols - 1, Math.round(Number(v.x) || 0))), y = Math.max(0, Math.min(AUM_CROSS.lanes + 1, Math.round(Number(v.y) || 0)));
  mg.pos[p.side] = [x, y]; mg.best[p.side] = Math.max(mg.best[p.side] || 0, y, Math.min(AUM_CROSS.lanes, Math.round(Number(v.b) || 0)));
  if (v.hit) mg.hits[p.side] = (mg.hits[p.side] || 0) + 1;
  if (y >= AUM_CROSS.lanes + 1) {
    mg.fin.push(p.side); aumPush(true);
    if (mg.fin.length >= AUM.G.ps.length) aumLater(900, aumCrossEnd);
    return;
  }
  aumPush(!!v.hit);
}
function aumCrossEnd() {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg) || mg.k !== 'cross') return;
  const score = s => mg.fin.includes(s) ? 100 - mg.fin.indexOf(s) : mg.best[s] || 0;
  aumMgEnd(aumRank(G.ps.map(p => p.side), (o, s) => score(o) > score(s)));
}
function aumCrossPlan(lanes, x, y, t, depth) {
  const C = AUM_CROSS.cols, top = AUM_CROSS.lanes + 1;
  let front = [[x, y, null]], last = front;
  for (let k = 0; k < depth; k++) {
    const t0 = t + k * 0.1, seen = new Set(), next = [];
    for (const [cx, cy, first] of front) for (const [dx, dy] of [[0, 1], [0, 0], [-1, 0], [1, 0], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || nx >= C || ny < 0 || ny > top) continue;
      const f = first || [dx, dy];
      if (ny === top) return f;
      if (seen.has(nx * 32 + ny) || aumCrossHitBetween(lanes, nx, ny, t0, t0 + 0.1)) continue;
      seen.add(nx * 32 + ny); next.push([nx, ny, f]);
    }
    if (!next.length) break;
    front = last = next;
  }
  if (!last[0][2]) return null;
  const best = Math.max(...last.map(s => s[1])), pool = last.filter(s => s[1] === best);
  return pool[Math.floor(aumRnd() * pool.length)][2];
}
function aumCrossBot(p, mg, lanes) {
  const skill = 0.35 + aumRnd() * 0.6, me = { x: mg.pos[p.side][0], y: 0, lastT: 0 }, depth = 3 + Math.round(skill * 5);
  const step = () => {
    if (!aumMgOk(mg) || mg.fin.includes(p.side)) return;
    const t = aumMgT(AUM.G.ph, AUM_CROSS.sec);
    if (t >= 0) {
      if (aumCrossHitBetween(lanes, me.x, me.y, Math.max(0, me.lastT), t)) { me.y = 0; me.x = AUM_CROSS_COL0[AUM.G.ps.indexOf(p)] ?? 5; aumCrossInput(p, { k: 'cross', v: { x: me.x, y: 0, hit: 1 } }, mg); }
      else {
        let move = aumRnd() < 0.07 * (1 - skill) ? [[0, 1], [-1, 0], [1, 0]][Math.floor(aumRnd() * 3)] : aumCrossPlan(lanes, me.x, me.y, t, depth);
        if (move && (move[0] || move[1])) {
          const nx = me.x + move[0], ny = me.y + move[1];
          if (nx >= 0 && nx < AUM_CROSS.cols && ny >= 0 && ny <= AUM_CROSS.lanes + 1) { me.x = nx; me.y = ny; aumCrossInput(p, { k: 'cross', v: { x: me.x, y: me.y, b: ny } }, mg); }
        }
      }
      me.lastT = t;
    }
    aumLater(100 + aumRnd() * (90 + (1 - skill) * 140), step);
  };
  aumLater(AUM_CROSS.ready * 1000 + 200 + aumRnd() * 600, step);
}
function aumAiNpcs(seed) {
  const rng = mulberry32(seed), out = [], { W, H, speed } = AUM_AI, pad = AUM_AI.r + 4;
  for (let i = 0; i < AUM_AI.npc + 4; i++) {
    let x = pad + rng() * (W - 2 * pad), y = pad + rng() * (H - 2 * pad), t = -AUM_AI.ready - 1;
    const segs = [], swings = [], x0 = x, y0 = y;
    while (t < AUM_AI.sec + 3) {
      const idle = 0.25 + rng() * 1.5; segs.push([t, t + idle, x, y, 0, 0]); t += idle;
      let [dx, dy] = AUM_AI_D8[Math.floor(rng() * 8)];
      const room = (a, d, lo, hi) => d > 0 ? (hi - a) / (d * speed) : d < 0 ? (lo - a) / (d * speed) : 1e9;
      let maxT = Math.min(room(x, dx, pad, W - pad), room(y, dy, pad, H - pad));
      if (maxT < 0.3) { dx = -dx; dy = -dy; maxT = Math.min(room(x, dx, pad, W - pad), room(y, dy, pad, H - pad)); }
      const dur = Math.max(0.1, Math.min(0.5 + rng() * 2.0, maxT));
      segs.push([t, t + dur, x, y, dx * speed, dy * speed]); x += dx * speed * dur; y += dy * speed * dur; t += dur;
    }
    out.push({ segs, swings, k: 0, x0, y0, sw: 0 });
  }
  return out;
}
function aumAiPosAt(n, t) {
  const S = n.segs; let k = n.k;
  while (k < S.length - 1 && t >= S[k][1]) k++;
  while (k > 0 && t < S[k][0]) k--;
  n.k = k; const s = S[k], dt = Math.max(0, Math.min(t, s[1]) - s[0]);
  return [s[2] + s[4] * dt, s[3] + s[5] * dt, s[4]];
}
function aumAiStart() {
  const G = AUM.G, seed = Math.floor(aumRnd() * 2147483647), npcs = aumAiNpcs(seed), pos = {};
  G.ps.forEach((p, i) => { pos[p.side] = [Math.round(npcs[i].x0), Math.round(npcs[i].y0), 0]; });
  aumGo('mg', { mg: { k: 'aifake', seed, pos, out: {}, outN: 0, by: {}, kills: {}, sw: [], swId: 0 } }, (AUM_AI.ready + AUM_AI.sec) * 1000, aumAiEnd);
  AUM.sec.aiCd = {};
  const mg = G.ph.mg, bots = G.ps.filter(p => p.bot);
  if (bots.length) aumAiBots(mg, bots);
}
function aumAiAlive(mg) { return AUM.G.ps.filter(p => mg.out[p.side] == null); }
function aumAiInput(p, a, mg) {
  if (mg.out[p.side] != null || mg.ended) return;
  const v = a.v || {}, x = Math.max(0, Math.min(AUM_AI.W, Number(v.x) || 0)), y = Math.max(0, Math.min(AUM_AI.H, Number(v.y) || 0));
  mg.pos[p.side] = [Math.round(x), Math.round(y), v.f ? 1 : 0];
  if (v.s) aumAiSwing(p, mg, x, y); else aumPush();
}
function aumAiSwing(p, mg, x, y) {
  const now = aumNow();
  if (now - (AUM.sec.aiCd[p.side] || 0) < AUM_AI.cd * 1000 - 300 || aumMgT(AUM.G.ph, AUM_AI.sec) < 0) return;
  AUM.sec.aiCd[p.side] = now;
  mg.sw.push({ id: ++mg.swId, x: Math.round(x), y: Math.round(y) }); if (mg.sw.length > 8) mg.sw.shift();
  AUM.G.ps.forEach(q => {
    if (q === p || mg.out[q.side] != null) return;
    const [qx, qy] = mg.pos[q.side];
    if (Math.hypot(qx - x, qy - y) <= AUM_AI.bat) { mg.out[q.side] = ++mg.outN; mg.by[q.side] = p.side; mg.kills[p.side] = (mg.kills[p.side] || 0) + 1; }
  });
  aumPush(true);
  if (aumAiAlive(mg).length <= 1) aumLater(1600, aumAiEnd);
}
function aumAiEnd() {
  const G = AUM.G, mg = G.ph.mg; if (!aumMgOk(mg) || mg.k !== 'aifake') return;
  const score = s => (mg.out[s] == null ? 1000 : mg.out[s] * 10) + (mg.kills[s] || 0);
  aumMgEnd(aumRank(G.ps.map(p => p.side), (o, s) => score(o) > score(s)));
}
function aumAiBots(mg, bots) {
  const st = {};
  bots.forEach(p => { const [x, y] = mg.pos[p.side]; st[p.side] = { x, y, vx: 0, vy: 0, until: 0, idle: true, next: 5 + aumRnd() * 6, tgt: null }; });
  const npcs = aumAiNpcs(mg.seed);
  let last = aumMgT(AUM.G.ph, AUM_AI.sec);
  const tick = () => {
    if (!aumMgOk(mg)) return;
    const t = aumMgT(AUM.G.ph, AUM_AI.sec), dt = Math.max(0, Math.min(0.3, t - last)); last = t;
    if (t >= 0) bots.forEach(p => {
      const b = st[p.side]; if (mg.out[p.side] != null) return;
      if (t >= b.until) {
        if (!b.idle || aumRnd() < 0.35) { b.idle = true; b.vx = b.vy = 0; b.until = t + 0.25 + aumRnd() * 1.4; }
        else {
          b.idle = false;
          let d = AUM_AI_D8[Math.floor(aumRnd() * 8)];
          if (b.tgt) { const ang = Math.atan2(b.tgt[1] - b.y, b.tgt[0] - b.x); d = AUM_AI_D8[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]; }
          b.vx = d[0] * AUM_AI.speed; b.vy = d[1] * AUM_AI.speed; b.until = t + 0.4 + aumRnd() * 1.6;
        }
      }
      b.x = Math.max(AUM_AI.r, Math.min(AUM_AI.W - AUM_AI.r, b.x + b.vx * dt)); b.y = Math.max(AUM_AI.r, Math.min(AUM_AI.H - AUM_AI.r, b.y + b.vy * dt));
      mg.pos[p.side] = [Math.round(b.x), Math.round(b.y), b.vx < 0 ? 1 : 0];
      if (t >= b.next - 3 && !b.tgt) {
        const foes = AUM.G.ps.filter(q => q !== p && mg.out[q.side] == null);
        if (foes.length && aumRnd() < 0.4) { const q = foes[Math.floor(aumRnd() * foes.length)]; b.tgt = mg.pos[q.side].slice(0, 2); }
        else { const n = npcs[4 + Math.floor(aumRnd() * AUM_AI.npc)]; b.tgt = aumAiPosAt(n, t).slice(0, 2); }
      }
      if (t >= b.next || (b.tgt && Math.hypot(b.tgt[0] - b.x, b.tgt[1] - b.y) < AUM_AI.bat * 0.7 && t >= b.next - 3)) {
        b.tgt = null; b.next = t + AUM_AI.cd + 0.5 + aumRnd() * 6;
        aumAiSwing(p, mg, b.x, b.y);
      }
    });
    aumPush();
    aumLater(120, tick);
  };
  aumLater(AUM_AI.ready * 1000, tick);
}
/* 종류마다 { 이름, 시작, 입력 } · 화면은 60-mini-view.js 가 v 를 더한다 */
const AUM_MG = { bj: { n: '블랙잭', start: aumBjStart, input: aumBjInput }, portal: { n: '포탈 지후', start: aumPortalStart, input: aumPortalInput }, quiz: { n: '초성 퀴즈', start: aumQuizStart, input: aumQuizInput }, horse: { n: '경마장', start: aumHorseStart, input: aumHorseInput }, cups: { n: '야바위', start: aumCupsStart, input: aumCupsInput }, roulette: { n: '러시안 룰렛', start: aumRrStart, input: aumRrInput }, nunchi: { n: '눈치게임', start: aumNunchiStart, input: aumNunchiInput }, jnunchi: { n: '지후 눈치게임', start: aumJnStart, input: aumJnInput }, cross: { n: '길건너 지후들', start: aumCrossStart, input: aumCrossInput }, aifake: { n: 'AI인척하기', start: aumAiStart, input: aumAiInput } };
