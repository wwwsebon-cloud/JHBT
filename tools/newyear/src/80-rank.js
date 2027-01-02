/* ── 신년 8. 달 랭킹: r2moon/ny27_<uid> (한 번에 가장 멀리 · 최고 기록을 넘었을 때만 쓴다 · 규칙은 firestore.rules) ── */
const MOR = { rows: null, at: 0, busy: null, mb: 0, err: false }, MO_MAX = 18000; /* 계산으로 나오는 끝이 17,631 (1,763m) · 규칙과 같게 */
async function moRankPush() {
  const best = Math.min(MO_MAX, ny().mb); if (!FB.on || !FB.uid || ACC.banned || best < 1 || !nyLive() || await lbBlocked()) return false;
  const deck = (profile.deck || []).filter(id => CHARS[id]).slice(0, 5), doc = { nickname: (profile.nick || '이름없음').slice(0, 12), best, ev: 'ny27', fav: favPic(), frame: profile.frame, deck, rk: deck.map(id => (owned(id) ? clamp(enhLv(id) | 0, 1, ENH_MAX) : 1)), updatedAt: FB.sdk.serverTimestamp() };
  if (!FB.noTi && profile.title) doc.ti = profile.title; if (!FB.noSk && deckSkins(deck)) doc.sk = deckSkins(deck);
  try { await FB.sdk.setDoc(FB.sdk.doc(FB.db, 'r2moon', 'ny27_' + FB.uid), doc); MOR.at = 0; return true; } catch (e) { console.warn('[rejhbt] 달 기록을 올리지 못했습니다', e && e.code); return false; } /* 서버 기록이 더 멀면 거절된다 */
}
const moT = d => { const t = d && d.updatedAt; return t && t.toMillis ? t.toMillis() : Number.MAX_SAFE_INTEGER; };
async function moRankRows() { /* 먼 순서 · 같으면 먼저 세운 사람 · 3분 동안 받아 둔 것 */
  if (MOR.rows && Date.now() - MOR.at < LBC_TTL && MOR.mb === ny().mb) return MOR.rows;
  const get = async () => { const R = [], s = await FB.sdk.getDocs(FB.sdk.query(FB.sdk.collection(FB.db, 'r2moon'), FB.sdk.where('ev', '==', 'ny27'), FB.sdk.limit(1000))); s.forEach(d => { const x = d.data(); if (nat(x.best) > 0) R.push({ uid: d.id.slice(5), data: x }); }); return R; };
  let R = await get(); const me = R.find(r => r.uid === FB.uid); if (ny().mb > (me ? nat(me.data.best) : 0) && await bkWait(moRankPush(), 2500)) R = await get(); /* 못 올린 기록이 있으면 다시 올린다 */
  R.sort((a, b) => nat(b.data.best) - nat(a.data.best) || moT(a.data) - moT(b.data)); MOR.rows = trlSink(lbDedupe(R, myUid())); MOR.at = Date.now(); MOR.mb = ny().mb; return MOR.rows;
}
function moRankLoad() { /* 달 화면과 랭킹 화면이 부른다 · 받으면 다시 그린다 */
  if (nySoon()) return; if (MOR.busy) return MOR.busy; const old = MOR.rows, er0 = MOR.err; MOR.busy = (async () => { try { if (!(FB.on || await fbInit())) throw new Error('off'); await moRankRows(); MOR.err = false; } catch (e) { MOR.err = true; } MOR.busy = null; if (NYV.on && (NYV.v === 'rank' || NYV.v === 'moon') && (MOR.rows !== old || MOR.err !== er0) && !NYV.pop) nyRender(); })(); return MOR.busy;
}
const moMe = () => (MOR.rows || []).findIndex(r => r.uid === myUid()), moNm = d => esc(String(safeNick(d.nickname) || '?').slice(0, 12));
function moRankTop() { const e = ny(), L = [], i = moMe(), d = MOR.rows && MOR.rows[0]; if (d && i !== 0 && !trlOn(d.uid)) L.push(['1', moNm(d.data), NYH.m(nat(d.data.best))]); L.push([trlOn(myUid()) ? '-' : i >= 0 ? String(i + 1) : '', '나', NYH.m(e.mb)]); return L; }
/* 남의 사진은 오려서 흰 테두리를 둘러 쓴다 (dkCut 은 늦게 온다 → 오면 갈아 끼운다) */
function moPic(d, uid, x, y, w) { const f = picDef(d.fav) && avRankOk(d.fav, uid) ? d.fav : 'fire'; return `<img class="mo-pc" data-id="${f}" src="${dkCut(f)}" alt="" draggable="false" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px">`; }
function moPics(n = 0) { if (!NYV.on || NYV.v !== 'rank') return; let w = false; NYV.el.querySelectorAll('.mo-pc').forEach(i => { const u = dkCut(i.dataset.id); if (u === DKC.B) w = true; else if (i.getAttribute('src') !== u) i.src = u; }); if (w && n < 60) setTimeout(() => moPics(n + 1), 80); }
const MO_RK = { ph: [[78, 164, 92, 24], [94, 278, 84, 22], [64, 364, 78, 21], [102, 450, 64, 18.5], [68, 526, 62, 18.5], [100, 600, 60, 18], [66, 674, 58, 18]], pc: [[392, 76, 150, 34], [736, 126, 136, 31], [1022, 208, 124, 29], [92, 338, 92, 23], [392, 362, 90, 23], [692, 386, 88, 23], [984, 410, 86, 22], [150, 488, 80, 21], [456, 508, 78, 21], [762, 526, 76, 21]] }; /* 왼쪽 위 x y · 그림 크기 · 이름 글씨 */
NY_V.rank = { bg: 'rk', html(pt) {
  const h = NYH, R = MOR.rows || [], e = ny(), i0 = moMe(), C = ['#ffd84a', '#d5e2ff', '#f0a05c'], nv = '#1b1a3a';
  const rows = MO_RK[pt ? 'ph' : 'pc'].map(([x, y, w, fs], i) => { const r = R[i]; if (!r) return ''; const d = r.data, n = moNm(d), s = n.length > 8 ? fs * (pt ? .86 : i < 3 ? .8 : .74) : fs, b = pt ? 1 : 1.1;
    return h.a(x - (pt ? 34 : 52) - (i > 8 ? 12 : 0), y + w * .36, h.o(trlOn(r.uid) ? '-' : i + 1, (i < 3 ? 34 : 24) * b, C[i] || '#fff', nv, 7), `width:${pt ? 30 : 46}px;text-align:right`) + moPic(d, r.uid, x, y, w) + h.a(x + w + 14, y + w * .2, h.o(n, s, r.uid === myUid() ? '#ffd84a' : '#fff', nv, 6), 'white-space:nowrap') + h.a(x + w + 14, y + w * .2 + fs * 1.32, h.o(h.m(nat(d.best)) + (trlOn(r.uid) ? ' 시험유저' : ''), fs * (trlOn(r.uid) ? .8 : 1.06), i ? '#d5e2ff' : '#ffd84a', nv, 6), 'white-space:nowrap'); }).join('');
  const no = R.length ? '' : h.a(0, pt ? 420 : 330, h.o(MOR.err ? '연결하지 못했습니다' : MOR.rows || nySoon() ? '아직 기록이 없습니다' : '불러오는 중', pt ? 24 : 32, '#d5e2ff', nv, 7), `width:${pt ? 412 : 1280}px;text-align:center`);
  const y = pt ? 812 : 640, z = pt ? 1 : 1.05, X = pt ? 0 : 340, W = pt ? 412 : 600, mine = `<div class="mo-me" style="left:${X}px;top:${y}px;width:${W}px;height:76px"><span style="width:${pt ? 62 : 80}px;text-align:right">${h.t(trlOn(myUid()) ? '-' : i0 >= 0 ? i0 + 1 : e.mb ? '-' : '', 25 * z)}</span>${h.t('나', 24 * z)}<em>${h.t(e.mb ? h.m(e.mb) : '기록 없음', 27 * z)}</em></div>${moPic({ fav: myPhoto() }, '', X + (pt ? 74 : 96), y + 2, 72)}`;
  return (pt ? nyMoon(131, 14, 150) : nyMoon(26, 72, 250)) + h.back('go:moon') + (pt ? h.a(290, 20, h.o('달 랭킹', 25, '#fff', nv, 8)) : h.head('달 랭킹', 24)) + rows + no + mine;
}, on() { moRankLoad(); moPics(); } };
NY_V.moon.on = () => { moRankLoad(); };
NY_A.rank = () => nyShow('rank');
