// 레벨 곡선 시험 (2026-12-18 · docs/superpowers/plans/2026-12-18-level-curve.md)
//   node tools/levelcurve/test.js eff     합체 효율표 도구 (지후 2명 · 두 번 돌려 같은지)
//   node tools/levelcurve/test.js curve   레벨 곡선 (역할군마다 다르다 · CFG.LV_ROLE · 나머지는 체력 ×1.5 복리 · 공격력 +50% 합연산 · 레벨 공격속도 0)
'use strict';
const assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '../..');
const MODE = process.argv[2] || 'all';
let fails = 0;
const ok = (name, fn) => { try { fn(); process.stdout.write(`  통과  ${name}\n`); } catch (e) { fails++; process.stdout.write(`  실패  ${name}\n        ${String(e && e.message || e).split('\n')[0]}\n`); } };

function testEff() {
  process.stdout.write('[eff] 합체 효율표\n');
  const run = n => { const out = path.join(os.tmpdir(), `jhbt-eff-test-${n}.json`); try { fs.unlinkSync(out); } catch (e) {} execFileSync(process.execPath, [path.join(__dirname, 'eff.js'), '--ids', 'fire,assassin', '--w', '1', '--out', out], { stdio: ['ignore', 'ignore', 'inherit'], timeout: 600000 }); return JSON.parse(fs.readFileSync(out, 'utf8')); };
  let a = null, b = null;
  ok('eff.js 가 돌아간다', () => { a = run(1); });
  ok('지후 2줄', () => assert.strictEqual(a.rows.length, 2));
  ok('k 는 1~16 정수 · spam 은 0~1', () => a.rows.forEach(r => { assert.ok(Number.isInteger(r.k) && r.k >= 1 && r.k <= 16, `${r.id} k=${r.k}`); assert.ok(r.spam >= 0 && r.spam <= 1, `${r.id} spam=${r.spam}`); }));
  ok('두 번 돌려도 같다 (결정성)', () => { b = run(2); assert.deepStrictEqual(b.rows, a.rows); });
}

function testCurve() {
  process.stdout.write('[curve] 레벨 곡선\n');
  const { simOpen } = require('../tierlist/sim-node.js');
  const g = simOpen();
  const v = code => g.ev(code);
  const near = (x, y, msg) => assert.ok(Math.abs(x - y) < 1e-9, `${msg}: ${x} ≠ ${y}`);
  ok('역할군이 없으면 lvHp(5) = 5.0625', () => near(v('lvHp(5)'), 5.0625, 'lvHp(5)'));
  ok('역할군이 없으면 lvAtk(5) = 3', () => near(v('lvAtk(5)'), 3, 'lvAtk(5)'));
  ok('lvMult = lvAtk', () => near(v('lvMult(3)'), v('lvAtk(3)'), 'lvMult(3)'));
  /* 역할군마다 Lv1 대비 [체력, 공격력, u.mult] (Lv2 · Lv3 · Lv5) */
  const CV = { fire: ['딜러', [1.5, 1.45], [2.2, 1.9], [3.4, 2.8]], titanium: ['탱커', [1.5, 1.3], [2.25, 1.6], [5.0625, 2.2]], assassin: ['어쌔신', [1.4, 1.65], [1.8, 2.3], [2.6, 3.6]], blizzard: ['컨트롤러 (나머지)', [1.5, 1.5], [2.25, 2], [5.0625, 3]] };
  for (const id in CV) ok(`${CV[id][0]} 곡선 (makeUnit · lvShift)`, () => { const r = v(`(() => { S.arc = null; const b = CHARS['${id}'], o = []; for (const lv of [2, 3, 5]) { const u = makeUnit('a', '${id}', lv, 0, 0), w = makeUnit('a', '${id}', 1, 0, 0); lvShift(w, lv - 1); o.push([u.maxHp, u.atk, u.mult, w.maxHp, w.atk, b.hp, b.atk]); } return o; })()`); r.forEach((x, i) => { const [h, a] = CV[id][i + 1]; assert.strictEqual(x[0], Math.round(x[5] * h), `체력 ${x[0]} ≠ ${x[5]} × ${h}`); assert.strictEqual(x[1], Math.round(x[6] * a), `공격력 ${x[1]} ≠ ${x[6]} × ${a}`); assert.ok(Math.abs(x[2] - a) < 1e-9, `mult ${x[2]}`); assert.ok(Math.abs(x[3] - x[0]) <= 1 && Math.abs(x[4] - x[1]) <= 1, `lvShift ${x[3]} · ${x[4]}`); }); });
  ok('어느 역할군도 체력이 공통 곡선 (×1.5 복리) 보다 높아지지 않는다', () => { const r = v(`Object.keys(CFG.LV_ROLE).map(k => [1, 2, 3, 4, 5, 6].map(l => lvHp(l, { role: k }) - lvHp(l)))`); r.forEach(x => x.forEach(d => assert.ok(d < 1e-9, String(x)))); });
  ok('공격력이 안 오르는 지후 (총 · 늑대) 는 체력이 예전 곡선', () => { const r = v(`(() => { S.arc = null; return ['gun', 'wolf'].map(id => { const u = makeUnit('a', id, 5, 0, 0); return [u.maxHp / CHARS[id].hp, u.atk / CHARS[id].atk]; }); })()`); r.forEach(x => { assert.ok(Math.abs(x[0] - 5.0625) < 0.01, `체력 ${x[0]}`); assert.strictEqual(x[1], 1); }); });
  ok('공격력 비례 회복 (effHeal) 은 그 역할군의 체력 곡선', () => { const r = v(`(() => { S.arc = null; const f = id => { const u = makeUnit('a', id, 5, 0, 0), w = makeUnit('a', id, 1, 0, 0); return effHeal(u) / effHeal(w); }; return [f('fire'), f('titanium'), f('assassin')]; })()`); [3.4, 5.0625, 2.6].forEach((x, i) => assert.ok(Math.abs(r[i] - x) < 0.02, `${i}: ${r[i]} ≠ ${x}`)); });
  ok('디펜스 적 (한철 · 탱커) 은 Lv1 이라 곡선과 상관없다', () => { const r = v(`(() => { S.arc = null; const u = makeUnit('e', 'hcBasic', 1, 0, 0); return [u.maxHp, CHARS.hcBasic ? CHARS.hcBasic.hp : SUMMONS.hcBasic.hp]; })()`); assert.strictEqual(r[0], r[1]); });
  ok('레벨 배율을 부를 때 지후 (def) 를 빠뜨린 곳이 없다', () => { const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), bad = []; for (const m of src.matchAll(/\blv(Mult|Hp|Atk|Pow)\(/g)) { let d = 1, c = 0, i = m.index + m[0].length; for (; d && i < src.length; i++) { const k = src[i]; if (k === '(' || k === '[' || k === '{') d++; else if (k === ')' || k === ']' || k === '}') d--; else if (k === ',' && d === 1) c++; } if (!c) bad.push(src.slice(m.index - 40, i).replace(/\s+/g, ' ')); } assert.deepStrictEqual(bad, []); });
  ok('Lv5 공격속도 = Lv1', () => { const r = v(`(() => { S.arc = null; return [aspdRate(makeUnit('a', 'fire', 5, 0, 0)), aspdRate(makeUnit('a', 'fire', 1, 0, 0))]; })()`); near(r[0], r[1], 'aspdRate'); });
  ok('effMult 그대로 (1.1 복리)', () => near(v('effMult(5)'), Math.pow(1.1, 4), 'effMult(5)'));
  ok('lvShift 1 → 3 (딜러): 체력 2.2배 · 공격력 1.9배', () => { const r = v(`(() => { S.arc = null; const u = makeUnit('a', 'fire', 1, 0, 0); const h = u.maxHp, a = u.atk; lvShift(u, 2); return [u.lv, u.maxHp / h, u.atk / a]; })()`); assert.strictEqual(r[0], 3); assert.ok(Math.abs(r[1] - 2.2) < 0.01, `체력 ${r[1]}`); assert.ok(Math.abs(r[2] - 1.9) < 0.01, `공격력 ${r[2]}`); });
  ok('beeSplit: Lv3 꿀벌 본체가 Lv1 값으로', () => { const r = v(`(() => { S.arc = null; const id = Object.keys(CHARS).find(k => CHARS[k].name === '꿀벌 지후'); if (!id) return null; S.units = []; const u = makeUnit('a', id, 3, 0, 0); S.units.push(u); u.beeN = 2; beeSplit(u); return [u.maxHp, u.atk, CHARS[id].hp, CHARS[id].atk]; })()`); assert.ok(r, '꿀벌 지후 없음'); assert.ok(Math.abs(r[0] - r[2]) <= 1, `체력 ${r[0]} ≠ ${r[2]}`); assert.ok(Math.abs(r[1] - r[3]) <= 1, `공격력 ${r[1]} ≠ ${r[3]}`); });
  ok('lvStatHp: 체력 곡선 · noLvStat 이면 1', () => { near(v(`lvStatHp({}, 2)`), 1.5, 'lvStatHp'); near(v(`lvStatHp({ noLvStat: true }, 4)`), 1, 'noLvStat'); });
  ok('튜토리얼: 체력 · 공격력 1 + 0.6 × (lv − 1) · 공속 0', () => { const r = v(`(() => { const o = S.arc; S.arc = { kind: 'tutorial' }; const r = [lvHp(3), lvAtk(3), lvAspd({ lv: 3 })]; S.arc = o; return r; })()`); near(r[0], 2.2, 'lvHp'); near(r[1], 2.2, 'lvAtk'); near(r[2], 0, 'lvAspd'); });
  ok('lvPow 가 유한한 숫자', () => { const x = v('lvPow(5)'); assert.ok(Number.isFinite(x) && Math.abs(x - Math.sqrt(5.0625 * 3)) < 1e-9, `lvPow(5)=${x}`); });
  ok('vbPow: Lv5 판도 유한한 숫자', () => { const x = v(`(() => { const L = Array(15).fill(null); L[0] = { id: 'fire', lv: 5 }; L[3] = { id: 'assassin', lv: 1 }; const r = vbPow(L); return JSON.stringify(r); })()`); assert.ok(!/NaN|null|Infinity/.test(x), `vbPow=${x}`); });
  ok('index.html 에 CFG.LEVEL_ADD 가 없다', () => { const s = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'); assert.strictEqual((s.match(/CFG\.LEVEL_ADD/g) || []).length, 0); });
  ok('vbRead 전열 체력이 체력 곡선 (예전 선형식 없음)', () => { const src = v('vbRead.toString()'); assert.ok(!/1 \+ 0\.25 \* \(\(q\.lv/.test(src), '예전 선형식이 남음'); assert.ok(/lvHp\(/.test(src), 'lvHp 를 안 씀'); });
  ok('게임 오류 0', () => assert.deepStrictEqual(g.errors.slice(0, 3), []));
}

if (MODE === 'eff' || MODE === 'all') testEff();
if (MODE === 'curve' || MODE === 'all') testCurve();
process.stdout.write(fails ? `실패 ${fails}개\n` : '모두 통과\n');
process.exit(fails ? 1 : 0);
