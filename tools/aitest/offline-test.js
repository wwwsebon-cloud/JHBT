// 배포판 (index.html 을 g-<해시> 로 나눈 모양 · tools/site/split.py) 의 오프라인 시험 — node tools/aitest/offline-test.js <full|first|update|many>
//   full 다 받은 뒤 · first 첫 접속에서 받는 도중에 끊김 (페이지가 저장돼 있으면 반드시 켜져야 한다) · update 새 버전을 받다가 끊김 (지난 버전으로 켜져야 한다) · many 업데이트를 여섯 번 한 뒤
//   하나에 20 ~ 50초 · 서로 독립 (동시에) · 바깥 주소는 막는다 · SW=<파일> 이면 그 서비스 워커로
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', M = process.argv[2] || 'full', sleep = ms => new Promise(r => setTimeout(r, ms));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jhbt-off-')), SITE = {}, MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', webmanifest: 'application/manifest+json', mp3: 'audio/mpeg' };
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), BIG = Math.max(...[...SRC.matchAll(/<script>/g)].map(m => [SRC.indexOf('</script>', m.index) - m.index, m.index]).sort((a, b) => b[0] - a[0])[0].slice(1));
function build(n) { /* n 번째 배포: 게임 코드만 바뀐 새 build */
  const d = path.join(TMP, 'v' + n); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'index.html'), (SRC.slice(0, BIG + 8) + `window.__V = ${n};\n` + SRC.slice(BIG + 8)).replace('<head>', `<head><meta name="t-v" content="${n}">`));
  for (const py of ['python3', 'python']) try { execFileSync(py, [path.join(ROOT, 'tools/site/split.py'), d], { stdio: 'pipe' }); break; } catch (e) { if (py === 'python') throw e; }
  SITE[n] = Object.fromEntries(fs.readdirSync(d).map(f => ['/' + f, fs.readFileSync(path.join(d, f))])); SITE[n]['/'] = SITE[n]['/index.html']; }
let live = 1, hang = () => false; const socks = new Set();
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); if (hang(p)) return; /* 응답 없음 = 받는 도중 */
  let b = SITE[live][p]; if (!b && p === '/sw.js' && process.env.SW) b = fs.readFileSync(process.env.SW); if (!b) { const f = path.join(ROOT, p); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) b = fs.readFileSync(f); }
  r.writeHead(b ? 200 : 404, { 'content-type': MIME[p === '/' ? 'html' : p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b || ''); }).on('connection', s => { socks.add(s); s.on('close', () => socks.delete(s)); });
const up = () => new Promise(r => srv.listen(PORT, '127.0.0.1', () => { PORT = srv.address().port; r(); })), down = () => new Promise(r => { srv.close(r); for (const s of socks) s.destroy(); }); let PORT = 0;
(async () => {
  build(1); await up(); const DP = 20000 + process.pid % 20000;
  const ch = spawn(CHROME, ['--headless=new', '--no-sandbox', '--mute-audio', '--disable-gpu', '--no-first-run', '--disable-component-update', '--disable-background-networking', '--window-size=412,915', '--remote-debugging-port=' + DP, '--user-data-dir=' + path.join(TMP, 'p'), '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
  let bad = 0; const ok = (c, n, x) => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x)); };
  try {
    let tabs; for (let i = 0; i < 60 && !tabs; i++) try { tabs = await (await fetch(`http://127.0.0.1:${DP}/json`)).json(); } catch (e) { await sleep(200); }
    const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
    let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d.result || {}); delete pend[d.id]; } };
    const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); }), ev = async e => ((await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result || {}).value;
    const until = async (e, ms = 20000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await ev(e); if (v) return v; await sleep(150); } return v; };
    await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('rejhbt-sfx-vol','0'); localStorage.setItem('rejhbt-bgm-vol','0'); localStorage.setItem('rejhbt-ob','1'); } catch (e) {}" });
    const go = async () => { await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: `http://localhost:${PORT}/` }); };
    const TAP = "(() => { if (document.readyState !== 'complete' || !window.__b4up) return false; window.__slow = false; const b = document.getElementById('boot'); if (b && b.classList.contains('ready')) b.click(); return !b; })()";
    /* 저장된 페이지 (v) 와 그 페이지가 쓰는 나눈 파일 가운데 없는 것 (miss) · 나눈 파일 수 (g) */
    const ST = "(async () => { let t = null, g = []; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p.startsWith('/g-')) g.push(p.slice(1)); if (p === '/' && !t) t = await (await c.match(r)).text(); } } return { v: t ? +(t.match(/t-v\" content=\"(\\d+)/) || [])[1] : 0, miss: t ? [...new Set(t.match(/g-[0-9a-f]{12}\\.(?:js|css)/g))].filter(x => !g.includes(x)) : [], g: g.length }; })()";
    const off = async name => { const st = await ev(ST); await down(); await sleep(300); await go(); const v = await until('window.__b4up ? (window.__V || -1) : 0', 12000); return { ...st, boot: v || 0, msg: v ? '' : await ev("(document.getElementById('bootMsg') || {}).textContent || document.title") }; };
    const settle = v => until(`(async () => { const s = await ${ST}; return s.v === ${v} && !s.miss.length; })()`, 25000);
    if (M === 'first') { /* 첫 접속: 로비까지 온 뒤 작은 파일을 받는 도중에 끊긴다 */
      await go(); await until(TAP, 25000); hang = p => p.startsWith('/icons/fx/'); await until(`(async () => (await ${ST}).v)()`, 15000); await sleep(2500); const r = await off(); ok(r.boot === 1, '받는 도중에 끊겨도 저장된 게임으로 켜진다', r); }
    else { await go(); await until(TAP, 25000); await settle(1);
      if (M === 'full') { await until("(async () => (await (await caches.open((await caches.keys()).find(k => /core/.test(k)))).keys()).length > 800)()", 30000); const r = await off(); ok(r.boot === 1 && !r.miss.length, '다 받은 뒤 오프라인으로 켜진다', r); await until(TAP, 12000); await sleep(2500); ok(await ev("document.body.classList.contains('off-mode') || !!document.getElementById('gtOff')"), '오프라인 모드로 들어간다'); }
      if (M === 'update') { build(2); live = 2; hang = p => p.endsWith('.js') && p.startsWith('/g-'); await go(); await sleep(4000); const r = await off(); ok(r.boot === 1, '새 버전을 받다가 끊기면 지난 버전으로 켜진다', r); }
      if (M === 'many') { const miss = []; for (let n = 2; n <= 7; n++) { build(n); live = n; await go(); await until(`window.__V === ${n} && window.__b4up`, 20000); await sleep(1500); const s = await ev(ST); if (s.v !== n || s.miss.length) miss.push([n, s.v, s.miss]); } ok(!miss.length, '업데이트할 때마다 필요한 파일이 다 남아 있다', miss); const r = await off(); ok(r.boot === 7 && r.g <= 10, '여섯 번 업데이트한 뒤 오프라인', r); } }
    ws.close();
  } finally { ch.kill(); srv.close(); await sleep(400); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} }
  console.log(M, bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(M, '실패', String(e.stack).slice(0, 400)); process.exit(1); });
