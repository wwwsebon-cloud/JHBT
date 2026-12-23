// 다시보기 시험: 한 라운드를 싸우고 그 기록을 다른 배속으로 다시 재생해 끝난 순간이 완전히 같은지 본다 (헤드리스 · 소리 끔)
//   node tools/engine/replay-test.js [씨앗=1] [판=3] [엔진=2]
'use strict';
const { aiOpen } = require('../aitest/ai.js'), seed = +process.argv[2] || 1, N = +process.argv[3] || 3, eng = +process.argv[4] || 2;
(async () => { const g = await aiOpen({ q: 'eng=' + eng }); await g.start(); let bad = 0;
  await g.js(`(() => { window.__rt = { r: mulberry32(${seed} * 7919), snap: null }; const B = beginFinalMoment, E = endRound; const cap = w => { if (!__rt.snap) __rt.snap = w + '|' + S.time.toFixed(4) + '|' + S.units.map(u => u.id + u.side + ':' + u.hp + ':' + u.x + ':' + u.y).join(';'); }; beginFinalMoment = function (w) { cap(w); return B.apply(this, arguments); }; endRound = function (w) { cap(w); return E.apply(this, arguments); }; __rt.ids = Object.keys(CHARS).filter(i => !['joker'].includes(i)); })()`);
  for (let i = 0; i < N; i++) {
    const ids = await g.js(`(() => { clearInterval(S.timer); clearTimeout(S.later); S.replay = null; S.units.forEach(u => u.el && u.el.remove()); S.units = []; S.place = { a: [], e: [] }; S.phase = 'deploy'; const out = []; for (const side of ['a', 'e']) for (const t of [0, 1, 2, 4, 7]) { const id = __rt.ids[Math.floor(__rt.r() * __rt.ids.length)], lv = 1 + Math.floor(__rt.r() * 3), q = tileXY(side, t), u = makeUnit(side, id, lv, q.x, q.y); u.tile = t; S.place[side][t] = { id, lv }; u.el = unitEl(u); $('field').appendChild(u.el); S.units.push(u); drawUnit(u); out.push(id); } __rt.snap = null; __rt.n0 = RP.rounds.length; beginCombat(); S.speedManual = true; S.speed = 5; return out.join(','); })()`);
    await g.until('__rt.snap', 40000); const a = await g.js('(() => { const s = __rt.snap; __rt.rec = RP.rounds[RP.rounds.length - 1]; __rt.snap = null; clearTimeout(S.later); return s; })()');
    await g.js(`(() => { clearTimeout(S.later); clearInterval(S.timer); replayStart({ at: 1, b: rpBuild(), me: 'a', rounds: [structuredClone(__rt.rec)] }); S.replay.spd = 3; S.speedManual = true; S.speed = 3; })()`); await g.until('__rt.snap', 60000); const b = await g.js('__rt.snap');
    const ok = a === b; if (!ok) bad++; console.log((ok ? '통과' : '실패') + '  ' + ids + '  ' + a.split('|').slice(0, 2).join(' · ') + (ok ? '' : '  ≠  ' + b.split('|').slice(0, 2).join(' · '))); await g.sleep(2300);
  }
  if (g.errors.length) { bad++; console.log('오류', g.errors.slice(0, 3)); } g.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
