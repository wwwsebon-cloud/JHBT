const { aiOpen } = require('C:/Users/User/Desktop/JHBT/tools/aitest/ai.js');
const SP = 'C:/Users/User/Desktop/JHBT/tools/v8grab/';
(async () => { const g = await aiOpen(); try {
  await g.js(`u5ThSet('v8'); 1`); await g.sleep(800);
  await g.tap('.u8-go'); await g.until("S && S.phase === 'deploy'", 15000).catch(() => {}); await g.sleep(1500);
  await g.shot(SP + 'hb-place.png');
  const r = await g.js(`JSON.stringify({ ph: S.phase, lA: document.getElementById('hudLivesA').outerHTML.slice(0,300), tm: document.getElementById('hudTimer').textContent, ph2: (document.getElementById('hudPhase')||{}).textContent, tip: (document.getElementById('deployTip')||{}).textContent, sp: document.getElementById('speedSeg').outerHTML.slice(0,300), top: [...document.querySelectorAll('#screen-battle > *')].filter(e => e.offsetWidth).map(e => (e.id || e.className).toString().slice(0,30)), body: document.body.className.slice(0,200) })`);
  process.stdout.write(r + '\n' + JSON.stringify(g.errors.slice(0, 3)) + '\n');
} finally { g.close(); } })().catch(e => { process.stdout.write('실패 ' + e.message + '\n'); process.exit(1); });
