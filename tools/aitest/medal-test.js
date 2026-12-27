// 훈장 · 배너 · 지후 이벤트 시험 (R4.4) · node tools/aitest/medal-test.js <engine|shop|banner|cq|bot|ui> [스크린샷 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'engine', shotDir = process.argv[3] || '';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

const T = {
  async engine(g) {
    const r = await g.js(`(() => {
      const a = normProfile({}), b = normProfile({ v: 1, md: -5, bns: { nope: 1, deco: 1 }, bn: 'moon', cq: { as1: { i: 2, v: 3, g: [0, 1] }, zz: { i: 1 } } });
      return { a: [a.md, JSON.stringify(a.bns), a.bn, JSON.stringify(a.mdq.v), JSON.stringify(a.cq)], b: [b.md, Object.keys(b.bns).join(), b.bn, Object.keys(b.cq).join(), b.cq.as1.i],
        s1: bnSrc('moon', true), s2: bnSrc('deco', true), s3: bnSrc('xx'), s4: bnSrc(''), h: (profile.bns = { deco: 1 }, bnHas('deco') && !bnHas('moon')) }; })()`);
    ok(r.a[0] === 0 && r.a[1] === '{}' && r.a[2] === '' && r.a[3] === '[0,0,0]' && r.a[4] === '{}', '새 프로필 칸 ' + JSON.stringify(r.a));
    ok(r.b[0] === 0 && r.b[1] === 'deco' && r.b[2] === '' && r.b[3] === 'as1' && r.b[4] === 2, '잘못된 칸 정리 ' + JSON.stringify(r.b));
    ok(r.s1 === 'icons/bn/moon-s.svg' && r.s2 === 'icons/bn/deco.svg' && r.s3 === '' && r.s4 === '', 'bnSrc ' + [r.s1, r.s2, r.s3, r.s4]);
    ok(r.h, 'bnHas');
    const q = await g.js(`(() => { profile.md = 0; profile.mdq = { d: '', v: [0,0,0], g: [0,0,0] };
      mdqAdd('games', 3); const t1 = mdqTake(0), t2 = mdqTake(0), t3 = mdqTake(1), md1 = profile.md, rd = mdqReadyN();
      mdqAdd('wins', 5); mdqAdd('kills', 250); const rd2 = mdqReadyN();
      profile.mdq.d = '2000-1-1'; mdqDay(); const v0 = profile.mdq.v.join(), g0 = profile.mdq.g.join();
      const sp = mdSpend(1e9, '시험'), md2 = profile.md; const gv = mdGive(50, '시험');
      return { t1, t2, t3, md1, rd, rd2, v0, g0, sp, md2, gv, md3: profile.md }; })()`);
    ok(q.t1 === 100 && q.md1 === 100, '쉬움 받기 +100');
    ok(q.t2 === 0, 'double take: 두 번째는 0');
    ok(q.t3 === 0, '덜 찬 칸은 0');
    ok(q.rd === 0 && q.rd2 === 2, '받을 수 있는 칸 수 ' + q.rd + '/' + q.rd2);
    ok(q.v0 === '0,0,0' && q.g0 === '0,0,0', 'day rollover: 진행 · 받음 초기화');
    ok(q.sp === false && q.md2 === 100, '훈장 부족이면 못 씀 · 음수 안 됨');
    ok(q.gv === 150 && q.md3 === 150, 'mdGive');
  },
  async shop(g) {
    const r = await g.js(`(() => { profile.md = 1e5; profile.bns = {}; profile.mdb = { d: '', n: {} }; profile.comp = Object.assign(profile.comp || {}, { peak: COMP_TIER_POINTS[13] });
      const pk = mdPeak(), a1 = mdBuy('t_dia'), a2 = mdBuy('t_ace'), a3 = mdBuy('t_dia'), d1 = profile.dia;
      const L = [mdBuy('dia100'), mdBuy('dia100'), mdBuy('dia100'), mdBuy('dia100')].map(x => x.ok ? 'ok' : x.why), d2 = profile.dia;
      profile.mdb.d = '2000-1-1'; const d5 = mdBuy('dia100').ok;
      profile.md = 0; const m0 = mdBuy('deco').why;
      delete profile.comp; profile.md = 1e5; const pk0 = mdPeak(), ir = mdBuy('t_iron').ok, br = mdBuy('t_brz').why;
      const k0 = profile.keys | 0, kb = mdBuy('kbox').ok, k1 = profile.keys | 0;
      return { pk, a1: a1.ok, a2: a2.why, a3: a3.why, L, dd: d2 - d1, d5, m0, pk0, ir, br, kb, kk: k1 - k0, own: bnHas('t_dia'), bad: mdBuy('nope').why }; })()`);
    ok(r.pk === 5, '최고 티어 다이아 = 5 (' + r.pk + ')');
    ok(r.a1 && r.own, '다이아 배너 구매');
    ok(r.a2 === 'tier', '에이스 배너는 tier 로 막힘');
    ok(r.a3 === 'own', '이미 보유');
    ok(r.L.join() === 'ok,ok,ok,lim' && r.dd === 300, '◆100 하루 3번 · ' + r.L.join() + ' · +' + r.dd);
    ok(r.d5, 'day rollover: 다음 날 다시 삼');
    ok(r.m0 === 'md', '훈장 부족');
    ok(r.pk0 === 0 && r.ir && r.br === 'tier', 'no comp: 아이언만');
    ok(r.kb && r.kk === 1, '열쇠 상자 = 열쇠 +1');
    ok(r.bad === 'none', '없는 상품');
  },
  async ui(g) {
    const path = require('path'), shot = n => shotDir ? g.shot(path.join(shotDir, n)) : null;
    await g.js(`(() => { profile.md = 23456; profile.level = Math.max(profile.level, 20); profile.comp = Object.assign(profile.comp || {}, { peak: COMP_TIER_POINTS[13] }); profile.bns = { deco: 1 }; mdqAdd('games', 3); save(); UI2.st.u3store = 'shop'; openTab('shop'); u2Set({ u3cat: 'medal' }); })()`);
    await g.until(`!!document.querySelector('#ui2 .u5-mdq')`, 4000).catch(() => {});
    const r = await g.js(`(() => ({ q: document.querySelectorAll('#ui2 .u5-mdq .q').length, bn: document.querySelectorAll('#ui2 .u5-card.bnw').length, md: (document.querySelector('#ui2 .u5-shl .hd') || {}).textContent || '' }))()`);
    ok(r.q === 3, '훈장 퀘스트 3칸 (' + r.q + ')');
    ok(r.bn === 20, '배너 카드 20칸 (' + r.bn + ')');
    ok(/23,456/.test(r.md), '보유 훈장 표시');
    await shot('shop.png'); await new Promise(res => setTimeout(res, 600));
    const t = await g.tap('#ui2 .u5-mdq .q .u5-btn.y'); const after = await g.js('profile.md');
    ok(after === 23556, '받기 버튼을 진짜로 눌러 +100 (' + after + ') ' + JSON.stringify(t || ''));
    await g.js(`(() => { profile.bns.moon = 1; bnEquip('moon'); u2Set({ u3store: '', profile: false }); openTab('lobby'); })()`);
    await g.until(`!!document.querySelector('#ui2 .u5-pf .bnimg')`, 4000).catch(() => {});
    ok(await g.js(`!!document.querySelector('#ui2 .u5-pf .bnimg[src*="moon"]')`), '로비 프로필 줄에 배너');
    await shot('lobby.png');
    await g.js(`u2Set({ profile: true, pfTab: 'banner' })`);
    await new Promise(res => setTimeout(res, 1500));
    const pb = await g.js(`({ n: document.querySelectorAll('#ui2 .pfr-ls .bt').length, on: document.querySelectorAll('#ui2 .pfr-ls .bt .ck').length })`);
    ok(pb.n === 22 && pb.on === 1, '프로필 배너 탭 22칸 · 장착 1 ' + JSON.stringify(pb));
    await shot('pfbanner.png');
    const vs = await g.js(`(() => { const o = [S.pf, S.deck, S.nick, S.lvl]; S.pf = { a: { bn: 'moon' }, e: { bn: 'zz' } }; S.deck = { a: [], e: [] }; S.nick = { a: 'A', e: 'E' }; S.lvl = { a: 1, e: 1 }; let h = ''; try { h = tlIntro(false, () => ''); } finally { [S.pf, S.deck, S.nick, S.lvl] = o; } return { a: (h.match(/tlibn/g) || []).length }; })()`);
    ok(vs.a === 1, 'VS 인트로: 아는 배너만 (' + vs.a + ')');
    await g.js(`(() => { const gx = document.getElementById('u5Gain'); if (gx) gx.remove(); U5G.q = []; U5G.i = 0; u2Set({ profile: false }); ST.off = 0; profile.cq = {}; profile.owned.assassin = 1; profile.md = 0; evOpen('cq_as1'); })()`);
    await new Promise(res => setTimeout(res, 900));
    const ev = await g.js(`(() => ({ st: document.querySelectorAll('#evHub .cq-st').length, lock: document.querySelectorAll('#evHub .cq-st.lock').length, q: [...document.querySelectorAll('#evHub .cq-st.lock b')].map(x => x.textContent).join(), bn: !!document.querySelector('#evHub .cq-bn img'), nav: /암살해라/.test((document.querySelector('#evHub .e5h h1') || {}).textContent) }))()`);
    ok(ev.st === 5 && ev.lock === 4 && /\?\?\?/.test(ev.q), '이벤트 단계 5칸 · 다음 단계는 ??? ' + JSON.stringify(ev));
    ok(ev.bn && ev.nav, '이벤트 배너 · 제목');
    await shot('event.png');
    const tp = await g.tap('#evHub [data-cqg="as1"]'); await new Promise(res => setTimeout(res, 300));
    const md = await g.js('profile.md');
    ok(md === 100, '받기 버튼을 진짜로 눌러 훈장 +100 (' + md + ') ' + JSON.stringify(tp || ''));
  },
  async banner(g) {
    const r = await g.js(`(() => { profile.bns = {}; profile.bn = '';
      const e1 = bnEquip('moon'); profile.bns.moon = 1; const e2 = bnEquip('moon'), eq = profile.bn, e3 = bnEquip(''), eq2 = profile.bn, e4 = bnEquip('zz');
      const h1 = bnHtml('zz'), h2 = bnHtml('moon', { still: true }), h3 = bnHtml('moon'), h4 = bnHtml('');
      BSET.low = true; const h5 = bnHtml('moon'); BSET.low = false;
      return { e1, e2, eq, e3, eq2, e4, h1, h2, h3, h4, h5 }; })()`);
    ok(r.e1 === false, '없는 배너는 장착 못 함');
    ok(r.e2 === true && r.eq === 'moon', '장착');
    const ov = await g.js(`(() => { profile.bn = ''; u2Render(); const el = document.querySelector('#ui2 .u5-pf'); const o1 = el ? getComputedStyle(el).overflow : 'none'; profile.bns.moon = 1; profile.bn = 'moon'; u2Render(); const o2 = el ? getComputedStyle(document.querySelector('#ui2 .u5-pf')).overflow : 'none'; profile.bn = ''; u2Render(); return { o1, o2 }; })()`);
    ok(ov.o1 === 'visible' && ov.o2 === 'hidden', '로비 프로필 줄: 배너 없으면 테두리 빛이 안 잘림 ' + JSON.stringify(ov));
    ok(r.e3 === true && r.eq2 === '', '빈 배너로 해제');
    ok(r.e4 === false, 'unknown bn 장착 거절');
    ok(r.h1 === '' && r.h4 === '', 'unknown bn → 빈 html');
    ok(/moon-s\.svg/.test(r.h2) && /moon\.svg/.test(r.h3) && !/moon-s/.test(r.h3), 'bnHtml 멈춤 · 움직임');
    ok(/moon-s\.svg/.test(r.h5), '저사양이면 늘 멈춘 판');
    const n = await g.js(`(() => { profile.bns = { moon: 1 }; profile.bn = 'moon'; FB.noBn = false; const d1 = lbAddBn({}); FB.noBn = true; const d2 = lbAddBn({}); FB.noBn = false; profile.bn = ''; const d3 = lbAddBn({});
      return { d1: d1.bn, d2: 'bn' in d2, d3: 'bn' in d3, i1: bnIn('<script>'), i2: bnIn('moon'), i3: bnIn(5) }; })()`);
    ok(n.d1 === 'moon' && !n.d2 && !n.d3, '순위 문서 bn (규칙 게시 전 · 장착 없음이면 뺌)');
    ok(n.i1 === '' && n.i2 === 'moon' && n.i3 === '', 'unknown bn: 남이 보낸 값 거름');
  },
  async cq(g) {
    const r = await g.js(`(() => { ST.off = 0; profile.cq = {}; profile.md = 0; profile.dia = 0; profile.mail = []; delete profile.owned.assassin; profile.titles = (profile.titles || []).filter(x => x !== 'asking');
      const live = cqLive(); cqAdd('assassin', 'kill', 99); const st0 = JSON.stringify(profile.cq.as1 || null);
      cqCheck(); const take0 = cqTake('as1');
      profile.owned.assassin = 1; cqCheck(); const take1 = cqTake('as1'), md1 = profile.md, take1b = cqTake('as1');
      cqAdd('assassin', 'amb', 15); const take2 = cqTake('as1'), dia2 = profile.dia;
      profile.enh.assassin = 3; cqCheck(); const take3 = cqTake('as1'), ti3 = hasTitle('asking');
      cqAdd('assassin', 'pull', 15); const take4 = cqTake('as1'), fr4 = profile.frames.includes('asx');
      cqAdd('assassin', 'kill', 50); const take5 = cqTake('as1'), bn5 = bnHas('j_as'), i5 = profile.cq.as1.i, take6 = cqTake('as1');
      cqAdd('lament', 'mode', 10); const lmv = profile.cq.lm1.v;
      ST.off = CQ_T1 - Date.now() + 60000; const live2 = cqLive(); cqAdd('lament', 'mode', 1); const lmv2 = profile.cq.lm1.v, takeEnd = cqTake('lm1');
      const m1 = cqEnd(), m2 = cqEnd(), mails = (profile.mail || []).filter(m => /애도해라/.test(m.title || '')).length; ST.off = 0;
      return { live, st0, take0, take1, md1, take1b, take2, dia2, take3, ti3, take4, fr4, take5, bn5, i5, take6, lmv, live2, lmv2, takeEnd, m1, m2, mails }; })()`);
    ok(r.live, '오늘은 이벤트 기간');
    ok(r.st0 === 'null' || /"v":0/.test(r.st0), '지금 단계가 아닌 진행은 안 셈 ' + r.st0);
    ok(r.take0 === false, '1단계: 암살 지후 없으면 못 받음');
    ok(r.take1 && r.md1 === 100 && !r.take1b, '1단계 훈장 +100 · double take 막음');
    ok(r.take2 && r.dia2 === 300, '2단계 다이아 +300');
    ok(r.take3 && r.ti3, '3단계 칭호 암살왕');
    ok(r.take4 && r.fr4, '4단계 특별 테두리');
    ok(r.take5 && r.bn5 && r.i5 === 5 && !r.take6, '5단계 배너 · 끝');
    ok(r.lmv === 10, '애도 1단계 진행 10');
    ok(!r.live2 && r.lmv2 === 10 && r.takeEnd === false, 'after end: 더 안 세고 못 받음');
    ok(r.m1 === 1 && r.m2 === 0 && r.mails === 1, 'after end: 미수령 보상 우편 한 번 (' + r.m1 + '/' + r.m2 + '/' + r.mails + ')');
    const fx = await g.js(`(() => { const ok0 = AUTH.ok; AUTH.ok = false; ST.off = CQ_T1 - Date.now() + 60000; profile.cq = { lm1: { i: 0, v: 10, g: [] } }; const n0 = cqEnd(), e0 = !!profile.cq._end; AUTH.ok = ok0; ST.off = 0;
      profile.cq = { _end: 1, as1: { i: 1, v: 0, g: [0] } }; cqAdd('assassin', 'amb', 15); const v1 = profile.cq.as1.v, t1 = cqTake('as1');
      const ach = JSON.stringify(u4Ach()), qs = String(qsHtml('frame') || ''); return { n0, e0, v1, t1, achEv: /그림자 일격|흑백의 애도/.test(ach + qs) }; })()`);
    ok(fx.n0 === 0 && !fx.e0, '서버 시각 전에는 cqEnd 가 안 돎 (_end 안 찍힘)');
    ok(fx.v1 === 0 && fx.t1 === false, '_end 뒤에는 세지도 받지도 않음');
    ok(!fx.achEv, '이벤트 테두리는 업적 목록에 안 나옴');
    const rf = await g.js(`(() => { const box = document.createElement('div'); box.id = 'intro'; box.innerHTML = '<div class="tli-bn e"></div><div class="tli-p e"><span class="tlipf"></span></div>'; const old = document.getElementById('intro'); if (old) old.id = 'intro-old';
      document.body.appendChild(box); const o = [S.pf, S.deck, S.nick]; const op = ME() === 'a' ? 'e' : 'a'; S.pf = { [ME()]: {}, [op]: { bn: 'moon', fr: 's20', ph: 'fire' } }; S.deck = { a: ['fire'], e: ['fire'] }; S.nick = { a: 'A', e: 'E' };
      let r; try { tliRefill(op); r = { bn: /moon/.test(box.querySelector('.tli-bn.e').innerHTML), pf: /pf-ring/.test(box.querySelector('.tlipf').innerHTML) }; } finally { [S.pf, S.deck, S.nick] = o; box.remove(); if (old) old.id = 'intro'; } return r; })()`);
    ok(rf.bn && rf.pf, '친선전: 상대 정보가 늦게 와도 인트로 배너 · 테두리를 다시 채움 ' + JSON.stringify(rf));
    const h = await g.js(`(() => { ST.off = 0; profile.cq = {}; profile.owned.assassin = 1; profile.cq.as1 = { i: 4, v: 0, g: [0,1,2,3] }; return 1; })()`);
    await g.start();
    const v = await g.js(`(() => { const me = ME(), op = me === 'a' ? 'e' : 'a', u = makeUnit(me, 'assassin', 1, 100, 100), t = makeUnit(op, 'fire', 1, 140, 100); S.units.push(u, t); S.phase = 'combat';
      const v0 = profile.cq.as1.v; dealDamage(u, t, 1e7, {}); const t2 = makeUnit(op, 'fire', 1, 160, 100); S.units.push(t2); const e = makeUnit(op, 'fire', 1, 180, 100); S.units.push(e); dealDamage(e, t2, 1e7, {});
      return profile.cq.as1.v - v0; })()`);
    ok(v === 1, '실제 처치 훅: 암살 지후 처치만 셈 · 같은 편끼리는 안 셈 (' + v + ')');
  },
  async bot(g) {
    const r = await g.js(`(() => { const deck = ['fire', 'ice', 'sword', 'assassin', 'lament'];
      const a = JSON.stringify(botLook(30, 'x1', { deck })), b = JSON.stringify(botLook(30, 'x1', { deck }));
      let bad = 0, inv = 0, bn1 = 0, bn60 = 0, tierOver = 0, av = 0, lim = 0, ti = 0, fr = 0;
      for (let i = 0; i < 1000; i++) { const L = botLook(1 + (i % 70), 's' + i, { deck, tier: i % 10 });
        if (BOT_NO.has(L.ti) || BOT_NO.has(L.ph) || (AVATARS[L.ph] && (AVATARS[L.ph].rank || BOT_NO.has(AVATARS[L.ph].title)))) bad++;
        if (!hasKey(FRAME, L.fr) || (L.ti && !hasKey(TITLE, L.ti)) || (L.bn && !hasKey(BANNERS, L.bn)) || !(hasKey(CHARS, L.ph) || hasKey(SKINS, L.ph) || hasKey(AVATARS, L.ph))) inv++;
        if (L.bn && BANNERS[L.bn].k === 'tier' && BANNERS[L.bn].t > i % 10) tierOver++;
        if (AVATARS[L.ph]) av++; if (BOT_LIM_AV.includes(L.ph)) lim++; if (L.ti) ti++; if (L.fr !== 'none') fr++; }
      for (let i = 0; i < 300; i++) { if (botLook(1, 'l' + i, { deck }).bn) bn1++; if (botLook(60, 'h' + i, { deck }).bn) bn60++; }
      const orig = rng; let calls = 0; rng = (...x) => (calls++, orig(...x)); try { for (let i = 0; i < 50; i++) botLook(40, 'r' + i, { deck }); } finally { rng = orig; }
      return { same: a === b, bad, inv, tierOver, bn1, bn60, calls, av, lim, ti, fr }; })()`);
    ok(r.same, '같은 봇은 늘 같은 모습');
    ok(r.bad === 0, '운영 · 후원 · 순위 꾸미기는 안 씀 (' + r.bad + ')');
    ok(r.inv === 0, '모든 값이 표에 있음 (' + r.inv + ')');
    ok(r.tierOver === 0, '경쟁전 봇 티어 배너는 그 티어까지');
    ok(r.bn1 < 30, '레벨 1 배너 10% 미만 (' + r.bn1 + '/300)');
    ok(r.bn60 > 210, '레벨 60 배너 70% 넘게 (' + r.bn60 + '/300)');
    ok(r.calls === 0, '전투 난수 rng 를 안 씀');
    ok(r.av > 200 && r.lim > 0 && r.ti > 450 && r.fr > 500, '고르게 섞임 ' + JSON.stringify({ av: r.av, lim: r.lim, ti: r.ti, fr: r.fr }));
  },
};

(async () => {
  const g = await aiOpen();
  try { await (T[mode] || T.engine)(g); ok(!g.errors.length, '콘솔 오류 0 ' + g.errors.slice(0, 3).join(' | ')); }
  catch (e) { ok(false, '시험 오류 ' + (e && e.message)); }
  finally { g.close(); }
  console.log(fail ? `${fail} FAIL` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
