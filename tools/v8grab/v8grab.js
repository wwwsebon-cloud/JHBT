// v8.1 실제 화면에서 적용된 CSS 규칙 · 마크업 · 변수를 뽑는다 (바깥 주소 차단 · 소리 끔 · 로그인 없이 __v8 훅)
// node v8grab.js <v8폴더> <출력폴더> <steps.json>
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), os = require('os');
const ROOT = process.argv[2], OUT = process.argv[3], STEPS = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.json': 'application/json', '.css': 'text/css', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const GRAB = fs.readFileSync(path.join(__dirname, 'v8grab-page.js'), 'utf8');
srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'jhbt-v8-')), dbg = 9300 + Math.floor(Math.random() * 400);
  const ch = spawn(CHROME, ['--headless=new', '--mute-audio', `--user-data-dir=${prof}`, `--remote-debugging-port=${dbg}`, '--window-size=1280,720', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let ws; for (let i = 0; i < 40 && !ws; i++) { await sleep(250); try { const l = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); const p = l.find(x => x.type === 'page'); if (p) ws = p.webSocketDebuggerUrl; } catch (e) {} }
  const sock = new WebSocket(ws); await new Promise(r => sock.onopen = r);
  let id = 0; const pend = new Map(); const EX = [];
  sock.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') EX.push((d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails.text || '').slice(0, 200)); };
  const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : r; };
  await cmd('Runtime.enable');
  const [VW, VH] = (process.argv[5] || '1280x720').split('x').map(Number), MOB = VH < 520; // 4번째 인자 = 화면 크기 (780x360 이면 폰)
  await cmd('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: MOB ? 2 : 1, mobile: MOB }); if (MOB) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await cmd('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
  await sleep(6000);
  await ev(GRAB);
  for (const st of STEPS) {
    await ev(`window.__v8.ev(${JSON.stringify(st.open)})`);
    await sleep(st.wait || 1500);
    const shot = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, st.name + '.png'), Buffer.from(shot.result.data, 'base64'));
    if (st.inject) { const ir = await ev(`(function(){ const R = document.querySelector(${JSON.stringify(st.root)}); const C = (sel, add, rm) => { const e = R.querySelector(sel); if (!e) return 0; const c = e.cloneNode(true); (add || '').split(' ').filter(Boolean).forEach(k => c.classList.add(k)); (rm || '').split(' ').filter(Boolean).forEach(k => c.classList.remove(k)); c.style.display = 'none'; e.parentNode.appendChild(c); return 1; }; ${st.inject}; return 'inj'; })()`); }
    const res = await ev(`JSON.stringify(window.__grab(${JSON.stringify(st.root)}))`);
    if (typeof res !== 'string') { process.stdout.write(st.name + ' 실패 ' + JSON.stringify(res).slice(0, 300) + '\n'); continue; }
    const d = JSON.parse(res);
    fs.writeFileSync(path.join(OUT, st.name + '.json'), JSON.stringify(d, null, 1));
    process.stdout.write(`${st.name}: 규칙 ${d.rules.length} · 키프레임 ${d.kf.length} · html ${d.html.length}자 · ${d.err || ''}\n`);
  }
  process.stdout.write('EX ' + JSON.stringify(EX.slice(0, 5)) + '\n');
  try { sock.close(); } catch (e) {} if (process.platform === 'win32') spawn('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore' }); else ch.kill(); srv.close(); setTimeout(() => process.exit(0), 500);
});
