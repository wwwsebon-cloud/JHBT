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
  assert.match(h, />지후배틀 해라</); assert.ok(!h.includes('지후배틀 해라.')); assert.ok(h.includes('href="https://jihoobattle.kr/"'));
  assert.ok(h.includes('v3.17')); assert.ok(h.includes('/about/js/home.js')); });
test('renderNews: 모든 버전 · 최신만 펼침', () => { const n = NEWS(), h = pages().renderNews(n, DEX());
  for (const x of n) assert.ok(h.includes(x.vShow)); assert.equal((h.match(/<details[^>]* open/g) || []).length, 1);
  assert.ok(h.includes('1440 → 1255')); assert.ok(h.includes('추가 패치 (build 12)')); });
