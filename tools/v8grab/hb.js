// 지후배틀1 테마 HUD 시험: node tools/v8grab/hb.js <사진 폴더> [1280x720] (배치 → 이모티콘 · 스탯 · 접기 → 전투 → 마지막 순간 → 결과)
const path = require('path'), { aiOpen } = require('../aitest/ai.js');
const W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], size = process.argv[3] || '1280x720';
(async () => { let g; try {
  g = await aiOpen({ size }); const shot = n => g.shot(path.join(OUT, `hb-${n}.png`));
  await g.js(`u5ThSet('v8'); 1`); await W(600);
  await g.js('newMatch(), 1'); for (let i = 0; i < 80 && (await g.js('S.phase')) !== 'deploy'; i++) await W(250); await W(700);
  const info = `JSON.stringify({b:document.body.className,ins:VIEW.i,sb:document.getElementById('screen-battle').style.cssText,r:['.battle-topbar','.battle-dock','.battle-bottom','.odds-lab','.odds-wrap','.v4-hud-right'].map(s=>{const e=document.querySelector('#u8root.u8h '+s),r=e&&e.getBoundingClientRect();return s+':'+(r?[r.x,r.y,r.width,r.height].map(Math.round):'-')}),tray:document.getElementById('u8_poolSheet').offsetHeight,st:document.getElementById('u8_bottomStatusLine').textContent,spd:S.speed,units:(S.units||[]).length})`;
  // 지후 놓기: 진짜 마우스로 카드 → 칸
  console.log('card', JSON.stringify(await g.tap('.pool-card'))); await W(300);
  await g.js(`document.querySelectorAll('#field .tile.ally')[9].click(), 1`); await W(900);
  await shot('deploy'); console.log(await g.js(info));
  const top = {}; for (const [id, chk] of [['u8_btnEmo', `!!document.querySelector('.emp')`], ['u8_btnStats', `document.getElementById('statsModal').className+'|'+getComputedStyle(document.getElementById('statsModal')).display`]]) { const t = await g.tap('#' + id); await W(400); top[id] = [JSON.stringify(t).slice(0, 80), await g.js(chk)]; await shot(id); if (id === 'u8_btnEmo') { await g.tap('#' + id); await W(200); top.emoClose = await g.js(`!document.querySelector('.emp')`); } else await g.js(`document.getElementById('statsModal').classList.remove('show'),1`); }
  top.fold = JSON.stringify(await g.tap('#u8_btnTogglePool')); await W(500); top.folded = await g.js(`document.getElementById('u8_poolSheet').offsetHeight+'|'+JSON.stringify(VIEW.i)`); await shot('folded'); await g.tap('#u8_btnTogglePool'); await W(300); top.unfold = await g.js(`document.getElementById('u8_poolSheet').offsetHeight`);
  console.log(JSON.stringify(top));
  const tk = `JSON.stringify([S.tok.a, S.inc.a, S.rr.a, document.querySelector('.u8-tok b').textContent])`, t0 = await g.js(tk); await g.tap('#u8_btnTokRr'); const t1 = await g.js(tk); await g.tap('#u8_btnTokUp'); console.log('토큰 · 업글 · 리롤', t0, '리롤→', t1, '업글→', await g.js(tk)); await shot('token');
  await g.js(`(()=>{const p=document.querySelector('.pool-card');p&&p.click()})(),1`); await W(150); await g.js(`S.phase==='deploy'&&document.querySelectorAll('#field .tile.ally')[4].click(), 1`); await W(700);
  if ((await g.js('S.phase')) === 'deploy') console.log('skip', JSON.stringify(await g.tap('#u8_btnTokGo')));
  for (let i = 0; i < 80 && (await g.js('S.phase')) !== 'combat'; i++) await W(100); await W(2600); await shot('fight'); console.log(await g.js('S.phase'), await g.js(info));
  for (let i = 0; i < 200 && (await g.js('S.phase')) === 'combat'; i++) await W(200); await W(300); await shot('final'); console.log(await g.js('S.phase'));
  await W(2600); await shot('end');
  console.log('errors', JSON.stringify(g.errors));
 } catch (e) { console.log('ERR', e.message); } finally { if (g) g.close(); process.exit(0); } })();
