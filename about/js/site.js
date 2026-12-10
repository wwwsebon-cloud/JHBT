// 홍보 사이트 공용 — 연출을 켤지 정하고 (GSAP 있음 + 움직임 줄이기 아님) · 부드러운 스크롤 · 등장 연출 [data-rv]
// 준비 중 무엇이든 터지면 연출을 끄고 (js-anim 을 뗀다) 내용은 그대로 보인다
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SITE = window.SITE = { anim: false, lenis: null, reveal: function () {} };
  if (!(window.gsap && window.ScrollTrigger) || reduce) return;
  var root = document.documentElement;
  function off() {
    SITE.anim = false; root.classList.remove('js-anim');
    try { gsap.set('[data-rv]', { clearProps: 'opacity,transform' }); } catch (e) {}
  }
  try {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      var lenis = SITE.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  } catch (e) { SITE.lenis = null; return; } /* 준비 실패: js-anim 을 붙이기 전이라 숨긴 것이 없다 */
  SITE.anim = true; SITE.off = off;
  root.classList.add('js-anim');
  // 등장: 화면에 들어오면 아래에서 떠오른다 (같은 부모 안에서는 차례로)
  function reveal() {
    try {
      gsap.utils.toArray('[data-rv]').forEach(function (el) {
        if (el._rv) return; el._rv = 1;
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: Math.min(i, 6) * 0.06,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    } catch (e) { off(); }
  }
  SITE.reveal = reveal;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reveal); else reveal();
  // 안전장치: 3초 뒤 화면 안 (위쪽 포함) 에 있는데도 숨어 있는 것이 있으면 연출을 끈다
  setTimeout(function () {
    var stuck = Array.prototype.some.call(document.querySelectorAll('[data-rv]'), function (el) {
      if (!el.getClientRects().length) return false; /* 숨긴 칸 (PC 의 휴대폰 칸 등) 은 빼고 */
      return el.getBoundingClientRect().top < innerHeight * 0.88 && getComputedStyle(el).opacity === '0';
    });
    if (stuck) off();
  }, 3000);
})();
