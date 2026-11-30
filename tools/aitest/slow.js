// 느린 인터넷 시험 (R3.11 build 13) — 첫 접속 (빈 브라우저 · 실제 부팅 화면) 을 느린 속도로 열어 걸린 시간을 잰다
//   node tools/aitest/slow.js [kbps=400] [--index <다른 index.html>] [--again] [--max 초=240] [--shot <png>]
//   모든 다운로드 (페이지 · 그림 · 서비스 워커) 가 서버에서 한 속도를 나눠 쓴다 · 글은 gzip (GitHub Pages 처럼) · 요청마다 지연 300ms
//   바깥 주소는 막는다 (Firebase · 글꼴 없음 → 실제 기기는 로그인 · 글꼴만큼 더 걸린다) · --again: 이어서 새로고침 (두 번째 접속) 도 잰다
'use strict';
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const A = process.argv.slice(2), opt = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : undefined; };
const KBPS = /^\d+$/.test(A[0] || '') ? +A[0] : 400, MAX = (+opt('max') || 240) * 1000, INDEX = opt('index') || path.join(ROOT, 'index.html');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg' };
const stat = { bytes: 0, n: 0, by: {} }, q = [], gz = {};
setInterval(() => { // 50ms 마다 (속도 × 50ms) 만큼을 열린 응답들이 돌아가며 나눠 갖는다
  let left = KBPS * 1000 / 8 * 0.05;
  while (left > 0 && q.length) { const j = q.shift(); if (j.res.destroyed) continue; const c = j.b.subarray(j.at, j.at + Math.min(1024, left)); j.res.write(c); j.at += c.length; left -= c.length; stat.bytes += c.length; stat.by[j.k] = (stat.by[j.k] || 0) + c.length; if (j.at >= j.b.length) j.res.end(); else q.push(j); }
}, 50);
const srv = http.createServer((req, res) => setTimeout(() => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = p === '/index.html' ? INDEX : path.join(ROOT, p); if (p !== '/index.html' && !f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { res.writeHead(404); return res.end(); } const ext = path.extname(f), st = fs.statSync(f), tag = `"${st.size}-${st.mtimeMs | 0}"`, h = { 'Content-Type': TY[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=600', ETag: tag };
    stat.n++; if (req.headers['if-none-match'] === tag) { res.writeHead(304, h); return res.end(); }
    if (['.html', '.js', '.webmanifest'].includes(ext)) { b = gz[tag] = gz[tag] || zlib.gzipSync(b); h['Content-Encoding'] = 'gzip'; }
    h['Content-Length'] = b.length; res.writeHead(200, h); if (!b.length) return res.end(); q.push({ res, b, at: 0, k: ext === '.html' ? '페이지' : p.startsWith('/icons/pt/') ? '지후 그림' : ext });
  });
}, 300));
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port, dbg = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
  const ch = spawn(CHROME, ['--headless=new', '--mute-audio', '--no-first-run', '--window-size=915,412', '--remote-debugging-port=' + dbg, '--user-data-dir=' + path.join(os.tmpdir(), 'jhbt-slow-' + Date.now()), '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
  const out = { kbps: KBPS };
  try {
    let tabs; for (let i = 0; i < 60 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); } catch (e) { await sleep(250); } }
    const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const pend = {}, errs = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } if (d.method === 'Runtime.exceptionThrown') errs.push(String((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 200)); };
    const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.result && r.result.result ? r.result.result.value : null; };
    await send('Runtime.enable'); await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('rejhbt-sfx-vol', '0'); localStorage.setItem('rejhbt-bgm-vol', '0'); localStorage.setItem('rejhbt-ob', '1'); } catch (e) {}" });
    const visit = async go => {
      const t0 = Date.now(), b0 = stat.bytes, R = { 화면: null, 움직임: null, 게임: null, 준비: null, 본_값: [] }, sec = () => +((Date.now() - t0) / 1000).toFixed(1); await go();
      while (Date.now() - t0 < MAX) {
        const v = await ev("(() => { const b = document.getElementById('boot'), p = document.getElementById('bootPct'); return { b: !!b, p: p ? +p.textContent : null, m: (document.getElementById('bootMsg') || {}).textContent, r: b ? b.classList.contains('ready') : false, g: typeof window.__rejhbt === 'object', d: document.readyState }; })()");
        if (v) {
          if (v.b && R.화면 === null) R.화면 = sec(); if (v.p > 0 && R.움직임 === null) R.움직임 = sec(); if (v.g && R.게임 === null) { R.게임 = sec(); R.게임까지_KB = Math.round((stat.bytes - b0) / 1024); }
          const last = R.본_값[R.본_값.length - 1]; if (v.p !== null && (!last || sec() - last[0] >= 5)) R.본_값.push([sec(), v.p, v.m]);
          if (opt('shot') && !out.shot && v.p > 0 && !v.g) { out.shot = true; const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(opt('shot'), Buffer.from(s.result.data, 'base64')); }
          if (v.r || (v.g && !v.b)) { R.준비 = sec(); break; }
        }
        await sleep(250);
      }
      R.준비까지_KB = Math.round((stat.bytes - b0) / 1024); return R;
    };
    out.첫_접속 = await visit(() => send('Page.navigate', { url: `http://localhost:${port}/` }));
    if (A.includes('--again')) { await sleep(3000); out.두번째 = await visit(() => send('Page.reload', {})); }
    out.종류별_KB = Object.fromEntries(Object.entries(stat.by).map(([k, v]) => [k, Math.round(v / 1024)])); out.errors = errs;
  } catch (e) { out.fail = String(e && e.stack || e); }
  console.log(JSON.stringify(out, null, 1)); ch.kill(); process.exit(0);
})();
