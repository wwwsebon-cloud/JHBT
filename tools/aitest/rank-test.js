// 계정 랭크 시험 (R4.0 build 3 · 속 레벨 2 = 랭크 1) · node tools/aitest/rank-test.js
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
let fail = 0;
const eq = (a, b, m) => { const c = JSON.stringify(a) === JSON.stringify(b); console.log((c ? 'PASS ' : 'FAIL ') + m + (c ? '' : ` · 나온 값 ${JSON.stringify(a)} · 기대 ${JSON.stringify(b)}`)); if (!c) fail++; };
(async () => {
  const g = await aiOpen();
  try {
    eq(await g.js(`[2,3,4,5,6,8,10,12,15,20,22].map(rkTro)`), [10, 33, 60, 91, 126, 208, 306, 420, 621, 1036, 1230], '랭크 시작 트로피');
    eq(await g.js(`[0,9,10,32,33,1281].map(t => rankOf(troLv(t).L))`), [1, 1, 2, 2, 3, 22], '트로피 → 랭크');
    eq(await g.js(`[0,10,32,33].map(t => { profile.tro = t; troSync(); return runeOpen(); })`), [false, false, false, true], '룬은 트로피 33 부터');
    const up = (t, n) => g.js(`(() => { profile.tro = ${t}; troSync(); const d = profile.dia; addXp(${n}); return [profile.tro, profile.dia - d, rankOf(profile.level)]; })()`);
    eq(await up(0, 100), [10, 500, 2], '첫 승에 랭크 2 · 다이아 500');
    eq(await up(0, 400), [40, 1000, 3], '한 판에 두 랭크면 다이아 1,000');
    eq(await up(34, -60), [33, 0, 3], '져도 랭크 시작 트로피 아래로 안 내려감');
    eq(await g.js(`(() => { const q = normProfile({ ...JSON.parse(JSON.stringify(profile)), level: 43, xp: 0, tro: 1281, dia: 777 }); return [q.tro, q.dia, q.level, rankOf(q.level)]; })()`), [1281, 777, 43, 22], '기존 프로필은 트로피 · 다이아 그대로');
    eq(await g.js(`[rkRow({ tr: 1281, rk: 11 }).rk, rkRow({ tr: 0, rk: 1 }).rk, rkRow({ rk: 5 }).rk]`), [22, 1, 1], '예전 순위 문서도 트로피로 랭크 계산');
    await g.js(`profile.tro = 1281; troSync(); u2Render(); 1`);
    eq(await g.js(`(() => { const e = document.querySelector('.u5-pf'); return [e.querySelector('.rkm .rke').getAttribute('aria-label'), e.querySelector('.u5-bar i').style.width]; })()`), ['랭크 22 · 금', '49.5%'], '로비는 랭크와 다음 랭크까지의 막대');
    eq(g.errors, [], '화면 오류 없음');
  } finally { g.close(); }
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
