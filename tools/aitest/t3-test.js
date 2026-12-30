// 3:3 팀 경쟁전 1단계 시험 (헤드리스 · 소리 끔 · 실서버 막힘): node tools/aitest/t3-test.js
// 개인 토큰 · 차례 · 주인 · 남의 유닛 옮기기 · 라운드마다 순서 · 한 판 끝까지
const { aiOpen } = require('./ai.js');
(async () => {
  const g = await aiOpen({ q: 't3=fix' }); let fail = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  try {
    await g.until("S.arc && S.arc.kind === 't3' && S.phase === 'deploy' && S.t3", 20000);
    await g.js("T3.HOT = true");
    ok(await g.js("S.t3.p.length === 3 && S.pool.join() === T3.TEAM.join()"), '팀 3종 카드 · 사람 3');
    ok(await g.js("S.round === 1 && t3Cur() === 0 && S.tok.a === T3.INC[0]"), '1라운드 사람 0 · 토큰 4');
  } catch (e) { ok(false, '시작: ' + e.message); }
  const r = await g.js(`(() => {
    const o = {};
    /* 사람 0: 화염 소환 (2) */ const t0 = S.place.a.findIndex(p => !p); S.pick = 0; tapTile(t0); o.ow0 = S.place.a[t0] && S.place.a[t0].ow; o.tok0 = S.tok.a;
    return { o, t0 };
  })()`);
  await g.until("S.phase === 'deploy'", 5000);
  const r2 = await g.js(`(() => { const o = {}; /* R4.13: 화염 3토큰이라 1만 남으면 차례가 저절로 끝나 있다 */ const me = t3Cur() === 0; o.tokBefore = me ? S.tok.a : S.t3.p[0].tok; if (me) tokSkip(); return o; })()`);
  await g.until("S.phase === 'deploy' && t3Cur() === 1", 5000).catch(() => {});
  const r3 = await g.js(`(() => {
    const o = { cur: t3Cur(), tok: S.tok.a, p0: S.t3.p[0].tok };
    /* 사람 1: 남의 유닛 옮기기 → 막힘 */ const tt = S.place.a.findIndex(p => p && p.ow === 0); S.moveSel = null; tapTile(tt); o.moveBlocked = S.moveSel == null;
    /* 사람 1: 사람 0 의 화염에 합성 → 주인 그대로 · 토큰 2 (할인 없음) */ const t1 = S.tok.a; S.pick = 0; tapTile(tt); o.mergeOw = S.place.a[tt].ow; o.mergeLv = S.place.a[tt].lv; o.paid = Math.round((t1 - S.tok.a) * 10) / 10;
    return o; })()`);
  ok(r.o.ow0 === 0, '사람 0 이 놓은 유닛 주인 0');
  ok(r3.cur === 1 && r3.tok === 4 && r3.p0 === r2.tokBefore, `완료 → 사람 1 (토큰 ${r3.tok} · 사람 0 남은 ${r3.p0})`);
  ok(r3.moveBlocked, '남의 유닛 옮기기 막힘');
  await g.until("S.phase === 'deploy'", 5000).catch(() => {});
  const r4 = await g.js(`({ ow: S.place.a.find(p => p && p.id === 'fire').ow, lv: S.place.a.find(p => p && p.id === 'fire').lv })`);
  ok(r4.ow === 0 && r4.lv === 2 && r3.paid === 3, `합성 주인 그대로 · Lv2 · 낸 토큰 ${r3.paid}`);
  /* 남은 사람 모두 완료 → 전투 → 2라운드 첫 사람 1 */
  for (let i = 0; i < 4; i++) { await g.js("S.phase === 'deploy' && tokSkip()"); await new Promise(z => setTimeout(z, 400)); }
  try { await g.until("S.round === 2 && S.phase === 'deploy'", 120000); const o = await g.js("({ cur: t3Cur(), p0: S.t3.p[0].tok, order: S.t3.order.join() })");
    ok(o.cur === 1 && o.order === '1,2,0', `2라운드 순서 ${o.order}`);
    ok(o.p0 === r3.p0 + 3, `사람 0 토큰 ${o.p0}`);
  } catch (e) { ok(false, '2라운드: ' + e.message); }
  /* 2단계 (인게임 시안): 카드 [소환] [합성] · 차례 다이얼 · 팀원 셋 · 차례 줄 · 「완료」 · 주인 딱지 (node tools/aitest/t3-test.js [스크린샷.png]) */
  const b = await g.js("({ n: document.querySelectorAll('#pool .pcard').length, ab: document.querySelectorAll('#pool .t3ab button').length, dial: !!document.querySelector('#tokBar .t3dial'), mem: document.querySelectorAll('#t3Ids .t3c').length, tr: document.querySelectorAll('#t3Track i').length, go: (document.querySelector('#btnTokSkip b') || {}).textContent, ow: document.querySelectorAll('#field .unit .t3ow').length })");
  ok(b.n === 3 && b.ab === 6 && b.dial && b.mem === 6 && b.tr === 3 && b.go === '완료' && b.ow >= 1, '인게임 시안 구조 ' + JSON.stringify(b));
  const tp = await g.tap('#pool [data-t3a="p"][data-i="1"]');
  const s1 = await g.js("({ pick: S.pick, mode: S.t3.mode, hot: document.querySelectorAll('#field .tile.hot').length })");
  ok(s1.pick === 1 && s1.mode === 'p' && s1.hot > 0, `[소환] 버튼 → 빈 칸 표시 ${s1.hot} · 누르기 ${JSON.stringify(tp)}`);
  if (process.argv[2]) await g.shot(process.argv[2]);
  const s2 = await g.js("(() => { const t = S.place.a.findIndex(p => !p); tapTile(t); return { p: S.place.a[t] && S.place.a[t].id, ow: S.place.a[t] && S.place.a[t].ow }; })()");
  ok(s2.p === 'ice' && s2.ow === 1, `빈 칸 소환 ${s2.p} · 주인 ${s2.ow}`);
  await g.until("S.phase === 'deploy'", 5000);
  await g.js("S.t3.dl = Date.now() - 1");
  ok(await g.until("S.phase === 'deploy' && t3Cur() === 2", 5000), '차례 시간 끝 → 다음 사람');
  ok(!g.errors.length, '오류 ' + JSON.stringify(g.errors.slice(0, 3)));
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
