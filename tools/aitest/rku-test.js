// 랭크 해금 · 랭크업 보상 시험 · node tools/aitest/rku-test.js <tut|table|draw|gift|gate|show|lock|scene>
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · tut 말고는 스위치를 켠 주소 (rku=1)
const fs = require('fs'), path = require('path');
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'table';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// 새 계정 · 기존 계정을 흉내 낸다: rkAcc(ul, 트로피) → 기본 지후만 가진 기록
const PREP = `(() => { window.rkAcc = (ul, tro) => { profile.owned = Object.fromEntries(STARTERS().map(i => [i, 1])); profile.shards = {}; profile.deck = STARTERS().slice(0, 5); profile.ul = ul; delete profile.ro; profile.rkr = undefined; profile.tro = tro; troSync(); profile.items = {}; profile.mail = []; }; gpShow = () => {}; showReveal = () => {}; })()`;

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
      const out = { count, mv: 'levelup deathnote god frog taegeuk forge cyborg scythe titanium pan mercury kickr arcane syringe lantern chicken burner taxj scale necro mafia'.split(' ').map(ulRank), noRole: ids.filter(i => ![0, 2, 3, 4, 5, 6, 7].includes(ulRank(i))), rk: Object.fromEntries(['lament', 'nuke', 'heal', 'slot', 'funcj', 'lock', 'moon', 'gun'].map(i => [i, ulRank(i)])), lim: ulRank(Object.keys(CHARS).find(isLim)),
        newAcc: N({}), oldPull: N({ pulls: 3 }), oldWin: N({ wins: 1 }), oldTut: N({ tut: 1 }), kept0: N({ ul: 0, pulls: 30, wins: 5 }), kept1: N({ ul: 1 }), at: [] };
      rkAcc(0, 0); out.poolNew = all(); for (let k = 2; k <= 8; k++) { rkAcc(0, rkTro(k)); out.at.push(all()); } rkAcc(1, 0); out.poolOld = all(); return out; })()`);
    ok(JSON.stringify(r.count) === JSON.stringify({ 0: 46, 2: 19, 3: 25, 4: 25, 5: 18, 6: 19, 7: 22 }), `랭크마다 수 (${JSON.stringify(r.count)})`);
    ok(r.rk.lament === 2 && r.rk.nuke === 7 && r.rk.heal === 0 && r.rk.slot === 0 && r.rk.funcj === 7 && r.rk.lock === 4 && r.rk.moon === 5 && r.rk.gun === 0 && r.lim === 0, '대표 지후 · 한정은 0');
    ok(JSON.stringify(r.mv) === JSON.stringify([7, 7, 7, 7, 7, 7, 7, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4]), `사용자가 옮긴 21종 (${r.mv})`);
    ok(r.noRole.length === 0, '랭크가 안 정해진 지후 없음');
    ok(r.newAcc === 0 && r.oldPull === 1 && r.oldWin === 1 && r.oldTut === 1 && r.kept0 === 0 && r.kept1 === 1, 'normProfile: 새 기록 0 · 모집하거나 판을 하거나 튜토리얼을 한 기록 1 · 한 번 정한 값은 그대로');
    ok(r.poolNew === 46 && r.poolOld === 46, `랭크 1: 새 계정도 기존 계정도 46 (${r.poolNew} · ${r.poolOld})`);
    ok(r.at.join() === '65,90,115,133,152,174,174', `랭크 2~8 에서 열린 수 (${r.at})`);
    const o = await aiOpen({ q: 'rku=0' }); try { const x = await o.js(`(() => { ${PREP}; const p = normProfile(null), q = normProfile(Object.assign(freshProfile(), { pulls: 5 })); rkAcc(0, 0); return { key: 'ul' in p || 'ul' in q, n: ulPool('legend').length + ulPool('epic').length + ulPool('rare').length + ulPool('common').length }; })()`); ok(!x.key && x.n === 174, `스위치를 끄면 새 칸도 없고 모두 열림 (${JSON.stringify(x)})`); } finally { o.close(); }
  },
  async draw(g) {
    const r = await g.js(`(async () => { ${PREP}; const G = grantChar, out = {}; let hits = []; grantChar = id => { hits.push(id); return G(id); };
      const run = async (k, ul, tro, f) => { rkAcc(ul, tro); hits = []; const x = await f(); const L = hits.concat(Array.isArray(x) ? x : []); return { n: L.length, max: Math.max(-1, ...L.map(ulRank)) }; };
      const g0 = CFG.GACHA, HI = [['legend', 50], ['epic', 50]], many = (k, n) => () => { for (let i = 0; i < n; i++) { profile.items[k] = 1; useItem(k, true); } };
      const W = {
        '상시 모집': () => { CFG.GACHA = HI; try { for (let i = 0; i < 30; i++) { profile.dia = 5000; pull(10, false, false, false, true); } } finally { CFG.GACHA = g0; } },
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
      rkAcc(1, 10); ensureDaily(); profile.daily.shop.offers = [{ id: 'z1', charId: 'nuke', rarity: 'legend', disc: 0, sold: false }, { id: 'z2', charId: 'nuke', rarity: 'legend', disc: 0, sold: true }]; ensureDaily(); profile.cuPick = pubIds().filter(i => CHARS[i].rarity === 'legend').slice(0, 5); const cu5 = profile.cuPick.every(i => ulRank(i) <= 2); profile.rent.pu = { id: 'nuke', n: 0, t0: tNow() - 1000 }; const keep = { of: profile.daily.shop.offers.map(o => ulRank(o.charId)), cu: !!cuPick() === cu5, rt: rentPuId() }; profile.rent.pu = null; profile.cuPick = null; delete profile.daily; out.keep0 = keep;
      grantChar = G; rkAcc(0, 10); profile.items.legendPick = 1; useItem('legendPick'); const pick = [...document.querySelectorAll('#pickGrid [data-pick]')].map(b => b.dataset.pick); closeModal('pickModal');
      rkAcc(0, 10); ST.off = Date.parse('2027-01-08T19:00:00+09:00') - Date.now(); ST.ok = true; const can = rentCan('nuke'); ST.off = Date.parse('2026-12-26T12:00:00+09:00') - Date.now(); const nw = puNew().concat(puGrpE('nw')).map(ulRank), rent = rnList().map(ulRank).concat(rentPicks().map(ulRank)), see0 = { nuke: seeId('nuke'), lament: seeId('lament') }, list = u2Sorted().filter(seeId), lt = limTxt('nuke');
      G('gift'); return { out, pick: [pick.length, Math.max(...pick.map(ulRank)), ulPool('legend').length], nw, rent: Math.max(...rent), see0, list: Math.max(...list.map(ulRank)), listN: list.filter(i => !isLim(i)).length, gift: { rank: ulRank('gift'), see: seeId('gift'), list: u2Sorted().includes('gift'), own: owned('gift') }, can, lt }; })()`);
    { const k = r.out.keep0; delete r.out.keep0; ok(k.of[0] <= 2 && k.of[1] === 7 && k.cu && k.rt === '', `이미 걸려 있던 상점 매물 · 커스텀 · 특종 픽업도 열린 지후만 (${JSON.stringify(k)})`); }
    for (const k in r.out) ok(r.out[k].max <= 2 && r.out[k].max >= 0 && r.out[k].n > 0 && r.out[k].old <= 2 && r.out[k].old >= 0, /* 기존 계정도 같다 */ `${k}: 열린 지후만 (${JSON.stringify(r.out[k])})`);
    ok(r.pick[0] === r.pick[2] && r.pick[1] <= 2, `선택 전설 모집권 창에는 열린 전설만 (${r.pick})`);
    ok(r.nw.every(x => x <= 2) && r.rent <= 2 && r.can === 'lim', `신규 픽업 · 대여소 (${JSON.stringify([r.nw, r.rent, r.can])})`);
    ok(r.see0.nuke === false && r.see0.lament === true && r.list <= 2 && r.listN === 65, `안 열린 지후는 도감 수 · 티어표에서 숨김 (${r.listN})`);
    ok(r.gift.rank === 6 && r.gift.see && r.gift.list && r.gift.own, '가진 잠긴 지후 (선물) 는 목록에 보임');
    ok(r.lt === '랭크 7', `안 열린 지후 글 (${r.lt})`);
    const bad = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8').split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /grantChar\(/.test(l) && /byRarity\(|pubIds\(/.test(l) && !/ulOk/.test(l)).map(x => x[0]);
    ok(bad.length === 0, `byRarity 로 바로 뽑아 주는 줄이 남지 않음 (${bad})`);
  },
  async gift(g) {
    const r = await g.js(`(() => { ${PREP}; const snap = () => ({ dia: profile.dia, gold: profile.gold || 0, sh: profile.rune.sh, pz: profile.pz | 0, items: { ...profile.items } }), out = {};
      const to = tro => { const b = snap(); addXp((tro - profile.tro) * 10); const a = snap(), I = Object.fromEntries(Object.keys(a.items).map(k => [k, a.items[k] - (b.items[k] || 0)]).filter(x => x[1])); return { dia: a.dia - b.dia, gold: a.gold - b.gold, sh: a.sh - b.sh, pz: a.pz - b.pz, ...I, rkr: profile.rkr }; };
      rkAcc(0, 0); out.up2 = to(10); out.jump = to(60); const pj = normProfile(JSON.parse(JSON.stringify(profile))); out.saved = { rkr: pj.rkr, box: pj.items.boxHigh, ul: pj.ul };
      addXp(-600); out.floor = rankOf(profile.level); out.again = to(rkTro(4) + 5); out.sum27 = 0; for (let k = 2; k <= 7; k++) out.sum27 += rkUpDia(k); out.dia47 = rkDia(4, 7);
      rkAcc(0, rkTro(9)); profile.rkr = 9; out.r10 = to(rkTro(10)); rkAcc(0, rkTro(30)); profile.rkr = 30; out.r31 = to(rkTro(31)); rkAcc(0, rkTro(11)); profile.rkr = 11; out.r12 = to(rkTro(12));
      out.bad = []; for (let k = 2; k <= 30; k++) { if (!rkGift(k).length) out.bad.push(k); rkGift(k).forEach(x => { const t = rewardText([x]); if (/undefined|NaN/.test(t) || (x.kind === 'item' && !ITEMS[x.key]) || (x.kind === 'frame' && !FRAME[x.key]) || (x.kind === 'title' && !TITLE[x.key])) out.bad.push(k + ':' + t); }); }
      rkAcc(1, rkTro(12)); let b = snap(); rkBack(); const m = profile.mail.filter(x => x.id === 'rk-back'); out.backNow = snap().dia - b.dia; out.back = { n: m.length, dia: m[0] ? m[0].rewards.filter(x => x.kind === 'diamonds').reduce((a, x) => a + x.amount, 0) : -1, pick: m[0] ? (m[0].rewards.find(x => x.key === 'legendPick') || {}).amount : 0, epic: m[0] ? (m[0].rewards.find(x => x.key === 'epicTicket') || {}).amount : 0, rkr: profile.rkr }; rkBack(); out.back2 = profile.mail.filter(x => x.id === 'rk-back').length; claimMail(m[0]); out.claimed = { ...profile.items };
      out.old13 = to(rkTro(13)); out.fr = profile.frames.includes('rk13'); rkAcc(1, rkTro(12)); out.first = to(rkTro(13)); out.firstMail = profile.mail.filter(x => x.id === 'rk-back').length; rkAcc(0, rkTro(29)); profile.rkr = 29; out.r30 = to(rkTro(30)); out.ti = hasTitle('rank30');
      showRankUp({ from: 3, to: 5 }); out.win = [...document.querySelectorAll('#rkO .kgt')].map(e => e.title + ' ' + e.textContent).join(' / '); rkoClose(); return out; })()`);
    ok(r.up2.dia === 500 && r.up2.rkr === 2, `랭크 2 (${JSON.stringify(r.up2)})`);
    ok(r.jump.dia === 200 && r.jump.boxHigh === 1 && r.jump.sh === 3 && r.jump.rkr === 4, `2 → 4 로 한 번에: 랭크 3 · 4 선물 모두 (${JSON.stringify(r.jump)})`);
    ok(r.floor === 4 && r.again.dia === 0, '트로피가 줄었다 다시 올라도 또 주지 않음');
    ok(r.saved.rkr === 4 && r.saved.box === 1 && r.saved.ul === 0, '저장했다 다시 읽어도 그대로');
    ok(r.sum27 === 1750 && r.dia47 === 1050, `랭크 2~7 다이아 합 1,750 (${r.sum27})`);
    ok(r.r10.dia === 1000 && r.r10.legendPick === 1 && r.r31.dia === 500 && r.r12.pz === 500 && r.r12.dia === 500, `랭크 10 · 12 · 31 (${JSON.stringify([r.r10, r.r12, r.r31])})`);
    ok(r.bad.length === 0, `표의 아이템 · 테두리 · 칭호가 모두 있음 (${r.bad})`);
    ok(r.back.n === 1 && r.back.dia === 4750 && r.back.pick === 1 && r.back.epic === undefined && r.back.rkr === 12 && r.backNow === 0, `기존 랭크 12: 우편 한 통 · 다이아까지 (${JSON.stringify(r.back)})`);
    ok(r.back2 === 1 && r.claimed.legendPick === 1 && r.claimed.boxHigh === 1, '다시 불러도 우편은 하나 · 받으면 들어옴');
    ok(r.old13.dia === 500 && r.old13.r6Epic === 1 && r.fr, '기존 유저가 13 이 되면 새 표대로 · 테두리');
    ok(r.first.dia === 500 && r.first.r6Epic === 1 && r.firstMail === 1, '우편보다 먼저 랭크가 올라도 둘 다 받음');
    ok(r.r30.pz === 3500 && r.r30.r6Legend === 1 && r.ti, '랭크 30 스킨 조각 · 칭호');
    ok(/상급 지후 상자 ×1/.test(r.win) && /별쪼가리 ×3/.test(r.win) && /10,000/.test(r.win) && /250/.test(r.win), `랭크업 장면에 선물 (${r.win})`);
  },
  async gate(g) {
    const r = await g.js(`(() => { ${PREP}; const out = { ev: {} }, roll = () => { let n = 0, sp = false; for (let i = 0; i < 200; i++) { EV_SPIN = false; if (evRollMode()) n++; if (EV_SPIN) sp = true; } EV_SPIN = false; return [n, sp]; };
      profile.tutGo = 0; profile.clsOn = false; EV_NEXT = false; rkAcc(0, rkTro(2)); out.ev.r2 = roll(); rkAcc(0, rkTro(3)); out.ev.r3 = roll(); rkAcc(1, 0); out.ev.old = roll();
      rkAcc(0, rkTro(3)); out.new3 = runeOpen(); let msg = ''; const b = u2Toast; u2Toast = t => { msg = t; }; rkLockMsg(); out.txtNew = msg; rkAcc(0, rkTro(4)); out.new4 = runeOpen(); rkAcc(1, rkTro(3)); out.old3 = runeOpen(); rkAcc(1, rkTro(2)); out.old2 = runeOpen(); rkLockMsg(); out.txtOld = msg; const up = k => { profile.tro = rkTro(k); troSync(); return runeOpen(); }; out.climb = [up(3), up(4)]; rkAcc(1, rkTro(3)); runeOpen(); out.keep = [up(2), up(3)]; u2Toast = b;
      out.tut = tutDia();
      const M = matchBase, decks = (ul, tro) => { const A = []; rkAcc(ul, tro); profile.deck = STARTERS().slice(0, 5); for (let i = 0; i < 300; i++) { profile.nbEnd = i % 3 ? 1 : 0; let c = null; matchBase = o => { c = o.deck.e.slice(); throw 'stop'; }; try { newMatch(); } catch (e) {} matchBase = M; A.push(c); } return { max: Math.max(...A.flat().map(ulRank)), len: A.every(x => x && x.length === 5), dup: A.filter(x => new Set(x).size !== 5).length, kinds: new Set(A.flat()).size }; };
      out.bot = decks(0, rkTro(2)); out.botOld = decks(1, rkTro(2)); rkAcc(0, rkTro(2)); const x = ulSwap(['nuke', 'fire', 'gunq', 'lock', 'heal']); out.sw = { r: x.map(i => CHARS[i].rarity).join(), keep: x[1] === 'fire' && x[4] === 'heal' }; rkAcc(1, rkTro(7)); const s0 = ['nuke', 'lock']; out.same = ulSwap(s0).join() === s0.join(); return out; })()`);
    ok(r.ev.r2[0] === 0 && r.ev.r3[0] > 0 && r.ev.old[0] > 0, `이벤트 모드: 새 계정 랭크 2 에서 0 · 랭크 3 과 기존 계정은 나옴 (${JSON.stringify(r.ev)})`);
    ok(r.ev.r2[1] === false && r.ev.r3[1] === true, '랭크 3 전에는 모드 룰렛도 없음');
    ok(!r.new3 && r.new4 && r.old3 && !r.old2, '룬: 랭크 4 · 랭크 3 에서 이미 쓰던 계정은 그대로'); ok(r.climb.join() === 'false,true' && r.keep.join() === 'false,true', `랭크 2 이던 기존 계정은 4 에서 · 3 이던 계정은 내려갔다 와도 3 (${r.climb} / ${r.keep})`);
    ok(/랭크 4 /.test(r.txtNew) && /랭크 4 /.test(r.txtOld), `잠금 글 (${r.txtNew} / ${r.txtOld})`);
    ok(r.tut === 1000, `튜토리얼 다이아 (${r.tut})`);
    ok(r.bot.max <= 2 && r.bot.dup === 0 && r.bot.len && r.bot.kinds > 20, `랭크 2 새 계정의 봇 덱 300판 (${JSON.stringify(r.bot)})`);
    ok(r.botOld.max <= 2 && r.botOld.len, `기존 계정의 봇 덱도 열린 지후만 (${JSON.stringify(r.botOld)})`);
    ok(r.sw.r === 'legend,common,legend,epic,rare' && r.sw.keep && r.same, '바꿀 때 등급은 같게 · 열린 지후는 그대로');
    for (const [sz, q] of [['412x915', 'rku=1&pt=1'], ['1280x720', 'rku=1']]) { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      const m = await o.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)), see = async (ul, k) => { rkAcc(ul, rkTro(k)); UI2.st.tab = 'battle'; u2Set({ ptm: true }); await W(350); const t = $('ui2').innerText.replace(/\\s+/g, ' '); u2Set({ ptm: false }); return { inc: /이벤트 포함/.test(t), lk: /이벤트 랭크 3/.test(t) }; }; return { n2: await see(0, 2), n3: await see(0, 3), o1: await see(1, 1) }; })()`);
      ok(!m.n2.inc && m.n2.lk && m.n3.inc && !m.n3.lk && m.o1.inc, `${sz} 대전 창: 랭크 3 전에는 이벤트가 잠김 (${JSON.stringify(m)})`); ok(!o.errors.length, `${sz} 오류 0`); } finally { o.close(); } }
    const o = await aiOpen({ q: 'rku=0' }); try { const x = await o.js(`(() => { ${PREP}; rkAcc(undefined, rkTro(3)); return [tutDia(), runeOpen(), ulSwap(['nuke'])[0]]; })()`); ok(x.join() === '2000,true,nuke', `스위치를 끄면 지금 그대로 (${x})`); } finally { o.close(); }
  },
  async show(g) { /* 화면에 비치는 곳: 배너의 지후 무리 · 컬렉션 · 결과의 랭크업 칸 · 오늘의 픽업 · 봇 칭호 */
    const r = await g.js(`(() => { ${PREP}; const out = {}, src = Object.fromEntries(pubIds().map(i => [u2Img(i), i])), inHtml = h => { const v = JSON.stringify(h); return Object.keys(src).filter(k => v.includes(k)).map(k => src[k]); };
      const cr = (ul, t) => { rkAcc(ul, t); return Math.max(...inHtml(ptCrowd(4, 9)).map(ulRank)); }; out.cr = [cr(0, rkTro(2)), cr(0, rkTro(3)), cr(1, rkTro(2))];
      const co = (ul, t) => { rkAcc(ul, t); const L = colShow(); return { max: Math.max(...L.flatMap(c => c.see).map(ulRank)), empty: L.filter(c => !c.see.length).length, n: L.flatMap(c => c.see).length }; }; out.co = co(0, rkTro(2)); out.coOld = co(1, 0); rkAcc(0, rkTro(2)); const all = colList().find(c => c.ids.length > 2 && c.ids.some(i => ulRank(i) > 2) && c.ids.some(i => ulRank(i) <= 2)); all.ids.filter(i => ulRank(i) <= 2).forEach(i => { profile.owned[i] = 1; }); out.done = colState(all).ready; out.len = colShow().find(c => c.k === all.k).ids.length === all.ids.length;
      out.d4 = rkDrops({ from: 3, to: 4 }).map(x => x[0] + x[2]).join(); out.d6 = rkDrops({ from: 5, to: 6 }).map(x => x[0] + x[2]).join(); out.t4 = rkDropTxt({ from: 3, to: 4 });
      const td = []; for (const t of [2, 3, 4, 5, 6, 7]) { if (t === 2) rkAcc(0, rkTro(2)); else { profile.tro = rkTro(t); troSync(); } td.push(puToday()); } out.td = new Set(td).size; out.tdR = ulRank(td[0]); const o0 = ST.off; ST.off += 86400000; const L = []; for (let i = 0; i < 12; i++) { L.push(puToday()); ST.off += 86400000; } ST.off = o0; out.days = new Set(L).size;
      let ti = 0; for (let i = 0; i < 4000; i++) if (botLook(3, 's' + i).ti === 'rank30') ti++; out.ti = ti; return out; })()`);
    ok(r.cr.join() === '2,3,7', `납치 배너에 흘러가는 지후는 열린 것만 · 랭크업하면 바로 바뀜 (${r.cr})`);
    ok(r.co.max <= 2 && r.co.empty === 0 && r.co.n > 20 && r.coOld.max === 7, `컬렉션에 안 열린 지후가 안 보임 (${JSON.stringify([r.co, r.coOld])})`);
    ok(r.done === false && r.len, '컬렉션 완료는 전체 기준 그대로');
    ok(r.d4 === '+1상급 지후 상자,+3별쪼가리' && r.d6 === '+300랭크업,+5곡괭이', `결과의 랭크업 칸 (${r.d4} / ${r.d6})`);
    ok(!/◆ ?0/.test(r.t4) && /상급 지후 상자/.test(r.t4), `결과 글 (${r.t4})`);
    ok(r.td === 1 && r.tdR <= 2 && r.days > 4, `오늘의 픽업은 랭크가 올라도 하루 그대로 · 날마다 바뀜 (${r.td} · ${r.days})`);
    ok(r.ti === 0, `봇은 랭크 30 칭호를 안 단다 (${r.ti})`);
    for (const [sz, q] of [['412x915', 'rku=1&pt=1'], ['1280x720', 'rku=1']]) { const w = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try { /* 진짜 화면 */
      const x = await w.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)), src = Object.fromEntries(pubIds().map(i => [u2Img(i), i])), seen = () => [...new Set([...document.querySelectorAll('#ui2 img')].filter(e => e.offsetParent && !(e.closest('.gd') && e.closest('.gd').previousElementSibling && /^잠김/.test(e.closest('.gd').previousElementSibling.textContent))).map(e => src[e.getAttribute('src')]).filter(Boolean))], at = async f => { rkAcc(0, rkTro(2)); f(); await W(700); const L = seen(); return [L.length, L.filter(i => ulRank(i) > 2).length]; };
        return { col: await at(() => { u2Go('units'); u2Set({ uSub: 'col' }); }), list: await at(() => { u2Go('units'); u2Set({ uSub: 'list' }); }), lock: await (async () => { const T = () => { ptGrowAll(); const H = [...document.querySelectorAll('#ui2 .gh')].filter(e => e.offsetParent), h = H.find(e => e.querySelector('b').textContent === '잠김'); return { last: H.length > 1 && H[H.length - 1] === h, n: h ? h.querySelector('small').textContent : '', g: H.length, rt: h ? [...new Set([...h.nextElementSibling.querySelectorAll('.rt')].map(e => e.textContent))].join() : '', un: H.filter(e => e !== h).reduce((a, e) => a + [...e.nextElementSibling.querySelectorAll('.rt')].filter(x => x.textContent === '미보유').length, 0) }; }, ptGrowAll = () => { u2Render(true); PTC.i = 2; u2Render(true); }; const a = T(); const LQ = [...document.querySelectorAll('#ui2 .cl.lkq')], im = new Set(Object.values(CHARS).map(c => c.portrait)); a.q = LQ.length; a.leak = LQ.filter(e => e.querySelector('.nm').textContent.trim() || im.has(e.querySelector('img').getAttribute('src')) || Object.values(CHARS).some(c => e.innerHTML.includes(c.name))).length; lkgSet(true); /* 잠김 칸의 턱을 연다 */ LQ[0].scrollIntoView(); await W(900); { const V = LQ.map(e => e.querySelector('img')).filter(e => { const r = e.closest('.cl').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }); a.sh = V.length > 3 && V.every(e => e.getAttribute('src').startsWith('data:image/png')); } LQ[0].querySelector('button').click(); await W(150); a.inf = !!UI2.st.u5inf; jdexGo(); await W(300); ptGrowAll(); const D = [...document.querySelectorAll('#ui2 .cl')]; a.dex = D.length === u2Sorted().length && !document.querySelector('#ui2 .cl.lkq') && D.every(e => e.querySelector('.nm').textContent.trim()); const nk = u2Sorted().find(lkq); u2Set({ u3sel: nk, u5inf: true }); await W(200); a.dt = !!document.querySelector('#ui2 .pt-if') && document.querySelector('#ui2 .pt-if').textContent.includes(CHARS[nk].name); u2Set({ uSub: 'list', u5inf: false }); await W(200); a.back = !lkq(UI2.st.u3sel || profile.deck[0]); rkAcc(1, 0); u2Render(true); const b = T(); return { a, b }; })(), std: await at(() => { UI2.st.u3ban = 'std'; openTab('gacha'); }), shop: await at(() => openTab('shop')) }; })()`);
      ok(x.lock.a.last && x.lock.a.n === '109' && x.lock.a.rt === '랭크 3,랭크 4,랭크 5,랭크 6,랭크 7' && x.lock.a.un > 20 && x.lock.a.q > 0 && x.lock.a.leak === 0 && x.lock.a.sh && !x.lock.a.inf && x.lock.a.dex && x.lock.a.dt && x.lock.a.back && x.lock.b.last && x.lock.b.rt === '랭크 2,랭크 3,랭크 4,랭크 5,랭크 6,랭크 7' /* 하던 계정도 잠김 칸이 보인다 (build 28) */, `${sz} 지후 탭: 맨 아래 잠김 칸 (${JSON.stringify(x.lock)})`); delete x.lock; for (const k in x) ok(x[k][0] > (k === 'shop' ? 0 : 5) && x[k][1] === 0, `${sz} ${k} 화면에 안 열린 지후 없음 (${x[k]})`); ok(!w.errors.length, `${sz} 오류 0`); } finally { w.close(); } }
    const o = await aiOpen({ q: 'rku=0' }); try { const x = await o.js(`(() => { ${PREP}; rkAcc(undefined, 0); return [JSON.stringify(rkDrops({ from: 6, to: 7 }).map(x => x.slice(0, 3))), rkDropTxt({ from: 6, to: 7 }), 'puT' in profile, puToday() === puList()[0] || true]; })()`); ok(x[0] === '[["+500","◆","랭크업"]]' && x[1] === '+◆ 500 랭크업' && !x[2], `스위치를 끄면 예전 모양 (${x})`); } finally { o.close(); }
  },
  async lock() { /* 잠김 칸의 턱: 관성 · 약한 당김으로는 안 열리고 세게 당기면 열린다 · 위로 돌아가면 닫힌다 (폰 손가락 · PC 휠) */
    await Promise.all([['412x915', 'rku=1&pt=1', 1], ['1280x720', 'rku=1', 0]].map(async ([size, q, ph]) => { const w = await aiOpen({ size, mob: !!ph, q }), W = ms => new Promise(f => setTimeout(f, ms)); try {
      if (ph) await w.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await w.js(`(async () => { ${PREP}; rkAcc(0, rkTro(4)); u2Go('units'); u2Set({ uSub: 'list' }); PTC.i = 9; u2Render(true); await new Promise(f => setTimeout(f, 500)); PTC.i = 9; u2Render(true); window.__q = () => lkgQ(document.querySelector('#ui2 .gd.lkg')); })()`);
      const st = () => w.js(`(() => { const q = __q(), r = q.g.getBoundingClientRect(), b = q.s.getBoundingClientRect(); return { on: LKG.on && q.g.classList.contains('on'), h: Math.round(r.height), x: +LKG.x.toFixed(1), end: lkgEnd(q), top: Math.round(q.s.scrollTop), hy: Math.round(q.h.getBoundingClientRect().top - b.top), sh: Math.round(b.height) }; })()`), pt = await w.js(`(() => { const r = __q().s.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      const T = (type, y) => w.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: pt[0], y }] }), drag = async px => { const y0 = pt[1] + (px > 0 ? 150 : -150), n = 12; await T('touchStart', y0); for (let i = 1; i <= n; i++) { await T('touchMove', y0 - px * i / n); await W(16); } await W(60); const m = await st(); await T('touchEnd'); await W(900); return m; };
      const wheel = async (d, n, ms) => { for (let i = 0; i < n; i++) { await w.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: pt[0], y: pt[1], deltaX: 0, deltaY: d }); await W(ms); } await W(800); return st(); };
      const toEnd = `(() => { const q = __q(); q.s.scrollTop = q.s.scrollHeight; })()`, near = `(() => { const q = __q(); q.s.scrollTop = q.s.scrollHeight - q.s.clientHeight - 200; })()`; let a, m;
      a = await st(); ok(!a.on && a.h < 24, `${size} 처음엔 닫힘 (${JSON.stringify(a)})`); await w.js(toEnd); await W(300); await w.js(near); await W(300); /* 한 번 끝까지 내려야 목록의 진짜 높이가 나온다 */ a = await st(); ok(!a.on && !a.end, `${size} 시작 자리는 턱보다 위 (${JSON.stringify(a)})`);
      a = ph ? (await drag(260), await st()) : await wheel(120, 4, 30); ok(!a.on && a.end, `${size} 위에서 쓸어내리면 턱에서 멈춤 (${JSON.stringify(a)})`);
      if (ph) { m = await drag(90); a = await st(); ok(!m.on && m.x > 8 && !a.on && Math.abs(a.x) < 1, `약하게 당기면 줄이 당겨졌다가 돌아감 (${m.x} → ${a.x})`); } else { await w.js(`(() => { const q = __q(); window.__H = new Set(); (function f() { __H.add(q.s.scrollHeight + '/' + Math.round(q.g.getBoundingClientRect().height)); if (!LKG.on) requestAnimationFrame(f); })(); })()`); a = await wheel(100, 5, 420); const H = await w.js(`[...__H]`); ok(!a.on && H.length === 1, `휠을 천천히 여러 번 굴려도 칸이 들썩이지 않음 (${H})`); }
      a = ph ? (await drag(230), await st()) : await wheel(120, 5, 130); ok(a.on && a.h > 1000, `${size} 세게 내리면 열림 (${JSON.stringify(a)})`); const t0 = a.top; a = ph ? (await drag(250), await st()) : await wheel(120, 4, 40); ok(a.top > t0 + 100, `${size} 열린 뒤에는 그냥 내려감 (${t0} → ${a.top})`);
      await w.js(`__q().s.scrollTop = 0`); await W(400); a = await st(); ok(!a.on && a.h < 24, `${size} 위로 돌아가면 다시 닫힘 (${JSON.stringify(a)})`);
      await w.js(toEnd); await W(300); await w.js(`__q().h.click()`); await W(700); a = await st(); ok(a.on && a.hy < a.sh - 150, `${size} 「잠김」 줄을 누르면 열림 (${JSON.stringify(a)})`); ok(!w.errors.length, `${size} 오류 0`); } finally { w.close(); } }));
  },
  async scene() { /* 화면: 랭크업 장면 → 해금 장면 → 납치 · 보상 길 · node rku-test.js scene 412x915 [사진 폴더] */
    const sz = process.argv[3] || '412x915', dir = process.argv[4], ph = +sz.split('x')[0] < +sz.split('x')[1], g = await aiOpen({ size: sz, mob: ph, q: ph ? 'rku=1&pt=1' : 'rku=1' }), W = ms => new Promise(f => setTimeout(f, ms)), shot = n => dir && g.shot(`${dir}/${sz}-${n}.png`);
    const st = () => g.js(`({ on: RKO.on, part: RKO.part, busy: performance.now() < RKO.end, cv: document.querySelectorAll('#rkO .pp').length, np: document.querySelectorAll('#rkO .np').length, gt: document.querySelectorAll('#rkO .kgt').length, bt: [...document.querySelectorAll('#rkO [data-rko]')].map(b => b.dataset.rko).join() })`);
    const lay = () => g.js(`(() => { const R = e => e.getBoundingClientRect(), L = [...document.querySelectorAll('#rkO .ol, #rkO button, #rkO .kgt, #rkO .rl')].filter(e => !e.closest('.sv') && R(e).width), out = L.filter(e => R(e).left < -1 || R(e).right > innerWidth + 1 || R(e).top < -1 || R(e).bottom > innerHeight + 1).map(e => e.textContent.slice(0, 12)), B = L.filter(e => e.matches('button, .kgt, .rl') || !e.closest('button, .kgt')), hit = []; B.forEach((a, i) => B.slice(i + 1).forEach(b => { if (a.contains(b) || b.contains(a)) return; const p = R(a), q = R(b), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (w > 3 && h > 3) hit.push(a.textContent.slice(0, 8) + '×' + b.textContent.slice(0, 8)); })); return { out, hit }; })()`);
    const tap = async (q, n) => { const r = await g.tap(q); ok(r === true || (r && r.ok !== false && !r.why), `${n} 눌림 (${JSON.stringify(r)})`); };
    try { await g.js(`(() => { ${PREP}; rkAcc(0, rkTro(2)); profile.obNew = 0; profile.signNag = 1; u2Go('battle'); u2Render(true); showRankUp({ from: 1, to: 2 }); })()`);
      await W(500); await shot('1'); await W(600); await shot('2'); let s = await st(); ok(s.on && s.part === 'up' && s.busy && s.gt === 1, `랭크업 장면 (${JSON.stringify(s)})`); await tap('#rkO', '연출 중 화면'); s = await st(); ok(s.part === 'up' && !s.busy, '한 번 누르면 연출만 끝남'); await W(100); await shot('3'); let l = await lay(); ok(!l.out.length && !l.hit.length, `랭크업: 겹치거나 나간 것 없음 (${JSON.stringify(l)})`);
      await tap('#rkO [data-rko="ok"]', '확인'); await W(1100); await shot('4'); s = await st(); ok(s.part === 'un' && s.busy && s.cv === 19 && s.np === 3, `해금 장면: 19종 · 대표 셋 (${JSON.stringify(s)})`); await W(1900); await shot('5'); l = await lay(); ok(!l.out.length && !l.hit.length, `해금: 겹치거나 나간 것 없음 (${JSON.stringify(l)})`); await tap('#rkO [data-rko="gacha"]', '납치하러 가기'); await W(500); ok(await g.js(`!RKO.on && $('rkO').hidden && UI2.st.u3ban === 'std' && UI2.st.tab === 'shop'`), '상시 납치로 감');
      for (const k of [3, 4, 5, 6, 7]) { await g.js(`(() => { rkAcc(0, rkTro(${k})); showRankUp({ from: ${k - 1}, to: ${k} }); RKO.q.length && rkoStop(); rkoScene(RKO.q.shift()); })()`); await W(700); await g.js(`rkoTap({ target: $('rkO') })`); await W(200); await shot('un' + k); l = await lay(); s = await st(); ok(s.np === 3 && !l.out.length && !l.hit.length, `랭크 ${k} 해금 (${s.cv}종 · ${JSON.stringify(l)})`); await g.js(`rkoClose()`); }
      for (const [a, b] of [[9, 10], [12, 13], [29, 30], [9, 13]]) { await g.js(`(() => { rkAcc(1, rkTro(${b})); showRankUp({ from: ${a}, to: ${b} }); rkoTap({ target: $('rkO') }); })()`); await W(150); await shot('up' + a + '-' + b); l = await lay(); s = await st(); ok(!l.out.length && !l.hit.length, `${a} → ${b} 선물 ${s.gt}칸 (${JSON.stringify(l)})`); await g.js(`rkoNext()`); ok(!(await st()).on, '하던 계정은 해금 장면 없이 끝남'); }
      await g.js(`(() => { rkAcc(0, rkTro(4)); showRankUp({ from: 2, to: 4 }); })()`); ok(await g.js(`RKO.q.map(x => x.un).join()`) === '3,4', '둘이 한꺼번에 오르면 해금 장면 둘'); await g.js(`rkoClose()`);
      await g.js(`(() => { rkAcc(0, rkTro(4) + 14); u2Go('battle'); u2Render(true); })()`); await W(400); await tap('#ui2 .tr', '트로피 판'); await W(700); await shot('road'); s = await st(); const r = await g.js(`(() => { const R = [...document.querySelectorAll('#rkO .rw')], b = r => R.find(e => +e.dataset.r === r); return { n: R.length, ok: R.filter(e => e.matches('.ok')).length, ck: b(4).querySelectorAll('.ck').length, lk: b(5).querySelector('.un').matches('.lk'), cv: b(5).querySelectorAll('canvas').length, un: document.querySelectorAll('#rkO .un').length, sy: b(4).querySelectorAll('.khs.kop').length + '/' + document.querySelectorAll('#rkO .khs').length, see: b(4).getBoundingClientRect().top < innerHeight && b(4).getBoundingClientRect().left >= 0 && b(4).getBoundingClientRect().left < innerWidth, md: [...document.querySelectorAll('#rkO .knd')].every(e => e.getBoundingClientRect().height < 190 && e.getBoundingClientRect().bottom <= e.parentElement.getBoundingClientRect().bottom + 1), w5: b(5).getBoundingClientRect().width / innerWidth, wide: R.filter(e => [...e.querySelectorAll('.kgt, .un')].some(x => x.getBoundingClientRect().right > e.getBoundingClientRect().right + 1)).length }; })()`);
      ok(s.part === 'road' && r.n === 49 && r.ok === 3 && r.ck === 5 && r.lk && r.cv >= 5 && r.un === 6 && r.sy === '3/4' && r.see && !r.wide && r.md && (ph || r.w5 < .3), `보상 길 (${JSON.stringify(r)})`); l = await lay(); ok(!l.out.length, `보상 길: 머리에서 나간 것 없음 (${JSON.stringify(l)})`); await tap('#rkO .x', '닫기'); ok(!(await st()).on, '닫힘');
      await g.js(`(() => { rkAcc(1, rkTro(22) + 20); rkRoad(); })()`); await W(400); await shot('road22'); ok(await g.js(`[document.querySelectorAll('#rkO .un').length, document.querySelectorAll('#rkO .un.lk').length, document.querySelectorAll('#rkO .khs').length].join()`) === '6,0,4', '하던 계정의 길: 해금 띠가 모두 열린 모습 · 기능 칸 넷'); await g.js(`rkoClose()`); await g.js(`(() => { rkAcc(1, rkTro(4)); rkRoad(); })()`); await W(400); await shot('road4old'); ok(await g.js(`document.querySelectorAll('#rkO .un.lk').length`) === 3, '하던 계정도 아직 안 온 랭크의 띠는 잠긴 모습'); await g.js(`rkoClose()`);
      await g.js(`(() => { profile.tro = 0; u2Go('battle'); u2Render(true); })()`); await tap(ph ? '#ui2 .nm' : '#ui2 .pl', '이름'); await W(300); ok(await g.js(`!RKO.on && !!UI2.st.profile`), '이름을 누르면 예전처럼 프로필'); ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2))})`);
    } finally { g.close(); }
    const o = await aiOpen({ size: sz, mob: ph, q: ph ? 'rku=0&pt=1' : 'rku=0' }); try { ok(await o.js(`(() => { ${PREP}; rkAcc(undefined, rkTro(2)); showRankUp({ from: 1, to: 2 }); const r = !$('rkO') && $('rkUp').classList.contains('show') && /◆ 50/.test($('rkuRw').textContent); rkRoad(); return r && !$('rkO'); })()`), '스위치를 끄면 예전 창'); } finally { o.close(); }
  },
};

(async () => { const g = mode === 'scene' ? { errors: [], close() {} } : await aiOpen({ q: mode === 'tut' ? '' : 'rku=1' }); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
