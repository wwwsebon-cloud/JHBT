/* ── 신년 4. 기간 · 상태 · 퀘스트 · 상자 · 상점 · 보상 (설계 docs/superpowers/specs/2026-12-31-newyear-event-design.md) ──
   상태 profile.ny { s 이벤트 · day 오늘 · n 세뱃돈 · bok 복주머니 · yut 윷 · go 출발권 · q / qg 오늘 퀘스트 · ch / chg 도전 · box 상자 · sh 상점 · own 가진 말 · deck 장착 · yg 윷판 · pk 고를 말 · yw / yl 승패 · md 쌓은 거리 · mb 최고 거리 · mm 누적 보상 · fl 날고 있는 차 · owe 나중에 줄 것 · end 정산 }
   거리는 0.1m 정수 · yut / moon 을 0 으로 하면 그 놀이만 닫힌다 · 그림이 없는 한정 보상은 NY_SLOT 에 id 를 넣으면 nyOwe 가 준다 */
const NY = { id: 'ny27', n: '신년 대잔치', t0: Date.UTC(2026, 11, 31, 15), days: 15, shop: 3, yut: 1, moon: 1, go: 3, snG: 15, yutG: 50, goG: 100, goal: { sb: 30, gold: 1000 }, win: { sb: 150, dia: 50 }, miss: 50, horse: 200 };
if (AI_TEST && /[?&]ny=-?\d+/.test(location.search)) NY.t0 = (stDay() - Number(/[?&]ny=(-?\d+)/.exec(location.search)[1])) * ST_DAY - ST_KST; /* 시험 모드: ?ai=1&ny=<며칠째 (0부터)> */
const NY_SLOT = { skinMoon: 'phoenix_ny', skinShop: 'courier_ny', frShop: 'nyram', avBox: 'av_newyear' }, NY_SLN = { skinMoon: '2027 불사조 지후 스킨', skinShop: '신년선물 배달 지후 스킨', frShop: '적양 테두리', avBox: '2027 프로필 이미지' };
const NY_Q = [['login', 1, 3, '접속하기'], ['games', 3, 3, '게임 3판 하기'], ['wins', 1, 2, '게임 1번 이기기'], ['moon', 1, 1, '달로 한 번 출발'], ['other', 1, 1, '디펜스나 아케이드 1판'], ['dailyAll', 1, 2, '일일 퀘스트 모두 완료']]; /* [종류, 목표, 윷, 글] · 하나에 복주머니 10 */
const NY_CH = [['far', 2500, '한 번에 250m'], ['far', 4000, '한 번에 400m'], ['sum', 20000, '쌓은 거리 2,000m'], ['edge', 1, '터지기 직전 부스트'], ['boom', 5, '폭발 5번'], ['goal', 1, '말 하나 완주'], ['hit', 3, '상대 말 3번 잡기'], ['up', 1, '말 업기'], ['mo', 1, '모 던지기'], ['win', 1, '윷놀이 첫 승리']]; /* 하나에 복주머니 20 */
const NY_BOX = [[70, { yut: 5, dia: 150, gold: 5000, items: { testKit: 3 } }], [160, { yut: 5, dia: 200, keys: 100, items: { epicTicket: 1 } }], [290, { yut: 5, dia: 250, gold: 8000, items: { pull10: 1 } }], [430, { yut: 5, dia: 300, keys: 150, pz: 100 }], [580, { yut: 5, dia: 300, items: { kitPro: 2, r6Epic: 1 } }], [740, { yut: 5, dia: 350, pz: 200, items: { legendRand: 1 } }], [900, { yut: 5, dia: 450, items: { legendPick: 1 }, slot: ['avBox'] }]]; /* yut: 5 = 상자마다 윷 5개 (R4.16 build 9) */
const NY_SHOP = [{ id: 'skin', c: 1200, lim: 1, t: '신년선물 배달 스킨', rw: { slot: ['skinShop'] } }, { id: 'frame', c: 400, lim: 1, t: '적양 테두리', rw: { slot: ['frShop'] } }, { id: 'lr', c: 500, lim: 1, t: '랜덤 전설 모집권', rw: { items: { legendRand: 1 } } }, { id: 'pz', c: 100, lim: 3, t: '퍼즐 조각 100', rw: { pz: 100 } }, { id: 'pick', c: 80, lim: 5, t: '곡괭이', rw: { items: { pickaxe: 1 } } }, { id: 'dia', c: 25, lim: 20, t: '다이아 30', rw: { dia: 30 } }, { id: 'gold', c: 80, lim: 5, t: '골드 5,000', rw: { gold: 5000 } }];
const NY_MILE = [[10000, { gold: 3000 }], [25000, { pz: 50 }], [40000, { dia: 100 }], [60000, { items: { pull10: 1 } }], [80000, { slot: ['skinMoon'], title: 'moonrun' }]], NY_START = ['fire', 'shield', 'heal', 'kickr'];
const nyD = () => stDay() - Math.floor((NY.t0 + ST_KST) / ST_DAY), nyLive = () => { const d = nyD(); return d >= 0 && d < NY.days; }, nyOpen = () => { const d = nyD(); return d >= 0 && d < NY.days + NY.shop; }, nySoon = () => nyD() < 0, nyShown = () => nyD() < NY.days + NY.shop; /* nySoon = 열기 전 미리 보기: 화면만 보이고 놀이 · 상점 · 상자는 타이머로 잠긴다 */
const nyCd = () => { const s = Math.max(0, Math.ceil((NY.t0 - tNow()) / 1000)), p = v => String(v).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }, nyLock = () => { if (!nySoon()) return false; u2Toast('1월 1일 0시에 열립니다'); return true; };
const nyLeft = () => { if (nySoon()) { const m = Math.max(1, Math.ceil((NY.t0 - tNow()) / 60000)), H = Math.floor(m / 60); return (H ? `${H}시간 ` : '') + `${m % 60}분 뒤에 열림`; } const d = nyD(), a = d < NY.days, ms = NY.t0 + (a ? NY.days : NY.days + NY.shop) * ST_DAY - tNow(), k = Math.floor(ms / ST_DAY), h = Math.floor(ms % ST_DAY / 3600000); return (a ? '' : '상점만 ') + (k ? `${k}일 ${h}시간` : `${Math.max(0, h)}시간`) + ' 남음'; };
const NY_RICH = AI_TEST && /[?&]nyt=1(&|$)/.test(location.search); /* 직접 해 보는 주소: ?ai=1&play=1&ny=<며칠째>&nyt=1 = 날마다 윷 60 · 출발 30 · 세뱃돈 3,000 더 */
const NYS = { fl: 0 }; /* 이 화면에서 날고 있는 차의 시드 */
function ny() {
  if (nySoon()) return NYS.pv = NYS.pv || { s: NY.id, n: 0, bok: 0, yut: 0, go: 0, yw: 0, yl: 0, md: 0, mb: 0, q: {}, qg: {}, ch: {}, chg: {}, box: {}, sh: {}, mm: {}, owe: [], own: NY_START.slice(), deck: NY_START.slice() }; /* 미리 보기는 빈 기록 하나를 돌려쓰고 프로필에는 아무것도 남기지 않는다 */
  let e = profile.ny; if (!e || typeof e !== 'object' || e.s !== NY.id) e = profile.ny = { s: NY.id, owe: e && Array.isArray(e.owe) ? e.owe : [], own: NY_START.slice(), deck: NY_START.slice() };
  ['n', 'bok', 'yut', 'go', 'yw', 'yl', 'md', 'mb', 'dr'].forEach(k => { e[k] = nat(e[k]); }); ['q', 'qg', 'ch', 'chg', 'box', 'sh', 'mm'].forEach(k => { if (!e[k] || typeof e[k] !== 'object' || Array.isArray(e[k])) e[k] = {}; });
  ['owe', 'own', 'deck'].forEach(k => { if (!Array.isArray(e[k])) e[k] = []; }); NY_START.forEach(id => { if (!e.own.includes(id)) e.own.push(id); }); if (new Set(e.deck.filter(id => e.own.includes(id))).size !== 4 || e.deck.length !== 4) e.deck = NY_START.slice();
  const d = nyD(); if (nyLive() && dayReady() && !(e.day >= d)) { e.day = d; e.q = { login: 1 }; e.qg = {}; e.dr = 0; e.go += NY.go; if (NY_RICH) { e.go += 30; e.yut += 60; e.n += 3000; } nyCheck(e); save(); } if (!e.y5 && nyOpen()) { e.y5 = 1; const c = NY_BOX.filter((b, i) => e.box[i]).length; if (c) { addMail({ id: 'ny27-yut5', icon: '🎁', title: '복주머니 상자의 윷', body: `이미 연 상자 ${c}개의 윷입니다.`, rewards: [{ kind: 'nyYut', amount: c * 5 }] }); renderMailDot(); } save(); } return e; /* y5: 윷이 들어가기 전에 연 상자 몫은 우편으로 한 번 */
}
function nyCheck(e) { /* 이룬 퀘스트와 도전은 그 자리에서 들어온다 */
  const T = []; NY_Q.forEach(([k, need, y, t], i) => { if (e.qg[i] || (e.q[k] | 0) < need) return; e.qg[i] = 1; e.yut += y; e.bok += 10; T.push([t, y, 10]); }); NY_CH.forEach(([k, need, t], i) => { if (e.chg[i] || nat(e.ch[k]) < need) return; e.chg[i] = 1; e.bok += 20; T.push([t, 0, 20]); });
  for (const [t, y, b] of T) if (t !== '접속하기' && runeOpen()) setTimeout(() => nySay(`${t} / ${y ? `윷 ${y}, ` : ''}복주머니 ${b}`), 900); return T.length;
}
function nySay(t) { try { if (NYV.on) return void (NYV.tq = NYV.tq || []).push(t); /* 창이 연출이 없을 때 하나씩 보여 준다 */ if (S.phase === 'idle') u2Toast(t); else banner(t); } catch (er) {} }
function nyEv(type, n = 1, max) { if (type === 'login' || S.replay || !nyLive()) return; const e = ny(), q = NY_Q.find(x => x[0] === type); if (!q) return; e.q[type] = max ? Math.max(e.q[type] | 0, n) : (e.q[type] | 0) + n; nyCheck(e); }
function nyCh(e, k, n, max) { e.ch[k] = max ? Math.max(nat(e.ch[k]), n) : nat(e.ch[k]) + n; }
const NY_DROP = { p: .3, max: 5 }; /* 일반전을 이기면 윷 1개 · 하루 max 개까지 (e.dr 오늘 얻은 수) */
function nyMatch(g, wave, win) { S.nyGain = 0; if (!g || !nyLive() || S.replay || S.quit || TUT.on || (wave != null && !(wave > 0))) return; if (g !== 'normal') return nyEv('other');
  const e = ny(); if (!win || !NY.yut || !dayReady() || e.dr >= NY_DROP.max || er('nydrop') >= NY_DROP.p) return; e.dr++; e.yut++; S.nyGain = 1; save(); }
// 보상
function nySlot(k) { const id = NY_SLOT[k]; if (!id) return false; if (k.startsWith('skin')) { if (!hasKey(SKINS, id)) return false; skinGive(id); return true; } if (k.startsWith('av')) { if (!hasKey(AVATARS, id)) return false; avGive(id); return true; } if (!hasKey(FRAME, id)) return false; if (!profile.frames.includes(id)) profile.frames.push(id); return true; }
function nyOwe() { const e = profile.ny; if (!e || typeof e !== 'object' || !Array.isArray(e.owe) || !e.owe.length) return; const L = e.owe.filter(k => { alWhy('신년 이벤트 / ' + (NY_SLN[k] || k)); return !nySlot(k); }); if (L.length !== e.owe.length) { e.owe = L; save(); nySay('신년 이벤트 한정 보상이 도착했습니다'); u2Render(); } }
function nyGive(r) {
  const e = ny(), g = evGive(r); if (r.sb) { e.n += r.sb; g.T.push(['🧧', '세뱃돈 ' + r.sb]); } if (r.yut) { e.yut += r.yut; g.T.push(['윷', '윷 ' + r.yut]); } if (r.pz) { profile.pz = (profile.pz | 0) + r.pz; g.T.push(['🧩', '퍼즐 조각 ' + r.pz]); }
  (r.slot || []).forEach(k => { const ok = nySlot(k); if (!ok) e.owe.push(k); if (ok && k.startsWith('skin')) setTimeout(() => skinReveal(NY_SLOT[k], true), 700); g.T.push(['🎁', NY_SLN[k] + (ok ? '' : ' (준비되면 지급)')]); }); if (r.title) { titleGive(r.title); g.T.push(['🏷', `칭호 「${TITLE[r.title].n}」`]); } return g;
}
function nyYutGot(n) { const e = profile.ny; if (e && e.s === NY.id && !e.end && nyOpen()) { ny().yut += n; return; } profile.gold = (profile.gold || 0) + n * NY.yutG; } /* 우편의 윷 · 이벤트가 끝난 뒤에 받으면 골드로 */
const nyNo = () => { if (needOnline('🌐 신년 이벤트는 온라인 연결이 필요합니다')) return true; if (!dayReady()) { stSync(); u2Toast('서버 시간을 확인하는 중입니다'); return true; } return false; };
function nyDone(g) { evDone(g, u5GOk() ? false : g.res.length ? 'late' : undefined); return g; } /* 획득 연출이 있으면 알림은 띄우지 않는다 */
function nyBox(i) { const b = NY_BOX[i]; if (nyNo() || !b || !nyOpen()) return null; const e = ny(); if (e.box[i] || e.bok < b[0]) return null; e.box[i] = 1; alWhy(`신년 상자 ${i + 1}`); return nyDone(nyGive(b[1])); }
function nyMile(i) { const b = NY_MILE[i]; if (nyNo() || !b || !nyOpen()) return null; const e = ny(); if (e.mm[i] || e.md < b[0]) return null; e.mm[i] = 1; alWhy(`달 거리 보상 ${b[0] / 10}m`); return nyDone(nyGive(b[1])); }
const nyWait = o => (o.rw.slot || []).some(k => !NY_SLOT[k]);
function nyBuy(id) {
  if (nyNo() || !nyOpen()) return null; const e = ny(), o = NY_SHOP.find(x => x.id === id), h = !o && YT_ID.includes(id); if (!o && (!h || e.own.includes(id))) return null; if (o && nyWait(o)) { u2Toast('준비 중입니다'); return null; }
  const c = o ? o.c : NY.horse; if (o && o.lim && (e.sh[id] | 0) >= o.lim) { u2Toast('모두 샀습니다'); return null; } if (e.n < c) { u2Toast(`세뱃돈이 ${(c - e.n).toLocaleString()} 모자랍니다`); return null; }
  e.n -= c; alWhy('세뱃돈 상점 / ' + (o ? o.t : CHARS[id].name)); if (h) { nyOwn(e, [id]); if (e.pk && e.pk.includes(id)) { const w = Math.min(2, e.pk.length); e.pk = e.pk.filter(x => x !== id); e.n += (w - Math.min(2, e.pk.length)) * NY.miss; if (!e.pk.length) e.pk = null; } /* 고를 말을 사면 모자란 만큼 세뱃돈 */ save(); sfx('buy'); u2Render(); return { T: [], res: [] }; } e.sh[id] = (e.sh[id] | 0) + 1; return nyDone(nyGive(o.rw));
}
function nyOwn(e, L) { L.forEach(id => { if (YT_ID.includes(id) && !e.own.includes(id)) e.own.push(id); }); if (e.own.length >= YT_ID.length) titleGive('yutall'); }
// 달: 출발할 때 출발권을 쓰고 차를 저장한다 → 도중에 끄면 폭발로 정산
function nyGo() { if (nyNo() || !nyLive() || !NY.moon) return null; const e = ny(); if (e.fl) return null; if (e.go < 1) { u2Toast('출발권이 없습니다'); return null; } e.go--; const f = moNew(Math.floor(er('nymoon') * 4294967296)); e.fl = { seed: f.seed, day: nyD() }; NYS.fl = f.seed; e.q.moon = (e.q.moon | 0) + 1; nyCheck(e); save(); return f; }
function nyLand(ms) { /* ms = 부스트를 누른 시각 · null 이면 폭발 */
  const e = ny(); if (!e.fl) return null; const f = moNew(e.fl.seed), hit = ms != null && ms < f.T, d = hit ? moBoost(f, ms) : f.b0, pay = moPay(d, e.fl.day === NY.days - 1), best = d > e.mb, m0 = e.md; e.fl = null; NYS.fl = 0; alWhy('달 갈꺼니까 / ' + (d / 10).toFixed(1) + 'm'); e.n += pay; e.md += d; if (best) e.mb = d;
  nyCh(e, 'far', d, true); nyCh(e, 'sum', e.md, true); if (!hit) nyCh(e, 'boom', 1); else if (moNeedle(f, ms) >= .94) nyCh(e, 'edge', 1); nyCheck(e); save(); if (best) try { typeof moRankPush === 'function' && moRankPush(); } catch (er) {} return { d, pay, best, hit, miles: NY_MILE.map((x, i) => i).filter(i => m0 < NY_MILE[i][0] && e.md >= NY_MILE[i][0]) };
}
// 윷: 규칙은 바로 끝까지 계산해 저장하고, 화면은 돌려받은 걸음들을 차례로 보여 준다 · 걸음 = { v 던짐 } | { mv, ev 움직임 } | { end, ev 차례 넘김 }
function nyDeck(L) { const e = ny(); if (nySoon() || !Array.isArray(L) || L.length !== 4 || new Set(L).size !== 4 || L.some(id => !e.own.includes(id))) return false; e.deck = L.slice(); save(); return true; }
const nyRng = () => er('nyyut');
function nyYutStart() { const e = ny(); if (e.yg && e.yg.w < 0) return []; if (!nyLive() || !NY.yut || e.pk) return null; const g = ytNew(e.deck, ytDeck(nyRng), nyRng() < .5 ? 0 : 1); g.nm = BOT_NAMES[Math.floor(nyRng() * BOT_NAMES.length)]; g.pd = 0; e.yg = g; const st = []; if (g.s === 1) nyYutTurn(e, st); save(); return st; }
function nyYutEv(e, ev) { /* 내 편에 생긴 일: 완주 보상 · 늑대의 윷 · 도전 · 승패 */
  const g = e.yg; for (const x of ev) { if (x.t === 'hit' && x.s === 1) nyCh(e, 'hit', x.k.length); if (x.s !== 0) { if (x.t === 'win') e.yl++; continue; } if (x.t === 'up') nyCh(e, 'up', 1);
    if (x.t === 'goal') { alWhy('윷놀이 완주'); e.n += NY.goal.sb * x.k.length; profile.gold = (profile.gold || 0) + NY.goal.gold * x.k.length; nyCh(e, 'goal', x.k.length); }
    if (x.t === 'win') { alWhy('윷놀이 승리'); e.yw++; e.n += NY.win.sb; profile.dia += NY.win.dia; nyCh(e, 'win', 1); if (e.yw >= 10) titleGive('yutking'); const L = g.P[1].map(c => c.id).filter(id => !e.own.includes(id)); e.n += Math.max(0, 2 - L.length) * NY.miss; if (L.length) e.pk = L; } } nyCheck(e);
}
function nyYutTurn(e, st) { /* 더 할 것이 없으면 차례를 넘기고 AI 의 차례를 끝까지 둔다 */
  const g = e.yg; for (let z = 0; z < 200 && g.w < 0; z++) { if (g.s === 0) { if (g.q > 0 || ytMoves(g).length) return; } else { while (g.q > 0) { const v = ytThrow(nyRng); ytPut(g, v); st.push({ v, s: 1 }); } const m = ytBot(g, nyRng); if (m) { const mv = { i: m.i, k: m.k }, ev = ytDo(g, mv); st.push({ mv, ev, s: 1 }); nyYutEv(e, ev); continue; } } g.pd = 0; const ev = ytEnd(g); st.push({ end: 1, ev }); }
}
function nyYutThrow() { if (nyNo() || !nyLive() || !NY.yut) return null; const e = ny(), g = e.yg; if (!g || g.w >= 0 || g.s !== 0 || g.q < 1) return null; if (!g.pd) { if (e.yut < 1) { u2Toast('윷이 없습니다'); return null; } e.yut--; g.pd = 1; } const v = ytThrow(nyRng), st = [{ v, s: 0 }]; ytPut(g, v); if (v === 5) { nyCh(e, 'mo', 1); nyCheck(e); } nyYutTurn(e, st); save(); return st; }
function nyYutMove(mv) { if (nyNo() || !nyLive() || !NY.yut) return null; const e = ny(), g = e.yg; if (!g || g.w >= 0 || g.s !== 0) return null; const m = ytMoves(g).find(x => x.i === mv.i && x.k[0] === mv.k[0]); if (!m) return null; const q = { i: m.i, k: m.k }, ev = ytDo(g, q), st = [{ mv: q, ev, s: 0 }]; nyYutEv(e, ev); nyYutTurn(e, st); save(); renderMoney(); return st; }
function nyPick(L) { const e = ny(), P = e.pk; if (nySoon() || !P || !Array.isArray(L)) return false; const n = Math.min(2, P.length), U = [...new Set(L)].filter(id => P.includes(id)); if (U.length !== n) return false; e.pk = null; nyOwn(e, U); save(); return true; }
function nyReady() { if (!nyOpen()) return 0; const e = ny(); return NY_BOX.filter((b, i) => !e.box[i] && e.bok >= b[0]).length + NY_MILE.filter((b, i) => !e.mm[i] && e.md >= b[0]).length + (nyLive() && e.pk ? 1 : 0) + (nyLive() && NY.moon && e.go > 0 ? 1 : 0); }
function nyTick() {
  try { if (!wnSync() || S.phase !== 'idle' || TUT.on) return; if (nyOpen()) ny(); nyOwe(); const e = profile.ny; if (!e || typeof e !== 'object' || e.s !== NY.id) return; if (e.fl && e.fl.seed !== NYS.fl) { const r = nyLand(null); if (r) nySay(`날던 차가 폭발했습니다 / ${(r.d / 10).toFixed(1)}m, 세뱃돈 ${r.pay}`); }
    if (!e.end && nyD() >= NY.days + NY.shop) { alWhy('신년 이벤트 정산'); const gold = nat(e.n) * NY.snG + nat(e.yut) * NY.yutG + nat(e.go) * NY.goG; e.end = 1; if (gold) addMail({ icon: '🧧', title: '신년 이벤트 정산', body: `남은 세뱃돈 ${nat(e.n)}, 윷 ${nat(e.yut)}개, 출발권 ${nat(e.go)}장을 골드로 바꿔 드렸습니다.`, rewards: [{ kind: 'gold', amount: gold }] }); e.n = e.yut = e.go = 0; save(); renderMailDot(); u2Render(); } } catch (er) {}
}
setInterval(nyTick, 4000);
