#!/usr/bin/env node
// RE : 지후배틀 티어표 그림 (새 디자인 2026-12-25 · 틀 tools/info/)
//   node tools/tier-shot.js R4.9     infographics/tier-R4.9.json → tier-R4.9.png · -2 · -3 · -4 (1080 × 1350) + tier-R4.9-all.png (위아래로 이은 한 장)
const fs = require('fs'), path = require('path'), { openSheet, clipPages, OUT } = require('./info/open.js');
(async () => {
  const v = String(process.argv[2] || '').replace(/^.*tier-|\.json$/g, ''); if (!v) throw new Error('버전을 적어 주세요 (예: node tools/tier-shot.js R4.9)');
  const d = JSON.parse(fs.readFileSync(path.join(OUT, `tier-${v}.json`), 'utf8'));
  const { g, chars } = await openSheet(async () => ({ data: d, ids: d.tiers.flatMap(t => t.ids.map(x => x.id)) }));
  try {
    const r = JSON.parse(await g.page(`INFO.tier(${JSON.stringify(d)}, ${JSON.stringify(chars)})`)), files = await clipPages(g, `tier-${v}`, r.pages), all = path.join(OUT, `tier-${v}-all.png`);
    await g.clip(all, 0, 0, 1080, 1350 * r.pages); if (r.bad.length) console.log('⚠ 넘친 곳:\n  ' + r.bad.join('\n  ')); if (g.errors.length) console.log('⚠ 콘솔 오류:', JSON.stringify(g.errors.slice(0, 3)));
    console.log(`✅ 티어표 ${v} · ${r.pages}장 · ${files.join(' ')} + tier-${v}-all.png`);
  } finally { g.close(); }
})().catch(e => { console.error('❌', e.message); process.exit(1); });
