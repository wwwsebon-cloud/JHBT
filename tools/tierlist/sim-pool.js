// 시뮬 일꾼 열기 (2026-12-07 · 티어표 ⑥) — 크롬 페이지 (aiOpen) 와 같은 모양 { page, js, close, errors } 으로 Node 일꾼 프로세스를 돌려준다
//   const { simWorker, autoWorkers } = require('./sim-pool.js'); const g = await simWorker(); await g.js('1 + 1'); g.close();
'use strict';
const path = require('path'), os = require('os'), { fork } = require('child_process');

function simWorker(o = {}) {
  return new Promise((res, rej) => {
    const ch = fork(path.join(__dirname, 'sim-worker.js'), [], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'], env: Object.assign({}, process.env, o.file ? { JHBT_SIM_FILE: o.file } : {}), execArgv: [] });
    let id = 0, done = false; const pend = new Map(), errors = [];
    const fail = why => { for (const [, p] of pend) p.rej(new Error(why)); pend.clear(); };
    ch.on('message', m => {
      if (m.id === 0 && !done) { done = true; return m.ready ? res(g) : (ch.kill(), rej(new Error('일꾼이 게임을 켜지 못했어요: ' + (m.fatal || '')))); }
      const p = pend.get(m.id); if (!p) return; pend.delete(m.id); if (m.errs) errors.push(...m.errs);
      m.err ? p.rej(new Error(m.err)) : p.res(m.v);
    });
    ch.on('exit', c => { fail('일꾼이 끝났어요 (' + c + ')'); if (!done) { done = true; rej(new Error('일꾼이 켜지다 끝났어요 (' + c + ')')); } });
    const call = (k, code) => new Promise((r, j) => { const i = ++id; pend.set(i, { res: r, rej: j }); try { ch.send({ id: i, k, code: String(code) }); } catch (e) { pend.delete(i); j(e); } });
    const g = { errors, pid: ch.pid, page: code => call('page', code), js: code => call('js', code), sleep: ms => new Promise(r => setTimeout(r, ms)), close() { try { ch.send({ k: 'exit' }); } catch (e) {} setTimeout(() => { try { ch.kill(); } catch (e) {} }, 500).unref(); } };
  });
}

// 일꾼 수: 요청한 수를 넘지 않고 · CPU 는 2개 남기고 · 메모리는 1.5GB 남긴다 (일꾼 하나 약 150MB)
function autoWorkers(want, perMB = 150) {
  if (process.env.JHBT_FORCE_W) return Math.max(1, want); /* 사용자가 일꾼 수를 직접 정할 때 (메모리 검사 건너뜀) */
  const cpu = Math.max(1, os.cpus().length - 2), mem = Math.max(1, Math.floor((os.freemem() / 1048576 - 1536) / perMB));
  return Math.max(1, Math.min(want, cpu, mem));
}

module.exports = { simWorker, autoWorkers };
