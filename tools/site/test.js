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
