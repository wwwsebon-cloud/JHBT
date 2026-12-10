// 홍보 사이트 (about/) 시험 — node --test tools/site/test.js
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '../..');

// ── sw.js: /about/ 은 가로채지 않는다 ──
function swFetch() {
  const L = {};
  const self = { addEventListener: (t, f) => { L[t] = f; }, registration: { scope: 'https://jihoobattle.kr/' }, location: { origin: 'https://jihoobattle.kr' }, skipWaiting() {}, clients: { claim() {} } };
  const never = () => new Promise(() => {});
  const ctx = { self, caches: { open: never, match: never, keys: never, delete: never }, fetch: never, URL, Response: { error: () => null }, setTimeout, console };
  vm.runInNewContext(fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8'), ctx);
  return ev => { let n = 0; L.fetch({ request: { url: ev.url, mode: ev.mode, method: 'GET', headers: new Map() }, respondWith() { n++; }, waitUntil() {} }); return n; };
}
test('sw: /about/ 은 respondWith 안 함', () => {
  const f = swFetch();
  assert.equal(f({ url: 'https://jihoobattle.kr/about/dex/fire/', mode: 'navigate' }), 0);
  assert.equal(f({ url: 'https://jihoobattle.kr/about/css/site.css', mode: 'no-cors' }), 0);
  assert.equal(f({ url: 'https://jihoobattle.kr/', mode: 'navigate' }), 1); // 게임은 그대로
});

// ── data.js: 원본 → dex · news ──
const RAW = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixture.json'), 'utf8'));
const data = () => require('./data.js');
test('toDex: 등급 순 정렬', () => { const d = data().toDex(RAW()); assert.equal(d[0].rarity, 'legend'); assert.equal(d[d.length - 1].rarity, 'common'); });
test('toDex: 서사 없으면 null', () => { assert.equal(data().toDex(RAW()).find(c => c.id === 'scale').story, null); });
test('toDex: 태그 정리', () => { const c = data().toDex(RAW()).find(c => c.id === 'fire'); assert.ok(!/<br|<span/.test(c.passive)); assert.ok(c.passive.includes('<b>1.2칸</b>')); assert.ok(!/<span/.test(data().toDex(RAW()).find(c => c.id === 'scale').passive)); });
test('toDex: 그림 경로', () => { for (const c of data().toDex(RAW())) assert.ok(c.pic.startsWith('/icons/pt/'), c.pic); });
test('toDex: 수치 · 도감 설명', () => { const c = data().toDex(RAW()).find(c => c.id === 'fire'); assert.deepEqual(c.stats, { hp: 1255, atk: 95, atkSpeed: 2, range: 4.3, speed: 1.6 }); assert.deepEqual(c.info[0], { t: '일반 공격', d: '대상과 주변의 적에게 피해를 줍니다.' }); assert.equal(c.rarityKo, '일반'); });
test('toNews: 최신순 · vShow', () => { const n = data().toNews(RAW()); assert.equal(n[0].vShow, 'v3.17'); assert.equal(n[1].vShow, 'v3.10'); });
test('toNews: 예전 형식도 sections · label', () => { const n = data().toNews(RAW()); const old = n.find(x => x.v === 'R3.10'); assert.ok(old.sections.length > 0); assert.equal(old.sections[0].label, '추가 패치 (build 12)'); assert.deepEqual(n[0].sections.map(s => s.label), ['신규 지후', '밸런스']); });
test('toDex: 그림 없으면 pic null', () => { const r = RAW(); r.chars[0].portrait = ''; assert.equal(data().toDex(r).find(c => c.id === 'fire').pic, null); });

// ── 공용 CSS: 연출 숨김은 .js-anim 아래에만 (JS 가 안 떠도 다 보이게) ──
test('site.css: 숨김은 js-anim 아래에만', () => {
  const css = fs.readFileSync(path.join(REPO, 'about/css/site.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const sels = [...css.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(s => s.includes('[data-rv'));
  assert.ok(sels.length > 0, 'data-rv 규칙이 없다');
  for (const s of sels) for (const one of s.split(',')) assert.ok(/^\.js-anim\b/.test(one.trim()), one);
});

// ── pages.js: 지후 상세 정적 페이지 ──
const pages = () => require('./pages.js');
const DEX = () => data().toDex(RAW());
test('renderChar: OG', () => { const d = DEX(), c = d.find(x => x.id === 'fire'), h = pages().renderChar(c, d);
  assert.match(h, /<meta property="og:image" content="https:\/\/jihoobattle\.kr\/icons\/pt\//);
  assert.match(h, /<meta property="og:title" content="화염 지후 \| 지후배틀 도감"/);
  assert.match(h, /<meta property="og:url" content="https:\/\/jihoobattle\.kr\/about\/dex\/fire\/"/); });
test('renderChar: 서사 없으면 칸 없음', () => { const d = DEX(), h = pages().renderChar(d.find(x => x.id === 'scale'), d);
  assert.ok(!h.includes('class="story"')); assert.ok(!/undefined|null/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))); });
test('renderChar: 이스케이프', () => { const d = DEX(), c = { ...d[0], name: '<script>x</script> 지후', story: '"따옴표" & <b>굵게</b>' }, h = pages().renderChar(c, d);
  assert.ok(h.includes('&lt;script&gt;x&lt;/script&gt; 지후')); assert.ok(!h.includes('<script>x')); assert.ok(h.includes('&quot;따옴표&quot; &amp;')); });
test('renderChar: 수치 · 설명', () => { const d = DEX(), h = pages().renderChar(d.find(x => x.id === 'fire'), d);
  assert.ok(h.includes('1,255')); assert.ok(h.includes('<b>1.2칸</b>')); assert.ok(h.includes('--jc:#fe0902')); });
test('renderChar: 그림 없으면 자리 표시', () => { const d = DEX(), c = { ...d[0], pic: null }, h = pages().renderChar(c, d);
  assert.ok(h.includes('class="pt none')); assert.ok(!h.includes('og:image')); });
test('renderList: 모든 지후 카드 · 필터 속성', () => { const d = DEX(), h = pages().renderList(d);
  for (const c of d) assert.ok(h.includes(`href="/about/dex/${c.id}/"`), c.id);
  assert.match(h, /data-r="legend"/); assert.match(h, /id="dlQ"/); assert.ok(h.includes('/about/js/dex.js')); });

// ── 홈 · 소식 ──
const NEWS = () => data().toNews(RAW());
test('renderHome: 첫 문구 · 플레이 링크', () => { const h = pages().renderHome(DEX(), NEWS());
  assert.ok(h.includes('>지후배틀이나\u200b해라</h1>')); assert.ok(h.includes('href="https://jihoobattle.kr/"'));
  assert.ok(h.includes('v3.17')); assert.ok(h.includes('/about/js/home.js')); });
test('renderNews: 모든 버전 · 최신만 펼침', () => { const n = NEWS(), h = pages().renderNews(n, DEX());
  for (const x of n) assert.ok(h.includes(x.vShow)); assert.equal((h.match(/<details[^>]* open/g) || []).length, 1);
  assert.ok(h.includes('1440 → 1255')); assert.ok(h.includes('추가 패치 (build 12)')); });

// ── site.js: 연출 준비 중 무엇이 터져도 내용은 보인다 ──
test('site.js: Lenis 가 터지면 js-anim 을 떼고 SITE.anim false', () => {
  const cls = new Set(), win = {}, doc = { documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
  win.matchMedia = () => ({ matches: false });
  win.gsap = { registerPlugin() {}, ticker: { add() {}, lagSmoothing() {} }, utils: { toArray: () => [] }, to() {}, set() {} };
  win.ScrollTrigger = { update() {}, refresh() {} };
  win.Lenis = function () { throw new Error('boom'); };
  const ctx = Object.assign(win, { window: win, document: doc, setTimeout: () => 0, console });
  vm.runInNewContext(fs.readFileSync(path.join(REPO, 'about/js/site.js'), 'utf8'), ctx);
  assert.equal(cls.has('js-anim'), false); assert.equal(win.SITE.anim, false);
});
test('home.js: 히어로 등장과 스크롤 물러남이 같은 요소를 건드리지 않는다', () => {
  const j = fs.readFileSync(path.join(REPO, 'about/js/home.js'), 'utf8'), h = pages().renderHome(DEX(), NEWS());
  assert.ok(h.includes('class="hero-in"')); assert.ok(j.includes("gsap.to('.hero-in'")); assert.ok(!j.includes("'.hero > *'"));
});
test('home.css: 첫 문구는 320px 폰에서도 한 줄에 들어간다 (최소 글자 44px 이하)', () => {
  const m = fs.readFileSync(path.join(REPO, 'about/css/home.css'), 'utf8').match(/\.hero-t \{[^}]*font-size: clamp\((\d+)px, ([\d.]+)vw/);
  assert.ok(m); assert.ok(+m[1] <= 44 && +m[2] * 3.2 * 6.4 <= 300, m && m[0]);
});

// ── PC판 ──
function pcBoot(narrow, reduce, screen, touch = !!screen) { // head 의 판별 스크립트를 가짜 브라우저에서 돌린다 (narrow = 창 폭 767 이하)
  const h = pages().head({ title: 't', desc: 'd', url: 'u' }), m = h.match(/<script id="pcBoot">([\s\S]*?)<\/script>/);
  assert.ok(m, 'pcBoot 스크립트'); const added = [], cls = new Set();
  const doc = { documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c) } }, createElement: t => ({ t }), head: { appendChild: e => added.push(e) }, addEventListener() {} };
  const win = { document: doc, screen, location: { search: '', reload() {} }, matchMedia: s => ({ matches: /reduce/.test(s) ? reduce : /max-width/.test(s) ? narrow : /coarse/.test(s) ? touch : /hover/.test(s) ? !touch : false, addEventListener() {} }) };
  win.window = win; vm.runInNewContext(m[1], win);
  return { cls, added };
}
test('head: PC 든 휴대폰이든 연출판 (html.pc + pc.css · pc.js) · 휴대폰은 세로 배치 html.pcm', () => {
  const r = pcBoot(false, false); assert.ok(r.cls.has('pc')); assert.ok(!r.cls.has('pcm'));
  assert.deepEqual(r.added.map(e => e.href || e.src).sort(), ['/about/css/pc.css', '/about/js/pc.js']);
  const p = pcBoot(false, false, { width: 412, height: 915 }); assert.ok(p.cls.has('pc') && p.cls.has('pcm'), '휴대폰 (가로로 돌려도) = pcm');
  const n = pcBoot(true, false); assert.ok(n.cls.has('pc') && n.cls.has('pcm'), '좁은 창 = pcm');
  const l = pcBoot(false, false, { width: 1280, height: 720 }, false); assert.ok(!l.cls.has('pcm'), '배율 150% 노트북 (마우스) 은 PC 배치');
});
test('head: 움직임 줄이기면 연출 파일을 안 받는다', () => {
  for (const sc of [undefined, { width: 390, height: 844 }]) { const r = pcBoot(false, true, sc); assert.equal(r.cls.size, 0); assert.equal(r.added.length, 0); }
});
const HOME = () => pages().renderHome(DEX(), NEWS());
test('renderHome PC: 휴대폰 칸 · PC 칸 나눔', () => { const h = HOME();
  for (const k of ['gather', 'teaser']) assert.match(h, new RegExp(`class="${k}[^"]*mo-only`));
  for (const k of ['px-float', 'px-type', 'px-river', 'px-battle', 'px-deck']) assert.match(h, new RegExp(`class="${k}[^"]*pc-only`), k);
  assert.ok(h.includes('data-hold')); });
test('renderHome PC: 지후 행렬에 모든 지후 · 세 줄 · 그림은 lazy', () => { const d = DEX(), h = HOME();
  const river = h.slice(h.indexOf('class="px-river'), h.indexOf('class="px-battle'));
  assert.equal((river.match(/class="px-row"/g) || []).length, 3);
  for (const c of d) if (c.pic) assert.ok(river.includes(`/about/dex/${c.id}/`), c.id);
  assert.ok(!/<img(?![^>]*loading="lazy")/.test(river)); });
test('renderHome PC: 전투 10명 · 카드 더미 (앞 그림 · 뒤 서사) — 실제 도감', () => { const h = pages().renderHome(require(path.join(REPO, 'about/data/dex.json')), NEWS());
  const j = JSON.parse(h.match(/<script type="application\/json" id="pbData">([\s\S]*?)<\/script>/)[1]);
  assert.equal(j.length, 10); assert.equal(j.filter(u => u.side === 0).length, 5); for (const u of j) assert.ok(u.name && u.skill && !/</.test(u.skill));
  assert.ok((h.match(/class="pd-card"/g) || []).length >= 8); assert.match(h, /class="pd-b"/); });
test('battle.js: 같은 시드 → 같은 결과 · 한쪽 전멸로 끝남', () => {
  const B = require(path.join(REPO, 'about/js/battle.js'));
  const u = Array.from({ length: 10 }, (_, i) => ({ side: i < 5 ? 0 : 1 }));
  const a = B.battleScript(u, 7), b = B.battleScript(u, 7);
  assert.deepEqual(a, b); assert.ok(a.events.length > 10);
  const hp = u.map(() => 100); for (const e of a.events) hp[e.to] -= e.dmg;
  const alive = s => u.some((x, i) => x.side === s && hp[i] > 0);
  assert.notEqual(alive(0), alive(1)); assert.equal(a.win, alive(0) ? 0 : 1);
});

// ── PC판 리뷰 반영 ──
const PCJS = () => fs.readFileSync(path.join(REPO, 'about/js/pc.js'), 'utf8');
function pcBoot2(q) { // pcBoot 를 matchMedia change · 스크립트 onerror 까지 보는 가짜 브라우저
  const h = pages().head({ title: 't', desc: 'd', url: 'u' }), m = h.match(/<script id="pcBoot">([\s\S]*?)<\/script>/);
  const added = [], cls = new Set(), mq = [], ev = {}, win = { matchMedia: s => { const o = { matches: /reduce/.test(s) ? false : q, addEventListener: (t, f) => mq.push(f) }; return o; }, location: { reload() { win.reloaded = 1; } } };
  const doc = { documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c) } }, createElement: t => ({ t }), head: { appendChild: e => added.push(e) }, addEventListener: (t, f) => { ev[t] = f; } };
  win.document = doc; win.window = win;
  vm.runInNewContext(m[1], win);
  return { cls, added, mq, ev, win };
}
test('pcBoot: 창 폭이 767 을 넘나들면 새로고침 (PC 창만) · pc.js 를 못 받으면 html.pc 를 뗀다 · DOMContentLoaded 를 적어 둔다', () => {
  const r = pcBoot2(false); assert.ok(r.mq.length >= 1); r.mq[0](); assert.equal(r.win.reloaded, 1);
  const s = r.added.find(e => e.src); assert.equal(typeof s.onerror, 'function'); s.onerror(); assert.ok(!r.cls.has('pc'));
  assert.equal(typeof r.ev.DOMContentLoaded, 'function'); r.ev.DOMContentLoaded(); assert.equal(r.win.__pcDcl, 1);
});
test('pc.js: DOMContentLoaded 전에는 시작하지 않는다 (home.js · battle.js 가 아직)', () => {
  const ev = {}, cls = new Set(['pc']), win = { SITE: { anim: true }, gsap: {} };
  const doc = { readyState: 'interactive', documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }, addEventListener: (t, f) => { ev[t] = f; }, querySelector: () => null, querySelectorAll: () => [] };
  Object.assign(win, { window: win, document: doc, innerWidth: 1440, innerHeight: 900, addEventListener() {} });
  vm.runInNewContext(PCJS(), win);
  assert.equal(typeof ev.DOMContentLoaded, 'function', 'DOMContentLoaded 를 기다려야 한다');
});
test('pc.css: 내용을 겹치게 하는 배치는 pc.js 가 시작된 뒤 (html.pcr) 에만', () => {
  const c = fs.readFileSync(path.join(REPO, 'about/css/pc.css'), 'utf8');
  assert.ok(!/html\.pc \.feats? /.test(c), '.feats 배치가 html.pc 에 걸려 있다'); assert.match(c, /html\.pcr \.feat \{/);
});
test('PC 전투: 지후 자리가 HTML 에 있다 (JS 없이도 겹치지 않게)', () => {
  const h = pages().renderHome(require(path.join(REPO, 'about/data/dex.json')), NEWS());
  const u = h.match(/<button type="button" class="pb-u[^>]*>/g); assert.equal(u.length, 10);
  for (const b of u) assert.match(b, /left:[\d.]+%;top:[\d.]+%/);
});
test('pc.js: 행렬은 누르자마자 포인터를 잡지 않는다 (링크 클릭이 살아야) · 히어로 글자 가림막을 연다 · 스킬 말풍선은 위 공간이 없으면 아래로', () => {
  const j = PCJS(), rv = j.slice(j.indexOf('function river'), j.indexOf('function battle'));
  const down = rv.slice(rv.indexOf("addEventListener('pointerdown'"), rv.indexOf("addEventListener('pointermove'"));
  assert.ok(!down.includes('setPointerCapture'));
  assert.match(j, /\.ln[\s\S]{0,80}overflow\s*[:=]\s*'?visible/);
  assert.match(j, /tip\.classList\.toggle\('below'/); assert.match(fs.readFileSync(path.join(REPO, 'about/css/pc.css'), 'utf8'), /\.pb-tip\.below/);
});
test('site.js 안전장치: 숨겨진 칸 (display:none · 크기 0) 의 [data-rv] 때문에 연출을 끄지 않는다', () => {
  const cls = new Set(), win = {}, hid = { getBoundingClientRect: () => ({ top: 0, height: 0, width: 0 }), getClientRects: () => [], parentNode: { children: [] } };
  const doc = { readyState: 'complete', documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [hid] };
  win.matchMedia = () => ({ matches: false }); win.innerHeight = 800; win.getComputedStyle = () => ({ opacity: '0' });
  win.gsap = { registerPlugin() {}, ticker: { add() {}, lagSmoothing() {} }, utils: { toArray: () => [] }, to() {}, set() {} };
  win.ScrollTrigger = { update() {}, refresh() {} };
  Object.assign(win, { window: win, document: doc, setTimeout: f => f(), console });
  vm.runInNewContext(fs.readFileSync(path.join(REPO, 'about/js/site.js'), 'utf8'), win);
  assert.ok(cls.has('js-anim')); assert.equal(win.SITE.anim, true);
});
test('pcBoot: ?pc=0 이면 연출판 끔 (탭 동안 유지) · ?pc=1 이면 다시 켬 (+ FPS)', () => {
  const run = (search, store) => {
    const h = pages().head({ title: 't', desc: 'd', url: 'u' }), m = h.match(/<script id="pcBoot">([\s\S]*?)<\/script>/);
    const cls = new Set(), added = [], ss = store || {};
    const win = { matchMedia: () => ({ matches: false, addEventListener() {} }), location: { search, reload() {} },
      sessionStorage: { getItem: k => (k in ss ? ss[k] : null), setItem: (k, v) => { ss[k] = String(v); }, removeItem: k => { delete ss[k]; } } };
    win.document = { documentElement: { classList: { add: c => cls.add(c), remove: c => cls.delete(c) } }, createElement: t => ({ t }), head: { appendChild: e => added.push(e) }, addEventListener() {} };
    win.window = win; vm.runInNewContext(m[1], win); return { cls, added, ss };
  };
  const a = run('?pc=1'); assert.ok(a.cls.has('pc')); assert.equal(a.added.length, 2); assert.equal(a.ss.pcF, '1');
  const b = run('', a.ss); assert.ok(b.cls.has('pc'), '다음 페이지도 유지');
  const c = run('?pc=0', a.ss); assert.ok(!c.cls.has('pc')); assert.ok(!run('', c.ss).cls.has('pc'), '끈 것도 유지');
  assert.ok(run('?pc=1', c.ss).cls.has('pc')); assert.ok(run('').cls.has('pc'), '아무것도 없으면 켜짐');
});
test('render404: 검색 제외 · 404 · 홈 / 도감 / 플레이 · 길 잃은 지후 후보 (그림 있는 지후만)', () => {
  const h = pages().render404(DEX());
  assert.ok(h.includes('name="robots" content="noindex"')); assert.ok(h.includes('404'));
  for (const href of ['href="/about/"', 'href="/about/dex/"', 'href="https://jihoobattle.kr/"']) assert.ok(h.includes(href), href);
  const m = h.match(/<script type="application\/json" id="nfData">([\s\S]*?)<\/script>/); assert.ok(m, '후보 JSON');
  const L = JSON.parse(m[1]); assert.ok(L.length >= 1); assert.ok(L.every(c => c.pic && c.name && c.id));
});
test('문구 (2026-12-10 사용자): 겜하기 · 엄 줴줴이야 · 국가공인지후도감 · 개발사 · 마리 · 야차 · 실존 인물 · 장담', () => {
  const h = pages().renderHome(DEX(), NEWS()), d = DEX();
  for (const t of ['>겜하기</a>', '>엄 줴줴이야</a>', '>국가공인지후도감</a>', 'SebonStudio', 'Solyening', '프롬프트만 AI에게', '일러스트부터 캐릭터 능력치 구상, 밸런스 전부 수제작',
    `지후 <span>${d.length}</span>마리`, '끌어서 던지슈', '>야차<', '실제 인게임과 상이합니다.', '지후는 실존 인물입니다', `총 ${d.length}종의 쌈@뽕한 지후들`, '그냥 냅둬도', '잘 돌아감',
    '오직 JavaScript만 써서', '뭐라고?', '그건 님 실력이다.', '몰려오는 한철이를 막아야한다', '이런애들이있습니다', '제작자가 장담합니다.', '1분만에'])
    assert.ok(h.includes(t), t);
  for (const t of ['지금 플레이', '도감 보기', '다 다르게', '>플레이<', 'BATTLE', '라운드마다 토큰']) assert.ok(!h.includes(t), '남은 옛 문구: ' + t);
  assert.ok(pages().render404(d).includes('>엄 줴줴이야</a>'));
  const pc = fs.readFileSync(path.join(REPO, 'about/js/pc.js'), 'utf8'); assert.ok(pc.includes("'스따뜨'") && pc.includes("'이겼다'"));
});
