/* ── 신년 6-2. 윷놀이 친선전 (R4.16 build 9) ── 방은 친선전 방 (matches) 그대로이고 방장 규칙 yt 가 1 이면 여기로 온다 (fmLobbyWatch → yfStart)
   두 화면이 판을 따로 계산한다: 저마다 자기가 P[0] (규칙이 두 편에 똑같다) · 던지기는 방 시드 + 몇째 판 + 몇째 던지기로 정해져 두 화면이 같다
   주고받는 글 (matches/<id>/msgs): { t: 'dk', r 몇째 판, L 말 넷 } · { t: 'a', r, n 몇째 행동, h: 1 던지기 } · { t: 'a', r, n, m: [결과 번호, 말 번호] } · { t: 'to', r } 시간이 지나 이겼다
   말은 20종 모두 · 윷은 안 쓴다 · 보상과 기록이 없다 (profile 을 건드리지 않는다) · 방을 떠나면 문서를 done 으로 */
const YF = { on: false }, YF_T = { deck: 60, turn: 40, gone: 15, quiet: 80 }; /* 초: 말 고르기 · 내 차례 · 상대 접속이 끊김 · 상대가 조용함 */
const ytvGm = () => (YF.on ? YF.g : ny().yg), yfNow = () => Date.now();
function yfStart(m, role) {
  const host = role === 'host', nm = safeNick(String((host ? m.guestName : m.hostName) || '상대').slice(0, 12)) || '상대'; if (NYV.on) nyClose();
  Object.assign(YF, { on: true, id: m.id, host, nm, op: host ? m.guest : m.host, seed: Number(m.seed) >>> 0, r: 0, dk: {}, my: YF.my || ny().deck.slice(), un: [], win: 0, lose: 0 }); yfRound();
  const sdk = FB.sdk, bad = () => yfGone('연결이 끊겼습니다');
  YF.un.push(sdk.onSnapshot(sdk.query(sdk.collection(FB.db, 'matches', m.id, 'msgs'), sdk.orderBy('at')), q => q.docChanges().forEach(c => { if (c.type !== 'added') return; const d = c.doc.data(); if (d.from !== YF.op) return; try { yfGot(netClean(JSON.parse(d.body))); } catch (e) {} }), bad));
  YF.un.push(sdk.onSnapshot(matchRef(m.id), q => { if (YF.on && YF.id === m.id && (!q.exists() || q.data().status !== 'playing')) yfGone('상대가 나갔습니다'); }, bad));
  YD.slot = 0; YD.look = ''; nyEnter('deck', true); if (!NYV.on) return yfLeave(); sfx('match_start');
}
function yfRound() { YF.r++; Object.assign(YF, { ph: 'deck', g: null, n: 0, th: 0, pd: 0, q: {}, t0: yfNow(), last: yfNow(), miss: 0, sent: false, end: null }); } /* 다음 판: 말부터 다시 고른다 */
function yfSend(b) { b.r = YF.r; const id = YF.id; FB.sdk.addDoc(FB.sdk.collection(FB.db, 'matches', id, 'msgs'), { from: myUid(), body: JSON.stringify(b), at: FB.sdk.serverTimestamp() }).catch(e => console.warn('[윷 친선전] 전송 실패', e)); }
const yfDk = L => Array.isArray(L) && L.length === 4 && new Set(L).size === 4 && L.every(id => YT_ID.includes(id));
function yfGot(b) { /* 상대의 글 */
  if (!YF.on || !b || typeof b !== 'object' || !(b.r >= YF.r)) return; YF.last = yfNow();
  if (b.t === 'dk') { if (!yfDk(b.L) || YF.dk[b.r]) return; YF.dk[b.r] = b.L.slice(); if (YF.ph === 'deck') yfTry(); else if (YF.end) nyRender(); return; }
  if (b.r !== YF.r) return; if (b.t === 'to') return yfFin(1, '시간이 지나 졌습니다'); if (b.t === 'a' && Number.isInteger(b.n) && b.n >= YF.n && b.n < 4000) YF.q[b.n] = b; yfPump();
}
function yfReady() { if (!YF.on || YF.sent || YF.ph !== 'deck') return; YF.sent = true; yfSend({ t: 'dk', L: YF.my }); sfx('place'); nyRender(); yfTry(); }
function yfTry() { /* 둘 다 준비됐으면 시작 */
  const O = YF.dk[YF.r]; if (!YF.sent || !O || YF.ph !== 'deck') { if (NYV.on && NYV.v === 'deck') nyRender(); return; } const hf = (hashSeed(YF.seed, 'yf', YF.r) + 0) % 2 === 0; YF.g = ytNew(YF.my, O, hf === YF.host ? 0 : 1); YF.g.nm = YF.nm; YF.ph = 'play'; YF.t0 = YF.last = yfNow(); YV.first = null; nyShow('yut'); }
function yfDo(s, a) { /* 행동 하나를 판에 적용 → 보여 줄 걸음들 (틀린 행동이면 null) */
  const g = YF.g, st = []; if (!g || g.w >= 0 || g.s !== s) return null;
  if (a.h) { if (g.q < 1) return null; const v = ytThrow(mulberry32(hashSeed(YF.seed, 'yt', YF.r, YF.th++))); ytPut(g, v); YF.pd = 1; st.push({ v, s }); }
  else { if (g.q > 0 || !Array.isArray(a.m)) return null; const m = ytMoves(g).find(x => x.i === a.m[0] && x.k.includes(a.m[1])); if (!m) return null; const mv = { i: m.i, k: m.k }; st.push({ mv, ev: ytDo(g, mv), s }); }
  if (g.w < 0 && g.q < 1 && !ytMoves(g).length) { st.push({ end: 1, ev: ytEnd(g) }); YF.pd = 0; } YF.n++; YF.t0 = yfNow(); return st;
}
function yfMine(a) { /* 내 행동: 바로 두고 알린다 */ if (!YF.on || YF.ph !== 'play') return null; const n = YF.n, st = yfDo(0, a); if (st) yfSend({ t: 'a', n, ...a }); return st; }
function yfPump() { /* 상대 행동: 앞의 연출이 끝나면 하나씩 */ if (!YF.on || YF.ph !== 'play' || !YF.g || YF.g.w >= 0 || NYV.v !== 'yut' || YV.play || !YV.G) return; const a = YF.q[YF.n]; if (!a) return; const n = YF.n; delete YF.q[n]; const st = yfDo(1, a); if (!st) return yfGone('두 화면의 판이 어긋나 끝냈습니다'); YF.last = yfNow(); ytvPlay(st); }
function yfFin(w, why) { /* 한 판 끝: w 0 내 승리 · 1 패배 */ if (!YF.on || YF.end) return; YF.end = { w, why: why || '' }; YF.ph = 'end'; if (w) YF.lose++; else YF.win++; if (YF.g && YF.g.w < 0) { YF.g.w = w; YF.g.q = 0; YF.g.L = []; } sfx(w ? 'round_lose' : 'match_win'); YV.run++; YV.play = false; NYV.pop = yfPop; nyRender(); }
function yfGone(why) { /* 상대가 떠났다 · 판이 진행 중이었으면 내 승리 */ if (!YF.on || YF.out) return; YF.out = why; if (YF.ph === 'play') return yfFin(0, why); YF.end = YF.end || { w: -1, why }; if (YF.ph !== 'end') YF.ph = 'end'; NYV.pop = yfPop; nyRender(); }
function yfLeave() { /* 방을 떠난다 (창을 닫을 때도) */ if (!YF.on) return; YF.on = false; YF.un.forEach(f => { try { f(); } catch (e) {} }); YF.un = []; YV.run++; YV.play = false; if (!YF.out) FB.sdk.updateDoc(matchRef(YF.id), { status: 'done', at: FB.sdk.serverTimestamp() }).catch(() => {}); Object.assign(YF, { g: null, out: '', end: null, dk: {}, ph: '' }); }
function yfPop() { const h = NYH, pt = NYV.pt, E = YF.end || { w: -1, why: '' }, out = !!YF.out, x = pt ? 46 : 480, H = out ? 216 : 288, y = (pt ? 457 : 360) - H / 2, t = E.w < 0 ? '끝났습니다' : E.w ? '졌습니다' : '이겼습니다';
  return h.s(x, y, 320, H, `<span class="ny-c" style="padding-top:24px">${h.t(t, 40, E.w ? h.BR : h.RD)}</span><span class="ny-c" style="padding-top:10px;font-size:18px">${esc(E.w >= 0 && (!E.why || !out) ? `${YF.win}승 ${YF.lose}패` : '')}${E.why ? `${E.w >= 0 && !out ? ' / ' : ''}${esc(out ? YF.out : E.why)}` : ''}</span>`, { r: -1.4, tape: true, at: 'data-ny="nop"' }) + (out ? '' : h.b(YF.dk[YF.r + 1] ? '한 판 더 (상대 준비 끝)' : '한 판 더', x + 40, y + 126, 240, 62, 'yfre', { sz: YF.dk[YF.r + 1] ? 20 : 26 })) + h.b('나가기', x + 40, y + (out ? 130 : 202), 240, 58, 'yfout', { sz: 24, k: 'w' }); }
const yfAsk = () => { const h = NYH, pt = NYV.pt, x = pt ? 46 : 480, y = pt ? 340 : 240; return h.s(x, y, 320, 226, `<span class="ny-c" style="padding-top:28px">${h.t('나가면 집니다', 32)}</span>`, { r: -1, tape: true, at: 'data-ny="nop"' }) + h.b('나가기', x + 24, y + 126, 130, 60, 'yfout', { sz: 23, k: 'w' }) + h.b('계속', x + 166, y + 126, 130, 60, 'pno', { sz: 23 }); };
Object.assign(NY_A, { friend: () => { if (nyLock()) return; if (!nyLive() || !NY.yut) return u2Toast('놀이는 끝났습니다'); nyClose(); fmLobbyOpen(null, 1); }, yfre: () => { if (!YF.on || YF.out) return; yfRound(); NYV.pop = null; nyShow('deck'); }, yfout: () => nyClose() });
function yfTick() { /* 1초마다: 시간 · 상대가 살아 있나 */
  if (!YF.on) return; const t = yfNow(), s = (t - YF.t0) / 1000; if (YF.out || YF.ph === 'end') return;
  if (YF.ph === 'deck') { if (!YF.sent && s > YF_T.deck) yfReady(); } else if (YF.g && YF.g.w < 0) { const my = YF.g.s === 0; if (YV.play) { if (my) YF.t0 = t; } else if (my) { if (s > YF_T.turn) { const P = YF.g; let a; if (P.q > 0) a = { h: 1 }; else { const b = ytBot(P, Math.random); a = b && { m: [b.i, b.k[0]] }; } const st = a && yfMine(a); if (st) { YF.t0 = t - (YF_T.turn - 4) * 1000; /* 한 번 놓치면 그 차례는 빨리 넘긴다 */ ytvPlay(st); } } } else yfPump(); }
  const wait = YF.ph === 'deck' ? YF.sent && !YF.dk[YF.r] : YF.g && YF.g.s === 1; if (wait && !YV.play) { if (rtUse() && RT.con) YF.miss = RT.map[YF.op] ? 0 : YF.miss + 1; if (YF.miss > YF_T.gone) return yfGone('상대의 연결이 끊겼습니다'); if (t - Math.max(YF.last, YF.t0) > YF_T.quiet * 1000) { yfSend({ t: 'to' }); return yfGone('상대가 응답하지 않습니다'); } }
  if (NYV.on && NYV.el) { const e = NYV.el.querySelector('.yf-t'); if (e) { const L = YF.ph === 'deck' ? YF_T.deck : YF_T.turn, w = Math.max(0, Math.ceil(L - (t - YF.t0) / 1000)), x = YF.ph === 'deck' ? (YF.sent ? '' : w + '초') : YF.g && YF.g.s === 0 && !YV.play && w <= 20 ? w + '초' : ''; if (e.textContent !== x) e.textContent = x; } }
}
setInterval(() => { try { yfTick(); } catch (e) { console.error('yf', e); } }, 1000); setInterval(() => { if (YF.on) yfPump(); }, 250); addEventListener('pagehide', () => { if (YF.on) yfLeave(); });
