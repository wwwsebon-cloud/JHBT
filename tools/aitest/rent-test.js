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
      profile.rent = rentNorm({ cur: { ...c, t0: tNow() + 3600000 } }); r.fut = rentNow(); profile.enh = {}; profile.rent = rentNorm(null); rentGo(profile.deck[0], 0); r.d1 = rentCan(profile.deck[1]); profile.rent.cur = null; r.d2 = rentCan(profile.deck[1]); return r; })()`);
    ok(n.e && n.np, '망가진 기록은 빈 기록 · 새 프로필에도 있음'); ok(n.bad === null, '없는 지후의 대여는 지움'); const kp = JSON.parse(n.keep); ok(kp.cur.id === 'fire' && kp.cur.dm === 5 && Object.keys(kp.al).join() === 'fire' && kp.ids.join() === 'fire' && kp.ar.join() === '0', '저장하고 읽어도 같음');
    ok(n.fut === null, '시각이 미래인 대여는 끝난 것'); ok(n.d1 === 'busy' && n.d2 === 'day', '하루 1회');
  },
};

(async () => { const g = await aiOpen({}); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 100);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
