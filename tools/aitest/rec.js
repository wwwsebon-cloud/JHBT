// 전투 연출 녹화 (가짜 시계) — 느린 헤드리스에서도 한 프레임도 빠뜨리지 않고 60 / 30 fps 로 뽑는다.
// 페이지의 performance.now · Date · rAF · setTimeout · setInterval · CSS / WAAPI 움직임을 모두 우리가 한 칸씩 돌린다.
//   const { recOpen } = require('./tools/aitest/rec.js');
//   const g = await recOpen({ size: '1280x720' });  // aiOpen 과 같다 (평소에는 진짜 시계)
//   await g.freeze();                                // 여기부터 가짜 시계
//   await g.film('<폴더>', { sec: 3, fps: 30, at: { 0.2: 'ultTap(…)' } });  // 0001.jpg … · at: 그 순간에 실행할 게임 코드
//   g.thaw() · g.step(ms, n)
'use strict';
const fs = require('fs'), path = require('path'), { aiOpen } = require('./ai.js');
const PRE = `(() => { if (window.__vt) return; const RN = performance.now.bind(performance), RD = Date, RR = window.requestAnimationFrame.bind(window), RC = window.cancelAnimationFrame.bind(window), ST = window.setTimeout.bind(window), CT = window.clearTimeout.bind(window);
  const V = window.__vt = { on: false, now: 0, base: 0, d0: RD.now(), r0: RN(), q: new Map(), raf: new Map(), id: 1e6, an: new WeakMap() };
  const now = () => V.on ? V.now : RN() + V.base; performance.now = now;
  const dn = () => V.d0 + (now() - V.r0); class D extends RD { constructor(...a) { if (a.length) super(...a); else super(dn()); } static now() { return Math.round(dn()); } } window.Date = D;
  const arm = t => { t.rt = ST(() => { if (!V.q.has(t.id)) return; if (t.iv != null) { t.at = now() + t.iv; arm(t); } else V.q.delete(t.id); t.f(...t.a); }, Math.max(0, t.at - now())); };
  const add = (f, ms, a, iv) => { if (typeof f !== 'function') { const s = String(f); f = () => (0, eval)(s); } const t = { id: ++V.id, f, a, at: now() + Math.max(0, +ms || 0), iv: iv ? Math.max(4, +ms || 0) : null }; V.q.set(t.id, t); if (!V.on) arm(t); return t.id; };
  window.setTimeout = (f, ms, ...a) => add(f, ms, a); window.setInterval = (f, ms, ...a) => add(f, ms, a, true);
  window.clearTimeout = window.clearInterval = id => { const t = V.q.get(id); if (t) { CT(t.rt); V.q.delete(id); } else CT(id); };
  window.requestAnimationFrame = f => { const id = ++V.id; if (V.on) V.raf.set(id, f); else { const r = RR(() => { V.raf.delete(id); f(now()); }); V.raf.set(id, { r, f }); } return id; };
  window.cancelAnimationFrame = id => { const e = V.raf.get(id); if (e && e.r) RC(e.r); V.raf.delete(id); };
  V.freeze = () => { if (V.on) return; V.now = now(); V.on = true; for (const t of V.q.values()) CT(t.rt); for (const [id, e] of [...V.raf]) if (e.r) { RC(e.r); V.raf.set(id, e.f); } V.hold(); };
  V.thaw = () => { if (!V.on) return; V.base = V.now - RN(); V.on = false; for (const t of V.q.values()) arm(t); for (const [id, f] of [...V.raf]) { const r = RR(() => { V.raf.delete(id); f(now()); }); V.raf.set(id, { r, f }); } for (const a of document.getAnimations()) if (V.an.has(a)) { V.an.delete(a); try { a.play(); } catch (e) {} } };
  V.hold = () => { for (const a of document.getAnimations()) if (!V.an.has(a) && a.playState !== 'finished' && a.playState !== 'paused') { V.an.set(a, a.playbackRate || 1); try { a.pause(); if (a.currentTime == null) a.currentTime = 0; } catch (e) {} } };
  V.step = async ms => { V.hold(); const end = V.now + ms; let n = 0; for (;;) { let b = null; for (const t of V.q.values()) if (t.at <= end && (!b || t.at < b.at)) b = t; if (!b || ++n > 4000) break; V.now = Math.max(V.now, b.at); if (b.iv != null) b.at += b.iv; else V.q.delete(b.id); try { b.f(...b.a); } catch (e) { console.error('vt', e); } }
    V.now = end; for (const a of document.getAnimations()) if (V.an.has(a)) { try { const r = V.an.get(a), t = (a.currentTime || 0) + ms * r, E = a.effect && a.effect.getComputedTiming().endTime; if (isFinite(E) && t >= E) { V.an.delete(a); a.currentTime = E; a.finish(); } else a.currentTime = t; } catch (e) {} }
    const L = [...V.raf]; V.raf.clear(); for (const [, f] of L) try { f(V.now); } catch (e) { console.error('vt raf', e); } V.hold(); await null; return V.now; };
})();`;
async function recOpen(o = {}) {
  const g = await aiOpen(Object.assign({}, o, { pre: PRE }));
  g.freeze = () => g.page('window.__vt.freeze()'); g.thaw = () => g.page('window.__vt.thaw()');
  g.step = (ms = 1000 / 60, n = 1) => g.page(`(async () => { for (let i = 0; i < ${n}; i++) await window.__vt.step(${ms}); })()`);
  g.film = async (dir, { sec = 2, fps = 30, sub = Math.max(1, Math.round(60 / fps)), at = {}, clip = null, q = 82, until = null, name = '' } = {}) => {
    fs.mkdirSync(dir, { recursive: true }); const N = Math.round(sec * fps), E = Object.entries(at).map(([t, c]) => [+t, c]).sort((a, b) => a[0] - b[0]); let i = 0;
    for (; i < N; i++) {
      while (E.length && E[0][0] <= i / fps + 1e-6) { const c = E.shift()[1]; try { await g.js(c); } catch (e) { console.error('at', String(e.message).slice(0, 300)); } }
      await g.step(1000 / fps / sub, sub);
      const r = await g.send('Page.captureScreenshot', Object.assign({ format: 'jpeg', quality: q, optimizeForSpeed: true }, clip ? { clip: Object.assign({ scale: 1 }, clip) } : {}));
      fs.writeFileSync(path.join(dir, name + String(i + 1).padStart(4, '0') + '.jpg'), Buffer.from(r.result.data, 'base64'));
      if (until && await g.js(until)) { i++; break; }
    } return i; };
  return g;
}
module.exports = { recOpen };
