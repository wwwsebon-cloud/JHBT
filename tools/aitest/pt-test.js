// 세로 클라이언트 시험 (1단계) · node tools/aitest/pt-test.js <switch|cast|home|match|menu|quest|all> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · 확정 값은 docs/portrait/README.md
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'switch', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const SIZES = [[360, 640], [412, 915], [430, 932]];
async function size(g, w, h, touch = true) { // 화면 크기 · 손가락 기기 흉내
  await g.send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 5 });
  await g.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: touch });
  await g.sleep(300); } // 다시 그리기는 게임이 알아서 (실제 회전과 같게)
async function load(g, q) { await g.page(`(() => { sessionStorage.removeItem('rejhbt-pt'); location.search = ${JSON.stringify(q)}; return 1; })()`).catch(() => {}); await g.sleep(700);
  return g.until("document.readyState === 'complete' && window.__aiReady === true && !!$('ui2').firstElementChild", 20000); }
const shot = async (g, n) => { if (shotDir) await g.shot(`${shotDir}/${n}.png`); };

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
    // 돌리기 안내
    const rot = () => g.js(`[...document.querySelectorAll('#rotAll, #rotPt, #rotOv, .u3-rot')].filter(e => getComputedStyle(e).display !== 'none' && e.getClientRects().length).map(e => (e.id || 'u3-rot') + ':' + e.textContent.replace(/\\s+/g, ' ').trim())`);
    ok((await rot()).length === 0, `세로에서는 안내 없음 (${await rot()})`);
    await size(g, 915, 412); { const r = await rot(); ok(r.length === 1 && /세로로 돌려/.test(r[0]), `가로로 들면 「세로로 돌려 주세요」 하나 (${r})`); }
    await size(g, 412, 915); ok((await rot()).length === 0, '다시 세로면 사라짐');
    await g.js(`u2Set({ menuOpen: true })`); await size(g, 915, 412); await size(g, 412, 915);
    ok((await g.tap('#ui2 [aria-label="닫기"]')).ok === true, '메뉴를 연 채 돌려도 버튼이 눌림'); await g.sleep(150); ok(await g.js('!UI2.st.menuOpen') === true, '메뉴가 닫힘');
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
};

(async () => {
  const g = await aiOpen({ size: '412x915', mob: true, q: 'pt=1' });
  try { if (!g.ready) throw new Error('로비가 안 뜸 ' + g.errors.slice(0, 3));
    for (const m of mode === 'all' ? Object.keys(T) : [mode]) { if (mode === 'all') { console.log('── ' + m); await load(g, '?ai=1&pt=1'); await size(g, 412, 915); } await T[m](g); }
    ok(g.errors.length === 0, `오류 0 (${g.errors.slice(0, 3).join(' | ')})`); }
  catch (e) { ok(false, String(e.message || e).slice(0, 500)); }
  g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})();
