// 투사체가 쏜 지후의 몸에서 나가는지 (R4.11 build 2 · 평면 전장에서 엉뚱한 곳에서 나간 적이 있다)
// node tools/aitest/shot-test.js <pc-n|ph-n|pc-df|ph-df|pc-co|ph-co> [사진 경로] · 하나에 20 ~ 40초
const { aiOpen } = require('./ai.js'), M = process.argv[2] || 'pc-df', [dev, kind] = M.split('-');
const IDS = ['fire', 'bbgun', 'venom', 'star'];
(async () => {
  const g = await aiOpen(dev === 'ph' ? { size: '412x915', mob: true, q: 'pt=1' } : { size: '1280x720' }); let bad = 0;
  try {
    await g.js(`(() => { profile.deck = ${JSON.stringify([...IDS, 'ice'])}; profile.deck.forEach(i => { profile.owned[i] = 1; }); profile.en.n = 5; save(); })()`);
    if (kind === 'n') {
      await g.start();
      await g.js(`(() => { const me = ME(), op = OPP(); S.place[me] = Array(TILES).fill(null); S.place[op] = Array(TILES).fill(null); [0, 4, 7, 8].forEach((t, i) => { S.place[me][t] = { id: ${JSON.stringify(IDS)}[i], lv: 1 }; S.place[op][t] = { id: 'titanium', lv: 5 }; }); beginCombat(); })(); 1`);
    } else {
      await g.js(kind === 'co' ? `coOpen(); COL.mate = COL.mate || { nick: '동료', lv: 5 }; COL.mate.deck = ['fire','ice','sword','guardian','bbgun']; coGo(); 1` : 'df2Start(); 1');
      await g.until("S.cw && S.cw.v2 && S.phase === 'combat'", 20000);
      await g.js(`S.cw.tok = 200; ${kind === 'co' ? '[4,7,10,13]' : '[0,1,2,4]'}.forEach((t, i) => df2Summon(${JSON.stringify(IDS)}[i], t)); 1`);
    }
    await g.until('S.shots.length > 0', 30000);
    const r = await g.js(`(async () => { const Z = ms => new Promise(q => setTimeout(q, ms)), o = {}, t0 = performance.now();
      while (performance.now() - t0 < 9000 && Object.keys(o).length < 4) { for (const s of S.shots) { const u = s.caster; if (s.sx == null || !u.alive || o[u.id] || Math.hypot(u.x - s.sx, u.y - s.sy) > 3) continue; const a = ufPos(u), b = ufWp(s.sx, s.sy, 14); o[u.id] = [Math.round(Math.hypot(a.x - b[0], a.y - b[1])), Math.round(a.r)]; } await Z(16); } return o; })()`);
    if (Object.keys(r).length < 2) { bad++; console.log('FAIL 투사체를 못 봄', JSON.stringify(r)); }
    for (const [id, [d, R]] of Object.entries(r)) { const ok = d <= R; if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', id, `몸에서 ${d}px (반지름 ${R})`); }
    if (g.errors.length) { bad++; console.log('FAIL 오류', JSON.stringify([...new Set(g.errors)].slice(0, 3))); }
    if (process.argv[3]) await g.shot(process.argv[3]);
  } finally { g.close(); }
  console.log(M, bad ? '실패 ' + bad : '모두 통과'); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(M, '실패', e.message.slice(0, 300)); process.exitCode = 1; });
