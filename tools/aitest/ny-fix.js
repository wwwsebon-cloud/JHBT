// 신년 이벤트에서 검토로 찾은 문제가 다시 안 생기는지: 눕혔다 세우기 · 켜 둔 채 자정 · 비행 기록이 사라짐 · 허브에서 들어가기 · 끝난 뒤 빨간 점 · 산 말 고르기 · 놀이 끄기 · node tools/aitest/ny-fix.js <turn|day|etc>
const { aiOpen } = require('./ai.js'), W = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : '실패  ') + m); if (!c) bad++; };
const kind = process.argv[2] || 'turn';
(async () => {
  const g = await aiOpen({ size: '412x915', mob: true, q: 'pt=1&ny=3' }); const J = async s => JSON.parse(await g.js(`JSON.stringify((() => { ${s} })())`));
  const size = async (w, h) => { await g.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: w > h ? 'landscapePrimary' : 'portraitPrimary', angle: w > h ? 90 : 0 } }); await W(700); };
  const turn = async () => { await size(915, 412); await size(412, 915); }, fly = async () => { await g.js('ny().fl = null, ny().go = 9, MOV.r = null, (NYV.on ? nyShow("moon", true) : nyEnter("moon")), NY_A.fly(), 1'); await g.until('MOV.M && MOV.M.st === "fly" && MOV.M.t > .5', 12000); };
  const btn = () => J(`return [NYV.v, [...document.querySelectorAll('#nyO [data-ny]')].filter(e => e.offsetWidth).length]`), hit = () => g.js('MOV.M.hit(), 1'), end = () => g.until(`NYV.v !== 'fly' || document.querySelector('.mo-e').children.length > 0`, 14000).catch(() => 0);
  try {
    await g.js(`(() => { profile.level = 60; profile.nick = '시험'; UI2.st.tab = 'battle'; u2Render(); return 1; })()`); await W(400);
    if (kind === 'turn') {
      await fly(); const a = await J('window.__M = MOV.M; return [MOV.f.seed, MOV.M.T, ny().go]'); await turn(); const b = await J('return [MOV.f && MOV.f.seed, MOV.M ? MOV.M.T : -1, ny().go, MOV.r, MOV.M === window.__M]'); ok(b[3] || (b[4] && b[1] > a[1]), '날다가 눕혔다 세워도 처음부터 다시 날지 않음 ' + JSON.stringify([a, b])); if (!b[3]) await hit(); await end(); let n = await btn(); ok(n[1] >= 2, '그 비행이 결과까지 감 ' + JSON.stringify(n));
      await turn(); n = await btn(); ok(n[1] >= 2, '결과에서 눕혔다 세워도 버튼이 남음 ' + JSON.stringify(n)); await g.js('nyRender(), 1'); n = await btn(); ok(n[1] >= 2, '결과를 다시 그려도 버튼이 남음 ' + JSON.stringify(n)); }
    if (kind === 'day') {
      await fly(); await g.js('ST.off += ST_DAY, 1'); const a = await J('return MOV.M.T'); await W(1300); const b = await J('return [MOV.M ? MOV.M.T : -1, MOV.r]'); ok(b[1] || b[0] > a + .8, '날다가 자정이 지나도 이어서 남 ' + JSON.stringify([a, b])); if (!b[1]) await hit(); await end(); await g.js('ST.off += ST_DAY, 1'); await W(1300); let n = await btn(); ok(n[1] >= 2, '결과에서 자정이 지나도 버튼이 남음 ' + JSON.stringify(n));
      await fly(); await g.js('ny().fl = null, 1'); await hit(); await end(); await W(600); n = await btn(); ok(n[1] >= 1, '비행 기록이 사라져도 나갈 수 있음 ' + JSON.stringify(n));
      await g.js('ny().go = 0, nyShow("moon", true), 1'); await W(300); await g.js('ST.off += ST_DAY, 1'); await W(1300); const s = await J(`const b = document.querySelector('#nyO [data-ny="fly"]'); return [ny().go, !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true', b && b.className]`); ok(s[0] > 0 && s[1], '달 화면을 켜 둔 채 자정이 지나면 출발이 열림 ' + JSON.stringify(s)); }
    if (kind === 'etc') {
      const w = await J('const e = ny(); const N = YT_ID.filter(x => !e.own.includes(x)); e.pk = N.slice(0, 4); e.n = 5000; const id = e.pk[0], m0 = e.n; nyBuy(id); return [e.pk, id, e.own.length]'); ok(!(w[0] || []).includes(w[1]), '산 말은 고르는 목록에서 빠짐 ' + JSON.stringify(w));
      const z = await J('const e = ny(); const N = YT_ID.filter(x => !e.own.includes(x)); e.pk = N.slice(0, 2); e.n = 1000; nyBuy(e.pk[0]); return [e.pk, 1000 - e.n, NY.horse, NY.miss]'); ok(z[1] === z[2] - z[3], '고를 말이 모자라면 세뱃돈으로 받음 ' + JSON.stringify(z));
      await g.js(`evOpen(), EVH.tab = 'hub', evhDraw(), 1`); await W(300); await g.js(`EVH.tab = 'ny', evhDraw(), 1`); await W(400); ok(await g.js('NYV.on && document.getElementById("evHub").hidden'), '이벤트 창의 신년 칸에서 들어감'); await g.js('nyClose(), 1');
      const sw = await J(`const r = []; for (const [k, v] of [['moon', 'moon'], ['yut', 'deck'], ['yut', 'yut']]) { const o = NY[k]; NY[k] = 0; nyEnter(v); r.push(NYV.on ? NYV.v : ''); NY[k] = o; if (NYV.on) nyClose(); } return r`); ok(sw.every(v => v === 'home'), '꺼 둔 놀이는 첫 화면으로 ' + JSON.stringify(sw));
      const r = await J('const e = ny(); e.go = 0; e.bok = 0; e.md = 0; e.pk = YT_ID.slice(5, 7); const a = nyReady(); NY.t0 -= 12 * ST_DAY; const b = nyReady(), o = nyOpen(), l = nyLive(); NY.t0 += 12 * ST_DAY; return [a, b, o, l]'); ok(r[0] === 1 && r[1] === 0 && r[2] && !r[3], '놀이가 끝나면 고르기 점이 안 남음 ' + JSON.stringify(r)); }
    ok(!g.errors.length, '오류 없음 ' + g.errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, '멈춤 ' + (e.stack || e).toString().slice(0, 400)); } finally { g.close(); } console.log(bad ? '실패 ' + bad : '모두 통과 ' + kind); process.exit(bad ? 1 : 0);
})();
