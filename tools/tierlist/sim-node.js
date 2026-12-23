// 크롬 없이 Node 에서 게임 엔진만 돌린다 (2026-12-07 · 티어표 ⑥)
// index.html 의 게임 스크립트 (가장 큰 <script>) 를 vm 안에서 가짜 DOM 과 함께 실행 → window.__rejhbt.ev 로 tlgMatch · tlgFight 를 부른다.
// 가짜 DOM: 어떤 속성을 읽어도 · 불러도 자기 자신을 돌려주는 「흡수」 객체 (화면은 그리지 않는다 · 시뮬은 S.fast 라 거의 안 건드린다).
// 타이머: setTimeout · setInterval · requestAnimationFrame 은 아무것도 하지 않는다 (부팅 · 로비 갱신 · 그리기 루프가 안 돈다 = 가볍다).
//
//   const { simOpen } = require('./sim-node.js'); const g = simOpen(); g.ev('tlgMatch([...], [...], 1)'); g.errors
//   명령줄: node tools/tierlist/sim-node.js            (켜지는지 · 걸린 시간)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), zlib = require('zlib');
const REPO = path.resolve(__dirname, '../..');

let SRC = null, HERE = false;
const NODE = {}, PERF = globalThis.performance, OUT = console.log.bind(console); /* 게임에 내준 전역의 원래 Node 것 (setTimeout · console …) */
function gameSource(file) { // 가장 큰 <script> (게임) · 파일 시각이 같으면 다시 읽지 않는다
  const f = file || path.join(REPO, 'index.html'), st = fs.statSync(f);
  if (SRC && SRC.f === f && SRC.m === st.mtimeMs) return SRC.code;
  const html = fs.readFileSync(f, 'utf8'); let best = '';
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) if (m[1].length > best.length) best = m[1];
  SRC = { f, m: st.mtimeMs, code: best, script: new vm.Script(best, { filename: 'index.html#game' }) };
  return best;
}

function makeStub(top) { // 흡수 객체: 읽기 · 부르기 · new · 쓰기 모두 받아 준다 · top = 부모가 없는 맨 위 (parentNode 를 따라 올라가는 반복이 끝나게)
  const fn = function () {};
  const P = new Proxy(fn, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return h => (h === 'number' ? 0 : '');
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined; /* await 가 멈추지 않게 */
      if (k === 'length' || k === 'width' || k === 'height' || k === 'clientWidth' || k === 'clientHeight' || k === 'offsetWidth' || k === 'offsetHeight' || k === 'scrollTop' || k === 'scrollLeft' || k === 'scrollHeight' || k === 'childElementCount') return 0;
      if (k === 'toString' || k === 'valueOf') return () => '';
      if (k === 'textContent' || k === 'innerHTML' || k === 'innerText' || k === 'value' || k === 'className' || k === 'id' || k === 'tagName' || k === 'src' || k === 'href') return '';
      if (k === 'dataset') { if (!t.__dataset) t.__dataset = {}; return t.__dataset; }
      if (k === 'style') { if (!t.__style) t.__style = { setProperty() {}, getPropertyValue: () => '', removeProperty: () => '', cssText: '' }; return t.__style; }
      if (k === 'children' || k === 'childNodes') { if (!t.__kids) t.__kids = new Proxy([], { get: (a, i) => (typeof i === 'string' && /^\d+$/.test(i) ? (a[i] || (a[i] = makeStub())) : a[i]) }); return t.__kids; } /* 길이 0 · 번호로 읽으면 빈 요소 */
      if (k === 'parentNode' || k === 'parentElement') { if (top) return null; if (!t.__par) t.__par = makeStub(true); return t.__par; }
      if (k === 'firstChild' || k === 'lastChild' || k === 'nextSibling' || k === 'previousSibling' || k === 'firstElementChild' || k === 'lastElementChild' || k === 'nextElementSibling' || k === 'previousElementSibling' || k === 'offsetParent') return null;
      if (k === 'getBoundingClientRect') return () => ({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return () => [];
      if (k === 'querySelector' || k === 'closest') return () => makeStub(); /* 화면 코드가 있다고 믿고 쓴다 */
      if (k === 'contains' || k === 'matches' || k === 'hasAttribute' || k === 'hasChildNodes') return () => false;
      if (k === 'getAttribute') return () => null;
      if (k === 'isConnected' || k === 'hidden' || k === 'checked' || k === 'disabled') return k in t ? t[k] : false; /* 화면에 없는 요소 (그리기 코드가 일찍 돌아간다) */
      if (k === 'classList') return CL;
      if (k === 'getContext') return () => P;
      if (k === 'measureText') return () => ({ width: 0 });
      if (k === 'getImageData' || k === 'createImageData') return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
      if (k in t) return t[k];
      return P;
    },
    set(t, k, v) { if (k === '__kids' || k === '__par' || k === '__dataset' || k === '__style' || k === 'hidden' || k === 'checked' || k === 'disabled') t[k] = v; return true; },
    has() { return true; },
    apply() { return P; },
    construct() { return P; },
    deleteProperty() { return true; },
  });
  const CL = { add() {}, remove() {}, toggle() { return false; }, contains() { return false; }, replace() {} };
  return P;
}

function makeStore() { const m = new Map(); return { getItem: k => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; }

function simOpen(o = {}) {
  const t0 = Date.now(), errors = [], stub = makeStub();
  const noop = () => 0;
  const elFor = () => makeStub(); /* 요소마다 따로 (style · dataset 이 섞이지 않게) */
  const document = new Proxy({
    getElementById: elFor, querySelector: elFor, querySelectorAll: () => [], getElementsByClassName: () => [], getElementsByTagName: () => [],
    createElement: elFor, createElementNS: elFor, createTextNode: elFor, createDocumentFragment: elFor, addEventListener: noop, removeEventListener: noop,
    body: makeStub(), head: makeStub(), documentElement: makeStub(), readyState: 'complete', visibilityState: 'visible', hidden: false, cookie: '', title: '', fonts: { ready: Promise.resolve(), load: () => Promise.resolve([]), add() {}, check: () => true },
    hasFocus: () => true, elementFromPoint: () => null, execCommand: () => false, activeElement: null,
  }, { get(t, k) { return k in t ? t[k] : stub[k]; }, set(t, k, v) { t[k] = v; return true; } });
  const location = { href: 'http://127.0.0.1/index.html?ai=1&sim=1', hostname: '127.0.0.1', host: '127.0.0.1', origin: 'http://127.0.0.1', protocol: 'http:', pathname: '/index.html', search: '?ai=1&sim=1', hash: '', port: '', reload: noop, replace: noop, assign: noop };
  const log = (...a) => { if (o.verbose) OUT('[game]', ...a); };
  let ctx = {
    console: { log, info: log, debug: log, warn: log, error: (...a) => { errors.push(a.map(String).join(' ').slice(0, 400)); }, table: noop, time: noop, timeEnd: noop, trace: noop, group: noop, groupEnd: noop },
    document, location, navigator: { userAgent: 'node-sim', language: 'ko-KR', languages: ['ko-KR'], platform: 'Win32', onLine: false, hardwareConcurrency: 4, maxTouchPoints: 0, vibrate: () => false, clipboard: { writeText: () => Promise.resolve() }, serviceWorker: undefined, storage: undefined, sendBeacon: () => false },
    localStorage: makeStore(), sessionStorage: makeStore(),
    setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop, requestAnimationFrame: noop, cancelAnimationFrame: noop, requestIdleCallback: noop, cancelIdleCallback: noop, queueMicrotask: f => Promise.resolve().then(f),
    performance: { now: () => PERF.now(), mark: noop, measure: noop, getEntriesByType: () => [], memory: undefined },
    fetch: () => Promise.reject(new Error('sim: 네트워크 없음')), XMLHttpRequest: function () { return stub; }, WebSocket: function () { return stub; }, EventSource: function () { return stub; },
    Image: function () { return makeStub(); }, Audio: function () { return makeStub(); }, AudioContext: undefined, webkitAudioContext: undefined, OffscreenCanvas: undefined, Worker: undefined, BroadcastChannel: undefined, Notification: undefined, PushManager: undefined,
    MutationObserver: function () { return { observe: noop, disconnect: noop, takeRecords: () => [] }; }, ResizeObserver: function () { return { observe: noop, unobserve: noop, disconnect: noop }; }, IntersectionObserver: function () { return { observe: noop, unobserve: noop, disconnect: noop }; },
    matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop }), getComputedStyle: () => new Proxy({}, { get: (t, k) => (k === 'getPropertyValue' ? () => '' : '') }),
    addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true, postMessage: noop, open: () => null, close: noop, alert: noop, confirm: () => false, prompt: () => null, scrollTo: noop, focus: noop, blur: noop,
    innerWidth: 1280, innerHeight: 720, outerWidth: 1280, outerHeight: 720, devicePixelRatio: 1, screen: { width: 1280, height: 720, orientation: { type: 'landscape-primary', angle: 0, addEventListener: noop } }, visualViewport: null, history: { pushState: noop, replaceState: noop, back: noop, state: null, length: 1 },
    CSS: { supports: () => false, escape: s => String(s) }, Event: function (t) { this.type = t; }, CustomEvent: function (t, d) { this.type = t; this.detail = d && d.detail; }, KeyboardEvent: function () {}, MouseEvent: function () {}, PointerEvent: function () {}, TouchEvent: undefined, HTMLElement: function () {}, Element: function () {}, Node: function () {}, DOMParser: function () { return { parseFromString: () => makeStub() }; }, FileReader: function () { return stub; }, Blob: globalThis.Blob, File: globalThis.File, FormData: function () { return stub; },
    URL: globalThis.URL, URLSearchParams, TextEncoder, TextDecoder, atob, btoa, structuredClone, crypto: crypto.webcrypto, Intl, WebAssembly,
    CompressionStream: globalThis.CompressionStream, DecompressionStream: globalThis.DecompressionStream, Response: globalThis.Response, Request: globalThis.Request, Headers: globalThis.Headers, AbortController, ReadableStream: globalThis.ReadableStream,
    indexedDB: undefined, caches: undefined, speechSynthesis: undefined,
    DOMMatrix: function () { const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, m11: 1, m12: 0, m13: 0, m14: 0, m21: 0, m22: 1, m23: 0, m24: 0, m31: 0, m32: 0, m33: 1, m34: 0, m41: 0, m42: 0, m43: 0, m44: 1, is2D: true, isIdentity: true };
      m.multiply = m.inverse = m.translate = m.scale = m.rotate = () => m; m.transformPoint = p => ({ x: (p && p.x) || 0, y: (p && p.y) || 0, z: (p && p.z) || 0, w: 1 }); return m; }, /* 카메라 (화면 좌표) · 시뮬에는 쓰이지 않는다 */
  };
  gameSource(o.file); let fatal = null, W;
  if (o.vm) { /* 격리 공간: 한 프로세스에 여럿 · 대신 전역 이름 (Math …) 찾기가 느려 약 2배 느리다 */
    ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx; ctx.top = ctx; ctx.parent = ctx; ctx.frames = ctx; vm.createContext(ctx); W = ctx;
    try { SRC.script.runInContext(ctx); } catch (e) { fatal = String(e && e.stack || e).slice(0, 1200); }
  } else { /* 기본: 이 프로세스의 전역에 그대로 (프로세스마다 게임 하나 · 빠르다) · 타이머 · console 은 바꿔 끼우니 원래 것은 NODE 에 */
    if (HERE) throw new Error('sim-node: 이 프로세스에는 이미 게임이 있어요 (vm: true 로 여세요)');
    HERE = true; W = globalThis;
    for (const k of Object.keys(ctx)) { if (!(k in NODE) && k in globalThis) NODE[k] = globalThis[k]; Object.defineProperty(globalThis, k, { value: ctx[k], writable: true, configurable: true, enumerable: true }); }
    for (const k of ['window', 'self', 'top', 'parent', 'frames']) Object.defineProperty(globalThis, k, { value: globalThis, writable: true, configurable: true });
    try { vm.runInThisContext(SRC.code, { filename: 'index.html#game' }); } catch (e) { fatal = String(e && e.stack || e).slice(0, 1200); }
  }
  const H = W.__rejhbt; ctx = W; if (process.env.JHBT_ENG && H && H.ev) try { H.ev('ENG.v = ' + (+process.env.JHBT_ENG === 2 ? 2 : 1)); } catch (e) {} /* 전투 엔진 고르기: JHBT_ENG=2 (티어표 · 봇 리그도) */
  const g = { ok: !!(H && H.ev), fatal, errors, loadMs: Date.now() - t0, ctx,
    ev: code => H.ev(code), // 게임 안에서 실행 (S · CHARS · tlgMatch … 그대로)
  };
  return g;
}

module.exports = { simOpen, gameSource, NODE };

if (require.main === module) {
  const out = console.log.bind(console), g = simOpen({ verbose: process.argv.includes('-v'), vm: process.argv.includes('--vm') });
  out(JSON.stringify({ ok: g.ok, loadMs: g.loadMs, fatal: g.fatal, errors: g.errors.slice(0, 8) }));
}
