// 서버가 쓰기를 받지 않을 때 (무료 한도 초과 · 장애: setDoc 이 끝나지 않는다) 도 접속이 멈추지 않는지
// 그때도 서버 시각을 알아내 이벤트 보상 · 무료 모집이 되는지 (로그인 토큰의 발급 시각)
// node tools/aitest/bootwait-test.js [fast|slow]   (가짜 서버 · 실서버와 끊김)
const { aiOpen } = require('./ai.js');
(async () => {
  const g = await aiOpen(); let bad = 0;
  const only = process.argv[2]; const run = async (name, has, slow) => { if (only && only !== (slow ? 'slow' : 'fast')) return;
    const r = await g.js(`(async () => {
      window.__slow = ${slow}; const never = () => new Promise(() => {}), snap = d => ({ exists: () => !!d, data: () => d }), uid = 'testuid';
      const P = JSON.parse(JSON.stringify(profile)); P.ownerUid = uid; P.nick = '시험지후'; P.r22 = 1; P.bkWid = P.syncWid = 'w1'; P.rev = 3; profile = normProfile(P); profile.ownerUid = uid;
      const doc = (db, ...p) => ({ p: p.join('/') });
      FB.on = true; FB.db = {}; FB.uid = uid; FB.auth = { currentUser: { uid, isAnonymous: false, email: '12345678@jihoo-battle.invalid', getIdTokenResult: async () => ({ issuedAtTime: new Date(Date.now() + 3600000).toUTCString() }) } };
      FB.sdk = new Proxy({ doc, setDoc: never, addDoc: never, deleteDoc: never, updateDoc: never, onSnapshot: () => () => {}, serverTimestamp: () => 0, collection: doc, query: x => x, where: () => 0, orderBy: () => 0, limit: () => 0,
        getDocs: async () => ({ docs: [], forEach() {}, size: 0, empty: true }), getDoc: async r => snap(r.p.startsWith('r2_backups') && ${has} ? { payload: JSON.stringify(profile), savedAt: Date.now(), rev: 3 } : null) }, { get: (o, k) => k in o ? o[k] : never });
      const t = performance.now(), m = isMember();
      const s = await Promise.race([syncAfterLogin(true).then(() => 'ok', e => 'err ' + e.message), new Promise(r => setTimeout(r, 22000, 'stuck'))]);
      AUTH.ok = true; for (let i = 0; i < 40 && stWait(); i++) { stSync(); await new Promise(r => setTimeout(r, 250)); }
      const day = dayReady() && Math.abs(ST.off - 3600000) < 2000; ST.ok = false; ST.noW = 0; ST.at = 0; /* 다음 갈래도 처음부터 */
      return { day, s, m, ms: Math.round(performance.now() - t), synced: ACC.synced === uid };
    })()`);
    const ok = r && r.m && r.s === 'ok' && r.synced && r.day; if (!ok) bad++; console.log(ok ? '통과' : '실패', name, JSON.stringify(r));
  };
  for (const slow of [false, true]) { await run('하던 계정', true, slow); await run('서버 기록이 없는 계정', false, slow); }
  g.close(); console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})();
