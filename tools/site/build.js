// 홍보 사이트 (about/) 데이터 · 페이지 만들기 — node tools/site/build.js
// 게임을 헤드리스로 열어 (AI 시험 모드 · 서버 · Firebase 없음) 지후 · 패치노트를 받고 → about/data/*.json · about/dex/<id>/index.html
'use strict';
const path = require('path');
const { aiOpen } = require('../aitest/ai.js');
const { toDex, toNews, writeData } = require('./data.js');
const REPO = path.resolve(__dirname, '../..'), ABOUT = path.join(REPO, 'about');

async function collectRaw(g) {
  return JSON.parse(await g.js(`JSON.stringify((() => {
    const ids = Object.keys(CHARS).filter(seeId);
    const chars = ids.map(id => { const c = CHARS[id];
      return { id, name: c.name, rarity: c.rarity, role: c.role, roleTxt: roleTxt(c), color: (typeof SIG_C !== 'undefined' && SIG_C[id] ? String(SIG_C[id]).split(',')[0] : c.color),
        story: c.story || '', passive: typeof c.passive === 'string' ? c.passive : '', skill: c.skill && typeof c.skill.desc === 'string' ? c.skill.desc : '',
        info: (CHAR_INFO[id] || []), hp: c.hp, atk: c.atk, atkShow: (() => { try { return String(c.atkText ? c.atkText() : dexAtk(c)); } catch (e) { return ''; } })(), noAttack: !!c.noAttack, atkSpeed: c.atkSpeed, range: c.range, speed: c.speed, portrait: (typeof c.portrait === 'string' ? c.portrait : '') || PORTRAITS[id] || '' }; });
    const notes = PATCH_NOTES.map(n => pnxNorm(n));
    return { chars, notes };
  })())`));
}

async function main() {
  const g = await aiOpen({ lite: true });
  let raw;
  try { raw = await collectRaw(g); if (g.errors.length) console.warn('게임 오류:', g.errors.slice(0, 3)); } finally { g.close(); }
  const dex = toDex(raw), news = toNews(raw);
  writeData(path.join(ABOUT, 'data'), dex, news);
  let pages = 0;
  try { pages = require('./pages.js').writePages(ABOUT, dex, news); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  console.log(JSON.stringify({ dex: dex.length, news: news.length, pages, fireHp: (dex.find(c => c.id === 'fire') || {}).stats }));
}

if (require.main === module) main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
module.exports = { collectRaw };
