// 전투 엔진 재기 (설계 docs/superpowers/specs/2026-12-23-battle-engine-design.md 의 「확인」 표)
//   node tools/engine/measure.js [--eng 1|2] [--only move,rounds,mirror,same,hash,perf]   · 일을 잘게 나눠 일꾼 5개가 동시에 (약 1분) · perf 는 끝에 혼자
'use strict';
const path = require('path'), { fork } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };

// ── 게임 안에서 도는 코드 (문자열로 넣는다) ──
const IN = eng => `(() => { if (typeof ENG !== 'undefined') ENG.v = ${eng}; S.lives = { a: 3, e: 3 }; S.coinSlot = 1; /* 코인 시세는 시각마다 바뀐다 → 고정 */ S.maxLives = 3; const X = globalThis.__M = {};
  X.F = { b: beginFinalMoment, e: endRound, s: stepCombat }; X.ids = Object.keys(CHARS);
  X.solo = () => { beginFinalMoment = () => {}; endRound = () => { TLG.fin = 'stall'; }; }; X.full = () => { beginFinalMoment = X.F.b; endRound = X.F.e; };
  X.rnd = seed => { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };
  X.pick = (r, n) => Array.from({ length: n }, () => X.ids[Math.floor(r() * X.ids.length)]);
  X.snap = () => S.units.map(u => u.id + ':' + u.hp + ':' + u.x + ':' + u.y).join('|');
  const air = u => !!(u.def.air || u.agAir), solid = (a, o) => o.alive && !o.ghost && !o.aud && !(o.st.dive > 0) && air(a) === air(o) && (a.realm || 0) === (o.realm || 0); X.solid = solid;
  X.move = (seed, N, n) => { X.solo(); const Z = { k: 0, us: 0, eng: 0, wn: 0, stuck: 0, touch: 0, ov: 0, walk: 0, rev: 0, gn: 0, go: 0, err: 0, e1: '', N: 0 }, r = X.rnd(seed), pf = Math.PI / 180;
    stepCombat = dt => { X.F.s(dt); const L = S.units.filter(u => u.alive), T = S.time; Z.k++;
      for (const u of L) { if (u.ghost || u.aud || u.def.steer || u.def.immobile || u.def.speed === 0 || u.def.noAttack) continue; Z.us++; if (u._engaged) Z.eng++; const free = !u._engaged && !blocked(u) && !u.locked && !(u.st.lock > 0) && !(u.st.seal > 0) && u.tgt && u.tgt.alive, q = u._m || (u._m = { x: u.x, y: u.y, t: T, vx: 0, vy: 0 });
        if (!free) { u._mw = null; q.x = u.x; q.y = u.y; q.t = T; q.vx = q.vy = 0; continue; } const dx = u.x - u.xPrev, dy = u.y - u.yPrev, d = Math.hypot(dx, dy); if (d > 0.3 && d < 40 && !u.kb) { Z.walk++; if (q.vx * dx + q.vy * dy < 0) Z.rev++; q.vx = dx; q.vy = dy; }
        const w = u._mw || (u._mw = { x: u.x, y: u.y, t: T, p: 0 }); if (d < 40) w.p += d; if (u.kb || !u._go && u._go != null) w.kb = 1; if (T - w.t >= 2) { Z.gn++; if (!w.kb && w.p > 80 && Math.hypot(u.x - w.x, u.y - w.y) < w.p * 0.4) Z.go++; u._mw = null; } /* 헤맴: 2초 동안 걸은 길이에 견줘 40% 도 못 나아감 */
        if (T - q.t >= 1) { Z.wn++; if (Math.hypot(u.x - q.x, u.y - q.y) < 12) Z.stuck++; q.x = u.x; q.y = u.y; q.t = T; } }
      if (Z.k % 6 === 0) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.ghost || a.st.dive > 0 || a.aud || a.def.steer || b.def.steer || !solid(a, b)) continue; /* 스스로 움직이는 능력 (사신이 바짝 붙기 등) 은 빼고 */ const m = unitRadius(a) + unitRadius(b), d = Math.hypot(a.x - b.x, a.y - b.y); if (d < m + 4) { Z.touch++; if (d < m * 0.85) Z.ov++; } } };
    for (let i = 0; i < N; i++) { const A = X.pick(r, n), E = X.pick(r, n); try { tlgFight(A, E, seed * 100 + i, 1); Z.N++; } catch (e) { Z.err++; Z.e1 = Z.e1 || String(e && e.stack).slice(0, 300); } } stepCombat = X.F.s; X.full(); return Z; };
  X.rounds = (seed, N) => { const T = [], r = X.rnd(seed); let last = 0, err = 0, e1 = ''; stepCombat = dt => { if (S.time < last - 0.01) T.push(+last.toFixed(1)); X.F.s(dt); last = S.time; };
    for (let i = 0; i < N; i++) { const L = X.ids.slice(), p = []; while (p.length < 10) p.push(L.splice(Math.floor(r() * L.length), 1)[0]); try { tlgMatch(p.slice(0, 5), p.slice(5), seed * 100 + i, i & 1 ? 'A' : 'S'); } catch (e) { err++; e1 = e1 || String(e && e.stack).slice(0, 300); } } stepCombat = X.F.s; return { T, err, e1 }; };
  X.mirror = (seed, N) => { X.solo(); const r = X.rnd(seed); let a = 0, e = 0, d = 0; for (let i = 0; i < N; i++) { const A = X.pick(r, 5), w = tlgFight(A, A.slice(), seed * 1000 + i, 1).w; if (w === 'a') a++; else if (w === 'e') e++; else d++; } X.full(); return { a, e, d }; };
  X.same = (seed, N) => { X.solo(); const r = X.rnd(seed); let ok = 0, left = 0, bad = 0; const w0 = innerWidth, y0 = CAM.yaw; for (let i = 0; i < N; i++) { const A = X.pick(r, 5), E = X.pick(r, 5), go = () => { tlgFight(A, E, seed * 1000 + i, 1); return X.snap(); }; go(); const p = go(); innerWidth = 412; CAM.yaw = -90; const q = go(); innerWidth = w0; CAM.yaw = y0; const z = go(); if (p === q) ok++; else if (p !== z) left++; else bad++; } X.full(); return { ok, left, bad }; }; /* left = 앞 판이 남긴 것 때문에 원래도 다름 */
  X.hash = (seed, N) => { X.solo(); const r = X.rnd(seed), o = []; for (let i = 0; i < N; i++) { const A = X.pick(r, 6), E = X.pick(r, 6); try { tlgFight(A, E, seed * 1000 + i, 1 + i % 3); o.push(X.snap()); } catch (e) { o.push('x' + e.message); } } X.full(); return o.join('\\n'); };
  X.perf = () => { X.solo(); const pool = X.ids.filter(i => !CHARS[i].steer && !CHARS[i].tick), v0 = typeof ENG === 'undefined' ? 0 : ENG.v, one = (v, k) => { if (v0) ENG.v = v; const r = X.rnd(77 + k); tlgFight(['fire'], ['fire'], 1, 1); S.phase = 'combat'; S.time = 0; S.started = false; S.units = []; TLG.fin = null; rng = mulberry32(k + 5); S.deaths = 0;
      for (const side of ['a', 'e']) for (let i = 0; i < 25; i++) { const c = i % 5, w = Math.floor(i / 5), u = makeUnit(side, pool[Math.floor(r() * pool.length)], 3, side === 'a' ? 120 + c * 130 : FW() - 120 - c * 130, 120 + w * 150); S.units.push(u); } let al = 0, i = 0; const t0 = performance.now(); for (; i < 300 && !TLG.fin; i++) { stepCombat(1 / 60); S.phase = 'combat'; al += S.units.length - S.deaths; } return (performance.now() - t0) / al * 50; };
    one(1, 0); one(2, 0); const A = [], B = []; for (let k = 0; k < 7; k++) { if (k & 1) { B.push(one(2, k)); A.push(one(1, k)); } else { A.push(one(1, k)); B.push(one(2, k)); } } if (v0) ENG.v = v0; X.full(); const md = L => L.slice().sort((a, b) => a - b)[L.length >> 1]; return { a: md(A), b: md(B), r: md(A.map((x, i) => B[i] / x)) }; }; /* 두 엔진을 번갈아 (PC 가 바쁠 때도 비율은 맞게) */
  return 1; })()`;

if (process.argv[2] === '--child') {
  const { simOpen } = require('../tierlist/sim-node.js'), g = simOpen({ file: process.env.JHBT_FILE }), eng = +process.argv[3]; g.ev(IN(eng));
  process.on('message', m => { if (m.exit) process.exit(0); let v, err; try { v = JSON.parse(g.ev(`JSON.stringify(__M.${m.code})`)); } catch (e) { err = String(e && e.stack).slice(0, 400); } process.send({ i: m.i, v, err }); });
  process.send({ ready: g.ok, fatal: g.fatal });
} else (async () => {
  const eng = +arg('eng', 1), only = arg('only', 'move,rounds,mirror,same,perf').split(','), t0 = Date.now(), J = [];
  const add = (k, n, f) => { if (only.includes(k)) for (let i = 0; i < n; i++) J.push({ k, code: f(i) }); };
  add('move', 12, i => `move(${9091 + i * 17}, 7, 8)`); add('rounds', 8, i => `rounds(${501 + i * 13}, 8)`); add('mirror', 16, i => `mirror(${+arg('seed', 301) + i * 7}, 50)`); add('same', 3, i => `same(${41 + i}, 8)`); add('hash', 4, i => `hash(${61 + i}, 15)`);
  const run = async (jobs, W) => { const q = jobs.map((j, i) => ({ ...j, i })), out = []; await Promise.all(Array.from({ length: Math.min(W, q.length) }, () => new Promise(res => { const ch = fork(__filename, ['--child', String(eng)], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] });
    const next = () => { const j = q.shift(); if (!j) { ch.send({ exit: 1 }); return; } ch.send({ i: j.i, code: j.code }); }; ch.on('message', m => { if ('ready' in m) { if (!m.ready) console.log('게임을 못 켬', m.fatal); return next(); } out[m.i] = { ...jobs[m.i], v: m.v, err: m.err }; next(); }); ch.on('exit', () => res()); }))); return out; };
  const R = await run(J, 5); if (only.includes('perf')) R.push(...await run([{ k: 'perf', code: 'perf()' }], 1));
  const by = k => R.filter(r => r && r.k === k && r.v != null).map(r => r.v), p = x => (100 * x).toFixed(1) + '%', sum = (L, k) => L.reduce((a, b) => a + b[k], 0), q = (a, f) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor((a.length - 1) * f)]; }; let bad = 0;
  const line = (ok, name, val, want) => { if (!ok) bad++; console.log(`${ok ? '통과' : '실패'}  ${name.padEnd(12)} ${val}   (${want})`); };
  R.forEach(r => { if (r && r.err) { bad++; console.log('오류', r.k, r.err); } });
  let L = by('move'); if (L.length) { line(sum(L, 'stuck') / sum(L, 'wn') < 0.015, '막힘', p(sum(L, 'stuck') / sum(L, 'wn')), '1.5% 아래'); line(sum(L, 'ov') / sum(L, 'touch') < 0.01, '겹침', p(sum(L, 'ov') / sum(L, 'touch')), '1% 아래'); line(sum(L, 'rev') / (sum(L, 'walk') / 60) < 0.1, '떨림', (sum(L, 'rev') / (sum(L, 'walk') / 60)).toFixed(3) + '번/초', '걷는 1초에 0.1번 아래'); line(sum(L, 'go') / sum(L, 'gn') < 0.02, '헤맴', p(sum(L, 'go') / sum(L, 'gn')) + ' (' + sum(L, 'go') + ' / ' + sum(L, 'gn') + ')', '2% 아래'); line(!sum(L, 'err'), '전투 오류', sum(L, 'err') + ' / ' + (sum(L, 'N') + sum(L, 'err')) + '판 ' + (L.map(x => x.e1).find(Boolean) || ''), '0'); console.log('      때리는 시간 ' + p(sum(L, 'eng') / sum(L, 'us'))); }
  L = by('rounds'); if (L.length) { const T = L.flatMap(x => x.T), m = q(T, 0.5), B = 22.7; line(Math.abs(m / B - 1) <= 0.15, '라운드 길이', m + '초 · ' + T.length + '라운드 (10% ' + q(T, 0.1) + ' · 90% ' + q(T, 0.9) + ')', '22.7초 ±15%'); line(T.filter(t => t >= 59.9).length / T.length < 0.05, '시간 초과', p(T.filter(t => t >= 59.9).length / T.length), '5% 아래'); line(!sum(L, 'err'), '경기 오류', sum(L, 'err') + ' ' + (L.map(x => x.e1).find(Boolean) || ''), '0'); }
  L = by('mirror'); if (L.length) { const a = sum(L, 'a'), e = sum(L, 'e'), w = a / (a + e); line(w >= 0.45 && w <= 0.55, '왼쪽 승률', p(w) + ' · ' + a + ' : ' + e + ' (무 ' + sum(L, 'd') + ')', '45~55%'); }
  L = by('same'); if (L.length) line(!sum(L, 'bad'), '화면과 무관', `같음 ${sum(L, 'ok')} · 다름 ${sum(L, 'bad')} · 원래 흔들림 ${sum(L, 'left')}`, '다름 0');
  L = by('hash'); if (L.length) console.log('지문 ' + require('crypto').createHash('sha1').update(L.join('\n')).digest('hex'));
  L = by('perf'); if (L.length) line(L[0].r <= 1.2, '50기 계산', `옛 ${L[0].a.toFixed(2)}ms · 새 ${L[0].b.toFixed(2)}ms · ${L[0].r.toFixed(2)}배`, '1.2배 아래');
  console.log(`엔진 ${eng} · ${((Date.now() - t0) / 1000).toFixed(0)}초`); process.exit(bad ? 1 : 0);
})();
