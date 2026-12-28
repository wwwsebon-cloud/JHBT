// 인간 예약 매칭 시험 (R4.11 build 25) · 가짜 서버 (한 창 안의 저장소) · 실서버와 끊김
// node tools/aitest/hr-test.js <1280x720|412x915|360x640> [사진 폴더]
const { aiOpen } = require('./ai.js'), path = require('path'); const [size = '1280x720', dir] = process.argv.slice(2);
let bad = 0; const eq = (a, b, m) => { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) bad++; console.log(c ? '통과' : '실패', m, c ? '' : `· 나온 값 ${JSON.stringify(a)} · 기대 ${JSON.stringify(b)}`); };
const SRV = `(() => { const D = window.__D = {}, W = {}; let n = 0; const ref = (db, ...p) => ({ p: p.join('/'), id: p[p.length - 1] }), sv = x => { const o = { ...x }; for (const k in o) if (o[k] === '@') { const t = tNow(); o[k] = { toMillis: () => t }; } return o; }, sn = r => ({ id: r.p.split('/').pop(), exists: () => !!D[r.p], data: () => D[r.p] && { ...D[r.p] } });
  const put = (r, x) => { if (x) D[r.p] = x; else delete D[r.p]; window.__log.push([x ? 'set' : 'del', r.p]); (W[r.p] || []).slice().forEach(f => setTimeout(() => f(sn(r)), 5)); }; window.__log = []; window.__put = (p, x) => put({ p }, sv(x));
  FB.on = true; FB.db = {}; FB.uid = 'me'; FB.auth = { currentUser: { uid: 'me', isAnonymous: false, getIdToken: async () => 't' } }; discordNotify = () => {}; fbInit = async () => true; profile.nick = '시험지후'; hrNet = () => navigator.onLine !== false; rtUse = () => true; rtPut = () => {}; RT.map = {};
  FB.sdk = { doc: (a, ...p) => p.length ? ref(a, ...p) : { p: a.p + '/m' + ++n, id: 'm' + n }, collection: ref, serverTimestamp: () => '@', query: x => x, where: () => 0, orderBy: () => 0, limit: () => 0, setDoc: async (r, x) => put(r, sv(x)), updateDoc: async (r, x) => { if (!D[r.p]) throw new Error('no'); put(r, { ...D[r.p], ...sv(x) }); }, deleteDoc: async r => put(r, null), addDoc: async (c, x) => { window.__log.push(['add', c.p, x.body || '']); },
    getDoc: async r => sn(r), getDocs: async c => { window.__log.push(['find', c.p]); const L = Object.keys(D).filter(k => k.startsWith(c.p + '/') && D[k].st === 'wait').map(k => sn({ p: k })); return { docs: L, size: L.length, forEach: f => L.forEach(f) }; }, onSnapshot: (r, f) => { (W[r.p] = W[r.p] || []).push(f); return () => { W[r.p] = W[r.p].filter(x => x !== f); }; },
    runTransaction: async (db, fn) => { const ops = [], r = await fn({ get: async r => sn(r), set: (r, x) => ops.push([r, sv(x)]), update: (r, x) => ops.push([r, { ...D[r.p], ...sv(x) }]), delete: r => ops.push([r, null]) }); ops.forEach(o => put(...o)); return r; } };
  window.__sf = []; window.__sf0 = startFriendly; startFriendly = (m, role, o) => { window.__sf.push([m.host, m.guest, role, !!o.hr]); };
  window.__foe = (hr, ago) => { const x = JSON.parse(fmX({ deck: profile.deck, rent: null })); if (hr) x.hr = hr; __put('mmq/foe', { n: '상대지후', deck: profile.deck.slice(0, 5), lv: 7, st: 'wait', x: JSON.stringify(x), r: 1500, at: { toMillis: () => tNow() - ago } }); }; return 1; })()`;
(async () => {
  const [w, h] = size.split('x').map(Number), ph = w < h, g = await aiOpen({ size, mob: ph, q: ph ? 'pt=1' : 'pcw=1' });
  try {
    await g.js(SRV); await g.js(`u2Go('battle'); u2Set({ ptm: true }); 1`); await g.sleep(500);
    const box = await g.js(`(() => { const p = document.querySelector('.pt-mt').getBoundingClientRect(), I = document.querySelector('.pt-mt .in'), b = document.querySelector('.pt-mt .hrv'); return [p.x >= 0 && p.right <= innerWidth && p.y >= 0 && p.bottom <= innerHeight, I.scrollHeight <= I.clientHeight, b.scrollWidth <= b.clientWidth, b.innerText.replace(/\\s+/g, ' ').trim()]; })()`); eq(box, [true, true, true, '인간 예약 매칭 3번 남음'], '창 안에 다 들어옴');
    if (dir) await g.shot(path.join(dir, `hr-${size}-off.png`));
    eq((await g.tap('.pt-mt .hrv')).ok, true, '토글이 눌림'); await g.until('HR.q', 4000); await g.sleep(300);
    eq(await g.js(`[D().st, JSON.parse(D().x).hr, document.querySelector('.pt-mt .hrv').getAttribute('aria-checked')]`.replace(/D\(\)/g, `__D['mmq/me']`)), ['wait', 1, 'true'], '켜면 줄에 섬'); eq(await g.js(`(() => { const b = document.querySelector('.pt-mt .hrv').getBoundingClientRect(), i = document.querySelector('.pt-mt .hrv i').getBoundingClientRect(), o = document.querySelector('.pt-mt .bo').getBoundingClientRect(); return [Math.abs(b.width - o.width) < 1, i.right <= b.right, i.left > b.left + b.width / 2]; })()`), [true, true, true], '켜진 토글 모양'); if (dir) await g.shot(path.join(dir, `hr-${size}-on.png`));
    await g.sleep(4500); eq(await g.js(`__log.filter(x => /mmq/.test(x[1])).length`), 2, '기다리는 동안 되풀이하는 쓰기 · 읽기 없음');
    await g.js(`newMatch(); 1`); await g.sleep(7000); eq(await g.js(`[S.phase, HR.ov, HR.q, $('mmOv').classList.contains('show')]`), ['idle', true, true, true], '켜 둔 채 빠른 대전: 봇과 시작하지 않고 기다림'); if (dir) await g.shot(path.join(dir, `hr-${size}-wait.png`));
    eq((await g.tap('#mmCancel')).ok, true, '취소가 눌림'); await g.sleep(400); eq(await g.js(`[HR.on, HR.q, $('mmOv').classList.contains('show'), !!__D['mmq/me']]`), [false, false, false, false], '취소하면 줄에서 빠짐');
    /* 다른 사람이 잡아 감 */
    await g.js(`hrToggle(); 1`); await g.until('HR.q', 4000); await g.js(`__put('omatch/x1', { host: 'foe', guest: 'me', hostName: '상대지후', guestName: '시험지후', hostDeck: profile.deck.slice(0, 5), guestDeck: profile.deck.slice(0, 5), hostX: fmX(), guestX: fmX(), status: 'playing', seed: 5 }); __put('mmq/me', { ...__D['mmq/me'], st: 'matched', mid: 'x1', by: 'foe' }); 1`); await g.sleep(700);
    if (dir) await g.shot(path.join(dir, `hr-${size}-found.png`)); await g.sleep(1500); eq(await g.js(`[__sf, HR.on, !!__D['mmq/me'], hrLeft()]`), [[['foe', 'me', 'guest', true]], false, false, 3], '잡히면 자동 시작 · 꺼짐 · 상대가 들어오기 전에는 횟수 그대로');
    /* 이미 기다리는 사람 · 죽은 예약 */
    await g.js(`__sf.length = 0; __foe(1, 60000); hrToggle(); 1`); await g.until('HR.q', 4000); await g.sleep(1800); eq(await g.js(`__sf.length`), 0, '나간 예약자는 잡지 않음');
    await g.js(`RT.map.foe = { w: 'resv' }; HR.look = 0; 1`); await g.sleep(3500); eq(await g.js(`__sf`), [['me', 'foe', 'host', true]], '예약끼리 만남');
    /* 빠른 대전 쪽에서 예약자를 찾음 */
    eq(await g.js(`(async () => { __sf.length = 0; __foe(1, 60000); __put('mmq/me', { ...__D['mmq/foe'], n: '시험지후' }); const f = vuNetFound, L = []; vuNetFound = (m, r) => L.push([m.guest, r]); const p = S.phase; S.phase = 'intro'; VUN.on = true; VUN.end = Date.now() + 9000; await vuNetTick(); S.phase = p; VUN.on = false; vuNetFound = f; return L; })()`), [['foe', 'host']], '빠른 대전이 예약자를 잡음');
    /* 진짜 판: 횟수 · 상대 취소 */
    await g.js(`RT.map = {}; delete __D['mmq/foe']; delete __D['mmq/me']; startFriendly = __sf0; 1`); const play = async id => { await g.js(`startFriendly({ id: '${id}', host: 'foe', guest: 'me', hostName: '상대지후', guestName: '시험지후', hostDeck: profile.deck.slice(0, 5), guestDeck: profile.deck.slice(0, 5), hostX: fmX(), guestX: fmX(), seed: 5 }, 'guest', { col: 'omatch', ranked: true, vu: true, hr: true, rent: null }); 1`); await g.sleep(300); };
    await play('y1'); await g.js(`netOnMessage('foe', { t: 'cx' }); 1`); await g.sleep(1500); eq(await g.js(`[S.phase, HR.on, HR.q, hrLeft()]`), ['idle', true, true, 3], '상대가 취소하면 다시 예약 · 횟수 그대로'); await g.js(`hrOff(); 1`);
    await play('y2'); await g.js(`netOnMessage('foe', { t: 'lv', lv: 3, gv: gameVersion(), en: 2, nc: 1 }); netOnMessage('foe', { t: 'lv', lv: 3, gv: gameVersion(), en: 2, nc: 1 }); 1`); eq(await g.js(`hrLeft()`), 2, '상대가 들어오면 한 번 씀');
    eq(await g.js(`(() => { hrUse(); hrUse(); const a = hrLeft(), q = normProfile(JSON.parse(JSON.stringify(profile))).hr.n, o = ST.off; hrToggle(); const on = HR.on; ST.off += 36e5; const b = hrLeft(); ST.off = o; return [a, q, on, b]; })()`), [0, 3, false, 3], '다 쓰면 못 켬 · 다음 시각에 3번');
    eq(g.errors, [], '화면 오류 없음');
  } finally { g.close(); }
  console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('실패', e.message); process.exit(1); });
