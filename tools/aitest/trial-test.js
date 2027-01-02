// 시험유저 시험 (운영자가 지정한 AI · 매크로 계정은 순위표 맨 아래 · 순위 가림) · 가짜 서버 · 실서버와 끊김
// node tools/aitest/trial-test.js <1280x720|412x915> [사진 폴더]   (둘은 서로 독립 · 동시에 돌린다)
const { aiOpen } = require('./ai.js'), path = require('path');
const [size = '1280x720', dir] = process.argv.slice(2), [w, h] = size.split('x').map(Number), ph = w < h, wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const eq = (a, b, m) => { const c = JSON.stringify(a) === JSON.stringify(b); if (!c) bad++; console.log(c ? '통과' : '실패', m, c ? '' : `· 나온 값 ${JSON.stringify(a)} · 기대 ${JSON.stringify(b)}`); };
const SRV = `(() => { const uid = 'me', doc = (db, ...p) => ({ p: p.join('/') }); window.__put = []; window.__cfg = null; window.__on = []; discordNotify = () => {}; fbInit = async () => true; profile.nick = '시험지후'; FB.on = true; FB.db = {}; FB.uid = uid; FB.auth = { currentUser: { uid, isAnonymous: false, email: 'x@x' } };
  const data = (id, x) => ({ id, data: () => x }), R = [['bot', '중복봇', 900], ['u1', '사람일등', 500], ['bot2', '바나봇', 400], ['me', '시험지후', 300], ['u3', '사람삼등', 200]];
  const cfg = () => ({ exists: () => !!__cfg, data: () => __cfg, metadata: {} });
  FB.sdk = { doc, setDoc: async (d, x) => { __put.push([d.p, x]); if (d.p === 'config/trial') { __cfg = x; __on.forEach(f => f(cfg())); } }, addDoc: async () => {}, deleteDoc: async () => {}, updateDoc: async () => {}, onSnapshot: (q, f) => { if (q.p === 'config/trial') { __on.push(f); f(cfg()); } return () => {}; }, serverTimestamp: () => 0, collection: doc, query: (x, v) => ({ ...x, v }), where: (k, o, v) => v, orderBy: () => 0, limit: () => 0,
    getDocs: async q => { const c = q.p, L = c === 'r2rank' || c === 'r2comp' || c === 'r2dfs' ? R.map(([i, n, v]) => data(q.v + '_' + i, { nickname: n, tr: v, tp: v, best: v, rk: 5, wins: 9, losses: 1, season: q.v, deck: ['fire', 'water'], dr: [1, 2], fav: 'fire', frame: 'none', ti: 'rng' })) : c === 'r2lb' ? R.map(([i, n, v]) => data(i, { nickname: n, cp: v, level: 9, wins: v, losses: 1, deck: ['fire'], fav: 'fire' })) : []; return { docs: L, size: L.length, forEach: f => L.forEach(f) }; },
    getDoc: async d => d.p === 'config/trial' ? cfg() : ({ exists: () => false, data: () => null }), getCountFromServer: async () => ({ data: () => ({ count: 0 }) }) };
  dlg = async () => true; DEV.op = true; rtUse = () => false; return 1; })()`;
(async () => {
  const g = await aiOpen({ size, mob: ph, q: ph ? 'pt=1' : '' });
  const rows = () => g.js(`u5Rank0()`), shot = n => (dir ? g.shot(path.join(dir, `trial-${ph ? 'ph' : 'pc'}-${n}.png`)) : null);
  try {
    await g.js(SRV); await g.js(`window.u5Rank0 = () => [...document.querySelectorAll('#ui2 .u5r-r')].map(e => [(e.querySelector('.no') || {}).innerText.trim(), e.innerText.match(/중복봇|사람일등|바나봇|시험지후|사람삼등/)[0], /시험유저/.test(e.innerText)]); profile.airTip = 1; trlWatch(); 1`);
    const open = async t => { await g.js(`lbTab = '${t}'; delete LBC['${t}']; u2Set({ tab: 'rank', page: '' }); u2LbLoad(); 1`); await wait(1500); };
    await open('rank'); eq((await rows()).map(x => x[0] + x[1]), ['1중복봇', '2사람일등', '3바나봇', '4시험지후', '5사람삼등'], '지정 전');
    eq(await g.js(`(async () => { await trlSet('bot', '중복봇', true); return trlSet('bot2', '바나봇', true); })()`), true, '지정'); eq(await g.js('__cfg.L'), ['bot|중복봇', 'bot2|바나봇'], '명단'); await wait(700);
    const want = [['1', '사람일등', false], ['2', '시험지후', false], ['3', '사람삼등', false], ['-', '중복봇', true], ['-', '바나봇', true]];
    eq(await rows(), want, '보고 있던 순위표가 바로 바뀜'); await shot('rank');
    for (const t of ['cp', 'comp', 'df2', 'wins']) { await open(t); eq(await rows(), want, t); }
    eq(await g.js(`(() => { AVR.rows = [{ uid: 'bot', data: { nickname: 'a' } }, { uid: 'u1', data: { nickname: 'b' } }, { uid: 'bot2', data: { nickname: 'c' } }, { uid: 'u3', data: { nickname: 'd' } }]; avRankCalc(); return AVR.top; })()`), ['u1', 'u3'], '1~3위 사진에서 빠짐');
    const rw = u => g.js(`(async () => { FB.uid = '${u}'; const s = compSeason().number - 1, t = rtGet(); t.pl = [s]; t.rw = []; profile.comp.played = [s]; profile.comp.rwDone = []; profile.mail = []; rkSeasonReward.at = 0; await rkSeasonReward(); await compSeasonReward(); FB.uid = 'me'; return profile.mail.map(m => (m.title + m.body).match(/(\\d+)위/)[1]); })()`);
    eq([await rw('bot'), await rw('me')], [[], ['2', '2']], '시즌 보상: 시험유저 없음 · 나는 4위가 아니라 2위');
    await g.js(`trlSet('me', '시험지후', true)`); await open('rank'); eq((await rows()).filter(x => x[1] === '시험지후'), [['-', '시험지후', true]], '내가 시험유저일 때'); await shot('me');
    await g.js(`(async () => { for (const u of ['bot', 'bot2', 'me']) await trlSet(u, '', false); })()`); await wait(700); eq((await rows()).map(x => x[0] + x[1]), ['1중복봇', '2사람일등', '3바나봇', '4시험지후', '5사람삼등'], '해제하면 원래대로');
    await g.js(`trlSet('bot', '중복봇', true).then(() => { LIVE.L = [['bot', '중복봇'], ['u1', '사람일등']].map(([uid, n]) => ({ uid, n, w: '메인', lv: 9, m: true, at: Date.now(), vn: 3, pv: 0, gp: 0, f: 1, old: true, pf: '웹 / Mac', src: '' })); liveLoad = async () => liveDraw(); opOpen('live'); liveDraw(); })`); await wait(800);
    eq(await g.js(`[...document.querySelectorAll('#lvList [data-lvt]')].map(b => b.innerText.trim())`), ['시험 해제', '시험유저'], '접속 중 목록 버튼'); await shot('live');
    await g.tap('#lvList [data-lvt="u1"]'); await wait(500); eq(await g.js('__cfg.L'), ['bot|중복봇', 'u1|사람일등'], '버튼을 눌러 지정');
    await g.js(`opTab('trl')`); await wait(400); eq(await g.js(`document.querySelectorAll('#opTrl [data-trldel]').length`), 2, '시험유저 탭'); await shot('tab');
    eq(g.errors, [], '화면 오류 없음');
  } finally { g.close(); }
  console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('실패', e.message); process.exit(1); });
