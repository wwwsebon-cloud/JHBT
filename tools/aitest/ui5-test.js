// ui5 시험 (잠수함 · 0단계~) · node tools/aitest/ui5-test.js <switch|parts|funnel|lobby|theme|shop|units|menu|left|rest> [스크린샷 폴더]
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
    const m = await g.js(`(() => { U5_DONE.delete('ov:post'); u2Set({ u3mail: true }); u2Render(); const key = u5Key(u3Vals()); return { key, u4: $('ui2').classList.contains('u4m'), u5: $('ui2').classList.contains('u5m') }; })()`);
    ok(/^ov:/.test(m.key) && m.u4 && !m.u5, `안 옮긴 창 (${m.key}) 은 ui5 켠 채 ui4 로`); await g.js(`U5_DONE.add('ov:post'); u2Render()`);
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
      return { y: cs('.u5-btn.y').backgroundImage, h: cs('.u5-btn.l').height, ttl: cs('.u5-ttl').fontFamily, body: cs('.u5-btn').fontFamily, ic: box.querySelectorAll('.u5-ic > svg, .u5-ic > img').length, n: Object.keys(U5_ICONS).length, none: u5Ic('없는것') }; })()`);
    ok(/linear-gradient/.test(r.y), `노랑 버튼 광택 (${r.y.slice(0, 40)})`); ok(r.h === '60px', `큰 버튼 60px (${r.h})`);
    ok(/U5 Title/.test(r.ttl) && /U5 Body/.test(r.body), `글꼴 (${r.ttl} / ${r.body})`);
    ok(r.ic === r.n && r.n >= 10, `아이콘 그림 · SVG (${r.ic})`); ok(r.none === '', '없는 아이콘은 빈 글');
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
  async shop(g, dir) { /* 2단계 상점 · 지후 납치는 별도 페이지 (2026-12-12) */
    const n = sel => g.js(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
    const shut = async () => { await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만|확인/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(300); };
    await g.js(`(() => { const d = document.getElementById('dlg'); if (d) { const b = [...d.querySelectorAll('button')].find(x => /그만|닫기|확인/.test(x.textContent)); if (b) b.click(); } return 1; })()`); await g.sleep(400);
    await g.js(`openTab('gacha')`); await g.sleep(700);
    ok(await n('#ui2 .u5-rcb') === 1, '지후 납치 판'); { const T = await g.js(`[...document.querySelectorAll('#ui2 .u5-rail.pk > button')].map(b => b.textContent.trim()).join()`); ok(/^상점,/.test(T) && /오늘의 픽업/.test(T) && /상시 납치/.test(T) && /신규 지후 픽업/.test(T) === await g.js('!!puNew()'), `왼쪽: 상점으로 + 픽업 칸 (${T})`); }; ok(await n('#ui2 .u5-rcb .pb') >= 1, '납치 버튼');
    ok(await g.js(`document.querySelector('#ui2 .u5-nav button.on').innerText.includes('상점')`) === true, '아래 탭 이름');
    if (dir) await g.shot(require('path').join(dir, 'ui5-shop-rc.png'));
    await shut(); { const t = await g.tap('#ui2 .u5-rail.pk > button.bk'); ok(t.ok, '상점으로 돌아가기' + (t.ok ? '' : ' · ' + JSON.stringify(t))); } await g.sleep(600);
    ok(await g.js(`document.querySelector('#ui2 .u5-shl .grid').children.length`) === 6, '재화처분위원회 6칸 (2 × 3)'); ok(await n('#ui2 .u5-shl .sec') === 2, '끼워팔기 · 이모티콘 칸막이');
    ok(await g.js(`!/u5-ic|<svg/.test(document.querySelector('#ui2 .u5-shl').innerText)`) === true, '아이콘이 글자로 새지 않음');
    await shut(); { const t = await g.tap('#ui2 .u5-card:nth-child(2)'); ok(t.ok, '매물 누르기'); } await g.sleep(500); ok(await g.js(`document.getElementById('ui2').innerText.includes('구매 확인') && !document.querySelector('#ui2 .u4-rcp')`) === true, '구매 확인 창'); await g.js(`u2Set({ u3buy: null })`); await g.sleep(300);
    if (dir) await g.shot(require('path').join(dir, 'ui5-shop-daily.png'));
    await shut(); { const t = await g.tap('#ui2 .u5-rail > button:nth-child(3)'); ok(t.ok, '스킨 누르기'); } await g.sleep(600); ok(await n('#ui2 .u5-card') >= 1, '스킨 카드');
    ok(await g.js('U5.fail | 0') === 0, 'ui4 로 떨어지지 않음');
  },
  async theme(g) { /* 전투 탭 테마 (2026-12-12): 기본 = 시즌 패스 길 · 환경설정에서 지후왕국 들판으로 */
    await g.page(`{ const st = document.createElement('style'); st.textContent = '#dlg, #twStack { display:none !important }'; document.head.appendChild(st); } 1`);
    await g.js(`(() => { profile.level = 12; const p = spGet(); p.xp = 480; p.cl = 1; u2Go('battle'); return 1; })()`); await g.sleep(600);
    ok(await g.js(`[document.querySelectorAll('#ui2 .u5-ps .nd').length, document.querySelectorAll('#ui2 .u5-ps .nd.on').length].join()`) === '5,2', '시즌 패스 길 다섯 칸 · 받을 것 둘');
    { const t = await g.tap('#ui2 .u5-ps'); await g.sleep(400); ok(t.ok && await g.js('!!UI2.st.sp') === true, '누르면 시즌 패스 창'); } await g.js('u2Set({ sp: false })'); await g.sleep(200);
    await g.js(`(renderSettings(), openModal('setModal'), 1)`); await g.sleep(400); ok(await g.js(`(() => { const a = document.querySelector('#setModal .u5s-bsw .g').lastElementChild.getBoundingClientRect(), b = document.querySelector('#setModal .u5s-bsw').getBoundingClientRect(); return a.bottom <= b.bottom + 1; })()`) === true, '환경설정 스위치가 안 넘침');
    { const t = await g.tap('#setModal [data-u5th="field"]'); ok(t.ok, '들판 테마 고르기'); } await g.js(`closeModal('setModal')`); await g.sleep(900);
    ok(await g.js(`!document.querySelector('#ui2 .u5-ps') && !!document.querySelector('#ui2 .u5-scn') && [...document.querySelectorAll('#ui2 .u5-stg img')].filter(i => i.src.startsWith('data:')).length`) === 5, '들판: 덱 지후 다섯이 선다');
    ok((await g.tap('#ui2 .u5-go')).ok, '전투 시작 누를 수 있음');
  },
  async units(g, dir) { /* 지후 탭 왼쪽 판 (2026-12-12): 일곱 칸이 눌리고 화면이 바뀐다 · 가방에서도 나올 수 있다 */
    await g.page(`{ const st = document.createElement('style'); st.textContent = '#dlg, #twStack { display:none !important }'; document.head.appendChild(st); } 1`);
    await g.js(`profile.level = 12; u2Go('units')`); await g.sleep(600); ok(await g.js(`document.querySelectorAll('#ui2 .u5-unt > button').length`) === 7, '왼쪽 일곱 칸');
    for (const k of ['emo', 'list', 'inv', 'col', 'inv', 'list']) { const t = await g.tap('#ui2 .sd-' + k); await g.sleep(500); ok(t.ok && await g.js(`[...document.querySelectorAll('#ui2 .u5-unt > .on')].map(e => e.classList.contains('sd-${k}')).join()`) === 'true', '고른 칸 ' + k); }
    if (dir) await g.shot(require('path').join(dir, 'ui5-units.png'));
    await g.tap('#ui2 .u5-unh .fo'); await g.sleep(400); ok(await g.js(`[...document.querySelectorAll('#ui2 .u5-foc .fr > b')].map(e => e.textContent.trim()).join()`).then(t => (console.log('  필터 줄:', t), ['등급', '역할군', '상태', '토큰'].every(x => t.includes(x)))), '필터 창 줄'); await g.js('u2Set({ u5fo: false })'); await g.sleep(300);
    ok(await g.js(`document.querySelectorAll('#ui2 .u5-sec').length`) === await g.js(`new Set(pubIds().map(k => CHARS[k].rarity)).size`), '등급 칸막이 (처음 정렬 = 등급)');
    await g.js(`u2Set({ u3sel: 'fire', u5inf: true })`); await g.sleep(400); ok(await g.js(`document.querySelectorAll('#ui2 .u5-ifo .sv').length`) === 6, '지후 정보: 스탯 여섯 칸');
    for (const [i, sel, nm] of [[2, '.nu > div', '상세 정보'], [3, '.sy', '서사'], [4, '.rk5 .rw', '랭크업'], [1, '.ab', '능력']]) { const q = await g.tap(`#ui2 .u5-ifo .tb button:nth-child(${i})`); await g.sleep(250); ok(q.ok && await g.js(`document.querySelectorAll('#ui2 .u5-ifo ${sel}').length`) >= 1, '지후 정보 탭: ' + nm); }
    await g.tap('#ui2 .u5-ifo .x'); await g.sleep(300);
    const t = await g.tap('#ui2 .sd-rn'); await g.sleep(700); ok(t.ok && await g.js(`getComputedStyle(document.getElementById('runePg')).display !== 'none' && document.getElementById('runePg').innerText.length > 5`) === true, '룬 화면 열림');
    ok(await g.js('U5.fail | 0') === 0, 'ui4 로 떨어지지 않음');
  },
  async left(g, dir) { /* 15단계: 남은 창 (모드 · 덱 추천 · 시즌 패스 · 이모티콘 · 전투기록 · 커뮤니티 · 패치노트 · 매거진 · 유물 · 스킨 · 적 도감 · 계정) */
    const n = sel => g.js(`document.querySelectorAll(${JSON.stringify(sel)}).length`), shot = k => dir && g.shot(require('path').join(dir, `ui5-left-${k}.png`));
    await g.page(`{ const st = document.createElement('style'); st.textContent = '#dlg, #twStack { display:none !important }'; document.head.appendChild(st); } 1`);
    if (process.env.MOB) await g.js(`{ const mm = window.matchMedia.bind(window); window.matchMedia = q => /coarse/.test(q) ? { matches: true, addEventListener() {}, addListener() {}, removeEventListener() {} } : mm(q); u3Fit(); }`);
    const tap = async (sel, name) => { const t = await g.tap(sel); ok(t.ok, '누르기 ' + name + (t.ok ? '' : ' · ' + JSON.stringify(t))); await g.sleep(350); };
    const X = '#ui2 .u5q-x, #ui2 .u5w-sp .u5q-x';
    await g.js(`(() => { const K = Object.keys(CHARS); profile.mlog = [0, 1, 2].map(i => ({ at: Date.now() - i * 9e6, win: i % 2 === 0, kind: ['normal', 'friendly', 'comp'][i], opp: '지나가던시민', olv: 12, r: 'WLW', me: K.slice(i * 5, i * 5 + 5), op: K.slice(40 + i * 5, 45 + i * 5) })); rpLoad = () => [{ at: profile.mlog[0].at }]; window.__rp = 0; replayStart = () => { window.__rp++; }; return 1; })()`);
    await g.js(`u2Set({ hist: true })`); await g.sleep(500); ok(await n('#ui2 .u5k-rc') === 3, '전투기록 카드 3장'); ok(await n('#ui2 .u5k-rc:first-child .sl img') === 5, '큰 덱 5칸');
    ok(await g.js(`[...document.querySelectorAll('#ui2 .u5k-rc')].every(e => e.scrollHeight <= e.clientHeight + 1)`) === true, '카드가 잘리지 않음'); await shot('hist');
    await tap('#ui2 .u5k-rc .u5-btn.r', '다시 보기'); ok(await g.js('window.__rp') === 1, '리플레이 시작 한 번'); await tap(X, '전투기록 닫기'); ok(await g.js('!UI2.st.hist') === true, '전투기록 닫힘');
    for (const [k, st, sel] of [['comm', '{ comm: true }', '.u5w-cml'], ['mode', '{ u4md: true }', '.u5w-md'], ['sp', '{ sp: true }', '.u5w-sp'], ['help', `{ u3help: 'cover' }`, '.u5w-mz .help *']]) {
      await g.js(`u2Set(${st})`); await g.sleep(500); ok(await n('#ui2 ' + sel) >= 1 && await g.js(`$('ui2').classList.contains('u5m')`) === true, k + ' 창이 ui5'); await shot(k); await tap(X, k + ' 닫기'); ok(await n('#ui2 ' + sel) === 0, k + ' 닫힘'); }
    await g.js(`profile.level = 30; /* 유물은 랭크 3 부터 */ profile.artC = 1; delete profile.artL; profile.art = { [ART[0][0]]: 9 }; profile.items.pickaxe = 3; artOpen()`); await g.sleep(500); ok(await n('#artPg .u5o-t') >= 30, '유물 칸'); await shot('art');
    await tap('#artPg .u5o-tb button:nth-child(2)', '보유만'); ok(await n('#artPg .u5o-t') === 1, '보유 유물 1개'); await tap('#artPg .u5o-tb button:nth-child(1)', '전체'); await tap('#artPg .u5o-t:nth-child(2)', '유물 고르기'); ok(await g.js(`ART_UI.sel !== ART[0][0]`) === true, '고른 유물 바뀜');
    await tap('#artPg [data-art="1"]', '발굴'); await g.sleep(2600); ok(await n('#artRv .rc') === 1 && await g.js('profile.items.pickaxe') === 2, '발굴 결과 1장 · 곡괭이 −1'); await shot('dig'); await tap('#artRv', '결과 닫기'); await tap('#artPg .u5q-x', '유물 닫기'); ok(await g.js(`$('artPg').hidden`) === true, '유물 닫힘');
    await g.js(`profile.pz = 0; profile.skins = Object.keys(SKINS).slice(0, 2); profile.skinEq = {}; skinOpen()`); await g.sleep(500); await tap('#skinModal .u5o-t:nth-child(2)', '스킨 고르기'); await tap('#skinModal [data-a="on"]', '장착'); ok(await g.js(`skinOf(SKINS[SKM.sel].c) === SKM.sel`) === true, '스킨 장착됨'); await tap('#skinModal [data-a="fx"]', '설치 효과'); await shot('skin'); await tap('#skinModal .u5q-x', '스킨 닫기'); ok(await g.js(`$('skinModal').hidden`) === true, '스킨 닫힘');
    await g.js(`profile.dfSeen = { [DF2_BOSS[0].id]: 1 }; df2CodexOpen()`); await g.sleep(400); await tap('#df2Codex [data-dct="boss"]', '보스 탭'); ok(await n('#df2Codex .u5o-t') === await g.js('DF2_BOSS.length') && await n('#df2Codex .u5o-t:not(.no)') === 1, '보스 칸 · 만난 적만 보임'); await tap('#df2Codex .u5o-t:nth-child(2)', '적 고르기'); await shot('dex'); await tap('#df2Codex .u5q-x', '적 도감 닫기'); ok(await g.js(`!$('df2Codex').classList.contains('on')`) === true, '적 도감 닫힘');
    await g.js(`ACC.tab = 'login'; renderAccount(); openModal('accModal')`); await g.sleep(400); await shot('acc'); await tap('#accModal [data-close]', '계정 닫기');
    ok(await g.js('U5.fail | 0') === 0, 'ui4 로 떨어지지 않음');
  },
  async rest(g, dir) { /* 15단계 마지막 화면: 친구 · 친선전 방 · 신청 창 · 샌드박스 · 지후 TV · 관전 (가짜 자료 · 서버 안 씀) */
    const shot = async n => { if (dir) await g.shot(require('path').join(dir, `ui5-rest-${n}.png`)); }, has = async (e, n) => ok(await g.js(e) === true, n);
    await g.page(`{ const s = document.createElement('style'); s.textContent = '#dlg, #twStack { display:none !important }'; document.head.appendChild(s); } 1`);
    if (process.env.MOB) await g.js(`{ const mm = window.matchMedia.bind(window); window.matchMedia = q => /coarse/.test(q) ? { matches: true, addEventListener() {}, addListener() {}, removeEventListener() {} } : mm(q); u3Fit(); }`);
    await g.js(`openSocial()`); await g.sleep(500); await has(`!!document.querySelector('#screen-social.u5f #socLogin.u5x-y') && $('u5fEdit').hidden`, '친구: 로그인 전'); await shot('out');
    await g.js(`(() => { accCode = () => '1234'; FB.auth = { currentUser: { uid: 'me', email: '1234@jihoo-battle.invalid' } }; window.__pr = { a: { on: true, where: 'battle', label: '일반전 경기 중' }, b: { on: true, where: 'lobby', label: '로비' } }; presenceOf = u => __pr[u] || { on: false, label: '3시간 전' };
      ON.fr = [['a', '감자튀김'], ['b', '지후조아'], ['c', '물만두']].map(([u, n]) => ({ id: 'f_' + u, uid: u, nick: n, status: 'accepted', from: 'me' })).concat([{ id: 'f_q', uid: 'q', nick: '처음', status: 'pending', from: 'q' }]); ['a', 'b', 'c', 'q'].forEach(u => { CHU[u] = { t: Date.now() + 9e6, v: null }; });
      window.__c = []; fmLobbyOpen = f => __c.push('fm:' + f.uid); fmSpectate = f => __c.push('sp:' + f.uid); openDm = f => __c.push('dm:' + f.uid); renderSocial(); return 1; })()`);
    await has(`document.querySelectorAll('.u5f-c').length === 3 && document.querySelectorAll('.u5f-rq').length === 1 && !$('s4Spot')`, '친구: 카드 격자');
    for (const s of ['.u5f-c [data-fm]', '.u5f-c [data-fspec]', '.u5f-c [data-fdm="f_c"]']) { const t = await g.tap('#screen-social ' + s); ok(t.ok, '누를 수 있음 ' + s + (t.ok ? '' : ' · ' + JSON.stringify(t))); } await has(`__c.join() === 'fm:b,sp:a,dm:c' && SOC.sel === 'c'`, '친구: 친선전 · 관전 · 대화');
    ok((await g.tap('#u5fEdit')).ok, '친구 편집 누름'); await has(`document.querySelectorAll('.u5f-c [data-fdel]').length === 3`, '친구 편집: 끊기 버튼'); await g.tap('#u5fEdit'); await g.tap('#btnFriendAdd'); await has(`!$('fAdd').hidden`, '친구 추가 칸'); await shot('social');
    await g.js(`(() => { SB.a = []; SB.e = []; SB.side = 'a'; SB.mode = 'std'; SB.q = ''; openSandbox(); return 1; })()`); await g.sleep(400);
    for (const s of ['.u5b-p [data-sbadd="fire"]', '.u5b-t.e .u5b-h .u5x-o', '.u5b-p [data-sbadd="ice"]', '.u5b-t.a [data-sblv="1"]']) { const t = await g.tap('#sbBody ' + s); ok(t.ok, '샌드박스 ' + s + (t.ok ? '' : ' · ' + JSON.stringify(t))); }
    await has(`SB.a.length === 1 && SB.a[0].lv === 2 && SB.e.length === 1 && !$('u5bGo').disabled`, '샌드박스: 넣기 · 레벨 · 시작'); await has(`(() => { const r = document.querySelector('.u5b-p button').getBoundingClientRect(); return Math.abs(r.width - r.height) < 2; })()`, '샌드박스: 목록 칸이 정사각');
    await g.tap('#sbBody .u5b-t.e [data-sbdel]'); await g.tap('#sbBody [data-sbmode="reels"]'); await has(`SB.e.length === 0 && $('u5bGo').disabled && !!document.querySelector('[data-sbn="3"]')`, '샌드박스: 빼기 · 릴스 모드'); await shot('sandbox'); await g.js(`(() => { SB.mode = 'std'; sbSave(); return 1; })()`);
    await g.js(`(() => { FL.id = 'x'; FL.role = 'host'; FL.m = { id: 'x', hostName: '나', hostDeck: ['fire', 'ice'], guest: '', status: 'room', code: '482913', rule: JSON.stringify(FM_DEF) }; fmInviteIn = f => __c.push('inv:' + f.uid); fmRuleSet = (k, v) => __c.push(k + v); fmLobbyEl().classList.add('on'); fmLobbyDraw(); return 1; })()`);
    ok((await g.tap('#fmLobby [data-fl="inv"]')).ok, '방: 초대 누름'); ok((await g.tap('#fmLobby [data-fl="hp"][data-v="5"]')).ok, '방: 하트 누름'); await has(`__c.slice(-2).join() === 'inv:b,hp5' && !!$('flCode')`, '방: 초대 · 규칙 · 코드 칸');
    await g.js(`(() => { Object.assign(FL.m, { guest: 'b', guestName: '지후조아', guestDeck: ['fire'], status: 'accepted' }); fmLobbyDraw(); return 1; })()`); await has(`!!document.querySelector('#fmLobby [data-fl="kick"]') && !!document.querySelector('#fmLobby [data-fl="go"]')`, '방: 상대가 들어옴'); await shot('room');
    await g.js(`(() => { FL.id = ''; FL.m = null; FL.el.classList.remove('on'); window.__sdk = FB.sdk; FB.sdk = { updateDoc: async (r, d) => { __c.push(d.status); }, serverTimestamp: () => 0, doc: () => 0 }; fmIncoming({ id: 'i', hostName: '감자튀김', rule: JSON.stringify(FM_DEF) }); return 1; })()`); await shot('invite');
    ok((await g.tap('#fmNo')).ok, '신청 창: 거절 누름'); await g.sleep(150); await has(`__c.slice(-1)[0] === 'declined' && $('fmCard').hidden`, '신청 창: 거절'); await g.js(`(() => { FB.sdk = window.__sdk; return 1; })()`);
    await g.js(`(() => { tvLoad = async () => {}; tvPlay = x => __c.push('tv:' + x.id); liveGo = async () => { __c.push('live'); }; TV.lk = new Set(); TV.lkL = []; TV.L = [1, 2].map(i => ({ id: '' + i, kind: i === 2 ? 'defense' : 'normal', win: 1, r: 5, n: '지후조아', by: 'b', pf: 'ice', on: i === 2 ? '' : '상대', op: 'fire', d: i === 2 ? '' : 'x', at: { toMillis: () => Date.now() } })); tvOpen(); return 1; })()`);
    ok((await g.tap('#tvOv [data-tvp]')).ok, 'TV: 보기 누름'); ok((await g.tap('#tvOv [data-tvlive]')).ok, 'TV: LIVE 누름'); await has(`__c.slice(-2).join() === 'tv:1,live' && document.querySelectorAll('.u5t').length === 2 && document.querySelectorAll('#tvOv [data-tvp]').length === 1`, 'TV: 카드 · 보기 · LIVE'); await shot('tv');
    await has(`(() => { tvClose(); const d = document.createElement('div'); d.id = 'specV'; d.innerHTML = u5SpvHtml({ uid: 'b', nick: '지후조아', live: true }); document.body.appendChild(d); const r = d.querySelector('.sv-top').getBoundingClientRect(), ok = ['svW', 'svNx', 'svX', 'svFull', 'svMsg', 'svCv'].every(i => $(i)) && r.left < 40 && innerHeight - r.bottom < 40; d.remove(); return ok; })()`, '관전: 띠는 왼쪽 아래');
    await has(`document.documentElement.scrollWidth <= innerWidth`, '가로로 안 넘침');
  },
  async lobby(g, dir) {
    const q = sel => g.js(`!!document.querySelector(${JSON.stringify(sel)})`);
    for (const sel of ['#ui2 .u5-pf', '#ui2 .u5-cur.dm', '#ui2 .u5-qst', '#ui2 .u5-kb', '#ui2 .u5-cards .u5-slot img', '#ui2 .u5-ev', '#ui2 .u5-pu img', '#ui2 .u5-gm', '#ui2 .u5-go', '#ui2 .u5-nav button.on']) ok(await q(sel), '보임 ' + sel);
    ok(await g.js(`document.querySelectorAll('#ui2 .u5-nav button').length`) === 5, '아래 탭 5개');
    ok(await g.js(`!/u5-ic|<svg/.test(document.querySelector('#ui2 .u5').innerText)`) === true, '아이콘이 글자로 새지 않음');
    await g.js(`(() => { const d = document.getElementById('dlg'); if (d) { const b = [...d.querySelectorAll('button')].find(x => /그만|닫기|확인/.test(x.textContent)); if (b) b.click(); } return 1; })()`); await g.sleep(400);
    await g.until(`!document.querySelector('#dlg.show')`, 3000); for (const sel of ['#ui2 .u5-qst', '#ui2 .u5-nav button', '#ui2 .u5-pu', '#ui2 .u5-gm']) { await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(200); try { await g.until(`!document.querySelector('#dlg.show')`, 2000); } catch (e) {} /* 2026-12-11: 「앱으로 플레이」 같은 자동 창이 닫히는 동안 가린다 */ let t = await g.tap(sel); if (!t.ok && /#dlg/.test(t.by || '')) { /* 자동 창이 늦게 뜬 것 → 닫고 한 번 더 */ await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(500); t = await g.tap(sel); } ok(t.ok, `누를 수 있음 ${sel}` + (t.ok ? '' : ' · ' + JSON.stringify(t) + ' · ' + await g.js(`(document.querySelector('#dlg.show') || {}).textContent || ''`))); await g.sleep(300); await g.js(`(() => { u2Set({ qs: null, menuOpen: false, mode: null }); UI2.st.tab = 'battle'; document.querySelectorAll('#dlg button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); u2Render(); return 1; })()`); await g.sleep(300); }
    ok(await g.js(`(() => { const b = document.querySelectorAll('#ui2 .u5-num')[1]; b.click(); const r = profile.preset; document.querySelectorAll('#ui2 .u5-num')[0].click(); return r === 2 && profile.preset === 1; })()`) === true, '덱 번호 바꾸기');
    ok(await g.js(`(() => { document.querySelectorAll('#ui2 .u5-nav button')[1].click(); const r = UI2.st.tab === 'units' && $('ui2').classList.contains('u5m'); u2Go('battle'); return r; })()`) === true, '지후 탭도 ui5');
    await g.page('location.reload()'); await g.until('window.__aiReady === true', 15000); await g.sleep(800); await g.js(`(() => { document.querySelectorAll('#dlg.show button').forEach(b => /취소|닫기|그만/.test(b.textContent) && b.click()); return 1; })()`); await g.sleep(300);
    { const t = await g.tap('#ui2 .u5-go'); ok(t.ok, '전투 시작 누를 수 있음' + (t.ok ? '' : ' · ' + JSON.stringify(t))); }
    ok(await g.until("S.phase === 'deploy' || S.phase === 'combat'", 20000), '전투 시작 → 배치 단계');
    if (dir) await g.shot(require('path').join(dir, 'ui5-lobby-after.png'));
  },
};

(async () => {
  const g = await aiOpen({ q: 'ui5=1&pcw=0' /* 예전 PC 화면 (R4.10 build 2 부터 새 화면이 기본) */, size: process.env.SIZE || '1280x720' });
  try {
    ok(g.ready, `로비 준비 (${g.loadMs}ms)`);
    await T[mode](g, shotDir);
    ok(g.errors.length === 0, '오류 0' + (g.errors.length ? ' · ' + g.errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { ok(false, '시험 중 예외 · ' + (e && e.message)); } finally { g.close(); }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
