// 암시장 룬 경매장 규칙 시험 · node tools/aitest/auc-test.js [coin] [draw] [settle] (없으면 모두)
// AI 시험 모드 (?ai=1&bmk=1) · 서버와 닿는 AUCN 은 가짜로 바꿔 끼운다 · 실서버와 상관없음
const { aiOpen } = require('./ai.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const PREP = `(() => { window.day = n => { ST.off = Date.parse('2027-01-04T12:00:00+09:00') /* 월요일 */ + n * 86400000 - Date.now(); ST.ok = true; ST.at = Date.now(); ST.pat = performance.now(); }; day(0); profile.tro = rkTro(10); troSync(); S.hist = [1]; S.quit = false; profile.bmk = bmkNorm(null); })()`;
const RN = `window.rn = (id, g, lk) => ({ id, g, sj: 0, ln: [[0, 1]], ex: null, lk: lk ? 1 : 0 });`;

const T = {
  async coin(g) {
    const r = await g.js(`(() => { ${RN} const r = { on: bmkOn() }, B = () => profile.bmk, R = profile.rune; r.days = [1, 0, 1, 1, 1, 1, 1].map(w => aucEarn(!!w)).join(); r.c = B().c; day(1); r.next = aucEarn(true);
      S.quit = true; r.quit = aucEarn(true); S.quit = false; S.hist = []; r.hist = aucEarn(true); S.hist = [1]; ST.ok = false; r.off = aucEarn(true); day(2); B().c = 99; r.top = aucEarn(true); r.cap = B().c; B().c = 130; r.over = aucEarn(true); r.overC = B().c;
      R.inv = [rn(1, 3), rn(2, 3), rn(3, 3), rn(4, 3, 1), rn(5, 4)]; R.nid = 6; R.bd = [3, 0, 0, 0, 0]; B().c = 95; r.full = aucSellRune(1); B().c = 0; r.eq = aucSellRune(3); r.lk = aucSellRune(4); r.myth = aucSellRune(5); r.no = aucSellRune(99);
      r.sell = aucSellRune(1); r.gone = !R.inv.some(x => x.id === 1); r.plus = B().c; r.again = aucSellRune(2); day(6); r.sun = aucSellRune(2).why; day(7); r.mon = aucSellRune(2).ok;
      r.norm = [null, 5, { c: -3, bid: 'x', win: 7, rs: [] }].map(x => JSON.stringify(bmkNorm(x))); const k = bmkNorm({ bid: { day: 5, v: 20, u: 'U' }, win: [{ day: 5, v: 20 }, { day: 'x' }], c: 120 }); r.keep = k.bid.v === 20 && k.bid.u === 'U' && k.win.length === 1 && k.c === 120;
      r.iv = ivData({ bmk: { c: 33 } }).cur.find(x => x[0] === '지후코인'); return r; })()`);
    ok(r.on, '개발 주소에서 켜짐'); ok(r.days === '2,1,2,2,2,1,0' && r.c === 10, '승 2 · 패 1 · 하루 10 에서 멈춤 ' + r.days); ok(r.next === 2, '다음 날 다시 번다');
    ok(r.quit === 0 && r.hist === 0 && r.off === 0, '포기한 판 · 안 싸운 판 · 서버 시각을 모를 때는 없다'); ok(r.top === 1 && r.cap === 100 && r.over === 0 && r.overC === 130, '벌어서는 100 을 넘지 않고, 넘어 있던 것은 깎지 않는다');
    ok(r.eq.why === 'no' && r.lk.why === 'no' && r.myth.why === 'no' && r.no.why === 'no' && r.full.why === 'full', '낀 룬 · 잠근 룬 · 신화 · 한도 거절');
    ok(r.sell.ok && r.gone && r.plus === 10 && r.again.why === 'week' && r.sun === 'week' && r.mon, '전설 룬 하나 → 10, 일요일까지 거절, 월요일에 다시');
    ok(r.norm[0] === r.norm[1] && r.norm[0] === r.norm[2] && r.keep, '망가진 칸만 버린다'); ok(r.iv && r.iv[1] === 33, '운영자 인벤토리');
  },
  async cache(g) { /* 끊겼을 때 getDocs · getDoc 은 실패하지 않고 받아 둔 것 (빈 목록) 을 준다 → 서버에서만 읽어야 한다 */
    const r = await g.js(`(async () => { const go = AUCN.go, no = async () => { throw new Error('unavailable'); }, r = {}; AUCN.go = async () => ({ collection() {}, doc() {}, query() {}, where() {}, getDocs: async () => [], getDoc: async () => ({ exists: () => false }), getDocsFromServer: no, getDocFromServer: no });
      try { day(1); profile.bmk = bmkNorm({ c: 0, bid: { day: stDay() - 1, v: 100, u: 'ME' } }); r.res = await aucSettle(); r.bid = !!profile.bmk.bid; r.c = profile.bmk.c; r.mine = await AUCN.mine(stDay()).then(() => 'ok', () => 'err'); } finally { AUCN.go = go; } return r; })()`);
    ok(r.res === null && r.bid && r.c === 0, '끊긴 동안에는 정산하지 않고 입찰을 지킨다'); ok(r.mine === 'err', '내 입찰도 서버에서만 확인');
  },
  async clock(g) {
    const r = await g.js(`(async () => { const r = {}, D0 = Date.now; ${RN} day(0); profile.bmk = bmkNorm({ c: 50 }); profile.rune.inv = [rn(1, 3)]; Date.now = () => D0() + 3 * 86400000; try { r.v = [aucEarn(true), aucSellRune(1).why, (await aucBid(20)).why, profile.bmk.c].join(); } finally { Date.now = D0; } return r; })()`);
    ok(r.v === '0,time,time,50', '기기 시계를 돌리면 벌기 · 룬 팔기 · 입찰이 닫힌다 ' + r.v);
  },
  async draw(g) {
    const r = await g.js(`(() => { const D = 20820, J = x => JSON.stringify(x), rn0 = J(profile.rn), a = aucRune(D), r = { a: J(a), b: J(aucRune(D)), c: J(aucRune(D + 1)) }; r.rn = J(profile.rn) === rn0; r.ln = a.ln.length; r.want = RUNE.N[3];
      const w = runeNorm({ inv: [{ id: 1, ...a }] }).inv; r.ok = w.length === 1 && w[0].g === 3; r.npc = Array.from({ length: 365 }, (_, i) => aucNpc(D + i)).every(x => x.length === 4 && new Set(x.map(y => y.id)).size === 4 && x.every(y => CHARS[y.id] && Number.isInteger(y.v) && y.v >= 10 && y.v <= 40));
      const top = Math.max(...aucNpc(D).map(x => x.v)), b = (uid, v, at) => ({ uid, n: uid, v, at }); r.top = aucWinner(D, [b('A', 90, 1), b('B', 91, 9)]).uid; r.tie = aucWinner(D, [b('B', 90, 5), b('A', 90, 3)]).uid; r.tie2 = aucWinner(D, [b('B', 90, 5), b('A', 90, 5)]).uid; r.npcTie = aucWinner(D, [b('A', top, 1)]).uid; r.under = aucWinner(D, [b('A', top - 1, 1)]).uid; r.none = aucWinner(D, []).id; return r; })()`);
    ok(r.a === r.b && r.a !== r.c, '같은 날은 같은 룬, 다른 날은 다른 룬'); ok(r.rn, '내 추첨 순번이 그대로'); ok(r.ln === r.want && r.ok, `줄 ${r.ln}개이고 runeNorm 을 통과`); ok(r.npc, '365일 모두 지후 넷 · 10~40');
    ok(r.top === 'B' && r.tie === 'A' && r.tie2 === 'A' && r.npcTie === 'A' && !r.under && !!r.none, '최고가 · 먼저 낸 사람 · 유저 우선 · 유저가 없으면 지후');
  },
  async settle(g) {
    const r = await g.js(`(async () => { const r = {}, N0 = { ...AUCN }, U0 = myUid, P = () => profile.bmk; let docs = [], mode = 'ok', gate = null; const err = c => Object.assign(new Error(c), { code: c });
      const z = (c, n) => { day(n || 0); profile.bmk = bmkNorm({ c }); profile.rune.inv = []; profile.rune.nid = 1; profile.rune.ag = 3; docs = []; mode = 'ok'; };
      AUCN.uid = () => 'ME'; AUCN.put = async (day, v) => { if (mode === 'deny' || mode === 'noRule' || mode === 'mineFail') throw err('permission-denied'); if (mode === 'late') throw err('늦음'); if (mode === 'offline') throw err('offline'); docs.push({ uid: 'ME', day, n: '나', v, at: 5 }); if (mode === 'twice') throw err('permission-denied'); };
      AUCN.mine = async day => { if (mode === 'mineFail') throw err('늦음'); if (mode === 'noRule') throw err('permission-denied'); return docs.find(d => d.uid === 'ME' && d.day === day) || null; }; AUCN.list = async day => { if (gate) await gate; if (mode === 'listFail') throw err('x'); return docs.filter(d => d.day === day); };
      try { z(50); r.bad = [9, 101, 10.5, NaN].map(v => 0); for (const [i, v] of [9, 101, 10.5, NaN].entries()) r.bad[i] = (await aucBid(v)).why; r.poor = (await aucBid(60)).why; r.bid = await aucBid(30); r.coin = P().c; r.two = (await aucBid(30)).why; r.early = await aucSettle();
        z(50); { const [a, b] = await Promise.all([aucBid(20), aucBid(20)]); r.dbl = [a.ok, b.why, P().c, docs.length].join(); }
        z(50); mode = 'deny'; r.deny = (await aucBid(30)).why; r.denyC = P().c; r.denyBid = P().bid; mode = 'noRule'; r.noRule = (await aucBid(30)).why + P().c; mode = 'offline'; r.offl = (await aucBid(30)).why + P().c; mode = 'twice'; r.twice = (await aucBid(30)).ok; r.twiceC = P().c;
        z(50); mode = 'mineFail'; r.mf = (await aucBid(30)).ok + ',' + P().c;
        z(50); mode = 'late'; r.late = (await aucBid(30)).ok; r.lateC = P().c; day(1); r.lateRes = await aucSettle(); r.lateAfter = P().c;
        z(50); await aucBid(30); docs.push({ uid: 'X', day: stDay(), n: '남', v: 99, at: 1 }); day(1); mode = 'listFail'; r.lf = await aucSettle(); r.lfBid = !!P().bid; mode = 'ok'; r.lose = await aucSettle(); r.loseC = P().c; r.rs = P().rs && P().rs.win === false && P().rs.top.n === '남';
        z(50); await aucBid(50); day(9); { let go; gate = new Promise(f => { go = f; }); const a = aucSettle(), b = aucSettle(); go(); const [x, y] = await Promise.all([a, b]); gate = null; r.won = (x || y).win; r.once = !(x && y); } r.wonC = P().c; r.runes = profile.rune.inv.length; r.same = JSON.stringify(profile.rune.inv[0].ln) === JSON.stringify(aucRune(stDay() - 9).ln); r.again = await aucSettle();
        z(50); await aucBid(50); day(1); const fill = Array.from({ length: RUNE.INV }, (_, i) => ({ id: i + 1, g: 0, sj: 0, ln: [[0, 1]], ex: null, lk: 0 })); profile.rune.inv = fill.slice(); profile.rune.nid = 500; const du = profile.rune.du; await aucSettle(); r.wait = P().win.length; r.fullN = aucClaim(); r.dust = profile.rune.du === du; profile.rune.inv.pop(); r.room = aucClaim(); r.left = P().win.length;
        z(50); await aucBid(30); docs = []; P().c = 90; day(1); await aucSettle(); r.over = P().c;
        z(50); await aucBid(50); AUCN.uid = () => 'NEW'; day(1); r.join = (await aucSettle()).win; AUCN.uid = () => 'ME'; z(50); await aucBid(20); day(1); r.nextBid = (await aucBid(10)).ok; r.nextDay = P().bid && P().bid.day === stDay();
        z(50); ST.ok = false; r.time = (await aucBid(20)).why + P().c;
      } finally { Object.assign(AUCN, N0); } return r; })()`);
    ok(r.bad.join() === 'bad,bad,bad,bad' && r.poor === 'coin' && r.time === 'time50', '금액 · 잔액 · 시각 거절'); ok(r.bid.ok && r.coin === 20 && r.two === 'done', '30 을 내면 코인이 줄고 하루 한 번'); ok(r.dbl === 'true,done,30,1', '연타해도 한 번 ' + r.dbl);
    ok(r.deny === 'net' && r.denyC === 50 && !r.denyBid && r.offl === 'net50', '규칙 거절 · 접속 안 됨은 바로 환불'); ok(r.twice === true && r.twiceC === 20, '거절됐어도 내 입찰이 서버에 있으면 유지');
    ok(r.noRule === 'net50', '규칙을 게시하기 전이면 바로 환불 ' + r.noRule); ok(r.mf === 'true,20', '들어갔는지 모르면 남겨 둔다 ' + r.mf);
    ok(r.late && r.lateC === 20 && r.lateRes && !r.lateRes.win && r.lateAfter === 50, '시간 초과는 그대로 두었다가 문서가 없으면 전액 환불'); ok(r.early === null, '마감 전에는 정산하지 않는다');
    ok(r.lf === null && r.lfBid, '목록을 못 읽으면 입찰을 남겨 둔다'); ok(r.lose.win === false && r.loseC === 50 && r.rs, '지면 전액 환불 · 결과가 남음');
    ok(r.won && r.once && r.wonC === 0 && r.runes === 1 && r.same && r.again === null, '며칠 뒤에도 룬 하나 · 동시에 불러도 한 번만 (자동 분해를 켜도 안 갈림)');
    ok(r.wait === 1 && r.fullN === 0 && r.dust && r.room === 1 && r.left === 0, '가득 차면 기다렸다가 자리가 나면 받는다'); ok(r.over === 120, '환불은 한도를 넘어도 전액'); ok(r.join, '그사이 가입해 uid 가 바뀌어도 낙찰'); ok(r.nextBid && r.nextDay, '어제 것을 정산하고 오늘 입찰');
  },
};
(async () => { const g = await aiOpen({ q: 'bmk=1&auc=1' }); for (let i = 0; i < 60 && !g.ready; i++) { await g.sleep(500); g.ready = await g.page('window.__aiReady === true').catch(() => false); } ok(g.ready, `로비까지 켜짐 (${g.loadMs}ms)`);
  for (const m of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(T)) { console.log('== ' + m); try { await g.js(PREP); await T[m](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); } }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 100);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
