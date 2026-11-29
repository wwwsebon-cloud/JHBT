// 티어 시뮬 실행기 (R3.10) — 간이 · 정밀 두 가지 · 서버를 따로 켜지 않는다 (tools/aitest/ai.js 가 저장소를 직접 띄운 헤드리스 크롬 · 소리 끔 · 바깥 주소 차단)
//
//   node tools/tierlist/tier.js quick   <작업폴더> [--games 3200] [--workers 5]          간이: 무작위 10기 5:5 한 판 (Lv1 · 60초 · 예전 방식 그대로 · t5_0.jsonl)
//   node tools/tierlist/tier.js precise <작업폴더> [--games 2400] [--max 4800] [--batch 800] [--z 1.5] [--workers 5]
//        정밀: 같은 무작위 덱 5:5 로 「한 경기」 (라운드 · 라이프 3 · 토큰 수입 · 양쪽 봇 배치 · 합체 · match.js) → 토큰 값과 쌓이는 능력이 반영된다
//        적응형 표본: 처음 --games 경기는 고르게 → 그 뒤 --batch 경기씩, 티어 경계에 걸린 지후 (경계까지 거리 < z × 오차) 를 3배 자주 넣는다
//        → 걸린 지후가 3% 이하이거나 --max 에 닿으면 끝 (pm.jsonl · 계획 pm-plan.jsonl · 끊겨도 다시 실행하면 이어서)
//   끝나면 agg.js (부트스트랩 100) 까지 돌린다 → python tools/tierlist/apply.py <작업폴더> <버전> <날짜> (정밀이면 표 제목 · 설명이 정밀용)
//
// 일꾼 (헤드리스 크롬) 은 5개까지 (사용자 허용 · 12개는 PC 가 멈췄다). 경기 g 는 짝 ⌊g/2⌋ · 홀수면 진영 바꿈 · 시드 = 짝마다 고정.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { aiOpen } = require('../aitest/ai.js'), { score } = require('./bt.js');
const a = process.argv.slice(2), MODE = a[0], W = a[1], opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? +a[i + 1] : d; };
if (!['quick', 'precise'].includes(MODE) || !W) { console.error('사용법: node tools/tierlist/tier.js quick|precise <작업폴더> [--workers 5] …'); process.exit(1); }
const WORKERS = Math.min(5, Math.max(1, opt('workers', 5)));
const lcg = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
function pairs(ids, n, seed, extra = []) { // 섞은 주머니에서 10기씩 (지후마다 나오는 수가 고르게 · extra 는 주머니에 2번 더 넣는다 = 3배)
  const r = lcg(seed), bag = [], out = [], refill = () => { const b = ids.concat(extra, extra); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } bag.push(...b); };
  for (let p = 0; p < n; p++) { const t = []; let guard = 0; while (t.length < 10 && guard++ < 1000) { if (!bag.length) refill(); const k = bag.findIndex(id => !t.includes(id)); if (k < 0) { refill(); continue; } t.push(bag.splice(k, 1)[0]); } out.push(t); }
  return out;
}
const jobsOf = (P, g0, seed0) => P.flatMap((t, p) => [0, 1].map(sw => { const g = g0 + p * 2 + sw; return { g, a: sw ? t.slice(5) : t.slice(0, 5), e: sw ? t.slice(0, 5) : t.slice(5), seed: seed0 + (g >> 1) }; }));
const readL = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) : [];

(async () => {
  fs.mkdirSync(W, { recursive: true }); const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000);
  // 일꾼 열기 (동시에)
  const pages = await Promise.all(Array.from({ length: WORKERS }, async () => {
    const g = await aiOpen({ q: MODE === 'quick' ? 'bench=2' : '' });
    if (MODE === 'quick') { await g.page(fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8')); await g.js('S.lives = { a: 3, e: 3 }; S.maxLives = 3; 1'); }
    else await g.js(fs.readFileSync(path.join(__dirname, 'match.js'), 'utf8'));
    return g;
  }));
  const run = async job => { const g = pages[job.w]; const call = MODE === 'quick' ? `JSON.stringify(__tl.fight(${JSON.stringify(job.a)}, ${JSON.stringify(job.e)}, ${job.seed}))` : `JSON.stringify(__tm.match(${JSON.stringify(job.a)}, ${JSON.stringify(job.e)}, ${job.seed}))`;
    try { const v = MODE === 'quick' ? await g.page(call) : await g.js(call); return typeof v === 'string' && v[0] === '{' ? JSON.parse(v) : { w: 'err', msg: String(v).slice(0, 200) }; } catch (err) { return { w: 'err', msg: String(err.message || err).slice(0, 200) }; } };
  const NS = MODE === 'quick' ? 'tl' : 'tm', ids = JSON.parse(await pages[0][MODE === 'quick' ? 'page' : 'js'](`JSON.stringify(__${NS}.ids)`));
  fs.writeFileSync(path.join(W, 'info.json'), await pages[0][MODE === 'quick' ? 'page' : 'js'](`JSON.stringify(__${NS}.info)`));
  const OUT = path.join(W, MODE === 'quick' ? 't5_0.jsonl' : 'pm.jsonl'), PLAN = path.join(W, 'pm-plan.jsonl'), recs = readL(OUT), done = new Set(recs.map(r => r.g));
  async function runAll(jobs) { // 일꾼마다 큐에서 하나씩 · 끝나는 대로 다음
    const q = jobs.filter(j => !done.has(j.g)), out = fs.createWriteStream(OUT, { flags: 'a' }); let n = 0, errs = 0; const N = q.length;
    await Promise.all(pages.map(async (_, w) => { while (q.length) { const j = q.shift(), r = await run({ ...j, w }); if (r.w === 'err') errs++; const rec = { g: j.g, a: j.a, e: j.e, seed: j.seed, r }; recs.push(rec); done.add(j.g); out.write(JSON.stringify(rec) + '\n');
      if (++n % 200 === 0) console.error(`  ${n} / ${N} · ${sec()}초`); } }));
    await new Promise(r => out.end(r)); if (errs) console.error(`  오류 ${errs}개 (첫 오류: ${(recs.find(r => r.r.w === 'err') || { r: {} }).r.msg})`);
  }
  if (MODE === 'quick') { const G = opt('games', 3200); await runAll(jobsOf(pairs(ids, Math.ceil(G / 2), 20261105), 0, 1000).slice(0, G)); }
  else {
    const G0 = opt('games', 2400), MAX = opt('max', 4800), BATCH = opt('batch', 800), Z = opt('z', 1.5);
    let plan = readL(PLAN); const save = J => { fs.appendFileSync(PLAN, J.map(j => JSON.stringify(j)).join('\n') + '\n'); plan = plan.concat(J); };
    if (!plan.length) save(jobsOf(pairs(ids, Math.ceil(G0 / 2), 20261129), 0, 5000));
    for (let round = 0; ; round++) {
      await runAll(plan); // 계획에서 아직 안 한 경기 (이어하기)
      if (plan.length >= MAX) { console.error(`최대 ${MAX}경기 · 끝`); break; }
      const sc = score(recs, ids), hot = ids.filter(k => sc.z[k] < Z);
      console.error(`${plan.length}경기 · ${sec()}초 · 티어 경계에 걸린 지후 ${hot.length}기${hot.length ? ' (' + hot.slice(0, 12).join(' ') + (hot.length > 12 ? ' …' : '') + ')' : ''}`);
      if (hot.length <= Math.max(2, Math.round(ids.length * 0.03))) { console.error('티어 경계에 걸린 지후가 충분히 적다 · 끝'); break; } // 경계 바로 위에 앉은 지후는 끝까지 안 풀리니 3% 이하면 멈춘다
      const n = Math.min(BATCH, MAX - plan.length); save(jobsOf(pairs(ids, Math.ceil(n / 2), 20261129 + plan.length, hot), plan.length, 5000));
    }
  }
  pages.forEach(g => g.close());
  console.error(`시뮬 끝 · ${recs.length}${MODE === 'quick' ? '판' : '경기'} · ${sec()}초 · 집계`);
  spawnSync(process.execPath, [path.join(__dirname, 'agg.js'), W, String(opt('boot', 100))], { stdio: 'inherit' });
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
