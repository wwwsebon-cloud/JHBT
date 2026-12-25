// 홍보 사이트: 지후 상세 정적 페이지 (about/dex/<id>/index.html) — 순수 함수 + 쓰기
'use strict';
const SITE = 'https://jihoobattle.kr';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = s => esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>'); // <b> 만 살린다
const num = n => typeof n === 'number' ? n.toLocaleString('en-US') : esc(n);
const firstSentence = s => { const m = String(s || '').match(/^.*?[.!?。](?=\s|$)/); return (m ? m[0] : String(s || '')).slice(0, 120); };

// 모든 페이지 공통 머리 · 메뉴 · 바닥 (홈 · 목록 · 소식 HTML 도 같은 모양을 손으로 따른다)
function head({ title, desc, url, image, css = ['dex'] }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="지후배틀">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
${image ? `<meta property="og:image" content="${esc(image)}">\n<meta name="twitter:card" content="summary">\n` : ''}<link rel="icon" href="/favicon.ico">
<script id="pcBoot">(function () { var m = window.matchMedia; if (!m) return; var d = document, N = '(max-width: 767px)'; /* 연출판 (html.pc) = 모든 기기 · 움직임 줄이기 · ?pc=0 이면 정적 판 · 휴대폰 (짧은 변 768 미만) 과 좁은 창은 세로 배치 html.pcm */ var F = null; try { var f = /[?&]pc=([01])/.exec(location.search); if (f) sessionStorage.setItem('pcF', f[1]); F = sessionStorage.getItem('pcF'); } catch (e) {} if (F === '0' || m('(prefers-reduced-motion: reduce)').matches) return; var sc = window.screen, ph = !!sc && Math.min(sc.width, sc.height) < 768 && m('(pointer: coarse)').matches && !m('(hover: hover)').matches; /* 휴대폰 = 손가락이 주 입력 + 짧은 변 768 미만 */ if (!ph) { try { var mq = m(N); if (mq.addEventListener) mq.addEventListener('change', function () { location.reload(); }); } catch (e) {} } /* PC 창이 767 을 넘나들면 배치가 바뀐다 */ d.documentElement.classList.add('pc'); if (ph || m(N).matches) d.documentElement.classList.add('pcm'); try { if (sessionStorage.getItem('pcIn')) { sessionStorage.removeItem('pcIn'); d.documentElement.classList.add('pc-in'); } } catch (e) {} d.addEventListener('DOMContentLoaded', function () { window.__pcDcl = 1; }); var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = '/about/css/pc.css'; d.head.appendChild(l); var s = d.createElement('script'); s.src = '/about/js/pc.js'; s.onerror = function () { d.documentElement.classList.remove('pc', 'pcm'); }; d.head.appendChild(s); })();</script>
<link rel="stylesheet" href="/about/css/site.css">
${css.map(c => `<link rel="stylesheet" href="/about/css/${c}.css">`).join('\n')}
<script defer src="/about/vendor/gsap.min.js"></script>
<script defer src="/about/vendor/ScrollTrigger.min.js"></script>
<script defer src="/about/vendor/lenis.min.js"></script>
<script defer src="/about/js/site.js"></script>
</head>`;
}
function nav(cur) {
  const l = (href, t, k) => `<a class="l" href="${href}"${cur === k ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<a class="skip" href="#main">본문으로</a>
<nav class="sn" aria-label="사이트 메뉴"><a class="logo" href="/about/">지후배틀</a>${l('/about/', '홈', 'home')}${l('/about/dex/', '도감', 'dex')}${l('/about/news/', '소식', 'news')}<a class="btn sm" href="https://jihoobattle.kr/">겜하기</a></nav>`;
}
const foot = () => `<footer class="sf"><a href="/about/">홈</a><a href="/about/dex/">도감</a><a href="/about/news/">소식</a><a href="/privacy.html">개인정보 처리방침</a><a href="/terms.html">이용약관</a><p>RE : 지후배틀</p></footer>`;
const pic = (c, cls = '') => c.pic ? `<div class="pt ${cls}"><img src="${esc(c.pic)}" alt="${esc(c.name)}" width="256" height="256" loading="lazy" decoding="async"></div>` : `<div class="pt none ${cls}" role="img" aria-label="${esc(c.name)}">${esc(String(c.name).slice(0, 1))}</div>`;

function renderChar(c, all) {
  const i = all.findIndex(x => x.id === c.id), prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
  const s = c.stats || {};
  const stats = [['체력', num(s.hp)], ['공격', c.atkShow ? esc(c.atkShow) : num(s.atk)], ['공격 간격', c.noAttack || !s.atkSpeed ? '—' : num(s.atkSpeed) + '초'],
    ['사거리', s.rngT ? s.rngT : typeof s.range === 'number' ? (s.range >= 99 ? '맵 전체' : num(s.range) + '칸') : '근접'], ['이동속도', num(s.speed == null ? 1.6 : s.speed)]];
  const desc = c.story ? firstSentence(c.story) : `${c.rarityKo} ${c.role}`;
  return `${head({ title: `${c.name} | 지후배틀 도감`, desc, url: `${SITE}/about/dex/${c.id}/`, image: c.pic ? SITE + c.pic : null })}
<body class="dexd" style="--jc:${esc(c.color)}">
${nav('dex')}
<main id="main">
  <header class="dd-hero wrap">
    <div class="dd-glow" aria-hidden="true"></div>
    ${pic(c, 'dd-pt')}
    <div class="dd-id">
      <p class="dd-tags"><span class="rar ${esc(c.rarity)}">${esc(c.rarityKo)}</span><span class="dd-role">${esc(c.role)}</span></p>
      <h1 class="h dd-name">${esc(c.name)}</h1>
    </div>
  </header>
  ${c.story ? `<section class="story wrap" aria-label="서사"><p class="eyebrow">STORY</p><p class="dd-story" data-rv>${esc(c.story)}</p></section>` : ''}
  <section class="dd-sec wrap" aria-label="능력">
    <p class="eyebrow">ABILITY</p>
    <div class="dd-ab">
      ${c.passive ? `<div class="dd-card" data-rv><h2>패시브</h2><p>${rich(c.passive)}</p></div>` : ''}
      ${c.skill ? `<div class="dd-card" data-rv><h2>스킬</h2><p>${rich(c.skill)}</p></div>` : ''}
    </div>
    ${c.info && c.info.length ? `<dl class="dd-info">${c.info.map(x => `<div data-rv><dt>${esc(x.t)}</dt><dd>${esc(x.d).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl>` : ''}
  </section>
  <section class="dd-sec wrap" aria-label="기본 수치">
    <p class="eyebrow">STATS · Lv1</p>
    <ul class="dd-stats">${stats.map(([k, v]) => `<li data-rv><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
  </section>
  <nav class="dd-pn wrap" aria-label="다른 지후">
    <a href="/about/dex/${esc(prev.id)}/" class="dd-p">${pic(prev)}<span><small>이전</small>${esc(prev.name)}</span></a>
    <a href="/about/dex/" class="btn ghost sm">도감 전체</a>
    <a href="/about/dex/${esc(next.id)}/" class="dd-n"><span><small>다음</small>${esc(next.name)}</span>${pic(next)}</a>
  </nav>
</main>
${foot()}
</body>
</html>
`;
}

// 도감 목록 (about/dex/index.html) — 카드는 미리 다 그려 두고 dex.js 는 숨기기만 (JS 가 없어도 목록이 보인다)
function renderList(all) {
  const roles = [...new Set(all.map(c => c.role.split(' / ')[0]))].sort((a, b) => a.localeCompare(b, 'ko'));
  const rar = [['legend', '전설'], ['epic', '영웅'], ['rare', '희귀'], ['common', '일반']];
  const chip = (k, v, t) => `<button type="button" class="chip" data-${k}="${esc(v)}" aria-pressed="${v ? 'false' : 'true'}">${esc(t)}</button>`;
  return `${head({ title: '지후 도감 | 지후배틀', desc: `지후 ${all.length}명. 다 다르게 이상하다`, url: `${SITE}/about/dex/`, image: `${SITE}/icons/icon-512.png` })}
<body class="dexl">
${nav('dex')}
<main id="main">
  <header class="dl-head wrap"><p class="eyebrow">JIHOO DEX</p><h1 class="h">도감</h1><p class="sub">지후 ${all.length}명. 다 다르게 이상하다</p></header>
  <div class="dl-bar wrap">
    <input id="dlQ" class="dl-q" type="search" placeholder="이름으로 찾기" aria-label="지후 이름으로 찾기" autocomplete="off">
    <div class="dl-chips" role="group" aria-label="등급">${chip('r', '', '전체')}${rar.map(([v, t]) => chip('r', v, t)).join('')}</div>
    <div class="dl-chips" role="group" aria-label="역할">${chip('o', '', '모든 역할')}${roles.map(r => chip('o', r, r)).join('')}</div>
    <p class="dl-count" id="dlN" aria-live="polite">${all.length}명</p>
  </div>
  <ul class="dl-grid wrap" id="dlG">${all.map(c => `<li data-r="${esc(c.rarity)}" data-o="${esc(c.role.split(' / ')[0])}" data-n="${esc(c.name.replace(/\s/g, ''))}" style="--jc:${esc(c.color)}"><a href="/about/dex/${esc(c.id)}/">${pic(c)}<span><b>${esc(c.name)}</b><small>${esc(c.rarityKo)} · ${esc(c.role)}</small></span></a></li>`).join('')}</ul>
  <p class="dl-empty wrap" id="dlE" hidden>그런 지후는 없다</p>
</main>
${foot()}
<script defer src="/about/js/dex.js"></script>
</body>
</html>
`;
}

// about/dex/<id>/index.html 을 모두 쓰고 · 없어진 지후 폴더는 지운다
function bust(html, aboutDir) { /* 사이트 css · js 주소에 내용 해시 (브라우저가 옛 파일을 10분 기억해 새 페이지와 섞이지 않게) */
  const fs = require('fs'), path = require('path'), crypto = require('crypto');
  return html.replace(/\/about\/((?:css|js)\/[\w-]+\.(?:css|js))/g, (m, f) => { try { return m + '?v=' + crypto.createHash('md5').update(fs.readFileSync(path.join(aboutDir, f))).digest('hex').slice(0, 8); } catch (e) { return m; } });
}
function writePages(aboutDir, dex, news) {
  const fs0 = require('fs'), fs = Object.assign({}, fs0, { writeFileSync: (f, h) => fs0.writeFileSync(f, /\.html$/.test(f) ? bust(h, aboutDir) : h) }), path = require('path'), base = path.join(aboutDir, 'dex'), keep = new Set(dex.map(c => c.id));
  fs.mkdirSync(base, { recursive: true });
  for (const d of fs.readdirSync(base, { withFileTypes: true })) if (d.isDirectory() && !keep.has(d.name)) fs.rmSync(path.join(base, d.name), { recursive: true });
  for (const c of dex) { const dir = path.join(base, c.id); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), renderChar(c, dex)); }
  fs.writeFileSync(path.join(base, 'index.html'), renderList(dex));
  if (news) { const F = require('./front.js'); fs.writeFileSync(path.join(aboutDir, 'index.html'), F.renderHome(dex, news)); fs.mkdirSync(path.join(aboutDir, 'news'), { recursive: true }); fs.writeFileSync(path.join(aboutDir, 'news', 'index.html'), F.renderNews(news, dex)); }
  fs.writeFileSync(path.join(aboutDir, '..', '404.html'), require('./front.js').render404(dex)); /* 저장소 맨 위 (사이트 전체의 없는 주소) */
  return dex.length;
}

module.exports = { render404: (...a) => require('./front.js').render404(...a), renderHome: (...a) => require('./front.js').renderHome(...a), renderNews: (...a) => require('./front.js').renderNews(...a), renderChar, renderList, writePages, head, nav, foot, pic, esc, rich };
