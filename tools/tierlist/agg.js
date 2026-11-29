// 티어 시뮬 결과 → 티어 (R2.22.2 · R1 tools/tierlist/agg.js 를 R2 에 맞게 + 안정도 · 지난 티어 비교)
//   node tools/tierlist/agg.js <작업폴더> [부트스트랩 횟수=100]
// 팀 실력 모델 (Bradley-Terry): 지후마다 점수 s · P(아군 승) = σ(Σ아군 s − Σ적 s) 가 모든 판의 「결과 점수」 y = 0.5 + (아군 − 적 남은 체력 비율 평균) / 2 에 가장 잘 맞게 (L2 λ 0.5 · 뉴턴법)
// 표시 승률 = σ(s) (50% = 평균) · 오차 = 헤세 역행렬 대각 · 티어 = 점수가 크게 벌어지는 곳에서 6개 (1차원 최적 k-평균 · 한 티어 최소 2기 · R2.26 부터 SS ~ D · 예전 S ~ D 5개)
// 강화 (R2.22.2): 안정도 = 판을 다시 뽑아 (부트스트랩) 맞췄을 때 같은 티어가 나온 비율 · 지난 티어 = index.html 의 TIER_SC 띠 · 실제 승률 · 피해 비중 · 판 수
const fs = require('fs'), path = require('path');
const W = process.argv[2], BOOT = process.argv[3] != null ? +process.argv[3] : 100;
const recs = [];
for (const f of fs.readdirSync(W).filter(f => /^(t5_\d+|pm)\.jsonl$/.test(f))) for (const line of fs.readFileSync(path.join(W, f), 'utf8').split('\n')) if (line) { try { recs.push(JSON.parse(line)); } catch (e) {} }
recs.sort((a, b) => a.g - b.g);
const { sig, fit: fitN, invDiag, tierOf } = require('./bt.js'), fit = (G, lambda) => fitN(G, NID, lambda); // R3.10: 계산은 bt.js (tier.js 정밀 적응형 표본과 같이 쓴다)
// 판 → 모델 입력
const idx = new Map(), ids = [], st = {}; let errs = 0, timed = 0, tsum = 0, rsum = 0, pm = 0;
const I = k => { if (!idx.has(k)) { idx.set(k, idx.size); ids.push(k); } return idx.get(k); };
const games = [];
for (const r of recs) {
  if (!r.r || r.r.w === 'err') { errs++; continue; }
  if (r.r.timed) timed++; tsum += r.r.t || 0; if (r.r.rounds) { pm++; rsum += r.r.rounds; }
  const a = r.a.map(I), e = r.e.map(I); games.push({ a, e, y: r.r.y, x: [...a.map(i => [i, 1]), ...e.map(i => [i, -1])] });
  const tot = { a: 0, e: 0 }; (r.r.rows || []).forEach(x => { tot[x.side] += x.dealt; });
  for (const [side, L] of [['a', r.a], ['e', r.e]]) for (const id of L) { const q = st[id] || (st[id] = { n: 0, w: 0, sh: 0 }); q.n++; q.w += r.r.w === side ? 1 : r.r.w === 'draw' ? 0.5 : 0; }
  (r.r.rows || []).forEach(x => { if (st[x.id] && tot[x.side]) st[x.id].sh += x.dealt / tot[x.side]; });
}
const NID = ids.length;
const { s, H } = fit(games), inv = invDiag(H), S0 = {}; ids.forEach((k, i) => { S0[k] = s[i]; });
const T0 = tierOf(S0);
// 안정도 (부트스트랩): 판을 같은 수만큼 다시 뽑아 (같은 판 여러 번 가능) 맞추고 티어를 다시 자른다
const same = Object.fromEntries(ids.map(k => [k, 0]));
let bs = 20261105 >>> 0; const rnd = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
for (let b = 0; b < BOOT; b++) { const G = games.map(() => games[Math.floor(rnd() * games.length)]), f = fit(G), sb = {}; ids.forEach((k, i) => { sb[k] = f.s[i]; }); const tb = tierOf(sb); ids.forEach(k => { if (tb[k] === T0[k]) same[k]++; }); }
// 지난 티어 (index.html 의 TIER_SC 띠)
const html = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8'), m = /const TIER_SC = (\{[^}]*\})/.exec(html), prevSc = m ? JSON.parse(m[1]) : {};
const band = v => v >= (process.env.LEGACY_PREV ? 101 : 90) ? 'SS' : v >= 80 ? 'S' : v >= 65 ? 'A' : v >= 40 ? 'B' : v >= 20 ? 'C' : 'D'; // 지난 TIER_SC 띠 (LEGACY_PREV=1: 예전 5티어 TIER_SC 와 비교할 때 · SS 없음)
const out = ids.map((k, i) => ({ id: k, tier: T0[k], s: +S0[k].toFixed(4), se: +Math.sqrt(Math.max(0, inv[i])).toFixed(4), wr: Math.round(sig(S0[k]) * 1000) / 10, raw: Math.round(st[k].w / st[k].n * 1000) / 10, n: st[k].n, sh: Math.round(st[k].sh / st[k].n * 5 * 100) / 100, stab: BOOT ? Math.round(same[k] / BOOT * 100) : null, prev: prevSc[k] != null ? band(prevSc[k]) : null })).sort((a, b) => b.s - a.s);
const meta = { games: games.length, errs, timed, avgT: games.length ? Math.round(tsum / games.length * 10) / 10 : 0, chars: NID, boot: BOOT, mode: pm ? 'precise' : 'quick', rounds: pm ? Math.round(rsum / pm * 10) / 10 : null }; // R3.10: 정밀 (pm.jsonl · 경기) · 간이 (t5_*.jsonl · 한 판)
fs.writeFileSync(path.join(W, 'agg.json'), JSON.stringify({ meta, rows: out }, null, 1));
const L = [meta.mode === 'precise' ? `정밀 · 경기 ${meta.games} · 오류 ${errs} · 평균 ${meta.rounds}라운드 · 경기당 전투 ${meta.avgT}초 · 지후 ${NID} · 부트스트랩 ${BOOT}` : `간이 · 판 ${meta.games} · 오류 ${errs} · 60초 판정 ${timed} (${Math.round(timed / Math.max(1, meta.games) * 100)}%) · 평균 전투 ${meta.avgT}초 · 지후 ${NID} · 부트스트랩 ${BOOT}`,
  '순위 티어 (지난) 지후          승률(±)    실제   판수 피해비중 안정도'];
out.forEach((x, i) => L.push(`${String(i + 1).padStart(3)} ${x.tier} (${x.prev || '-'}) ${x.id.padEnd(12)} ${x.wr.toFixed(1).padStart(5)}% ±${(sig(x.s) * (1 - sig(x.s)) * x.se * 164.5).toFixed(1).padStart(4)}  ${x.raw.toFixed(1).padStart(5)}% ${String(x.n).padStart(4)}  ${x.sh.toFixed(2)}  ${x.stab == null ? '-' : x.stab + '%'}`));
fs.writeFileSync(path.join(W, 'result.txt'), L.join('\n') + '\n'); console.log(L.join('\n'));
