// 개발자 전용 지후를 이미 잰 정밀 폴더에 더한다 (명단 Object.keys(CHARS) 에는 안 나온다)
//   node tools/tierlist/add-dev.js <작업폴더> <지후 id> [경기 수=240]
// 그 지후 + 무작위 9기 (진영을 바꿔 두 번씩 · 랭크 A · A+ · SS 1/3씩) → pm.jsonl 뒤에 · info.json 에 이름 → 그다음 agg.js · apply.py (지난 TIER_SC 로 되돌린 뒤)
// 점수는 TIER_SC 에 넣지 않는다 (apply.py 가 DEV_CH 를 뺀다 · 티어표 그림에만)
const fs = require('fs'), path = require('path'), { simWorker } = require('./sim-pool.js');
const [W, ID, N0] = process.argv.slice(2), N = +(N0 || 240), G0 = 2e6, OUT = path.join(W, 'pm.jsonl'), RKS = ['A', 'A+', 'SS'];
const lcg = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
(async () => {
  const gs = await Promise.all([0, 1, 2].map(() => simWorker())), M = fs.readFileSync(path.join(__dirname, 'match.js'), 'utf8'); for (const g of gs) await g.js(M);
  const ids = JSON.parse(await gs[0].js('JSON.stringify(__tm.ids)')).filter(x => x !== ID), r = lcg(20270102), q = []; let bag = [];
  const done = new Set(fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).g));
  for (let p = 0; p < N / 2; p++) { const t = [ID]; while (t.length < 10) { if (!bag.length) { bag = ids.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } const x = bag.pop(); if (!t.includes(x)) t.push(x); }
    for (const sw of [0, 1]) q.push({ g: G0 + p * 2 + sw, a: sw ? t.slice(5) : t.slice(0, 5), e: sw ? t.slice(0, 5) : t.slice(5), seed: 900000 + p, rk: RKS[p % 3] }); }
  const todo = q.filter(j => !done.has(j.g)); let err = 0, used = 0, n = 0;
  await Promise.all(gs.map(async g => { while (todo.length) { const j = todo.shift(); let v; try { v = JSON.parse(await g.js(`JSON.stringify(__tm.match(${JSON.stringify(j.a)}, ${JSON.stringify(j.e)}, ${j.seed}, '${j.rk}'))`)); } catch (e) { v = { w: 'err', msg: String(e.message || e).slice(0, 200) }; } if (v.w === 'err') err++; if ((v.rows || []).some(x => x.id === ID)) used++; n++; fs.appendFileSync(OUT, JSON.stringify({ ...j, r: v }) + '\n'); } }));
  const P = path.join(W, 'info.json'), info = JSON.parse(fs.readFileSync(P, 'utf8')); info[ID] = JSON.parse(await gs[0].js(`JSON.stringify({ name: CHARS['${ID}'].name, rarity: CHARS['${ID}'].rarity, tok: tokCost('${ID}') })`)); fs.writeFileSync(P, JSON.stringify(info));
  console.log(`${ID} ${n}경기 · 전장에 놓인 경기 ${used} · 오류 ${err}`); gs.forEach(g => g.close()); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
