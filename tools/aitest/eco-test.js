// 뽑기 값 인상과 보상 개편 시험 · node tools/aitest/eco-test.js <pass|flip|pull|gold|rank|quest|ach|ui> [사진 폴더]
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · 날짜는 ST.off 로 옮긴다
const path = require('path');
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'pass', dir = process.argv[3];
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// ecAt('2026-12-30T00:00:00') = 한국 시간으로 그때라고 믿게 한다 · ecAcc() = 재화가 빈 계정
const PREP = `window.ecAt = s => { ST.ok = true; ST.off = Date.parse(s + '+09:00') - Date.now(); }; window.ecAcc = (o = {}) => { profile.dia = 0; profile.gold = 0; profile.items = {}; profile.mail = []; profile.shards = {}; profile.enh = {}; delete profile.eco; delete profile.enhOld; Object.assign(profile, o); }; window.ecN = k => profile.items[k] || 0;`;

const T = {
  async pass(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, sum = () => { let n = 0; for (let i = 1; i <= 30; i++) n += spGlow(i); return n; }, sp = o => { profile.sp = Object.assign({ s: compSeason().number, xp: 0, cl: 0, bx: 0 }, o); };
      ecAt('2026-12-29T23:59:00'); out.s5 = [compSeason().number, sum()]; ecAcc(); sp({ xp: 4500 }); spClaim(30); out.old = ecN('glowLegend');
      ecAt('2026-12-30T00:00:01'); out.s6 = [compSeason().number, sum(), spGlow(3), spGlow(4), spGlow(27), spGlow(30)];
      ecAcc(); sp({ xp: 4500 }); const c = spClaim(30); out.all = [ecN('glowLegend'), ecN('pull10'), ecN('legendRand'), c.g]; const c2 = spClaim(30); out.again = [ecN('glowLegend'), !!c2];
      ecAcc(); sp({ xp: 450 }); spClaim(2); out.two = ecN('glowLegend'); spClaim(3); out.three = ecN('glowLegend');
      ecAcc(); sp({ xp: 4500, cl: 30 }); out.miss = spReady(); const c3 = spClaim(30); out.fix = [ecN('glowLegend'), ecN('pull10'), c3 && c3.g, spReady()];
      ecAcc(); sp({ xp: 4500, cl: 30 }); out.fixAll = (spClaim(SP_N + 1), ecN('glowLegend'));
      ecAt('2027-01-13T00:00:01'); const p = spGet(); out.s7 = [p.s, p.gl || 0, p.cl, sum()]; return out; })()`);
    ok(r.s5.join() === '5,0' && r.old === 0, `시즌 5 는 그대로 (${r.s5} · ${r.old})`);
    ok(r.s6.join() === '6,45,4,0,4,9', `시즌 6 은 45개 (${r.s6})`);
    ok(r.all.join() === '45,3,1,45', `모두 받기: 전설조각 45 · 원래 보상 그대로 (${r.all})`);
    ok(r.again.join() === '45,false', `두 번은 안 준다 (${r.again})`);
    ok(r.two === 0 && r.three === 4, `3단계에서 4개 (${r.two} · ${r.three})`);
    ok(r.miss >= 1 && r.fix.join() === '45,0,45,0' && r.fixAll === 45, `옛 화면으로 먼저 받은 사람도 빠진 45개를 받는다 (${r.miss} · ${r.fix} · ${r.fixAll})`);
    ok(r.s7.join() === '7,0,0,45', `시즌 7 은 처음부터 (${r.s7})`);
    for (const [sz, q] of [['412x915', 'pt=1'], ['1280x720', '']]) { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q }); try {
      const m = await o.js(`(async () => { ${PREP}; ecAt('2026-12-31T12:00:00'); ecAcc(); profile.sp = { s: 6, xp: 1000, cl: 2, bx: 0 }; u2Set({ sp: true }); await new Promise(f => setTimeout(f, 900)); const L = [...document.querySelectorAll('#u5SpTr .gx')].map(e => e.textContent.trim()); return { n: L.length, t: [...new Set(L)].join('/') }; })()`);
      ok(m.n === 10 && m.t === '4/9', `${sz} 패스 칸에 전설조각 수가 보인다 (${JSON.stringify(m)})`); if (dir) await o.shot(path.join(dir, `pass-${sz}.png`)); ok(!o.errors.length, `${sz} 오류 0 ${o.errors.join(' ').slice(0, 200)}`); } finally { o.close(); } }
  },
};

(async () => { if (!T[mode]) { console.log('갈래: ' + Object.keys(T).join(' ')); process.exit(2); }
  const g = await aiOpen(); try { await T[mode](g); ok(!g.errors.length, '오류 0 ' + g.errors.join(' ').slice(0, 300)); } catch (e) { ok(false, String(e && e.message || e).slice(0, 400)); } finally { g.close(); }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0); })();
