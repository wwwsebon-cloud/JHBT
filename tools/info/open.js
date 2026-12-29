// 인포그래픽 틀 (tools/info/sheet.html) 을 열고 게임에서 자료를 가져온다 — pn-shot.js · tier-shot.js 가 쓴다 (서버 불필요 · AI 시험 모드라 실서버를 안 건드린다)
const fs = require('fs'), path = require('path'), { aiOpen } = require('../aitest/ai.js');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'infographics'), ART = path.join(ROOT, '지후초상화');
function original(name) { /* 신규 지후 표지용 큰 원본 (지후초상화/<이름> 지후 (등급).PNG) · 없으면 게임 그림 (256) */
  let f; try { f = fs.readdirSync(ART).find(x => new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( 지후)?( \\((일반|희귀|영웅|전설)\\))?\\.(png|jpe?g|webp)$', 'i').test(x)); } catch (e) {} return f ? '/' + encodeURIComponent('지후초상화') + '/' + encodeURIComponent(f) : '';
}
async function openSheet(pick) { // pick(g) → { data, ids } · 돌려주는 것 { g, data, chars }
  const g = await aiOpen({ size: '1280x720' });
  try {
    if (!g.ready) throw new Error('게임이 켜지지 않았어요');
    const { data, ids } = await pick(g);
    const chars = JSON.parse(await g.js(`JSON.stringify(Object.fromEntries(${JSON.stringify([...new Set(ids)])}.filter(id => CHARS[id]).map(id => [id, { n: CHARS[id].name.replace(/ 지후$/, ''), i: PORTRAITS[id] || CHARS[id].portrait || '', c: SIG_C[id] || '' }])))`));
    for (const c of Object.values(chars)) { if (c.i && !/^(data:|https?:|\/)/.test(c.i)) c.i = '/' + c.i; c.o = original(c.n); }
    await g.send('Page.navigate', { url: g.url.replace(/index\.html.*$/, 'tools/info/sheet.html') });
    for (let i = 0; i < 60; i++) { await g.sleep(100); if (await g.page('!!window.INFO && document.readyState === "complete"').catch(() => false)) break; }
    g.errors.length = 0; return { g, data, chars };
  } catch (e) { g.close(); throw e; }
}
async function clipPages(g, name, pages) { /* 예전 장을 지우고 <이름>.png · -2.png … 로 */
  const re = new RegExp('^' + name.replace(/\./g, '\\.') + '(-\\d+)?\\.png$'); fs.readdirSync(OUT).filter(f => re.test(f)).forEach(f => fs.unlinkSync(path.join(OUT, f)));
  const files = []; for (let i = 0; i < pages; i++) { const f = path.join(OUT, name + (i ? '-' + (i + 1) : '') + '.png'); await g.clip(f, 0, i * 1350, 1080, 1350); files.push(path.relative(ROOT, f).replace(/\\/g, '/')); } return files;
}
module.exports = { openSheet, clipPages, ROOT, OUT };
