// 미니 전투 시연의 각본 — 순수 함수 (같은 시드 → 같은 결과) · 브라우저는 window.PB · 시험은 require
// units: [{ side: 0 | 1 }] (앞 5 = 파랑) · 결과 { events: [{ t, from, to, dmg, kill }], win, end }
(function (root) {
  function battleScript(units, seed) {
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var hp = units.map(function () { return 100; }), ev = [], t = 0;
    function alive(side) { return units.some(function (u, i) { return u.side === side && hp[i] > 0; }); }
    for (var round = 0; round < 60 && alive(0) && alive(1); round++) {
      // 한 바퀴: 살아 있는 지후가 무작위 순서로 한 번씩 친다
      var order = units.map(function (u, i) { return i; }).filter(function (i) { return hp[i] > 0; });
      for (var k = order.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), x = order[k]; order[k] = order[j]; order[j] = x; }
      for (var o = 0; o < order.length; o++) {
        var a = order[o]; if (hp[a] <= 0) continue;
        var foes = units.map(function (u, i) { return i; }).filter(function (i) { return units[i].side !== units[a].side && hp[i] > 0; });
        if (!foes.length) break;
        // 가장 약한 적을 노리는 일이 많다 (보는 맛: 쓰러지는 지후가 생긴다)
        foes.sort(function (p, q) { return hp[p] - hp[q]; });
        var to = rnd() < 0.6 ? foes[0] : foes[Math.floor(rnd() * foes.length)];
        var dmg = Math.min(hp[to], 9 + Math.floor(rnd() * 15) + (rnd() < 0.15 ? 14 : 0));
        hp[to] -= dmg; t += 0.32 + rnd() * 0.2;
        ev.push({ t: Math.round(t * 100) / 100, from: a, to: to, dmg: dmg, kill: hp[to] <= 0 });
      }
    }
    return { events: ev, win: alive(0) ? 0 : 1, end: Math.round((t + 0.8) * 100) / 100 };
  }
  var api = { battleScript: battleScript };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PB = api;
})(this);
