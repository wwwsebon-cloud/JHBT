// 봇 리그 실행기 (사람 같은 봇 단계 ① · README.md) — 게임 안 vbMatch 를 Node 일꾼 (tools/tierlist/sim-pool.js) 으로 여러 판 돌린다
//   node tools/botlab/league.js pair   <폴더> --a old:7 --e vb:0.6[:스타일] [--games 400] [--workers 5]
//   node tools/botlab/league.js ladder <폴더> [--sk 0,0.2,0.4,0.6,0.8,1] [--d 1-10] [--games 200] [--workers 5]
//   node tools/botlab/league.js series <폴더> --p vb:0.6:merge [--n 20] [--opp old:5] [--workers 5]
// 선수 글자: old:<난이도 1~10> · vb:<실력 0~1>[:<VB_STYLE 이름>]
// 경기 g 는 짝 ⌊g/2⌋ (같은 시드) · 홀수면 진영 바꿈 · 결과는 --a 선수 기준 · <폴더>/games.jsonl 에 한 줄씩 (끊겨도 다시 하면 이어서)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { simWorker, autoWorkers } = require('../tierlist/sim-pool.js');
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}

const a = process.argv.slice(2), MODE = a[0], DIR = a[1];
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const say = s => process.stderr.write(s + '\n');
if (!['pair', 'ladder', 'series'].includes(MODE) || !DIR) { say('사용법: node tools/botlab/league.js pair|ladder|series <폴더> …'); process.exit(1); }

function player(spec) { // 선수 글자 → 게임 안에서 계산할 식
  const p = String(spec).split(':');
  if (p[0] === 'old') { const d = Math.max(1, Math.min(10, +p[1] | 0)); return `{ k: 'old', d: ${d} }`; }
  if (p[0] === 'vb') { const sk = Math.max(0, Math.min(1, +p[1] || 0)), st = JSON.stringify(p[2] || 'plain'); return `{ k: 'vb', prof: vbProf(${sk}, VB_STYLE[${st}] || {}) }`; }
  throw new Error('선수 글자를 모르겠어요: ' + spec);
}
const readL = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) : [];
const seedOf = g => (7919 * Math.floor(g / 2) + 13) >>> 0;

// 일꾼 묶음: 한 번 열고 여러 칸에 쓴다
async function openPool(n) {
  const W = autoWorkers(Math.min(5, Math.max(1, n)), 150), L = await Promise.all([...Array(W)].map(() => simWorker().catch(e => { say('일꾼 열기 실패: ' + String(e.message || e).slice(0, 200)); return null; })));
  const pages = L.filter(Boolean); if (!pages.length) throw new Error('일꾼을 하나도 못 열었어요'); return pages;
}
function wilson(k, n) { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), r = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - r) / d, (c + r) / d]; }
const pct = x => (x * 100).toFixed(1) + '%';

// 한 칸 (A vs E · games 판) → games.jsonl · 요약 { n, w, l, d, rate, lo, hi, rounds }
async function runPair(pages, dir, A, E, games) {
  fs.mkdirSync(dir, { recursive: true }); const F = path.join(dir, 'games.jsonl'), done = new Set(readL(F).map(r => r.g));
  const jobs = []; for (let g = 0; g < games; g++) if (!done.has(g)) jobs.push(g);
  const pa = player(A), pe = player(E); let next = 0;
  await Promise.all(pages.map(async pg => {
    while (next < jobs.length) {
      const g = jobs[next++], sw = g & 1, seed = seedOf(g);
      let rec;
      try {
        const v = await pg.js(`JSON.stringify(vbMatch(${sw ? pe : pa}, ${sw ? pa : pe}, ${seed}))`), r = JSON.parse(v), me = sw ? 'e' : 'a', op = sw ? 'a' : 'e';
        rec = { g, seed, sw, w: r.w === 'draw' ? 'draw' : r.w === me ? 'A' : 'E', y: sw ? Math.round((1 - r.y) * 1000) / 1000 : r.y, rounds: r.rounds, x: r.x ? { A: r.x[me], E: r.x[op] } : null, dk: r.dk ? { A: r.dk[me], E: r.dk[op] } : null };
      } catch (e) { rec = { g, seed, sw, w: 'err', msg: String(e.message || e).slice(0, 300) }; }
      fs.appendFileSync(F, JSON.stringify(rec) + '\n');
    }
  }));
  return summarize(readL(F).filter(r => r.g < games));
}
function summarize(R) {
  const ok = R.filter(r => r.w !== 'err'), w = ok.filter(r => r.w === 'A').length, l = ok.filter(r => r.w === 'E').length, d = ok.length - w - l, n = ok.length;
  const rate = n ? (w + d / 2) / n : 0, [lo, hi] = wilson(w + d / 2, n);
  return { n, w, l, d, err: R.length - n, rate, lo, hi, rounds: n ? ok.reduce((x, r) => x + (r.rounds || 0), 0) / n : 0 };
}
const line = (A, E, s) => `| ${A} | ${E} | ${s.n} | ${pct(s.rate)} | ${pct(s.lo)} ~ ${pct(s.hi)} | ${s.w} / ${s.d} / ${s.l} | ${s.rounds.toFixed(1)} |${s.err ? ' 오류 ' + s.err : ''}`;
const HEAD = '| A | E | 판 | A 승률 | 95% 구간 | 승 / 무 / 패 | 평균 라운드 |\n|---|---|---|---|---|---|---|';

(async () => {
  const t0 = Date.now(), workers = +opt('workers', 5); fs.mkdirSync(DIR, { recursive: true });
  const pages = await openPool(workers); say(`일꾼 ${pages.length}개`);
  try {
    if (MODE === 'pair') {
      const A = opt('a'), E = opt('e'), games = +opt('games', 400), s = await runPair(pages, DIR, A, E, games);
      fs.writeFileSync(path.join(DIR, 'summary.md'), `# 봇 리그 pair\n\n${HEAD}\n${line(A, E, s)}\n\nA 승률 = (승 + 무 ÷ 2) ÷ 판 · 95% 구간 Wilson\n`);
      say(`A 승률 ${pct(s.rate)} (${s.n}판 · ${Math.round((Date.now() - t0) / 1000)}초)`);
    } else if (MODE === 'ladder') {
      const SK = String(opt('sk', '0,0.2,0.4,0.6,0.8,1')).split(',').map(Number), [d0, d1] = String(opt('d', '1-10')).split('-').map(Number), games = +opt('games', 200), rows = [], tab = {};
      for (const sk of SK) {
        for (let d = d0; d <= (d1 || d0); d++) { const s = await runPair(pages, path.join(DIR, `vb${sk}-d${d}`), `vb:${sk}`, `old:${d}`, games); rows.push(line(`vb:${sk}`, `old:${d}`, s)); (tab[sk] || (tab[sk] = {}))[d] = s; say(`vb:${sk} vs old:${d} → ${pct(s.rate)}`); }
        const m = await runPair(pages, path.join(DIR, `vb${sk}-mirror`), `vb:${sk}`, `vb:${sk}`, games); rows.push(line(`vb:${sk}`, `vb:${sk}`, m)); tab[sk].m = m; say(`vb:${sk} 거울전 → ${pct(m.rate)}`);
      }
      const ds = []; for (let d = d0; d <= (d1 || d0); d++) ds.push(d);
      const grid = `| 실력 \\ 예전 | ${ds.map(d => 'D' + d).join(' | ')} | 거울전 |\n|---|${ds.map(() => '---|').join('')}---|\n` + SK.map(sk => `| ${sk} | ${ds.map(d => pct(tab[sk][d].rate)).join(' | ')} | ${pct(tab[sk].m.rate)} |`).join('\n');
      fs.writeFileSync(path.join(DIR, 'summary.md'), `# 봇 리그 ladder (뇌 A 승률 · 칸마다 ${games}판)\n\n${grid}\n\n## 칸마다\n\n${HEAD}\n${rows.join('\n')}\n`);
    } else if (MODE === 'series') {
      const sr = require('./series.js'); await sr.run({ pages, dir: DIR, p: opt('p'), n: +opt('n', 20), opp: opt('opp', 'old:5'), runPair });
    }
  } finally { pages.forEach(g => g.close()); }
  say(`끝 · ${Math.round((Date.now() - t0) / 1000)}초`);
  process.exit(0);
})().catch(e => { say(String(e && e.stack || e)); process.exit(1); });
