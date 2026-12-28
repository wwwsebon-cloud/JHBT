// 홍보 사이트 데이터: 게임에서 받은 원본 → 도감 (dex.json) · 소식 (news.json) — 순수 함수
'use strict';
const RARITY_KO = { legend: '전설', epic: '영웅', rare: '희귀', common: '일반' };
const RARITY_ORDER = ['legend', 'epic', 'rare', 'common'];
const SECTION_KO = { event: '이벤트', char: '신규 지후', rework: '리워크', ult: '필살기', rank: 'S랭크', defense: '디펜스', system: '시스템', balance: '밸런스', fix: '버그 수정' };

// <b> 만 남기고 나머지 태그는 지운다 (<br> 은 띄어쓰기)
const clean = h => String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<(?!\/?b>)[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const plain = h => clean(h).replace(/<\/?b>/g, '');

function toDex(raw) {
  const rank = r => { const i = RARITY_ORDER.indexOf(r); return i < 0 ? 9 : i; };
  return raw.chars.map(c => ({
    id: c.id, name: plain(c.name), rarity: c.rarity, rarityKo: RARITY_KO[c.rarity] || c.rarity, role: plain(c.roleTxt || c.role),
    color: c.color || '#888888', story: plain(c.story) || null, passive: clean(c.passive), skill: clean(c.skill),
    info: (c.info || []).map(([t, d]) => ({ t: plain(t), d: String(d || '').replace(/<[^>]+>/g, '').trim() })),
    stats: { hp: c.hp, atk: c.atk, atkSpeed: c.atkSpeed, range: c.range, speed: c.speed }, atkShow: plain(c.atkShow) || null, noAttack: !!c.noAttack,
    pic: c.portrait ? '/' + String(c.portrait).replace(/^\/+/, '') : null,
  })).sort((a, b) => rank(a.rarity) - rank(b.rarity) || a.name.localeCompare(b.name, 'ko'));
}

const verNum = v => String(v).replace(/^R/, '').split('.').map(Number);
const verCmp = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (y[i] || 0) - (x[i] || 0); if (d) return d; } return 0; };

// 줄마다 b (나온 build) 가 있으면 새 build 부터 나눈다 (R4.11 build 23~ · 게임의 pnxBlds 와 같게)
function byBuild(n) {
  const L = (n.sections || []).filter(s => s.items && s.items.length); if (!L.some(s => s.items.some(it => it.b))) return L;
  const B = it => it.b || (n.build || [1])[0];
  return [...new Set(L.flatMap(s => s.items.map(B)))].sort((x, y) => y - x).flatMap(b => L.map(s => ({ ...s, b, items: s.items.filter(it => B(it) === b) })).filter(s => s.items.length));
}

function toNews(raw) {
  return raw.notes.map(n => ({
    v: n.v, vShow: 'v' + String(n.v).replace(/^R/, ''), date: n.date, title: plain(n.title),
    hl: (n.hl || []).map(h => ({ t: plain(h.t), s: plain(h.s) })),
    sections: byBuild(n).map(s => ({ ...(s.b ? { b: s.b } : {}), k: s.k, label: SECTION_KO[s.k] || plain(s.title) || s.k, items: s.items })),
  })).sort((a, b) => verCmp(a.v, b.v));
}

function writeData(dir, dex, news) {
  const fs = require('fs'), path = require('path');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'dex.json'), JSON.stringify(dex));
  fs.writeFileSync(path.join(dir, 'news.json'), JSON.stringify(news));
}

module.exports = { toDex, toNews, writeData, clean, plain, RARITY_KO, SECTION_KO };
