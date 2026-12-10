// PC판 연출 (html.pc 일 때만 받는다) — 커서 · 커서 빛 · 자석 버튼 · 기울기 · 페이지 전환 · 홈 장면들 (히어로 · 큰 글자 · 지후 행렬 · 전투 · 특징 · 카드 더미)
// 장면마다 try 로 감싼다: 하나가 터져도 나머지와 내용은 그대로
(function () {
  'use strict';
  var root = document.documentElement;
  var M = { x: innerWidth / 2, y: innerHeight / 2, down: false };
  function q(s, el) { return (el || document).querySelector(s); }
  function qa(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('[pc] ' + name, e); } }
  function rnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  // 글자마다 <span class="ch"> 로 감싼다 (<br> · <em> 은 그대로) · 읽기 프로그램은 aria-label
  function splitChars(el) {
    if (el.dataset.split) return qa('.ch', el); el.dataset.split = 1;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(n) {
      qa(':scope > *', n).forEach(walk);
      Array.prototype.slice.call(n.childNodes).forEach(function (t) {
        if (t.nodeType !== 3 || !t.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        t.nodeValue.split(/( )/).forEach(function (w) { /* 낱말마다 묶는다 (좁은 화면에서 낱말 가운데가 줄바꿈되지 않게) */
          if (!w) return; if (w === ' ') { f.appendChild(document.createTextNode(' ')); return; }
          var wd = document.createElement('span'); wd.className = 'wd';
          w.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; wd.appendChild(s); });
          f.appendChild(wd);
        });
        n.replaceChild(f, t);
      });
    })(el);
    return qa('.ch', el);
  }

  function init() {
    if (!window.SITE || !SITE.anim || !window.gsap) { root.classList.remove('pc'); return; } /* 연출을 못 하면 휴대폰판 배치로 */
    var g = window.gsap, ST = window.ScrollTrigger, MOB = root.classList.contains('pcm'); /* 휴대폰 · 좁은 창 = 세로 배치 */
    if (MOB && ST && ST.config) ST.config({ ignoreMobileResize: true }); /* 주소창이 나왔다 들어갈 때 다시 재지 않는다 */
    document.addEventListener('pointermove', function (e) { M.x = e.clientX; M.y = e.clientY; }, { passive: true });
    safe('fps', function () { /* ?pc=1 로 강제로 켰을 때만 FPS 표시 (렉 보기) */
      var on = false; try { on = sessionStorage.getItem('pcF') === '1'; } catch (e) {} if (!on) return;
      var el = document.createElement('div'), n = 0, t0 = performance.now(), worst = 0, last = t0; el.className = 'pc-fps'; document.body.appendChild(el);
      g.ticker.add(function () { var now = performance.now(); n++; worst = Math.max(worst, now - last); last = now;
        if (now - t0 >= 1000) { el.textContent = Math.round(n * 1000 / (now - t0)) + ' FPS · 최악 ' + Math.round(worst) + 'ms'; n = 0; t0 = now; worst = 0; } });
    });
    safe('cursor', cursor);
    safe('glow', glow);
    safe('magnet', magnet);
    safe('tilt', tilt);
    safe('curtain', curtain);
    if (q('.home')) {
      safe('hero', hero);
      safe('type', bigType);
      safe('river', river);
      safe('battle', battle);
      safe('feats', feats);
      safe('deck', deck);
    }
    if (ST) { ST.sort && ST.sort(); ST.refresh(); }

    // ── 커서 ──
    function cursor() {
      if (!matchMedia('(hover: hover)').matches) return; /* 터치 기기 (?pc=1) 는 커서 그림 없음 */
      root.classList.add('pcc'); /* 'pc-cur' 는 커서 점 클래스라 html 에 쓰면 안 된다 */
      var dot = document.createElement('div'), ring = document.createElement('div'), lbl = document.createElement('b');
      dot.className = 'pc-cur'; ring.className = 'pc-ring'; ring.appendChild(lbl);
      document.body.appendChild(dot); document.body.appendChild(ring);
      var dx = g.quickTo(dot, 'x', { duration: 0.08 }), dy = g.quickTo(dot, 'y', { duration: 0.08 });
      var rx = g.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = g.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
      g.set([dot, ring], { x: M.x, y: M.y });
      document.addEventListener('pointermove', function (e) {
        dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
        var t = e.target.closest ? e.target : null, txt = '';
        var act = t && t.closest('a, button, input, [tabindex], .pd-card');
        if (t && t.closest('.px-deck .pd-stack')) txt = '던지기';
        else if (act) txt = '';
        else if (t && t.closest('[data-drag]')) txt = '끌기';
        else if (t && t.closest('[data-hold]')) txt = '꾹';
        lbl.textContent = txt;
        ring.classList.toggle('lbl', !!txt); ring.classList.toggle('on', !txt && !!act);
      }, { passive: true });
      document.addEventListener('pointerdown', function () { ring.classList.add('down'); });
      document.addEventListener('pointerup', function () { ring.classList.remove('down'); });
      document.addEventListener('mouseleave', function () { dot.classList.add('hide'); ring.classList.add('hide'); });
      document.addEventListener('mouseenter', function () { dot.classList.remove('hide'); ring.classList.remove('hide'); });
    }

    // ── 커서 빛: 올린 지후의 색으로 물든다 ──
    function glow() {
      if (document.body.classList.contains('light')) return;
      var el = document.createElement('div'); el.className = 'pc-glow'; document.body.appendChild(el);
      var gx = g.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), gy = g.quickTo(el, 'y', { duration: 1.2, ease: 'power3' });
      g.set(el, { x: M.x, y: M.y });
      var last = '';
      document.addEventListener('pointermove', function (e) {
        gx(e.clientX); gy(e.clientY);
        var h = e.target.closest && e.target.closest('li, .pd-card, .pb-u, .px-float i, .dd-hero');
        var c = h ? getComputedStyle(h).getPropertyValue('--jc').trim() : '';
        if (c && c !== last) { last = c; el.style.setProperty('--gc', c); el.style.opacity = '.32'; }
        else if (!c && last) { last = ''; el.style.setProperty('--gc', '#fff'); el.style.opacity = '.13'; }
      }, { passive: true });
    }

    // ── 자석 버튼 ──
    function magnet() {
      var ob = q('.outro .btn');
      qa('.btn').forEach(function (b) {
        if (b === ob) return;
        var bx = g.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = g.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        var big = b.closest('.outro, .hero');
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect(), k = big ? 0.45 : 0.25;
          bx((e.clientX - r.left - r.width / 2) * k); by((e.clientY - r.top - r.height / 2) * k);
        });
        b.addEventListener('pointerleave', function () { bx(0); by(0); });
      });
      // 마무리 버튼은 멀리서도 끌려온다
      if (ob) {
        var ox = g.quickTo(ob, 'x', { duration: 0.8, ease: 'power3' }), oy = g.quickTo(ob, 'y', { duration: 0.8, ease: 'power3' });
        document.addEventListener('pointermove', function (e) {
          var r = ob.getBoundingClientRect(), cx = r.left + r.width / 2 - (g.getProperty(ob, 'x') || 0), cy = r.top + r.height / 2 - (g.getProperty(ob, 'y') || 0);
          var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
          if (d < 260) { ox(dx * 0.35 * (1 - d / 260) * 1.6); oy(dy * 0.35 * (1 - d / 260) * 1.6); } else { ox(0); oy(0); }
        }, { passive: true });
      }
    }

    // ── 기울기 (도감 카드 · 상세 그림) ──
    function tilt() {
      qa('.dl-grid a, .dd-pt').forEach(function (el) {
        var rX = g.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' }), rY = g.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
        g.set(el, { transformPerspective: 800 });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          rY(px * 18); rX(-py * 18);
        });
        el.addEventListener('pointerleave', function () { rX(0); rY(0); });
      });
    }

    // ── 페이지 전환: 검은 막이 올라가며 열리고, 사이트 안 링크를 누르면 내려와 덮는다 ──
    function curtain() {
      // 들어올 때의 막은 CSS (html.pc-in · site.css) 가 맡는다 — 이 파일이 늦게 와도 깜빡이지 않게
      var c = document.createElement('div'); c.className = 'pc-curtain'; c.setAttribute('aria-hidden', 'true');
      c.innerHTML = '<b>지후배틀</b>'; document.body.appendChild(c); g.set(c, { yPercent: 100 });
      window.addEventListener('pageshow', function (e) { if (e.persisted) { g.set(c, { yPercent: 100 }); root.classList.remove('pc-in'); } });
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
        var u = new URL(a.href, location.href);
        if (u.origin !== location.origin || u.pathname.indexOf('/about/') !== 0 || (u.pathname === location.pathname && u.hash)) return;
        e.preventDefault();
        try { sessionStorage.setItem('pcIn', '1'); } catch (x) {}
        g.fromTo(c, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut', onComplete: function () { location.href = u.href; } });
        g.fromTo(c.firstChild, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, delay: 0.3 });
      });
    }

    // ── 1. 히어로: 떠 있는 지후 (시차) · 글자가 커서를 피함 · 꾹 누르면 지후들이 몰려와 터짐 ──
    function hero() {
      var H = q('.hero'), F = qa('.px-float i'), R = rnd(19);
      // 가운데 글자를 비워 두고 둘레에 흩어 놓는다
      F.forEach(function (el, i) {
        // 글자 띠 (세로 32~68%) 를 비워 두고 위 · 아래 띠에 번갈아 · 가로로 고르게
        var half = Math.ceil(F.length / 2), k = i >> 1, top = i % 2 === 0, z = 0.25 + R() * 0.75;
        var x = 6 + (k + 0.5) * (88 / half) + (R() - 0.5) * 6, y = MOB ? (top ? 12 + R() * 9 : 84 + R() * 9) : (top ? 10 + R() * 16 : 76 + R() * 14); /* 세로 화면은 글자 · 버튼이 길어 띠를 더 바깥으로 */
        el.style.left = x + '%'; el.style.top = y + '%';
        el.style.setProperty('--z', z.toFixed(2)); el.dataset.z = z; el.style.zIndex = Math.round(z * 10);
        g.set(el, { xPercent: -50, yPercent: -50, rotation: (R() - 0.5) * 24 });
        g.from(el, { scale: 0, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', delay: 0.5 + i * 0.05 });
        g.to(el.firstChild, { y: -10 - R() * 14, rotation: (R() - 0.5) * 10, duration: 2.4 + R() * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
      var px = F.map(function (el) { return [g.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }), g.quickTo(el, 'y', { duration: 1.1, ease: 'power3' })]; });
      // 글자 피하기 (home.js 가 이미 .ch 로 나눴다)
      var chs = qa('.hero-t .ch'), C = [];
      function measure() { qa('.hero-t .ln').forEach(function (l) { l.style.overflow = 'visible'; }); /* 등장 가림막을 열어야 피하는 글자가 안 잘린다 */ C = chs.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2 - (g.getProperty(c, 'x') || 0), r.top + r.height / 2 + scrollY - (g.getProperty(c, 'y') || 0)]; }); }
      var qx = chs.map(function (c) { return g.quickTo(c, 'x', { duration: 0.6, ease: 'power3' }); }), qy = chs.map(function (c) { return g.quickTo(c, 'y', { duration: 0.6, ease: 'power3' }); });
      setTimeout(measure, 1600); addEventListener('resize', function () { setTimeout(measure, 100); });
      H.addEventListener('pointermove', function (e) {
        var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        F.forEach(function (el, i) { var z = +el.dataset.z; px[i][0](-nx * 120 * z); px[i][1](-ny * 90 * z); });
        if (!C.length) return;
        chs.forEach(function (c, i) {
          var dx = C[i][0] - e.clientX, dy = C[i][1] - (e.clientY + scrollY), d = Math.hypot(dx, dy), R0 = 220;
          if (d < R0) { var f = Math.pow(1 - d / R0, 1.6) * 70; qx[i](dx / (d || 1) * f); qy[i](dy / (d || 1) * f); } else { qx[i](0); qy[i](0); }
        });
      });
      H.addEventListener('pointerleave', function () { chs.forEach(function (c, i) { qx[i](0); qy[i](0); }); });
      // 꾹 누르기
      var ring = q('.px-hold'), circ = q('.px-hold circle'), hold = null, busy = false;
      function cancel() {
        if (!hold) return; hold.kill(); hold = null;
        g.to(circ, { strokeDashoffset: 277, duration: 0.3 }); g.to(ring, { opacity: 0, scale: 0.8, duration: 0.3 });
        g.to(F.map(function (el) { return el.firstChild; }), { scale: 1, duration: 0.4 });
      }
      H.addEventListener('pointerdown', function (e) {
        if (busy || e.button || (e.target.closest && e.target.closest('a, button'))) return;
        e.preventDefault();
        g.set(ring, { x: e.clientX, y: e.clientY, opacity: 1, scale: 0.8 }); g.to(ring, { scale: 1, duration: 0.3 });
        hold = g.timeline({ onComplete: function () { hold = null; boom(e.clientX, e.clientY); } })
          .fromTo(circ, { strokeDashoffset: 277 }, { strokeDashoffset: 0, duration: 1, ease: 'none' })
          .to(F.map(function (el) { return el.firstChild; }), { scale: 0.86, duration: 1, ease: 'sine.in' }, 0);
      });
      H.addEventListener('pointermove', function (e) { if (hold) g.set(ring, { x: e.clientX, y: e.clientY }); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { H.addEventListener(t, cancel); });
      function boom(x, y) {
        busy = true;
        g.to(ring, { opacity: 0, scale: 1.6, duration: 0.4 });
        var imgs = F.map(function (el) { return el.firstChild; });
        var tl = g.timeline({ onComplete: function () { busy = false; } });
        // 1) 커서로 몰려온다
        imgs.forEach(function (im, i) {
          var r = im.getBoundingClientRect(), cx = r.left + r.width / 2 - (g.getProperty(im, 'x') || 0), cy = r.top + r.height / 2 - (g.getProperty(im, 'y') || 0);
          tl.to(im, { x: x - cx, y: y - cy, scale: 0.55, rotation: (R() - 0.5) * 200, duration: 0.55, ease: 'power3.in' }, i * 0.012);
        });
        // 2) 터진다: 빛 · 글자 흔들림 · 사방으로
        var b = document.createElement('div'); b.className = 'px-boom'; document.body.appendChild(b);
        tl.call(function () { g.set(b, { x: x, y: y }); }, null, 0.6)
          .fromTo(b, { scale: 0, opacity: 1 }, { scale: 160, opacity: 0, duration: 0.9, ease: 'expo.out', onComplete: function () { b.remove(); } }, 0.6)
          .fromTo('.hero-t', { x: 0 }, { keyframes: { x: [-14, 12, -8, 5, 0] }, duration: 0.45, ease: 'none' }, 0.6);
        imgs.forEach(function (im, i) {
          var a = R() * Math.PI * 2, d = 500 + R() * 600;
          tl.to(im, { x: '+=' + Math.cos(a) * d, y: '+=' + Math.sin(a) * d, scale: 1.4, rotation: '+=' + (R() - 0.5) * 540, opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.6);
        });
        // 3) 제자리로 돌아온다
        tl.set(imgs, { x: 0, y: 0, rotation: 0, scale: 0.2 }, 1.7).to(imgs, { opacity: 1, scale: 1, duration: 0.9, ease: 'elastic.out(1, .5)', stagger: 0.04 }, 1.75);
      }
    }

    // ── 2. 큰 글자 전환: 스크롤로 글자가 흩어진다 ──
    function bigType() {
      var S = q('.px-type'); if (!S) return;
      var chs = splitChars(q('.px-type-t', S)), sub = q('.px-type-s', S), R = rnd(5);
      var tl = g.timeline({ scrollTrigger: { trigger: S, start: 'top top', end: '+=160%', pin: true, scrub: 1 } });
      tl.from(chs, { yPercent: 120, opacity: 0, rotationX: -80, filter: 'blur(12px)', stagger: 0.05, duration: 0.6, ease: 'power3.out' })
        .from(sub ? [sub] : [], { opacity: 0, y: 24, duration: 0.4 })
        .to({}, { duration: 0.3 })
        .to(sub ? [sub] : [], { opacity: 0, duration: 0.3 })
        .to(chs, { x: function () { return (R() - 0.5) * innerWidth * 1.4; }, y: function () { return (R() - 0.5) * innerHeight * 1.4; }, rotation: function () { return (R() - 0.5) * 300; },
          scale: function () { return 0.3 + R() * 2.6; }, opacity: 0, filter: 'blur(16px)', stagger: { each: 0.03, from: 'center' }, duration: 1, ease: 'power2.in' });
    }

    // ── 3. 지후 행렬: 고정된 채 세 줄이 가로로 흐르고 · 끌어서 던질 수 있다 ──
    function river() {
      var S = q('.px-river'); if (!S) return;
      var rows = qa('.px-row', S), prog = 0, off = 0, vel = 0, drag = null, moved = 0;
      var dir = [1, -1, 0.7];
      g.from(q('.pr-t', S), { opacity: 0, y: 60, duration: 1, scrollTrigger: { trigger: S, start: 'top 70%' } });
      ST.create({ trigger: S, start: 'top top', end: '+=220%', pin: true, scrub: true, onUpdate: function (s) { prog = s.progress; } });
      g.from(rows, { opacity: 0, x: function (i) { return dir[i] > 0 ? 300 : -300; }, duration: 1.2, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: S, start: 'top 60%' } });
      function frame() {
        if (!drag) { off += vel; vel *= 0.94; if (Math.abs(vel) < 0.05) vel = 0; }
        rows.forEach(function (r, i) {
          var span = Math.max(0, r.scrollWidth - innerWidth), d = dir[i];
          var base = d > 0 ? -prog * span * 0.9 : -span + prog * span * 0.9;
          var x = base - off * (0.6 + i * 0.25);
          x = Math.max(-span, Math.min(0, x));
          r.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        });
        var lim = 3000; if (off > lim) { off = lim; vel = 0; } if (off < -lim) { off = -lim; vel = 0; }
      }
      g.ticker.add(frame);
      S.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, t: performance.now(), id: e.pointerId, cap: false }; moved = 0; vel = 0; }); /* 바로 잡으면 링크 클릭이 섹션으로 간다 → 끌기 시작한 뒤에 잡는다 */
      S.addEventListener('pointermove', function (e) {
        if (!drag) return; var dx = e.clientX - drag.x, now = performance.now();
        moved += Math.abs(dx); off -= dx; vel = -dx / Math.max(1, now - drag.t) * 16; drag.x = e.clientX; drag.t = now;
        if (moved > 6) { S.classList.add('drag'); if (!drag.cap && S.setPointerCapture) { drag.cap = true; try { S.setPointerCapture(drag.id); } catch (x) {} } }
      });
      function up() { if (!drag) return; drag = null; setTimeout(function () { S.classList.remove('drag'); }, 0); }
      S.addEventListener('pointerup', up); S.addEventListener('pointercancel', up);
      S.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
      S.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }

    // ── 4. 미니 전투: 스크롤이 시간 · 배치 → 시작 → 투사체 · 피해 · 쓰러짐 → 승리 ──
    function battle() {
      var S = q('.px-battle'), data = JSON.parse(q('#pbData').textContent), stage = q('.pb-stage', S), fx = q('.pb-fx', S);
      if (!window.PB || data.length < 2) return;
      // 파랑이 이기는 첫 시드 (늘 같은 판)
      var seed = 1, sc; do { sc = PB.battleScript(data, seed++); } while (sc.win !== 0 && seed < 200);
      // 자리 (가로 %, 세로 %): 앞 3 · 뒤 2
      var units = qa('.pb-u', S), at = units.map(function (u) { return [parseFloat(u.style.left), parseFloat(u.style.top)]; }); /* 자리는 HTML (front.js) */
      var AX = MOB ? 1 : 0, PROP = MOB ? 'top' : 'left', FW = MOB ? -1 : 1; /* 세로 배치: 파랑은 아래 · 빨강은 위 (가로 자리를 돌린다) */
      if (MOB) { at = at.map(function (p) { return [p[1], 100 - p[0]]; }); units.forEach(function (u, i) { u.style.left = at[i][0] + '%'; u.style.top = at[i][1] + '%'; }); }
      g.set(units, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
      var start = document.createElement('p'); start.className = 'pb-start'; start.textContent = '스따뜨'; stage.appendChild(start);
      g.set(start, { xPercent: -50, yPercent: -50 });
      var adv = at.map(function (p, i) { return p[AX] + (data[i].side ? -5 : 5) * FW; });
      var win = q('.pb-win', S); win.textContent = '이겼다';
      var hp = data.map(function () { return 100; });
      var tl = g.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: S, start: 'top top', end: '+=320%', pin: true, scrub: 0.6 } });
      tl.from(q('.pb-head', S).children, { opacity: 0, y: 40, stagger: 0.1, duration: 0.6 })
        .to(q('.pb-board', S), { opacity: 1, duration: 0.5 }, 0.2)
        .from(units, { y: -160, scale: 1.7, opacity: 0, rotation: function (i) { return (i % 2 ? 1 : -1) * 14; }, duration: 0.6, ease: 'bounce.out', stagger: 0.12 }, 0.4)
        .fromTo(start, { opacity: 0, scale: 2.4, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.4 }, 2)
        .to(start, { opacity: 0, scale: 0.7, duration: 0.3 }, 2.6)
        .to(units, (function () { var o = { duration: 0.6, ease: 'power1.inOut' }; o[PROP] = function (i) { return adv[i] + '%'; }; return o; })(), 2.6);
      units.forEach(function (u, i) { at[i][AX] = adv[i]; });
      var T0 = 3.3, n = sc.events.length, dt = Math.min(0.35, 9 / n);
      sc.events.forEach(function (ev, k) {
        var t = T0 + k * dt, a = at[ev.from], b = at[ev.to], col = data[ev.from].color;
        var shot = document.createElement('i'); shot.className = 'pb-shot'; shot.style.setProperty('--jc', col); fx.appendChild(shot);
        var num = document.createElement('b'); num.className = 'pb-dmg' + (ev.dmg >= 22 ? ' big' : ''); num.textContent = ev.dmg; num.style.setProperty('--jc', col);
        num.style.left = b[0] + '%'; num.style.top = (b[1] - 6) + '%'; fx.appendChild(num); g.set(num, { xPercent: -50, yPercent: -50 });
        hp[ev.to] -= ev.dmg;
        var dir = data[ev.from].side ? -1 : 1;
        tl.to(units[ev.from], MOB ? { y: -dir * 14, duration: dt * 0.3, yoyo: true, repeat: 1, ease: 'power1.out' } : { x: dir * 14, duration: dt * 0.3, yoyo: true, repeat: 1, ease: 'power1.out' }, t)
          .fromTo(shot, { left: a[0] + '%', top: a[1] + '%', opacity: 1, scale: 0.6 }, { left: b[0] + '%', top: b[1] + '%', scale: 1.2, duration: dt * 0.7, ease: 'power1.in', immediateRender: false }, t)
          .to(shot, { opacity: 0, scale: 3, duration: dt * 0.3 }, t + dt * 0.7)
          .fromTo(units[ev.to], { rotation: 0 }, { keyframes: { rotation: [-8, 6, 0] }, duration: dt * 0.5, immediateRender: false }, t + dt * 0.7)
          .to(units[ev.to].querySelector('.pb-hp i'), { scaleX: Math.max(0, hp[ev.to]) / 100, duration: dt * 0.4 }, t + dt * 0.7)
          .fromTo(num, { opacity: 0, y: 0, scale: 0.5 }, { opacity: 1, y: -20, scale: 1, duration: dt * 0.4, ease: 'back.out(3)', immediateRender: false }, t + dt * 0.7)
          .to(num, { opacity: 0, y: -46, duration: dt * 0.8 }, t + dt * 1.2);
        if (ev.kill) tl.to(units[ev.to], { rotation: dir * 70, y: 30, scale: 0.8, opacity: 0.22, filter: 'grayscale(1)', duration: dt * 1.2, ease: 'power2.in' }, t + dt * 0.9);
      });
      var tw = T0 + n * dt + 0.4;
      tl.fromTo(win, { opacity: 0, scale: 0.4, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'back.out(2)' }, tw)
        .to(units.filter(function (u, i) { return data[i].side === sc.win && hp[i] > 0; }), { y: -26, duration: 0.25, yoyo: true, repeat: 3, ease: 'power1.out', stagger: 0.05 }, tw + 0.2)
        .to({}, { duration: 0.8 });
      // 누르면 스킬
      var tip = q('.pb-tip', S), cur = -1;
      function show(i) {
        if (cur === i) { tip.classList.remove('on'); cur = -1; return; }
        cur = i; var d = data[i], u = units[i], r = u.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        tip.innerHTML = ''; var b = document.createElement('b'); b.textContent = d.name; var sm = document.createElement('small'); sm.textContent = d.rar + ' · ' + (d.side ? '빨강' : '파랑');
        var p = document.createElement('p'); p.style.margin = '6px 0 0'; p.textContent = d.skill; tip.appendChild(b); tip.appendChild(sm); tip.appendChild(p);
        var hw = Math.min(sr.width / 2, (tip.offsetWidth || 300) / 2 + 8), left = Math.min(Math.max(r.left - sr.left + r.width / 2, hw), sr.width - hw);
        var below = r.top - sr.top < 200; tip.classList.toggle('below', below); /* 위 공간이 모자라면 아래로 (무대가 잘라 낸다) */
        tip.style.left = left + 'px'; tip.style.top = (below ? r.bottom - sr.top : r.top - sr.top) + 'px'; tip.classList.add('on');
      }
      units.forEach(function (u, i) { u.addEventListener('click', function (e) { e.stopPropagation(); show(i); }); });
      document.addEventListener('click', function () { if (cur >= 0) { tip.classList.remove('on'); cur = -1; } });
    }

    // ── 5. 특징: 고정된 화면에서 한 장씩 큰 글자로 갈아 끼운다 ──
    function feats() {
      var S = q('.feats'), A = qa('.feat', S); if (!S || !A.length) return;
      ST.getAll().forEach(function (t) { if (t.trigger && t.trigger.classList && t.trigger.classList.contains('feat')) t.kill(); });
      g.set(A, { opacity: 1, y: 0 });
      var tl = g.timeline({ scrollTrigger: { trigger: S, start: 'top top', end: '+=' + (A.length * 90) + '%', pin: true, scrub: 0.8 } });
      A.forEach(function (a, i) {
        var chs = splitChars(q('h2', a)), rest = [q('.eyebrow', a), q('p:last-child', a)];
        g.set(a, { autoAlpha: i ? 0 : 1 });
        if (i) tl.set(a, { autoAlpha: 1 });
        tl.from(chs, { yPercent: 110, opacity: 0, rotation: 8, filter: 'blur(8px)', stagger: 0.025, duration: 0.5, ease: 'power3.out' })
          .from(rest, { opacity: 0, y: 30, duration: 0.4, stagger: 0.1 }, '<0.2')
          .to({}, { duration: 0.6 });
        if (i < A.length - 1) tl.to(chs, { yPercent: -110, opacity: 0, filter: 'blur(8px)', stagger: 0.015, duration: 0.45, ease: 'power3.in' })
          .to(rest, { opacity: 0, y: -30, duration: 0.3 }, '<').set(a, { autoAlpha: 0 });
      });
      root.classList.add('pcr'); /* 여기까지 오면 겹쳐 놓는 배치를 켠다 (pc.css html.pcr) */
    }

    // ── 6. 카드 더미: 기울기 · 눌러 뒤집기 · 던져서 넘기기 ──
    function deck() {
      var S = q('.px-deck'); if (!S) return;
      var box = q('.pd-stack', S), cards = qa('.pd-card', box), R = rnd(3), flip = false, busy = false;
      cards.forEach(function (c) { var s = document.createElement('i'); s.className = 'pd-sheen'; c.appendChild(s); });
      function layout(instant) {
        cards.forEach(function (c, k) {
          var depth = cards.length - 1 - k; c.style.zIndex = k + 1;
          var v = { xPercent: -50, yPercent: -50, x: depth > 4 ? 0 : (R() - 0.5) * 14 * Math.min(depth, 4), y: Math.min(depth, 4) * -12, rotation: depth ? (R() - 0.5) * 10 : 0, rotationY: 0, rotationX: 0, scale: 1 - Math.min(depth, 4) * 0.04, opacity: depth > 4 ? 0 : 1 };
          if (instant) g.set(c, v); else g.to(c, Object.assign(v, { duration: 0.7, ease: 'elastic.out(1, .7)' }));
          c.tabIndex = depth ? -1 : 0; c.setAttribute('aria-hidden', depth ? 'true' : 'false');
        });
      }
      layout(true);
      g.from(cards.slice(-5), { y: 400, rotation: function () { return (R() - 0.5) * 60; }, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: S, start: 'top 65%' } });
      function top() { return cards[cards.length - 1]; }
      function doFlip() { if (busy) return; flip = !flip; g.to(top(), { rotationY: flip ? 180 : 0, duration: 0.8, ease: 'power3.inOut' }); }
      function next(dir) {
        if (busy) return; busy = true; var c = top(); dir = dir || 1;
        g.to(c, { x: '+=' + dir * innerWidth * 0.8, y: '-=' + 120, rotation: dir * 40, opacity: 0, duration: 0.55, ease: 'power2.in', onComplete: function () {
          cards.pop(); cards.unshift(c); box.insertBefore(c, box.firstChild); flip = false; g.set(c, { rotationY: 0 }); layout(false); busy = false;
        } });
      }
      var drag = null;
      box.addEventListener('pointerdown', function (e) {
        var c = top(); if (busy || e.button || !c.contains(e.target) || (e.target.closest && e.target.closest('a'))) return;
        drag = { x0: e.clientX, y0: e.clientY, x: g.getProperty(c, 'x'), y: g.getProperty(c, 'y'), t: performance.now(), lx: e.clientX, v: 0 };
        c.setPointerCapture && c.setPointerCapture(e.pointerId);
      });
      box.addEventListener('pointermove', function (e) {
        var c = top(), r = c.getBoundingClientRect();
        if (!drag) { // 기울기 · 반사광
          if (!c.contains(e.target)) return;
          var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          g.to(c, { rotationY: (flip ? 180 : 0) + (px - 0.5) * 22, rotationX: -(py - 0.5) * 22, duration: 0.5, ease: 'power3' });
          c.style.setProperty('--mx', (px * 100) + '%'); c.style.setProperty('--my', (py * 100) + '%');
          return;
        }
        var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, now = performance.now();
        drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.lx = e.clientX; drag.t = now;
        g.set(c, { x: drag.x + dx, y: drag.y + dy, rotation: dx * 0.06 });
      });
      box.addEventListener('pointerleave', function () { if (!drag) g.to(top(), { rotationX: 0, rotationY: flip ? 180 : 0, duration: 0.6 }); });
      function release(e) {
        if (!drag) return; var d = drag; drag = null; var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
        if (Math.abs(dx) > (MOB ? 80 : 140) || Math.abs(d.v) > 0.9) { next(dx > 0 ? 1 : -1); return; }
        if (Math.hypot(dx, dy) < 6) { doFlip(); return; }
        g.to(top(), { x: d.x, y: d.y, rotation: 0, duration: 0.7, ease: 'elastic.out(1, .5)' });
      }
      box.addEventListener('pointerup', release); box.addEventListener('pointercancel', release);
      box.addEventListener('keydown', function (e) {
        if (e.target !== top()) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doFlip(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); next(e.key === 'ArrowRight' ? 1 : -1); setTimeout(function () { top().focus(); }, 600); }
      });
      qa('[data-pd]', S).forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.pd === 'flip') doFlip(); else next(1); }); });
    }
  }

  // 동적으로 넣은 스크립트라 defer 가 안 먹는다 → home.js · battle.js 가 돈 뒤 (DOMContentLoaded) 에 시작 (pcBoot 가 __pcDcl 을 적는다)
  if (window.__pcDcl || document.readyState === 'complete') init(); else document.addEventListener('DOMContentLoaded', init);
})();
