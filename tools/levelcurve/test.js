// 레벨 곡선 시험 (2026-12-18 · docs/superpowers/plans/2026-12-18-level-curve.md)
//   node tools/levelcurve/test.js eff     합체 효율표 도구 (지후 2명 · 두 번 돌려 같은지)
//   node tools/levelcurve/test.js curve   레벨 곡선 (체력 ×1.5 복리 · 공격력 +50% 합연산 · 레벨 공격속도 0)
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
  ok('lvHp(5) = 5.0625', () => near(v('lvHp(5)'), 5.0625, 'lvHp(5)'));
  ok('lvAtk(5) = 3', () => near(v('lvAtk(5)'), 3, 'lvAtk(5)'));
  ok('lvMult = lvAtk', () => near(v('lvMult(3)'), v('lvAtk(3)'), 'lvMult(3)'));
  ok('makeUnit Lv5 체력 · 공격력', () => { const r = v(`(() => { S.arc = null; const u = makeUnit('a', 'fire', 5, 0, 0); return [u.maxHp, u.atk, CHARS.fire.hp, CHARS.fire.atk]; })()`); assert.strictEqual(r[0], Math.round(r[2] * 5.0625)); assert.strictEqual(r[1], Math.round(r[3] * 3)); });
  ok('탱커 Lv5 도 같은 곡선: 체력 5.06배 · 공격력 3배', () => { const r = v(`(() => { S.arc = null; const u = makeUnit('a', 'titanium', 5, 0, 0), w = makeUnit('a', 'titanium', 1, 0, 0), h = w.maxHp, a = w.atk; lvShift(w, 4); return [u.maxHp / h, u.atk / a, w.maxHp / h, w.atk / a, u.mult, lvHp(5, SUMMONS.hcBasic)]; })()`); [5.0625, 3, 5.0625, 3, 3, 5.0625].forEach((x, i) => assert.ok(Math.abs(r[i] - x) < 0.01, `${i}: ${r[i]} ≠ ${x}`)); });
  ok('Lv5 공격속도 = Lv1', () => { const r = v(`(() => { S.arc = null; return [aspdRate(makeUnit('a', 'fire', 5, 0, 0)), aspdRate(makeUnit('a', 'fire', 1, 0, 0))]; })()`); near(r[0], r[1], 'aspdRate'); });
  ok('effMult 그대로 (1.1 복리)', () => near(v('effMult(5)'), Math.pow(1.1, 4), 'effMult(5)'));
  ok('lvShift 1 → 3: 체력 2.25배 · 공격력 2배', () => { const r = v(`(() => { S.arc = null; const u = makeUnit('a', 'fire', 1, 0, 0); const h = u.maxHp, a = u.atk; lvShift(u, 2); return [u.lv, u.maxHp / h, u.atk / a]; })()`); assert.strictEqual(r[0], 3); assert.ok(Math.abs(r[1] - 2.25) < 0.01, `체력 ${r[1]}`); assert.ok(Math.abs(r[2] - 2) < 0.01, `공격력 ${r[2]}`); });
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
