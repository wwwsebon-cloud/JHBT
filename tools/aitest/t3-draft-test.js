// 3:3 밴픽 시험: 매칭 → 밴 · 찜 → 픽 → 5초 준비 → 전장 → 한 판 끝 → 결과 화면
// node tools/aitest/t3-draft-test.js [스크린샷 폴더] [가로x세로]
const { aiOpen } = require('./ai.js'), path = require('path');
(async () => {
  const dir = process.argv[2], size = process.argv[3] || '1280x720', g = await aiOpen({ q: 't3=1', size, fonts: true }); let fail = 0, n = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; }, wait = ms => new Promise(z => setTimeout(z, ms));
  const shot = async nm => { if (dir) await g.shot(path.join(dir, `t3d-${size}-${++n}-${nm}.png`)); };
  try {
    ok(await g.until("T3D && T3D.sc === 'match'", 8000), '매칭 화면'); await wait(2600); await shot('match');
    ok((await g.tap('#t3d .start')).ok, '밴픽 시작 버튼'); const seq = []; for (let i = 0; i < 400; i++) { const q = await g.js("T3D && T3D.sc === 'find' ? T3D.in.size : -1"); if (q < 0) break; if (seq[seq.length - 1] !== q) { seq.push(q); if (q === 4 && !seq.sh) { seq.sh = 1; await shot('find'); } if (q === 6) { await g.until("$('t3d').classList.contains('ok')", 3000); await wait(500); await shot('found'); } } await wait(70); } ok(seq[seq.length - 1] === 6, '여섯 자리 ' + seq.join(' → '));
    ok(await g.until("T3D && T3D.stage === 'ban'", 4000), '소개 뒤 저절로 밴'); await wait(900);
    const p = await g.js("({ n: new Set(T3D.pool).size, r: [0, 1, 2, 3].map(r => T3D.pool.filter(id => t3Role(id) === r).length).join() })"); ok(p.n === 24 && p.r === '6,8,7,3', `24종 · 역할 비율 ${p.r}`);
    await wait(1500); await g.tap('#t3d .cd:nth-child(2)'); await g.tap('#t3d [data-t3d="rsv"]'); await g.tap('#t3d .cd:nth-child(7)'); await shot('ban'); const tb = Date.now(); await g.tap('#t3d [data-t3d="ban"]');
    const b = await g.js("({ rsv: T3D.rsv === T3D.pool[1], ban: T3D.myBan === T3D.pool[6] })"); ok(b.rsv && b.ban, '찜 · 밴 ' + JSON.stringify(b));
    ok(await g.until("T3D.stage === 'reveal' && T3D.seen", 5000), `밴 공개 · 밴 뒤 ${Date.now() - tb}ms`); await shot('reveal');
    const v = await g.js("({ n: Object.keys(T3D.ban).length, a: new Set(['a0', 'a1', 'a2'].map(k => T3D.ban[k])).size, mate: ['a0', 'a1', 'a2'].every(k => T3D.ban[k] !== T3D.pool[1]) })"); ok(v.n === 6 && v.a === 3 && v.mate, '밴 6개 · 팀원은 찜을 안 건드림');
    let cut = false; for (let i = 0; i < 400; i++) { const s = await g.js("T3D && { st: T3D.stage, me: T3D.cur === t3dMe(), sel: T3D.sel, c: !!document.querySelector('#t3d .ct') }"); if (!s || s.st === 'final') break;
      if (s.c && !cut) { cut = true; await wait(350); await shot('cut'); }
      if (s.me) { if (!s.sel) await g.js("document.querySelector('#t3d .cd:not([disabled])').click()"); await wait(150); await shot('myturn'); ok((await g.tap('#t3d [data-t3d="pick"]')).ok, '내 픽'); await wait(400); } await wait(120); }
    const f = await g.js("({ st: T3D.stage, n: new Set(Object.values(T3D.pick)).size, hit: Object.values(T3D.pick).some(id => Object.values(T3D.ban).includes(id)), a: t3dTeam('a'), seat: T3D.seat.join() })"); ok(f.st === 'final' && f.n === 6 && !f.hit, '팀 완성 · 6종 겹침 없음');
    const t0 = Date.now(); await wait(1300); await shot('final');
    ok(await g.until("S.phase === 'deploy' && t3On()", 9000), '전장으로'); const sec = (Date.now() - t0) / 1000; ok(sec > 4 && sec < 7.5, `준비 ${sec.toFixed(1)}초`); await wait(180); await shot('slide'); await wait(1100);
    const d = await g.js("({ gone: !$('t3d'), deck: S.deck.a.join(), pool: S.pool.join(), ord: S.t3.order.join(), e: S.place.e.filter(Boolean).length, cards: document.querySelectorAll('#pool .pcard').length })"); ok(d.gone && d.deck === f.a.join() && d.pool === d.deck && d.ord === f.seat && d.e > 0 && d.cards === 3, '고른 3종 · 픽 순서대로 배치 ' + JSON.stringify(d)); await wait(1500); await shot('deploy');
    for (let k = 0; k < 900; k++) { const st = await g.js("({ ph: S.phase, me: S.t3 && t3Cur() === 0, i: S.place.a.findIndex(p => !p), r: S.round })"); if (st.ph === 'idle') break;
      if (st.ph === 'deploy' && st.me) await g.js("(() => { if (!S.__t) S.__t = {}; if (!S.__t[S.round] && S.round < 3) { S.__t[S.round] = 1; const i = [0, 1, 2].find(i => tokCost(S.pool[i], 'a', true) <= S.tok.a && canPlaceNew('a', S.pool[i])); if (i != null) { S.pick = i; S.t3.mode = 'p'; tapTile(S.place.a.findIndex(p => !p)); return; } } tokSkip(); })()"); await wait(350); }
    ok(await g.until("T3D && T3D.sc === 'result'", 5000), '결과 화면'); await wait(3200); await shot('result');
    const z = await g.js("({ t: document.querySelector('#t3d .ttl').textContent, s: document.querySelector('#t3d .scr').textContent, dmg: [...document.querySelectorAll('#t3d tbody td:nth-child(3)')].map(e => e.textContent).join(' / ') })"); ok(/승리|패배|무승부/.test(z.t) && !/^0 \/ 0 \/ 0$/.test(z.dmg), `${z.t} ${z.s} · 피해 ${z.dmg}`);
    await g.tap('#t3d [data-t3d="leave"]'); ok(await g.until("!$('t3d') && document.body.dataset.scr !== 'battle'", 3000), '로비로');
  } catch (e) { ok(false, '중단: ' + e.message); }
  ok(!g.errors.length, '오류 ' + JSON.stringify(g.errors.slice(0, 3)));
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
