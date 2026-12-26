// 랭크 해금 · 랭크업 보상 시험 · node tools/aitest/rku-test.js <tut|table|draw|gift|gate|pick>
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · tut 말고는 스위치를 켠 주소 (rku=1)
const fs = require('fs'), path = require('path');
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'table';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// 새 계정 · 기존 계정을 흉내 낸다: rkAcc(ul, 트로피) → 기본 지후만 가진 기록
const PREP = `(() => { window.rkAcc = (ul, tro) => { profile.owned = Object.fromEntries(STARTERS().map(i => [i, 1])); profile.shards = {}; profile.deck = STARTERS().slice(0, 5); profile.ul = ul; profile.rkr = undefined; profile.ulp = undefined; profile.tro = tro; troSync(); profile.items = {}; profile.mail = []; }; gpShow = () => {}; showReveal = () => {}; })()`;

const T = {
  async tut(g) {
    const r = await g.js(`(() => { ${PREP}; const R = i => CHARS[i].rarity, leg = new Set(), ep = new Set(), ra = new Set(), out = new Set(), shape = new Set(); let dup = 0, last = true, n = 0, comN = new Set();
      for (let k = 0; k < 300; k++) { rkAcc(undefined, 0); TUT.wantPull = true; TUT.pull(true); const L = gachaLast.map(x => x.id); n = L.length; comN.add(L.length);
        const c = L.filter(i => R(i) === 'common'), x = L.filter(i => R(i) !== 'common'), sl = x.filter(i => i === 'slot'), rr = x.filter(i => R(i) === 'rare' && i !== 'slot'), e = x.filter(i => R(i) === 'epic'), l = x.filter(i => R(i) === 'legend');
        shape.add('일반' + c.length + ' 슬롯' + sl.length + ' 희귀' + rr.length + ' 영웅' + e.length + ' 전설' + l.length); if (new Set(x).size !== x.length) dup++; if (R(L[L.length - 1]) !== 'legend' || TUT.legend !== L[L.length - 1]) last = false;
        l.forEach(i => leg.add(i)); e.forEach(i => ep.add(i)); rr.forEach(i => ra.add(i)); }
      return { n, shape: [...shape], dup, last, leg: [...leg].sort(), ep: [...ep].sort(), ra: [...ra].sort() }; })()`);
    const S = s => s.split(' ').sort().join();
    ok(r.n === 10 && r.shape.join() === '일반2 슬롯1 희귀4 영웅2 전설1', `구성 (${r.shape})`);
    ok(r.last, '전설은 마지막 카드 · TUT.legend 와 같음');
    ok(r.dup === 0, '일반 말고는 한 판 안에서 겹치지 않음');
    ok(r.leg.join() === S('berserk atom whirl devour bullet holy raincloud soulsteal spider bat star lurker'), `전설 12종 (${r.leg.length})`);
    ok(r.ep.join() === S('gun combo rifle laser rush bbgun sniper vampire cactus tank water dryice'), `영웅 12종 (${r.ep.length})`);
    ok(r.ra.join() === S('slime dice coin berserker radiation bow rain skul'), `희귀 8종 (${r.ra.length})`);
  },
  async table(g) {
    const r = await g.js(`(() => { ${PREP}; const ids = pubIds(), count = {}; ids.forEach(i => { const k = ulRank(i); count[k] = (count[k] || 0) + 1; });
      const N = o => { const p = normProfile(Object.assign(freshProfile(), o)); return p.ul; }, all = () => ['common', 'rare', 'epic', 'legend'].reduce((a, x) => a + ulPool(x).length, 0);
      const out = { count, noRole: ids.filter(i => ![0, 2, 3, 4, 5, 6, 8].includes(ulRank(i))), rk: Object.fromEntries(['lament', 'nuke', 'heal', 'slot', 'funcj', 'lock', 'gun'].map(i => [i, ulRank(i)])), lim: ulRank(Object.keys(CHARS).find(isLim)),
        newAcc: N({}), oldPull: N({ pulls: 3 }), oldWin: N({ wins: 1 }), oldTut: N({ tut: 1 }), kept0: N({ ul: 0, pulls: 30, wins: 5 }), kept1: N({ ul: 1 }), at: [] };
      rkAcc(0, 0); out.poolNew = all(); for (let k = 2; k <= 8; k++) { rkAcc(0, rkTro(k)); out.at.push(all()); } rkAcc(1, 0); out.poolOld = all(); return out; })()`);
    ok(JSON.stringify(r.count) === JSON.stringify({ 0: 46, 2: 20, 3: 27, 4: 18, 5: 21, 6: 27, 8: 15 }), `랭크마다 수 (${JSON.stringify(r.count)})`);
    ok(r.rk.lament === 2 && r.rk.nuke === 8 && r.rk.heal === 0 && r.rk.slot === 0 && r.rk.funcj === 8 && r.rk.lock === 5 && r.rk.gun === 0 && r.lim === 0, '대표 지후 · 한정은 0');
    ok(r.noRole.length === 0, '랭크가 안 정해진 지후 없음');
    ok(r.newAcc === 0 && r.oldPull === 1 && r.oldWin === 1 && r.oldTut === 1 && r.kept0 === 0 && r.kept1 === 1, 'normProfile: 새 기록 0 · 모집하거나 판을 하거나 튜토리얼을 한 기록 1 · 한 번 정한 값은 그대로');
    ok(r.poolNew === 46 && r.poolOld === 174, `랭크 1: 새 계정 46 · 기존 계정 174 (${r.poolNew} · ${r.poolOld})`);
    ok(r.at.join() === '66,93,111,132,159,159,174', `랭크 2~8 에서 열린 수 (${r.at})`);
    const o = await aiOpen({}); try { const x = await o.js(`(() => { ${PREP}; const p = normProfile(null), q = normProfile(Object.assign(freshProfile(), { pulls: 5 })); rkAcc(0, 0); return { key: 'ul' in p || 'ul' in q, n: ulPool('legend').length + ulPool('epic').length + ulPool('rare').length + ulPool('common').length }; })()`); ok(!x.key && x.n === 174, `스위치를 끄면 새 칸도 없고 모두 열림 (${JSON.stringify(x)})`); } finally { o.close(); }
  },
};

(async () => { const g = await aiOpen({ q: mode === 'tut' ? '' : 'rku=1' }); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
