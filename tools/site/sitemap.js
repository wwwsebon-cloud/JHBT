// 사이트맵 (sitemap.xml) 만들기 — node tools/site/sitemap.js (build.js 도 끝에 부른다)
// 2026-12-21: 게임 페이지 (index.html) 는 7MB 가 넘어 구글봇이 앞 2MB 만 읽는다 → 가벼운 홍보 사이트 (about/) 페이지를 사이트맵에 모두 올려
// 구글이 배너 · 설명을 다시 읽어 갈 길을 넓힌다 · lastmod 가 바뀌면 구글이 다시 가져간다
'use strict';
const path = require('path'), fs = require('fs');
const REPO = path.resolve(__dirname, '../..'), SITE = 'https://jihoobattle.kr/';

function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); } /* 한국 날짜 (도구라 서버 시각이 필요 없다) */

function urls() {
  const L = ['', 'about/'], add = d => { const p = path.join(REPO, d); if (fs.existsSync(path.join(p, 'index.html'))) L.push(d + '/'); };
  add('about/dex'); add('about/news');
  const dex = path.join(REPO, 'about/dex');
  if (fs.existsSync(dex)) fs.readdirSync(dex).sort().forEach(id => { if (fs.existsSync(path.join(dex, id, 'index.html'))) L.push('about/dex/' + id + '/'); });
  return L;
}

function writeSitemap(day) {
  day = day || kstDay();
  const pri = u => u === '' ? '1.0' : u === 'about/' ? '0.9' : /^about\/(dex|news)\/$/.test(u) ? '0.7' : '0.5';
  const body = urls().map(u => `<url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod><priority>${pri(u)}</priority></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  fs.writeFileSync(path.join(REPO, 'sitemap.xml'), xml, 'utf8');
  return urls().length;
}

if (require.main === module) console.log(JSON.stringify({ sitemap: writeSitemap(process.argv[2]) }));
module.exports = { writeSitemap };
