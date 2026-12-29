// 3:3 팀 경쟁전 3단계 시험: 봇 팀원 2 · 상대 봇 3 으로 한 판 끝까지 (내 차례는 바로 저축)
// node tools/aitest/t3-bot-test.js [스크린샷.png]
const { aiOpen } = require('./ai.js');
(async () => {
  const g = await aiOpen({ q: 't3=fix' }); let fail = 0; const t0 = Date.now();
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
  ok(await g.until("S.arc && S.arc.kind === 't3' && S.phase === 'deploy' && S.t3", 20000), '3:3 시작');
  ok(await g.js("S.place.e.filter(Boolean).length > 0 && S.place.e.every(p => !p || p.ow != null)"), '상대 팀이 배치 · 주인 기록');
  const log = [];
  let shot = false;
  for (let k = 0; k < 900; k++) {
    const st = await g.js("({ ph: S.phase, r: S.round, cur: S.t3 && S.t3.order[S.t3.i], a: S.place.a.filter(Boolean).length, e: S.place.e.filter(Boolean).length, lv: S.lives.a + ':' + S.lives.e, ow: S.place.a.filter(Boolean).map(p => p.ow).join('') })");
    if (st.ph === 'idle') break;
    if (st.ph === 'deploy' && st.cur === 0) { if (!shot && st.r === 2 && process.argv[2]) { await g.shot(process.argv[2]); shot = true; } await g.js("(() => { const a = putNeed('a') && putAct('a'); a ? commitAct(a) : tokSkip(); })()"); }
    if (st.ph === 'combat' && log[log.length - 1] !== st.r) { log.push(st.r); console.log(`라운드 ${st.r} 전투 · 우리 ${st.a} (주인 ${st.ow}) · 상대 ${st.e} · 라이프 ${st.lv}`); }
    await new Promise(z => setTimeout(z, 400));
  }
  const end = await g.js("({ ph: S.phase, lv: S.lives.a + ':' + S.lives.e, title: (document.querySelector('#t3d .ttl') || {}).textContent, sec: S.stats.map(r => r.seconds).join(' · ') })");
  ok(end.ph === 'idle' && /승리|패배|무승부/.test(end.title), `한 판 끝 · ${end.title} · 라이프 ${end.lv} · 라운드 전투 ${end.sec}초 · ${Math.round((Date.now() - t0) / 1000)}초`);
  ok(log.length >= 3, `라운드 ${log.length}번`);
  ok(!g.errors.length, '오류 ' + JSON.stringify(g.errors.slice(0, 3)));
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
