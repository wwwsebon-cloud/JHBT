// 확장 튜토리얼 시험 (랭크 3 랭크업 · 4 룬 · 5 유물) · node tools/aitest/xtut-test.js <glow|gift|lock> [412x915|1280x720] [사진 폴더]
// ⚠️ 2026-12-28: 아직 한 번도 돌려 보지 않은 시험이다 (사용자가 직접 시험하기로 함)
// AI 시험 모드 (?ai=1) 프로필만 쓴다 · 실서버 · 내 기록과 상관없음 · 날짜는 ST.off 로 옮긴다 · 갈래는 서로 독립 (동시에 5개까지)
const path = require('path');
const { aiOpen } = require('./ai.js');
const mode = process.argv[2] || 'glow', size = process.argv[3], dir = process.argv[4];
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
// xtAcc({ ul, r }) = 재화가 빈 계정 · r 랭크 · 2027-01-02 (바뀐 뒤)
const PREP = `window.xtAt = s => { ST.ok = true; ST.off = Date.parse(s + '+09:00') - Date.now(); }; window.xtAcc = (o = {}) => { profile.dia = 0; profile.gold = 0; profile.items = {}; profile.mail = []; profile.shards = {}; profile.enh = {}; profile.art = {}; for (const k of ['eco', 'enhOld', 'xg', 'xt', 'ar5', 'artL', 'ro', 'rkr']) delete profile[k]; profile.ul = o.ul == null ? 0 : o.ul; profile.obNew = 0; profile.tro = rkTro(o.r || 1); profile.level = 1; troSync(); profile.rkr = o.r || 1; if (!o.late) { xtAt('2027-01-02T12:00:00'); ecoFlip(); profile.mail = []; } }; window.xtN = k => profile.items[k] | 0; window.xtLeg = pubIds().find(i => CHARS[i].rarity === 'legend' && ulOk(i)); window.xtEp = pubIds().find(i => CHARS[i].rarity === 'epic');`;

const T = {
  async glow(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, set = (sh, gl, gold) => { profile.owned[xtLeg] = 1; profile.enh = {}; profile.shards = { [xtLeg]: sh }; profile.items = { glowLegend: gl, glowEpic: 7 }; profile.gold = gold; const p = enhPlan(xtLeg); return [p.own, p.glow, p.ok].join(); };
      xtAcc({ r: 3 }); out.a = set(0, 45, 45000); out.b = set(4, 45, 45000); out.c = set(10, 45, 45000); out.d = set(0, 9, 45000); out.e = set(0, 45, 4999); out.card = u4nGauge(xtLeg).f; set(0, 45, 45000); out.card2 = u4nGauge(xtLeg).f;
      enhUp(xtLeg); enhUp(xtLeg); enhUp(xtLeg); out.up = [enhLv(xtLeg), xtN('glowLegend'), profile.gold, xtN('glowEpic')].join(); enhUp(xtLeg); out.stop = enhLv(xtLeg);
      profile.owned[xtEp] = 1; profile.shards = {}; profile.items = { glowLegend: 200, glowEpic: 135 }; profile.gold = 45000; for (let i = 0; i < 3; i++) enhUp(xtEp); out.ep = [enhLv(xtEp), xtN('glowEpic'), xtN('glowLegend'), profile.gold].join(); out.no = [enhPlan('zzz'), enhPlan(Object.keys(CHARS).find(i => !owned(i)))].every(x => x === null);
      xtAt('2026-12-31T12:00:00'); xtAcc({ r: 3, late: 1 }); profile.owned[xtLeg] = 1; profile.shards = { [xtLeg]: 0 }; profile.items = { glowLegend: 45 }; profile.gold = 1e6; enhUp(xtLeg); out.old = [enhLv(xtLeg), xtN('glowLegend'), u4nGauge(xtLeg).f].join(); return out; })()`);
    ok(r.a === '0,10,true' && r.b === '4,6,true' && r.c === '10,0,true', `그 지후 조각 먼저 · 모자란 만큼 빛나는 조각 (${r.a} · ${r.b} · ${r.c})`); ok(/false$/.test(r.d) && /false$/.test(r.e) && !r.card && r.card2, `조각이나 골드가 모자라면 표시도 없다 (${r.d} · ${r.e})`);
    ok(r.up === '4,0,0,7' && r.stop === 4, `전설 하나를 SS 까지 딱 맞게 (${r.up})`); ok(r.ep === '4,0,200,0', `영웅도 자기 등급 조각만 (${r.ep})`); ok(r.no && r.old === '1,45,false', `미보유는 null · 1월 1일 전에는 예전 그대로 (${r.old})`);
    await both(async (o, sz) => { const m = await o.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)); xtAcc({ r: 3 }); profile.owned[xtLeg] = 1; profile.shards = { [xtLeg]: 4 }; profile.items = { glowLegend: 45 }; profile.gold = 45000; UI2.st.uSub = 'list'; u2Go('units'); await W(400); u2Set({ u3sel: xtLeg, u5inf: true, u5it: 'up' }); await W(900); const b = [...document.querySelectorAll('#ui2 .pt-if .yb')].filter(e => e.getClientRects().length), t = b[0].innerText.replace(/\\s+/g, ' '), fit = b[0].scrollWidth <= b[0].clientWidth + 1, all = document.querySelector('#ui2 .pt-if').innerText; b[0].dataset.xt = 'up'; return { t, fit, put: /넣기/.test(all), dot: [...document.querySelectorAll('#ui2 .pt-tb button')].length }; })()`);
      if (dir) await o.shot(path.join(dir, `glow-${sz}.png`)); ok(/랭크업/.test(m.t) && /5,000/.test(m.t) && /\b6\b/.test(m.t) && m.fit && !m.put, `${sz} 버튼에 쓰이는 양이 보인다 (${JSON.stringify(m)})`);
      const c = await o.tap('[data-xt="up"]'); const z = await o.js(`[enhLv(xtLeg), xtN('glowLegend')].join()`); ok(z === '2,39', `${sz} 누르면 한 번에 오른다 (${z} · ${JSON.stringify(c)})`); });
  },
  async gift(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, it = () => [xtN('glowLegend'), xtN('glowEpic'), profile.gold].join(), to = k => { addXp((rkTro(k) - profile.tro) * 10); return rkGot(addXp.ru).filter(g => /glow/.test(g.key || '')).map(g => g.amount).join('+'); };
      xtAcc({ r: 1 }); const g0 = rkSum(1, 3).filter(g => g.kind === 'gold').reduce((a, g) => a + g.amount, 0), e0 = k => rkSum(1, 3).filter(g => g.key === k).reduce((a, g) => a + g.amount, 0); out.base = [e0('glowLegend'), e0('glowEpic'), g0].join(); out.s2 = to(2); out.r2 = it(); out.s3 = to(3); out.r3 = it(); out.again = [xgGive(3).length, it()].join('|'); out.sh = [enhPlan, 0].length; out.txt = rkDropTxt(addXp.ru);
      xtAcc({ r: 1 }); to(3); out.once = it(); xtAt('2026-12-31T12:00:00'); xtAcc({ r: 1, late: 1 }); to(2); out.before = it(); xtAt('2027-01-02T12:00:00'); ecoFlip(); to(3); out.late = it(); xtAcc({ r: 8, ul: 1 }); to(9); const a = it(); xgGive(3); out.old = a + '|' + it(); xtAcc({ r: 2, ul: 1 }); to(3); out.old2 = it(); return out; })()`);
    const [bl, be, bg] = r.base.split(',').map(Number), want = [45 + bl, 135 + be, 45000 + bg].join(); console.log('  (랭크 2 · 3 의 원래 보상: ' + r.base + ')');
    ok(r.r2.startsWith([20 + bl, 60 + be].join()) || r.r2.startsWith('20,60'), `랭크 2: 전설조각 20 · 영웅조각 60 (${r.r2})`); ok(r.r3 === want && r.again === '0|' + want, `랭크 3: 합이 45 · 135 · 45,000 · 한 번만 (${r.r3} · ${r.again})`); ok(/20\+60/.test(r.s2) && /25\+75/.test(r.s3) && /빛나는/.test(r.txt), `랭크업 화면에 섞여 보인다 (${r.s2} · ${r.s3} · ${r.txt})`);
    ok(r.once === want, `한 번에 1 → 3 (${r.once})`); ok(/^0,0/.test(r.before) && r.late.startsWith('45,135'), `랭크 2 를 지난 뒤 바뀐 계정은 3 에서 두 몫 (${r.before} · ${r.late})`); ok(/^0,0,.*\|45,135/.test(r.old) && r.old2.startsWith('45,135'), `하던 계정: 랭크 8 은 튜토리얼에서 · 2 는 3 이 될 때 (${r.old} · ${r.old2})`);
  },
  async lock(g) {
    const r = await g.js(`(() => { ${PREP}; const out = {}, up = () => { profile.owned.fire = 1; profile.shards = { fire: 9999 }; profile.gold = 1e6; const l = enhLv('fire'); enhUp('fire'); return enhLv('fire') - l + ':' + (9999 - profile.shards.fire); };
      xtAcc({ r: 2 }); out.n2 = [enhOpen(), up()].join(); xtAcc({ r: 3 }); out.n3 = [enhOpen(), up().split(':')[0]].join(); xtAcc({ r: 2 }); profile.enh = { fire: 2 }; out.had = enhOpen(); xtAcc({ r: 1, ul: 1 }); out.old = enhOpen(); xtAt('2026-12-31T12:00:00'); xtAcc({ r: 1, late: 1 }); out.off = enhOpen();
      xtAcc({ r: 3 }); const A = k => { profile.tro = rkTro(k); troSync(); return [runeOpen(), artOk()].join('/'); }; out.n = [A(3), A(4), A(5)].join(); let msg = ''; const b = u2Toast; u2Toast = t => { msg = t; }; A(4); artOpen(); out.msg = msg; u2Toast = b; out.op = !!($('artPg') && !$('artPg').hidden);
      xtAcc({ r: 4 }); out.r4 = [runeOpen(), artOk(), profile.ar5].join(); xtAcc({ r: 3, ul: 1 }); out.o3 = [runeOpen(), artOk()].join(); xtAcc({ r: 2 }); DEV.ts = true; out.ts = [enhOpen(), runeOpen(), artOk()].join(); DEV.ts = false; xtAcc({ r: 2 }); out.plus = [rkoPlus(4).map(x => x[1]).join('+'), rkoPlus(5).map(x => x[1]).join('+')].join('|'); xtAcc({ r: 4 }); out.plusO = [rkoPlus(4).map(x => x[1]).join('+'), rkoPlus(5).length].join('|'); return out; })()`);
    ok(r.n2 === 'false,0:0' && r.n3 === 'true,1', `새 계정 랭크업: 2 에서 잠김 (재료 안 씀) · 3 에서 열림 (${r.n2} · ${r.n3})`); ok(r.had && r.old && r.off, '이미 올려 본 계정 · 하던 계정 · 바뀌기 전에는 안 잠근다');
    ok(r.n === 'false/false,true/false,true/true', `룬 4 · 유물 5 (${r.n})`); ok(/랭크 5 /.test(r.msg) && !r.op, `유물 잠금 글 (${r.msg})`); ok(r.r4 === 'true,true,0' && r.o3 === 'true,true' && r.ts === 'true,true,true', `이미 쓰던 계정 · 하던 계정 · 테스터는 그대로 (${r.r4} · ${r.o3} · ${r.ts})`); ok(r.plus === '이벤트+룬|유물' && r.plusO === '이벤트+룬+유물|0', `해금 장면의 칸 (${r.plus} · ${r.plusO})`);
    await both(async (o, sz) => { const m = await o.js(`(async () => { ${PREP}; const W = ms => new Promise(f => setTimeout(f, ms)); xtAcc({ r: 2 }); profile.owned.fire = 1; profile.shards = { fire: 9999 }; profile.gold = 1e6; UI2.st.uSub = 'list'; u2Go('units'); await W(400); u2Set({ u3sel: 'fire', u5inf: true, u5it: 'ab' }); await W(900); const b = [...document.querySelectorAll('#ui2 .pt-if .yb')].filter(e => e.getClientRects().length)[0]; return { t: b.innerText.replace(/\\s+/g, ' ').trim(), svg: !!b.querySelector('svg'), off: / off/.test(b.className) }; })()`);
      if (dir) await o.shot(path.join(dir, `lock-${sz}.png`)); ok(m.t === '랭크 3' && m.svg && m.off, `${sz} 랭크업 칸의 자물쇠 (${JSON.stringify(m)})`); });
  },
};
async function both(fn) { await Promise.all((size && size !== '-' ? [size] : ['412x915', '1280x720']).map(async sz => { const o = await aiOpen({ size: sz, mob: sz[0] === '4', q: sz[0] === '4' ? 'pt=1' : '' }); try { await fn(o, sz); ok(!o.errors.length, `${sz} 오류 0 ${o.errors.join(' ').slice(0, 300)}`); } finally { o.close(); } })); }

(async () => { if (!T[mode]) { console.log('갈래: ' + Object.keys(T).join(' ')); process.exit(2); }
  const g = await aiOpen(); try { await T[mode](g); ok(!g.errors.length, '오류 0 ' + g.errors.join(' ').slice(0, 300)); } catch (e) { ok(false, String(e && e.message || e).slice(0, 500)); } finally { g.close(); }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0); })();
