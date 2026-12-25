// 지후 대여소 · 온라인 필살기 시험 · node tools/aitest/rent-test.js <ult|rule|match|pickup>
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'rule';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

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
};

(async () => { const g = await aiOpen({}); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 100);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
