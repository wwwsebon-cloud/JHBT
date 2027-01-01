// 솔로 디펜스 자동 측정기 (R3.15 · 디펜스 밸런스) — 헤드리스로 디펜스 한 판을 끝까지 돌리고 웨이브마다 기록한다
// node tools/dfsim/dfsim.js [덱 이름 …] [--max 200] [--runs 1] [--json 결과.json]
//   덱 이름: tools/dfsim/decks.json 의 키 (없으면 전부) · 결과: 덱마다 도달 웨이브 · 웨이브별 (남은 라이프 · 필드 적 수 · 토큰 · 지후 수)
// 봇 (괜찮은 유저 흉내): 0.5초마다 ① 빈 자리가 있으면 소환 (덱에서 가장 적게 가진 지후 · pref 가중치) ② 영구 업그레이드 ③ 레벨이 낮은 지후 업그레이드
'use strict';
const fs = require('fs'), path = require('path');
const { aiOpen } = require('../aitest/ai.js');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const MAXW = +opt('--max', 200), RUNS = +opt('--runs', 1), OUT = opt('--json', null), RANK = +opt('--rank', 0); const SET = opt('--set', ''); const DMG = +opt('--dmg', 1); // --dmg 3 = 내 지후 공격력 ×3 (실력 좋은 유저 흉내) // --set "DF2.CV.r = 1.07; DF2.PU.g = 1.3" (게임 안 코드 · 판 시작 전) // --rank 1~5 = 모든 지후 랭크 (A ~ SSS) · 0 = 측정 프로필 그대로
const DECKS = JSON.parse(fs.readFileSync(path.join(__dirname, 'decks.json'), 'utf8'));
const names = A.filter((a, i) => !a.startsWith('--') && !(i && A[i - 1].startsWith('--')));
const pick = names.length ? names : Object.keys(DECKS);

const BOT = `(() => {
  const D = window.__dfm = window.__dfm || {};
  D.setup = (deck) => { deck.forEach(id => { profile.owned[id] = Math.max(1, profile.owned[id] | 0); }); profile.deck = deck.slice(); D.log = []; D.lastW = 0; D.botT = 0; };
  // 가성비 봇: 할 수 있는 일 (소환 · 지후 업그레이드 · 영구 업그레이드) 마다 늘어날 DPS ÷ 토큰을 매겨 가장 좋은 것 · 못 사면 모은다
  // DPS 는 지후마다 실제로 넣은 피해 (약 10초 평균 · r._d) · 아직 없으면 디펜스 토큰에서 짐작 (토큰 = 2 × (점수 ÷ 69)^0.75)
  D.obs = (c) => { c.ros.forEach(r => { const u = df2Unit(r); if (!u) return; const d = u.dmgDealt || 0; if (r._u !== u.uid) { r._u = u.uid; r._p = d; return; } const rate = (d - r._p) / 0.5; r._p = d; r._d = r._d == null ? rate : r._d * 0.95 + rate * 0.05; }); };
  D.bot = (pref) => { const c = S.cw; if (!c || !c.v2 || S.phase !== 'combat' || c.endK) return; D.obs(c);
    const w = id => (pref && pref[id]) || 1, O = [], upC = lv => (typeof coUpCost === 'function' ? coUpCost(lv) : CO.UP[lv - 1]);
    const pm = id => coUpM(coUpLv(0, id)), rd = r => Math.max(1, r._d || 0), prior = id => 69 * Math.pow(df2Cost(id) / 2, 1.33);
    const base = id => { const L = c.ros.filter(r => r.id === id && !r.dead && r._d != null); return (L.length ? L.reduce((a, r) => a + rd(r) / lvMult(r.lv, CHARS[r.id]), 0) / L.length / pm(id) : prior(id)) * w(id); }; /* Lv1 · 영구 1 기준 한 기 DPS */
    const aa = id => { const r0 = CHARS[id].range; return (r0 === 'melee' ? 0 : +r0) >= DF2.AIR_R; }, nAir = c.ros.filter(r => !r.dead && aa(r.id)).length, needAir = c.wave >= 25 && nAir < 4; /* 플라잉한철 (35웨이브) 전에 대공 4기 */
    if (c.ros.length < DF2.MAX) c.deck.forEach(id => O.push({ k: 's', id, cost: df2SumCost(id), g: base(id) * pm(id) * (needAir && aa(id) ? 20 : 1) }));
    if (needAir && c.ros.length >= DF2.MAX && c.deck.some(aa)) { const x = c.ros.filter(r => !aa(r.id)).sort((a, b) => a.lv - b.lv)[0]; if (x && c.tok >= Math.min(...c.deck.filter(aa).map(df2SumCost))) { df2Pull(x); c.ros.splice(c.ros.indexOf(x), 1); } } /* 자리가 꽉 찼으면 대공이 아닌 가장 낮은 지후를 빼고 대공을 넣는다 */
    c.ros.forEach(r => { if (!r.dead && df2Unit(r) && r.lv < df2MaxLv(r.id) && r.id !== 'forge') O.push({ k: 'u', r, cost: df2UpCost(r.id, r.lv), g: (r._d != null ? rd(r) * w(r.id) : base(r.id) * pm(r.id) * lvMult(r.lv, CHARS[r.id])) * (lvMult(r.lv + 1, CHARS[r.id]) / lvMult(r.lv, CHARS[r.id]) - 1) }); });
    if (c.cpu) c.deck.forEach((id, i) => { const lv = coUpLv(0, id), cost = upC(lv), L = c.ros.filter(r => coUpKey(r.id) === coUpKey(id) && !r.dead); if (cost && L.length) O.push({ k: 'p', i, cost, g: L.reduce((a, r) => a + (r._d != null ? rd(r) : base(id) * pm(id)), 0) * w(id) * (coUpM(lv + 1) / coUpM(lv) - 1) }); });
    if (!O.length) return; const few = c.ros.filter(r => !r.dead).length < 4; O.forEach(o => o.q = few && o.k === 's' ? 100 / o.cost : o.g / Math.max(0.5, o.cost)); O.sort((a, b) => b.q - a.q); /* 처음 4기는 싼 지후부터 (초반에 새지 않게) */
    const best = O[0], aff = O.filter(o => o.cost <= c.tok + 1e-9); if (!aff.length) return; const x = aff[0]; if (x !== best && x.q < best.q * 0.6 && c.ros.filter(r => !r.dead).length >= 4) return; /* 훨씬 좋은 것을 위해 모은다 */
    if (x.k === 's') { const used = new Set(c.ros.map(r => r.t)); let t = 0; while (used.has(t) && t < TILES - 1) t++; df2Summon(x.id, t); }
    else if (x.k === 'u') df2Up(df2Unit(x.r)); else coUpBuy(x.i);
  };
  D.dmg = 1;
  D.run = (pref, maxW, ms) => { const t0 = performance.now(), c = S.cw; if (!c) return { done: true, why: 'no cw' };
    S.fast = true;
    while (performance.now() - t0 < ms) {
      if (S.phase !== 'combat' || !S.cw || S.cw !== c) return { done: true, wave: c.wave, why: 'end', log: D.log };
      if (c.wave !== D.lastW) { D.log.push({ w: D.lastW, lives: c.lives, ne: c.ne, tok: Math.round(c.tok * 10) / 10, n: c.ros.length, lv: c.ros.reduce((a, r) => a + r.lv, 0), t: Math.round(S.time) }); D.lastW = c.wave; if (c.wave > maxW) return { done: true, wave: c.wave, why: 'max', log: D.log }; }
      if ((D.botT -= 1 / 60) <= 0) { D.botT = 0.5; D.bot(pref); if (D.dmg !== 1) for (const u of S.units) if (u.alive && u.side === c.me && !u._dk) { u._dk = 1; u.atk *= D.dmg; } }
      stepCombat(1 / 60);
    }
    return { done: false, wave: c.wave, lives: c.lives, ne: c.ne };
  };
  return 'ok';
})()`;

(async () => {
  const res = {};
  for (const name of pick) {
    const dk = DECKS[name]; if (!dk) { console.log('없는 덱', name); continue; }
    for (let k = 0; k < RUNS; k++) {
      const g = await aiOpen(); const t0 = Date.now();
      try {
        await g.js(BOT);
        await g.js(`__dfm.setup(${JSON.stringify(dk.deck)})`);
        if (SET) await g.js(SET);
        if (DMG !== 1) await g.js(`__dfm.dmg = ${DMG}`);
        await g.js('dfGo()');
        const ok = await g.until("S.cw && S.cw.v2 && S.phase === 'combat'", 20000); if (!ok) throw new Error('디펜스 시작 실패 ' + (await g.js('S.phase')));
        await g.js(`if (S.cw) S.cw.auto = false; const rk = ${RANK || dk.rank || 0}; if (rk) S.enh = { a: { _: rk }, e: {} }`);
        let r; for (;;) { r = await g.js(`__dfm.run(${JSON.stringify(dk.pref || null)}, ${MAXW}, 8000)`); if (r.done) break; process.stdout.write(`\r${name} #${k + 1} 웨이브 ${r.wave} 라이프 ${r.lives} 필드 ${r.ne}   `); }
        const wave = r.wave, log = r.log || [];
        (res[name] = res[name] || []).push({ wave, why: r.why, sec: Math.round((Date.now() - t0) / 1000), log });
        console.log(`\r${name} #${k + 1}: 웨이브 ${wave} (${r.why}) · ${Math.round((Date.now() - t0) / 1000)}초 · 오류 ${g.errors.length}${g.errors.length ? ' ' + g.errors[0].slice(0, 160) : ''}`);
      } catch (e) { console.log(`\r${name} #${k + 1}: 실패 ${e.message}`); }
      g.close();
    }
  }
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.map(x => x.wave)]))));
})();
