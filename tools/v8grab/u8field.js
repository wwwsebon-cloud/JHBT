// ═════════ 지후배틀1 전장 (v8.1 arena · 원본 tools/v8grab/u8field.js) ═════════
// 격자 · 칸 · 이름표는 CSS (u8field.css) · 전투 중 지후는 캔버스라 여기서 같은 모양으로 그린다 · 이 테마는 2D 고정 (3D · 회전 카메라는 켤 수 없다)
const U8F = { q: [], busy: false, hp: ['#32c979', '#eb5966'] };
const bsOn = k => k === 'flat2d' && u8On() ? true : !!BSET[k]; /* 전투 설정 스위치 모습 (저장된 값은 그대로 · 다른 테마로 돌아가면 예전대로) */
const bsRows = () => u8On() ? BSET_ROWS.filter(x => x[0] !== 'cam3d').map(x => x[0] === 'flat2d' ? ['flat2d', '2D 모드', '지후배틀1 테마는 늘 2D'] : x) : BSET_ROWS;
function bsLock(k) { if (k !== 'flat2d' && k !== 'cam3d' || !u8On()) return false; try { u2Toast('지후배틀1 테마는 2D 로만 할 수 있습니다'); } catch (e) {} return true; }
function u8ThApply() { /* 테마가 바뀌면: 지후 그림을 새로 · 다음 전장을 다시 맞춘다 */
  CV.spr.clear(); (S.units || []).forEach(u => { u._cvB = null; }); const f = $('field'); if (f) f.style.width = ''; viewDirty();
  if ($('screen-battle').classList.contains('active') && S.phase !== 'idle') b2dApply();
}
function u8Grid() { /* 카메라 판의 [격자] */
  const z = $('camZoom'); if (!z || $('u8_grid')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'u8_grid'; b.textContent = '격자'; b.setAttribute('aria-label', '격자 보기');
  b.onclick = e => { e.stopPropagation(); BSET.grid = !BSET.grid; bsetApply(); }; z.appendChild(b);
}
function u8Body(u, q, low) { /* 몸통: 그림자 + 테두리 (아군 검정 · 적 회색) + 초상화 */
  const src = cvPic(u), red = u._cvRed | 0, m = u._cvB, aura = u._cvAura, art = !!u._cvArt, spy = u._cvSpy; if (m && m.r3 === 'V' && m.red === red && m.src === src && m.q === q && m.aura === aura && m.art === art && m.spy === spy && m.low === low && m.side === u.side) return m.spr;
  const D = cvD(u), R = D / 2, W = D + CV_PAD * 2, opp = u.side === OPP(), emoji = (CHARS[u.id] || SUMMONS[u.id] || {}).emoji;
  const spr = cvSprite(['v8b', src ? cvSrcId(src) : 'e' + emoji, D, opp ? 1 : 0, spy ? 1 : 0, aura || '', low ? 1 : 0, art ? 1 : 0, red].join('|'), W, W, q, g => {
    const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); }; g.translate(W / 2, W / 2);
    if (!low) { g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 9 * q; g.shadowOffsetY = 3.5 * q; disc(R + 2, '#222'); g.restore(); }
    if (art) { g.globalAlpha = 0.25; disc(R + 10, '#f0b428'); g.globalAlpha = 1; } if (aura) { g.globalAlpha = 0.35; disc(R + 11, aura); g.globalAlpha = 1; } if (spy) disc(R + 7, 'rgba(255,255,255,.7)');
    disc(R + (spy ? 5 : 3), aura || (spy ? '#5b2a6e' : opp ? '#777' : '#222')); disc(R, '#f0efe9');
    if (src) { const im = cvImg(src); if (!im.complete || !im.naturalWidth) return false; g.save(); g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.clip(); const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(D / iw, D / ih); g.drawImage(im, -iw * s / 2, -ih * s / 2, iw * s, ih * s); if (red) { g.fillStyle = 'rgba(225,24,12,' + [0, 0.18, 0.32, 0.48][red] + ')'; g.fillRect(-R, -R, D, D); } g.restore(); }
    else { g.fillStyle = '#111'; g.font = `${Math.round(D * 0.55)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji || '?', 0, D * 0.04); }
    return true; });
  if (spr) u._cvB = { src, q, aura, art, spy, low, side: u.side, spr, r3: 'V', red };
  return spr;
}
function u8Seg(c, q, x, y, w, h, f, col, bg) { /* 막대 하나 (바탕 + 앞에서부터 f 만큼) */
  const mk = (col2, o) => cvSprite(['v8h', col2, w, h].join('|'), w + 2, h + 2, q, g => { if (o) { g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.beginPath(); g.roundRect(0.5, 0.5, w + 1, h + 1, h / 2 + 0.5); g.stroke(); } g.fillStyle = col2; g.beginPath(); g.roundRect(1, 1, w, h, h / 2); g.fill(); return true; });
  const a = mk(bg, true), b = f > 0 && mk(col); if (a) c.drawImage(a, x - 1, y - 1, w + 2, h + 2); if (b) { const p = 1 + w * Math.min(1, f), s = b.width / (w + 2); c.drawImage(b, 0, 0, p * s, b.height, x - 1, y - 1, p, h + 2); }
}
function u8Bar(c, u, q, R, f, spv, hasSk, fu, ally, nohp) { /* v8.1 순서: 체력 (오른쪽에 숫자) → 쉴드 → 스킬 · 필살기 줄만 더했다 */
  const W = 54, full = u.baseMaxHp || u.maxHp, t = hbTxt(Math.max(0, Math.ceil(u.hp))), tw = nohp ? 0 : 4 + 7.8 * hbTxt(Math.ceil(full)).length, x = -(W + tw) / 2; let y = R + 5;
  u8Seg(c, q, x, y, W, 6, f, u.bzC || U8F.hp[ally ? 0 : 1], 'rgba(0,0,0,.55)');
  if (u.cutFrac > 0) { const w = W * clamp(u.cutFrac, 0, 1); c.fillStyle = '#2b2b2b'; c.fillRect(x + W - w, y, w, 6); } if (u.hg && u.hg.v > 0) { c.fillStyle = '#bcc5cf'; c.fillRect(x + W * f, y, Math.min(W * clamp(u.hg.v / full, 0, 1), W * (1 - f)), 6); }
  if (!nohp) { c.font = `800 13px ${CV_FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(t, x + W + 4, y + 4.5); c.fillStyle = '#171717'; c.fillText(t, x + W + 4, y + 3.5); }
  if (u.rnX) rnDot(c, x - 6, y + 3, q); y += 10;
  const sh = (u.shield || 0) + (u.satSh || 0); if (sh > 0 || u.maxShield > 0) { u8Seg(c, q, -W / 2, y, W, 4, clamp(sh / Math.max(u.maxShield > 0 ? u.maxShield : full, sh, 1), 0, 1), '#65cfff', 'rgba(0,0,0,.4)'); y += 7; }
  if (hasSk) { u8Seg(c, q, -W / 2, y, W, 4, spv, '#ff9b32', 'rgba(0,0,0,.45)'); y += 7; } if (u.ult) u8Seg(c, q, -W / 2, y, W, 4, fu, fu >= 1 ? '#f2c94c' : '#e5322d', 'rgba(0,0,0,.45)');
}
function u8Lv(c, u, q, R) { /* 오른쪽 아래 금색 동그라미 */
  const t = String(lvShow(u)), s = cvSprite('v8l|' + t, 26, 26, q, g => { const gr = g.createLinearGradient(2, 2, 24, 24); gr.addColorStop(0, '#c98a1d'); gr.addColorStop(1, '#e8b84b'); g.fillStyle = gr; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(13, 13, 10.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#1a1205'; g.font = `900 13px ${CV_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 13, 13.8); return true; });
  if (s) c.drawImage(s, R * 0.76 - 13, R * 0.76 - 13, 26, 26);
}
function u8Num(t, amount, opts, isNum) { /* 피해 숫자: 굵은 글씨 + 검은 테두리 · 0.7초 동안 위로 */
  let txt = String(amount), fill = '#ff4040', fs = 20, lw = 5;
  if (isNum) { txt = (opts.critHit && !opts.stamp ? '💥' : '') + (opts.heal ? '+' : '-') + amount + (opts.dot ? '🔥' : ''); fs = 24; if (opts.heal) fill = '#2fd35a'; else if (opts.critHit || opts.stamp) { fill = '#ff9d00'; fs = opts.stamp ? 38 : 31; lw = 6; } else if (opts.dot) fill = '#ff8a8a'; else fill = t.side === ME() ? '#ff3b3b' : '#fff'; }
  else if (opts.heal) fill = '#4be37a'; else if (opts.crit) { fill = '#ffd23f'; fs = 23; }
  const now = performance.now(), q = (DNQ.get(t) || []).filter(v => now - v < 380), ln = Math.min(q.length, 3); q.push(now); DNQ.set(t, q);
  CVF.over.push({ k: 'num', v8: lw, t0: now, ms: opts.stamp || opts.big ? 1000 : 700, x: t.x, y: t.y - 20, ox: ln ? (ln % 2 ? 18 : -18) : Math.random() * 8 - 4, ln, txt, fill, col: '#000', fs, isNum, args: [t, amount, opts] });
}
function u8NumDraw(c, e, p, X, Y) { const k = 1 - (1 - p) * (1 - p), x = X + e.ox, y = Y - e.ln * 17 - 36 * k; c.globalAlpha = Math.max(0, 1 - k); c.font = `900 ${e.fs}px ${CV_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = e.v8; c.strokeStyle = e.col; c.strokeText(e.txt, x, y); c.fillStyle = e.fill; c.fillText(e.txt, x, y); }
function u8Round(n) { const dm = isDeathmatch(); n.className = 'bfx-r u8go' + (dm ? ' dm' : ''); n.innerHTML = dm ? `<b>DEATHMATCH</b><span>양쪽 라이프 1 · 마지막 승부</span>` : `<b>전투 시작!</b><span>배치가 잠겼어요 · 상대 진영 공개</span>`; setTimeout(() => n.remove(), dm ? 1900 : 1100); }
function u8Res(n, r, sub, loser) { const me = ME(), left = loser ? S.lives[loser] : 0, spec = S.net && S.net.spec;
  n.className = 'bfx-res u8res ' + r; const t = !loser ? '무승부' : `${loser === me ? (spec ? esc(S.nick[me]) + ' 라이프' : '내 라이프') : (spec ? esc(S.nick[loser]) + ' 라이프' : '적 라이프')} -1 (남은 라이프 ${left})`;
  n.innerHTML = `<div class="t"><i>${r === 'w' ? 'WIN' : r === 'l' ? 'LOSE' : 'DRAW'}</i></div><div class="s">${sub ? esc(sub) + ' · ' : ''}${t}</div>${loser ? `<div class="p">${Array.from({ length: left + 1 }, (_, i) => `<i${i >= left ? ' class="x"' : ''}></i>`).join('')}</div>` : ''}`; }
function u8FmTx() { const e = $('finalMoment').children, v = u8On() ? ['LAST UNIT FALLEN', '결정적인 순간', '전투 결과를 확인하는 중'] : ['FINAL MOMENT', '마지막 순간', '전투 결과를 확인하고 있습니다']; v.forEach((t, i) => { if (e[i] && e[i].textContent !== t) e[i].textContent = t; }); }
function u8Call(u) { U8F.q = U8F.q.filter(x => x !== u).concat(u).slice(-2); if (!U8F.busy) u8CallNext(); }
function u8CallNext() { const u = U8F.q.shift(); if (!u || S.phase !== 'combat') { U8F.busy = false; U8F.q.length = 0; return; } U8F.busy = true;
  const c = CHARS[u.id] || SUMMONS[u.id] || {}, opp = u.side === OPP(), n = document.createElement('div'); n.className = 'u8call ' + (opp ? 'enemy' : 'ally'); n.style.setProperty('--rc', U8_RING[c.rarity] || '#d6d6d3');
  n.innerHTML = `<span class="av">${pic(u.id, u.picSrc)}</span><span class="tx"><span class="k">${opp ? 'ENEMY SKILL' : 'SKILL'}</span><b>${esc(c.name || '')} · ${esc(r3SkillInfo(u).name)}</b></span>`; bfxLayer().appendChild(n);
  setTimeout(() => { n.classList.add('out'); setTimeout(() => { n.remove(); u8CallNext(); }, 300); }, 1500); }
