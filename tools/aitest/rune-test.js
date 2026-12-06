// 룬 시험 (R3.17) · node tools/aitest/rune-test.js <engine|battle|ui|net|reward> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'engine', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

const T = {
  async engine(g) {
    const r = await g.js(`(() => {
      profile.level = Math.max(profile.level, RK.LV * 2); const R = profile.rune; R.sh = 1e6; R.d0 = '2000-1-1'; R.fav = -1; R.inv = []; R.bd = [0,0,0,0,0];
      const cnt = [0,0,0,0,0,0,0], bad = []; let exAlways = true, heroLegC = true, okOnly = true, lnOk = true;
      for (let i = 0; i < 20000; i++) { const st = runeStarNew(); runeTapAll(st); const { rune: x } = runeFinish(st); cnt[x.g]++;
        if (x.g >= 4 && !x.ex) exAlways = false;
        if (x.ex && x.g < 4 && x.ex.k[0] !== 'c') heroLegC = false;
        if (x.ex && !(REX[x.ex.t] || []).some(l => l.k === x.ex.k && l.ok)) okOnly = false;
        if (x.ln.length !== RUNE.N[x.g] - (x.g < 4 && x.ex ? 1 : 0)) lnOk = false;
        if (R.inv.length > 90) R.inv = []; }
      R.d0 = todayKey(); let g6 = 0; for (let i = 0; i < 1000; i++) { const st = runeStarNew(); runeTapAll(st); if (runeFinish(st).rune.g === 6) g6++; R.inv = []; }
      R.d0 = '2000-1-1'; R.fav = 3; let my = 0, mf = 0, lg = 0, lf = 0;
      for (let i = 0; i < 20000; i++) { const st = runeStarNew(); runeTapAll(st); const x = runeFinish(st).rune; if (x.g >= 4) { my++; if (x.sj === 3) mf++; } else if (x.g === 3) { lg++; if (x.sj === 3) lf++; } R.inv = []; }
      return { pct: cnt.map(c => c / 200), exAlways, heroLegC, okOnly, lnOk, g6, fav: mf / my, favLeg: lf / lg }; })()`);
    const FIN = [25, 31.61, 22.6, 15, 4.29, 1.43, 0.07];
    r.pct.forEach((p, i) => ok(Math.abs(p - FIN[i]) <= (i === 6 ? 0.2 : 1.0), `등급 ${i} 비율 ${p.toFixed(2)}% (목표 ${FIN[i]})`));
    ok(r.exAlways, '신화 이상은 전용이 늘 있음');
    ok(r.heroLegC, '영웅 · 전설 전용은 공용 줄만');
    ok(r.okOnly, '구현 안 된 특수전용은 안 나옴');
    ok(r.lnOk, '등급별 줄 수');
    ok(r.g6 === 0, `첫날 초월 0 (${r.g6})`);
    ok(r.fav >= 0.35 && r.fav <= 0.5, `관심 과목 신화 이상 ${(r.fav * 100).toFixed(1)}%`);
    ok(r.favLeg < 0.15, `관심 과목 전설은 그냥 ${(r.favLeg * 100).toFixed(1)}%`);
    const s = await g.js(`(() => { const R = profile.rune; R.inv = []; R.bd = [0,0,0,0,0]; R.du = 0;
      const a = runeMake(4), b = runeMake(2); R.inv.push(a, b); const e1 = runeEq(a.id), d1 = runeDis(a.id), d2 = runeDis(b.id);
      R.inv = Array.from({ length: RUNE.INV }, () => runeMake(1)); R.auto = 1; const st = { g: 2, left: 0 }; const f = runeFinish(st);
      const st0 = { g: 0, left: 0 }, f0 = runeFinish(st0); R.du = 25; const c1 = runeDust2Sh(), sh = R.sh;
      const n0 = normProfile({}).rune, n1 = normProfile({ rune: { inv: [{ id: 'x' }], bd: [99, 1], sh: -3 } }).rune;
      return { e1, d1, d2, full: f.dis, inv: R.inv.length, auto: f0.dis, c1, du: R.du, n0: !!n0 && Array.isArray(n0.inv) && n0.bd.length === 5, n1: n1.inv.length === 0 && n1.bd.every(x => x === 0) && n1.sh === 0 }; })()`);
    ok(s.e1 && !s.d1 && s.d2, '끼운 룬은 분해 거절 · 안 끼운 건 분해');
    ok(s.full === 2 && s.inv === 100, '인벤토리가 꽉 차면 새 룬은 분해 (2)');
    ok(s.auto === 1, '일반 룬 자동 분해 (1)');
    ok(s.c1 && s.du === 15, '별가루 10 → 별쪼가리 1');
    ok(s.n0 && s.n1, 'normProfile 이 룬 칸을 채우고 망가진 값을 거른다');
  },
};

(async () => {
  const g = await aiOpen();
  try { if (!T[mode]) throw new Error('모드 없음: ' + mode); await T[mode](g, shotDir); ok(g.errors.length === 0, '오류 0 ' + JSON.stringify(g.errors).slice(0, 300)); }
  catch (e) { ok(false, String(e && e.stack || e)); }
  finally { g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0); }
})();
