const { aiOpen } = require('C:/Users/User/Desktop/JHBT/tools/aitest/ai.js');
const SP = 'C:/Users/User/Desktop/JHBT/tools/v8grab/';
const which = process.argv[2] || 'units,gacha,quest,ach';
(async () => { const g = await aiOpen(); try {
  await g.js(`u5ThSet('v8'); 1`); await g.sleep(1000);
  const C = { units: "u2Go('units')", gacha: "openTab('gacha')", quest: "u2Go('battle'); u2Set({ qs: 'quest' })", ach: "u2Set({ qs: 'ach' })", main: "u2Set({ qs: 'main' })" };
  for (const n of which.split(',')) { try { await g.js(C[n] + '; 1'); } catch (e) { process.stdout.write(n + ' 실패 ' + e.message + '\n'); } await g.sleep(2800); await g.shot(SP + 'g-' + n + '.png'); process.stdout.write(n + ' ' + (await g.js(`(document.querySelector('#u8root .screen')||{}).id || u5Key(u3Vals())`)) + '\n'); }
  process.stdout.write(JSON.stringify(g.errors.slice(0, 3)) + '\n');
} finally { g.close(); } })().catch(e => { process.stdout.write('실패 ' + e.message + '\n'); process.exit(1); });
