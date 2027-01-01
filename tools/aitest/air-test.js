// 공중 유닛 (꿀벌) 을 쏘면 탄 · 빛줄기가 떠 있는 몸에 닿는지 (R4.15 build 3)
// node tools/aitest/air-test.js <pc|ph|flat> [사진 경로] · 하나에 20초쯤 · flat = 전투 설정의 2D 모드
const { aiOpen } = require('./ai.js'), M = process.argv[2] || 'pc';
const IDS = ['papar', 'bow', 'venom', 'star', 'sniper', 'bullet', 'teemo'];
(async () => {
  const g = await aiOpen(M === 'ph' ? { size: '412x915', mob: true, q: 'pt=1' } : { size: '1280x720' }); let bad = 0;
  try {
    await g.js(`(() => { profile.deck = ${JSON.stringify(IDS.slice(0, 5))}; ${JSON.stringify(IDS)}.forEach(i => { profile.owned[i] = 1; }); BSET.flat2d = ${M === 'flat'}; save(); })()`);
    await g.start();
    await g.js(`(() => { const me = ME(), op = OPP(); S.place[me] = Array(TILES).fill(null); S.place[op] = Array(TILES).fill(null); ${JSON.stringify(IDS)}.forEach((id, i) => { S.place[me][[0, 1, 2, 4, 7, 10, 13][i]] = { id, lv: 1 }; }); [1, 4, 7, 10, 13].forEach(t => { S.place[op][t] = { id: 'bee', lv: 1 }; }); beginCombat(); S.units.forEach(u => { u.hp = u.maxHp = u.baseMaxHp = 9e6; u.atk = 1; }); })(); 1`);
    const r = await g.js(`(async () => { const Z = () => new Promise(q => requestAnimationFrame(q)), o = {}, t0 = performance.now(), put = (k, x, y, t) => { const b = ufPos(t), d = Math.hypot(x - b.x, y - b.y) / b.r; if (!o[k] || d < o[k]) o[k] = +d.toFixed(2); }, near = (x, y) => S.units.filter(e => e.dfFly && Math.hypot(e.x - x, e.y - y) < 14)[0];
      while (performance.now() - t0 < 12000 && Object.keys(o).length < 7) { await Z();
        for (const s of S.shots) { const t = s.target; if (!t.dfFly) continue; const v = ufVis(s), p = ufWp(v[0], v[1], 14, shAir(s, v[0], v[1])); const A = ufPos(s.caster), B = ufPos(t), L = Math.hypot(B.x - A.x, B.y - A.y) || 1, d = Math.abs((p[0] - A.x) * (B.y - A.y) - (p[1] - A.y) * (B.x - A.x)) / L / B.r; o[s.caster.id] = Math.max(o[s.caster.id] || 0, +d.toFixed(2)); }
        for (const l of S.lines) { const t = near(l.x, l.y); if (t && l.air) { const p = ufWp(l.x, l.y, 14, airAt(l.air, l.went)); put(l.u.id, p[0], p[1], t); } }
        for (const b of FXC.beams) if (b.air) for (const q of beamPts(b)) { const t = near(q[0], q[1]); if (t) { const p = ufWp(q[0], q[1], 14, q[2]); put('빛줄기', p[0], p[1], t); } }
        ${process.argv[3] ? "if (performance.now() - t0 > 2500 && S.shots.length + FXC.beams.length > 2 && !window.__sh) { window.__sh = 1; S.paused = true; break; }" : ''} } return o; })()`);
    if (process.argv[3]) { await g.shot(process.argv[3]); }
    else { if (Object.keys(r).length < 4) { bad++; console.log('FAIL 공중을 쏜 것이 적다'); } for (const [k, d] of Object.entries(r)) { const ok = d < 1; if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', k, `몸과 몸을 잇는 길에서 벌 반지름의 ${d}배`); } }
    if (g.errors.length) { bad++; console.log('FAIL 오류', JSON.stringify([...new Set(g.errors)].slice(0, 3))); }
  } finally { g.close(); }
  console.log(M, bad ? '실패 ' + bad : '모두 통과'); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(M, '실패', e.message.slice(0, 300)); process.exitCode = 1; });
