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
  async parts(g, dir) {
    const r = await g.js(`(() => { const box = document.createElement('div'); box.className = 'u5'; box.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff;padding:20px;display:flex;flex-wrap:wrap;gap:14px;width:900px';
      box.innerHTML = '<button class="u5-btn y l">전투 시작</button><button class="u5-btn b m">덱</button><button class="u5-btn r s">나가기</button><button class="u5-btn g m" disabled>잠김</button><span class="u5-ttl" style="font-size:48px;color:#ffc21a">WIN</span><div class="u5-card r-legend"><div class="lv">Lv.5</div></div><div class="u5-cur">' + u5Ic('gem', 34) + '<b>1,234</b></div><div class="u5-cur gold">' + u5Ic('gold', 34) + '<b>56,000</b></div><div class="u5-rib" style="width:300px"><span class="u5-ttl">이벤트</span></div><span class="u5-toast">보상 <em>+300</em></span>' + Object.keys(U5_ICONS).map(k => u5Ic(k, 48)).join('');
      document.body.appendChild(box); const cs = e => getComputedStyle(box.querySelector(e));
      return { y: cs('.u5-btn.y').backgroundColor, h: cs('.u5-btn.l').height, ttl: cs('.u5-ttl').fontFamily, body: cs('.u5-btn').fontFamily, ic: box.querySelectorAll('.u5-ic svg').length, n: Object.keys(U5_ICONS).length, none: u5Ic('없는것') }; })()`);
    ok(r.y === 'rgb(255, 194, 26)', `노랑 버튼 색 (${r.y})`); ok(r.h === '56px', `큰 버튼 56px (${r.h})`);
    ok(/U5 Pop/.test(r.ttl) && /U5 Maple/.test(r.body), `글꼴 (${r.ttl} / ${r.body})`);
    ok(r.ic === r.n + 2 && r.n >= 10, `아이콘 SVG (${r.ic})`); ok(r.none === '', '없는 아이콘은 빈 글');
    await g.until(`document.fonts.check("20px 'U5 Pop'") && document.fonts.check("700 20px 'U5 Maple'")`, 8000);
    ok(await g.js(`document.fonts.check("20px 'U5 Pop'") && document.fonts.check("700 20px 'U5 Maple'")`) === true, '글꼴 파일 받음');
    if (dir) await g.clip(require('path').join(dir, 'ui5-parts.png'), 0, 0, 940, 330);
  },
  async funnel(g) {
    const r = await g.js(`(() => { const q0 = FN.q.length; fnHit('load'); fnHit('m1s');
      return { days: [fnDays('2026-12-9', '2026-12-10'), fnDays('2026-12-31', '2027-1-1'), fnDays('2026-12-10', '2026-12-10')], q: FN.q.length - q0, fun: COLLECT.fun, lab: COLLECT_L.some(x => x[0] === 'fun') }; })()`);
    ok(JSON.stringify(r.days) === '[1,1,0]', `날짜 차이 (${r.days})`);
    ok(r.q === 0, 'AI 시험 · 개발 주소에서는 안 셈');
    ok(r.fun === false && r.lab, '스위치 처음 꺼짐 · 개발자 도구 칸 있음');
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
