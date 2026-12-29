// 뽑기 값 인상과 보상 개편 시험 · node tools/aitest/eco-test.js <pass|flip|pull|gold|rank|quest|ach|ui> [사진 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · 날짜는 ST.off 로 옮긴다
const path = require('path');
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'pass', dir = process.argv[3];
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// ecAt('2026-12-30T00:00:00') = 한국 시간으로 그때라고 믿게 한다 · ecAcc() = 재화가 빈 계정
const PREP = `window.ecAt = s => { ST.ok = true; ST.off = Date.parse(s + '+09:00') - Date.now(); }; window.ecAcc = (o = {}) => { profile.dia = 0; profile.gold = 0; profile.items = {}; profile.mail = []; profile.shards = {}; profile.enh = {}; delete profile.eco; delete profile.enhOld; Object.assign(profile, o); }; window.ecN = k => profile.items[k] || 0;`;

const T = {
  async pass(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, sum = () => { let n = 0; for (let i = 1; i <= 30; i++) n += spGlow(i); return n; }, sp = o => { profile.sp = Object.assign({ s: compSeason().number, xp: 0, cl: 0, bx: 0 }, o); };
      ecAt('2026-12-29T23:59:00'); out.s5 = [compSeason().number, sum()]; ecAcc(); sp({ xp: 4500 }); spClaim(30); out.old = ecN('glowLegend');
      ecAt('2026-12-30T00:00:01'); out.s6 = [compSeason().number, sum(), spGlow(3), spGlow(4), spGlow(27), spGlow(30)];
      ecAcc(); sp({ xp: 4500 }); const c = spClaim(30); out.all = [ecN('glowLegend'), ecN('pull10'), ecN('legendRand'), c.g]; const c2 = spClaim(30); out.again = [ecN('glowLegend'), !!c2];
      ecAcc(); sp({ xp: 450 }); spClaim(2); out.two = ecN('glowLegend'); spClaim(3); out.three = ecN('glowLegend');
      ecAcc(); sp({ xp: 4500, cl: 30 }); out.miss = spReady(); const c3 = spClaim(30); out.fix = [ecN('glowLegend'), ecN('pull10'), c3 && c3.g, spReady()];
      ecAcc(); sp({ xp: 4500, cl: 30 }); out.fixAll = (spClaim(SP_N + 1), ecN('glowLegend'));
      ecAt('2027-01-13T00:00:01'); const p = spGet(); out.s7 = [p.s, p.gl || 0, p.cl, sum()]; return out; })()`);
    ok(r.s5.join() === '5,0' && r.old === 0, `시즌 5 는 그대로 (${r.s5} · ${r.old})`);
    ok(r.s6.join() === '6,45,4,0,4,9', `시즌 6 은 45개 (${r.s6})`);
    ok(r.all.join() === '45,3,1,45', `모두 받기: 전설조각 45 · 원래 보상 그대로 (${r.all})`);
    ok(r.again.join() === '45,false', `두 번은 안 준다 (${r.again})`);
    ok(r.two === 0 && r.three === 4, `3단계에서 4개 (${r.two} · ${r.three})`);
    ok(r.miss >= 1 && r.fix.join() === '45,0,45,0' && r.fixAll === 45, `옛 화면으로 먼저 받은 사람도 빠진 45개를 받는다 (${r.miss} · ${r.fix} · ${r.fixAll})`);
    ok(r.s7.join() === '7,0,0,45', `시즌 7 은 처음부터 (${r.s7})`);
    for (const [sz, q] of [['412x915', 'pt=1'], ['1280x720', '']]) { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      const m = await o.js(`(async () => { ${PREP}; ecAt('2026-12-27T12:00:00'); ecAcc(); profile.sp = { s: 6, xp: 1000, cl: 2, bx: 0 }; u2Set({ sp: true }); await new Promise(f => setTimeout(f, 900)); const L = [...document.querySelectorAll('#u5SpTr .gx')].map(e => e.textContent.trim()); return { n: L.length, t: [...new Set(L)].join('/') }; })()`);
      ok(m.n === 10 && m.t === '4/9', `${sz} 패스 칸에 전설조각 수가 보인다 (${JSON.stringify(m)})`); if (dir) await o.shot(path.join(dir, `pass-${sz}.png`)); ok(!o.errors.length, `${sz} 오류 0 ${o.errors.join(' ').slice(0, 200)}`); } finally { o.close(); } }
  },
  async flip(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}; ecAcc({ rkr: 1, enh: { fire: 1, water: 3, star: 4 } });
      ecAt('2026-12-27T23:59:59'); out.b = [ecoFlip(), ecoOn()]; ecAt('2027-01-01T00:00:01'); const W = AUTH.ok; AUTH.ok = false; out.w = [ecoFlip(), ecoOn()]; AUTH.ok = W;
      out.a = [ecoFlip(), ecoOn(), ecoFlip()]; out.old = JSON.stringify(profile.enhOld); ecAt('2026-12-27T00:00:00'); out.back = [ecoOn(), pCost(10)]; out.norm = [normProfile(JSON.parse(JSON.stringify(profile))).eco, JSON.stringify(normProfile(JSON.parse(JSON.stringify(profile))).enhOld)];
      ecAcc({ rkr: 1 }); ecAt('2027-01-01T00:00:05'); show('lobby'); profile.wins = 3; if (!profile.nick) profile.nick = 'AI시험'; window.__adOk = 1; return out; })()`);
    ok(r.b.join() === 'false,false', `23:59:59 에는 그대로 (${r.b})`); ok(r.w.join() === 'false,false', `접속이 끝나기 전에는 안 바뀐다 (${r.w})`);
    ok(r.a.join() === 'true,true,false', `0시에 한 번만 (${r.a})`); ok(r.old === '{"water":3,"star":4}', `그때 랭크를 적어 둔다 (${r.old})`);
    ok(r.back.join() === 'true,2500', `시계를 뒤로 돌려도 옛 값으로 안 돌아간다 (${r.back})`); ok(r.norm[0] === 1 && r.norm[1] === r.old, `다시 불러와도 남는다 (${r.norm})`);
    ok(await g.until('ecoOn()', 6000).then(() => true, () => false), '로비에 가만히 있어도 저절로 바뀐다');
  },
  async pull(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, C = () => [pCost(1), pCost(10), pCost(1, false, 'cu'), pCost(5, false, 'cu')].join(); const rt = f => { const b = profile.rtb; profile.rtb = { s: Math.max(stDay(), profile.seen | 0), got: 0 }; try { return f(); } finally { profile.rtb = b; } };
      ecAt('2026-12-27T12:00:00'); ecAcc({ rkr: 1 }); profile.p10f = { k: stDay(), n: 9 }; out.o = [C(), rt(() => pCost(10)), liteLeft()]; profile.dia = 5000; let t = ''; const T0 = u2Toast; u2Toast = x => { t = String(x); }; const G0 = showReveal, B0 = needOnline; showReveal = () => {}; needOnline = () => false;
      const P = buyPack; buyPack('lite'); buyPack('lite'); out.lo = profile.dia; out.txo = rtbTxt()[0];
      ecAt('2027-01-01T00:00:01'); ecAcc({ rkr: 1 }); profile.dia = 5000; const n0 = profile.pulls; pull(10, false, false, false, true); out.mid = [profile.dia, profile.pulls - n0, ecoOn(), t];
      out.n = [C(), rt(() => pCost(10)), rt(() => pCost(1))]; out.txn = rtbTxt()[0]; profile.p10f = { k: stDay(), n: 9 };
      profile.dia = 2499; pull(10, false, false, false, true); out.lack = [profile.dia, profile.pulls - n0]; profile.dia = 2500; pull(10, false, false, false, true); out.buy = [profile.dia, profile.pulls - n0];
      profile.dia = 249; pull(1); out.one = [profile.dia]; profile.dia = 250; pull(1); out.one.push(profile.dia);
      delete profile.liteD; profile.dia = 2000; buyPack('lite'); out.l1 = [profile.dia, liteLeft()]; buyPack('lite'); out.l2 = [profile.dia, t]; ecAt('2027-01-02T00:00:01'); out.l3 = [liteLeft(), (buyPack('lite'), profile.dia)];
      profile.dia = 0; ecAt('2027-01-02T12:00:00'); profile.p10f = { k: 0, n: 0 }; out.sat = p10Free(); u2Toast = T0; showReveal = G0; needOnline = B0; return out; })()`);
    ok(r.o.join('|') === '100,1000,200,1000|900|1', `바뀌기 전 값 (${r.o.join(' | ')})`); ok(r.lo === 3500, `바뀌기 전 Lite 는 여러 번 (${r.lo})`);
    ok(r.mid.slice(0, 3).join() === '5000,0,true' && /바뀌/.test(r.mid[3]), `0시를 넘긴 줄 모르고 누르면 돈이 안 나간다 (${r.mid})`);
    ok(r.n.join('|') === '250,2500,500,2500|2250|250', `바뀐 뒤 값 (${r.n.join(' | ')})`); ok(/100/.test(r.txo) && /250/.test(r.txn), `복귀 할인 글 (${r.txo} / ${r.txn})`);
    ok(r.lack.join() === '2499,0' && r.buy.join() === '0,10' && r.one.join() === '249,0', `모자라면 안 뽑힌다 (${r.lack} · ${r.buy} · ${r.one})`);
    ok(r.l1.join() === '1250,0' && r.l2[0] === 1250 && r.l3.join() === '1,500', `Lite 하루 한 번 · 750 그대로 (${r.l1} · ${r.l2} · ${r.l3})`); ok(r.sat === 1, `토요일 무료 10회 그대로 (${r.sat})`);
  },
  async gold(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, sum = (id, n) => { let x = 0, s = 0; for (let l = 1; l < n; l++) { const c = enhCost(id, l); x += c.gold; s += c.sh; } return [x, s]; }; const id = pubIds().find(i => CHARS[i].rarity === 'legend'), ep = pubIds().find(i => CHARS[i].rarity === 'epic');
      ecAcc({ rkr: 1 }); ecAt('2026-12-27T12:00:00'); out.o = sum(id, 4); profile.enh = { [id]: 4, [ep]: 3 }; out.bo = rsBack(id).gold; ecAt('2027-01-01T00:00:01'); ecoFlip();
      out.n = sum(id, 4); out.f = sum(id, 5)[0]; out.bn = rsBack(id).gold; profile.enh[ep] = 4; out.mix = rsBack(ep).gold; profile.enh['fire'] = 4; out.fresh = rsBack('fire').gold;
      delete profile.enh[id]; enhForget(id); profile.enh[id] = 4; out.again = rsBack(id).gold; out.rk5 = RK5.G.join();
      ecAcc({ rkr: 1 }); profile.owned[id] = 1; profile.shards[id] = 99; profile.gold = 99999; ecAt('2027-01-01T00:00:01'); enhUp(id); out.mid = [profile.gold, enhLv(id), ecoOn()]; enhUp(id); out.up = [profile.gold, enhLv(id)]; return out; })()`);
    ok(r.o.join() === '22500,45' && r.bo === 20250, `바뀌기 전 A → SS (${r.o} · 환급 ${r.bo})`); ok(r.n.join() === '45000,45' && r.f === 85000, `바뀐 뒤 45,000 · SSS 까지 85,000 · 조각 그대로 (${r.n} · ${r.f})`);
    ok(r.bn === 20250, `옛 값으로 올린 랭크는 옛 값으로 환급 (${r.bn})`); ok(r.mix === 29250, `옛 값 S + 새 값 SS (${r.mix})`); ok(r.fresh === 40500 && r.again === 40500, `새로 올린 것 · 초기화한 뒤 다시 올린 것 (${r.fresh} · ${r.again})`);
    ok(r.rk5 === '2500,5000,15000,20000', '옛 기록 변환 표는 그대로'); ok(r.mid.join() === '99999,1,true' && r.up.join() === '94999,2', `0시를 넘긴 첫 누르기는 다시 보여 주기만 (${r.mid} · ${r.up})`);
  },
  async rank(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, D = r => rkGift(r).filter(x => x.kind === 'diamonds').reduce((a, x) => a + x.amount, 0), ml = () => profile.mail.filter(m => /^(eco-rank|rk-back)$/.test(m.id)).map(m => m.id + ':' + m.rewards.filter(x => x.kind === 'diamonds').reduce((a, x) => a + x.amount, 0)).join('|');
      ecAt('2026-12-27T12:00:00'); ecAcc({ rkr: 1, ul: 0 }); out.o = [2, 3, 7, 10, 31].map(D).join(); ecAt('2027-01-01T00:00:01'); ecoFlip(); out.n = [2, 3, 7, 10, 31].map(D).join(); out.etc = JSON.stringify(rkGift(4)); out.tbl = JSON.stringify(RKU.RW[2]);
      for (const k of [10, 20, 1]) { ecAcc({ rkr: k, ul: 1 }); ecoFlip(); ecoFlip(); rkBack(); out['m' + k] = ml(); }
      ecAcc({ ul: 1 }); profile.rkr = undefined; profile.tro = rkTro(10); troSync(); ecoFlip(); rkBack(); out.both = ml();
      ecAcc({ ul: 1 }); profile.rkr = undefined; profile.tro = rkTro(10); troSync(); rkBack(); out.back = ml();
      ecAcc({ ul: 0, rkr: 1 }); ecoFlip(); profile.dia = 0; rkGive(1, 3); out.neu = [profile.dia, ml()].join();
      ecAcc({ ul: 0, rkr: 2 }); rkGive(2, 3); out.late = [profile.dia, ml()].join(); return out; })()`);
    ok(r.o === '500,200,500,1000,500' && r.n === '1000,400,1000,2000,1000', `다이아 2배 (${r.o} → ${r.n})`); ok(/boxHigh/.test(r.etc) && /"amount":3/.test(r.etc) && /500/.test(r.tbl), `다른 보상 · 표는 그대로 (${r.etc})`);
    ok(r.m10 === 'eco-rank:3750' && r.m20 === 'eco-rank:8750' && r.m1 === '', `소급 우편 한 통 (${r.m10} · ${r.m20} · ${r.m1})`);
    ok(r.both === 'rk-back:7500' && r.back === 'rk-back:7500', `랭크 보상을 아직 안 받은 계정은 2배로 한 통만 (${r.both} · ${r.back})`);
    ok(r.neu === '1400,', `새 계정 랭크 3 까지 (${r.neu})`); ok(r.late === '400,eco-rank:500', `0시를 넘긴 뒤 첫 판에서 랭크업 (${r.late})`);
  },
  async quest(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, nq = () => { profile.daily.q = { v: 6, progress: {}, awarded: {}, tiers: [], points: 0 }; }, L = () => dqList().map(q => q.key).join(); const sum = () => dqList().reduce((a, q) => a + q.points, 0);
      ecAt('2026-12-27T12:00:00'); ecAcc({ rkr: 1 }); delete profile.gq; dq(); nq(); out.o = [L(), sum()]; questAdd('games', 5); questAdd('wins', 1); out.off = [gqReady(), ACH.map(achDia).join()];
      ecAt('2027-01-03T12:00:00'); ecoFlip(); dq(); nq(); delete profile.gq; out.n = [L(), sum()]; out.dia = ACH.map(a => a.key + achDia(a)).join();
      for (let i = 0; i < 5; i++) questAdd('games'); out.g = [dq().awarded.games, dq().awarded.games5, dq().points].join(); questAdd('kills', 100); questAdd('wins'); questAdd('shopBuy'); questAdd('login'); out.all = [dq().points, !!dq().allDone].join();
      out.r = gqReady(); out.c = [gqClaim('c'), gqClaim('r'), gqClaim('e'), gqClaim('c')].join(); out.it = [ecN('glowCommon'), ecN('glowRare'), ecN('glowEpic')].join();
      questAdd('wins', 8); const v9 = gqState().v.e; ecAt('2027-01-04T00:00:01'); out.mon = [v9, gqState().v.e | 0, gqState().v.c | 0].join(); questAdd('wins', 4); ecAt('2027-01-05T00:00:01'); out.tue = [gqState().v.e, gqState().v.r | 0].join(); questAdd('wins', 6); out.e = [gqClaim('e'), ecN('glowEpic'), gqClaim('e')].join();
      ecAt('2027-01-04T12:00:00'); out.back = [gqState().v.e, gqClaim('e')].join(); return out; })()`);
    ok(r.o.join('|') === 'login,games,kills,wins,gacha,shopBuy|600', `바뀌기 전 (${r.o.join(' | ')})`); ok(r.off[0] === 0 && r.off[1] === '50,50,100,100,100,100,10,30', `바뀌기 전에는 조각 퀘스트 없음 (${r.off.join(' | ')})`);
    ok(r.n.join('|') === 'login,games,kills,wins,games5,shopBuy|600', `뽑기 1회 → 게임 5회 · 600점 그대로 (${r.n.join(' | ')})`); ok(r.dia === 'days60,wins100,kills150,dailyAll150,epic120,legend200,flawless50,dfWave40', `업적 다이아 (${r.dia})`);
    ok(r.g === 'true,true,200' && r.all === '600,true', `뽑기 없이 하루 모두 완료 (${r.g} · ${r.all})`); ok(r.r === 2 && r.c === 'true,true,false,false' && r.it === '100,26,0', `매일 두 개 받기 (${r.r} · ${r.c} · ${r.it})`);
    ok(r.mon === '9,0,0', `월요일에 주간이 새로 (${r.mon})`); ok(r.tue === '4,0' && r.e === 'true,70,false', `화요일에는 이어진다 (${r.tue} · ${r.e})`); ok(r.back === '10,false', `시계를 되돌려도 다시 못 받는다 (${r.back})`);
  },
  async ach(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, av = Object.keys(AVATARS), pair = id => AVATARS[id].title, keys = new Set();
      ecAt('2026-12-27T12:00:00'); ecAcc({ rkr: 1 }); profile.titles = ['holeinone', 'newbie']; profile.avs = []; profile.frames = ['none']; delete profile.ag; out.off = agReady().length;
      const t = TITLES.map(x => x.id), a = av.filter(x => !pair(x)), f = FRAMES.map(x => x.id), all = ['legend', 'epic', 'rare', 'common', 'none'], cnt = (k, id) => all.reduce((n, g) => n + ((ACG[g][k] || '').split(' ').includes(id) ? 1 : 0), 0);
      out.bad = [...t.filter(x => cnt('t', x) !== 1), ...a.filter(x => cnt('a', x) !== 1), ...f.filter(x => cnt('f', x) !== 1)]; out.gone = all.flatMap(g => [...(ACG[g].t || '').split(' ').filter(x => x && !t.includes(x)), ...(ACG[g].a || '').split(' ').filter(x => x && !a.includes(x)), ...(ACG[g].f || '').split(' ').filter(x => x && !f.includes(x))]);
      out.n = all.slice(0, 4).map(g => ['t', 'a', 'f'].reduce((n, k) => n + (ACG[g][k] || '').split(' ').filter(Boolean).length, 0)).join(); const hi = av.find(x => pair(x) === 'holeinone'); out.key = [agKey('av', hi), agKey('ti', 'holeinone')].join(); out.top = agTier(agKey('av', av.find(x => AVATARS[x].rank === 1)));
      ecAt('2027-01-01T00:00:01'); ecoFlip(); profile.titles = ['holeinone', 'newbie', 'hero']; profile.avs = hi ? [hi] : []; delete profile.ag; profile.agc = normProfile({ v: 1, titles: ['holeinone', 'newbie'], frames: ['none', 'lv5'], ag: ['fr:lv5'] }).agc; out.old = profile.agc.join(); out.rd = agReady().length; const c = agClaimAll(); out.c = [c.legend, c.epic, c.rare, c.common].join(); const c2 = agClaimAll(); out.c2 = [c2.legend, c2.epic, c2.rare, c2.common].join(); out.it = [ecN('glowLegend'), ecN('glowCommon')].join();
      profile.titles.push('zeus'); profile.avs.push('av_sss'); out.next = agReady().join(); const ok0 = FRAMES.find(x => x.id === 'lv5'); profile.frames = ['none']; out.fr = [agReady().includes(agKey('fr', 'lv5'))]; profile.frames.push('lv5'); out.fr.push(agReady().includes(agKey('fr', 'lv5'))); return out; })()`);
    ok(r.bad.length === 0 && r.gone.length === 0, `칭호 · 이미지 · 테두리가 저마다 한 칸 (${r.bad} / ${r.gone})`); ok(r.n === '12,31,34,23', `단계마다 수 (${r.n})`);
    ok(r.key === 'ti:holeinone,ti:holeinone' && r.top === '', `칭호와 짝인 이미지는 한 번만 · 순위 이미지는 없음 (${r.key} · ${r.top})`); ok(r.off === 0, '바뀌기 전에는 없음');
    ok(r.rd === 2 && r.c === '10,0,0,300' && r.c2 === '0,0,0,0' && r.it === '10,300', `모두 받기 · 평생 한 번 (${r.rd} · ${r.c} · ${r.c2} · ${r.it})`); ok(r.old === 'ti:holeinone,ti:newbie' && r.next === 'av:av_sss' && r.fr.join() === 'false,false', `새로 얻은 칭호 · 테두리는 없음 · 이미지는 그대로 (${r.old} · ${r.next} · ${r.fr})`);
    await Promise.all([['412x915', 'pt=1'], ['1280x720', '']].map(async ([sz, q]) => { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      const m = await o.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)); ecAt('2027-01-01T12:00:00'); ecAcc({ rkr: 5, ul: 1 }); ecoFlip(); titleCheck(); profile.titles = [...new Set([...profile.titles, 'holeinone', 'newbie', 'hero', 'insider'])]; delete profile.ag; profile.agc = profile.titles.map(x => 'ti:' + x); u2Set({ profile: true, pfTab: 'title', pfSel: { ti: 'holeinone' } }); await W(900); const q = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); const a = { ag: q('.pfr-dt .ag').map(e => e.textContent.trim()).join(), all: q('[data-pf="agall"]').length, sum: Object.values(agSum(agReady())).join() }; return a; })()`);
      if (dir) await o.shot(path.join(dir, `ach-${sz}.png`)); const c = await o.tap('[data-pf="agall"]'); const z = await o.js(`(async () => { await new Promise(f => setTimeout(f, 700)); return [ecN('glowLegend'), ecN('glowEpic'), ecN('glowRare'), ecN('glowCommon')].join() + '|' + agReady().length; })()`);
      ok(/10/.test(m.ag) && m.all === 1 && z === m.sum + '|0' && /^[1-9]/.test(m.sum), `${sz} 프로필에서 보고 모두 받기 (${JSON.stringify(m)} · ${z} · ${JSON.stringify(c)})`); if (dir) await o.shot(path.join(dir, `ach-${sz}-got.png`)); ok(!o.errors.length, `${sz} 오류 0 ${o.errors.join(' ').slice(0, 300)}`); } finally { o.close(); } }));
  },
  async ui() { /* 12-31 과 1-1 의 같은 화면 · 사진 폴더가 있으면 찍는다 · node … ui <폴더> <화면> <크기> */
    const V = { rc: "UI2.st.tab = 'shop'; UI2.st.u3ban = 'std'; openTab('gacha')", nw: "UI2.st.u3ban = ''; openTab('gacha')", shop: "openTab('shop')", quest: "UI2.st.tab = 'battle'; u2Set({ qs: 'quest' })" };
    const only = process.argv[4], szs = process.argv[5] ? [process.argv[5]] : ['412x915', '1280x720'];
    await Promise.all(szs.map(async sz => { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q: sz[0] === '4' ? 'pt=1' : '' }); try {
      for (const d of ['2026-12-27', '2027-01-01']) for (const k of Object.keys(V)) { if (only && only !== '-' && only !== k) continue;
        const t = await o.js(`(async () => { ${PREP}; ecAt('${d}T12:00:00'); ecAcc({ rkr: 5, ul: 1, dia: 12340, gold: 45000 }); profile.p10f = { k: stDay(), n: 9 }; ecoFlip(); ${V[k]}; u2Render(); await new Promise(f => setTimeout(f, 1200)); return document.querySelector('#ui2').innerText.replace(/\\s+/g, ' '); })()`);
        if (k === 'shop') ok(d < '2027' ? /납치하러 가기 100/.test(t) && !/납치하러 가기 250/.test(t) : /납치하러 가기 250/.test(t) && !/납치하러 가기 100/.test(t), `${sz} ${d} 상점 카드의 값`);
        if (k === 'quest') { ok(d < '2027' ? /지후 뽑기/.test(t) && !/빛나는 조각/.test(t) : /게임 5회 플레이하기/.test(t) && /매주 게임 10회 승리/.test(t) && !/지후 뽑기/.test(t), `${sz} ${d} 일일 퀘스트`); if (d > '2027') await o.js(`(async () => { questAdd('games', 3); questAdd('wins', 1); gqClaim('r'); u2Render(true); await new Promise(f => setTimeout(f, 500)); u5GainEnd && document.getElementById('u5Gain') && document.getElementById('u5Gain').remove(); const c = document.querySelector('#ui2 .pt-q .in'); if (c) c.scrollTop = 9999; await new Promise(f => setTimeout(f, 300)); })()`); }
        if (k === 'rc') ok(d < '2027' ? /1월 1일부터 10회 ◆3,000/.test(t) && /1,000/.test(t) : !/1월 1일부터/.test(t) && /2,500/.test(t) && /250/.test(t), `${sz} ${d} 모집 화면의 값과 예고`);
        if (dir) await o.shot(path.join(dir, `${k}-${sz}-${d.slice(0, 4)}.png`)); }
      if (!only) { const r = await o.js(`(() => { ${PREP}; ecAt('2026-12-27T23:59:50'); ecAcc({ rkr: 5, ul: 1, dia: 5000 }); profile.p10f = { k: stDay(), n: 9 }; const n = profile.pulls; pull(10); const a = GP.on; ecAt('2027-01-01T00:00:05'); gpGo(); return [a, GP.on, profile.dia, profile.pulls - n, ecoOn()]; })()`); ok(r.join() === 'true,false,5000,0,true', `${sz} 서명하는 사이에 0시가 지나면 돈이 안 나간다 (${r})`); }
      ok(!o.errors.length, `${sz} 오류 0 ${o.errors.join(' ').slice(0, 300)}`); } finally { o.close(); } }));
  },
};

(async () => { if (!T[mode]) { console.log('갈래: ' + Object.keys(T).join(' ')); process.exit(2); }
  const g = await aiOpen(); try { await T[mode](g); ok(!g.errors.length, '오류 0 ' + g.errors.join(' ').slice(0, 300)); } catch (e) { ok(false, String(e && e.message || e).slice(0, 400)); } finally { g.close(); }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0); })();
