// 접속 신호 (Realtime Database) 시험: 진짜 SDK + 진짜 규칙 (에뮬레이터) + 게임 창 여럿 · 실서버와 끊김
// 준비 (저장소 밖 폴더에 한 번): npm pack firebase@12.19.0 → fb/package 로 풀기 · db.jar = https://storage.googleapis.com/firebase-preview-drop/emulator/firebase-database-emulator-v4.11.2.jar
// node tools/aitest/rt-test.js <그 폴더> <two|move|old|none>
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const DIR = process.argv[2], WHAT = process.argv[3] || 'two', ROOT = path.join(__dirname, '../..'), PORT = 9100 + { two: 1, move: 2, old: 3, none: 4 }[WHAT], NS = 'jihoobattle-default-rtdb';
const rf = fs.readFile; fs.readFile = (f, ...a) => { const cb = a.pop(), n = String(f).replace(/\\/g, '/'); /* 게임 파일을 조금 바꿔 보낸다: 시험 접속 표시 끄기 · SDK 는 받아 둔 것 */
  if (n.endsWith('/index.html')) return rf(f, 'utf8', (e, s) => cb(e, e ? s : Buffer.from(s.replace('return !!(DEV_HOST ||', 'return !!(window.__lt ||'))));
  const m = n.match(/\/rtsdk\/(.+)$/); if (!m) return rf(f, ...a, cb);
  if (m[1] === 'wrap.js') return cb(null, Buffer.from(`export * from '/rtsdk/firebase-database.js'; import * as M from '/rtsdk/firebase-database.js'; export function getDatabase(app, url) { const d = M.getDatabase(app, url); M.connectDatabaseEmulator(d, '127.0.0.1', ${PORT}, { mockUserToken: { sub: window.__uid, user_id: window.__uid } }); return d; }`));
  return rf(path.join(DIR, 'fb/package', m[1]), 'utf8', (e, s) => cb(e, e ? s : Buffer.from(s.replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\//g, '/rtsdk/')))); };
const { aiOpen } = require('./ai.js'), wait = ms => new Promise(r => setTimeout(r, ms));
const req = (m, p, b) => new Promise(r => { const q = http.request({ host: '127.0.0.1', port: PORT, method: m, path: p + '.json?ns=' + NS, headers: { Authorization: 'Bearer owner' } }, s => { let t = ''; s.on('data', d => { t += d; }); s.on('end', () => r({ st: s.statusCode, t })); }); q.on('error', () => r(null)); q.end(b); });
let bad = 0; const ok = (c, n, x) => { if (!c) bad++; console.log(c ? '통과' : '실패', n, c ? '' : JSON.stringify(x)); };
const open = async (uid, nick, extra = '') => { const g = await aiOpen(); await g.js(`(async () => { window.__uid = '${uid}'; window.__w = []; const A = await import('/rtsdk/firebase-app.js'), snap = () => ({ exists: () => false, data: () => null }), log = k => (r => { window.__w.push(k + ' ' + (r && r.p)); return Promise.resolve(); });
    FB.app = A.initializeApp(FB_CONFIG); FB.db = {}; FB.uid = '${uid}'; FB.auth = { currentUser: { uid: '${uid}', isAnonymous: false, email: '12345678@jihoo-battle.invalid', getIdToken: async () => 't', getIdTokenResult: async () => ({ issuedAtTime: new Date().toUTCString() }) } };
    const doc = (d, ...p) => ({ p: p.join('/') }); FB.sdk = { doc, collection: doc, setDoc: log('set'), addDoc: log('add'), updateDoc: log('upd'), deleteDoc: log('del'), getDoc: async () => snap(), getDocs: async () => ({ docs: [], forEach() {} }), getCountFromServer: async () => ({ data: () => ({ count: 77 }) }), onSnapshot: () => () => {}, query: x => x, where() {}, orderBy() {}, limit() {}, documentId() {}, serverTimestamp: () => 0, Timestamp: { fromMillis: x => x } };
    RT.SRC = '/rtsdk/wrap.js'; profile.nick = '${nick}'; ${extra} FB.on = true; rtStart(); nowCount(); ON.started = true; return 1; })()`); return g; };
const PR = /pulse|pres|live|nowc/, legacy = g => g.js(`window.__w.filter(x => ${PR}.test(x))`);
(async () => {
  const em = spawn('java', ['-jar', path.join(DIR, 'db.jar'), '--host', '127.0.0.1', '--port', String(PORT)], { stdio: 'ignore' }); for (let i = 0; i < 60 && !(await req('GET', '/')); i++) await wait(250);
  if (WHAT !== 'old' && WHAT !== 'none') { const r = await req('PUT', '/.settings/rules', fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')); ok(r.st === 200, '규칙 올리기', r); await req('PUT', '/admins/ua', 'true'); }
  else await req('PUT', '/.settings/rules', '{"rules":{".read":false,".write":false}}');
  if (WHAT === 'none') em.kill();
  const a = await open('ua', '하나', 'DEV.op = true;');
  if (WHAT === 'old' || WHAT === 'none') { /* 규칙 · 데이터베이스가 아직 없을 때: 예전 방식으로 돌아간다 */
    await a.until(WHAT === 'old' ? 'RT.dead' : '!rtGo()', 25000).catch(() => {}); await wait(500); const L = await legacy(a), n = await a.js('nowCount(), NOW.at = 0, NOW.gap = 0, nowCount(), new Promise(r => setTimeout(() => r(NOW.n), 500))');
    ok(L.some(x => /pulse/.test(x)) && L.some(x => /presence/.test(x)) && L.some(x => /live/.test(x)) && n === 77, '데이터베이스 · 규칙이 없으면 예전 방식', { L, n }); a.close(); }
  else { const b = await open('ub', '둘이'), g = await open('uc', '');
    await wait(2500); const A = await a.js(`(() => { ON.fr = [{ uid: 'ub', nick: '둘이', status: 'accepted' }]; const p = presenceOf('ub'); return { n: NOW.n, on: p.on, l: p.label, ok: ST.ok, off: Math.abs(ST.off), map: RT.map, ping: NOW.ping }; })()`);
    if (WHAT === 'two') {
      ok(A.n === 3, '접속자 수 (손님까지)', A); ok(A.on && A.l === '온라인', '친구 접속', A); ok(A.ok && A.off < 3000, '서버 시각', A); ok(A.map.ua && A.map.ua.ro === 'dev' && !A.map.ub.ro, '운영자 딱지', A.map); ok(A.ping > 0, '핑', A);
      const forge = await b.js(`RT.mod.set(rtRef('on/ub'), { n: '둘이', lv: 1, at: RT.mod.serverTimestamp(), ro: 'dev' }).then(() => 'in', () => 'no')`), other = await b.js(`RT.mod.set(rtRef('on/ua'), { n: '가짜', lv: 1, at: RT.mod.serverTimestamp() }).then(() => 'in', () => 'no')`), peek = await b.js(`RT.mod.get(rtRef('live')).then(() => 'in', () => 'no')`), adm = await b.js(`RT.mod.set(rtRef('admins/ub'), true).then(() => 'in', () => 'no')`);
      ok([forge, other, peek, adm].join() === 'no,no,no,no', '남의 것 · 가짜 딱지 · 운영자 목록은 거절', [forge, other, peek, adm]);
      const live = await a.js(`(async () => { await liveLoad(); return { L: LIVE.L, e: LIVE.err }; })()`); ok(live.L.length === 3 && live.L.some(x => x.n === '둘이' && x.w), '운영자 접속 목록', live);
      const list = await a.js(`(async () => { FB.ready = Promise.resolve(true); const f = fbInit; fbInit = async () => true; await presOpen(); const t = $('presOv').textContent; fbInit = f; return t; })()`); ok(/하나/.test(list) && /둘이/.test(list) && /손님 1명/.test(list), '접속 중 창', list);
      const w = [...await legacy(a), ...await legacy(b), ...await legacy(g)]; ok(!w.length, '예전 접속 신호 쓰기 0번', w);
    } else {
      await b.js(`presencePing('battle')`); await wait(500); let p = await a.js(`presenceOf('ub').label`); ok(/게임 중/.test(p), '게임 시작이 바로 보임', p);
      await b.js(`(NOW.away = true, presBye(), 1)`); await wait(700); let x = await a.js(`[NOW.n, presenceOf('ub').on]`); ok(x[0] === 2 && !x[1], '화면을 내리면 바로 빠짐', x);
      await b.js(`(presBack(), 1)`); await wait(1500); x = await a.js(`[NOW.n, presenceOf('ub').on]`); ok(x[0] === 3 && x[1], '돌아오면 다시', x);
      await b.js(`RT.mod.remove(rtRef('on/ub'))`); await wait(1200); x = await a.js(`presenceOf('ub').on`); ok(x, '다른 창이 지워도 다시 알림', x);
      await b.js(`presDrop()`); await wait(700); x = await a.js(`NOW.n`); ok(x === 2, '로그아웃하면 바로 빠짐', x); await b.js(`(presHold(false), nowPulse(), 1)`); await wait(700); ok(await a.js(`NOW.n`) === 3, '다시 로그인');
      g.close(); await wait(2500); x = await a.js(`NOW.n`); ok(x === 2, '창이 갑자기 꺼져도 빠짐', x);
      const c = await a.js(`(() => { const d = Date.now; Date.now = () => d() + 7200000; ST.ok = false; stSync(); const e = Math.abs(tNow() - d()); Date.now = d; ST.ok = false; stSync(); return e; })()`); ok(c < 3000, '기기 시계를 2시간 돌려도 서버 시각 그대로', c); }
    ok(!a.errors.length && !b.errors.length, '오류 없음', [a.errors, b.errors]); a.close(); b.close(); try { g.close(); } catch (e) {} }
  em.kill(); console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})();
