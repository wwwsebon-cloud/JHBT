#!/usr/bin/env node
// RE : 지후배틀 패치노트 인포그래픽 (R3.13) — 게임 안 패치노트 화면 (pnxBody) 을 그대로 찍는다
//   node tools/pn-shot.js            맨 위 버전 → infographics/today-<날짜>.png · -2.png … (1080 × 1350 · 칸이 장 사이에서 잘리지 않게)
//   node tools/pn-shot.js R3.12      버전을 골라서
//   옵션: --name <이름> (기본 today-<날짜>) · --w 1080 · --h 1350
// 서버를 켜지 않는다 (tools/aitest/ai.js 가 저장소를 직접 띄운다 · AI 시험 모드라 실서버 · 소리 없음)
// 그 뒤: 커밋 · 푸시 → node tools/post-patch.js --day (디스코드 · Threads · 인스타그램 조각은 이 그림으로)
const fs = require('fs'), path = require('path');
const { aiOpen } = require('./aitest/ai.js');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'infographics');
(async () => {
  const W = +(opt('w') || 1080), H = +(opt('h') || 1350), want = (args.find(a => /^R\d/.test(a)) || '').split(',').filter(Boolean); /* R3.13,R3.12 = 여러 버전 한 벌 (post-all) */
  const g = await aiOpen({ size: '1280x720' });
  try {
    const info = await g.js(`(() => { const W = ${JSON.stringify(want)}, L = W.length ? W.map(v => PATCH_NOTES.find(x => x.v === v)) : [PATCH_NOTES[0]]; return L.every(Boolean) ? JSON.stringify(L.map(n => ({ v: n.v, date: n.date }))) : ''; })()`);
    if (!info) throw new Error('그런 버전이 없어요: ' + want.join(','));
    const L = JSON.parse(info), v = L.map(x => x.v).join(' · '), name = opt('name') || 'today-' + String(L[0].date).replace(/\./g, '-');
    const pages = await g.js(`pnxShot(${JSON.stringify(L.map(x => x.v))}, ${W}, ${H})`);
    fs.readdirSync(OUT).filter(f => new RegExp('^' + name.replace(/\./g, '\\.') + '(-\\d+)?\\.png$').test(f)).forEach(f => fs.unlinkSync(path.join(OUT, f)));
    const files = [];
    for (let i = 0; i < pages; i++) { const f = path.join(OUT, name + (i ? '-' + (i + 1) : '') + '.png'); await g.clip(f, 0, i * H, W, H); files.push(path.relative(ROOT, f)); }
    if (g.errors.length) console.log('⚠ 콘솔 오류:', JSON.stringify(g.errors.slice(0, 3)));
    console.log(`✅ ${v} · ${pages}장 · ${files.join(' ')}${pages > 10 ? ' (인스타그램은 10장까지)' : ''}`);
  } finally { g.close(); }
})().catch(e => { console.error('❌', e.message); process.exit(1); });
