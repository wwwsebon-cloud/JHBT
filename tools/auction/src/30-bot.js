// ── 경매 모드 봇: 공개된 것만 본다 (가려진 입찰가와 남의 골드를 모른다) ──
const aumMind = () => ({ greed: 0.85 + aumRnd() * 0.4, thrift: 0.1 + aumRnd() * 0.2, bluff: aumRnd() });
function aumLotVal(p, lot) { const G = AUM.G, O = G.ps.filter(x => x !== p), my = aumFP(p), av = O.reduce((t, x) => t + aumFP(x), 0) / O.length; let v = 0;
  lot.units.forEach(u => { v += { common: 12, rare: 20, epic: 32, legend: 52 }[u.r] * (u.id ? 0.6 + 0.8 * aumSc(u.id) : 0.95) * [1, 1.8, 3.2][u.lv - 1]; });
  lot.ex.forEach(e => { v += e.k === 'gold' ? e.n : e.k === 'levelup' ? Math.min(45, 6 * p.units.length) : AUM_IT[e.k].gold && G.round >= AUM_C.ROUNDS ? 2 : AUM_IT[e.k].val; });
  return v * (1 + 0.22 * (G.round - 1)) * (my < av * 0.9 ? 1.25 : my > av * 1.25 ? 0.85 : 1) * (G.round >= AUM_C.ROUNDS ? 1.35 : 1) * AUM.bots[p.side].greed; }
function aumBotPlan(p, ph) { const G = AUM.G, M = AUM.bots[p.side], st = AUM_C.BID, left = aumLeftN(), last = G.round >= AUM_C.ROUNDS;
  let mx = Math.min(aumLotVal(p, ph.lot) * (0.8 + aumRnd() * 0.4), p.gold - (last ? (left <= 1 ? 0 : p.gold * 0.4 / Math.max(1, left - 1)) : p.gold * M.thrift)); if (last && left <= 1) mx = p.gold; /* 마지막 경매는 올인 */ mx = Math.max(0, Math.floor(mx / st) * st);
  const q = { mx, to: mx, k: 'honest', up: false };
  if (mx < st * 2 && aumRnd() < 0.6 || aumRnd() < 0.05) { q.k = 'pass'; q.to = 0; }
  else { const r = aumRnd(); q.k = r < 0.35 ? 'honest' : r < 0.35 + 0.25 * (0.5 + M.bluff) ? 'bluff' : r < 0.85 ? 'sniper' : 'low';
    if (q.k === 'low') q.to = Math.floor(mx * (0.35 + aumRnd() * 0.3)); if (q.k === 'bluff') { q.pk = Math.min(p.gold, Math.floor(mx * (1.2 + aumRnd() * 0.4)) + st); q.to = Math.floor(mx * (0.7 + aumRnd() * 0.3)); } if (q.k === 'sniper') q.dc = aumRnd() < 0.5 ? 0 : st; }
  AUM.sec.plan[p.side] = q; }
function aumBotBid(p, ph) { let q = AUM.sec.plan[p.side]; if (!q) { aumBotPlan(p, ph); q = AUM.sec.plan[p.side]; } /* 도중에 봇이 된 사람 */ if (q.k === 'pass') return;
  const st = AUM_C.BID, op = aumOpenNow(ph), left = aumLeft(ph) / 1000, cur = ph.bids[p.side] || 0;
  if (op && !q.up) { const top = Math.max(0, ...FF_S.filter(s => s !== p.side).map(s => ph.bids[s])); if (top > q.mx) { q.up = true; q.to = Math.floor(q.mx * (0.25 + aumRnd() * 0.35)); } else if (top >= cur && top > 0) q.to = Math.min(q.mx, top + st * (aumRnd() < 0.7 ? 1 : 2)); }
  let w = q.to; if (op) { if (q.k === 'bluff' && !q.up) w = q.pk; else if (q.k === 'sniper') w = q.dc; } w = clamp(Math.floor(w / st) * st, 0, Math.floor(p.gold / st) * st); if (w === cur) return;
  const g = Math.abs(w - cur), n = left < 1.5 ? g : Math.max(st, Math.ceil(g * (0.3 + aumRnd() * 0.5) / st) * st); aumHandle(AUM.G.ps.indexOf(p), { k: 'bid', v: cur + Math.sign(w - cur) * Math.min(n, g) }); }
function aumBotPrep(p, ph, ms) { const G = AUM.G, dm = ph.to === 'dm', L = []; Object.keys(p.items).forEach(k => { for (let i = 0; i < p.items[k]; i++) if (!(dm ? AUM_IT[k].gold : k === 'shield' || k === 'tough' || k === 'crush' && aumRnd() < 0.5)) L.push(k); });
  let t = 700 + aumRnd() * 900; L.forEach(k => { if (t > ms - 600) return; aumLater(t, () => { if (G.ph !== ph) return; let C = G.ps.filter(x => x !== p); if (k === 'crush') C = C.filter(x => x.units.length > 1).sort((a, b) => aumFP(b) - aumFP(a)).slice(0, 1); if (k === 'isteal' || k === 'icrush') C = C.filter(x => aumItN(x) > 0); if (AUM_IT[k].tg && !C.length) return; aumUse(p, k, AUM_IT[k].tg ? aumOf(C).side : null); }); t += 500 + aumRnd() * 900; }); }
