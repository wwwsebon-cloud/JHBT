// 계정 랭크 시험 (R4.11 build 16 · 랭크 16 까지 속 레벨 2 = 랭크 1 · 그 뒤 3 · 4 · 5) · node tools/aitest/rank-test.js
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
let fail = 0;
const eq = (a, b, m) => { const c = JSON.stringify(a) === JSON.stringify(b); console.log((c ? 'PASS ' : 'FAIL ') + m + (c ? '' : ` · 나온 값 ${JSON.stringify(a)} · 기대 ${JSON.stringify(b)}`)); if (!c) fail++; };
(async () => {
  const g = await aiOpen();
  try {
    eq(await g.js(`[2,3,4,5,6,8,10,12,15,16,17,20,26,30,40,50].map(rkTro)`), [10, 33, 60, 91, 126, 208, 306, 420, 621, 696, 816, 1230, 2301, 3525, 8211, 15886], '랭크 시작 트로피');
    eq(await g.js(`[0,9,10,32,33,1281].map(t => rankOf(troLv(t).L))`), [1, 1, 2, 2, 3, 20], '트로피 → 랭크');
    eq(await g.js(`[0,33,59,60].map(t => { profile.tro = t; troSync(); return runeOpen(); })`), [false, false, false, true], '룬은 랭크 4 (트로피 60) 부터');
    eq(await g.js(`(() => { const bad = []; let p = 0; for (let L = 1; L < 400; L++) { const r = rankOf(L); if (!(rkLv0(r) <= L && (r === 50 || L < rkLv0(r + 1))) || r < p || r > p + 1) bad.push(L); p = r; } return bad; })()`), [], '랭크 ↔ 속 레벨이 서로 맞고 건너뛰지 않음');
    eq(await g.js(`(() => { const bad = []; for (let L = 1; L <= 31; L++) if (rankOf(L) !== Math.floor(L / 2) + 1) bad.push(L); return bad; })()`), [], '랭크 16 까지는 예전 곡선 그대로');
    eq(await g.js(`(() => { profile.ul = 1; profile.rkr = 40; profile.tro = rkTro(31) - 5; troSync(); const d = profile.dia; addXp(100); const u = addXp.ru; return [u.from, u.to, profile.dia - d, rkGot(u).length, rkDropTxt(u), profile.rkr]; })()`), [30, 31, 0, 0, '랭크업', 40], '곡선이 바뀌어 내려온 계정: 이미 받은 랭크는 다시 안 주고 화면에도 없음');
    eq(await g.js(`(() => { profile.rkr = 50; const o = [15885, 15886, 99999].map(t => { const p = rkPip(t); return [p.r, p.max, p.f === 1, p.left]; }); profile.tro = 20000; troSync(); const u = addXp(5000); return [...o, u, profile.tro, rankOf(profile.level), rkRow({ tr: 99999 }).rk]; })()`), [[49, false, false, 1], [50, true, true, 0], [50, true, true, 0], 0, 20500, 50, 50], '랭크 50 에서 멈춤 · 트로피는 계속 쌓임');
    eq(await g.js(`[30,31,35,36,40,41,45,46,50,60].map(r => rkTier(r).name)`), ['다이아', '석영', '석영', '플래티넘', '플래티넘', '운석', '운석', '오팔', '오팔', '오팔'], '메달 이름');
    await g.js(`profile.rkr = null; profile.ul = undefined; 1`);
    const up = (t, n) => g.js(`(() => { profile.tro = ${t}; troSync(); const d = profile.dia; addXp(${n}); return [profile.tro, profile.dia - d, rankOf(profile.level)]; })()`);
    eq(await up(0, 100), [10, 1000, 2], '첫 승에 랭크 2 · 다이아 1,000');
    eq(await up(0, 400), [40, 400, 3], '한 판에 랭크 3 · 랭크 2 의 선물은 이미 받아서 랭크 3 것만');
    eq(await up(34, -60), [33, 0, 3], '져도 랭크 시작 트로피 아래로 안 내려감');
    eq(await g.js(`(() => { const q = normProfile({ ...JSON.parse(JSON.stringify(profile)), level: 43, xp: 0, tro: 1281, dia: 777 }); return [q.tro, q.dia, q.level, rankOf(q.level)]; })()`), [1281, 777, 43, 20], '기존 프로필은 트로피 · 다이아 그대로');
    eq(await g.js(`[rkRow({ tr: 1281, rk: 11 }).rk, rkRow({ tr: 0, rk: 1 }).rk, rkRow({ rk: 5 }).rk]`), [20, 1, 1], '예전 순위 문서도 트로피로 랭크 계산');
    eq(await g.js(`(() => { const p = rkPip(1281), e = document.createElement('div'); e.innerHTML = rkEmbC(p.r, 40); return [e.firstChild.getAttribute('aria-label'), p.a, p.b, p.f.toFixed(3)]; })()`), ['랭크 20 / 흑요석', 1230, 1386, '0.327'], '메달과 다음 랭크까지의 막대');
    eq(g.errors, [], '화면 오류 없음');
  } finally { g.close(); }
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
