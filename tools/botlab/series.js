// 봇 리그 series: 한 선수의 n 경기 기록으로 사람다움 지표 (league.js series 가 부른다)
// 지표: 덱 (다른 덱 수 · 가장 많이 쓴 덱 비율) · 합체율 · 첫 업그레이드 라운드 · 역할군별 줄 분포 · 진 뒤 / 이긴 뒤 자리 옮기기 · 리롤
'use strict';
const fs = require('fs'), path = require('path');

function metrics(R) { // R = games.jsonl 줄 (선수는 A)
  const ok = R.filter(r => r.w !== 'err' && r.x && r.x.A), n = ok.length, X = ok.map(r => r.x.A);
  const dk = {}; ok.forEach(r => { const k = (r.dk && r.dk.A || []).slice().sort().join(','); dk[k] = (dk[k] || 0) + 1; });
  const top = Math.max(0, ...Object.values(dk)), sum = k => X.reduce((s, x) => s + (x[k] || 0), 0);
  const fu = X.map(x => x.fu).filter(v => v > 0), row = {};
  X.forEach(x => Object.entries(x.row || {}).forEach(([k, v]) => { row[k] = (row[k] || [0, 0, 0]).map((a, i) => a + v[i]); }));
  const rows = Object.entries(row).map(([k, v]) => { const t = v[0] + v[1] + v[2]; return { role: k, n: t, front: t ? v[0] / t : 0, mid: t ? v[1] / t : 0, back: t ? v[2] / t : 0, max: t ? Math.max(...v) / t : 0 }; }).sort((a, b) => b.n - a.n);
  return { n, decks: Object.keys(dk).length, topDeck: n ? top / n : 0, mergeRate: sum('put') + sum('mrg') ? sum('mrg') / (sum('put') + sum('mrg')) : 0,
    firstUp: fu.length ? fu.reduce((s, v) => s + v, 0) / fu.length : null, upGames: n ? fu.length / n : 0, mv: sum('mv') / Math.max(1, n), mvL: sum('mvL'), mvW: sum('mvW'), rr: sum('rr') / Math.max(1, n), rows,
    win: n ? ok.filter(r => r.w === 'A').length / n : 0 };
}
const pct = x => (x * 100).toFixed(0) + '%';
function md(p, opp, m) {
  return `# 봇 리그 series — ${p} (상대 ${opp} · ${m.n}경기)\n\n` +
    `| 지표 | 값 |\n|---|---|\n| 승률 | ${pct(m.win)} |\n| 덱 | 다른 덱 ${m.decks}개 · 가장 많이 쓴 덱 ${pct(m.topDeck)} |\n| 합체율 | ${pct(m.mergeRate)} (합체 ÷ (새로 놓기 + 합체)) |\n` +
    `| 첫 업그레이드 | ${m.firstUp == null ? '안 함' : m.firstUp.toFixed(1) + '라운드'} (업그레이드한 경기 ${pct(m.upGames)}) |\n| 자리 옮기기 | 경기당 ${m.mv.toFixed(1)} · 진 뒤 ${m.mvL} · 이긴 뒤 ${m.mvW} |\n| 리롤 | 경기당 ${m.rr.toFixed(1)} |\n\n` +
    `## 줄 분포 (역할군 · 놓은 수 · 전열 / 중열 / 후열 · 가장 많은 줄 비율)\n\n| 역할군 | 놓은 수 | 전열 | 중열 | 후열 | 가장 많은 줄 |\n|---|---|---|---|---|---|\n` +
    m.rows.map(r => `| ${r.role} | ${r.n} | ${pct(r.front)} | ${pct(r.mid)} | ${pct(r.back)} | ${pct(r.max)} |`).join('\n') + '\n';
}
async function run({ pages, dir, p, n, opp, runPair }) {
  await runPair(pages, dir, p, opp, n);
  const R = fs.readFileSync(path.join(dir, 'games.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.g < n), m = metrics(R);
  fs.writeFileSync(path.join(dir, 'summary.md'), md(p, opp, m)); fs.writeFileSync(path.join(dir, 'metrics.json'), JSON.stringify(m, null, 1));
  process.stderr.write(`${p}: 합체율 ${pct(m.mergeRate)} · 첫 업그레이드 ${m.firstUp == null ? '-' : m.firstUp.toFixed(1)} · 덱 ${m.decks}개\n`);
  return m;
}
module.exports = { run, metrics };
