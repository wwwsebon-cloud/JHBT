// 업적 프로필 이미지 · 칭호 시험 (R4.10 build 7 · 22종) · node tools/aitest/ach-test.js <fight|count|end|etc> (묶음마다 따로 · 동시에 돌려도 된다)
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'fight';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

// fz(내 배치, 적 배치, { on 전투가 시작된 뒤, stop 멈출 조건, max 초 }) : 일반전 한 라운드를 바로 끝까지 계산
const PREP = `(() => {
  clearInterval(S.timer); clearTimeout(S.later); clearTimeout(newMatch.t);
  window.zero = () => { profile.titles = []; profile.avs = []; profile.tc = {}; };
  window.put = L => { const o = Array.from({ length: TILES }, () => null); L.forEach(([id, lv, t], i) => { o[t == null ? i : t] = { id, lv: lv || 1 }; }); return o; };
  window.fz = (me, foe, o = {}) => { clearInterval(S.timer); clearTimeout(S.later); S.phase = 'deploy'; S.lives = { a: 3, e: 3 }; S.evOn = false; S.place[ME()] = put(me); S.place[OPP()] = put(foe); beginCombat(); clearInterval(S.timer);
    const M = S.units.filter(u => u.side === ME()), E = S.units.filter(u => u.side !== ME()); if (o.on) o.on(M, E); let n = 0;
    while (S.phase === 'combat' && S.time < (o.max || 60) && !(o.stop && o.stop(M, E))) { stepCombat(CFG.STEP); if (++n > 20000) break; }
    const end = S.phase; /* 마지막 한 방 슬로모션 단계면 라운드 끝까지 */ if (end === 'final') endRound(M.some(u => u.alive) ? ME() : E.some(u => u.alive) ? OPP() : 'draw', false); clearInterval(S.timer); clearTimeout(S.later); S.phase = 'deploy'; return { M, E, end, t: S.time }; };
  window.has = id => profile.titles.includes(id); window.hav = id => profile.avs.includes(id); return ttOn(ME(), true); })()`;

const T = {
  async fight(g) {
    ok(await g.js(PREP), '일반전에서 세는 상태');
    const r = await g.js(`(() => { const r = {};
      zero(); fz([['kickr', 1]], [['titanium', 5]], { on: M => { M[0].kk = { t: 1, dir: { x: -1, y: 0 }, go: 0 }; M[0].ghost = true; }, stop: M => !M[0].alive, max: 5 }); r.karma = has('karma') && !has('insure');
      zero(); fz([['kickr', 1]], [['kickr', 1]], { on: (M, E) => { E[0].kk = { t: 1, dir: { x: 1, y: 0 }, go: 0 }; E[0].ghost = true; }, stop: (M, E) => !E[0].alive, max: 2 }); r.karmaFoe = !has('karma');
      zero(); for (let i = 0; i < 6 && !has('insure'); i++) fz([['kickr', 5]], [['rush', 1]], { on: (M, E) => { M[0].kk = { t: 0, dir: null, go: 0 }; E[0].x = M[0].x + 260; E[0].y = M[0].y; }, stop: () => has('insure'), max: 8 }); r.insure = has('insure');
      zero(); let n = 0; while (!has('rampage') && n++ < 12) fz([['biker', 1, 7]], [['titanium', 1, 5], ['titanium', 1, 6], ['titanium', 1, 7], ['titanium', 1, 8], ['titanium', 1, 9], ['titanium', 1, 2], ['titanium', 1, 12]], { on: (M, E) => { E.forEach((e, i) => { e.x = M[0].x + (e.x > M[0].x ? 1 : -1) * (120 + i * 60); e.y = M[0].y; e.st.stun = 9; }); }, stop: (M, E) => { if (M[0].bk && M[0].bk.phase === 'rev') M[0].bk.ang = E[0].x > M[0].x ? 0 : Math.PI; return !M[0].alive; }, max: 6 }); r.rampage = has('rampage'); r.rn = n;
      zero(); fz([['biker', 1, 7]], [['titanium', 1, 5], ['titanium', 1, 6], ['titanium', 1, 7]], { on: (M, E) => { E.forEach((e, i) => { e.x = M[0].x + (e.x > M[0].x ? 1 : -1) * (120 + i * 60); e.y = M[0].y; e.st.stun = 9; }); }, stop: (M, E) => { if (M[0].bk && M[0].bk.phase === 'rev') M[0].bk.ang = E[0].x > M[0].x ? 0 : Math.PI; return !M[0].alive; }, max: 6 }); r.ramp3 = !has('rampage');
      return r; })()`);
    ok(r.karma, '스불재: 내 킥라니가 벽에 박아 즉사'); ok(r.karmaFoe, '상대 킥라니가 박은 것은 안 셈'); ok(r.insure, '보험사기단: 천적에게 돌진'); ok(r.rampage, '광란의 질주: 한 번에 4기 충돌'); ok(r.ramp3, '3기는 안 됨');
    const q = await g.js(`(() => { const r = {};
      const R0 = rng, sk = (N, p) => { zero(); let k = 0; const o = fz([['skul', 1]], [['fire', 1]], { on: () => { rng = () => p; }, stop: (M, E) => { E[0].st.stun = 9; if (M[0].alive && !(M[0].yeetT > 0) && k <= N) { if (k === N) return true; k++; dealDamage(E[0], M[0], 1e9, { skill: true }); } return !M[0].alive; }, max: 40 }); rng = R0; return [o.M[0].ttSk | 0, has('skulls')]; };
      r.s4 = sk(4, 0); r.s5 = sk(5, 0); r.s0 = sk(5, 0.99); /* 확률을 고정해 4 · 5번의 경계만 본다 */
      zero(); const u = fz([['golf', 1]], [['titanium', 1]], { max: 0.2 }).M[0], p = u.gfP; let hit = 0, bad = 0; for (let i = 0; i < 4000 && !hit; i++) { const h = GF.HOLE[0]; p.gf = { L: h[1], d: h[1], n: 0, par: h[0] }; gfShot(u); if (p.gf.done) hit = 1; else if (has('holeinone')) bad = 1; } r.hole = has('holeinone') && hit && !bad;
      zero(); for (let i = 0; i < 400; i++) { p.gf = { L: 160, d: 3, n: 1, par: 3 }; gfShot(u); if (p.gf.done) break; } r.hole2 = !has('holeinone');
      zero(); profile.tc.grandmaster = 28; const c = () => fz([['chessm', 5]], [['fire', 1]], { on: (M, E) => { E[0].hp = 1; E[0].st.stun = 60; } }); c(); r.gm1 = profile.tc.grandmaster; c(); r.gm = has('grandmaster');
      return r; })()`);
    ok(q.s4[0] === 4 && !q.s4[1] && q.s5[0] === 5 && q.s5[1] && !q.s0[1], `💀💀💀: 4번은 안 되고 5번 연속이면 됨 (${q.s4} · ${q.s5} · ${q.s0})`); ok(q.hole, '홀인원: 한 번에 넣음'); ok(q.hole2, '두 번째에 넣은 것은 안 셈'); ok(q.gm1 === 29 && q.gm, `그랜드마스터: 체크메이트마다 1 (28 → ${q.gm1} → 30)`);
  },
  async count(g) {
    await g.js(PREP);
    const r = await g.js(`(() => { const r = {};
      zero(); let o = fz(Array.from({ length: 5 }, () => ['sword', 5]), Array.from({ length: 6 }, () => ['fire', 1])); const dead = L => L.filter(u => !u.alive).length; r.sw = [profile.tc.hellblade | 0, dead(o.E)]; r.so = [profile.tc.sorry | 0, dead(o.M)];
      zero(); o = fz(Array.from({ length: 6 }, () => ['fire', 1]), Array.from({ length: 5 }, () => ['titanium', 5])); r.so2 = [profile.tc.sorry | 0, dead(o.M)];
      zero(); profile.tc = { hellblade: 99, sorry: 999 }; fz([['sword', 5], ['fire', 1]], [['fire', 1]], { on: (M, E) => { killUnit(M[1]); dealDamage(M[0], E[0], 1e9, { skill: true }); }, max: 0.1 }); r.t = has('hellblade') && has('sorry');
      zero(); fz([['sword', 5], ['titanium', 5]], Array.from({ length: 6 }, () => ['fire', 1]), { on: (M, E) => { killUnit(M[0]); E.slice(0, 4).forEach(e => dealDamage(M[0], e, 1e9, { skill: true })); r.w4 = [profile.tc.av_will | 0, hav('av_will')]; dealDamage(M[0], E[4], 1e9, { skill: true }); }, max: 0.1 }); r.w5 = hav('av_will');
      zero(); fz([['god', 5]], Array.from({ length: 5 }, () => ['fire', 1]), { on: (M, E) => E.forEach(e => { e.hp = 1; }) }); r.ld = has('lastdance');
      zero(); fz([['god', 5], ['titanium', 5]], Array.from({ length: 5 }, () => ['fire', 1]), { on: (M, E) => E.forEach(e => { e.hp = 1; }) }); r.ld2 = !has('lastdance');
      zero(); fz([['god', 5]], Array.from({ length: 4 }, () => ['fire', 1]), { on: (M, E) => E.forEach(e => { e.hp = 1; }) }); r.ld4 = !has('lastdance');
      zero(); S.phase = 'combat'; endRound('draw', false); clearTimeout(S.later); r.un = has('undef'); zero(); S.phase = 'combat'; endRound(ME(), false); clearTimeout(S.later); r.un2 = !has('undef'); S.phase = 'deploy';
      const mu = L => { zero(); clearInterval(S.timer); S.phase = 'deploy'; S.place[ME()] = put(L.map(() => ['mutant', 1])); L.forEach((m, i) => { S.place[ME()][i].mu = m; }); S.place[OPP()] = put([['fire', 1]]); beginCombat(); clearInterval(S.timer); clearTimeout(S.later); S.phase = 'deploy'; return has('goodday') && avHas('av_goodday'); };
      r.mu = [mu(['s', 's', 's', 's', 'f']), mu(['s', 's', 's', 'f', 'f'])];
      return r; })()`);
    ok(r.mu[0] && !r.mu[1], '운수좋은날: 성공작 4기 · 3기는 안 됨');
    ok(r.sw[0] === r.sw[1] && r.sw[1] === 6, `지옥참마도: 검 처치 수 = 쓰러진 적 (${r.sw})`); ok(r.so[0] === r.so[1] && r.so2[0] === r.so2[1] && r.so2[1] === 6, `아이고죄송합니다: 내 사망 수 (${r.so} · ${r.so2})`); ok(r.t, '100기 · 1,000기에서 칭호');
    ok(r.w4[0] === 4 && !r.w4[1] && r.w5, '유언장: 쓰러진 지후의 처치 5기'); ok(r.ld, '라스트댄스: 혼자 5기 처치하고 승리'); ok(r.ld2 && r.ld4, '둘이 남았거나 4기면 안 됨'); ok(r.un && r.un2, '{Undefined}: 무승부에서만');
  },
  async end(g) {
    await g.js(PREP);
    { const z = await g.js(`(() => { let w = 0, z = 0, t = 0; for (let i = 0; i < 6; i++) { zero(); S.ttPc = null; const o = fz([['deathnote', 5], ['deathnote', 5], ['deathnote', 5], ['tlight', 5], ['tlight', 5]], [['fire', 1], ['ice', 1]]); if (!o.E.some(u => u.alive)) { w++; if (S.ttPc) z++; t = o.t; } } return [w, z, t]; })()`); ok(z[0] > 0 && z[0] === z[1], `평화주의자가 실제 전투로 가능 (이긴 ${z[0]}판 모두 피해 0 · ${z[2].toFixed(0)}초)`); }
    const r = await g.js(`(() => { const r = {}, go = (me, foe, o) => { zero(); S.ttPc = null; const x = fz(me, foe, o); return x; }, fin = (a, e) => { S.lives[ME()] = a; S.lives[OPP()] = e; ttWin(ME()); };
      const D = go([['deathnote', 5], ['tlight', 1]], [['fire', 1]], { on: (M, E) => { instaKill(M[0], E[0]); } }); r.dn = [D.end, D.E[0].alive, D.M.map(u => [u.id, u.dmgDealt | 0, u.ikD | 0]).join('/'), S.ttPc]; fin(3, 0); r.pc = has('pacifist') && !D.E[0].alive && D.M[0].dmgDealt > 0 && D.M[0].ikD === D.M[0].dmgDealt;
      go([['deathnote', 5], ['tlight', 1]], [['fire', 1]], { on: (M, E) => { instaKill(M[0], E[0]); } }); fin(3, 1); r.pcQuit = !has('pacifist');
      go([['deathnote', 5], ['fire', 1]], [['ice', 1]], { on: (M, E) => { instaKill(M[0], E[0]); } }); fin(3, 0); r.pcAtk = !has('pacifist');
      go([['deathnote', 5]], [['fire', 1]], { on: (M, E) => { dealDamage(M[0], E[0], 5, { skill: true }); instaKill(M[0], E[0]); } }); fin(3, 0); r.pcDmg = !has('pacifist');
      zero(); S.ttPc = null; profile.tc.av_cliff = 9; fin(2, 0); r.c2 = !hav('av_cliff'); fin(1, 0); r.c1 = hav('av_cliff'); return r; })()`);
    ok(r.pc, `평화주의자: 즉사만으로 승리 (${r.dn.join(' · ')})`); ok(r.pcQuit, '상대 라이프가 남은 승리는 안 됨'); ok(r.pcAtk, '공격하는 지후가 있으면 안 됨'); ok(r.pcDmg, '피해가 1이라도 있으면 안 됨'); ok(r.c2 && r.c1, '벼랑 위의 지후: 라이프 1일 때만');
    const m = await g.js(`(() => { zero(); profile.tc.av_cliff = 9; S.lives[ME()] = 1; S.lives[OPP()] = 0; S.ttPc = null; S.phase = 'roundEnd'; endMatch(true, ''); return { c: hav('av_cliff'), dev: profile.avs.filter(a => a === 'av_droid' || a === 'av_apple').length }; })()`);
    ok(m.c, '진짜 경기 끝에서도 셈'); ok(m.dev === 0, 'PC 로 끝낸 판은 기기 이미지 없음');
    const d = await g.js(`(() => { const as = (u, tp) => { zero(); Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => u }); Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => tp }); avDev(); return profile.avs.join(); };
      return [as('Mozilla/5.0 (Linux; Android 14; SM-S911N) Chrome/130', 5), as('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari', 5), as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 5), as('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 0), as('Mozilla/5.0 (Windows NT 10.0; Win64) Chrome/130', 10)]; })()`);
    ok(d.join('|') === 'av_droid|av_apple|av_apple||', '안드로이드 · 아이폰 · 아이패드 · 맥 · 윈도우 (' + d.join(' | ') + ')');
  },
  async etc(g) {
    { const h = require('fs').readFileSync(require('path').join(__dirname, '../../index.html'), 'utf8'), a = (h.match(/profile\.dia -= /g) || []).length, b = (h.match(/profile\.dia -= ([\w.]+); diaUse\(\1\);/g) || []).length; ok(a > 0 && a === b, `다이아를 쓰는 곳마다 diaUse (${b} / ${a})`); }
    await g.js(PREP);
    const r = await g.js(`(async () => { const r = {};
      zero(); for (let s = 5; s < 14; s++) { ttSeason(s, 10); ttSeason(s, 1); } r.d9 = [profile.tc.decade, has('decade')]; ttSeason(14, 11); ttSeason(14, 0); r.d11 = !has('decade'); ttSeason(14, 3); r.d10 = has('decade');
      zero(); profile.level = 60; profile.dia = 500000; const d0 = profile.dia; r.open = runeOpen(); runeBuy(); r.rune = [d0 - profile.dia, profile.tc.capital | 0]; profile.tc.capital = 99999; diaUse(1); r.cap = has('capital');
      zero(); r.thk = avHas('av_thinking'); profile.titles = ['thinking']; r.thk2 = avHas('av_thinking');
      zero(); const keep = { on: FB.on, sdk: FB.sdk, db: FB.db, sp: COLLECT.spec }; FB.on = true; FB.db = {}; FB.sdk = { doc: () => ({}), setDoc: async () => {}, serverTimestamp: () => 0, onSnapshot: () => () => {}, deleteDoc: async () => {} }; COLLECT.spec = true;
      SPX.busy = false; SPX.at = 0; SPX.until = 0; S.phase = 'deploy'; await spxTick(); r.see0 = !has('isee'); SPX.until = tNow() + 60000; SPX.at = 0; SPX.key = ''; S.phase = 'idle'; await spxTick(); r.see1 = !has('isee'); SPX.at = 0; SPX.key = ''; S.phase = 'deploy'; await spxTick(); r.see2 = has('isee'); SPX.until = 0; Object.assign(FB, { on: keep.on, sdk: keep.sdk, db: keep.db }); COLLECT.spec = keep.sp;
      { const D0 = dlg, ad = FB.sdk, on = FB.on, db = FB.db, sent = []; let ask = 0, yes = null; dlg = async () => { ask++; return yes; }; FB.db = {}; FB.sdk = { collection: (d, n) => n, addDoc: async (c, d) => { sent.push([c, d]); }, serverTimestamp: () => 0 }; const op0 = DEV.op; /* 가짜 서버 · 실서버에는 보내지 않는다 */
        DEV.op = false; await opOhyes('U1', '가나'); r.oh0 = ask === 0 && !sent.length; DEV.op = true; await opOhyes('U1', '가나'); r.oh1 = ask === 1 && !sent.length; yes = true; await opOhyes('U1', '가나'); r.oh2 = sent.length === 1 && sent[0][0] === 'giftMail' && sent[0][1].to === 'U1'; DEV.op = op0; dlg = D0; FB.sdk = ad; FB.on = on; FB.db = db;
        zero(); const got = []; sent[0][1].rewards.forEach(x => rwGive(x, got)); r.oh3 = has('ohyes') && avHas('av_ohyes'); r.ohB = !Array.from({ length: 400 }, (_, i) => JSON.stringify(botLook(20, i, { deck: profile.deck }))).some(t => /ohyes|"isee"|av_isee|decade/.test(t)); }
      r.img = (await Promise.all(Object.keys(AVATARS).map(id => new Promise(z => { const i = new Image(); i.onload = () => z(i.naturalWidth === 256 && i.naturalHeight === 256 ? '' : id); i.onerror = () => z(id); i.src = AVATARS[id].portrait; })))).filter(Boolean).join();
      r.ids = Object.keys(AVATARS).filter(k => !/^[a-z_]{1,24}$/.test(k) || (AVATARS[k].title && !TITLE[AVATARS[k].title])).concat(TITLES.map(t => t.id).filter(k => !/^[a-z0-9]{1,12}$/.test(k) || TT_GONE.has(k))).join(); r.n = [Object.keys(AVATARS).length, TITLES.length, new Set(TITLES.map(t => t.id)).size]; return r; })()`);
    ok(r.d9[0] === 9 && !r.d9[1] && r.d11 && r.d10, '데케이드: 시즌마다 한 번 · 10위까지 · 10시즌'); ok(r.rune[0] > 0 && r.rune[0] === r.rune[1] && r.cap, `자본주의: 쓴 만큼 셈 (${r.rune})`); ok(!r.thk && r.thk2, '생각이 많아지셨나요: 칭호가 있으면 이미지도');
    ok(r.oh0 && r.oh1 && r.oh2 && r.oh3, `오예스: 개발자만 · 확인 뒤에 우편 · 받으면 칭호와 이미지 (${[r.oh0, r.oh1, r.oh2, r.oh3]})`); ok(r.ohB, '봇은 오예스 · 보인다 보여 · 데케이드를 달지 않음');
    ok(r.see0 && r.see1 && r.see2, '보인다 보여: 개발자가 경기 중에 볼 때만'); ok(!r.img, '그림이 모두 256 크기로 열림 ' + r.img); ok(!r.ids && r.n[1] === r.n[2], `id 규칙 · 이미지 ${r.n[0]} · 칭호 ${r.n[1]} ${r.ids}`);
  },
};
(async () => { const g = await aiOpen(); try { await g.start(); await T[mode](g); ok(!g.errors.length, '오류 없음 ' + g.errors.slice(0, 3).join(' / ')); } catch (e) { ok(false, String(e && e.stack || e).slice(0, 600)); } finally { g.close(); } process.exit(fail ? 1 : 0); })();
