// 지후 대여소 · 온라인 필살기 시험 · node tools/aitest/rent-test.js <ult|rule|match|pickup>
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'rule';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// 시각은 서버 시각 보정값 (ST.off) 으로 옮긴다 · 모든 지후를 가진 프로필에서 필요한 것만 뺀다
const PREP = `(() => { window.at = t => { ST.off = Date.parse(t) - Date.now(); ST.ok = true; }; profile.rent = rentNorm(null); })()`;

const T = {
  async ult(g) {
    const r = await g.js(`(() => {
      const X = u => JSON.stringify({ b: 'R9.9.1', r: { fire: 5 }, a: {}, s: {}, n: [], ...(u ? { u: 1 } : {}) });
      return { both: omRule(X(1), X(1)).ult, h: omRule(X(1), X(0)).ult, g: omRule(X(0), X(1)).ult, none: omRule('', ''), bad: omRule('{망가짐', X(1)).ult, nul: omRule('null', X(1)).ult,
        rest: JSON.stringify(omRule(X(0), X(0))), want: JSON.stringify({ ...FM_OLD, rk: 'own', art: 1, rn: 1 }), old: JSON.stringify(FM_OLD), u: JSON.parse(fmX()).u }; })()`);
    ok(r.both === 1, '둘 다 새 버전이면 필살기 켜짐');
    ok(r.h === 0 && r.g === 0, '한쪽이 예전 버전이면 꺼짐');
    ok(r.bad === 0 && r.nul === 0, '준비물이 망가졌으면 꺼짐');
    ok(JSON.stringify(r.none) === r.old, '준비물이 없으면 예전 규칙');
    ok(r.rest === r.want, '랭크 · 유물 · 룬 · 하트 규칙은 그대로');
    ok(r.u === 1, '내 준비물에 새 버전 표시');
    const run = (role, u) => g.js(`(() => { window.__REJHBT_NET_TEST = { uid: '${role === 'host' ? 'H' : 'G'}' };
      const D = ['fire', 'ice', 'sword', 'shield', 'assassin'], X = JSON.stringify({ b: rpBuild(), r: { fire: 5, ice: 3 }, a: {}, s: {}, n: []${u ? ', u: 1' : ''} });
      startFriendly({ id: 'ult${role}${u}', host: 'H', guest: 'G', hostName: '가', guestName: '나', hostDeck: D, guestDeck: D, hostX: X, guestX: X, seed: 77 }, '${role}', { col: 'omatch', ranked: true, vu: true });
      netOnMessage('${role === 'host' ? 'G' : 'H'}', { t: 'lv', lv: 5, gv: gameVersion(), en: 2 }); clearTimeout(newMatch.t); clearInterval(S.net.hb);
      ['a', 'e'].forEach(s => { S.place[s][1] = { id: 'fire', lv: 3, ut: 2 }; S.place[s][4] = { id: 'shield', lv: 3 }; S.place[s][7] = { id: 'ice', lv: 2 }; }); S.rk = 1; beginCombat();
      let casts = 0; const seen = new Map(); while (S.phase === 'combat' && S.time < 14) { stepCombat(CFG.STEP); S.units.forEach(q => { const t = q.ult ? q.ult.t : 0; if (q.ult && t > (seen.get(q) ?? 99) + 1) casts++; if (q.ult) seen.set(q, t); }); }
      const out = { noUlt: S.net.noUlt, casts, time: S.time, units: JSON.stringify(S.units.map(q => [q.side, q.id, q.hp, q.x, q.y])), tip: '' };
      const b = banner; let msg = ''; banner = t => { msg = t; }; try { S.phase = 'combat'; ultTap({ ult: { t: 0 }, alive: true, id: 'fire' }); out.tip = msg; S.net.ranked = false; ultTap({ ult: { t: 0 }, alive: true, id: 'fire' }); out.tip2 = msg; } finally { banner = b; }
      S.net.unlisten && S.net.unlisten(); S.net.done = true; S.phase = 'idle'; S.net = null; clearTimeout(S.later); clearInterval(S.timer); matchBase({}); S.phase = 'idle'; return out; })()`);
    const h = await run('host', 1), gu = await run('guest', 1), o = await run('host', 0);
    ok(h.noUlt === false && gu.noUlt === false, '방장 · 손님 모두 필살기 켜짐');
    ok(h.casts > 0 && h.casts === gu.casts, `필살기가 실제로 나감 (${h.casts} · ${gu.casts}번 · ${h.time.toFixed(1)}초)`);
    ok(h.units === gu.units && h.units.length > 20, '두 화면의 전투 결과가 같음');
    ok(o.noUlt === true && o.casts === 0, '예전 버전과는 필살기 없음');
    ok(h.tip === '온라인 필살기는 자동이에요' && h.tip2 === '친선전 필살기는 자동이에요', `누르면 안내 (${h.tip} · ${h.tip2})`);
  },
  async rule(g) {
    await g.js(PREP);
    const o = await g.js(`(() => { const A = t => { at(t); return rentOpen(); }, P = t => Date.parse(t);
      const wed = A('2027-01-06T12:00:00+09:00'), r = { f0: A('2027-01-08T17:59:59+09:00').on, f1: A('2027-01-08T18:00:00+09:00').on, s1: A('2027-01-10T23:59:59+09:00').on, m0: A('2027-01-11T00:00:00+09:00').on,
        same: A('2027-01-08T20:00:00+09:00').key === A('2027-01-10T20:00:00+09:00').key, diff: A('2027-01-15T20:00:00+09:00').key !== A('2027-01-08T20:00:00+09:00').key,
        next: !wed.on && wed.next === P('2027-01-08T18:00:00+09:00'), nx2: A('2027-01-10T23:59:59+09:00').next === P('2027-01-15T18:00:00+09:00'), nx3: A('2027-01-09T09:00:00+09:00').next === P('2027-01-09T18:00:00+09:00'), end: A('2027-01-09T20:00:00+09:00').end === P('2027-01-10T00:00:00+09:00') };
      const t0 = PU_NEW.t0; PU_NEW.t0 = P('2027-01-06T00:00:00+09:00'); const w = A('2027-01-06T12:00:00+09:00'), sat = A('2027-01-09T20:00:00+09:00'), pre = A('2027-01-05T12:00:00+09:00');
      r.ev = w.on && w.key[0] === 'n' && w.end === PU_NEW.t0 + PU_NEW.ms && sat.on && sat.key === w.key && !pre.on && pre.next === PU_NEW.t0; r.pick = (at('2027-01-06T12:00:00+09:00'), PU_NEW.ids.concat(PU_NEW.ep).forEach(id => { delete profile.owned[id]; }), rentPicks()); r.pn = r.pick.length === 3 && r.pick.every(id => PU_NEW.ids.concat(PU_NEW.ep).includes(id)); PU_NEW.ids.concat(PU_NEW.ep).forEach(id => { profile.owned[id] = 1; });
      PU_NEW.t0 = t0; const ok0 = ST.ok; return r; })()`);
    ok(!o.f0 && o.f1 && o.s1 && !o.m0, '금 18:00 에 열고 월 0:00 에 닫음');
    ok(o.same && o.diff, '주말은 한 번 열림 · 다음 주말은 다른 열림');
    ok(o.next && o.nx2 && o.nx3 && o.end, '다음 오픈 · 마감 시각');
    ok(o.ev, '신규 픽업 동안은 하루 종일 (주말과 겹쳐도 한 번 열림)'); ok(o.pn, '긴급 오픈의 추천은 신규 지후');
    const k = await g.js(`(() => { const S6 = id => !!(ENH_SKILL[id] && ENH_SKILL[id][6]), L = pubIds(), a = L.find(id => S6(id) && ULT[id]), b = L.find(id => !S6(id) && !ULT[id]);
      const f = id => [1, 2, 3, 4, 5].map(v => { profile.enh[id] = v; return rentRk(id); }).join(); const x = f(a), y = f(b); delete profile.enh[a]; delete profile.enh[b]; delete profile.owned[a]; const n = rentRk(a); profile.owned[a] = 1; return { x, y, n }; })()`);
    ok(k.x === '3,3,5,5,0', '능력이 있으면 S · SSS (' + k.x + ')'); ok(k.y === '2,4,4,0,0', '능력이 없으면 능력치가 오르는 랭크 (' + k.y + ')'); ok(k.n === 1, '안 가진 지후는 A');
    const q = await g.js(`(() => { at('2027-01-08T19:00:00+09:00'); profile.enh = {}; const N = pubIds().filter(id => !profile.deck.includes(id)).slice(0, 4); N.forEach(id => delete profile.owned[id]);
      const snap = () => JSON.stringify([profile.deck, profile.owned, profile.enh]), b = snap(), r = {}; r.go = rentGo(N[0], 2); r.same = snap() === b; r.cur = rentNow() && [rentNow().id, rentNow().i, rentNow().rk, rentNow().own]; r.day = rentCan(N[1]); r.go2 = rentGo(N[1], 0);
      const t = ST.off; ST.off = t + 299000; r.in5 = !!rentNow(); ST.off = t + 300001; r.out5 = rentNow(); profile.rent.cur = null;
      at('2027-01-09T19:00:00+09:00'); r.dup = rentCan(N[0]); r.next = rentGo(profile.deck[1], 4); r.idx = rentNow().i; r.busy = (profile.rent.d = 0, rentCan(N[2])); profile.rent.cur = null;
      at('2027-01-15T19:00:00+09:00'); r.re = rentCan(N[0]); at('2027-01-14T19:00:00+09:00'); r.shut = rentCan(N[2]); at('2027-01-15T19:00:00+09:00'); r.lim = rentCan(Object.keys(CHARS).find(isLim)); const d = profile.deck; profile.deck = d.slice(0, 4); r.deck = rentCan(N[2]); profile.deck = d; profile.enh[d[0]] = 5; r.rank = rentCan(d[0]); r.hid = rentCan('phoenix2'); r.slot = rentGo(N[2], 9);
      const so = ST.ok; r.picks = rentPicks(); r.pk = r.picks.length === 3 && new Set(r.picks).size === 3 && r.picks.every(id => rentRk(id) > 0); r.pk2 = rentPicks().join() === r.picks.join(); return { ...r, id: N[0] }; })()`);
    ok(q.go && q.same, '빌려도 덱 · 보유 · 랭크 기록은 그대로'); ok(JSON.stringify(q.cur) === JSON.stringify([q.id, 2, 1, false]), '대여 기록 ' + JSON.stringify(q.cur));
    ok(q.day === 'busy' && !q.go2, '빌리는 중에는 또 못 빌림'); ok(q.in5 && q.out5 === null, '5분이 지나면 끝');
    ok(q.dup === 'dup' && q.re === '', '같은 지후는 한 번 열릴 때 1번 · 다음 열림에는 다시'); ok(q.next && q.idx === -1, '덱에 있는 지후는 칸 없이'); ok(q.busy === 'busy', '날이 바뀌어도 빌리는 중이면 막음');
    ok(q.shut === 'shut' && q.lim === 'lim' && q.deck === 'deck' && q.rank === 'rank' && q.hid === 'lim', '못 빌리는 까닭 ' + [q.shut, q.lim, q.deck, q.rank, q.hid]); ok(q.slot === false, '없는 덱 칸은 거절'); ok(q.pk && q.pk2, '평소의 추천 3칸 · 하루 동안 같음 ' + q.picks);
    const n = await g.js(`(() => { at('2027-01-08T19:00:00+09:00'); const E = JSON.stringify(rentNorm(null)), r = { e: ['x', 3, [], undefined].every(v => JSON.stringify(rentNorm(v)) === E), np: JSON.stringify(normProfile({}).rent) === E };
      const c = { id: 'fire', rk: 1, own: false, i: 1, t0: tNow(), k: 'w1', n: 1, w: 0, dm: 5, kl: 0, fw: 0 }; r.bad = rentNorm({ cur: { ...c, id: 'nope' } }).cur; r.keep = JSON.stringify(rentNorm(JSON.parse(JSON.stringify(rentNorm({ cur: c, al: { fire: 3, nope: 1 }, ids: ['fire', 'nope'], ar: [0, 7, 0] })))));
      profile.rent = rentNorm({ cur: { ...c, t0: tNow() + 3600000 } }); r.fut = rentNow(); profile.enh = {}; profile.rent = rentNorm(null); rentGo(profile.deck[0], 0); r.d1 = rentCan(profile.deck[1]); profile.rent.cur = null; r.d2 = rentCan(profile.deck[1]);
      profile.rent = rentNorm(null); rentGo(profile.deck[0], 0); ST.off -= 900; r.back = !!rentNow(); rentTick(); r.back2 = !!profile.rent.cur; profile.rent = rentNorm(null); ST.ok = false; const f = FB.on; FB.on = false; r.noT = rentCan(profile.deck[1]); FB.on = f; ST.ok = true; r.yes = rentCan(profile.deck[1]); return r; })()`);
    ok(n.back && n.back2, '서버 시각이 조금 뒤로 고쳐져도 대여가 안 끊김'); ok(n.noT === 'shut' && n.yes === '', '서버 시각을 모르면 닫힘 (오프라인 포함)');
    ok(n.e && n.np, '망가진 기록은 빈 기록 · 새 프로필에도 있음'); ok(n.bad === null, '없는 지후의 대여는 지움'); const kp = JSON.parse(n.keep); ok(kp.cur.id === 'fire' && kp.cur.dm === 5 && Object.keys(kp.al).join() === 'fire' && kp.ids.join() === 'fire' && kp.ar.join() === '0', '저장하고 읽어도 같음');
    ok(n.fut === null, '시각이 미래인 대여는 끝난 것'); ok(n.d1 === 'busy' && n.d2 === 'day', '하루 1회');
  },
  async match(g) {
    await g.js(PREP + `; window.fri = () => at('2027-01-08T19:00:00+09:00'); window.idle = () => { clearTimeout(newMatch.t); clearInterval(S.timer); clearTimeout(S.later); mmStop(); if (S.net) { clearInterval(S.net.hb); S.net.unlisten && S.net.unlisten(); S.net = null; } S.phase = 'idle'; delete profile.live; };
      window.fresh = () => { idle(); fri(); profile.enh = {}; profile.rent = rentNorm(null); profile.obNew = 0; profile.evOn = false; }; window.N1 = pubIds().find(id => !profile.deck.includes(id) && !CHARS[id].metal && id !== 'minifire'); window.X5 = o => JSON.stringify({ b: rpBuild(), r: {}, a: {}, s: {}, n: [], u: 1, ...o }); 0`);
    const a = await g.js(`(() => { fresh(); const id = N1; delete profile.owned[id]; const r = {}; r.go = rentGo(id, 2); newMatch(); r.deck = S.deck.a[2] === id && S.rent && S.rent.id === id && enhOf('a', id) === 1 && profile.deck[2] !== id; r.n = S.deck.a.length;
      const q = { ...profile.useCount }; placeAt('a', 1, id); placeAt('a', 2, S.deck.a[0]); r.use = (profile.useCount[id] | 0) === (q[id] | 0) && profile.useCount[S.deck.a[0]] > (q[S.deck.a[0]] | 0);
      ST.off += 360000; r.exp = rentNow() === null && S.deck.a.includes(id) && JSON.parse(fmX({ deck: S.deck.a, rent: S.rent })).r[id] === 1; rentTick(); r.hold = !!profile.rent.cur; idle();
      newMatch(); r.after = !S.deck.a.includes(id) && S.rent == null; idle(); return r; })()`);
    ok(a.go && a.deck && a.n === 5, '안 가진 지후는 고른 칸에 랭크 A 로 · 원래 덱은 그대로'); ok(a.use, '안 가진 지후는 대표 사진 횟수에 안 들어감'); ok(a.exp && a.hold, '매칭 중에 5분이 지나도 그 판은 그대로 · 반납도 기다림'); ok(a.after, '다음 판은 원래 덱');
    const w = await g.js(`(() => { const lg = pubIds().filter(i => CHARS[i].rarity === 'legend').slice(0, 5), d0 = profile.deck, r = {}, MQ5 = MQ.find(m => String(m.label).startsWith('전설 지후 5개')), go = own => { fresh(); profile.pst.c = {}; profile.deck = d0.slice(0, 1).concat(lg.slice(1)); if (own) profile.owned[lg[0]] = 1; else delete profile.owned[lg[0]]; rentGo(lg[0], 0); newMatch(); S.hist = ['A']; S.stats = [{ round: 1, winner: 'a', seconds: 5, rows: S.deck.a.map(id => ({ id, side: 'a', lv: 1, dealt: 5, taken: 0, kills: 1, alive: true })) }]; const q = !!MQ5.ok(); pstMatch(true, 'normal', 'a', ['W']); const o = [q, !!profile.pst.c[lg[0]], !!profile.pst.c[lg[1]]].join(); idle(); return o; };
      r.no = go(false); r.own = go(true); profile.deck = d0; profile.owned[lg[0]] = 1; return r; })()`);
    ok(w.no === 'false,false,true', '안 가진 지후는 전설 5기 퀘스트 · 개인 기록에 안 들어감 ' + w.no); ok(w.own === 'true,true,true', '가진 지후를 빌리면 들어감 ' + w.own);
    const b = await g.js(`(() => { fresh(); const S6 = i => ENH_SKILL[i] && ENH_SKILL[i][6], id = profile.deck.find(S6), r = {}; r.go = rentGo(id, 0); newMatch(); r.own = S.deck.a.join() === profile.deck.join() && enhOf('a', id) === 3 && !profile.enh[id] && S.rent.own; const q = profile.useCount[id] | 0; placeAt('a', 1, id); r.use = profile.useCount[id] === q + 1;
      r.fx = !JSON.parse(fmX()).r[id] || JSON.parse(fmX()).r[id] === 1; idle(); newMatch({ arc: { kind: 'mirror' }, decks: () => ({ a: profile.deck.slice(), e: profile.deck.slice() }) }); r.arc = S.rent == null; idle();
      profile.enh[id] = 5; newMatch(); r.mx = enhOf('a', id) === 5 && JSON.parse(fmX({ deck: S.deck.a, rent: S.rent })).r[id] === 5; idle(); const d0 = profile.deck; profile.deck = d0.map(x => (x === id ? N1 : x)); profile.owned[N1] = 1; newMatch(); r.out = S.rent == null && !S.deck.a.includes(id); idle(); profile.deck = d0; return r; })()`);
    ok(b.go && b.own && b.use, '가진 지후는 그 칸에서 랭크만 S 로'); ok(b.fx && b.arc, '친선전 준비물 · 아케이드에는 안 들어감'); ok(b.mx, '내 랭크가 더 높으면 내 랭크 (준비물도)'); ok(b.out, '덱에서 뺀 지후는 안 쓰임');
    const c = await g.js(`(() => { fresh(); const r = {}, id = N1, d0 = profile.deck; delete profile.owned[id]; rentGo(id, 2); profile.owned[id] = 1; profile.deck = d0.map((x, i) => (i === 4 ? id : x)); newMatch(); r.one = S.deck.a.filter(x => x === id).length === 1 && S.deck.a[2] === d0[2] && S.rent.id === id; idle(); profile.deck = d0;
      fresh(); delete profile.owned.minifire; profile.deck = d0.map(x => (x === 'fire' ? pubIds().find(q => !d0.includes(q) && q !== 'minifire' && q !== id) : x)); profile.enh.fire = 3; r.mg = rentGo('minifire', 1); newMatch(); r.mf = enhOf('a', 'fire') === 3 && enhOf('a', 'minifire') === 1; const x = JSON.parse(fmX({ deck: S.deck.a, rent: S.rent })).r; r.mx = x.fire === 3 && x.minifire === 1; idle(); profile.deck = d0; profile.owned.minifire = 1; return r; })()`);
    ok(c.one, '대여 중에 얻어 덱에 넣어도 한 마리'); ok(c.mg && c.mf && c.mx, '미니 화염은 내 화염 랭크를 양쪽 화면에');
    const n = await g.js(`(() => { window.__REJHBT_NET_TEST = { uid: 'H' }; const D = profile.deck, R = { id: D[0], rk: 3, own: true }, f = (role, opt, i) => { idle(); startFriendly({ id: 'rn' + i, host: 'H', guest: 'G', hostName: '가', guestName: '나', hostDeck: D, guestDeck: D, hostX: X5({}), guestX: X5({}), seed: 7 }, role, opt); const o = S.rent ? S.rent.id : null; return o; };
      const r = [f('host', { col: 'omatch', ranked: true, vu: true, rent: R }, 1), f('host', { rent: R }, 2), f('spec', { col: 'omatch', ranked: true, rent: R }, 3)]; idle(); delete window.__REJHBT_NET_TEST;
      const real = startFriendly, st = setTimeout, r2 = {}; fresh(); rentGo(D[0], 0); newMatch(); startFriendly = (m, role, opt) => { r2.opt = opt && opt.rent && opt.rent.id; }; setTimeout = fn => { try { fn(); } catch (e) { r2.err = String(e); } return 0; }; VUN.done = false; try { vuNetFound({ id: 'z', host: 'H', guest: 'G', hostName: '가', guestName: '나', hostDeck: D, guestDeck: D }, 'host'); } finally { startFriendly = real; setTimeout = st; } idle(); $('mmOv').classList.remove('found', 'show'); return { r, d: D[0], opt: r2.opt }; })()`);
    ok(n.r[0] === n.d && n.r[1] === null && n.r[2] === null, '온라인 일반전만 표시가 남음 (친선전 · 관전 없음)'); ok(n.opt === n.d, '사람을 만나도 빌린 지후를 넘김');
    const e = await g.js(`(() => { fresh(); const id = profile.deck[0], r = {}, row = (i, s, d, k) => ({ id: i, side: s, lv: 1, dealt: d, taken: 0, kills: k, alive: true }), fin = (win, hist) => { newMatch(); S.hist = hist; S.stats = hist.map(() => ({ round: 1, winner: 'a', seconds: 5, rows: [row(id, 'a', 100.4, 2), row(id, 'e', 999, 9), row('ice', 'a', 7, 1)] })); const g0 = profile.gold; const w = rentCount(win); return profile.gold - g0; };
      rentGo(id, 0); r.g0 = fin(false, []); idle(); r.n0 = profile.rent.cur.n; r.g1 = fin(true, ['A', 'A']); idle(); r.c1 = { ...profile.rent.cur }; r.g2 = fin(true, ['A']); idle(); r.g3 = fin(false, ['E']); idle(); r.c2 = { ...profile.rent.cur };
      const t = profile.rent.cur; newMatch(); S.hist = ['A']; S.stats = []; endMatch(true, ''); r.em = profile.rent.cur.n; idle();
      newMatch({ arc: { kind: 'mirror' }, decks: () => ({ a: profile.deck.slice(), e: profile.deck.slice() }) }); S.hist = ['A']; endMatch(true, ''); r.arc = profile.rent.cur.n; idle();
      newMatch(); profile.live.hist = ['E']; const L = JSON.parse(JSON.stringify(profile.live)); idle(); profile.live = L; rentTick(); ST.off += 400000; rentTick(); r.wait = !!profile.rent.cur; liveForfeit(); r.ff = [profile.rent.cur.n, profile.rent.cur.w]; idle(); rentTick();
      r.end = profile.rent.cur === null && profile.rent.rc && profile.rent.rc.id === id && profile.rent.al[id] > 0 && profile.rent.rc.pu === false; r.rcn = profile.rent.rc.n; r.sv = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /profile.*ai/.test(k)))).rent.cur;
      fresh(); rentGo(id, 0); ST.off += 100000; rentTick(); r.early = !!profile.rent.cur; ST.off += 300000; rentTick(); r.zero = profile.rent.cur === null && profile.rent.rc === null && !profile.rent.al[id];
      fresh(); rentGo(id, 0); profile.rent.cur.t0 = tNow() + 9e6; rentTick(); r.fut = profile.rent.cur === null; return r; })()`);
    ok(e.g0 === 0 && e.n0 === 0, '한 라운드도 안 치른 판은 안 셈'); ok(e.g1 === 1000 && e.g2 === 0 && e.g3 === 0, '첫 승 골드 1,000 은 한 번'); ok(e.c1.n === 1 && e.c1.w === 1 && e.c1.dm === 200 && e.c1.kl === 4, '피해 · 처치는 내 쪽 그 지후만 ' + JSON.stringify(e.c1)); ok(e.c2.n === 3 && e.c2.w === 2, '3전 2승');
    ok(e.em === 4 && e.arc === 4, '일반전이 끝나면 저절로 셈 · 아케이드는 안 셈'); ok(e.wait && e.ff.join() === '5,3', '나간 판은 정산 뒤에 반납 · 패배로 셈 ' + e.ff); ok(e.end && e.rcn === 5 && e.sv === null, '반납 영수증 · 앨범 · 바로 저장'); ok(e.early && e.zero, '5분 전에는 그대로 · 0판이면 영수증 없음'); ok(e.fut, '미래 시각의 대여도 끝남');
  },
  async pickup(g) {
    await g.js(PREP + `; at('2027-01-08T19:00:00+09:00'); profile.live = null; window.idP = r => pubIds().find(id => CHARS[id].rarity === r && id !== puToday()); window.ret = (id, n = 1, k = 'w1') => { const R = profile.rent; R.cur = { id, rk: 1, own: false, n, w: 0, dm: 0, kl: 0, fw: 0, i: 0, t0: 0, k }; rentEnd(); return !!R.pu && R.pu.id === id && R.rc && R.rc.pu; }; window.rate = (id, m, n) => { let h = 0; for (let i = 0; i < m; i++) { profile.rent = rentNorm(null); if (ret(id, n)) h++; } return h / m; }; window.puOn = id => { profile.rent = rentNorm(null); profile.rent.pu = { id, t0: tNow(), n: 0 }; profile.puLost = false; }; 0`);
    const a = await g.js(`(() => { const sv = save; save = () => {}; try { const r = { leg: rate(idP('legend'), 3000), epic: rate(idP('epic'), 3000), rare: rate(idP('rare'), 300), com: rate(idP('common'), 300), zero: rate(idP('legend'), 300, 0), td: rate(puToday(), 300) };
      const t0 = PU_NEW.t0; PU_NEW.t0 = tNow() - 1000; r.nw = rate(PU_NEW.ids.find(x => x !== puToday()), 300); r.nwe = rate(PU_NEW.ep[0], 300); PU_NEW.t0 = t0; const s0 = PU_SP.t0; PU_SP.t0 = tNow() - 1000; r.sp = rate(PU_SP.id, 300); PU_SP.t0 = s0;
      let two = 0; for (let i = 0; i < 300; i++) { profile.rent = rentNorm(null); profile.rent.pk = 'w1'; if (ret(idP('legend'))) two++; } r.two = two; let nx = 0; for (let i = 0; i < 300; i++) { profile.rent = rentNorm(null); profile.rent.pk = 'w1'; if (ret(idP('legend'), 1, 'w8')) nx++; } r.nx = nx;
      const run = () => { const L = []; profile.rn.rent = 500; for (let i = 0; i < 40; i++) { profile.rent = rentNorm(null); L.push(ret(idP('legend')) ? 1 : 0); } return L.join(''); }; r.det = run() === run(); profile.rent = rentNorm(null); for (let i = 0; i < 500 && !ret(idP('legend')); i++) profile.rent.pk = ''; r.pk = profile.rent.pk; r.on = rentPuId() === idP('legend'); return r; } finally { save = sv; } })()`);
    ok(a.leg > 0.17 && a.leg < 0.23 && a.epic > 0.17 && a.epic < 0.23, `반납하면 20% (전설 ${(a.leg * 100).toFixed(1)} · 영웅 ${(a.epic * 100).toFixed(1)}%)`); ok(a.rare === 0 && a.com === 0 && a.zero === 0, '희귀 · 일반 · 0판은 안 뜸'); ok(a.td === 0 && a.nw === 0 && a.nwe === 0 && a.sp === 0, '이미 픽업 중인 지후는 안 뜸');
    ok(a.two === 0 && a.nx > 0 && a.pk === 'w1', '한 번 열릴 때 1번 · 다음 열림에는 다시'); ok(a.det, '같은 기록이면 같은 결과'); ok(a.on, '뜨면 바로 켜짐');
    const b = await g.js(`(() => { const L = idP('legend'), E = idP('epic'), r = {}, ro = (k, n, rar, id) => { let t = 0, h = 0; for (let i = 0; i < n; i++) { const x = puRoll(k); if (CHARS[x].rarity === rar) { t++; if (x === id) h++; } } return [h / t, t]; };
      const G = CFG.GACHA; CFG.GACHA = [['legend', 50], ['epic', 50]]; try { puOn(L); r.leg = ro('rt', 6000, 'legend', L); puOn(E); profile.puLost = true; r.ep = ro('rt', 6000, 'epic', E); r.lost = profile.puLost; profile.puLost = false; ro('rt', 300, 'epic', E); r.lost0 = profile.puLost;
        const seq = () => { const q = mulberry32(5); profile.puLost = false; return Array.from({ length: 200 }, () => puRoll('td', q)).join(); }; profile.rent = rentNorm(null); const s1 = seq(); puOn(L); r.td = seq() === s1; } finally { CFG.GACHA = G; }
      puOn(L); r.left = rentPuLeft(); r.mile = MILE().some(x => x[0] === 'pu:' + L); r.t1 = puOk('rt'); const t = ST.off; ST.off = t + 86399000; r.t2 = puOk('rt'); ST.off = t + 86400001; r.t3 = puOk('rt') || rentPuId(); ST.off = t; profile.rent.pu.n = 30; r.t4 = puOk('rt'); profile.rent.pu = null; r.t5 = puOk('rt'); return r; })()`);
    ok(b.leg[0] > 0.72 && b.leg[0] < 0.78, `전설 특종 비율 ${(b.leg[0] * 100).toFixed(1)}%`); ok(b.ep[0] > 0.28 && b.ep[0] < 0.39, `영웅 특종 비율 ${(b.ep[0] * 100).toFixed(1)}%`); ok(b.lost === true && b.lost0 === false, '영웅 특종은 다음 전설 확정을 안 건드림'); ok(b.td, '오늘의 픽업 결과는 그대로'); ok(!b.mile, '마일리지 목록에 없음');
    ok(b.left === 30 && b.t1 && b.t2 && !b.t3 && !b.t4 && !b.t5, '24시간 · 30회');
    const c = await g.js(`(() => { const L = idP('legend'), r = {}, sn = () => [profile.dia, profile.pulls, profile.rent.pu.n].join(); let msg = ''; const bt = u2Toast; u2Toast = t => { msg = t; }; try { profile.dia = 50000; profile.p10f = { d: todayKey(), n: 99 }; puOn(L); profile.rent.pu.n = 21; const a0 = sn(); pull(10, false, false, 'rt'); pull(10, false, false, 'rt', true); r.block = sn() === a0; r.msg = msg;
      GR.again = 10; GR.pu = 'rt'; pull10Go('rt'); r.again = sn() === a0; const d0 = profile.dia; pull(1, false, false, 'rt', true); r.one = profile.dia === d0 - 100 && profile.rent.pu.n === 22; profile.rent.pu.n = 20; pull(10, false, false, 'rt', true); r.ten = profile.rent.pu.n === 30 && profile.dia === d0 - 1100; r.shut = puOk('rt'); } finally { u2Toast = bt; } return r; })()`);
    ok(c.block && c.again && /9회/.test(c.msg), '9회 남았을 때 10회는 다이아가 안 줄어듦 (' + c.msg + ')'); ok(c.one && c.ten && !c.shut, '1회 · 10회 뽑으면 횟수가 줄고 30회에 끝');
    const z = await g.js(`(() => { const L = idP('legend'), G = CFG.GACHA, r = {}, first = n0 => { let hit = 0; for (let i = 0; i < 12; i++) { puOn(L); profile.rent.pu.n = n0; profile.puLost = true; profile.dia = 5000; const s0 = profile.shards[L] | 0; pull(1, false, false, 'rt', true); if ((profile.shards[L] | 0) > s0) hit++; } return hit; };
      CFG.GACHA = [['legend', 100]]; try { r.a = first(0); r.z = first(29); puOn(L); profile.rent.pu.n = 20; profile.dia = 5000; const s0 = profile.shards[L] | 0; pull(10, false, false, 'rt', true); r.t = ((profile.shards[L] | 0) - s0) / 10; r.n = profile.rent.pu.n; } finally { CFG.GACHA = G; } return r; })()`);
    ok(z.a === 12 && z.z === 12 && z.t >= 5 && z.n === 30, `마지막 횟수도 픽업 확률 그대로 (${z.a} · ${z.z} / 12 · 마지막 10회 전설 10 중 ${z.t})`);
    const d = await g.js(`(() => { try { grClose(); } catch (e) {} const L = idP('legend'), E = idP('epic'), v = {}, r = {}, f = () => { UI2.st.u3ban = ''; return u3Recruit({}); }; puOn(L); let x = f(); r.b0 = x.banners[0].t; r.on = x.banners[0].on; r.n = x.title === CHARS[L].name; r.pv = x.pv === L; r.sub = x.sub; puOn(E); x = f(); r.en = x.title === CHARS[E].name && x.pv === E; r.es = x.sub; r.gp = gpBan({ pu: 'rt' }); profile.rent.pu = null; r.off = f().banners.some(b => b.t === '단독 특종 픽업'); return r; })()`);
    ok(d.b0 === '단독 특종 픽업' && d.on && d.n && d.pv && !d.off && d.gp === '단독 특종 픽업', '배너 맨 앞 · 꺼지면 없음'); ok(d.en && /33%/.test(d.es) && /66\.6%/.test(d.sub) && /30회/.test(d.sub), `배너 글 (${d.sub} / ${d.es})`);
    const e = await g.js(`(() => { profile.rent = rentNorm(null); profile.titles = []; const I = pubIds(), put = n => { profile.rent.al = Object.fromEntries(I.slice(0, n).map(id => [id, 1])); }, r = {}; const T = i => { const d = profile.dia, x = rentAlTake(i); return [!!x, profile.dia - d].join(); };
      put(4); r.a = T(0); put(5); r.n = rentAlN(); r.b = T(0); r.c = T(0); r.d = T(1); put(15); r.e = T(1); put(30); r.f = T(2); r.t = hasTitle('regular'); r.g = T(3); return r; })()`);
    ok(e.a === 'false,0' && e.b === 'true,200' && e.c === 'false,0' && e.d === 'false,0' && e.n === 5, '앨범 5종 ◆200 한 번'); ok(e.e === 'true,500' && e.f === 'true,1000' && e.t && e.g === 'false,0', '15종 ◆500 · 30종 ◆1,000 과 칭호 단골손님');
    const h = await g.js(`(() => { profile.titles = []; const x = titleListHtml(); profile.titles = ['regular']; const y = titleListHtml(); profile.titles = []; return { x: String(x).includes('단골손님'), y: String(y).includes('단골손님'), b: BOT_NO.has('regular') }; })()`);
    ok(!h.x && h.y && h.b, '대여소가 열리기 전에는 칭호가 목록 · 봇에게 안 보임');
  },
};

(async () => { const g = await aiOpen({}); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 100);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
