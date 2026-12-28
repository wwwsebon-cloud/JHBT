// 홍보 사이트: 홈 (about/index.html) · 업데이트 소식 (about/news/index.html) — 순수 함수
'use strict';
const SITE = 'https://jihoobattle.kr', PLAY = 'https://jihoobattle.kr/';
const LINKS = [['디스코드', 'https://discord.gg/W28zEPEhej'], ['Threads', 'https://www.threads.com/@1sbeon'], ['인스타그램', 'https://www.instagram.com/sebonstudio']];
const TEASER = ['fire', 'water', 'bknight', 'loan', 'tlight', 'scale'];
const BATTLE = [['fire', 'water', 'bknight', 'scale', 'tlight'], ['loan', 'joker', 'reaper', 'taxj', 'wknight']];
const plainT = s => String(s || '').replace(/<[^>]*>/g, '');
// 고정 시드 뒤섞기 (빌드마다 같은 결과)
function shuffle(a, seed) { a = a.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 16807) % 2147483647; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const TAG = { new: '신규', chg: '변경', up: '상향', dn: '하향' };

function renderHome(dex, news) {
  const { head, nav, foot, pic, esc } = require('./pages.js');
  const by = Object.fromEntries(dex.map(c => [c.id, c]));
  // 집결 연출: 전설 → 영웅 순으로 그림 있는 지후 24명
  const crowd = dex.filter(c => c.pic).slice(0, 24);
  const teaser = TEASER.map(id => by[id]).filter(Boolean);
  const n0 = news[0];
  // ── PC판 재료 ──
  const withPic = dex.filter(c => c.pic);
  const floats = shuffle(withPic, 11).slice(0, 14);
  const all3 = shuffle(withPic, 31), rows = [0, 1, 2].map(k => all3.filter((c, i) => i % 3 === k)); /* 한 번 섞어 세 줄로 나눈다 (모든 지후가 한 번씩) */
  const PB_POS = [[34, 24], [34, 50], [34, 76], [18, 37], [18, 63]]; /* 앞 3 · 뒤 2 (가로 %, 세로 %) · 빨강은 좌우 뒤집기 */
  const pb = BATTLE.flatMap((ids, side) => ids.map(id => by[id]).filter(Boolean).map(c => ({ id: c.id, name: c.name, color: c.color, pic: c.pic, side, rar: c.rarityKo, skill: plainT(c.skill || c.passive) })));
  const deck = shuffle(withPic.filter(c => c.rarity === 'legend' && c.story), 5).slice(0, 12);
  const imgL = c => `<img src="${esc(c.pic)}" alt="" width="256" height="256" loading="lazy" decoding="async">`;
  const feats = [ /* [첫 줄, 둘째 줄 (흐린 글), 설명 (\n = 줄바꿈)] · 둘째 줄이 길면 작게 (.long) · 문구는 사용자 (2026-12-10) */
    [`지후 ${dex.length}명`, '지후는 실존 인물입니다', `화염 지후부터 신호등 지후까지 총 ${dex.length}종의 쌈@뽕한 지후들`],
    ['그냥 냅둬도', '잘 돌아감', '오직 JavaScript만 써서 만든 설치가 필요없는 웹게임 (절대 개발자가 유니티못써서 그런거맞습니다)'],
    ['뭐라고?', '지금 가입하면 다이아 선택 전설 지후 모집권을 100% 준다고? 지금 당장 이 사이트의 링크로 들어가야만 받을 수 있@습니다!', '게임이 안풀려?\n그건 님 실력이다.'],
    ['혼자 막는 디펜스', '같이 막는 협동', '몰려오는 한철이를 막아야한다'],
  ];
  return `${head({ title: '지후배틀이나해라', desc: `지후 ${dex.length}명이 싸우는 웹 게임. 설치 없이 바로.`, url: `${SITE}/about/`, image: `${SITE}/icons/icon-512.png`, css: ['home'] })}
<body class="home">
${nav('home')}
<main id="main">
  <section class="hero" aria-label="지후배틀" data-hold>
    <div class="px-float pc-only" aria-hidden="true">${floats.map((c, i) => `<i style="--jc:${esc(c.color)};--i:${i}">${imgL(c)}</i>`).join('')}</div>
    <div class="px-hold pc-only" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/></svg></div>
    <div class="hero-in">
      <p class="eyebrow hero-e">RE : 지후배틀<small class="hero-c">개발사 SebonStudio · 개발자 Solyening</small></p>
      <h1 class="h hero-t">지후배틀이나\u200b해라</h1>
      <div class="hero-a"><a class="btn" href="${PLAY}">엄 줴줴이야</a><a class="btn ghost" href="/about/dex/">국가공인지후도감</a></div>
    </div>
    <p class="hero-s" aria-hidden="true">SCROLL</p>
  </section>

  <section class="gather mo-only" aria-label="지후들">
    <div class="gather-in">
      <h2 class="h gather-t">지후 <span>${dex.length}</span>마리</h2>
      <ul class="gather-g">${crowd.map(c => `<li style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/" title="${esc(c.name)}">${pic(c)}</a></li>`).join('')}</ul>
    </div>
  </section>

  <section class="px-type pc-only" aria-label="프롬프트만 AI에게 딸깍 던져서 만드는 웹게임은 엄 줴줴이야"><p class="h px-type-t" aria-hidden="true">프롬프트만 AI에게<br>딸깍 던져서 만드는<br>웹게임은<br>엄 줴줴이야</p><p class="px-type-s">일러스트부터 캐릭터 능력치 구상, 밸런스 전부 수제작</p></section>

  <section class="px-river pc-only" aria-label="지후 ${dex.length}마리" data-drag>
    <div class="pr-in">
      <h2 class="h pr-t">지후 <span>${dex.length}</span>마리<small>끌어서 던지슈</small></h2>
      ${rows.map(row => `<ul class="px-row">${row.map(c => `<li style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/" draggable="false">${imgL(c)}<span>${esc(c.name)}</span></a></li>`).join('')}</ul>`).join('\n      ')}
    </div>
  </section>

  <section class="px-battle pc-only" aria-label="전투 시연">
    <div class="pb-in">
      <div class="pb-head"><p class="eyebrow">야차</p><h2 class="h pb-t">놓으면<br>알아서 싸운다</h2><p class="pb-hint">지후를 누르면 스킬이 보여요</p></div>
      <div class="pb-stage">
        <p class="pb-note">실제 인게임과 상이합니다.</p>
        <div class="pb-board" aria-hidden="true"></div>
        ${pb.map((u, i) => { const k = pb.slice(0, i).filter(v => v.side === u.side).length, p = PB_POS[k] || PB_POS[0]; return `<button type="button" class="pb-u s${u.side}" data-i="${i}" style="--jc:${esc(u.color)};left:${u.side ? 100 - p[0] : p[0]}%;top:${p[1]}%" aria-label="${esc(u.name)}"><img src="${esc(u.pic)}" alt="" width="256" height="256" loading="lazy" decoding="async"><span class="pb-hp"><i></i></span></button>`; }).join('')}
        <div class="pb-fx" aria-hidden="true"></div>
        <p class="pb-win h" aria-live="polite"></p>
        <div class="pb-tip" role="status"></div>
      </div>
    </div>
    <script type="application/json" id="pbData">${JSON.stringify(pb).replace(/</g, '\\u003c')}</script>
  </section>

  <section class="feats wrap" aria-label="특징">
    ${feats.map(([a, b, d], i) => `<article class="feat${b.length > 20 ? ' long' : ''}" data-rv><p class="eyebrow">0${i + 1}</p><h2 class="h">${esc(a)}<br><em>${esc(b)}</em></h2><p>${esc(d).replace(/\n/g, '<br>')}</p></article>`).join('\n    ')}
  </section>

  <section class="teaser wrap mo-only" aria-label="도감 맛보기">
    <p class="eyebrow">JIHOO DEX</p>
    <h2 class="h sec-t" data-rv>이런애들이있습니다</h2>
    <ul class="teaser-g">${teaser.map(c => `<li data-rv style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/">${pic(c)}<b>${esc(c.name)}</b><small>${esc(c.story ? c.story.split(/(?<=[.!?])\s/)[0] : c.role)}</small></a></li>`).join('')}</ul>
    <p class="more" data-rv><a class="btn ghost" href="/about/dex/">도감 전체 보기</a></p>
  </section>

  <section class="px-deck pc-only wrap" aria-label="도감 카드" data-drag>
    <div class="pd-head"><p class="eyebrow">JIHOO DEX</p><h2 class="h sec-t">이런애들이있습니다</h2><p class="pd-hint">카드를 누르면 뒤집히고, 옆으로 던지면 다음 지후</p>
      <p class="pd-btns"><button type="button" class="btn ghost sm" data-pd="flip">뒤집기</button><button type="button" class="btn ghost sm" data-pd="next">다음</button><a class="btn sm" href="/about/dex/">도감 전체 보기</a></p></div>
    <div class="pd-stack">${deck.map((c, i) => `<article class="pd-card" tabindex="0" style="--jc:${esc(c.color)};--k:${i}" aria-label="${esc(c.name)}"><div class="pd-f"><div class="pd-pic">${imgL(c)}</div><b class="h">${esc(c.name)}</b><small>${esc(c.rarityKo)} · ${esc(c.role)}</small></div><div class="pd-b"><b class="h">${esc(c.name)}</b><p>${esc(c.story.split(/(?<=[.!?])\s/).slice(0, 4).join(' '))}</p><a href="/about/dex/${esc(c.id)}/">자세히 →</a></div></article>`).join('')}</div>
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
    <h2 class="h outro-t" data-rv>제작자가 장담합니다.<small>지후배틀을 켜고 1분만에 '엄 줴줴이야'가 나올겁니다.</small></h2>
    <p data-rv><a class="btn" href="${PLAY}">엄 줴줴이야</a></p>
    <p class="outro-l" data-rv>${LINKS.map(([t, u]) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`).join('')}</p>
  </section>
</main>
${foot()}
<script defer src="/about/js/battle.js"></script>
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
      ${n.sections.map((s, i, A) => `${s.b && (!i || A[i - 1].b !== s.b) ? `<h3 class="nw-bd">build ${s.b}</h3>` : ''}<section><h3>${esc(s.label)}</h3><ul>${s.items.map(it => newsItem(it, by, esc, pic)).join('')}</ul></section>`).join('')}
    </div>
  </details>`).join('\n  ')}
  </div>
</main>
${foot()}
</body>
</html>
`;
}

// 없는 주소 (GitHub Pages 가 저장소 맨 위 404.html 을 보여 준다 · /about/ 밖 주소도) — 「4 · 지후 · 4」: 가운데 0 자리의 길 잃은 지후는 누르면 도망간다 (about/js/nf.js)
function render404(dex) {
  const { head, nav, foot, esc } = require('./pages.js');
  const L = dex.filter(c => c.pic).map(c => ({ id: c.id, name: c.name, pic: c.pic, color: c.color })), c0 = L[0] || { id: '', name: '지후', pic: '', color: '#fff' };
  return `${head({ title: '여기엔 아무도 없다 | 지후배틀', desc: '길 잃은 지후만 있다', url: `${SITE}/404.html`, image: null, css: ['nf'] }).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">')}
<body>
${nav('')}
<main id="main" class="nf">
  <p class="eyebrow">PAGE NOT FOUND</p>
  <div class="nf-404" aria-label="404"><span aria-hidden="true">4</span><button type="button" class="nf-j" id="nfJ" style="--jc:${esc(c0.color)}" aria-label="길 잃은 지후"><img src="${esc(c0.pic)}" alt="" width="256" height="256"></button><span aria-hidden="true">4</span></div>
  <h1 class="h nf-t">여기엔<br>아무도 없다</h1>
  <p class="nf-s" id="nfLine" aria-live="polite">${esc(c0.name)}도 여기서 길을 잃었다</p>
  <p class="nf-a"><a class="btn" href="/about/">홈으로</a><a class="btn ghost" href="/about/dex/">도감</a><a class="btn ghost" href="${PLAY}">엄 줴줴이야</a></p>
</main>
${foot()}
<script type="application/json" id="nfData">${JSON.stringify(L).replace(/</g, '\\u003c')}</script>
<script defer src="/about/js/nf.js"></script>
</body>
</html>
`;
}

module.exports = { renderHome, renderNews, render404 };
