#!/usr/bin/env node
// 밸런스 시트: 지후 능력치 · 설명 · 티어 · 랭크별 결과 · 조정 이력을 HTML 한 장으로 (인터넷 없이 열린다 · 게임에는 안 들어간다)
//   node tools/balance/build.js R4.11 <정밀 시뮬 폴더> [나올 파일]     기본: 바탕화면 「지후배틀 밸런스 시트.html」
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { aiOpen } = require('../aitest/ai.js'), { score, sig } = require('../tierlist/bt.js');
const ROOT = path.join(__dirname, '../..'), HIST = path.join(ROOT, 'tools/tierlist/history');
const [ver, dir, out = path.join(os.homedir(), 'Desktop', '지후배틀 밸런스 시트.html')] = process.argv.slice(2);
if (!ver || !dir) { console.error('버전과 시뮬 폴더를 적어 주세요'); process.exit(1); }
const pull = `JSON.stringify(Object.keys(TIER_SC).filter(id => CHARS[id]).map(id => { const c = CHARS[id], k = c.skill || {}, b = bdIndex()[id] || { list: [] }, E = ENH_SKILL[id] || {}, R = ['', 'A', 'A+', 'S', 'SS', 'SSS'], U = ULT[id];
  return { id, name: c.name.replace(/ 지후$/, ''), rar: c.rarity, role: roleTxt(c), hp: c.hp, atk: c.noAttack ? null : c.atk, atkT: c.atkShow || '', iv: c.noAttack ? null : c.atkSpeed || null, rng: c.range === 'melee' ? 1.6 : c.range, rngT: c.rngT || '', spd: c.speed, tok: tokCost0(id), dtok: DF2_TOK[id] || null,
    pas: c.passive || '', sk: k.desc || '', need: k.need || null, cd: k.cd || null, info: CHAR_INFO[id] || c.info || [], uq: E[6] ? { n: E[6].name, d: E[6].desc, r: R[rkAt(id, 6)] } : null, ult: U ? { n: U.name, d: U.desc, cd: U.cd, r: R[rkAt(id, 12)] } : null,
    sj: RSUBJ[RSJ[id]] || RSJ[id] || '', th: (COLS.find(x => x[2].includes(id)) || [])[1] || '', pic: PORTRAITS[id] || c.portrait || '', log: b.list.map(x => ({ v: x.v, date: x.date, tag: x.tag, d: x.desc })) }; }))`;
(async () => {
  const g = await aiOpen(); let C; try { C = JSON.parse(await g.js(pull)); } finally { g.close(); }
  const recs = fs.readFileSync(path.join(dir, 'pm.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(r => r.r && r.r.w !== 'err');
  const cmp = (a, b) => { const p = s => s.replace('R', '').split('.').map(Number), x = p(a), y = p(b); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const H = fs.readdirSync(HIST).filter(f => /^R[\d.]+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(HIST, f), 'utf8'))).filter(h => h.meta && h.meta.mode === 'precise' && cmp(h.version, ver) <= 0).sort((a, b) => cmp(a.version, b.version));
  const now = H[H.length - 1]; if (now.version !== ver) throw new Error(ver + ' 기록이 없어요 (apply.py 먼저)');
  if (now.meta.games !== recs.length) throw new Error(`시뮬 폴더 (${recs.length}경기) 가 ${ver} 기록 (${now.meta.games}경기) 과 달라요`);
  const ids = now.rows.map(r => r.id), RK = ['A', 'A+', 'SS'].filter(k => recs.some(r => r.rk === k)), by = {}, dm = {};
  for (const k of RK) { const L = recs.filter(r => r.rk === k), s = score(L, ids), n = {}; L.forEach(r => r.a.concat(r.e).forEach(i => { n[i] = (n[i] || 0) + 1; })); by[k] = i => ({ wr: +(sig(s.s[i]) * 100).toFixed(1), n: n[i] || 0 }); }
  for (const r of recs) for (const x of r.r.rows) { const d = dm[x.id] || (dm[x.id] = [0, 0]); d[0] += x.dealt; d[1]++; }
  const T = { SS: 1, S: 2, A: 3, B: 4, C: 5, D: 6 };
  for (const c of C) { const r = now.rows.find(x => x.id === c.id); if (!r) continue; c.t = T[r.tier]; c.pt = T[r.prev] || null; c.wr = r.wr; c.raw = r.raw; c.n = r.n; c.stab = r.stab; c.se = r.se; c.rk = RK.map(k => by[k](c.id)); c.dmg = dm[c.id] ? Math.round(dm[c.id][0] / dm[c.id][1]) : null;
    c.hist = H.map(h => { const y = h.rows.find(z => z.id === c.id); return y ? [h.version, y.wr, T[y.tier]] : null; }).filter(Boolean);
    const f = path.join(ROOT, c.pic); c.pic = c.pic.startsWith('data:') ? c.pic : c.pic && fs.existsSync(f) ? `data:image/${path.extname(f).slice(1)};base64,` + fs.readFileSync(f).toString('base64') : ''; }
  const L = C.filter(c => c.wr != null), miss = C.filter(c => !c.pic).map(c => c.name);
  const data = { ver, date: String(now.date).replace(/-/g, '.'), games: recs.length, prev: H.length > 1 ? H[H.length - 2].version : '', rk: RK, c: L };
  const font = fs.readFileSync(path.join(ROOT, 'tools/info/fonts/Paperlogy-8ExtraBold.woff2')).toString('base64');
  const html = fs.readFileSync(path.join(__dirname, 'sheet.html'), 'utf8').replace('/*FONT*/', () => `@font-face{font-family:Paperlogy;font-weight:800;src:url(data:font/woff2;base64,${font}) format('woff2')}`).replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
  fs.writeFileSync(out, html); console.log(`✅ ${out} · ${L.length}종 · ${(html.length / 1048576).toFixed(1)}MB${miss.length ? ' · 그림 없음: ' + miss.join(', ') : ''}`);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
