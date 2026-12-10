// ui5 시험 (잠수함 · 0단계~) · node tools/aitest/ui5-test.js <switch|parts|funnel> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'switch', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const reload = async (g, search) => { await g.page(`(() => { location.search = ${JSON.stringify(search)}; return 1; })()`).catch(() => {}); await g.sleep(800);
  return g.until("document.readyState === 'complete' && window.__aiReady === true && !!$('ui2').firstElementChild", 20000); };

const T = {
  async switch(g) {
    ok(await g.js('U5.on') === true, '?ui5=1 이면 켜짐');
    ok(await g.js(`localStorage.getItem('rejhbt-ui5')`) === '1', '켬을 기억');
    ok(await g.js(`document.body.classList.contains('u5-on')`) === true, 'body.u5-on');
    ok(await g.js(`$('ui2').classList.contains('u4m') && !$('ui2').classList.contains('u5m')`) === true, '옮긴 화면이 없으면 ui4 그대로');
    const k = await g.js(`(() => { UI2.st.tab = 'battle'; return u5Key(u3Vals()); })()`); ok(k === 'main', `로비 열쇠 main (${k})`);
    ok(await g.js(`(() => { U5_DONE.add('main'); u2Render(); return $('ui2').classList.contains('u5m') && !$('ui2').classList.contains('u4m'); })()`) === true, '옮긴 화면은 ui5Tpl');
    const f = await g.js(`(() => { const keep = u5Extra; u5Extra = () => { throw new Error('ui5 시험 오류'); }; const f0 = U5.fail; u2Render(); const r = { u4: $('ui2').classList.contains('u4m'), u5: $('ui2').classList.contains('u5m'), fail: U5.fail - f0, btn: $('ui2').querySelectorAll('button').length }; u5Extra = keep; return r; })()`);
    ok(f.u4 && !f.u5 && f.fail >= 1 && f.btn > 5, `u5Extra 오류면 ui4 로 (${JSON.stringify(f)})`);
    g.errors.length = 0; /* 위에서 일부러 낸 오류 */
    const m = await g.js(`(() => { u2Set({ u3mail: true }); u2Render(); const key = u5Key(u3Vals()); return { key, u4: $('ui2').classList.contains('u4m'), u5: $('ui2').classList.contains('u5m') }; })()`);
    ok(/^ov:/.test(m.key) && m.u4 && !m.u5, `안 옮긴 창 (${m.key}) 은 ui5 켠 채 ui4 로`);
    await g.js(`u2Set({ u3mail: false })`);
    await g.js(`localStorage.setItem('rejhbt-ui4-theme', 'dark')`);
    ok(await reload(g, '?ai=1&ui5=1'), '다시 불러오기');
    ok(await g.js(`!document.body.classList.contains('u4-dark') && !document.documentElement.classList.contains('b4-dk')`) === true, 'ui5 면 다크 꺼짐 (ui4 다크 설정이 있어도)');
    ok(await g.js(`localStorage.getItem('rejhbt-ui4-theme')`) === 'dark', 'ui4 다크 설정은 그대로 남김');
    ok(await reload(g, '?ai=1&ui5=0'), '?ui5=0 으로 다시');
    ok(await g.js(`U5.on === false && localStorage.getItem('rejhbt-ui5') === '0' && !document.body.classList.contains('u5-on')`) === true, '?ui5=0 이면 꺼짐');
    ok(await g.js(`document.body.classList.contains('u4-dark')`) === true, 'ui5 를 끄면 ui4 다크 돌아옴');
  },
};

(async () => {
  const g = await aiOpen({ q: mode === 'switch' ? 'ui5=1' : 'ui5=1', size: process.env.SIZE || '1280x720' });
  try {
    ok(g.ready, `로비 준비 (${g.loadMs}ms)`);
    await T[mode](g, shotDir);
    ok(g.errors.length === 0, '오류 0' + (g.errors.length ? ' · ' + g.errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { ok(false, '시험 중 예외 · ' + (e && e.message)); } finally { g.close(); }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
