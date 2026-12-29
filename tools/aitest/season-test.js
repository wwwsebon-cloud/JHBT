// 시즌 점수 시험 (R4.11 build 13 · 설계 docs/superpowers/specs/2026-12-28-season-point-design.md) · 가짜 서버 · 실서버와 끊김
// R4.12 build 13: 시즌 점수는 꺼 둠 (RKP.S0 = 0 · 순위는 트로피) → off 가 지금 모습 · calc · ui 는 시험 안에서만 켜고 본다
// node tools/aitest/season-test.js off <1280x720|412x915> [폴더]   지금 모습 (트로피 순위 · 0판도 보임 · 정산에 시즌 점수 없음)
// node tools/aitest/season-test.js calc                          계산 · 시즌 바뀜 · 올리는 문서 · 순위 거르기
// node tools/aitest/season-test.js ui <1280x720|412x915> [폴더]   정산 화면 · 랭킹 화면 (둘은 서로 독립 · 동시에 돌린다)
const { aiOpen } = require('./ai.js'), path = require('path');
const [mode = 'calc', size = '1280x720', dir] = process.argv.slice(2);
let bad = 0; const eq = (a, b, m) => { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) bad++; console.log(c ? '통과' : '실패', m, c ? '' : `· 나온 값 ${JSON.stringify(a)} · 기대 ${JSON.stringify(b)}`); };
const GO = n => `(() => { const s = compSeason(); ST.off += s.start + (${n} - s.number) * 14 * 864e5 + 36e5 - tNow(); return compSeason().number; })()`; /* 시즌 n 의 첫날로 */
const SRV = `(() => { const uid = 'testuid', doc = (db, ...p) => ({ p: p.join('/') }); window.__put = []; discordNotify = () => {}; fbInit = async () => true; profile.nick = '시험지후'; FB.on = true; FB.noRk = false; FB.db = {}; FB.uid = uid; FB.auth = { currentUser: { uid, isAnonymous: false, email: '12345678@jihoo-battle.invalid' } };
  const row = (id, nickname, tr, rk, wins, losses, season) => ({ id: season + '_' + id, data: () => ({ nickname, tr, rk, wins, losses, season, deck: ['fire', 'water'], dr: [1, 2], fav: 'fire', frame: 'none' }) });
  window.__docs = se => [row('u1', '새화면일등', 812, 5020, 30, 20, se), row('u2', '새화면이등', 340, 5037, 6, 4, se), row('u3', '네판유저', 900, 5009, 3, 1, se), row('u4', '옛화면유저', 3285, 37, 62, 29, se), row('u5', '영판유저', 945, 19, 0, 0, se)];
  FB.sdk = { doc, setDoc: async (d, x) => { window.__put.push([d.p, x]); }, addDoc: async () => {}, deleteDoc: async () => {}, updateDoc: async () => {}, onSnapshot: () => () => {}, serverTimestamp: () => 0, collection: doc, query: (x, w) => ({ ...x, w }), where: (k, o, v) => v, orderBy: () => 0, limit: () => 0, Timestamp: { fromMillis: x => x },
    getDocs: async q => { const d = /r2rank$/.test(q.p) ? window.__docs(q.w) : []; return { docs: d, size: d.length, forEach: f => d.forEach(f) }; }, getDoc: async () => ({ exists: () => false, data: () => null }), getCountFromServer: async () => ({ data: () => ({ count: 0 }) }) }; return 1; })()`;
(async () => {
  const [w, h] = size.split('x').map(Number), ph = w < h, g = await aiOpen(mode !== 'calc' ? { size, mob: ph, q: ph ? 'pt=1' : '' } : {});
  try {
    if (mode !== 'off') await g.js('RKP.S0 = 6; RKP.KS = 0; 1');
    if (mode === 'off') {
      await g.js(GO(5)); await g.js(`profile.tro = 1050; troSync(); profile.rt = { s: 5, tr: 0, w: 3, l: 2, pl: [5], rw: [4] }; 1`);
      await g.js(GO(6)); eq(await g.js(`(() => { const t = rtGet(); S.vu = { r: 1500 }; return [t.s, t.w, profile.tro, rtMatch(true), t.pt]; })()`), [6, 0, 1050, 0, 0], '시즌 6: 트로피 그대로 · 시즌 점수 없음');
      await g.js(SRV); eq(await g.js(`(async () => { profile.rt.w = profile.rt.l = 0; __put.length = 0; await rtPush(); const p = __put.filter(x => /r2rank/.test(x[0])).pop(); return [p[0], p[1].tr, p[1].rk === rankOf(profile.level)]; })()`), ['r2rank/6_testuid', 1050, true], '0판도 트로피를 올림');
      eq(await g.js(`rkSeasonRows(6).then(L => L.map(r => r.data.nickname).filter(n => /^새화면/.test(n)).length)`), 0, '업데이트 전에 올라온 시즌 점수 줄은 뺀다'); eq(await g.js(`rkSeasonRows(6).then(L => L.length > 0 && L[0].data.tr)`), 3285, '트로피 순');
      await g.js(`profile.airTip = 1; lbTab = 'rank'; delete LBC.rank; u2Set({ tab: 'rank', page: '' }); u2LbLoad(); 1`); await new Promise(r => setTimeout(r, 2500));
      const t = await g.js(`document.querySelector('#ui2').innerText.replace(/\\s+/g, ' ')`); eq([/3,285/.test(t), /812/.test(t), /시즌 점수|판부터|판 남음/.test(t)], [true, false, false], '랭킹 화면'); if (dir) await g.shot(path.join(dir, `season-off-${size}.png`));
      await g.js(GO(7)); eq(await g.js(`(() => { profile.tro = 1050; troSync(); const r = rankOf(troLv(1050).L); rtGet(); return profile.tro === rkTro(r); })()`), true, '시즌 7: 예전처럼 랭크 시작 트로피로');
    } else if (mode === 'calc') {
      eq(await g.js(`[rkpDelta(0, true, 1400), rkpDelta(0, false, 1400), rkpDelta(700, true, 1500), rkpDelta(700, false, 1500), rkpDelta(700, false, 1000), rkpDelta(1400, true, 900), rkpDelta(3, false, 700), rkpDelta(100, true, null)]`), [39, 0, 20, -20, -38, 5, -3, 20], '승패마다 점수');
      eq(await g.js(GO(5)), 5, '시즌 5 로');
      eq(await g.js(`(() => { profile.tro = 1050; troSync(); profile.rt = { s: 5, tr: 0, w: 3, l: 2, pl: [5], rw: [4] }; S.net = null; S.vu = { r: 1500 }; return [rtMatch(true), rtGet().w, rtGet().pt, profile.tro]; })()`), [0, 4, 0, 1050], '시즌 5 는 예전 그대로');
      await g.js(GO(6)); eq(await g.js(`(() => { const t = rtGet(); return [t.s, t.w, t.l, t.pt, profile.tro]; })()`), [6, 0, 0, 0, 1050], '시즌 6: 점수 0 에서 · 트로피는 안 줄어듦');
      eq(await g.js(`(() => { S.weak = false; S.vu = { r: 1500 }; const a = rtMatch(true); S.vu = null; S.botD = 3; const b = rtMatch(true); S.net = { ranked: true, opR: 99999 }; const c = rtMatch(false); S.net = null; const t = rtGet(); return [a, b, c, t.pt, t.w, t.l, t.pl]; })()`), [39, 36, 0, 75, 2, 1, [5, 6]], '가상 유저 · 봇 · 사람 (부풀린 레이팅은 자름)');
      await g.js(`profile.rt.pt = 501; 1`); await g.js(GO(7)); eq(await g.js(`[rtGet().pt, rtGet().w]`), [250, 0], '시즌 7: 절반');
      await g.js(GO(6)); eq(await g.js(`[rtGet().pt, rtGet().w]`), [501, 2], '시계가 되돌아오면 그대로'); await g.js(GO(8)); eq(await g.js(`rtGet().pt`), 125, '한 시즌을 쉬면 또 절반');
      eq(await g.js(`(() => { const q = normProfile(JSON.parse(JSON.stringify(profile))); return [q.rt.pt, q.rt.s, q.tro]; })()`), [125, 8, 1050], '저장했다 불러와도 그대로');
      await g.js(SRV); await g.js(GO(6)); eq(await g.js(`(async () => { rtGet(); profile.rt.w = profile.rt.l = 0; __put.length = 0; await rtPush(); const n = __put.filter(x => /r2rank/.test(x[0])).length; profile.rt.w = 5; await rtPush(); const p = __put.filter(x => /r2rank/.test(x[0])).pop(); return [n, p[0], p[1].tr, p[1].rk - rankOf(profile.level)]; })()`), [0, 'r2rank/6_testuid', 501, 5000], '0판은 안 올림 · 점수와 표시를 올림');
      eq(await g.js(`rkSeasonRows(6).then(L => L.map(r => [r.data.nickname, r.data.tr, r.data.rk]))`), [['새화면일등', 812, 20], ['새화면이등', 340, 37]], '시즌 6: 4판 · 옛 화면 · 0판은 순위에서 빠짐');
      eq(await g.js(`rkSeasonRows(5).then(L => L.map(r => r.data.nickname).includes('영판유저'))`), false, '끝난 시즌 5: 0판만 빠짐'); eq(await g.js(`rkSeasonRows(5).then(L => L.length)`), 1, '시즌 5: 시즌 점수 표시가 붙은 줄도 빠짐 (트로피 순위에 섞이지 않게)');
      eq(await g.js(`(() => { const c = compSeason; S.arc = { kind: 'comp', botTp: 0, picks: [], bans: [] }; S.deck = { a: ['fire'], e: ['water'] }; S.quit = false; const t = profile.tro, a = compSettle(false).xp, m = profile.tro - t, b = compSettle(true).xp; S.arc = null; return [a, m, b / boostX(), (profile.tro - t) / boostX()]; })()`), [0, 0, 50, 5], '경쟁전: 패배 0 · 승리 5');
    } else {
      if (ph) eq(await g.js('ptOn()'), true, '진짜 세로 판'); const sh = n => (dir ? g.shot(path.join(dir, `season-${ph ? 'ph' : 'pc'}-${n}.png`)) : null);
      await g.js(SRV); await g.js(GO(6)); await g.js(`profile.airTip = 1; profile.tro = 1050; troSync(); profile.rt = { s: 6, tr: 0, w: 1, l: 1, pl: [6], rw: [5], pt: 120 }; 1`);
      for (const win of [false, true]) { await g.start(); await g.js(`S.weak = false; S.vu = Object.assign(S.vu || {}, { r: 1100 }); endMatch(${win}, ''); 1`); await new Promise(r => setTimeout(r, 6500));
        const d = await g.js(`(S.resDrops || []).filter(x => x.name === '시즌 점수' || x.name === '트로피').map(x => [x.name, x.n])`); eq([d.length, d[1] && d[1][0], d[1] && (win ? /^\+/ : /^−/).test(d[1][1])], [2, '시즌 점수', true], win ? '이긴 정산' : '진 정산'); eq(await g.js(`document.querySelector('#u3res').textContent.includes('시즌 점수')`), true, '정산 화면에 보임'); await sh(win ? 'win' : 'lose'); await g.js(`$('btnResOk').click(); 1`); await new Promise(r => setTimeout(r, 900)); }
      for (const n of [4, 9]) { await g.js(`document.querySelectorAll('#rkO .kx, #dlg .btn').forEach(b => b.click()); profile.rt.w = ${n - 1}; profile.rt.l = 1; lbTab = 'rank'; delete LBC.rank; u2Set({ tab: 'rank', page: '' }); u2LbLoad(); 1`); await new Promise(r => setTimeout(r, 2500));
        const t = await g.js(`document.querySelector('#ui2').innerText.replace(/\\s+/g, ' ')`); eq([/812점/.test(t), /3,285/.test(t), /영판유저|네판유저/.test(t)], [true, false, false], `랭킹 (${n}판)`); await sh('rank' + n); }
    }
    eq(g.errors, [], '화면 오류 없음');
  } finally { g.close(); }
  console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('실패', e.message); process.exit(1); });
