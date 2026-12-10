// 홍보 사이트 스모크 시험 — node tools/site/smoke.js [경로…]  (Git Bash 에서는 MSYS_NO_PATHCONV=1 · 경로가 윈도우 경로로 바뀐다)
// 375×812 휴대폰 크기로 각 페이지를 열어: 오류 · 가로 넘침 (요소 오른쪽 끝 > 화면 폭) · 걸린 시간
// 마지막에 「움직임 줄이기」 로 홈을 열어 [data-rv] 가 모두 보이는지 (opacity 1)
'use strict';
const { aiOpen } = require('../aitest/ai.js');
const PATHS = process.argv.slice(2).length ? process.argv.slice(2) : ['/about/', '/about/dex/', '/about/dex/fire/', '/about/dex/bknight/', '/about/news/'];
const W = 375;

async function visit(g, p) {
  g.errors.length = 0; const t = Date.now();
  await g.page(`location.replace(${JSON.stringify(p)})`);
  for (let i = 0; i < 40; i++) { await g.sleep(150); try { if (await g.page(`location.pathname === ${JSON.stringify(p.split('?')[0])} && document.readyState === 'complete'`)) break; } catch (e) {} }
  await g.sleep(800);
  const r = await g.page(`(() => { let worst = 0, who = '';
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed') continue; let c = e.parentElement, clip = false; while (c && c !== document.body) { if (getComputedStyle(c).overflowX !== 'visible') { clip = true; break; } c = c.parentElement; } if (clip) continue; /* 가로 스크롤 칸 · 잘라 내는 칸 안은 넘쳐도 화면은 안 넘친다 */
      const b = e.getBoundingClientRect(); if (b.width && b.right > worst) { worst = b.right; who = e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''); } }
    return { right: Math.round(worst), who, title: document.title }; })()`);
  return { path: p, ms: Date.now() - t, overflow: r.right > W + 1 ? r : false, title: r.title, errors: g.errors.slice(0, 3) };
}

(async () => {
  const g = await aiOpen({ size: W + 'x812', lite: false });
  let bad = 0;
  try {
    for (const p of PATHS) { const r = await visit(g, p); if (r.overflow || r.errors.length || /404/.test(r.title)) bad++; console.log(JSON.stringify(r)); }
    await g.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await visit(g, '/about/');
    const rm = await g.page(`(() => { const a = [...document.querySelectorAll('[data-rv]')]; return { n: a.length, hidden: a.filter(e => getComputedStyle(e).opacity !== '1').length, anim: !!(window.SITE && SITE.anim) }; })()`);
    if (rm.hidden || rm.anim) bad++;
    console.log(JSON.stringify({ reducedMotion: rm }));
  } finally { g.close(); }
  console.log(bad ? `실패 ${bad}` : '통과');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
