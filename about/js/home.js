// 홈 연출 — 히어로 글자 등장 · 스크롤로 히어로 물러남 · 지후 집결 (핀) · 숫자 올라가기
(function () {
  function run() {
    if (!window.SITE || !SITE.anim) return; // 연출 없음: 정적 배치 그대로
    var mm = gsap.matchMedia();

    // 1. 히어로: 글자를 한 자씩 감싸서 아래에서 올라오게 (읽기 프로그램은 h1 의 aria-label 을 읽는다)
    var t = document.querySelector('.hero-t');
    if (t) {
      var txt = t.textContent; t.setAttribute('aria-label', txt.replace(/\u200b/g, ''));
      t.innerHTML = txt.split(' ').map(function (w) { /* 띄어쓰기 = 낱말 · 낱말 안의 ZWSP (\u200b) = 좁은 화면에서만 줄이 바뀌는 자리 (.ln 을 나눈다) */
        return w.split('\u200b').map(function (p) { return '<span class="ln" aria-hidden="true">' + p.split('').map(function (c) { return '<span class="ch">' + c + '</span>'; }).join('') + '</span>'; }).join('');
      }).join(' ');
      gsap.from('.hero-t .ch', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.06, delay: 0.15 });
      gsap.from('.hero-e, .hero-a', { opacity: 0, y: 16, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.7 });
      gsap.from('.hero-s', { opacity: 0, duration: 0.9, delay: 1.1 }); /* 스크롤 안내는 translateX 를 CSS 가 쓰니 opacity 만 */
      gsap.to('.hero-in', { scale: 0.9, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // 2. 집결: 화면을 잠깐 고정하고 흩어진 지후들이 제자리로 모인다
    var lis = document.documentElement.classList.contains('pc') ? [] : gsap.utils.toArray('.gather-g li'); /* PC 는 집결 칸이 숨어 있다 (pc.js 의 지후 행렬) */
    if (lis.length) {
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var from = lis.map(function () { return { x: (rnd() - 0.5) * 1.6, y: (rnd() - 0.5) * 1.4, r: (rnd() - 0.5) * 80, s: 0.4 + rnd() * 0.5 }; });
      var num = document.querySelector('.gather-t span'), N = num ? parseInt(num.textContent, 10) : 0, cnt = { v: 0 };
      mm.add('(min-width: 0px)', function () {
        var tl = gsap.timeline({ scrollTrigger: { trigger: '.gather', start: 'top top', end: '+=140%', pin: true, scrub: 0.8, anticipatePin: 1 } });
        lis.forEach(function (li, i) {
          tl.from(li, { x: function () { return from[i].x * innerWidth; }, y: function () { return from[i].y * innerHeight; }, rotation: from[i].r, scale: from[i].s, opacity: 0, ease: 'power2.out', duration: 1 }, i * 0.025);
        });
        if (num) tl.to(cnt, { v: N, duration: 1, ease: 'none', onUpdate: function () { num.textContent = Math.round(cnt.v); } }, 0);
        tl.from('.gather-t', { opacity: 0, y: 30, duration: 0.5 }, 0);
      });
    }

    // 6. 마무리 글씨는 조금 크게 시작해서 자리 잡는다
    gsap.from('.outro-t', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.outro', start: 'top bottom', end: 'center center', scrub: true } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
