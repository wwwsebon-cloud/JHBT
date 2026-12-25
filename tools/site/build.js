// 홍보 사이트 (about/) 데이터 · 페이지 만들기 — node tools/site/build.js
// 게임을 헤드리스로 열어 (AI 시험 모드 · 서버 · Firebase 없음) 지후 · 패치노트를 받고 → about/data/*.json · about/dex/<id>/index.html
'use strict';
const path = require('path'), fs = require('fs');
const { aiOpen } = require('../aitest/ai.js');
const { toDex, toNews, writeData } = require('./data.js');
const REPO = path.resolve(__dirname, '../..'), ABOUT = path.join(REPO, 'about');

async function collectRaw(g) {
  return JSON.parse(await g.js(`JSON.stringify((() => {
    const ids = Object.keys(CHARS).filter(seeId);
    const chars = ids.map(id => { const c = CHARS[id];
      return { id, name: c.name, rarity: c.rarity, role: c.role, roleTxt: roleTxt(c), color: (typeof SIG_C !== 'undefined' && SIG_C[id] ? String(SIG_C[id]).split(',')[0] : c.color),
        story: c.story || '', passive: typeof c.passive === 'string' ? c.passive : '', skill: c.skill && typeof c.skill.desc === 'string' ? c.skill.desc : '',
        info: (CHAR_INFO[id] || []), hp: c.hp, atk: c.atk, atkShow: (() => { try { return String(c.atkText ? c.atkText() : dexAtk(c)); } catch (e) { return ''; } })(), noAttack: !!c.noAttack, atkSpeed: c.atkSpeed, range: c.range, rngT: c.rngT, speed: c.speed, portrait: (typeof c.portrait === 'string' ? c.portrait : '') || PORTRAITS[id] || '' }; });
    const notes = PATCH_NOTES.map(n => pnxNorm(n));
    return { chars, notes };
  })())`));
}

// 게임 페이지 설명 (검색 · 공유 미리보기) 의 지후 수를 도감 수에 맞춘다 (2026-12-20 · 문구는 사용자 확정 · 지후가 늘면 이 생성기를 돌릴 때 같이 바뀐다)
const META_DESC = n => `지후끼리 야차까는겜😎 지후 ${n}종을 전부납@치해라!`;
function syncMeta(n) {
  const f = path.join(__dirname, '..', '..', 'index.html'); let s = fs.readFileSync(f, 'utf8'); const d = META_DESC(n), b = s;
  s = s.replace(/(<meta name="description" content=")[^"]*(">)/, `$1${d}$2`).replace(/(<meta property="og:description" content=")[^"]*(">)/, `$1${d}$2`).replace(/(<meta name="twitter:description" content=")[^"]*(">)/, `$1${d}$2`);
  if (s !== b) fs.writeFileSync(f, s, 'utf8');
  const m = path.join(__dirname, '..', '..', 'manifest.webmanifest'), j = fs.readFileSync(m, 'utf8'), j2 = j.replace(/("description": ")[^"]*(")/, `$1${d}$2`); if (j2 !== j) fs.writeFileSync(m, j2, 'utf8');
  return d;
}

async function main() {
  const g = await aiOpen({ lite: true });
  let raw;
  try { raw = await collectRaw(g); if (g.errors.length) console.warn('게임 오류:', g.errors.slice(0, 3)); } finally { g.close(); }
  const dex = toDex(raw), news = toNews(raw);
  writeData(path.join(ABOUT, 'data'), dex, news);
  let pages = 0;
  try { pages = require('./pages.js').writePages(ABOUT, dex, news); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  const meta = syncMeta(dex.length);
  const sitemap = require('./sitemap.js').writeSitemap(); /* 2026-12-21 사이트맵 (구글 색인) */
  console.log(JSON.stringify({ meta, sitemap, dex: dex.length, news: news.length, pages, fireHp: (dex.find(c => c.id === 'fire') || {}).stats }));
}

if (require.main === module) main().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
module.exports = { collectRaw };
