// 훈장 · 배너 · 지후 이벤트 시험 (R4.4) · node tools/aitest/medal-test.js <engine|shop|banner|cq|bot|ui> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'engine', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

const T = {
  async engine(g) {
    const r = await g.js(`(() => {
      const a = normProfile({}), b = normProfile({ v: 1, md: -5, bns: { nope: 1, deco: 1 }, bn: 'moon', cq: { as1: { i: 2, v: 3, g: [0, 1] }, zz: { i: 1 } } });
      return { a: [a.md, JSON.stringify(a.bns), a.bn, JSON.stringify(a.mdq.v), JSON.stringify(a.cq)], b: [b.md, Object.keys(b.bns).join(), b.bn, Object.keys(b.cq).join(), b.cq.as1.i],
        s1: bnSrc('moon', true), s2: bnSrc('deco', true), s3: bnSrc('xx'), s4: bnSrc(''), h: (profile.bns = { deco: 1 }, bnHas('deco') && !bnHas('moon')) }; })()`);
    ok(r.a[0] === 0 && r.a[1] === '{}' && r.a[2] === '' && r.a[3] === '[0,0,0]' && r.a[4] === '{}', '새 프로필 칸 ' + JSON.stringify(r.a));
    ok(r.b[0] === 0 && r.b[1] === 'deco' && r.b[2] === '' && r.b[3] === 'as1' && r.b[4] === 2, '잘못된 칸 정리 ' + JSON.stringify(r.b));
    ok(r.s1 === 'icons/bn/moon-s.svg' && r.s2 === 'icons/bn/deco.svg' && r.s3 === '' && r.s4 === '', 'bnSrc ' + [r.s1, r.s2, r.s3, r.s4]);
    ok(r.h, 'bnHas');
    const q = await g.js(`(() => { profile.md = 0; profile.mdq = { d: '', v: [0,0,0], g: [0,0,0] };
      mdqAdd('games', 3); const t1 = mdqTake(0), t2 = mdqTake(0), t3 = mdqTake(1), md1 = profile.md, rd = mdqReadyN();
      mdqAdd('wins', 5); mdqAdd('kills', 250); const rd2 = mdqReadyN();
      profile.mdq.d = '2000-1-1'; mdqDay(); const v0 = profile.mdq.v.join(), g0 = profile.mdq.g.join();
      const sp = mdSpend(1e9, '시험'), md2 = profile.md; const gv = mdGive(50, '시험');
      return { t1, t2, t3, md1, rd, rd2, v0, g0, sp, md2, gv, md3: profile.md }; })()`);
    ok(q.t1 === 100 && q.md1 === 100, '쉬움 받기 +100');
    ok(q.t2 === 0, 'double take: 두 번째는 0');
    ok(q.t3 === 0, '덜 찬 칸은 0');
    ok(q.rd === 0 && q.rd2 === 2, '받을 수 있는 칸 수 ' + q.rd + '/' + q.rd2);
    ok(q.v0 === '0,0,0' && q.g0 === '0,0,0', 'day rollover: 진행 · 받음 초기화');
    ok(q.sp === false && q.md2 === 100, '훈장 부족이면 못 씀 · 음수 안 됨');
    ok(q.gv === 150 && q.md3 === 150, 'mdGive');
  },
};

(async () => {
  const g = await aiOpen();
  try { await (T[mode] || T.engine)(g); ok(!g.errors.length, '콘솔 오류 0 ' + g.errors.slice(0, 3).join(' | ')); }
  catch (e) { ok(false, '시험 오류 ' + (e && e.message)); }
  finally { g.close(); }
  console.log(fail ? `${fail} FAIL` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
