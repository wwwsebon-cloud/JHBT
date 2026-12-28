// 서버가 쓰기를 받지 않을 때 (하루 한도 초과 · 장애: setDoc 이 끝나지 않는다) 도 랭킹과 보유 인원이 나오는지
// node tools/aitest/lbwait-test.js   (가짜 서버 · 실서버와 끊김 · 약 10초)
const { aiOpen } = require('./ai.js');
(async () => {
  const g = await aiOpen(); let bad = 0; const ok = (c, n, x) => { if (!c) bad++; console.log(c ? '통과' : '실패', n, JSON.stringify(x)); };
  await g.js(`(() => { window.__set = 0; const never = () => { window.__set++; return new Promise(() => {}); }, uid = 'testuid', doc = (db, ...p) => ({ p: p.join('/') }), se = compSeason().number;
    const row = { nickname: '일등지후', level: 30, tr: 3000, rk: 5015, season: se, wins: 9, losses: 1, best: 40, tp: 900, cp: 999, pt: 50, deck: ['fire'], fav: 'fire', frame: 'none' }, docs = [{ id: 'other', data: () => row }], sdocs = [{ id: se + '_other', data: () => row }];
    fbInit = async () => true; profile.nick = '시험지후'; profile.dfS = { s: se, w: 12 }; FB.on = true; FB.db = {}; FB.uid = uid; FB.auth = { currentUser: { uid, isAnonymous: false, email: '12345678@jihoo-battle.invalid' } };
    FB.sdk = { doc, setDoc: never, addDoc: never, deleteDoc: never, updateDoc: never, onSnapshot: () => () => {}, serverTimestamp: () => 0, collection: doc, query: x => x, where: () => 0, orderBy: () => 0, limit: () => 0, Timestamp: { fromMillis: x => x },
      getDocs: async q => { const d = /r2(comp|rank|dfs)$/.test(q.p) ? sdocs : docs; return { docs: d, size: 1, forEach: f => d.forEach(f) }; }, getDoc: async () => ({ exists: () => false, data: () => null }), getCountFromServer: async () => ({ data: () => ({ count: 7 }) }) }; })()`);
  for (const t of ['rank', 'cp', 'comp', 'df2', 'co', 'tower']) { const r = await g.js(`(async () => { const n = window.__set, t = performance.now(); lbTab = '${t}'; delete LBC['${t}']; const s = await Promise.race([lbLoad().then(() => 'ok'), new Promise(r => setTimeout(r, 6000, 'stuck'))]); return { s, ms: Math.round(performance.now() - t), n: ((LBC['${t}'] || {}).rows || []).length, wrote: window.__set - n }; })()`); ok(r.s === 'ok' && r.n > 0, '랭킹 ' + t, r); }
  const c = await g.js(`(async () => { TTC.at = TTC.fail = 0; TTC.busy = false; TTC.n = {}; const s = await Promise.race([titleCountLoad().then(() => 'ok'), new Promise(r => setTimeout(r, 6000, 'stuck'))]); return { s, t: titleCountTxt('vip') }; })()`); ok(c.s === 'ok' && c.t === '7명 보유', '보유 인원', c);
  console.log(bad ? '실패 ' + bad : '모두 통과'); g.close(); process.exit(bad ? 1 : 0);
})();
