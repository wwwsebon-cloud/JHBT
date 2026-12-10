// 홍보 사이트 공용 — 연출을 켤지 정하고 (GSAP 있음 + 움직임 줄이기 아님) · 부드러운 스크롤 · 등장 연출 [data-rv]
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var SITE = window.SITE = { anim: anim, lenis: null };
  if (!anim) return;
  document.documentElement.classList.add('js-anim');
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    var lenis = SITE.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // 등장: 화면에 들어오면 아래에서 떠오른다 (같은 부모 안에서는 차례로)
  function reveal() {
    gsap.utils.toArray('[data-rv]').forEach(function (el) {
      if (el._rv) return; el._rv = 1;
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: Math.min(i, 6) * 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  }
  SITE.reveal = reveal;
  document.addEventListener('DOMContentLoaded', reveal);
  // 안전장치: 무엇이든 실패해 3초 안에 안 보이면 다 보이게
  setTimeout(function () { if (!document.querySelector('[data-rv]')) return; ScrollTrigger.refresh(); }, 3000);
})();
