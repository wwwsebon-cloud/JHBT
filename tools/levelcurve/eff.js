// 합체 효율표 (2026-12-18 · docs/superpowers/plans/2026-12-18-level-curve.md)
//   지후마다
//     k    = 본전 수: Lv5 X 1기 (a) vs Lv1 X k기 (e) 에서 e 가 시드 4개 중 2판 이상 이기는 가장 작은 k (1~15 · 이분 탐색 · 끝까지 못 이기면 16 · 16 = 토큰 본전)
//     spam = 물량 상대 승률: Lv5 X 1기 vs 고정 물량 덱 3개 (토큰 2 이하 지후 8기 · mulberry32(1|2|3) · X 제외) · 진영 바꿔 한 판씩 = 6판
//   node tools/levelcurve/eff.js [--ids a,b] [--w N (기본 3 · 최대 5)] [--out 경로]
//   게임 코드는 바꾸지 않는다: tlgFight 를 진영마다 레벨을 받게 고친 복사본 effFight 와 15칸을 다 쓰는 배치 effPlace 를 일꾼 안에 넣는다.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { simWorker } = require('../tierlist/sim-pool.js');
const REPO = path.resolve(__dirname, '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const W = Math.max(1, Math.min(5, +arg('--w', 3) || 3));
const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const meta = n => (html.match(new RegExp(`name="${n}" content="([^"]+)"`)) || [])[1] || '';
const VER = meta('jihoo-version'), BUILD = meta('jihoo-build');
const OUT = arg('--out', path.join(os.tmpdir(), `eff-${VER}-b${BUILD}.json`));
const SEEDS = [1, 2, 3, 4], DECKS = [1, 2, 3], MAXK = 15;

/* 일꾼 안 (게임 범위) 에 넣는 코드 */
const SETUP = `(() => {
  globalThis.effPlace = ids => { const used = new Set(), CC = CFG.COLS, all = [...Array(CFG.ROWS * CC).keys()];
    return ids.map(id => { let t = -1; for (const rr of TLG_LINES[tlgRowOf(id)].concat([CFG.ROWS - 1])) { for (let c = 0; c < CC && t < 0; c++) if (!used.has(rr * CC + c)) t = rr * CC + c; if (t >= 0) break; }
      if (t < 0) t = all.find(x => !used.has(x)); used.add(t); return [id, t]; }); };
  let s = tlgFight.toString();
  const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('tlgFight 모양이 바뀜: ' + a); s = s.replace(a, b); };
  rep('function tlgFight(A, E, seed, lv)', 'function effFight(A, E, seed, LA, LE)');
  rep('of tlgPlace(ids)', 'of effPlace(ids)');
  rep('makeUnit(side, id, lv,', "makeUnit(side, id, side === 'a' ? LA : LE,");
  rep('S.place[side][t] = { id, lv }', "S.place[side][t] = { id, lv: side === 'a' ? LA : LE }");
  globalThis.effFight = eval('(' + s + ')');
  const pool = Object.keys(CHARS).filter(id => tokCost(id) <= 2);
  globalThis.effDeck = (d, x) => { const r = mulberry32(d >>> 0), L = pool.filter(id => id !== x); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, 8); };
  globalThis.effOne = x => {
    const eWins = k => { let n = 0; for (const sd of ${JSON.stringify(SEEDS)}) if (effFight([x], Array(k).fill(x), sd, 5, 1).w === 'e') n++; return n >= 2; };
    let lo = 1, hi = ${MAXK + 1};
    while (lo < hi) { const m = (lo + hi) >> 1; if (m > ${MAXK}) break; if (eWins(m)) hi = m; else lo = m + 1; }
    let w = 0, n = 0;
    for (const d of ${JSON.stringify(DECKS)}) { const D = effDeck(d, x);
      if (effFight([x], D, d, 5, 1).w === 'a') w++; n++;
      if (effFight(D, [x], d, 1, 5).w === 'e') w++; n++; }
    return { id: x, name: CHARS[x].name, k: lo, spam: Math.round(w / n * 1000) / 1000 };
  };
  S.lives = { a: 3, e: 3 }; S.maxLives = 3; /* tier.js 간이와 같게 */
  return Object.keys(CHARS).length;
})()`;

(async () => {
  const t0 = Date.now(), ws = [];
  for (let i = 0; i < W; i++) { const g = await simWorker(); await g.js(SETUP); ws.push(g); }
  const all = JSON.parse(await ws[0].js('JSON.stringify(Object.keys(CHARS))'));
  const want = arg('--ids') ? arg('--ids').split(',').filter(id => all.includes(id)) : all;
  process.stderr.write(`효율표: 지후 ${want.length}명 · 일꾼 ${ws.length}개\n`);
  const rows = new Array(want.length); let next = 0, done = 0;
  await Promise.all(ws.map(async g => { for (;;) { const i = next++; if (i >= want.length) return; rows[i] = await g.js(`effOne(${JSON.stringify(want[i])})`); if (++done % 10 === 0) process.stderr.write(`  ${done}/${want.length} · ${Math.round((Date.now() - t0) / 1000)}초\n`); } }));
  const errs = ws.flatMap(g => g.errors).slice(0, 5);
  ws.forEach(g => g.close());
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ ver: VER, build: BUILD, seeds: SEEDS, decks: DECKS, rows, errors: errs }, null, 1));
  const by = rows.slice().sort((a, b) => b.k - a.k || b.spam - a.spam), line = r => `  ${String(r.k).padStart(2)}  ${r.spam.toFixed(2)}  ${r.name}`;
  process.stdout.write(`k (본전 수 · 클수록 합체가 셈 · 16 = Lv1 15기도 못 이김) · spam (물량 상대 승률)\n[합체가 센 쪽]\n${by.slice(0, 15).map(line).join('\n')}\n[합체가 약한 쪽]\n${by.slice(-15).map(line).join('\n')}\n→ ${OUT} · ${Math.round((Date.now() - t0) / 1000)}초${errs.length ? ' · 게임 오류 ' + errs.length : ''}\n`);
})().catch(e => { process.stderr.write(String(e && e.stack || e) + '\n'); process.exit(1); });
