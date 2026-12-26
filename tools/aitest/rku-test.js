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
  async draw(g) {
    const r = await g.js(`(async () => { ${PREP}; const G = grantChar, out = {}; let hits = []; grantChar = id => { hits.push(id); return G(id); };
      const run = async (k, ul, tro, f) => { rkAcc(ul, tro); hits = []; const x = await f(); const L = hits.concat(Array.isArray(x) ? x : []); return { n: L.length, max: Math.max(-1, ...L.map(ulRank)) }; };
      const g0 = CFG.GACHA, HI = [['legend', 50], ['epic', 50]], many = (k, n) => () => { for (let i = 0; i < n; i++) { profile.items[k] = 1; useItem(k, true); } };
      const W = {
        '상시 모집': () => { CFG.GACHA = HI; try { for (let i = 0; i < 30; i++) { profile.dia = 5000; pull(10, false, false, false, true); } } finally { CFG.GACHA = g0; } },
        '천장': () => { for (let i = 0; i < 60; i++) { profile.pity = CFG.PITY; profile.dia = 5000; pull(1, false, false, false, true); } },
        '오늘의 픽업': () => { CFG.GACHA = HI; try { for (let i = 0; i < 30; i++) { profile.dia = 5000; pull(10, false, false, 'td', true); } } finally { CFG.GACHA = g0; } },
        '상급 상자': many('boxHigh', 60), '중급 상자': many('boxMid', 60), '임테기': many('testKit', 150), '고급 임테기': many('kitPro', 150), '랜덤 전설 모집권': many('legendRand', 80), '랜덤 영웅 모집권': many('epicTicket', 80),
        '임테기 한번에': () => { profile.items.kitPro = 100; useKitAll('kitPro'); },
        '열쇠 상자': () => { profile.keys = DF.BOX * 900; keyBox(900); },
        '탑 상자': () => { const v = []; for (let i = 0; i < 40; i++) { towerGrant({ item: 'boxHigh' }, v); towerGrant({ legend: 1 }, v); } },
        '우편': () => { claimMail({ id: 'x', title: 't', claimed: false, rewards: [{ kind: 'legendChar', amount: 80 }, { kind: 'epicChar', amount: 80 }] }); },
        '메인 퀘스트': () => { const i = MQ.findIndex(q => q.rw.epic); for (let k = 0; k < 40; k++) { profile.mq = { i, n: MQ[i].need, done: true, day: todayKey() }; mqClaim(); } },
        '상점 매물': () => { const L = []; for (let i = 0; i < 120; i++) shopOffers('t' + i).forEach(o => { if (o.charId) L.push(o.charId); }); return L; },
        '지후 패키지': () => { for (let i = 0; i < 60; i++) packOpen({ k: 'lite', name: 'x', dia: 0, roll: () => ['legend', 'epic', 'epic'] }); },
        '디펜스 보상': () => { profile.dfBest = 999; for (let k = 0; k < 40; k++) { profile.dfRw2 = []; DF_RW.filter(x => x[1].rand).forEach(x => dfRwClaim(x[0], true)); } },
        '이벤트 전설': () => { evGive({ legend: 80 }); },
      };
      for (const k in W) { try { out[k] = await run(k, 0, 10, W[k]); out[k].old = (await run(k, 1, 10, W[k])).max; } catch (e) { out[k] = { n: 0, max: 'err ' + e.message }; } }
      grantChar = G; rkAcc(0, 10); profile.items.legendPick = 1; useItem('legendPick'); const pick = [...document.querySelectorAll('#pickGrid [data-pick]')].map(b => b.dataset.pick); closeModal('pickModal');
      rkAcc(0, 10); ST.off = Date.parse('2027-01-08T19:00:00+09:00') - Date.now(); ST.ok = true; const can = rentCan('nuke'); ST.off = Date.parse('2026-12-26T12:00:00+09:00') - Date.now(); const nw = puNew().concat(puGrpE('nw')).map(ulRank), rent = rnList().map(ulRank).concat(rentPicks().map(ulRank)), see0 = { nuke: seeId('nuke'), lament: seeId('lament') }, list = u2Sorted(), lt = limTxt('nuke');
      G('gift'); return { out, pick: [pick.length, Math.max(...pick.map(ulRank)), ulPool('legend').length], nw, rent: Math.max(...rent), see0, list: Math.max(...list.map(ulRank)), listN: list.filter(i => !isLim(i)).length, gift: { rank: ulRank('gift'), see: seeId('gift'), list: u2Sorted().includes('gift'), own: owned('gift') }, can, lt }; })()`);
    for (const k in r.out) ok(r.out[k].max <= 2 && r.out[k].max >= 0 && r.out[k].n > 0 && r.out[k].old > 2, `${k}: 열린 지후만 (${JSON.stringify(r.out[k])})`);
    ok(r.pick[0] === r.pick[2] && r.pick[1] <= 2, `선택 전설 모집권 창에는 열린 전설만 (${r.pick})`);
    ok(r.nw.every(x => x <= 2) && r.rent <= 2 && r.can === 'lim', `신규 픽업 · 대여소 (${JSON.stringify([r.nw, r.rent, r.can])})`);
    ok(r.see0.nuke === false && r.see0.lament === true && r.list <= 2 && r.listN === 66, `안 열린 지후는 목록에서 숨김 (${r.listN})`);
    ok(r.gift.rank === 6 && r.gift.see && r.gift.list && r.gift.own, '가진 잠긴 지후 (선물) 는 목록에 보임');
    ok(r.lt === '랭크 8', `안 열린 지후 글 (${r.lt})`);
    const bad = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8').split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /grantChar\(/.test(l) && /byRarity\(|pubIds\(/.test(l) && !/ulOk/.test(l)).map(x => x[0]);
    ok(bad.length === 0, `byRarity 로 바로 뽑아 주는 줄이 남지 않음 (${bad})`);
  },
};

(async () => { const g = await aiOpen({ q: mode === 'tut' ? '' : 'rku=1' }); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
