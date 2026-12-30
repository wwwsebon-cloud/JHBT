// 암시장 규칙 시험 (환전소 · 대장장이) · node tools/aitest/bmk-test.js [price] [stock] [smith] (여럿이면 크롬 하나에서 이어서 · 없으면 모두)
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// 시각은 서버 시각 보정값 (ST.off) 으로 옮긴다 · 칸 가운데로
const AT = `window.at = k => { ST.off = BMK.T0 + (k + 0.5) * BMK.SLOT - Date.now(); ST.ok = true; ST.at = Date.now(); ST.pat = performance.now(); };`;

const T = {
  async price(g) {
    const r = await g.js(`(() => { ${AT} const P = []; for (let k = 0; k <= 60000; k++) P.push([bmkPx(k), bmkDead(k)]);
      const off = ST.off, sl = d => { ST.off = BMK.T0 + d - Date.now(); return bmkSlot(); }, S = [sl(-86400000), sl(1000), sl(600001000), sl(9e12)]; ST.off = off;
      return { a: P[0][0], lo: Math.min(...P.map(x => x[0])), nan: P.some(x => !isFinite(x[0])), dead: P.filter(x => x[1]).length, S,
        badDead: P.some(x => x[1] && (x[1] >= 20 || x[0] !== 100)), again: bmkPx(777) === P[777][0], neg: bmkPx(-5),
        norm: [null, 7, { st: 'x', d: -1, n: 'a' }, { st: [{ k: 1, d: 60 }, { k: -1, d: 5 }, null] }].map(x => JSON.stringify(bmkNorm(x))), prof: !!profile.bmk && Array.isArray(profile.bmk.st), on: bmkOn() }; })()`);
    ok(r.a === 100 && r.neg === 100, '첫 칸과 음수 칸은 100');
    ok(r.lo >= 20 && !r.nan, '시세는 늘 20 이상의 숫자');
    ok(r.dead > 0 && !r.badDead, `상장폐지 칸은 20 미만을 남기고 100 에서 다시 시작 (${r.dead}번)`);
    ok(r.again, '몇 번을 물어도 같은 값');
    ok(r.S.join() === '0,0,1000,600000', '시작 전은 0칸 · 먼 미래는 멈춤 ' + r.S);
    ok(r.norm[1] === r.norm[0] && r.norm[2] === r.norm[0] && JSON.parse(r.norm[0]).st.length === 0, '망가진 저장본은 빈 상태');
    ok(JSON.parse(r.norm[3]).st.length === 1, '망가진 줄만 버린다');
    ok(r.prof && r.on === false, '프로필에 칸이 있고 공개 스위치는 꺼져 있음');
  },
  async stock(g) {
    const r = await g.js(`(() => { ${AT} const r = {}, B = () => profile.bmk, z = (dia, k) => { profile.bmk = bmkNorm(null); profile.dia = dia; profile.gold = 0; at(k); };
      r.g60 = bmkGold(60, 100, 100); r.g250 = bmkGold(60, 100, 250); r.g40 = bmkGold(60, 100, 40);
      z(1000, 5); r.buy = bmkBuy(300); r.dia = profile.dia; r.left = bmkLeft(); r.over = bmkBuy(210); r.odd = [5, 0, -10, 10.5, NaN, '10'].map(d => bmkBuy(d).why).join(); r.same = bmkSell(); r.sg = profile.gold; r.twice = bmkSell(); r.tg = profile.gold;
      at(5 + 144); r.next = bmkLeft(); z(100, 5); r.poor = bmkBuy(200);
      z(1000, 5); bmkBuy(100); bmkBuy(50); r.rows = B().st.length; B().st = Array.from({ length: 200 }, (_, i) => ({ k: i + 1, d: 10 })); at(300); r.full = bmkBuy(10); r.fullDia = profile.dia;
      let D = 1; while (!bmkDead(D)) D++; z(1000, D - 3); bmkBuy(300); at(D + 400); r.want = bmkGold(300, bmkPx(D - 3), bmkDead(D)); r.dead = bmkSettle(); r.dg = profile.gold; r.dead2 = bmkSettle(); r.dg2 = profile.gold;
      z(1000, D); bmkBuy(60); r.onDead = bmkSell(); z(1000, D - 1); bmkBuy(60); at(D + 1); r.sellDead = bmkSell();
      z(1000, 5); bmkBuy(60); ST.ok = false; const d0 = profile.dia; r.off = [bmkBuy(10).why, bmkSell().why, bmkSettle().length].join(); r.offSame = profile.dia === d0 && profile.gold === 0 && B().st.length === 1;
      z(1000, 5); bmkBuy(60); ST.at = 0; r.hid = [bmkBuy(10).why, bmkSell().why, bmkSettle().length].join(); at(5); { const D0 = Date.now; Date.now = () => D0() + 3 * 86400000; try { r.clk = [bmkBuy(10).why, bmkSell().why, bmkSettle().length].join(); } finally { Date.now = D0; } } r.back = bmkSell().ok;
      z(1000, D - 1); bmkBuy(60); at(D + 1); r.buyDead = bmkBuy(10); z(1000, 5); B().st = [{ k: 999999, d: 60 }]; r.future = bmkSell(); r.cheat = JSON.stringify(profile.cheat || {}); return r; })()`);
    ok(r.g60 === 1000 && r.g250 === 2500 && r.g40 === 400, '◆60 → 1,000 / 2,500 / 400');
    ok(r.buy.ok && r.dia === 700 && r.left === 200, '◆300 을 사면 다이아가 줄고 오늘 200 남음');
    ok(r.over.why === 'day' && r.odd === 'bad,bad,bad,bad,bad,bad' && r.poor.why === 'dia', '한도 · 단위 · 잔액 거절');
    ok(r.next === 500, '다음 날 한도가 돌아옴');
    ok(r.same.gold === 5000 && r.sg === 5000 && r.same.rate === 1 && r.same.dia === 300 && r.twice.why === 'none' && r.tg === 5000, '같은 칸에 팔면 본전 · 두 번은 못 판다');
    ok(r.rows === 1 && r.full.why === 'full' && r.fullDia === 850, '같은 칸은 한 줄 · 200줄이면 거절');
    ok(r.dead.length === 1 && r.dead[0].gold === r.want && r.dg === r.want && r.dead2.length === 0 && r.dg2 === r.want, '비운 사이 상장폐지는 그때 값으로 한 번만');
    ok(r.onDead.ok && r.onDead.gold === 1000, '상장폐지된 바로 그 칸에 사면 새 시세 100 으로 산 것');
    ok(!r.sellDead.ok && r.sellDead.why === 'none' && r.sellDead.dead.length === 1, '팔기를 눌렀는데 이미 상장폐지였으면 알려 준다');
    ok(r.off === 'time,time,0' && r.offSame, '서버 시각을 모르면 거절하고 재화는 그대로');
    ok(r.hid === 'time,time,0' && r.clk === 'time,time,0' && r.back, '화면을 숨겼다 왔거나 기기 시계를 3일 돌리면 닫힌다 ' + r.clk);
    ok(r.buyDead.ok && r.buyDead.dead.length === 1, '사는 순간 정산된 상장폐지도 알려 준다');
    ok(r.future.ok && r.future.gold === 1000, '저장된 칸이 미래면 지금 칸으로 본다');
  },
  async smith(g) {
    const r = await g.js(`(() => { const r = {}, I = profile.items, n = k => I[k] | 0, tbl = [0, 0, 0, 0]; for (const need of [2, 3]) for (let m = 0; m < 32; m++) tbl[smithRes(need, [0, 1, 2, 3, 4].filter(i => m >> i & 1).length)]++; r.tbl = tbl;
      Object.assign(I, { glowEpic: 266, glowLegend: 29, glowRare: 0, glowCommon: 5 }); const rn = JSON.stringify(profile.rn); r.one = smithGo('epic', 'up'); r.epic = n('glowEpic'); r.legend = n('glowLegend'); r.first = JSON.stringify(r.one);
      profile.rn = JSON.parse(rn); Object.assign(I, { glowEpic: 266, glowLegend: 29 }); r.replay = JSON.stringify(smithGo('epic', 'up'));
      profile.rn = JSON.parse(rn); Object.assign(I, { glowEpic: 266, glowLegend: 29 }); smithGo('legend', 'down'); I.glowEpic = 266; r.lane = JSON.stringify(smithGo('epic', 'up'));
      r.few = smithGo('common', 'up'); r.top = smithGo('legend', 'up'); r.low = smithGo('common', 'down'); r.odd = smithGo('__proto__', 'up'); r.dir = smithGo('epic', 'side'); r.keep = n('glowCommon');
      const sv = saveNow; let sum = 0; try { saveNow = () => {}; } catch (e) {} for (let i = 0; i < 3000; i++) { I.glowEpic = 60; sum += smithGo('epic', 'up').n; } r.avg = sum / 3000; try { saveNow = sv; } catch (e) {}
      I.glowLegend = 10; I.glowEpic = 0; const d = smithGo('legend', 'down'); r.down = d.ok && n('glowLegend') === 0 && n('glowEpic') === d.n && [40, 20, 14, 8][d.res] === d.n; r.iv = ivData({ bmk: { st: [{ k: 1, d: 60 }, { k: 2, d: 40 }] } }).cur.find(x => x[0] === '주식 (다이아)'); r.iv0 = !!ivData({}).cur; return r; })()`);
    ok(r.tbl.join() === '7,35,15,7', '64가지 경우가 7 · 35 · 15 · 7');
    ok(r.one.ok && r.epic === 206 && r.legend === 29 + r.one.n, '영웅 60개를 쓰고 결과만큼 전설이 는다');
    ok([7, 5, 4, 3][r.one.res] === r.one.n && r.one.coins.length === 5 && r.one.coins.every(c => c === 0 || c === 1) && [2, 3].includes(r.one.need) && r.one.to === 'legend', '동전과 받는 개수가 맞는다');
    ok(r.few.why === 'none' && r.top.why === 'bad' && r.low.why === 'bad' && r.odd.why === 'bad' && r.dir.why === 'bad' && r.keep === 5, '모자람 · 전설 올리기 · 일반 내리기 거절');
    ok(r.replay === r.first, '기록을 되돌려 다시 해도 같은 결과');
    ok(r.lane === r.first, '싼 변환으로 나쁜 차례를 넘길 수 없다 (갈래마다 순번이 따로)');
    ok(Math.abs(r.avg - 4.77) < 0.15, `3,000번 평균 ${r.avg.toFixed(2)}`);
    ok(r.down, '전설 10개를 영웅으로 내림');
    ok(r.iv && r.iv[1] === 100 && r.iv0, '운영자 인벤토리에 산 주식 합계');
  },
};
(async () => { const g = await aiOpen(); for (let i = 0; i < 60 && !g.ready; i++) { await g.sleep(500); g.ready = await g.page('window.__aiReady === true').catch(() => false); } ok(g.ready, `로비까지 켜짐 (${g.loadMs}ms)`);
  for (const m of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(T)) { console.log('== ' + m); try { await T[m](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); } }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 100);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
