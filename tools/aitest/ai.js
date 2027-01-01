// AI 브라우저 시험 도구 (잠수함 · R3.9) — 서버를 따로 켜지 않는다: 저장소를 직접 띄우고 헤드리스 크롬 (소리 끔 · 바깥 주소 차단 · 새 프로필) 으로
// index.html?ai=1 을 연다 → 게임의 AI 시험 모드가 인트로 · 로그인 · 서버 · 시작 팝업 없이 바로 로비를 띄우면 (window.__aiReady) 그때부터 시험한다.
//
// 명령줄 (결과는 JSON 한 줄):
//   node tools/aitest/ai.js                                   첫 로딩만 (걸린 시간 · 오류)
//   node tools/aitest/ai.js --js "S.phase"                    게임 안에서 코드 실행 (전역 S · profile · CHARS … 를 그대로 쓴다 · Promise 면 기다린다)
//   node tools/aitest/ai.js --file t.js                       파일의 코드를 실행 (마지막 식의 값이 결과)
//   node tools/aitest/ai.js --q "bench=4&ids=satj,blessj" --wait 4000 --shot <scratchpad>/a.png
//   옵션: --size 1280x720 (기본) · --wait <ms> (실행 뒤 기다림) · --shot <png 경로> (저장소 밖에!) · --keep (크롬을 닫지 않음 · 디버그)
//
// 모듈:
//   const { aiOpen } = require('./tools/aitest/ai.js');
//   const g = await aiOpen({ q: '', size: '1280x720' });   // 로비 준비까지 기다린다
//   await g.js('df2Start()'); await g.sleep(2000); await g.tap('#blsBtn'); await g.shot(path); console.log(g.errors); g.close();
//   g.tap(선택자) 는 진짜 마우스로 누른다 (가려져 있으면 무엇이 가렸는지 돌려준다) · g.click(선택자) 는 el.click()
//   g.until("S.phase === 'combat'") 게임 안 식이 참이 될 때까지 · g.start() 로비 「전투 시작」 → 인트로 → 배치 단계까지
'use strict';
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path'), os = require('os'), { spawn, spawnSync, execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '../..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };

// 크롬 뒷정리 (2026-12-07): ch.kill() 은 맨 위 크롬만 끄고 렌더러 · GPU 자식은 남았다 → 시험을 여러 번 하면 40개 넘게 쌓여 메모리를 다 먹었다.
// 그래서: 끌 때는 자식까지 통째로 (taskkill /T) · 이 node 가 끝날 때 (오류 · Ctrl+C 포함) 연 크롬을 모두 · 처음 열 때 주인 node 가 죽은 jhbt-ai 크롬을 치운다.
const LIVE = new Set();
function killTree(ch) { if (!ch || ch.__dead) return; ch.__dead = true; LIVE.delete(ch); try { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); else process.kill(-ch.pid, 'SIGKILL'); } catch (e) { try { ch.kill('SIGKILL'); } catch (e2) {} } }
let hooked = false;
function hookExit() { if (hooked) return; hooked = true; const all = () => { for (const ch of [...LIVE]) killTree(ch); };
  process.on('exit', all); for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(sig, () => { all(); process.exit(130); });
  process.on('uncaughtException', e => { all(); console.error(e); process.exit(1); }); }
let swept = false;
function sweepOrphans() { // 프로필 이름 jhbt-ai-<node pid>-… → 그 node 가 없으면 그 크롬은 주인이 없다
  if (swept || process.platform !== 'win32') return; swept = true;
  try { const out = execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -like '*jhbt-ai-*' } | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"], { encoding: 'utf8', windowsHide: true, timeout: 20000 });
    const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return false; } }; let n = 0;
    for (const line of out.split(/\r?\n/)) { const m = line.match(/^(\d+) .*jhbt-ai-(\d+)-/); const old = !m && line.match(/^(\d+) .*jhbt-ai-\d+-\d{13}/); /* 예전 이름 (주인 표시 없음) 도 치운다 */
      const pid = m ? +m[1] : old ? +old[1] : 0; if (!pid) continue; if (m && +m[2] === process.pid) continue; if (m && alive(+m[2])) continue; try { process.kill(pid); n++; } catch (e) {} }
    if (n) console.error(`  주인 없는 시험 크롬 ${n}개를 정리했어요`);
    for (const d of fs.readdirSync(os.tmpdir())) if (/^jhbt-ai-/.test(d)) { const m = d.match(/^jhbt-ai-(\d+)-\d+-\d+$/); if (m && (+m[1] === process.pid || alive(+m[1]))) continue; try { fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true }); } catch (e) {} }
  } catch (e) {} }

function freePort() { return new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); }); }
function serve() { // 저장소 정적 서버 (127.0.0.1 · 빈 포트)
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = p === '/index.html' && process.env.JHBT_PAGE ? path.join(REPO, path.relative(REPO, process.env.JHBT_PAGE)) : path.join(REPO, p); /* JHBT_PAGE = 견줘 볼 다른 판의 index.html */ if (!f.startsWith(REPO) && !process.env.JHBT_PAGE) { res.writeHead(403); return res.end(); }
    fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function aiOpen(o = {}) { if (process.env.JHBT_ENG) o = Object.assign({}, o, { q: (o.q ? o.q + '&' : '') + 'eng=' + process.env.JHBT_ENG }); /* 전투 엔진 고르기: JHBT_ENG=2 */
  const [W, H] = String(o.size || '1280x720').split('x').map(Number), t0 = Date.now();
  const srv = await serve(), port = srv.address().port, dbg = await freePort();
  sweepOrphans(); hookExit();
  const dir = path.join(os.tmpdir(), 'jhbt-ai-' + process.pid + '-' + dbg + '-' + Date.now()); /* 주인 node pid 를 이름에 (sweepOrphans) */
  const ch = spawn(CHROME, ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--window-size=' + W + ',' + H, '--remote-debugging-port=' + dbg, '--user-data-dir=' + dir,
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1' + (o.fonts ? ', EXCLUDE fonts.googleapis.com, EXCLUDE fonts.gstatic.com' : '') + (o.hosts || []).map(h => ', EXCLUDE ' + h).join('') /* hosts: 올라간 사이트를 볼 때 그 주소만 연다 (Firebase 는 막힌 채) */ /* fonts: 글꼴만 받는다 (모양을 볼 때) */].concat(o.lite ? ['--disable-gpu', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--blink-settings=imagesEnabled=false'] : [], ['about:blank']), { stdio: 'ignore', windowsHide: true }); /* lite: 시뮬 일꾼 (그림 · GPU 없음) */
  LIVE.add(ch); if (o.low) try { os.setPriority(ch.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {} /* low: 다른 프로그램이 먼저 (자식은 우선순위를 물려받는다) */
  let tabs; for (let i = 0; i < 200 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); } catch (e) { await sleep(250); } }
  if (!tabs) { killTree(ch); srv.close(); throw new Error('크롬을 열지 못했어요 (CHROME 경로: ' + CHROME + ')'); }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = {}, errors = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; return; }
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; errors.push(((x.exception && x.exception.description) || x.text || '').slice(0, 400)); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value != null ? a.value : a.description).join(' ').slice(0, 400)); };
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const raw = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); const x = r.result || {}; if (x.exceptionDetails) throw new Error((x.exceptionDetails.exception && x.exceptionDetails.exception.description) || x.exceptionDetails.text); return x.result ? x.result.value : undefined; };
  await send('Page.enable'); await send('Runtime.enable'); if (o.pre) await send('Page.addScriptToEvaluateOnNewDocument', { source: o.pre }); /* pre: 페이지보다 먼저 넣는 코드 (rec.js 의 가짜 시계) */
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: o.mob ? 2 : 1, mobile: !!o.mob || W < 768 }); if (o.mob) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); /* mob: 손가락 기기 (pointer:coarse · 폰 배치 u3Mob) */
  const url = `http://127.0.0.1:${port}/index.html?ai=1${o.q ? '&' + String(o.q).replace(/^[?&]/, '') : ''}`;
  await send('Page.navigate', { url });
  let ok = false; for (let i = 0; i < 120 && !ok; i++) { await sleep(250); try { ok = await raw('window.__aiReady === true'); } catch (e) {} }
  const g = {
    url, errors, ready: ok, loadMs: Date.now() - t0, send, sleep,
    js: code => raw(`(async () => window.__rejhbt.ev(${JSON.stringify(String(code))}))()`), // 게임 안에서 실행 (마지막 식의 값)
    page: raw, // 페이지 전역에서 실행 (게임 let 변수는 안 보인다)
    async until(code, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (await g.js(code)) return true; } catch (e) {} await sleep(200); } return false; }, // 게임 안 식이 참이 될 때까지 (예: "S.phase === 'deploy'")
    async start() { const r = await raw(`(() => { const b = document.querySelector('.u5-go, .u4-go'); if (!b) { if (!document.querySelector('#ui2 > .pcw, #ui2 > .pt')) return false; window.__rejhbt.ev('newMatch()'); return true; } b.click(); return true; })()`); return r && g.until("S.phase === 'deploy' || S.phase === 'combat'", 20000); }, // 로비 「전투 시작」 → 배치 단계까지 (인트로를 기다린다)
    click: sel => raw(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return 'none'; e.click(); return 'ok'; })()`),
    async tap(sel) { // 진짜 마우스: 가운데를 누른다 · 다른 요소가 덮고 있으면 그 이름을 돌려준다
      const r = await raw(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, t = document.elementFromPoint(x, y); return { x, y, hit: !!t && (t === e || e.contains(t)), top: t ? (t.id ? '#' + t.id : t.tagName.toLowerCase()) + (t.className && typeof t.className === 'string' ? '.' + t.className.trim().split(/\\s+/).join('.') : '') : null }; })()`);
      if (!r) return { ok: false, why: 'none' }; if (!r.hit) return { ok: false, why: 'covered', by: r.top };
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
      return { ok: true };
    },
    async clip(file, x, y, w, h) { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width: w, height: h, scale: 1 } }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); return file; }, // 페이지 좌표의 한 칸만 (화면 밖도) · pn-shot.js
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); const f = path.resolve(file || path.join(os.tmpdir(), 'jhbt-ai-' + Date.now() + '.png')); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); return f; },
    close() { try { ws.close(); } catch (e) {} killTree(ch); srv.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }, 1500); },
  };
  return g;
}

if (require.main === module) (async () => {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? (a[i + 1] && !a[i + 1].startsWith('--') ? a[i + 1] : true) : null; };
  const out = {}; let g;
  try {
    g = await aiOpen({ q: opt('q') || '', size: opt('size') || '1280x720' });
    Object.assign(out, { ready: g.ready, loadMs: g.loadMs });
    const code = opt('file') ? fs.readFileSync(opt('file'), 'utf8') : opt('js');
    if (code && g.ready) { try { out.result = await g.js(code); } catch (e) { out.jsError = String(e.message || e).slice(0, 600); } }
    if (opt('wait')) await sleep(+opt('wait'));
    if (opt('shot')) out.shot = await g.shot(opt('shot') === true ? null : opt('shot'));
    out.errors = [...new Set(g.errors)].slice(0, 12); out.errorCount = g.errors.length;
  } catch (e) { out.fatal = String(e.message || e); }
  console.log(JSON.stringify(out));
  if (g && !opt('keep')) g.close();
  process.exit(out.fatal || !out.ready ? 1 : 0);
})();

module.exports = { aiOpen };
