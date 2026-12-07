// 별의 7일 (룬 7일 이벤트) 시험 · node tools/aitest/sd7-test.js <engine|hook|tk|ui|all> [스크린샷 폴더]
// 리눅스는 CHROME 에 --no-sandbox 래퍼 · AI 프로필만 건드린다
const { aiOpen } = require('./ai.js');
const which = process.argv[2] || 'all', shotDir = process.argv[3] || '';

const PRE = `window.__F = []; const T = (c, m) => { if (!c) __F.push(m); };
const D0 = k => stDay() * ST_DAY - ST_KST - k * ST_DAY; /* k 일 전 0시 (KST) */
const R = profile.rune; const lv1 = () => { profile.level = 1; }, lv2 = () => { profile.level = 30; };
const fresh = () => { profile.e7s = {}; delete profile.e7Pop; };`;

const CASES = {
  engine: `
  fresh(); SD7.t0 = D0(-1); lv2(); e7Login(); T(!e7Show() && !e7Live() && !e7St(), '시작 전인데 보임/시작됨');
  fresh(); SD7.t0 = D0(0); lv1(); e7Login(); T(e7St() === null, '랭크 1 인데 시작됨'); T(e7Show(), '기간인데 안 보임');
  profile.ev7 = { s: 1, q: { '0-0': 1 }, got: { '0-0': 1 }, box: [0, 1, 2, 3, 4, 5, 6] };
  lv2(); e7Login(); T(!!e7St() && e7St().s === stDay(), '랭크 2 시작 안 됨'); T(e7Day() === 0, 'e7Day != 0');
  T((e7St().q['0-0'] | 0) === 1, '1일차 접속 퀘스트 진행 없음'); T(profile.e7Pop === 1, 'e7Pop 안 켜짐'); T(profile.ev7.box.length === 7, '예전 ev7 바뀜');
  fresh(); SD7.t0 = D0(13); e7Login(); T(!!e7St(), '13일째 시작 안 됨');
  fresh(); SD7.t0 = D0(14); e7Login(); T(e7St() === null, '14일째 시작됨');
  fresh(); SD7.t0 = D0(0); e7Login(); const st = e7St(); SD7.Q.forEach((L, d) => L.forEach((q, i) => { st.got[d + '-' + i] = 1; }));
  T(e7Pts() === 210, 'e7Pts ' + e7Pts());
  const sh = R.sh, du = R.du, tk = R.tk | 0; for (let k = 0; k < 7; k++) e7Claim(k);
  T(R.sh - sh === 8, 'sh +' + (R.sh - sh)); T(R.du - du === 50, 'du +' + (R.du - du)); T((R.tk | 0) - tk === 1, 'tk +' + ((R.tk | 0) - tk));
  const sh2 = R.sh; e7Claim(0); T(R.sh === sh2, '같은 상자 두 번');
  fresh(); e7Login(); const sh3 = R.sh; e7Claim(0); T(R.sh === sh3, '점수 없이 상자 열림');
  T(runeNorm({ tk: 3 }).tk === 3 && runeNorm({ tk: -1 }).tk === 0, 'runeNorm tk');`,
  hook: `
  fresh(); SD7.t0 = D0(5); lv2(); e7Login(); const st = e7St(); st.s = stDay() - 5; S.replay = null; S.quit = false;
  const q = id => st.q[id] | 0, idx = (d, k) => SD7.Q[d].findIndex(x => x[0] === k);
  wnMatch('normal', true); T(q('0-' + idx(0, 'sdG')) === 1, 'sdG 없음'); T(q('1-' + idx(1, 'sdN')) === 1, 'sdN 없음');
  wnMatch('co', false, 3); T(q('3-' + idx(3, 'sdD')) === 1, 'sdD 없음');
  const g0 = q('0-' + idx(0, 'sdG')); wnMatch('df', false, 0); T(q('0-' + idx(0, 'sdG')) === g0, '0웨이브가 셈');
  S.replay = 1; wnMatch('normal', true); S.replay = null; T(q('0-' + idx(0, 'sdG')) === g0, '리플레이가 셈');
  R.sh = (R.sh | 0) + 1; R.star = null; runeStarNew(); R.star = null; T(q('0-' + idx(0, 'sdS')) === 1, 'sdS 없음');
  const o = wnEv; let n = 0; wnEv = t => { if (t === 'def') n++; }; e7Add('sdD'); wnEv = o; T(n === 0, '겨울 def 가 셈');
  const o2 = rtbqAdd, o3 = wnEv; let m = 0; rtbqAdd = t => { if (t === 'login') m++; }; wnEv = t => { if (t === 'login') m++; }; fresh(); SD7.t0 = D0(0); e7Login(); rtbqAdd = o2; wnEv = o3; T(!!e7St() && (e7St().q['0-0'] | 0) === 1 && m === 0, '접속 퀘스트가 다른 이벤트로 넘어감 ' + m);`,
  tk: `
  lv2(); R.star = null; R.tk = 1; R.pc = 7; R.pol = 12; R.pg = 1; R.inv = []; R.bd = [0, 0, 0, 0, 0];
  const f = runeTk(5); T(f && f.rune.g === 4 && f.rune.sj === 5, '획득권 룬 이상'); T(R.tk === 0, 'tk 안 줄어듦');
  T(R.pc === 7 && R.pol === 12 && R.pg === 1, '천장/연마제/픽뚫 바뀜'); T(R.inv.length === 1, '보관 안 됨');
  T(runeTk(5) === null, 'tk 0 인데 됨');
  R.tk = 1; R.star = { g: 0, left: 4 }; T(runeTk(5) === null && R.tk === 1, '별 여는 중인데 됨'); R.star = null;
  while (R.inv.length < RUNE.INV) R.inv.push({ id: R.nid++, g: 1, sj: 0, ln: [[0, 1]], ex: null });
  const du = R.du; SD7.t0 = D0(30); T(!e7Show(), '30일 뒤에 보임'); const f2 = runeTk(0); T(f2 && f2.dis === 2 && R.du - du === RUNE.DU[4], '가득 찼을 때 별가루 아님');
  R.inv = [];`,
  ui: `
  fresh(); SD7.t0 = D0(0); lv1(); const L1 = evhList().find(x => x[0] === 'e7'); T(L1 && /랭크 2/.test(L1[3]), '랭크 1 타일 ' + (L1 && L1[3]));
  lv2(); e7Login(); T(profile.e7Pop === 1, 'e7Pop');
  u2Set({ u3e7: 1 }); u2Render(); T(!/앞 상자 보상까지/.test(document.body.innerText), '예전 문구 남음'); u2Set({ u3e7: null, u3e7f: null });
  SD7.t0 = D0(30); T(!evhList().some(x => x[0] === 'e7'), '끝났는데 타일'); SD7.t0 = D0(0);
  R.star = null; R.tk = 1; runeGaOpen(); RG.ph = 'idle'; rgRender();
  const c = s => { const e = document.querySelector('#runeGa ' + s); if (e) e.click(); return !!e; };
  T(c('[data-rg=tk]'), '획득권 칩 없음'); T(c('[data-rg="tk:3"]'), '과목 칸 없음'); T(c('[data-rg=tkgo]'), '확인 버튼 없음');
  T(RG.ph === 'res' && RG.res && RG.res.rune.sj === 3, '결과 화면 아님');`,
};

(async () => {
  const list = which === 'all' ? Object.keys(CASES) : [which];
  const g = await aiOpen(); let bad = 0;
  try {
    for (const k of list) {
      let F;
      try { F = await g.js(`(() => { ${PRE}\n try { ${CASES[k]} } catch (e) { __F.push('예외 ' + e.message); } return JSON.stringify(__F); })()`); }
      catch (e) { F = JSON.stringify(['실행 실패 ' + e.message]); }
      const L = JSON.parse(F || '["결과 없음"]'); L.forEach(m => console.log(`FAIL ${k}: ${m}`)); bad += L.length;
      if (k === 'ui' && shotDir) { await new Promise(r => setTimeout(r, 1500)); await g.shot(require('path').join(shotDir, 'sd7-ui.png')); }
    }
    if (g.errors && g.errors.length) { g.errors.forEach(e => console.log('FAIL 페이지 오류: ' + String(e).slice(0, 200))); bad += g.errors.length; }
  } finally { g.close(); }
  console.log(bad ? `${bad} FAIL` : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
