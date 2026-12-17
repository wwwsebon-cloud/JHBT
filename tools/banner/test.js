// 배너 그림 파일 시험 · node tools/banner/test.js
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', '..', 'icons', 'bn');
const ST = ['deco', 'frost', 'ink', 'doodle', 'crest'], MV = ['moon', 'blaze', 'circuit', 'prism', 'royal'];
const TIER = ['t_iron', 't_brz', 't_slv', 't_gold', 't_plat', 't_dia', 't_ace', 't_mst', 't_gm', 't_chal'], JH = ['j_as', 'j_lm'];
const MOVE = [...MV, ...TIER, ...JH];
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL ' + m); } };
const rd = f => { try { return fs.readFileSync(path.join(DIR, f), 'utf8'); } catch (e) { return null; } };
for (const id of [...ST, ...MOVE]) {
  const s = rd(id + '.svg'); ok(s, `파일 없음 ${id}.svg`); if (!s) continue;
  ok(s.startsWith('<svg') && s.includes('viewBox="0 0 1000 160"'), `${id}: svg 머리`);
  ok(!/https?:/.test(s.replace('http://www.w3.org/2000/svg', '')), `${id}: 바깥 주소`);
  ok(s.length <= 60000, `${id}: ${s.length} > 60KB`);
  if (MOVE.includes(id)) {
    ok(/@keyframes/.test(s), `${id}: 움직임 없음`);
    const t = rd(id + '-s.svg'); ok(t, `파일 없음 ${id}-s.svg`);
    if (t) ok(!/@keyframes/.test(t) && /animation:none/.test(t), `${id}-s: 움직임이 남음`);
  }
}
for (const id of ['j_shield', 'j_sword', 'j_berserk']) ok(!rd(id + '.svg'), `만들면 안 됨 ${id}`);
console.log(fail ? `${fail} FAIL` : `PASS ${ST.length + MOVE.length} 배너`);
process.exit(fail ? 1 : 0);
