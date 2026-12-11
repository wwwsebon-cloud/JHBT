// ui5 시험 (잠수함 · 0단계~) · node tools/aitest/ui5-test.js <switch|parts|funnel|lobby|shop|menu> [스크린샷 폴더]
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
    const k = await g.js(`(() => { UI2.st.tab = 'battle'; return u5Key(u3Vals()); })()`); ok(k === 'main', `로비 열쇠 main (${k})`);
    ok(await g.js(`(() => { u2Render(); return $('ui2').classList.contains('u5m') && !!document.querySelector('#ui2 .u5-go'); })()`) === true, '로비는 ui5Tpl');
    ok(await g.js(`(() => { U5_DONE.delete('main'); u2Render(); const r = !$('ui2').classList.contains('u5m') && !!document.querySelector('#ui2 .u4-go'); U5_DONE.add('main'); u2Render(); return r; })()`) === true, '옮기지 않은 화면은 ui4 그대로');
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
    const r = await g.js(`(() => { document.body.classList.add('u5-on'); const box = document.createElement('div'); box.className = 'u5'; box.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff;padding:20px;display:flex;flex-wrap:wrap;gap:14px;width:900px';
      box.innerHTML = '<button class="u5-btn y l">전투 시작</button><button class="u5-btn b m">덱</button><button class="u5-btn r s">나가기</button><button class="u5-btn g m" disabled>잠김</button><span class="u5-ttl" style="font-size:48px;color:#ffc21a">WIN</span><div class="u5-slot" style="width:112px;height:112px"><div class="face r-legend"></div><div class="rk">S</div></div><div class="u5-pnl y" style="width:200px;height:80px"></div><div class="u5-pnl b" style="width:200px;height:80px"></div><span class="u5-toast">보상 <em>+300</em></span>' + Object.keys(U5_ICONS).map(k => u5Ic(k, 48)).join('');
      document.body.appendChild(box); const cs = e => getComputedStyle(box.querySelector(e));
      return { y: cs('.u5-btn.y').backgroundImage, h: cs('.u5-btn.l').height, ttl: cs('.u5-ttl').fontFamily, body: cs('.u5-btn').fontFamily, ic: box.querySelectorAll('.u5-ic svg').length, n: Object.keys(U5_ICONS).length, none: u5Ic('없는것') }; })()`);
    ok(/linear-gradient/.test(r.y), `노랑 버튼 광택 (${r.y.slice(0, 40)})`); ok(r.h === '60px', `큰 버튼 60px (${r.h})`);
    ok(/U5 Title/.test(r.ttl) && /U5 Body/.test(r.body), `글꼴 (${r.ttl} / ${r.body})`);
    ok(r.ic === r.n && r.n >= 10, `아이콘 SVG (${r.ic})`); ok(r.none === '', '없는 아이콘은 빈 글');
    await g.until(`document.fonts.check("20px 'U5 Title'") && document.fonts.check("700 20px 'U5 Body'")`, 8000);
    ok(await g.js(`document.fonts.check("20px 'U5 Title'") && document.fonts.check("700 20px 'U5 Body'")`) === true, '글꼴 파일 받음');
    if (dir) await g.clip(require('path').join(dir, 'ui5-parts.png'), 0, 0, 940, 330);
  },
  async funnel(g) {
    const r = await g.js(`(() => { const q0 = FN.q.length; fnHit('load'); fnHit('m1s');
      return { days: [fnDays('2026-12-9', '2026-12-10'), fnDays('2026-12-31', '2027-1-1'), fnDays('2026-12-10', '2026-12-10')], q: FN.q.length - q0, fun: COLLECT.fun, lab: COLLECT_L.some(x => x[0] === 'fun') }; })()`);
    ok(JSON.stringify(r.days) === '[1,1,0]', `날짜 차이 (${r.days})`);
    ok(r.q === 0, 'AI 시험 · 개발 주소에서는 안 셈');
    ok(r.fun === false && r.lab, '스위치 처음 꺼짐 · 개발자 도구 칸 있음');
  },
  async menu(g, dir) { /* 3단계 메뉴 (≡) */
    await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만|확인/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(400);
    await g.js(`u2Set({ menuOpen: true })`); await g.sleep(500);
    ok(await g.js(`document.querySelectorAll('#ui2 .u5-mpan .gd > button').length`) >= 10, '메뉴 칸 10개 이상'); ok(await g.js('U5.fail | 0') === 0, 'ui4 로 떨어지지 않음');
    if (dir) await g.shot(require('path').join(dir, 'ui5-menu.png'));
    await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만|확인/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(300);
    { const t = await g.tap('#ui2 .u5-mpan .x'); ok(t.ok, '닫기 누르기' + (t.ok ? '' : ' · ' + JSON.stringify(t))); } await g.sleep(400); ok(await g.js('!UI2.st.menuOpen') === true, '메뉴 닫힘');
  },
  async shop(g, dir) { /* 2단계 재화처분위원회 */
    const n = sel => g.js(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
    const shut = async () => { await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만|확인/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(300); };
    await g.js(`(() => { const d = document.getElementById('dlg'); if (d) { const b = [...d.querySelectorAll('button')].find(x => /그만|닫기|확인/.test(x.textContent)); if (b) b.click(); } return 1; })()`); await g.sleep(400);
    await g.js(`openTab('gacha')`); await g.sleep(700);
    ok(await n('#ui2 .u5-rcb') === 1, '지후 납치 판'); ok(await n('#ui2 .u5-rail > button') === 3, '왼쪽 분류 3칸'); ok(await n('#ui2 .u5-rcb .pb') >= 1, '납치 버튼');
    ok(await g.js(`document.querySelector('#ui2 .u5-nav button.on').innerText.includes('재화처분위원회')`) === true, '아래 탭 이름');
    if (dir) await g.shot(require('path').join(dir, 'ui5-shop-rc.png'));
    await shut(); { const t = await g.tap('#ui2 .u5-rail > button:nth-child(2)'); ok(t.ok, '오늘의 매물 누르기' + (t.ok ? '' : ' · ' + JSON.stringify(t))); } await g.sleep(600);
    ok(await g.js(`document.querySelector('#ui2 .u5-shl .grid').children.length`) === 6, '오늘의 매물 6칸 (2 × 3)'); ok(await n('#ui2 .u5-shl .sec') === 2, '끼워팔기 · 이모티콘 칸막이');
    ok(await g.js(`!/u5-ic|<svg/.test(document.querySelector('#ui2 .u5-shl').innerText)`) === true, '아이콘이 글자로 새지 않음');
    await shut(); { const t = await g.tap('#ui2 .u5-card:nth-child(2)'); ok(t.ok, '매물 누르기'); } await g.sleep(500); ok(await n('#ui2 .u4-rcp') === 1, '구매 확인 창'); await g.js(`u2Set({ u3buy: null })`); await g.sleep(300);
    if (dir) await g.shot(require('path').join(dir, 'ui5-shop-daily.png'));
    await shut(); { const t = await g.tap('#ui2 .u5-rail > button:nth-child(3)'); ok(t.ok, '스킨 누르기'); } await g.sleep(600); ok(await n('#ui2 .u5-card') >= 1, '스킨 카드');
    ok(await g.js('U5.fail | 0') === 0, 'ui4 로 떨어지지 않음');
  },
  async lobby(g, dir) {
    const q = sel => g.js(`!!document.querySelector(${JSON.stringify(sel)})`);
    for (const sel of ['#ui2 .u5-pf', '#ui2 .u5-cur.dm', '#ui2 .u5-qst', '#ui2 .u5-kb', '#ui2 .u5-cards .u5-slot img', '#ui2 .u5-ev', '#ui2 .u5-pu img', '#ui2 .u5-gm', '#ui2 .u5-go', '#ui2 .u5-nav button.on']) ok(await q(sel), '보임 ' + sel);
    ok(await g.js(`document.querySelectorAll('#ui2 .u5-nav button').length`) === 5, '아래 탭 5개');
    ok(await g.js(`!/u5-ic|<svg/.test(document.querySelector('#ui2 .u5').innerText)`) === true, '아이콘이 글자로 새지 않음');
    await g.js(`(() => { const d = document.getElementById('dlg'); if (d) { const b = [...d.querySelectorAll('button')].find(x => /그만|닫기|확인/.test(x.textContent)); if (b) b.click(); } return 1; })()`); await g.sleep(400);
    await g.until(`!document.querySelector('#dlg.show')`, 3000); for (const sel of ['#ui2 .u5-qst', '#ui2 .u5-nav button', '#ui2 .u5-pu', '#ui2 .u5-gm']) { await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(200); try { await g.until(`!document.querySelector('#dlg.show')`, 2000); } catch (e) {} /* 2026-12-11: 「앱으로 플레이」 같은 자동 창이 닫히는 동안 가린다 */ let t = await g.tap(sel); if (!t.ok && /#dlg/.test(t.by || '')) { /* 자동 창이 늦게 뜬 것 → 닫고 한 번 더 */ await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(500); t = await g.tap(sel); } ok(t.ok, `누를 수 있음 ${sel}` + (t.ok ? '' : ' · ' + JSON.stringify(t) + ' · ' + await g.js(`(document.querySelector('#dlg.show') || {}).textContent || ''`))); await g.sleep(300); await g.js(`(() => { u2Set({ qs: null, menuOpen: false, mode: null }); UI2.st.tab = 'battle'; document.querySelectorAll('#dlg button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); u2Render(); return 1; })()`); await g.sleep(300); }
    ok(await g.js(`(() => { const b = document.querySelectorAll('#ui2 .u5-num')[1]; b.click(); const r = profile.preset; document.querySelectorAll('#ui2 .u5-num')[0].click(); return r === 2 && profile.preset === 1; })()`) === true, '덱 번호 바꾸기');
    ok(await g.js(`(() => { document.querySelectorAll('#ui2 .u5-nav button')[1].click(); const r = UI2.st.tab === 'units' && !$('ui2').classList.contains('u5m'); u2Go('battle'); return r; })()`) === true, '지후 탭은 아직 ui4');
    await g.page('location.reload()'); await g.until('window.__aiReady === true', 15000); await g.sleep(800); await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(300);
    { const t = await g.tap('#ui2 .u5-go'); ok(t.ok, '전투 시작 누를 수 있음' + (t.ok ? '' : ' · ' + JSON.stringify(t))); }
    ok(await g.until("S.phase === 'deploy' || S.phase === 'combat'", 20000), '전투 시작 → 배치 단계');
    if (dir) await g.shot(require('path').join(dir, 'ui5-lobby-after.png'));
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
