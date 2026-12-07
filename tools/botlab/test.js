// 봇 리그 시험 (사람 같은 봇 단계 ① · docs/superpowers/plans/2026-12-07-human-bot-p1.md)
//   node tools/botlab/test.js              모든 시험
//   node tools/botlab/test.js 이름 이름     그 시험만
//   node tools/botlab/test.js --make-golden 고치기 전 tlgMatch 결과 20개를 golden-tlg.json 에 (한 번만)
// 게임은 Node 가짜 DOM 위에서 켠다 (tools/tierlist/sim-node.js) · sim 안에서는 console.log 가 게임 것이라 process.stdout.write 를 쓴다
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), assert = require('assert'), { spawnSync } = require('child_process');
const { simOpen } = require('../tierlist/sim-node.js');
const out = s => process.stdout.write(s + '\n');
const J = v => JSON.stringify(v);
let G = null;
const open = () => G || (G = simOpen());
function ev(code) { const g = open(), v = g.ev(`JSON.stringify(${code})`); if (g.errors.length) { const e = g.errors.splice(0); throw new Error('게임 오류: ' + e.slice(0, 3).join(' / ')); } return v === undefined || v === null ? v : JSON.parse(v); }
const GF = path.join(__dirname, 'golden-tlg.json');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'botlab-'));
const read = f => fs.readFileSync(f, 'utf8');
const lines = f => (fs.existsSync(f) ? read(f).split('\n').filter(Boolean) : []);
function run(args) { const r = spawnSync(process.execPath, [path.join(__dirname, 'league.js'), ...args], { encoding: 'utf8', timeout: 600000 }); if (r.status !== 0) throw new Error('league.js 실패: ' + (r.stderr || '').slice(-600)); return r.stdout; }

const T = [];
const t = (name, fn) => T.push({ name, fn });

// ── 황금 값 (tlgCore 로 떼어 내기 전 tlgMatch 결과) ──
function makeGolden() {
  const ids = ev(`pubIds().filter(id => !CHARS[id].special).sort()`), n = ids.length, L = [];
  let s = 12345; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 10; i++) {
    const pick = []; while (pick.length < 10) { const id = ids[Math.floor(r() * n)]; if (!pick.includes(id)) pick.push(id); }
    for (const seed of [1000 + i, 2000 + i]) { const a = pick.slice(0, 5), e = pick.slice(5); L.push({ a, e, seed, r: ev(`tlgMatch(${J(a)}, ${J(e)}, ${seed})`) }); }
  }
  fs.writeFileSync(GF, JSON.stringify(L, null, 1)); out('황금 값 ' + L.length + '개 → ' + GF);
}
const GOLD = fs.existsSync(GF) ? JSON.parse(read(GF)) : [];

t('tlg-golden', () => { assert.ok(GOLD.length === 20, '황금 값이 없다'); for (const c of GOLD) assert.deepStrictEqual(ev(`tlgMatch(${J(c.a)}, ${J(c.e)}, ${c.seed})`), c.r); });
t('tlg-core-same', () => { const c = GOLD[0]; assert.deepStrictEqual(ev(`tlgCore(${J(c.a)}, ${J(c.e)}, ${c.seed}, {})`), c.r); });

// ── Task 2: 리그 경기 vbMatch ──
t('vbm-old-shape', () => { const r = ev(`vbMatch({ k: 'old', d: 5 }, { k: 'old', d: 5 }, 11)`); assert.ok(['a', 'e', 'draw'].includes(r.w)); assert.strictEqual(r.dk.a.length, 5); assert.ok(r.x.a.put > 0); });
t('vbm-determ', () => assert.deepStrictEqual(ev(`vbMatch({ k: 'old', d: 7 }, { k: 'old', d: 3 }, 5)`), ev(`vbMatch({ k: 'old', d: 7 }, { k: 'old', d: 3 }, 5)`)));
t('vbm-old-order', () => { let w = 0; for (let s = 0; s < 60; s++) { const r = ev(`vbMatch({ k: 'old', d: 10 }, { k: 'old', d: 1 }, ${s})`); if (r.w === 'a') w++; } assert.ok(w >= 45, 'D10 이 D1 을 60판 중 ' + w); });
t('vbm-no-leak', () => { ev(`vbMatch({ k: 'old', d: 9 }, { k: 'old', d: 2 }, 3)`); assert.deepStrictEqual(ev(`[S.botD, S.persona, S.phase]`), [0, 'pro', 'idle']); }); /* tlgCore 가 남기는 값 그대로 */

// ── Task 3: 리그 실행기 ──
t('league-pair', () => { const d = tmp(); run(['pair', d, '--a', 'old:6', '--e', 'old:6', '--games', '8', '--workers', '2']); const L = lines(d + '/games.jsonl'); assert.strictEqual(L.length, 8); assert.ok(/승률/.test(read(d + '/summary.md'))); });
t('league-resume', () => { const d = tmp(); run(['pair', d, '--a', 'old:2', '--e', 'old:8', '--games', '4', '--workers', '1']); run(['pair', d, '--a', 'old:2', '--e', 'old:8', '--games', '8', '--workers', '1']); assert.strictEqual(lines(d + '/games.jsonl').length, 8); });

// ── Task 4: 뇌 A 한 수 ──
t('vb-safe', () => { const r = ev(`(() => { let bad = 0; for (let s = 0; s < 80; s++) { const m = vbMatch({ k: 'vb', prof: vbProf(s % 5 / 4, VB_STYLE.plain) }, { k: 'old', d: 5 }, s); if (m.w === 'err' || S.tok.a < 0 || S.tok.e < 0) bad++; } return { bad }; })()`); assert.strictEqual(r.bad, 0); });
t('vb-ends', () => assert.ok(ev(`(() => { matchBase({ deck: { a: pubIds().slice(0, 5), e: pubIds().slice(5, 10) }, persona: 'pro' }); S.tok.e = 30; S.end = { a: false, e: false }; let n = 0; const p = vbProf(0.7, {}); while (n < 60 && vbTok(p)) n++; return n < 60 && S.tok.e >= 0 && S.end.e; })()`)));
t('vb-determ', () => { const q = `vbMatch({ k: 'vb', prof: vbProf(0.6, VB_STYLE.merge) }, { k: 'old', d: 6 }, 21)`; assert.deepStrictEqual(ev(q), ev(q)); });
t('vb-swap', () => { let a = 0, n = 0; for (let s = 0; s < 200; s++) { const r = ev(`vbMatch({ k: 'vb', prof: vbProf(0.5, {}) }, { k: 'vb', prof: vbProf(0.5, {}) }, ${s})`); if (r.w !== 'draw') { n++; if (r.w === 'a') a++; } } assert.ok(a / n > 0.42 && a / n < 0.58, 'A 승률 ' + a / n); });
t('vb-special', () => { for (const id of ['joker', 'loan', 'orchestra', 'forge', 'levelup', 'monolith']) { const r = ev(`vbMatch({ k: 'vb', prof: vbProf(0.8, {}), deck: [${J(id)}, ...pubIds().filter(x => x !== ${J(id)}).slice(0, 4)] }, { k: 'old', d: 5 }, 9)`); assert.ok(r.w !== 'err', id); } });
t('vb-ms', () => { const ms = ev(`vbBench(200)`); out('    한 수 평균 ' + ms.toFixed(3) + 'ms'); assert.ok(ms < 3, '한 수 평균 ms ' + ms); });
t('vb-row-varies', () => { const A = ev(`(() => { const A = {}; for (let s = 0; s < 30; s++) { vbMatch({ k: 'vb', prof: vbProf(0.7, {}) }, { k: 'old', d: 5 }, s); for (const [k, v] of Object.entries(S.vbLog.a.row)) A[k] = (A[k] || [0, 0, 0]).map((x, i) => x + v[i]); } return A; })()`), f = r => r[0] / (r[0] + r[1] + r[2]), tk = A['탱커'], as = A['어쌔신'] || [0, 0, 1]; assert.ok(f(tk) > 0.6, '탱커는 대체로 전열 ' + tk); assert.ok(f(tk) < 0.97, '늘 전열은 아님 ' + tk); assert.ok(f(as) < 0.2, '어쌔신은 전열이 드묾 ' + as); }); /* 전열은 3칸뿐이라 「탱커 > 나머지 합」 대신 비율로 */

// ── Task 5: 상대 판 읽기 · 진 뒤 자리 바꾸기 ──
t('vb-read-swap', () => { /* A 진영으로 바꿔 끼운 뇌 A 도 상대 판을 읽는다 (roundStart 도 바꿔 끼움) */ const r = ev(`(() => { const o = vbRead; let n = 0, bad = 0; vbRead = function () { const L = (S.roundStart && S.roundStart.a) || []; n++; if (L.some(Boolean) && L.every((q, t) => (q && q.id) === (S.place.e[t] && S.place.e[t].id))) bad++; return o(); }; try { for (let g = 1; g <= 6; g++) vbMatch({ k: 'vb', prof: vbProf(1, {}) }, { k: 'old', d: 5 }, g); } finally { vbRead = o; } return { n, bad }; })()`); assert.ok(r.n > 0, '부른 수 ' + r.n); assert.strictEqual(r.bad, 0, '자기 판을 읽은 수 ' + r.bad + ' / ' + r.n); });
t('vb-read', () => { const f = ev(`(() => { matchBase({ deck: { a: ['rifle', 'sniper', 'laser', 'shield', 'fire'], e: pubIds().slice(0, 5) }, persona: 'pro' }); S.vbMem = null; S.roundStart = { a: emptyPlace(), e: emptyPlace() }; S.roundStart.a[12] = { id: 'rifle', lv: 1 }; S.roundStart.a[13] = { id: 'laser', lv: 1 }; S.place.a[0] = { id: 'fire', lv: 1 }; return vbRead(); })()`); assert.strictEqual(f.rng, 2); assert.strictEqual(f.n, 2, '몰래 놓은 S.place.a 는 안 본다'); });
t('vb-counter', () => { const r = ev(`vbCardScore('assassin', vbProf(1, {}), { rng: 4, mel: 0, asn: 0, tank: 0, aoe: 0, n: 4 }) - vbCardScore('assassin', vbProf(1, {}), { rng: 0, mel: 4, asn: 0, tank: 3000, aoe: 0, n: 4 })`); assert.ok(r > 0); });
t('vb-blind', () => assert.strictEqual(ev(`vbCardScore('assassin', vbProf(0, {}), { rng: 4, n: 4 }, true) === vbCardScore('assassin', vbProf(0, {}), null, true)`), true));
t('vb-retry', () => { const q = `vbMatch({ k: 'vb', prof: vbProf(0.8, VB_STYLE.mover) }, { k: 'vb', prof: vbProf(0.8, {}) }, 77)`; assert.deepStrictEqual(ev(q), ev(q)); });
t('vb-adapt', () => { const r = ev(`(() => { let mvL = 0, mvW = 0; for (let s = 0; s < 40; s++) { vbMatch({ k: 'vb', prof: vbProf(0.8, {}) }, { k: 'old', d: 7 }, s); mvL += S.vbLog.a.mvL || 0; mvW += S.vbLog.a.mvW || 0; } return { mvL, mvW }; })()`); assert.ok(r.mvL > r.mvW, '진 뒤에 더 바꾼다 ' + J(r)); });

// ── Task 6: 덱 만들기 ──
t('vbd-valid', () => { const L = ev(`Array.from({ length: 200 }, (_, i) => { rng = mulberry32(i); return vbDeck(vbProf(i % 11 / 10, {})); })`), SS = new Set(ev(`pubIds().filter(id => tierOf(id) === 'SS')`)); for (const d of L) { assert.strictEqual(new Set(d).size, 5); assert.ok(d.filter(id => SS.has(id)).length <= 3); } });
t('vbd-front', () => assert.strictEqual(ev(`Array.from({ length: 200 }, (_, i) => { rng = mulberry32(i); const d = vbDeck(vbProf(0.5, {})); return d.some(id => roleRow(id) === 0); }).every(Boolean)`), true));
t('vbd-skill', () => { const m = sk => ev(`(() => { let t = 0; for (let i = 0; i < 200; i++) { rng = mulberry32(i); t += vbDeck(vbProf(${sk}, {})).reduce((x, id) => x + (TIER_SC[id] ?? 50), 0); } return t / 1000; })()`); const a = m(0), b = m(0.5), c = m(1); out(`    평균 티어 점수 ${a.toFixed(1)} · ${b.toFixed(1)} · ${c.toFixed(1)}`); assert.ok(c > b && b > a); });
t('vbd-style', () => { const c = st => ev(`(() => { let n = 0; for (let i = 0; i < 200; i++) { rng = mulberry32(i); n += vbDeck(vbProf(0.5, VB_STYLE.${st})).filter(id => CHARS[id].role === '소환형').length; } return n; })()`); const s = c('swarm'), p = c('plain'); assert.ok(s > p * 1.5, s + ' vs ' + p); });
t('vbd-spread', () => { const n = ev(`(() => { const s = new Set(); for (let i = 0; i < 100; i++) { rng = mulberry32(i); s.add(vbDeck(vbProf(0.9, {})).slice().sort().join()); } return s.size; })()`); assert.ok(n >= 60, '높은 실력도 덱이 다양하다 ' + n); });

// ── 엔진 버그 (봇 리그가 찾은 것) ──
t('eng-dk-nou', () => assert.strictEqual(ev(`(() => { matchBase({ deck: { a: pubIds().slice(0, 5), e: pubIds().slice(5, 10) }, persona: 'pro' }); S.fast = true; const X = makeUnit('a', 'shield', 1, 3, 3), E1 = makeUnit('e', 'fire', 1, 6, 3), Z = makeUnit('e', 'water', 1, 6, 5); S.units = [X, E1, Z]; X.dkL = [X, E1]; E1.st.nou = 5; dealDamage(Z, X, 100); S.units = []; S.phase = 'idle'; return 'ok'; })()`), 'ok')); /* 위습 [연결] 로 나눈 피해를 NO U 가 돌려주면 다시 나뉘어 끝없이 오갔다 */

// ── Task 7: 사람다움 지표 ──
t('league-series', () => { const d = tmp(); run(['series', d, '--p', 'vb:0.6:merge', '--n', '6', '--opp', 'old:5', '--workers', '2']); const s = read(d + '/summary.md'); for (const k of ['합체율', '첫 업그레이드', '줄 분포', '자리 옮기기']) assert.ok(s.includes(k), k); });

// ── 실행 ──
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--make-golden')) { makeGolden(); process.exit(0); }
  const pick = args.length ? T.filter(x => args.includes(x.name)) : T;
  let ok = 0, bad = 0;
  for (const x of pick) {
    const t0 = Date.now();
    try { x.fn(); ok++; out(`PASS ${x.name} (${Date.now() - t0}ms)`); }
    catch (e) { bad++; out(`FAIL ${x.name}: ${String(e && e.message || e).slice(0, 400)}`); }
  }
  out(`${ok} / ${ok + bad} 통과`); process.exit(bad ? 1 : 0);
}
module.exports = { t, ev, J, run, tmp, read, lines };
