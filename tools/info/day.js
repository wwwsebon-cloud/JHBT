// 하루치 패치노트를 「어제 → 지금」 한 벌로 (인포그래픽 pn-shot.js · 공지 post-patch.js --day 가 같이 쓴다 · 게임 안 패치노트는 그대로)
//   밸런스: 같은 지후의 같은 항목은 처음 이전 값 → 마지막 이후 값 하나로 · 처음과 같아졌으면 뺀다
//   손으로 고칠 것 (올렸다 내린 시스템 줄 · 그날 새로 생긴 것의 조정) 은 아래 FIX 에 버전마다 적는다
//     drop: 뺄 줄의 제목 · dropBal: [[지후 id, 항목]] · add: { 갈래: [줄] } (그 갈래 맨 위에) · hl: { 핵심 제목: 새 보충 글 } ({n} = 밸런스 지후 수)
const FIX = {
  'R4.15': {
    drop: ['GMO 비료', '큰 칼날은 큰 한 방에만'], /* 오늘 새로 생긴 것의 조정 */
    add: { ult: [{ id: 'growth', t: 'GMO 비료', s: '무작위 아군 셋에게 [양분] · 55초' }] },
  },
  'R4.12': {
    drop: ['레벨업 공격력 하향', '레벨업 체력 상향', '탱커 레벨업 체력 상향', '탱커 레벨업 공격력 하향', '레벨업 공격력 상향', '레벨업 체력 하향'], /* 체력은 어제 값으로 돌아왔다 */
    dropBal: [['assassin', '[확인사살]']], /* 오늘 새로 생긴 필살기 */
    add: { system: [{ tag: 'up', t: '레벨업 공격력 상향', s: 'Lv5 ×2.4 → ×3' }] },
    hl: { '대규모 밸런스 패치': '{n}종' },
  },
};
const cut = v => { const i = String(v).indexOf(' → '); return i < 0 ? null : [String(v).slice(0, i).trim(), String(v).slice(i + 3).trim()]; };
const num = s => { const m = /^([+−-]?)\s*([\d,.]+)/.exec(s); return m ? (m[1] && m[1] !== '+' ? -1 : 1) * parseFloat(m[2].replace(/,/g, '')) : null; };
const unit = s => (/^[+−-]?[\d,.]+(\D*)$/.exec(s) || [])[1]; /* '28초' → '초' · 숫자 하나가 아니면 undefined */
const same = (a, b) => a === b || (num(a) != null && num(a) === num(b) && unit(a) != null && unit(b) != null); /* 이전 값에는 단위를 안 적는다 */
function balance(items) { // build 순서대로 합친다
  const by = new Map();
  [...items].sort((a, b) => (a.b || 0) - (b.b || 0)).forEach(it => { const L = by.get(it.id) || []; by.set(it.id, L);
    (it.ch || []).forEach(([d, k, v]) => { const o = L.find(x => x.k === k), c = cut(v); if (!o) { L.push({ k, d, v, c, d0: d }); return; }
      if (!c || !o.c) { Object.assign(o, { d, v, c }); return; }
      const up = num(c[1]) > num(c[0]) ? d : d === '+' ? '-' : '+', a = num(o.c[0]), z = num(c[1]); /* up = 값이 커질 때의 방향 */
      o.c = [o.c[0], c[1]]; o.v = o.c.join(' → '); o.d = a == null || z == null ? d : z > a ? up : up === '+' ? '-' : '+'; }); });
  return [...by].map(([id, L]) => ({ id, ch: L.filter(x => !(x.c && same(x.c[0], x.c[1]))).map(x => [x.d, x.k, x.v]) })).filter(x => x.ch.length);
}
function dayMerge(n) { // n = { v, hl, sections: [{ k, items }] } → 새 객체 (원본은 그대로)
  if (!n || !(n.sections || []).some(s => s.k)) return n; /* 예전 형식 */
  const F = FIX[n.v] || {}, drop = new Set(F.drop || []), add = { ...(F.add || {}) }, all = n.sections.flatMap(s => s.items.map(i => i.t));
  for (const t of drop) if (!all.includes(t)) throw new Error(`day.js FIX: 패치노트에 없는 줄 「${t}」`);
  const sections = n.sections.map(s => { let L = s.items.filter(i => !drop.has(i.t));
    if (s.k === 'balance') L = balance(L).map(x => ({ ...x, ch: x.ch.filter(c => !(F.dropBal || []).some(d => d[0] === x.id && d[1] === c[1])) })).filter(x => x.ch.length);
    if (add[s.k]) L = [...add[s.k], ...L]; return { ...s, items: L }; }).filter(s => s.items.length);
  const N = ((sections.find(s => s.k === 'balance') || {}).items || []).length;
  return { ...n, sections, hl: (n.hl || []).map(h => (F.hl && F.hl[h.t] ? { ...h, s: F.hl[h.t].replace('{n}', N) } : h)) };
}
module.exports = { dayMerge };
