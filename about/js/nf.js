// 404: 0 자리의 길 잃은 지후 — 열 때마다 다른 지후 · 누르면 (마우스는 다가가면) 도망가고 잠시 뒤 제자리로 · 여러 번 하면 대사가 바뀐다
(function () {
  'use strict';
  var J = document.getElementById('nfJ'), line = document.getElementById('nfLine'), data = [];
  try { data = JSON.parse(document.getElementById('nfData').textContent); } catch (e) {}
  if (!J || !data.length) return;
  var c = data[Math.floor(Math.random() * data.length)], img = J.querySelector('img');
  img.src = c.pic; J.style.setProperty('--jc', c.color); line.textContent = c.name + '도 여기서 길을 잃었다';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var n = 0, back = 0, done = false;
  var LINES = { 1: '잡으려 하지 마라', 3: '빠르다', 5: '얘도 길을 모른다', 7: '이쯤 되면 술래잡기다', 10: '그만하고 지후배틀 해라' };
  function run(e) {
    if (still || done) return;
    if (e && e.type === 'click') e.preventDefault();
    n++; if (LINES[n]) line.textContent = LINES[n];
    if (n >= 10) { done = true; J.style.transform = ''; return; } /* 지쳐서 제자리 */
    var r = J.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = 24;
    var x = m + Math.random() * Math.max(0, W - r.width - 2 * m), y = 80 + Math.random() * Math.max(0, H - r.height - 80 - m); /* 화면 안 아무 곳 (위 메뉴 아래) */
    var cx = r.left - (J._dx || 0), cy = r.top - (J._dy || 0); J._dx = x - cx; J._dy = y - cy;
    J.style.transform = 'translate(' + J._dx.toFixed(0) + 'px,' + J._dy.toFixed(0) + 'px)';
    J.classList.remove('run'); void J.offsetWidth; J.classList.add('run');
    clearTimeout(back); back = setTimeout(function () { J._dx = J._dy = 0; J.style.transform = ''; }, 2600);
  }
  J.addEventListener('click', run);
  J.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') run(e); }); /* 마우스는 닿기 전에 도망 */
})();
