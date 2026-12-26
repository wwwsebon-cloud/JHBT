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
  async gift(g) {
    const r = await g.js(`(() => { ${PREP}; const snap = () => ({ dia: profile.dia, gold: profile.gold || 0, sh: profile.rune.sh, pz: profile.pz | 0, items: { ...profile.items } }), out = {};
      const to = tro => { const b = snap(); addXp((tro - profile.tro) * 10); const a = snap(), I = Object.fromEntries(Object.keys(a.items).map(k => [k, a.items[k] - (b.items[k] || 0)]).filter(x => x[1])); return { dia: a.dia - b.dia, gold: a.gold - b.gold, sh: a.sh - b.sh, pz: a.pz - b.pz, ...I, rkr: profile.rkr }; };
      rkAcc(0, 0); out.up2 = to(10); out.jump = to(60); const pj = normProfile(JSON.parse(JSON.stringify(profile))); out.saved = { rkr: pj.rkr, box: pj.items.boxHigh, ul: pj.ul };
      addXp(-600); out.floor = rankOf(profile.level); out.again = to(rkTro(4) + 5); out.sum27 = 0; for (let k = 2; k <= 7; k++) out.sum27 += rkUpDia(k); out.dia47 = rkDia(4, 7);
      rkAcc(0, rkTro(9)); profile.rkr = 9; out.r10 = to(rkTro(10)); rkAcc(0, rkTro(30)); profile.rkr = 30; out.r31 = to(rkTro(31)); rkAcc(0, rkTro(11)); profile.rkr = 11; out.r12 = to(rkTro(12));
      out.bad = []; for (let k = 2; k <= 30; k++) { if (!rkGift(k).length) out.bad.push(k); rkGift(k).forEach(x => { const t = rewardText([x]); if (/undefined|NaN/.test(t) || (x.kind === 'item' && !ITEMS[x.key]) || (x.kind === 'frame' && !FRAME[x.key]) || (x.kind === 'title' && !TITLE[x.key])) out.bad.push(k + ':' + t); }); }
      rkAcc(1, rkTro(12)); let b = snap(); rkBack(); const m = profile.mail.filter(x => x.id === 'rk-back'); out.backNow = snap().dia - b.dia; out.back = { n: m.length, dia: m[0] ? m[0].rewards.filter(x => x.kind === 'diamonds').length : -1, pick: m[0] ? (m[0].rewards.find(x => x.key === 'legendPick') || {}).amount : 0, epic: m[0] ? (m[0].rewards.find(x => x.key === 'epicTicket') || {}).amount : 0, rkr: profile.rkr }; rkBack(); out.back2 = profile.mail.filter(x => x.id === 'rk-back').length; claimMail(m[0]); out.claimed = { ...profile.items };
      out.old13 = to(rkTro(13)); out.fr = profile.frames.includes('rk13'); rkAcc(1, rkTro(12)); out.first = to(rkTro(13)); out.firstMail = profile.mail.filter(x => x.id === 'rk-back').length; rkAcc(0, rkTro(29)); profile.rkr = 29; out.r30 = to(rkTro(30)); out.ti = hasTitle('rank30');
      showRankUp({ from: 3, to: 5 }); out.win = $('rkuRw').textContent; $('rkUp').classList.remove('show'); return out; })()`);
    ok(r.up2.dia === 500 && r.up2.rkr === 2, `랭크 2 (${JSON.stringify(r.up2)})`);
    ok(r.jump.dia === 200 && r.jump.boxHigh === 1 && r.jump.sh === 3 && r.jump.rkr === 4, `2 → 4 로 한 번에: 랭크 3 · 4 선물 모두 (${JSON.stringify(r.jump)})`);
    ok(r.floor === 4 && r.again.dia === 0, '트로피가 줄었다 다시 올라도 또 주지 않음');
    ok(r.saved.rkr === 4 && r.saved.box === 1 && r.saved.ul === 0, '저장했다 다시 읽어도 그대로');
    ok(r.sum27 === 1750 && r.dia47 === 1050, `랭크 2~7 다이아 합 1,750 (${r.sum27})`);
    ok(r.r10.dia === 1000 && r.r10.legendPick === 1 && r.r31.dia === 500 && r.r12.pz === 500 && r.r12.dia === 500, `랭크 10 · 12 · 31 (${JSON.stringify([r.r10, r.r12, r.r31])})`);
    ok(r.bad.length === 0, `표의 아이템 · 테두리 · 칭호가 모두 있음 (${r.bad})`);
    ok(r.back.n === 1 && r.back.dia === 0 && r.back.pick === 1 && r.back.epic === undefined && r.back.rkr === 12 && r.backNow === 0, `기존 랭크 12: 우편 한 통 · 다이아 없음 (${JSON.stringify(r.back)})`);
    ok(r.back2 === 1 && r.claimed.legendPick === 1 && r.claimed.boxHigh === 1, '다시 불러도 우편은 하나 · 받으면 들어옴');
    ok(r.old13.dia === 500 && r.old13.r6Epic === 1 && r.fr, '기존 유저가 13 이 되면 새 표대로 · 테두리');
    ok(r.first.dia === 500 && r.first.r6Epic === 1 && r.firstMail === 1, '우편보다 먼저 랭크가 올라도 둘 다 받음');
    ok(r.r30.pz === 3500 && r.r30.r6Legend === 1 && r.ti, '랭크 30 스킨 조각 · 칭호');
    ok(/별쪼가리 3/.test(r.win) && /10,000/.test(r.win) && /250/.test(r.win), `랭크업 창에 선물 (${r.win})`);
  },
  async gate(g) {
    const r = await g.js(`(() => { ${PREP}; const out = { ev: {} }, roll = () => { let n = 0, sp = false; for (let i = 0; i < 200; i++) { EV_SPIN = false; if (evRollMode()) n++; if (EV_SPIN) sp = true; } EV_SPIN = false; return [n, sp]; };
      profile.tutGo = 0; profile.clsOn = false; EV_NEXT = false; rkAcc(0, rkTro(2)); out.ev.r2 = roll(); rkAcc(0, rkTro(3)); out.ev.r3 = roll(); rkAcc(1, 0); out.ev.old = roll();
      rkAcc(0, rkTro(3)); out.new3 = runeOpen(); let msg = ''; const b = u2Toast; u2Toast = t => { msg = t; }; rkLockMsg(); out.txtNew = msg; rkAcc(0, rkTro(4)); out.new4 = runeOpen(); rkAcc(1, rkTro(3)); out.old3 = runeOpen(); rkAcc(1, rkTro(2)); out.old2 = runeOpen(); rkLockMsg(); out.txtOld = msg; u2Toast = b;
      out.tut = tutDia();
      const M = matchBase, decks = (ul, tro) => { const A = []; rkAcc(ul, tro); profile.deck = STARTERS().slice(0, 5); for (let i = 0; i < 300; i++) { profile.nbEnd = i % 3 ? 1 : 0; let c = null; matchBase = o => { c = o.deck.e.slice(); throw 'stop'; }; try { newMatch(); } catch (e) {} matchBase = M; A.push(c); } return { max: Math.max(...A.flat().map(ulRank)), len: A.every(x => x && x.length === 5), dup: A.filter(x => new Set(x).size !== 5).length, kinds: new Set(A.flat()).size }; };
      out.bot = decks(0, rkTro(2)); out.botOld = decks(1, rkTro(2)); rkAcc(0, rkTro(2)); const x = ulSwap(['nuke', 'fire', 'gunq', 'lock', 'heal']); out.sw = { r: x.map(i => CHARS[i].rarity).join(), keep: x[1] === 'fire' && x[4] === 'heal' }; rkAcc(1, 0); const s0 = ['nuke', 'lock']; out.same = ulSwap(s0).join() === s0.join(); return out; })()`);
    ok(r.ev.r2[0] === 0 && r.ev.r3[0] > 0 && r.ev.old[0] > 0, `이벤트 모드: 새 계정 랭크 2 에서 0 · 랭크 3 과 기존 계정은 나옴 (${JSON.stringify(r.ev)})`);
    ok(r.ev.r2[1] === false && r.ev.r3[1] === true, '랭크 3 전에는 모드 룰렛도 없음');
    ok(!r.new3 && r.new4 && r.old3 && !r.old2, '룬: 새 계정 4 · 기존 계정 3');
    ok(/랭크 4 /.test(r.txtNew) && /랭크 3 /.test(r.txtOld), `잠금 글 (${r.txtNew} / ${r.txtOld})`);
    ok(r.tut === 1000, `튜토리얼 다이아 (${r.tut})`);
    ok(r.bot.max <= 2 && r.bot.dup === 0 && r.bot.len && r.bot.kinds > 20, `랭크 2 새 계정의 봇 덱 300판 (${JSON.stringify(r.bot)})`);
    ok(r.botOld.max === 8 && r.botOld.len, `기존 계정의 봇 덱은 그대로 (${JSON.stringify(r.botOld)})`);
    ok(r.sw.r === 'legend,common,legend,epic,rare' && r.sw.keep && r.same, '바꿀 때 등급은 같게 · 열린 지후는 그대로');
    for (const [sz, q] of [['412x915', 'rku=1&pt=1'], ['1280x720', 'rku=1']]) { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      const m = await o.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)), see = async (ul, k) => { rkAcc(ul, rkTro(k)); UI2.st.tab = 'battle'; u2Set({ ptm: true }); await W(350); const t = $('ui2').innerText.replace(/\\s+/g, ' '); u2Set({ ptm: false }); return { inc: /이벤트 포함/.test(t), lk: /이벤트 랭크 3/.test(t) }; }; return { n2: await see(0, 2), n3: await see(0, 3), o1: await see(1, 1) }; })()`);
      ok(!m.n2.inc && m.n2.lk && m.n3.inc && !m.n3.lk && m.o1.inc, `${sz} 대전 창: 랭크 3 전에는 이벤트가 잠김 (${JSON.stringify(m)})`); ok(!o.errors.length, `${sz} 오류 0`); } finally { o.close(); } }
    const o = await aiOpen({}); try { const x = await o.js(`(() => { ${PREP}; rkAcc(undefined, rkTro(3)); return [tutDia(), runeOpen(), ulSwap(['nuke'])[0]]; })()`); ok(x.join() === '2000,true,nuke', `스위치를 끄면 지금 그대로 (${x})`); } finally { o.close(); }
  },
  async pick(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}; out.on = []; for (let k = 1; k <= 10; k++) { rkAcc(0, rkTro(k)); out.on.push(ulStep()); } rkAcc(1, rkTro(5)); out.old = ulStep(); out.oldOk = puOk('ul');
      const ban = () => { UI2.st.u3ban = ''; const x = u3Recruit({}); return { first: x.banners[0].t, sub: x.sub, title: x.title, five: x.p10T, c: x.p10C, pk: x.pk.length }; }; out.oldBan = ban().first; rkAcc(0, rkTro(2)); out.ban = ban(); rkAcc(0, 0); out.r1 = ban().first;
      const five = () => { profile.dia = 500; pull(5, false, false, 'ul', true); return gachaLast.map(x => x.id); }, g0 = CFG.GACHA, bt = id => ulRank(id) === ulStep() && ulStep() > 0;
      rkAcc(0, rkTro(2)); CFG.GACHA = [['legend', 50], ['epic', 50]]; const A = []; for (let i = 0; i < 400; i++) A.push(...five()); CFG.GACHA = g0; out.hi = A.length === 2000 && A.every(bt);
      const C = {}; for (let i = 0; i < 1200; i++) five().forEach(id => { C[CHARS[id].rarity] = (C[CHARS[id].rarity] || 0) + 1; }); out.rate = Object.fromEntries(Object.keys(C).map(k => [k, C[k] / 60]));
      out.five = true; out.fresh = true; out.per = []; for (let i = 0; i < 300; i++) { const st = [2, 3, 4, 5, 6, 8][i % 6]; rkAcc(0, rkTro(st)); const L = five(), h = L.filter(bt); if (!h.length || profile.ulp.got !== 1) out.five = false; }
      CFG.GACHA = [['common', 100]]; rkAcc(0, rkTro(2)); ulBatch('epic').slice(1).forEach(id => { profile.owned[id] = 1; }); const want = ulBatch('epic')[0], f1 = five(); out.fresh = f1[4] === want && f1.slice(0, 4).every(id => !bt(id)); out.once = !five().some(bt); profile.tro = rkTro(3); troSync(); out.next = five().filter(bt).length === 1;
      rkAcc(0, rkTro(2)); for (let i = 0; i < 4; i++) { profile.dia = 100; pull(1, false, false, 'ul', true); } out.sub4 = ban().sub; profile.dia = 100; pull(1, false, false, 'ul', true); out.single = bt(gachaLast[0].id); out.subDone = ban().sub; CFG.GACHA = g0;
      rkAcc(0, rkTro(2)); profile.dia = 499; pull(5, false, false, 'ul', true); out.short = [profile.dia, profile.ulp ? profile.ulp.n : 0]; profile.dia = 500; pull(5, false, false, 'ul', true); out.cost = profile.dia; rkAcc(1, rkTro(5)); profile.dia = 500; pull(5, false, false, 'ul', true); out.no = profile.dia; return out; })()`);
    ok(r.on.join() === '0,2,3,4,5,6,6,8,8,0' && r.old === 0, `랭크 1~10 의 단계 (${r.on})`);
    ok(r.ban.first === '해금 픽업' && r.ban.title === '해금 픽업' && r.ban.pk === 20 && r.oldBan !== '해금 픽업' && !r.oldOk && r.r1 !== '해금 픽업', `배너 맨 앞 · 기존 계정과 랭크 1 에는 없음 (${JSON.stringify(r.ban)})`);
    ok(r.hi, '영웅 · 전설은 모두 이번 묶음 (2,000회)');
    ok(Math.abs(r.rate.legend - 2.2) < 1 && Math.abs(r.rate.common - 86.5) < 2, `확정을 쓴 뒤에는 등급 확률 그대로 (${JSON.stringify(r.rate)})`);
    ok(r.five, '새 묶음마다 5회 안에 묶음 지후 1명 이상 (300번)');
    ok(r.fresh && r.single, '확정은 5번째 · 안 가진 영웅 · 1회씩 뽑아도 같음');
    ok(r.once && r.next, '확정은 묶음마다 한 번 · 다음 단계에서 다시 생김');
    ok(r.ban.sub === '5회 안에 새 영웅 확정' && r.sub4 === '1회 안에 새 영웅 확정' && r.subDone === '영웅 · 전설은 모두 새 지후', `배너 글 (${[r.ban.sub, r.sub4, r.subDone]})`);
    ok(r.ban.five === '5회 모집' && r.ban.c === '500' && r.cost === 0 && r.short.join() === '499,0' && r.no === 500, `5회 ◆500 · 모자라거나 없는 배너면 다이아가 줄지 않음 (${JSON.stringify([r.cost, r.short, r.no])})`);
    for (const [sz, q] of [['412x915', 'rku=1&pt=1'], ['1280x720', 'rku=1']]) { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      await o.js(`(() => { ${PREP}; rkAcc(0, rkTro(2)); profile.dia = 5000; UI2.st.u3ban = ''; openTab('gacha'); u2Render(true); })()`); await new Promise(f => setTimeout(f, 900)); const t = await o.js(`$('ui2').innerText.replace(/\\s+/g, ' ')`); ok(/해금 픽업/.test(t) && /5회 안에 새 영웅 확정/.test(t) && /5회/.test(t) && !/10회 납치/.test(t), `${sz} 모집 화면에 배너와 5회 버튼 (${t.slice(0, 160)})`);
      const w = await o.js(`(() => { const b = [...document.querySelectorAll('#ui2 .pt-rc .pk button')].filter(e => e.offsetParent), g = [...document.querySelectorAll('#ui2 .pt-rc button')].filter(e => e.offsetParent && !e.closest('.pk')); return { n: b.length, sq: b.every(e => Math.abs(e.offsetWidth - e.offsetHeight) < 4), over: g.filter(e => e.getBoundingClientRect().right > innerWidth + 1).length }; })()`); ok(w.n === 20 && w.sq && !w.over, `${sz} 지후 줄이 찌그러지거나 밀어내지 않음 (${JSON.stringify(w)})`);
      if (process.argv[3]) await o.shot(`${process.argv[3]}/ul-${sz}.png`); ok(!o.errors.length, `${sz} 오류 0 (${JSON.stringify(o.errors.slice(0, 1))})`); } finally { o.close(); } }
  },
};

(async () => { const g = await aiOpen({ q: mode === 'tut' ? '' : 'rku=1' }); try { await T[mode](g); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); }
  ok(!g.errors.length, `오류 0 (${JSON.stringify(g.errors.slice(0, 2)).slice(0, 300)})`); g.close(); console.log(fail ? '실패 ' + fail : '모두 통과'); setTimeout(() => process.exit(fail ? 1 : 0), 200);
})().catch(e => { console.log('FAIL ' + String(e.message).slice(0, 400)); process.exit(1); });
