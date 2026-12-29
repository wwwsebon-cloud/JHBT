#!/usr/bin/env node
// RE : 지후배틀 패치노트 인포그래픽 (새 디자인 2026-12-25 · 틀 tools/info/ · 설명 docs/infographic/README.md)
//   node tools/pn-shot.js            맨 위 버전 → infographics/today-<날짜>.png · -2.png … (1080 × 1350 · 10장 안으로 저절로 나눈다)
//   node tools/pn-shot.js R3.12      버전을 골라서 · R3.13,R3.12 = 여러 버전 한 벌 (post-all)
//   옵션: --name <이름> (기본 today-<날짜>)
// 그 뒤: 커밋 · 푸시 → node tools/post-patch.js --day (디스코드 · Threads · 인스타그램 조각은 이 그림으로)
const { openSheet, clipPages } = require('./info/open.js'), { dayMerge } = require('./info/day.js');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
(async () => {
  const want = (args.find(a => /^R\d/.test(a)) || '').split(',').filter(Boolean);
  const { g, data: L, chars } = await openSheet(async g => {
    const s = await g.js(`(() => { const W = ${JSON.stringify(want)}, L = W.length ? W.map(v => PATCH_NOTES.find(x => x.v === v)) : [PATCH_NOTES[0]]; return L.every(Boolean) ? JSON.stringify(L.map(n => { const x = pnxNorm(n); return { v: x.v, date: x.date, title: x.title, hl: x.hl || [], old: !!x.old, sections: x.sections }; })) : ''; })()`);
    if (!s) throw new Error('그런 버전이 없어요: ' + want.join(','));
    const data = JSON.parse(s).map(n => dayMerge(n)); /* 하루에 여러 번 바꾼 것은 어제 → 지금 하나로 */ return { data, ids: data.flatMap(n => n.sections.flatMap(x => x.items.map(i => i.id).filter(Boolean))) };
  });
  try {
    const name = opt('name') || 'today-' + String(L[0].date).replace(/\./g, '-'), r = JSON.parse(await g.page(`INFO.patch(${JSON.stringify(L)}, ${JSON.stringify(chars)}, 10)`)), files = await clipPages(g, name, r.pages);
    if (process.env.INFO_DEBUG) console.log(JSON.stringify(r.info));
    if (r.bad.length) console.log('⚠ 넘친 곳:\n  ' + r.bad.join('\n  '));
    if (g.errors.length) console.log('⚠ 콘솔 오류:', JSON.stringify(g.errors.slice(0, 3)));
    console.log(`✅ ${L.map(x => x.v).join(' · ')} · ${r.pages}장 · ${files.join(' ')}${r.pages > 10 ? ' (인스타그램은 10장까지)' : ''}`);
  } finally { g.close(); }
})().catch(e => { console.error('❌', e.message); process.exit(1); });
