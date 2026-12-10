// 홍보 사이트: 홈 (about/index.html) · 업데이트 소식 (about/news/index.html) — 순수 함수
'use strict';
const SITE = 'https://jihoobattle.kr', PLAY = 'https://jihoobattle.kr/';
const LINKS = [['디스코드', 'https://discord.gg/W28zEPEhej'], ['Threads', 'https://www.threads.com/@1sbeon'], ['인스타그램', 'https://www.instagram.com/sebonstudio']];
const TEASER = ['fire', 'water', 'bknight', 'loan', 'tlight', 'scale'];
const TAG = { new: '신규', chg: '변경', up: '상향', dn: '하향' };

function renderHome(dex, news) {
  const { head, nav, foot, pic, esc } = require('./pages.js');
  const by = Object.fromEntries(dex.map(c => [c.id, c]));
  // 집결 연출: 전설 → 영웅 순으로 그림 있는 지후 24명
  const crowd = dex.filter(c => c.pic).slice(0, 24);
  const teaser = TEASER.map(id => by[id]).filter(Boolean);
  const n0 = news[0];
  const feats = [
    [`지후 ${dex.length}명`, '다 다르게 이상하다', '불 붙은 국왕부터 세금 걷는 지후, 빨간불에 움직이면 쏘는 신호등까지.'],
    ['놓고 기다리면', '알아서 싸운다', '판에 지후를 놓으면 끝. 이기는지 지는지는 지켜보면 안다.'],
    ['라운드마다 토큰', '아끼면 이긴다', '지금 쓸지, 다음 라운드에 몰아 쓸지. 그게 실력이다.'],
    ['혼자 막는 디펜스', '같이 막는 협동', '한철 마을이 몰려온다. 몇 웨이브까지 버티는지가 자랑이다.'],
  ];
  return `${head({ title: '지후배틀 해라', desc: `지후 ${dex.length}명이 싸우는 웹 게임. 설치 없이 바로.`, url: `${SITE}/about/`, image: `${SITE}/icons/icon-512.png`, css: ['home'] })}
<body class="home">
${nav('home')}
<main id="main">
  <section class="hero" aria-label="지후배틀">
    <div class="hero-in">
      <p class="eyebrow hero-e">RE : 지후배틀</p>
      <h1 class="h hero-t">지후배틀 해라</h1>
      <div class="hero-a"><a class="btn" href="${PLAY}">지금 플레이</a><a class="btn ghost" href="/about/dex/">도감 보기</a></div>
    </div>
    <p class="hero-s" aria-hidden="true">SCROLL</p>
  </section>

  <section class="gather" aria-label="지후들">
    <div class="gather-in">
      <h2 class="h gather-t">지후 <span>${dex.length}</span>명</h2>
      <ul class="gather-g">${crowd.map(c => `<li style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/" title="${esc(c.name)}">${pic(c)}</a></li>`).join('')}</ul>
    </div>
  </section>

  <section class="feats wrap" aria-label="특징">
    ${feats.map(([a, b, d], i) => `<article class="feat" data-rv><p class="eyebrow">0${i + 1}</p><h2 class="h">${esc(a)}<br><em>${esc(b)}</em></h2><p>${esc(d)}</p></article>`).join('\n    ')}
  </section>

  <section class="teaser wrap" aria-label="도감 맛보기">
    <p class="eyebrow">JIHOO DEX</p>
    <h2 class="h sec-t" data-rv>이런 애들이 있다</h2>
    <ul class="teaser-g">${teaser.map(c => `<li data-rv style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/">${pic(c)}<b>${esc(c.name)}</b><small>${esc(c.story ? c.story.split(/(?<=[.!?])\s/)[0] : c.role)}</small></a></li>`).join('')}</ul>
    <p class="more" data-rv><a class="btn ghost" href="/about/dex/">도감 전체 보기</a></p>
  </section>

  ${n0 ? `<section class="latest wrap" aria-label="최근 업데이트">
    <p class="eyebrow">LATEST UPDATE</p>
    <a class="latest-c" href="/about/news/" data-rv>
      <span class="latest-v">${esc(n0.vShow)} <small>${esc(n0.date)}</small></span>
      <b class="h">${esc(n0.title)}</b>
      ${n0.hl.length ? `<ul>${n0.hl.map(h => `<li>${esc(h.t)}${h.s ? ` <small>${esc(h.s)}</small>` : ''}</li>`).join('')}</ul>` : ''}
      <span class="latest-m">업데이트 소식 →</span>
    </a>
  </section>` : ''}

  <section class="outro" aria-label="시작하기">
    <h2 class="h outro-t" data-rv>그러니까<br>지후배틀 해라</h2>
    <p data-rv><a class="btn" href="${PLAY}">지금 플레이</a></p>
    <p class="outro-l" data-rv>${LINKS.map(([t, u]) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`).join('')}</p>
  </section>
</main>
${foot()}
<script defer src="/about/js/home.js"></script>
</body>
</html>
`;
}

function newsItem(it, by, esc, pic) {
  const c = it.id && by[it.id];
  const who = c ? `<a class="ni-who" href="/about/dex/${esc(c.id)}/">${pic(c)}</a>` : '';
  if (Array.isArray(it.ch)) return `<li class="ni bal">${who}<div><b>${esc(c ? c.name : it.id)}</b>${it.ch.map(([d, k, v]) => `<span class="ni-ch ${d === '+' ? 'up' : 'dn'}"><i aria-label="${d === '+' ? '상향' : '하향'}">${d === '+' ? '▲' : '▼'}</i>${esc(k)} <em>${esc(v)}</em></span>`).join('')}</div></li>`;
  const tag = it.tag && TAG[it.tag] ? `<i class="ni-tag ${esc(it.tag)}">${TAG[it.tag]}</i>` : '';
  return `<li class="ni">${who}<div>${tag}<b>${esc(it.t || (c && c.name) || '')}</b>${it.s ? ` <small>${esc(it.s)}</small>` : ''}</div></li>`;
}

function renderNews(news, dex) {
  const { head, nav, foot, pic, esc } = require('./pages.js');
  const by = Object.fromEntries(dex.map(c => [c.id, c]));
  return `${head({ title: '업데이트 소식 | 지후배틀', desc: `지후배틀 업데이트 ${news.length}번의 기록`, url: `${SITE}/about/news/`, image: `${SITE}/icons/icon-512.png`, css: ['news'], light: true })}
<body class="light newsp">
${nav('news')}
<main id="main">
  <header class="wrap nw-head"><p class="eyebrow">PATCH NOTES</p><h1 class="h">업데이트 소식</h1></header>
  <div class="wrap nw-list">
  ${news.map((n, i) => `<details class="nw"${i === 0 ? ' open' : ''}>
    <summary><span class="nw-v">${esc(n.vShow)}</span><span class="nw-t">${esc(n.title)}</span><span class="nw-d">${esc(n.date)}</span></summary>
    <div class="nw-b">
      ${n.hl.length ? `<ul class="nw-hl">${n.hl.map(h => `<li><b>${esc(h.t)}</b>${h.s ? `<small>${esc(h.s)}</small>` : ''}</li>`).join('')}</ul>` : ''}
      ${n.sections.map(s => `<section><h3>${esc(s.label)}</h3><ul>${s.items.map(it => newsItem(it, by, esc, pic)).join('')}</ul></section>`).join('')}
    </div>
  </details>`).join('\n  ')}
  </div>
</main>
${foot()}
</body>
</html>
`;
}

module.exports = { renderHome, renderNews };
