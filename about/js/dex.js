// 도감 목록 — 등급 · 역할 · 이름으로 거르기 (카드는 이미 그려져 있다 · 숨기기만) · 상태는 주소 ?r=&o=&q= 에 남긴다
(function () {
  var G = document.getElementById('dlG'), Q = document.getElementById('dlQ'), N = document.getElementById('dlN'), E = document.getElementById('dlE');
  if (!G) return;
  var cards = Array.prototype.slice.call(G.children), st = { r: '', o: '', q: '' };
  var p = new URLSearchParams(location.search);
  st.r = p.get('r') || ''; st.o = p.get('o') || ''; st.q = p.get('q') || '';
  Q.value = st.q;

  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  function apply(push) {
    var q = norm(st.q), n = 0;
    cards.forEach(function (li) {
      var ok = (!st.r || li.dataset.r === st.r) && (!st.o || li.dataset.o === st.o) && (!q || norm(li.dataset.n).indexOf(q) >= 0);
      li.hidden = !ok; if (ok) n++;
    });
    N.textContent = n + '명'; E.hidden = n > 0;
    document.querySelectorAll('.chip[data-r]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === st.r)); });
    document.querySelectorAll('.chip[data-o]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.o === st.o)); });
    if (push) {
      var u = new URLSearchParams(); if (st.r) u.set('r', st.r); if (st.o) u.set('o', st.o); if (st.q) u.set('q', st.q);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    }
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.chip'); if (!b) return;
    if ('r' in b.dataset) st.r = b.dataset.r; else st.o = b.dataset.o;
    apply(true);
  });
  var t; Q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { st.q = Q.value.trim(); apply(true); }, 120); });
  apply(false);
})();
