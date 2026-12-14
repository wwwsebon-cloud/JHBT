// 3:3 팀 경쟁전 1단계 시험 (헤드리스 · 소리 끔 · 실서버 막힘): node tools/aitest/t3-test.js
// 개인 토큰 · 차례 · 주인 · 남의 유닛 옮기기 · 라운드마다 순서 · 한 판 끝까지
const { aiOpen } = require('./ai.js');
(async () => {
  const g = await aiOpen({ q: 't3=1' }); let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  try {
    await g.until("S.arc && S.arc.kind === 't3' && S.phase === 'deploy' && S.t3", 20000);
    ok(await g.js("S.t3.p.length === 3 && S.pool.join() === T3.TEAM.join()"), '팀 3종 카드 · 사람 3');
    ok(await g.js("S.round === 1 && t3Cur() === 0 && S.tok.a === T3.INC[0]"), '1라운드 사람 0 · 토큰 4');
  } catch (e) { ok(false, '시작: ' + e.message); }
  const r = await g.js(`(() => {
    const o = {};
    /* 사람 0: 화염 소환 (2) */ const t0 = S.place.a.findIndex(p => !p); S.pick = 0; tapTile(t0); o.ow0 = S.place.a[t0] && S.place.a[t0].ow; o.tok0 = S.tok.a;
    return { o, t0 };
  })()`);
  await g.until("S.phase === 'deploy'", 5000);
  const r2 = await g.js(`(() => { const o = {}; o.tokBefore = S.tok.a; tokSkip(); return o; })()`);
  await g.until("S.phase === 'deploy' && t3Cur() === 1", 5000).catch(() => {});
  const r3 = await g.js(`(() => {
    const o = { cur: t3Cur(), tok: S.tok.a, p0: S.t3.p[0].tok };
    /* 사람 1: 남의 유닛 옮기기 → 막힘 */ const tt = S.place.a.findIndex(p => p && p.ow === 0); S.moveSel = null; tapTile(tt); o.moveBlocked = S.moveSel == null;
    /* 사람 1: 사람 0 의 화염에 합성 → 주인 그대로 · 토큰 2 × 0.7 */ const t1 = S.tok.a; S.pick = 0; tapTile(tt); o.mergeOw = S.place.a[tt].ow; o.mergeLv = S.place.a[tt].lv; o.paid = Math.round((t1 - S.tok.a) * 10) / 10;
    return o; })()`);
  ok(r.o.ow0 === 0, '사람 0 이 놓은 유닛 주인 0');
  ok(r3.cur === 1 && r3.tok === 4 && r3.p0 === r2.tokBefore, `완료 → 사람 1 (토큰 ${r3.tok} · 사람 0 남은 ${r3.p0})`);
  ok(r3.moveBlocked, '남의 유닛 옮기기 막힘');
  await g.until("S.phase === 'deploy'", 5000).catch(() => {});
  const r4 = await g.js(`({ ow: S.place.a.find(p => p && p.id === 'fire').ow, lv: S.place.a.find(p => p && p.id === 'fire').lv })`);
  ok(r4.ow === 0 && r4.lv === 2 && r3.paid === 1.4, `합성 주인 그대로 · Lv2 · 낸 토큰 ${r3.paid}`);
  /* 남은 사람 모두 완료 → 전투 → 2라운드 첫 사람 1 */
  for (let i = 0; i < 4; i++) { await g.js("S.phase === 'deploy' && tokSkip()"); await new Promise(z => setTimeout(z, 400)); }
  try { await g.until("S.round === 2 && S.phase === 'deploy'", 120000); const o = await g.js("({ cur: t3Cur(), p0: S.t3.p[0].tok, order: S.t3.order.join() })");
    ok(o.cur === 1 && o.order === '1,2,0', `2라운드 순서 ${o.order}`);
    ok(o.p0 === r3.p0 + 3, `사람 0 토큰 ${o.p0}`);
  } catch (e) { ok(false, '2라운드: ' + e.message); }
  ok(!g.errors.length, '오류 ' + JSON.stringify(g.errors.slice(0, 3)));
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
