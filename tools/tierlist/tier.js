// 티어 시뮬 실행기 (R3.10) — 간이 · 정밀 두 가지 · 서버를 따로 켜지 않는다
// 2026-12-07: 일꾼은 기본 Node 프로세스 (sim-worker.js · 크롬 없이 게임 엔진만 · 일꾼 하나 약 120MB · 켜는 데 0.2초 · 결과는 크롬과 같다) · --engine chrome 이면 예전 헤드리스 크롬 (tools/aitest/ai.js)
//   일꾼 · 이 프로세스는 우선순위 「낮음」 (다른 프로그램이 먼저 = 렉 방지) · 일꾼 수는 요청 수 · CPU (2개 남김) · 남은 메모리 (1.5GB 남김) 중 작은 값
//
//   node tools/tierlist/tier.js quick   <작업폴더> [--games 3200] [--workers 5]          간이: 무작위 10기 5:5 한 판 (Lv1 · 60초 · 예전 방식 그대로 · t5_0.jsonl)
//   node tools/tierlist/tier.js precise <작업폴더> [--games 1200] [--max 2700] [--batch 500] [--hot 0.3] [--workers 5]
//        정밀: 같은 무작위 덱 5:5 로 「한 경기」 (라운드 · 라이프 3 · 토큰 수입 · 양쪽 봇 배치 · 합체 · match.js) → 토큰 값과 쌓이는 능력이 반영된다
//        적응형 표본: 처음 --games 경기는 고르게 → 그 뒤 --batch 경기씩, 티어 경계까지 거리 ÷ 오차가 가장 작은 --hot (30%) 지후를 3배 자주 넣는다
//        → --max 에 닿으면 끝 (pm.jsonl · 계획 pm-plan.jsonl · 끊겨도 다시 실행하면 이어서)
//        --reuse <지난 폴더>: 바뀐 지후만 다시 재기 (⑤) — 지후 지문 (fp.js · 정의 · 랭크 S · 토큰 · 그 지후만 쓰는 도우미) 이 같은 지후 10기로만 된 지난 경기를 가져온다
//          가져오기 전에 그중 60경기를 지금 코드로 다시 돌려 95% 이상 같아야 쓴다 (엔진 · 봇이 바뀌었으면 하나도 안 가져오고 전체를 잰다)
//          새 경기는 --max-new (기본 바뀐 지후 × 100 · 400 ~ --max) 까지 · 바뀐 · 신규 지후를 3배 자주 넣는다 · 지문은 늘 <작업폴더>/fp.json 에 남긴다
//   끝나면 agg.js (부트스트랩 100) 까지 돌린다 → python tools/tierlist/apply.py <작업폴더> <버전> <날짜> (정밀이면 표 제목 · 설명이 정밀용)
//
// 일꾼 (헤드리스 크롬) 은 5개까지 (사용자 허용 · 12개는 PC 가 멈췄다). 경기 g 는 짝 ⌊g/2⌋ · 홀수면 진영 바꿈 · 시드 = 짝마다 고정.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const os = require('os'), { aiOpen } = require('../aitest/ai.js'), { score } = require('./bt.js'), { simWorker, autoWorkers } = require('./sim-pool.js');
const a = process.argv.slice(2), MODE = a[0], W = a[1], opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? +a[i + 1] : d; };
if (!['quick', 'precise'].includes(MODE) || !W) { console.error('사용법: node tools/tierlist/tier.js quick|precise <작업폴더> [--workers 5] …'); process.exit(1); }
const ENGINE = a.includes('--engine') && a[a.indexOf('--engine') + 1] === 'chrome' ? 'chrome' : 'node';
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
const WORKERS = ENGINE === 'chrome' ? autoWorkers(Math.min(5, Math.max(1, opt('workers', 5))), 450) : autoWorkers(Math.max(1, opt('workers', 5)), 150); /* 크롬은 5개까지 (사용자 허용) */
const lcg = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
function pairs(ids, n, seed, extra = []) { // 섞은 주머니에서 10기씩 (지후마다 나오는 수가 고르게 · extra 는 주머니에 2번 더 넣는다 = 3배)
  const r = lcg(seed), bag = [], out = [], refill = () => { const b = ids.concat(extra, extra); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } bag.push(...b); };
  for (let p = 0; p < n; p++) { const t = []; let guard = 0; while (t.length < 10 && guard++ < 1000) { if (!bag.length) refill(); const k = bag.findIndex(id => !t.includes(id)); if (k < 0) { refill(); continue; } t.push(bag.splice(k, 1)[0]); } out.push(t); }
  return out;
}
const RKS = ['A', 'A+', 'SS'];
const jobsOf = (P, g0, seed0) => P.flatMap((t, p) => [0, 1].map(sw => { const g = g0 + p * 2 + sw; return { g, a: sw ? t.slice(5) : t.slice(0, 5), e: sw ? t.slice(0, 5) : t.slice(5), seed: seed0 + (g >> 1), rk: RKS[(g >> 1) % 3] }; /* R4.11: 경기 짝마다 랭크 A · A+ · SS 번갈아 (1/3씩 · 필살기는 쓸 수 있을 때마다 = 게임 안 tlgMatch) */ }));
const readL = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) : [];

(async () => {
  fs.mkdirSync(W, { recursive: true }); const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000);
  // 일꾼 열기: 하나씩 (한꺼번에 열면 가끔 한 일꾼이 끝까지 못 열었다) · 못 열면 한 번 새로 열고 · 그래도 안 되면 빼고 간다
  const openOne = async w => {
    for (let t = 0; t < 2; t++) {
      let g, up = false;
      if (ENGINE === 'node') { try { g = await simWorker(); up = true; } catch (e) { console.error(`  일꾼 ${w + 1} 열기 실패 (${t + 1}번째) · ${String(e.message || e).slice(0, 300)}`); continue; } }
      else { g = await aiOpen({ q: MODE === 'quick' ? 'bench=2' : '', low: true, lite: true }); for (let i = 0; i < 160 && !up; i++) { try { up = await g.page('window.__aiReady === true && !!window.__rejhbt'); } catch (e) {} if (!up) await g.sleep(250); } }
      if (up) {
        if (MODE === 'quick') { await g.page(fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8')); await g.js('S.lives = { a: 3, e: 3 }; S.maxLives = 3; 1'); }
        else await g.js(fs.readFileSync(path.join(__dirname, 'match.js'), 'utf8'));
        return g;
      }
      let info = ''; try { info = await g.page('JSON.stringify([location.href, document.readyState, typeof window.__rejhbt, window.__aiReady])'); } catch (e) { info = String(e.message || e).slice(0, 200); }
      console.error(`  일꾼 ${w + 1} 열기 실패 (${t + 1}번째) · ${info} · ${g.errors.slice(0, 2).join(' / ').slice(0, 300)}`); g.close();
    }
    return null;
  };
  const pages = [];
  if (ENGINE === 'node') (await Promise.all([...Array(WORKERS)].map((_, w) => openOne(w)))).forEach(g => { if (g) pages.push(g); }); /* Node 일꾼은 한꺼번에 열어도 된다 */
  else for (let w = 0; w < WORKERS; w++) { const g = await openOne(w); if (g) pages.push(g); }
  if (!pages.length) throw new Error('일꾼을 하나도 못 열었어요');
  console.error(`일꾼 ${pages.length}개 (${ENGINE === 'node' ? 'Node' : '크롬'}) · ${sec()}초`);
  const run = async job => { const g = pages[job.w]; const call = MODE === 'quick' ? `JSON.stringify(__tl.fight(${JSON.stringify(job.a)}, ${JSON.stringify(job.e)}, ${job.seed}))` : `JSON.stringify(__tm.match(${JSON.stringify(job.a)}, ${JSON.stringify(job.e)}, ${job.seed}, '${job.rk || 'S'}'))`;
    try { const v = MODE === 'quick' ? await g.page(call) : await g.js(call); return typeof v === 'string' && v[0] === '{' ? JSON.parse(v) : { w: 'err', msg: String(v).slice(0, 200) }; } catch (err) { return { w: 'err', msg: String(err.message || err).slice(0, 200) }; } };
  const NS = MODE === 'quick' ? 'tl' : 'tm', ids = JSON.parse(await pages[0][MODE === 'quick' ? 'page' : 'js'](`JSON.stringify(__${NS}.ids)`));
  fs.writeFileSync(path.join(W, 'info.json'), await pages[0][MODE === 'quick' ? 'page' : 'js'](`JSON.stringify(__${NS}.info)`));
  const OUT = path.join(W, MODE === 'quick' ? 't5_0.jsonl' : 'pm.jsonl'), PLAN = path.join(W, 'pm-plan.jsonl'), RUF = path.join(W, 'reuse.json'), recs = readL(OUT), done = new Set(recs.map(r => r.g));
  async function runAll(jobs) { // 일꾼마다 큐에서 하나씩 · 끝나는 대로 다음
    const q = jobs.filter(j => !done.has(j.g)), out = fs.createWriteStream(OUT, { flags: 'a' }); let n = 0, errs = 0; const N = q.length;
    await Promise.all(pages.map(async (_, w) => { while (q.length) { const j = q.shift(), r = await run({ ...j, w }); if (r.w === 'err') errs++; const rec = { g: j.g, a: j.a, e: j.e, seed: j.seed, rk: j.rk || 'S', r }; recs.push(rec); done.add(j.g); out.write(JSON.stringify(rec) + '\n');
      if (++n % 200 === 0) console.error(`  ${n} / ${N} · ${sec()}초`); } }));
    await new Promise(r => out.end(r)); if (errs) console.error(`  오류 ${errs}개 (첫 오류: ${(recs.find(r => r.r.w === 'err') || { r: {} }).r.msg})`);
  }
  // ⑤ 지난 폴더에서 바뀌지 않은 지후끼리의 경기를 가져온다 (g = 1,000,000 + 순번 · 계획 밖) → { from, changed, n, check }
  async function reuseOld(dir, FP) {
    const say = m => { console.error('가져오기: ' + m); const o = { from: dir, changed: ids, n: 0, why: m }; fs.writeFileSync(RUF, JSON.stringify(o)); return o; };
    const ofp = path.join(dir, 'fp.json'); if (!fs.existsSync(ofp)) return say('지난 폴더에 fp.json 이 없어 전체를 잽니다');
    const old = JSON.parse(fs.readFileSync(ofp, 'utf8')), changed = ids.filter(id => old[id] !== FP[id]), same = new Set(ids.filter(id => old[id] === FP[id]));
    const oldRecs = readL(path.join(dir, 'pm.jsonl')), newRk = oldRecs.some(x => x.rk === 'SS'), cand = oldRecs.filter(x => x.r && x.r.w !== 'err' && RKS.includes(x.rk) && newRk /* R4.11: A · A+ · SS 로 나눠 잰 폴더만 (예전 A · S 폴더는 필살기 규칙이 달라 못 씀) */ && x.a.concat(x.e).every(id => same.has(id)));
    console.error(`가져오기: 바뀐 · 신규 지후 ${changed.length}기 (${changed.slice(0, 15).join(' ')}${changed.length > 15 ? ' …' : ''}) · 가져올 수 있는 경기 ${cand.length}`);
    if (cand.length < 200) return say('가져올 경기가 너무 적어 전체를 잽니다');
    const K = Math.min(60, cand.length), pick = [...Array(K)].map((_, i) => cand[Math.floor(i * cand.length / K)]); let eq = 0;
    const q = pick.slice(); await Promise.all(pages.map(async (_, w) => { while (q.length) { const x = q.shift(), v = await run({ a: x.a, e: x.e, seed: x.seed, rk: x.rk, w }); if (JSON.stringify(v) === JSON.stringify(x.r)) eq++; } }));
    if (eq < K * 0.95) return say(`다시 돌린 ${K}경기 중 ${eq}경기만 같아요 (엔진 · 봇이 바뀜) → 전체를 잽니다`);
    const out = cand.map((x, i) => ({ g: 1e6 + i, a: x.a, e: x.e, seed: x.seed, rk: x.rk, r: x.r }));
    fs.appendFileSync(OUT, out.map(x => JSON.stringify(x)).join('\n') + '\n'); out.forEach(x => { recs.push(x); done.add(x.g); });
    const o = { from: dir, changed, n: out.length, check: `${eq}/${K}` }; fs.writeFileSync(RUF, JSON.stringify(o)); console.error(`가져오기: ${out.length}경기 (검사 ${eq}/${K} 같음)`); return o;
  }
  if (MODE === 'quick') { const G = opt('games', 3200); await runAll(jobsOf(pairs(ids, Math.ceil(G / 2), 20261105), 0, 1000).slice(0, G)); }
  else {
    const G0 = opt('games', 1200), MAX = opt('max', 2700), BATCH = opt('batch', 500), HOT = opt('hot', 0.3); // R3.10 build 6: 약 6분 (일꾼 5)
    let plan = readL(PLAN); const save = J => { fs.appendFileSync(PLAN, J.map(j => JSON.stringify(j)).join('\n') + '\n'); plan = plan.concat(J); };
    const FP = JSON.parse(await pages[0].js(fs.readFileSync(path.join(__dirname, 'fp.js'), 'utf8'))); fs.writeFileSync(path.join(W, 'fp.json'), JSON.stringify(FP));
    const RU = a.includes('--reuse') ? a[a.indexOf('--reuse') + 1] : '';
    let ru = fs.existsSync(RUF) ? JSON.parse(fs.readFileSync(RUF, 'utf8')) : null; /* 이어하기면 지난번에 정한 것 그대로 */
    if (!ru && RU && !plan.length) ru = await reuseOld(RU, FP);
    const CHG = ru && ru.n ? ru.changed : [], END = ru && ru.n ? Math.min(MAX, opt('max-new', Math.max(400, CHG.length * 100))) : MAX; /* 가져온 것이 있으면 새 경기만 END 까지 */
    if (!plan.length) save(jobsOf(pairs(ids, Math.ceil(Math.min(G0, END) / 2), 20261129, CHG), 0, 5000));
    for (let round = 0; ; round++) {
      await runAll(plan); // 계획에서 아직 안 한 경기 (이어하기)
      if (plan.length >= END) { console.error(`최대 ${END}경기${ru && ru.n ? ` (+ 가져온 ${ru.n}경기)` : ''} · 끝`); break; }
      const sc = score(recs, ids), hot = ids.slice().sort((x, y) => sc.z[x] - sc.z[y]).slice(0, Math.round(ids.length * HOT)); // 티어 경계까지 거리 ÷ 오차가 가장 작은 30% (예전 절대 기준 z < 1.5 는 거의 모든 지후가 걸려 고른 표본과 같았다)
      console.error(`${plan.length}경기 · ${sec()}초 · 다음 묶음에 더 넣을 지후 ${hot.length}기${hot.length ? ' (' + hot.slice(0, 12).join(' ') + (hot.length > 12 ? ' …' : '') + ')' : ''}`);
      const n = Math.min(BATCH, END - plan.length); save(jobsOf(pairs(ids, Math.ceil(n / 2), 20261129 + plan.length, [...new Set(hot.concat(CHG))]), plan.length, 5000));
    }
  }
  pages.forEach(g => g.close());
  console.error(`시뮬 끝 · ${recs.length}${MODE === 'quick' ? '판' : '경기'} · ${sec()}초 · 집계`);
  spawnSync(process.execPath, [path.join(__dirname, 'agg.js'), W, String(opt('boot', 100))], { stdio: 'inherit' });
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
