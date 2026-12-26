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
      const cnt = [0,0,0,0,0,0,0], bad = []; let exAlways = true, heroLegC = true, okOnly = true, lnOk = true, lgEx = 0, lgSp = 0;
      for (let i = 0; i < 20000; i++) { const st = runeStarNew(); runeTapAll(st); const { rune: x } = runeFinish(st); cnt[x.g]++;
        if (x.g >= 4 && !x.ex) exAlways = false;
        if (x.ex && x.g < 3 && x.ex.k[0] !== 'c') heroLegC = false; if (x.ex && x.g === 3) { lgEx++; if (x.ex.k[0] !== 'c') lgSp++; }
        if (x.ex && !(REX[x.ex.t] || []).some(l => l.k === x.ex.k && l.ok)) okOnly = false;
        if (x.ln.length !== RUNE.N[x.g] - (x.g < 4 && x.ex ? 1 : 0)) lnOk = false;
        if (R.inv.length > 90) R.inv = []; }
      R.d0 = todayKey(); let g6 = 0; for (let i = 0; i < 1000; i++) { const st = runeStarNew(); runeTapAll(st); if (runeFinish(st).rune.g === 6) g6++; R.inv = []; }
      R.d0 = '2000-1-1'; R.fav = 3; let my = 0, mf = 0, lg = 0, lf = 0;
      for (let i = 0; i < 20000; i++) { const st = runeStarNew(); runeTapAll(st); const x = runeFinish(st).rune; if (x.g >= 4) { my++; if (x.sj === 3) mf++; } else if (x.g === 3) { lg++; if (x.sj === 3) lf++; } R.inv = []; }
      return { pct: cnt.map(c => c / 200), lgSp: lgSp / Math.max(1, lgEx), exAlways, heroLegC, okOnly, lnOk, g6, fav: mf / my, favLeg: lf / lg }; })()`);
    const FIN = [20, 38.32, 23.01, 15.83, 2, 0.8, 0.05]; /* R4.1 build 7 */
    r.pct.forEach((p, i) => ok(Math.abs(p - FIN[i]) <= (i === 6 ? 0.2 : i === 4 ? 1.8 /* 천장 (30개째 신화) 몫 */ : 1.0), `등급 ${i} 비율 ${p.toFixed(2)}% (목표 ${FIN[i]})`));
    ok(r.exAlways, '신화 이상은 전용이 늘 있음');
    ok(r.heroLegC, '영웅 전용은 공용 줄만'); ok(r.lgSp >= 0.05 && r.lgSp <= 0.16, `전설 전용 중 특수전용 ${(r.lgSp * 100).toFixed(1)}% (목표 10%)`);
    ok(r.okOnly, '구현 안 된 특수전용은 안 나옴');
    ok(r.lnOk, '등급별 줄 수');
    ok(r.g6 === 0, `첫날 초월 0 (${r.g6})`);
    ok(r.fav >= 0.65 && r.fav <= 0.85, `관심 과목 신화 이상 ${(r.fav * 100).toFixed(1)}%`);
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
  async battle(g) {
    const r = await g.js(`(() => {
      const R = profile.rune, chem = RSUBJ.indexOf('화학'), mk = o => Object.assign({ id: R.nid++, g: 1, sj: chem, ln: [], ex: null }, o), mu = id => makeUnit('a', id, 1, 0, 0);
      S.arc = null; S.rn = null; const a0 = effAtk(mu('fire')), r1 = mk({ ln: [[0, 10]] });
      S.rn = { a: [r1], e: [] }; const a1 = effAtk(mu('fire')), e1 = effAtk(makeUnit('e', 'fire', 1, 0, 0));
      const oid = Object.keys(RSJ).find(id => RSJ[id] !== chem && CHARS[id] && !CHARS[id].metal);
      S.rn = null; const o0 = effAtk(mu(oid)); S.rn = { a: [r1], e: [] }; const o1 = effAtk(mu(oid));
      const mid = Object.keys(CHARS).find(id => CHARS[id].metal && RSJ[id] != null);
      S.rn = null; const m0 = mu(mid).maxHp; S.rn = { a: [mk({ sj: RSJ[mid], ln: [[1, 50]] })], e: [] }; const m1 = mu(mid).maxHp;
      const ex = () => mk({ g: 4, sj: RSJ.lonely, ex: { t: 'lonely', k: 's0', m: 1 } });
      S.rn = null; const l0 = mu('lonely').maxHp; S.rn = { a: [ex()], e: [] }; const l1 = mu('lonely').maxHp; S.rn = { a: [ex(), ex()], e: [] }; const l2 = mu('lonely').maxHp;
      S.arc = { kind: 'tower' }; const tw = runeOn(); S.arc = null; S.rn = null;
      return { a0, a1, e1, o0, o1, m0, m1, l0, l1, l2, chem: RSJ.fire === chem, tw }; })()`);
    ok(r.chem, '불 지후는 화학');
    ok(Math.abs(r.a1 / r.a0 - 1.1) < 1e-9, `같은 과목 공격력 +10% (${r.a0} → ${r.a1})`);
    ok(r.e1 === r.a0, '상대 진영은 내 룬을 안 받음');
    ok(r.o1 === r.o0, '다른 과목 지후는 그대로');
    ok(r.m1 === r.m0, '메탈 지후는 체력 줄 무시');
    ok(r.l1 === Math.round(r.l0 * 1.45), `고독 특수전용 체력 +45% (${r.l0} → ${r.l1})`);
    ok(r.l2 === r.l1, '같은 전용 줄 두 개는 한 번만');
    ok(r.tw === false, '지후의 탑은 룬 없음');
    const s = await g.js(`(() => { profile.level = Math.max(profile.level, RK.LV * 2); const R = profile.rune; const x = { id: R.nid++, g: 2, sj: RSJ.fire, ln: [[0, 5]], ex: null }; R.inv = [x]; R.bd = [x.id, 0, 0, 0, 0]; return 1; })()`);
    await g.start();
    const m = await g.js(`({ on: runeOn(), n: S.rn && S.rn.a.length, cp: S.rn && S.rn.a[0] !== profile.rune.inv[0] })`);
    ok(m.on && m.n === 1 && m.cp, '일반전 시작 때 내 판이 복사됨');
  },
  async ui(g, dir) {
    const sh = async n => { if (dir) await g.shot(require('path').join(dir, n)); };
    const navB = `[...document.querySelectorAll('.u4-navb')].find(b => b.textContent.includes('룬'))`;
    const a = await g.js(`(() => { profile.level = 1; u2Render(); const b = ${navB}; if (!b) return { nav: false }; const t = b.textContent; b.click(); const p = document.getElementById('runePg'); return { nav: true, lock: !runeOpen() && t.includes('RANK ' + RK.OPEN), shut: !p || p.hidden }; })()`);
    ok(a.nav && a.lock && a.shut, '랭크 1 은 룬 메뉴 잠김');
    await g.js(`(() => { profile.level = RK.LV * 2; const R = profile.rune; R.sh = 3; R.free = todayKey(); /* 하루 무료가 끼어들지 않게 */ R.d0 = '2000-1-1'; R.inv = []; R.bd = [0,0,0,0,0]; u2Render(); ${navB}.click(); return 1; })()`);
    ok(await g.js(`!document.getElementById('runePg').hidden`), '랭크 3 은 룬 탭이 열림');
    await g.tap('#runePg [data-rp="ga"]'); await g.until(`document.querySelector('#runeGa [data-rg="call"]')`);
    await sh('rune-ga-idle.png');
    await g.tap('#runeGa .rg-call [data-rg="call"]');
    ok(await g.js(`profile.rune.sh === 2 && !!profile.rune.star`), '별 부르기 → 별쪼가리 -1');
    await g.until(`document.querySelector('#runeGa .rg-orb')`, 6000);
    const t0 = await g.js(`({ g: profile.rune.star.g, l: profile.rune.star.left })`);
    await g.tap('#runeGa .rg-orb'); const t1 = await g.js(`({ g: profile.rune.star.g, l: profile.rune.star.left })`);
    ok(t1.g > t0.g || t1.l === t0.l - 1, '별 한 번 누르기');
    await g.tap('#runeGa .rg-all'); await g.until(`RG.ph === 'res'`, 6000); await g.js(`new Promise(r => setTimeout(r, 2600))`);
    await sh('rune-ga-res.png');
    ok(await g.js(`!profile.rune.star && (profile.rune.inv.length === 1 || profile.rune.du > 0)`), '결과 → 룬 받음 (또는 자동 분해)');
    await g.js(`(() => { const R = profile.rune; R.inv = [runeMake(4), runeMake(1), runeMake(2)]; rgClose(); runePgOpen(); return 1; })()`);
    const id = await g.js(`profile.rune.inv[0].id`);
    await g.tap(`#runePg .rx2 .ls [data-rp="r:${id}"]`); await g.tap('#runePg .rx2 .tk [data-rp="eq"]');
    ok(await g.js(`profile.rune.bd[0] === ${id}`), '장착');
    ok(await g.js(`document.querySelector('#runePg [data-rp="dis"]').disabled`), '장착한 룬은 분해 버튼이 꺼짐');
    await sh('rune-pg.png');
    await g.tap('#runePg .rx2 .tk [data-rp="eq"]'); ok(await g.js(`profile.rune.bd[0] === 0`), '해제');
    await g.tap('#runePg [data-rp="dis"]'); await g.tap('#runePg [data-rp="dis"]');
    ok(await g.js(`!profile.rune.inv.some(r => r.id === ${id})`), '두 번 눌러 분해');
  },
  async net(g) {
    const r = await g.js(`(() => { profile.level = RK.LV * 2; const R = profile.rune; R.fav = -1; R.d0 = '2000-1-1'; R.inv = [runeMake(4), runeMake(6), runeMake(2), runeMake(0)]; R.bd = R.inv.map(x => x.id).concat([0]);
      const bd = runeBoard(), back = runeUnpack(JSON.parse(JSON.stringify(runePack(bd))));
      const same = !!back && back.length === bd.length && back.every((x, i) => x.g === bd[i].g && x.sj === bd[i].sj && JSON.stringify(x.ln) === JSON.stringify(bd[i].ln) && JSON.stringify(x.ex) === JSON.stringify(bd[i].ex));
      const bad = [runeUnpack('x'), runeUnpack([[9, 0, [], 0]]), runeUnpack([[0, 0, [[0, 99]], 0]]), runeUnpack([[1, 0, [], ['fire', 's0']]]), runeUnpack([[4, 0, [], ['nope', 'c0']]])].every(x => x === null);
      const x = fmX(), rd = fmXRead(x, ['fire']), old = fmXRead(JSON.stringify({ b: 'R3.16.1', r: {}, a: {}, s: {} }), ['fire']);
      const my = [0, 1, 2, 3, 4].map(() => ({ g: 4 })), deck = ['fire', 'ice', 'sword', 'shield', 'assassin']; let hi = 0, n = 0;
      for (let i = 0; i < 4000; i++) { const b = runeBot(10, my, deck); n = Math.max(n, b.length); if (b.some(q => q.g >= 5)) hi++; }
      const rule = fmRule({ rule: JSON.stringify(FM_DEF) }).rn, ruleOld = fmRule({}).rn, rule0 = fmRule({ rule: JSON.stringify({ ...FM_DEF, rn: 0 }) }).rn;
      return { same, bad, inX: !!rd && Array.isArray(rd.n) && rd.n.length === 4, old: old && old.n === null, hi: hi / 4000, n, none: runeBot(10, [], deck).length, rule, ruleOld, rule0, xl: x.length }; })()`);
    ok(r.same, '룬 판 보내기 → 받기 왕복이 같음');
    ok(r.bad, '망가진 · 너무 센 · 없는 전용 줄은 null');
    ok(r.inX && r.xl < 3000, `친선전 준비물에 룬 판 (${r.xl}자)`);
    ok(r.old, '예전 버전 상대 (n 없음) 는 null');
    ok(r.hi >= 0.01 && r.hi <= 0.03, `봇 불멸 이상 판 ${(r.hi * 100).toFixed(2)}%`);
    ok(r.n <= 5 && r.none === 0, '봇 판은 5칸 이하 · 내가 룬이 없으면 봇도 없음');
    ok(r.rule === 1 && r.ruleOld === 0 && r.rule0 === 0, '방 규칙 룬: 기본 켜짐 · 예전 방 꺼짐 · 끄기');
    await g.start();
    const m = await g.js(`({ e: S.rn && Array.isArray(S.rn.e) && S.rn.e.length <= 5, en: S.rn && S.rn.e.length, a: S.rn && S.rn.a.length })`);
    ok(m.e && m.a === 4 && m.en === 4, `봇전: 봇 판 ${m.en}개 (내 판 ${m.a})`);
  },
  async reward(g) {
    const r = await g.js(`(() => { profile.level = RK.LV * 2; const R = profile.rune; R.sh = 0; R.free = '2000-1-1';
      const d1 = runeDaily(), s1 = R.sh, d2 = runeDaily(), s2 = R.sh;
      profile.dia = 1e6; R.buyD = ''; R.buyN = 0; const buys = [1, 2, 3, 4, 5, 6].map(() => runeBuy()), s3 = R.sh;
      let kb = 0; for (let i = 0; i < 1000; i++) kb += runeKb(1);
      R.l10 = 1; R.l1 = 0; profile.mail = [{ id: 'rune-launch', claimed: false, rewards: [{ kind: 'runeSh', amount: 10 }] }]; const l1 = runeLaunch(), l2 = runeLaunch(), old = profile.mail.some(m => m.id === 'rune-launch'), mails = profile.mail.filter(m => m.id === 'rune-launch1'); const sh0 = R.sh; claimMail(mails[0]); claimMail(mails[0]);
      const rows = (R.free = '2000-1-1', digRows().some(x => x.k === 'rune'));
      R.l10 = 1; R.l1 = 0; const before = profile.mail.length, l3 = runeLaunch(), same = profile.mail.length === before; /* 10개를 이미 받은 사람 */
      return { d1, s1, d2, s2, buys, s3, kb: kb / 1000, l1, l2, old, l3, same, n: mails.length, got: R.sh - sh0, txt: rewardText(mails[0].rewards), rows }; })()`);
    ok(r.d1 === 5 && r.s1 === 5 && r.d2 === 0 && r.s2 === 5, '하루 무료 별쪼가리 5 · 같은 날 한 번');
    ok(r.buys.slice(0, 5).every(Boolean) && r.buys[5] === false && r.s3 === 10, '◆ 로 하루 5번까지 사기 · 6번째 거절');
    ok(r.kb >= 0.03 && r.kb <= 0.07, `열쇠 상자 별쪼가리 ${(r.kb * 100).toFixed(1)}%`);
    ok(r.l1 && !r.l2 && !r.old && r.n === 1 && r.got === 1, '출시 우편: 안 받은 10개 우편은 지우고 1개 · 한 번만'); ok(!r.l3 && r.same, '10개를 이미 받은 사람은 그대로');
    ok(/별쪼가리/.test(r.txt), '우편 보상 글: ' + r.txt);
    ok(r.rows, '오늘 도착에 별쪼가리 줄');
  },
};

(async () => {
  const g = await aiOpen({ q: 'ui5=0' }); /* 화면 선택자가 ui4 기준 */
  try { if (!T[mode]) throw new Error('모드 없음: ' + mode); await g.js(`profile.ul = 1; 1`); /* 하던 계정 (룬은 랭크 3 · 새 계정은 4) */ await T[mode](g, shotDir); ok(g.errors.length === 0, '오류 0 ' + JSON.stringify(g.errors).slice(0, 300)); }
  catch (e) { ok(false, String(e && e.stack || e)); }
  finally { g.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0); }
})();
