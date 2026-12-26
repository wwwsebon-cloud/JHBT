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
};

(async () => { const g = await aiOpen({ q: mode === 'tut' ? '' : 'rku=1' }); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
