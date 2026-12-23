// 세로 클라이언트 시험 (1단계) · node tools/aitest/pt-test.js <switch|cast|home|match|menu|quest|units|shop|wins|all> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · 확정 값은 docs/portrait/README.md
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'switch', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const SIZES = [[360, 640], [412, 915], [430, 932]];
async function size(g, w, h, touch = true) { // 화면 크기 · 손가락 기기 흉내
  await g.send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 5 });
  await g.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: touch });
  await g.until(`innerWidth === ${w} && innerHeight === ${h} && (typeof ptWant !== 'function' || !ptWant() || String(ptBody.k).endsWith(',${w},${h}'))`, 5000); await g.sleep(120); } // 다시 그리기는 게임이 알아서 (실제 회전과 같게)
async function load(g, q) { await g.page(`(() => { window.__old = 1; sessionStorage.removeItem('rejhbt-pt'); location.search = ${JSON.stringify(q)}; return 1; })()`).catch(() => {}); await g.sleep(700);
  return g.until("!window.__old && document.readyState === 'complete' && window.__aiReady === true && !!$('ui2').firstElementChild", 20000); }
const shot = async (g, n) => { if (shotDir) await g.shot(`${shotDir}/${n}.png`); };

// 화면 안에 다 들어가는지: 가로로 넘치는 것 · 화면 밖 버튼 · 잘린 글
const fits = (g, sel) => g.js(`(() => { const R = document.querySelector('#ui2 > .pt'); if (!R) return { pt: false, bad: ['세로 판 없음'] }; const Q = ${sel ? `R.querySelector('${sel}')` : 'R'}; if (!Q) return { pt: true, bad: ['${sel || ''} 없음'] }; const bad = [], B = [...Q.querySelectorAll('button, input')].filter(b => b.getClientRects().length); if (document.documentElement.scrollWidth > innerWidth) bad.push('옆 스크롤');
  for (const b of B) { const r = b.getBoundingClientRect(); let p = b.parentElement, sc = false; while (p && p !== R) { const o = getComputedStyle(p); if (/auto|scroll/.test(o.overflowX) && p.scrollWidth > p.clientWidth + 1) sc = true; p = p.parentElement; } if (!sc && (r.x < -.5 || r.right > innerWidth + .5)) bad.push('밖 ' + (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 14)); }
  if (Q !== R) { const r = Q.getBoundingClientRect(); if (r.x < -.5 || r.right > innerWidth + .5 || r.y < -.5 || r.bottom > innerHeight + .5) bad.push('창이 화면 밖 ' + [r.x, r.y, r.right, r.bottom].map(Math.round)); }
  return { pt: true, n: B.length, bad: bad.slice(0, 6) }; })()`);
const T = {
  async switch(g) {
    const on = () => g.js(`[typeof ptOn === 'function' && ptOn(), document.body.classList.contains('pt-on')]`), is = async (v, m) => { const r = await on(); ok(r[0] === v && r[1] === v, `${m} (${r})`); };
    ok(await g.js(`typeof PT_OPEN !== 'undefined' && PT_OPEN === false`) === true, '공개 스위치는 꺼짐');
    await size(g, 412, 915); await is(true, '세로 폰 + pt=1 이면 켜짐');
    await size(g, 1280, 720, false); await is(false, 'PC 는 꺼짐');
    await size(g, 768, 1024); await is(false, '태블릿은 꺼짐');
    await size(g, 412, 915);
    ok(await g.js(`(() => { const k = ptLocked; ptLocked = () => true; const r = ptOn(); ptLocked = k; return r; })()`) === false, '가로로 고정된 옛 앱은 꺼짐');
    ok(await g.js(`(() => { TUT.on = true; const r = ptOn(); TUT.on = false; return r; })()`) === false, '튜토리얼 중에는 꺼짐');
    // 판 크기 · 되돌리기
    for (const [w, h] of SIZES) { await size(g, w, h);
      const r = await g.js(`(() => { const e = document.querySelector('#ui2 > .u4'), b = e.getBoundingClientRect(); return { ow: e.offsetWidth, w: b.width, h: b.height, x: b.x, sw: document.documentElement.scrollWidth, pt: e.classList.contains('pt') }; })()`);
      ok(r.pt && r.ow === 412 && Math.abs(r.w - w) < 1.5 && Math.abs(r.h - h) < 1.5 && Math.abs(r.x) < 1 && r.sw === w, `${w}×${h} 판이 화면에 꼭 맞음 (${JSON.stringify(r)})`); }
    await size(g, 412, 915);
    const f = await g.js(`(() => { const k = ptExtra; ptExtra = () => { throw new Error('세로 시험 오류'); }; u2Render(); const r = { pt: !!document.querySelector('#ui2 > .pt'), u5: $('ui2').classList.contains('u5m'), n: document.querySelectorAll('#ui2 [data-u2click]').length }; ptExtra = k; u2Render(); return r; })()`);
    ok(!f.pt && f.u5 && f.n > 5, `값이 틀리면 그 차례는 ui5 (${JSON.stringify(f)})`); g.errors.length = 0;
    ok(await g.js(`(() => { u2Set({ comm: true }); const r = !document.querySelector('#ui2 > .pt') && $('ui2').classList.contains('u5m'); u2Set({ comm: false }); return r && !!document.querySelector('#ui2 > .pt'); })()`) === true, '아직 안 옮긴 창 (우편) 은 ui5 판에서 열리고, 닫으면 세로 판');
    // 돌리기 안내
    const rot = () => g.js(`[...document.querySelectorAll('#rotAll, #rotPt, #rotOv, .u3-rot')].filter(e => getComputedStyle(e).display !== 'none' && e.getClientRects().length).map(e => (e.id || 'u3-rot') + ':' + e.textContent.replace(/\\s+/g, ' ').trim())`);
    ok((await rot()).length === 0, `세로에서는 안내 없음 (${await rot()})`);
    await size(g, 915, 412); { const r = await rot(); ok(r.length === 1 && /세로로 돌려/.test(r[0]), `가로로 들면 「세로로 돌려 주세요」 하나 (${r})`); }
    await size(g, 412, 915); ok((await rot()).length === 0, '다시 세로면 사라짐');
    await g.js(`u2Set({ menuOpen: true })`); await size(g, 915, 412); await size(g, 412, 915);
    ok((await g.tap('.pt-mn > button.i:nth-of-type(1)')).ok === true, '메뉴를 연 채 돌려도 버튼이 눌림'); await g.sleep(150); ok(await g.js('!UI2.st.menuOpen') === true, '메뉴가 닫힘');
    ok(await load(g, '?ai=1'), 'pt 없이 다시'); await is(false, '주소에 pt 가 없으면 꺼짐'); ok((await rot()).some(x => /가로로 돌려/.test(x)), '그때는 지금처럼 가로 안내');
  },
  async cast(g) { // 덱 지후 자동 배치
    const r = await g.js(`ptCast(['fire', 'ice', 'sword', 'assassin', 'shield'])`), f = (k, d = 2) => r.pts.map(p => +p[k].toFixed(d)).join();
    ok(r.pts.map(p => p.id).join() === 'sword,shield,ice,fire,assassin', `기본 덱 점선 순서 (${r.pts.map(p => p.id)})`);
    ok(f('y') === '0.16,0.16,0.5,0.5,0.84' && f('x') === '0.23,0.77,0.68,0.33,0.5' && r.rows === 3, `기본 덱 자리 (${f('x')} / ${f('y')} / ${r.rows}줄)`);
    const b = await g.js(`ptCast(['heal', 'moon', 'magic', 'gun', 'dice'])`); ok(b.rows === 1 && b.pts.map(p => +p.y.toFixed(2)).join() === '0.21,0.79,0.21,0.79,0.21', `모두 후열이면 지그재그 (${b.pts.map(p => p.y.toFixed(2))})`);
    ok(await g.js(`JSON.stringify(ptCast([]))`) === '{"pts":[],"rows":0,"most":0}', '빈 덱');
    const bad = await g.js(`(() => { const keep = roleRow, bad = []; let n = 0; try { roleRow = id => +id[0];
      for (let t = 1; t <= 5; t++) for (let a = 0; a <= t; a++) for (let b = 0; a + b <= t; b++) { const ids = [[0, a], [1, b], [2, t - a - b]].flatMap(([q, k]) => Array.from({ length: k }, (_, i) => q + 'x' + i)), L = ptCast(ids);
        for (const [W, H] of [[412, 318], [412, 204], [412, 335], [412, 420]]) for (const ratio of [.8, 1, 1.29]) { n++; const s = ptCastBox(W, H, L.rows, L.most, ratio), P = L.pts.map(p => ptCastAt(W, H, p, s));
          for (const p of P) if (p.x - s.w / 2 < 11 || p.x + s.w / 2 > W - 11 || p.y - s.h / 2 < -1 || p.y + s.h / 2 > H + 1) bad.push(['밖', a, b, t - a - b, W, H, ratio]);
          for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const ox = (s.w - Math.abs(P[i].x - P[j].x)) / s.w, oy = (s.h - Math.abs(P[i].y - P[j].y)) / s.h; if (ox > .08 && oy > .08) bad.push([a, b, t - a - b, W, H, ratio, +Math.min(ox, oy).toFixed(2)]); } } }
      } finally { roleRow = keep; } return { n, bad: bad.slice(0, 6), k: bad.length }; })()`);
    ok(bad.n === 55 * 12 && bad.k === 0, `모든 줄 조합 (${bad.n}가지) 에서 겹치거나 나가지 않음 (${JSON.stringify(bad)})`);
  },
  async units(g) { // 2단계: 지후 탭 · 지후 정보 · 필터 (시안 docs/portrait/board/T2*.dc.html)
    await g.js(`(() => { profile.level = 30; profile.gold = 24500; profile.shards.magic = 12; localStorage.removeItem('rejhbt-u5-sort'); u2Go('units'); })()`); await g.sleep(400);
    for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(250); const r = await fits(g); ok(r.pt && !r.bad.length, `지후 탭 ${w} 넘침 없음 (${JSON.stringify(r)})`); await shot(g, `units-${w}`); }
    await size(g, 412, 915); const n = await g.js(`document.querySelectorAll('.pt-un .cl').length`); ok(n >= 160, `지후 칸 (${n})`);
    const cl = nm => g.js(`(() => { const b = [...document.querySelectorAll('.pt-un .cl .cb')].find(e => e.getAttribute('aria-label') === '${nm}'); if (!b) return 0; b.scrollIntoView({ block: 'center' }); b.click(); return 1; })()`);
    ok(await cl('마탄') === 1, '마탄 칸'); await g.sleep(250); ok(await g.js(`document.querySelectorAll('.pt-un .pt-pop button').length`) === 3, '누르면 그 자리에서 펼침 (그림 · 정보 · 사용)'); await shot(g, 'units-pop');
    ok((await g.tap('.pt-pop .inf')).ok === true, '정보 버튼이 눌림'); await g.sleep(300);
    for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(200); const r = await fits(g, '.pt-if'); ok(r.pt && !r.bad.length, `지후 정보 ${w} (${JSON.stringify(r)})`); await shot(g, `info-${w}`); }
    await size(g, 412, 915); ok(await g.js(`document.querySelectorAll('.pt-if .st').length`) === 6 && await g.js(`document.querySelectorAll('.pt-if .st.g').length`) >= 2, '능력치 여섯 · 오르는 것은 초록');
    await g.js('window.__e = enhLv("magic")'); ok((await g.tap('.pt-if .rkup')).ok === true, '랭크업 눌림'); await g.sleep(300); ok(await g.js('enhLv("magic") === window.__e + 1'), '랭크가 오름'); await g.js(`document.querySelectorAll('.u2-rkup').forEach(e => e.click())`); await g.sleep(450);
    ok((await g.tap('.pt-if .pt-x')).ok === true, '정보 닫기'); await g.sleep(200); await cl('마탄'); await g.sleep(150); if (!await g.js(`!!document.querySelector('.pt-pop .use')`)) { await cl('마탄'); await g.sleep(150); }
    ok((await g.tap('.pt-pop .use')).ok === true, '사용 눌림'); await g.sleep(250); ok(await g.js('!!UI2.st.equipId') === true, '바꿀 자리 고르기'); await shot(g, 'units-eq');
    ok((await g.tap('.pt-un .dks button:nth-child(5)')).ok === true, '덱 다섯째 칸 (스크롤해도 보임)'); await g.sleep(250); ok(await g.js("profile.deck[4] === 'magic'"), '덱에 들어감');
    ok((await g.tap('.pt-un .fo')).ok === true, '필터'); await g.sleep(250); { const r = await fits(g, '.pt-fo'); ok(r.pt && !r.bad.length, `필터 창 (${JSON.stringify(r)})`); } await shot(g, 'filter'); await g.js(`u2Set({ u5fo: false })`);
    for (const k of ['col', 'emo']) { await g.js(`u2Set({ uSub: '${k}' })`); await g.sleep(250); const r = await fits(g); ok(r.pt && !r.bad.length, `${k} (${JSON.stringify(r)})`); await shot(g, 'units-' + k); } await g.js(`u2Set({ uSub: 'list' })`);
  },
  async shop(g) { // 2단계: 상점 · 납치
    await g.js(`(() => { profile.level = 30; profile.gold = 99999; profile.dia = 9999; profile.pz = 4000; UI2.st.u3store = 'shop'; openTab('shop'); })()`); await g.sleep(500);
    for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(250); const r = await fits(g); ok(r.pt && !r.bad.length, `상점 ${w} (${JSON.stringify(r)})`); await shot(g, `shop-${w}`); }
    await size(g, 412, 915); const T = await g.js(`[...document.querySelectorAll('.pt-sh .rib b')].map(e => e.textContent).join()`); await g.js(`(() => { const s = ensureDaily(); window.__of = s.offers; s.offers = [{ id: 't1', rarity: 'rare', random: true, gold: 5000, disc: 30 }].concat(s.offers.slice(1)); u2Render(); })()`); ok(await g.js(`[...document.querySelectorAll('.pt-sh .it')].some(e => /랜덤/.test(e.textContent) && e.querySelector('.gl.p') && !e.querySelector('.art img'))`), '랜덤 지후는 물음표만'); await g.js(`(() => { ensureDaily().offers = window.__of; u2Render(); })()`); ok(T.startsWith('지후 납치,재화처분위원회,끼워팔기,이모티콘,스킨,훈장 상점'), `묶음 순서 (${T})`);
    for (const [i, n] of [[1, '무료 보상'], [2, '지후 패키지'], [3, '이모티콘'], [4, '상자'], [5, '']]) { const t = await g.js(`(() => { const s = document.querySelectorAll('.pt-sh .sec')[${i}], b = s && [...s.querySelectorAll('.it')].find(e => e.textContent.includes('${n}') || !'${n}') || s && s.querySelector('.it'); if (!b) return 0; b.scrollIntoView({ block: 'center' }); return b.textContent.trim().length; })()`); ok(t > 0, `묶음 ${i} 상품`); await shot(g, 'shop-sec' + i); }
    await g.js(`document.querySelector('.pt-sh').scrollTop = 0; document.querySelectorAll('.pt-sh .sec')[1].querySelectorAll('.it')[1].click()`); await g.sleep(400); { const r = await fits(g, '.u5x-pp'); ok(r.pt && !r.bad.length, `구매 확인 창 (${JSON.stringify(r)})`); } await shot(g, 'buy'); await g.js('u2Set({ u3buy: null })'); await g.sleep(200);
    ok((await g.tap('.pt-sh .ban')).ok === true, '납치 배너'); await g.sleep(500); ok(await g.js(`!!document.querySelector('.pt-rc')`), '납치 화면');
    for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(250); const r = await fits(g); ok(r.pt && !r.bad.length, `납치 ${w} (${JSON.stringify(r)})`); await shot(g, `recruit-${w}`); }
    await size(g, 412, 915); ok(await g.js(`!/천장/.test(document.querySelector('.pt-rc').textContent)`), '픽업에는 천장이 없다'); await g.js(`[...document.querySelectorAll('.pt-rc .pt-tb button')].find(b => /상시/.test(b.textContent)).click()`); await g.sleep(350); ok(await g.js(`/천장/.test(document.querySelector('.pt-rc').textContent)`), '상시에는 천장'); await shot(g, 'recruit-std');
    ok((await g.tap('.pt-rc .bk')).ok === true, '뒤로'); await g.sleep(300); ok(await g.js(`!!document.querySelector('.pt-sh')`), '상점으로');
  },
  async wins(g) { // 3단계: 창 (랭킹 · 전투기록 · 우편 · 시즌 패스 · 프로필은 가로 디자인 그대로 칸만 쌓음) · 소식 · 설정
    await g.js(`(() => { profile.level = 30; u2Go('battle'); })()`);
    const W = [['mail', "u2Set({ u3mail: true })", "u2Set({ u3mail: null })", '.u5q-pop'], ['profile', "u2Set({ profile: true })", "u2Set({ profile: false })", '.u5q-pop'], ['pass', 'u4Extra && UI2 && u3Vals && (() => { const v = u3Vals(); u4Extra(v).bn.sp.go(); })()', "document.querySelector('.u5w-sp .u5q-x').click()", '.u5w-sp'],
      ['record', "u3Vals().u3.menu.find(m => m.t === '전투기록').go({ stopPropagation() {}, preventDefault() {} })", "document.querySelector('.u5q-x').click()", '.u5q-pop'], ['patch', "u3Vals().u3.notice({ stopPropagation() {}, preventDefault() {} })", "document.querySelector('.pt-nw .pt-x').click()", '.pt-nw'], ['news', "u3Vals().u3.notice({ stopPropagation() {}, preventDefault() {} }); [...document.querySelectorAll('.pt-nw .sg button')][1].click()", "document.querySelector('.pt-nw .pt-x').click()", '.pt-nw'], ['magazine', "u3Vals().u3.menu.find(m => m.t === '지후 매거진').go({ stopPropagation() {}, preventDefault() {} })", "document.querySelector('.u5q-x').click()", '.u5q-pop'], ['rank', "u2Go('rank')", "u2Go('battle')", '.u5r']];
    for (const [k, open, close, sel] of W) { await g.js(`(() => { ${open}; })()`); await g.sleep(450); for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(200); const r = await fits(g, sel); ok(r.pt && !r.bad.length, `${k} ${w} (${JSON.stringify(r)})`); if (w !== 430) await shot(g, `${k}-${w}`); } await size(g, 412, 915); await g.js(`(() => { ${close}; })()`); await g.sleep(250); ok(await g.js(`!!document.querySelector('#ui2 > .pt .pt-home')`), k + ' 닫으면 홈'); }
    await g.js(`(() => { Object.keys(ITEMS).slice(0, 14).forEach((k, i) => { profile.items[k] = i + 1; }); u2Go('units'); u2Set({ ptum: true }); [...document.querySelectorAll('.pt-ml button')].find(b => /가방/.test(b.textContent)).click(); })()`); await g.sleep(400); { const r = await fits(g); ok(r.pt && !r.bad.length, `가방 (${JSON.stringify(r)})`); } await shot(g, 'bag'); ok((await g.tap('.pt-bag .pt-tb button:nth-child(1)')).ok === true, '가방 위의 탭이 눌림'); await g.sleep(300); ok(await g.js(`!!document.querySelector('.pt-un .us')`), '지후 목록으로'); await g.js(`u2Go('battle')`);
    await g.js('renderSettingsX(); openModal && openModal("setModal")'); await g.sleep(400); { const r = await g.js(`(() => { const p = document.querySelector('#setModal .u5s-pop'); if (!p) return { bad: ['없음'] }; const b = p.getBoundingClientRect(), k = innerWidth / 412; return { bad: [...p.querySelectorAll('button, a, input')].filter(e => e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return r.x < b.x - 1 || r.right > b.right + 1; }).map(e => e.id || e.textContent.trim().slice(0, 12)), w: Math.round(b.width) }; })()`); ok(!r.bad.length && r.w > 340, `설정 (${JSON.stringify(r)})`); } await shot(g, 'settings');
  },
  async home(g) { // 홈 (시안 docs/portrait/board/OkHome.dc.html)
    const scan = () => g.js(`(() => { const R = document.querySelector('#ui2 > .pt'); if (!R) return { n: 0, bad: ['세로 판 없음'], sw: 0 }; const B = [...R.querySelectorAll('button')].filter(b => b.getClientRects().length), bad = [], k = innerWidth / 412;
      for (const b of B) { const r = b.getBoundingClientRect(), nm = b.getAttribute('aria-label') || b.textContent.trim().slice(0, 12), cx = r.x + r.width / 2, cy = r.y + r.height / 2, at = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === b || b.contains(t)); };
        if (r.x < -.5 || r.right > innerWidth + .5 || r.y < -.5 || r.bottom > innerHeight + .5) bad.push('밖 ' + nm); if (!at(cx, cy)) bad.push('덮임 ' + nm); if (!at(cx, cy - 21 * k) || !at(cx, cy + 21 * k) || !at(cx - 21 * k, cy) || !at(cx + 21 * k, cy)) bad.push('작음 ' + nm); }
      for (const e of R.querySelectorAll('.fit')) { const r = e.getBoundingClientRect(), p = e.closest('button').getBoundingClientRect(); if (r.x < p.x || r.right > p.right + .5) bad.push('글자 넘침 ' + e.textContent); }
      return { n: B.length, bad, sw: document.documentElement.scrollWidth }; })()`);
    const cast = () => g.js(`(() => { const L = [...document.querySelectorAll('#ui2 .pt-cast img')].map(i => i.getBoundingClientRect()), c = document.querySelector('#ui2 .pt-cast'), r = c && c.getBoundingClientRect(); return { n: L.length, inn: L.every(b => b.width > 20 && b.x >= r.x - 1 && b.right <= r.right + 1 && b.y >= r.y - 1 && b.bottom <= r.bottom + 1), line: (document.querySelector('#ui2 .pt-cast path') || { getAttribute: () => '' }).getAttribute('d') }; })()`);
    for (const [w, h] of SIZES) { await size(g, w, h); await g.sleep(500); const r = await scan(); ok(r.n === 21 && !r.bad.length && r.sw === w, `${w}×${h} 버튼 21개 · 모두 눌리고 44 이상 (${r.n} · ${r.bad})`);
      const c = await cast(); ok(c.n === 5 && c.inn && c.line.split('L').length === 5, `${w}×${h} 지후 다섯이 칸 안에 · 점선 (${JSON.stringify(c)})`); await shot(g, `home-${w}`); }
    await size(g, 412, 915);
    ok(await g.js(`[...document.querySelectorAll('#ui2 .pt-cast img')].map(i => i.alt).join()`) === '검 지후,쉴드 지후,얼음 지후,화염 지후,암살 지후', '전열부터 후열까지 차례');
    await g.js(`(() => { window.__d = profile.deck.slice(); profile.deck = profile.deck.slice(0, 3); u2Render(); })()`); await g.sleep(200); { const c = await cast(), r = await scan(); ok(c.n === 3 && c.inn && !r.bad.length && await g.js(`document.querySelectorAll('#ui2 .pt-dk .ph').length`) === 2, `덱 3기 (${c.n})`); }
    await g.js(`(() => { profile.deck = []; u2Render(); })()`); ok((await cast()).n === 0 && !(await scan()).bad.length, '덱 0기'); await g.js(`(() => { profile.deck = window.__d; u2Render(); })()`);
    await g.js(`(() => { window.__k = [profile.nick, profile.gold, profile.dia]; profile.nick = '가나다라마바사아자차카타'; profile.gold = profile.dia = 123456789; u2Render(); })()`); await g.sleep(900); await g.js('u2Render()');
    for (const [w, h] of SIZES) { await size(g, w, h); const r = await scan(); ok(!r.bad.length && r.sw === w, `${w} 긴 닉네임 · 1억 (${r.bad})`); } await shot(g, 'home-long');
    await g.js(`(() => { [profile.nick, profile.gold, profile.dia] = window.__k; u2Render(); })()`); await size(g, 412, 915);
    // 누르면 가는 곳
    const go = async (sel, code, m) => { await g.js(`(() => { UI2.st.tab = 'battle'; u2Set({ menuOpen: false, profile: false, qs: false, u3kb: false, u3buy: null, ptm: false, page: null }); })()`); await g.sleep(120); const t = await g.tap(sel); await g.sleep(200); const v = await g.js(code); ok(t.ok && v === true, `${m} (${JSON.stringify(t)} ${v})`); };
    await go('.pt-top .nm', 'UI2.st.profile === true', '이름 판 → 프로필'); await go('.pt-top .tr', 'UI2.st.profile === true', '트로피 → 프로필'); await go('.pt-top .mn', 'UI2.st.menuOpen === true', '메뉴');
    await go('.pt-dk', "UI2.st.tab === 'units'", '덱 줄 → 지후'); await go('.pt-cast', "UI2.st.tab === 'units'", '가운데 → 지후'); await go('.pt-nm button:nth-child(2)', 'profile.preset === 2', '덱 2'); await go('.pt-nm button:nth-child(1)', 'profile.preset === 1', '덱 1');
    await go('.pt-nav button:nth-child(1)', "UI2.st.tab === 'shop'", '상점 탭'); await go('.pt-nav button:nth-child(2)', "UI2.st.tab === 'units'", '지후 탭'); await go('.pt-nav button:nth-child(4)', "UI2.st.qs === 'quest'", '퀘스트 탭');
    await g.js(`(() => { window.__lv = profile.level; profile.level = 1; UI2.st.toast = null; })()`); await go('.pt-nav button:nth-child(5)', "UI2.st.tab === 'battle' && /랭크 3 부터/.test([...document.querySelectorAll('#twStack, #twBand')].map(e => e.textContent).join())", '랭크가 낮으면 모드 탭은 잠금 안내');
    await g.js(`(() => { profile.level = 30; })()`); await go('.pt-nav button:nth-child(5)', "UI2.st.tab === 'arcade'", '랭크가 되면 모드 탭'); await g.js('profile.level = window.__lv');
    await g.js(`(() => { window.__co = 0; window.__cf = coOpen; coOpen = () => { window.__co++; }; })()`); await go('.pt-go .co', 'window.__co === 1', '협동'); await g.js('coOpen = window.__cf'); await g.js(`(() => { UI2.st.tab = 'battle'; u2Set({ qs: false }); })()`);
  },
  async match(g) { // 대전 창
    const home = () => g.js(`(() => { UI2.st.tab = 'battle'; u2Set({ menuOpen: false, ptm: false, qs: false }); })()`), open = async () => { await home(); await g.sleep(80); const t = await g.tap('.pt-go .bt'); await g.sleep(150); return t.ok && await g.js(`UI2.st.ptm === true && !!document.querySelector('.pt-mt')`); };
    for (const [w, h] of SIZES) { await size(g, w, h); ok(await open() && await g.js(`S.phase === 'idle' || !$('screen-battle').classList.contains('active')`), `${w} 대전 → 창만 열림`);
      const r = await g.js(`(() => { const p = document.querySelector('.pt-mt').getBoundingClientRect(); return p.x >= 0 && p.right <= innerWidth && p.y >= 0 && p.bottom <= innerHeight; })()`); ok(r, `${w} 창이 화면 안`); await shot(g, `match-${w}`); }
    await size(g, 412, 915); await open(); ok((await g.tap('.pt-mt .pt-x')).ok && await g.js('!UI2.st.ptm'), 'X 로 닫힘');
    await open(); await g.js(`document.querySelector('.pt-dim').click()`); ok(await g.js('!UI2.st.ptm'), '바탕을 누르면 닫힘');
    await open(); await g.tap('.pt-mt .sg button:nth-child(1)'); ok(await g.js(`profile.clsOn === true && UI2.st.ptm === true`), '클래식만 (창은 그대로)'); await g.sleep(80); await g.tap('.pt-mt .sg button:nth-child(2)'); ok(await g.js(`profile.clsOn === false && UI2.st.ptm === true`), '이벤트 포함');
    const L = await g.js('boostLeft()'); await g.js(`(() => { window.__b = 0; window.__bf = boostTap; boostTap = async () => { window.__b++; }; })()`); await open(); ok(await g.js(`boostLeft() === ${L} && window.__b === 0`), '열기만 해서는 부스트가 줄지 않음'); await g.tap('.pt-mt .bo'); ok(await g.js('window.__b === 1'), '「시작」 을 눌러야 묻는 창'); await g.js('boostTap = window.__bf');
    ok(/5분.*시작/.test(await g.js(`document.querySelector('.pt-mt .bo').textContent.replace(/\s+/g, ' ')`)), '켜기 전 글'); await g.tap('.pt-mt .bo'); await g.sleep(300); ok(await g.js(`!!document.querySelector('#dlgOk, .dlg-ok, [data-dlg="ok"]') || /부스트를 켤까요/.test(document.body.innerText)`), '한 번 더 묻는다'); await g.js(`[...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '취소' && b.getClientRects().length).forEach(b => b.click())`); await g.sleep(150);
    for (const [w, h] of SIZES) { await size(g, w, h); await g.js(`dlg({ icon: '⚡', title: '부스트를 켤까요?', html: '5분 동안 보상과 트로피 2배, 승리하면 ◆30~80<br>오늘 2번 남음', ok: '켜기', cancel: '취소' }); 1`); await g.sleep(250);
      const r = await g.js(`['취소', '켜기'].map(t => { const b = [...document.querySelectorAll('button')].filter(x => x.textContent.trim() === t && x.getClientRects().length).pop(); if (!b) return '없음'; const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return q.x >= 0 && q.right <= innerWidth && b.contains(e) ? 'ok' : '밖 ' + Math.round(q.right); }).join()`); ok(r === 'ok,ok', `${w} 묻는 창의 두 버튼이 다 보임 (${r})`); await shot(g, `dlg-${w}`); await g.js(`[...document.querySelectorAll('button')].filter(b => b.textContent.trim() === '취소' && b.getClientRects().length).forEach(b => b.click())`); await g.sleep(100); } await size(g, 412, 915); await open();
    await g.js(`(() => { window.__pb = JSON.stringify(profile.boost); profile.boost = { ...profile.boost, until: tNow() + 200000 }; u2Render(); })()`); ok(/3:\d\d/.test(await g.js(`document.querySelector('.pt-mt .bo').textContent`)), '켜면 남은 시간'); await g.js(`(() => { profile.boost = { day: todayKey(), used: CFG.BOOST_PER_DAY, until: 0 }; u2Render(); })()`); ok(/내일 다시/.test(await g.js(`document.querySelector('.pt-mt .bo').textContent`)), '다 쓰면 내일 다시'); await g.js(`(() => { profile.boost = JSON.parse(window.__pb); u2Render(); })()`);
    await g.js(`(() => { window.__f = 0; window.__ff = fmLobbyOpen; fmLobbyOpen = () => { window.__f++; }; })()`); await open(); await g.tap('.pt-mt .fr'); ok(await g.js('window.__f === 1 && !UI2.st.ptm'), '친구와 대전'); await g.js('fmLobbyOpen = window.__ff');
    await g.js(`(() => { profile.coOn = true; u2Render(); })()`); await open(); await g.tap('.pt-mt .qk'); ok(await g.until(`$('screen-battle').classList.contains('active') || S.phase !== 'idle' || document.querySelector('#mmOv.show')`, 8000) && await g.js(`!UI2.st.ptm && !profile.coOn && !profile.dfOn && !profile.mmOn && !isDf()`), '빠른 대전 → 일반전 (협동을 골라 두었어도)');
  },
  async menu(g) { // 메뉴 8칸
    const open = async () => { await g.js(`(() => { UI2.st.tab = 'battle'; u2Set({ menuOpen: false, ptmore: false, u3mail: false, comm: false, hist: false, page: null }); document.querySelectorAll('.modal.show, .modal.open').forEach(m => closeModal(m.id)); })()`); await g.sleep(80); const t = await g.tap('.pt-top .mn'); await g.sleep(150); return t.ok && g.js(`!!document.querySelector('.pt-mn')`); };
    ok(await open(), '메뉴 열림'); ok(await g.js(`[...document.querySelectorAll('.pt-mn > button.i')].map(b => b.textContent.trim()).join()`) === '우편,소식,랭킹,친구,전투기록,커뮤니티,도감,설정', '여덟 칸 차례');
    const go = async (i, code, m) => { await open(); const t = await g.tap(`.pt-mn > button.i:nth-of-type(${i})`); await g.sleep(500); const v = await g.js(code); ok(t.ok && v === true, `${m} (${JSON.stringify(t)} ${v})`); };
    await go(1, 'UI2.st.u3mail === true && !UI2.st.menuOpen', '우편'); await go(3, "UI2.st.tab === 'rank'", '랭킹'); await go(5, 'UI2.st.hist === true', '전투기록'); await go(6, 'UI2.st.comm === true', '커뮤니티');
    await go(8, `$('setModal').getClientRects().length > 0 && getComputedStyle($('setModal')).visibility !== 'hidden'`, '설정'); await g.js(`closeModal('setModal')`);
    const shutOv = () => g.js(`(() => { ['helpModal', 'patchModal', 'updateOverlay'].forEach(i => $(i) && $(i).classList.remove('show')); [...document.querySelectorAll('#ui2 [aria-label="닫기"]')].filter(b => b.getClientRects().length).forEach(b => b.click()); u2Render(); })()`);
    await go(2, "u5Key(u3Vals()) === 'ov:patch-notes' || u5Key(u3Vals()) === 'ov:news'", '소식'); await shutOv(); await go(7, "u5Key(u3Vals()) === 'ov:magazine'", '도감 (지후 매거진)'); await shutOv();
    await g.js(`(() => { window.__s = 0; window.__sf = openSocial; openSocial = () => { window.__s++; }; })()`); await go(4, 'window.__s === 1', '친구'); await g.js('openSocial = window.__sf');
    await open(); await g.tap('.pt-mn .mo'); await g.sleep(120); const all = await g.js(`[...document.querySelectorAll('.pt-mn .al button')].map(b => b.textContent.trim()).join()`); ok(['LIVE', '적 도감', '크레딧'].every(x => all.includes(x)) && !/고객지원|JHBT 계정|앱 다운로드/.test(all), `더 보기 (${all})`);
    await size(g, 360, 640); await open(); await shot(g, 'menu-360'); await g.js(`document.querySelector('.pt-mn > button.i:nth-of-type(8)').scrollIntoView({ block: 'nearest' })`); ok((await g.tap('.pt-mn > button.i:nth-of-type(8)')).ok, '작은 폰에서도 설정이 눌림'); await g.js(`closeModal('setModal')`); await size(g, 412, 915); await open(); await shot(g, 'menu-412');
    await g.js(`document.querySelector('.pt-dim').click()`); ok(await g.js('!UI2.st.menuOpen'), '바탕을 누르면 닫힘');
  },
  async quest(g) { // 퀘스트 창: 일일 · 메인 · 업적 · 출석
    const home = () => g.js(`(() => { UI2.st.tab = 'battle'; u2Set({ menuOpen: false, ptm: false, qs: false, att: false }); })()`), open = async () => { await home(); await g.sleep(80); const t = await g.tap('.pt-nav button:nth-child(4)'); await g.sleep(200); return t.ok && g.js(`!!document.querySelector('.pt-q')`); };
    const st = () => g.js(`JSON.stringify([UI2.st.qs || '', !!UI2.st.att, document.querySelectorAll('.pt-q').length, (document.querySelector('.pt-q .sg .on') || {}).textContent])`), fit = () => g.js(`(() => { const w = document.querySelector('.pt-q'), r = w.getBoundingClientRect(), b = w.querySelector('.in'), bad = []; if (r.x < 0 || r.right > innerWidth || r.y < 0 || r.bottom > innerHeight) bad.push('창이 밖'); if (b.scrollWidth > b.clientWidth + 1) bad.push('가로 넘침 ' + b.scrollWidth + '/' + b.clientWidth); const k = innerWidth / 412; for (const e of w.querySelectorAll('button')) { const q = e.getBoundingClientRect(); if (q.height < 43.5 * k || q.width < 43.5 * k) bad.push('작음 ' + e.textContent.trim().slice(0, 10) + Math.round(q.width / k) + 'x' + Math.round(q.height / k)); } return bad.slice(0, 5); })()`);
    ok(await open(), '퀘스트 탭 → 창');
    for (const [i, want] of [[1, '["quest",false,1,"일일"]'], [2, '["main",false,1,"메인"]'], [3, '["ach",false,1,"업적"]'], [4, '["",true,1,"출석"]'], [1, '["quest",false,1,"일일"]']]) { const t = await g.tap(`.pt-q .sg button:nth-child(${i})`); await g.sleep(150); const v = await st(); ok(t.ok && v === want, `탭 ${i} (${v})`); }
    for (const [w, h] of SIZES) { await size(g, w, h); await open(); for (const [i, n] of [[1, '일일'], [2, '메인'], [3, '업적'], [4, '출석']]) { await g.tap(`.pt-q .sg button:nth-child(${i})`); await g.sleep(120); const b = await fit(); ok(!b.length, `${w} ${n} 넘침 없음 (${b})`); if (w !== 430) await shot(g, `quest-${w}-${i}`); } }
    await size(g, 412, 915); await g.js(`(() => { const d = dq(); d.points = 200; d.tiers = []; u2Render(); })()`); await open();
    const d0 = await g.js('profile.dia'); ok(await g.js(`document.querySelectorAll('.pt-q .tr button.on').length`) === 2, '200점이면 받을 보상 둘'); await g.tap('.pt-q .tr button:nth-child(1)'); await g.sleep(150); const d1 = await g.js('profile.dia'); await g.tap('.pt-q .tr button:nth-child(1)'); await g.sleep(150); const d2 = await g.js('profile.dia'); ok(d1 > d0 && d2 === d1, `보상은 한 번만 (${d0} → ${d1} → ${d2})`);
    await g.js(`(() => { document.querySelectorAll('#u5Gain').forEach(e => e.click()); })()`); await g.sleep(700);
    ok((await g.js(`(() => { document.querySelectorAll('#u5Gain').forEach(e => e.remove()); document.querySelector('.pt-q .pt-x').click(); return !UI2.st.qs && !document.querySelector('.pt-q') && !!document.querySelector('.pt-home'); })()`)) === true, 'X → 홈');
    await g.js(`(() => { UI2.st.tab = 'arcade'; u2Set({ qs: 'quest' }); })()`); ok(await g.js(`!document.querySelector('#ui2 > .pt') && !!document.querySelector('.u5q')`), '안 옮긴 탭 위에서 열면 그 탭의 판 그대로'); await home();
  },
};

(async () => {
  const g = await aiOpen({ size: '412x915', mob: true, q: 'pt=1' });
  try { if (!g.ready) throw new Error('로비가 안 뜸 ' + g.errors.slice(0, 3));
    for (const m of mode === 'all' ? Object.keys(T) : [mode]) { if (mode === 'all') { console.log('── ' + m); await load(g, '?ai=1&pt=1'); await size(g, 412, 915); } await T[m](g); }
    ok(g.errors.length === 0, `오류 0 (${g.errors.slice(0, 3).join(' | ')})`); }
  catch (e) { ok(false, String(e.message || e).slice(0, 500)); }
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})();
