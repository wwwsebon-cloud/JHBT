// 폰 배치 화면 (평면 · 위로 밀면 적 진영) 과 전투 중 자동 / 수동 카메라: node tools/aitest/dp-test.js <ph|sm|tab> [사진 폴더]
const { aiOpen } = require('./ai.js');
const k = process.argv[2], size = { ph: '412x915', sm: '360x640', tab: '820x1180' }[k], dir = process.argv[3];
(async () => { const g = await aiOpen({ size, mob: true, q: 'pt=1' }), out = (...a) => console.log(k, ...a), w = ms => new Promise(r => setTimeout(r, ms));
  const swipe = (x, y0, y1, x1 = x) => g.js(`(async () => { const el = document.elementFromPoint(${x}, ${y0}); const f = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1, clientX: x, clientY: y })); f('pointerdown', ${x}, ${y0}); for (let i = 1; i <= 8; i++) { f('pointermove', ${x} + (${x1} - ${x}) * i / 8, ${y0} + (${y1} - ${y0}) * i / 8); await new Promise(r => setTimeout(r, 16)); } f('pointerup', ${x1}, ${y1}); return el.className || el.id || el.tagName; })()`);
  const cam = () => g.js("JSON.stringify({ dp: dpOn() ? [DP.v, +DP.e.toFixed(2)] : 0, mc: mcOn(), z: +CAM.z.toFixed(2), x: Math.round(CAM.x), y: Math.round(CAM.y), M: [MC.s, Math.round(MC.x), Math.round(MC.y)] })");
  try {
    await g.js("profile.deck=['satj','fire','heal','ufo','ice'].filter(x=>CHARS[x]); ['sword','shield'].forEach(x=>profile.deck.length<5&&profile.deck.push(x)); profile.deck.forEach(i=>profile.owned[i]=1); profile.level=20; profile.obNew=0; save(); 1");
    await g.start(); await w(600); await g.js("S.tok.a = 60; placeAt('a', 4, 'satj'); placeAt('a', 7, 'fire'); placeAt('a', 1, 'heal'); placeAt('a', 12, 'ice'); [4,7,1,12].forEach(t => { S.place.e[t] = { id: 'shield', lv: 5 }; }); S.place.a.forEach(p => { if (p) p.lv = 4; }); renderField(); 1"); await w(600); out('배치', await cam());
    out('자리', await g.js("JSON.stringify([4,7,1,12].map(t => { const a = document.querySelector('#field [data-tile=\"' + t + '\"]').getBoundingClientRect(), L = [...document.querySelectorAll('#field > .unit')].map(u => (u.querySelector('.pic, .unit-pic, .portrait, img') || u).getBoundingClientRect()), cx = a.left + a.width / 2, cy = a.top + a.height / 2, b = L.map(r => [r.left + r.width / 2 - cx, r.top + r.height / 2 - cy]).sort((p, q) => Math.hypot(...p) - Math.hypot(...q))[0]; return b && b.map(Math.round); }))"));
    if (dir) await g.shot(`${dir}/dp-${k}-1.png`); out('지후 칸', await g.js("document.querySelector('#field > .unit').outerHTML.slice(0, 400)"));
    const H = +size.split('x')[1], X = +size.split('x')[0] / 2; out('밀기', await swipe(X, H * .6, H * .4)); await w(700); out('적진', await cam()); if (dir) await g.shot(`${dir}/dp-${k}-2.png`);
    await g.js("choosePick('fire'); 1").catch(() => 0); await w(500); out('고른 뒤', await cam());
    await g.js("commitAct ? 1 : 1"); await g.js("beginCombat(); 1"); out('전투', await g.until("S.phase === 'combat'", 8000)); await w(1200); out('자동', await cam());
    out('버튼', JSON.stringify(await g.tap('#ptH .cmt') || 'ok')); await w(300); out('수동', await cam(), await g.js("document.querySelector('#ptH .cmt').textContent"));
    out('끌기', await swipe(X, H * .5, H * .62, X + 60)); await w(300); out('끈 뒤', await cam()); if (dir) await g.shot(`${dir}/dp-${k}-3.png`); await w(900); out('1초 뒤', await cam());
    await g.tap('#ptH .cmt'); await w(1200); out('다시 자동', await cam()); if (dir) await g.shot(`${dir}/dp-${k}-4.png`);
  } catch (e) { out('FAIL', e.message); } out('오류', JSON.stringify(g.errors)); g.close(); process.exit(0); })();
