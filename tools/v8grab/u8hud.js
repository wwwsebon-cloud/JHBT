// ── 지후배틀1 테마 · 인게임 HUD = v8.1 battle-topbar · battle-bottom 마크업 그대로 (값은 게임 HUD 에서 비춰 온다 · 위 띠 버튼은 숨긴 게임 버튼을 누른다 · 아래 카드 · 토큰 · 지후 줄은 v8.1 마크업으로 새로 그리고 게임 함수를 부른다 · CSS 는 v8grab 블록 + 「인게임 HUD 감싸개」 · 원본 tools/v8grab/u8hud.js) ──
// 튜토리얼 · 3:3 · 샌드박스 · 디펜스 · 릴스 · 성뿌수기는 예전 HUD (눌러야 할 칸 · 여섯 명 프로필이 거기 있다)
const U8H = { el: null, on: false, open: true, ph: '' };
function u8HudMake() {
  const sb = $('screen-battle'), d = document.createElement('div'); d.id = 'u8root'; d.className = 'u8h'; u8Grid();
  d.innerHTML = `<div id="u8_app"><div id="u8_screen-battle" class="screen active">
    <div class="battle-topbar v4-hud">
      <div class="v4-hud-left"><div class="round-badge" id="u8_roundBadge">ROUND <span id="u8_roundNum">1</span></div><div class="speed-badge" id="u8_speedBadge"></div><div class="v4-phase-chip"><i></i><span data-h="ph">배치 단계</span></div></div>
      <div class="odds-wrap" id="u8_oddsWrap">
        <div class="v4-hud-row"><div class="lives-row" id="u8_enemyLivesRow"><span class="lives-label">적</span></div><div class="odds-lab"><span class="oe" id="u8_oddsEnemyLab">적 50%</span><span class="oa" id="u8_oddsAllyLab">아군 50%</span></div></div>
        <div class="odds-track"><div class="odds-enemy" id="u8_oddsEnemyFill"></div><div class="odds-ally" id="u8_oddsAllyFill"></div></div>
        <div class="odds-hp" id="u8_oddsHpLab">예상 우세 · 전력 분석 중</div>
      </div>
      <div class="v4-hud-right">
        <button type="button" class="btn-stats" id="u8_btnEmo" data-k="btnEmo" title="이모티콘">EMOTE</button>
        <button type="button" class="btn-stats" id="u8_btnSpeed2" data-k="speedSeg" title="배속">⏩ 1×</button>
        <button type="button" class="btn-stats" id="u8_btnStats" data-k="btnStatsHud">스탯</button>
        <button type="button" class="btn-stats" id="u8_btnBset" data-k="btnBset">설정</button>
        <button type="button" class="btn-stats" id="u8_btnExitBattle" data-k="btnQuit">항복</button>
        <div class="v4-tring"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" class="bg"></circle><circle cx="25" cy="25" r="22" class="fg" id="u8_phaseRing"></circle></svg><div class="phase-timer" id="u8_phaseTimer">15</div></div>
      </div>
    </div>
    <div class="u8h-sp"></div>
    <div class="battle-bottom">
      <div class="battle-dock">
        <div class="bottom-status-line" id="u8_bottomStatusLine"></div>
        <span class="v41-alive"><i></i><span>전투 중 · 적 <b id="u8_v41AliveNum">0</b>기 남음</span></span>
        <button type="button" class="btn-dock on" id="u8_btnTogglePool" data-k="tray">배치</button>
        <div class="lives-row" id="u8_allyLivesDisplay"><span class="lives-label">라이프</span></div>
        <button type="button" class="btn-v41-dock" id="u8_btnV41Dock" data-k="tray">접기</button>
      </div>
      <div class="v41-dock" id="u8_v41Dock"></div>
      <div class="pool-sheet" id="u8_poolSheet"><div class="pool-row" id="u8_poolRow"></div><div id="u8_poolActions" class="pool-actions"></div></div>
    </div>
  </div></div>`;
  d.addEventListener('click', e => { if (performance.now() - DRG.sup < 350) return; /* 끌어 놓은 뒤 따라오는 누름 */
    const b = e.target.closest('[data-k]'); if (b) { e.stopPropagation(); if (b.dataset.k === 'tray') return u8HudFold(!U8H.open); const t = $(b.dataset.k); if (t) t.click(); return; }
    const inf = e.target.closest('[data-info]'); if (inf) return charDetail(inf.dataset.info, true);
    const t = e.target.closest('[data-tok]'); if (t) { t.dataset.tok === 'up' ? tokUp() : t.dataset.tok === 'rr' ? tokReroll() : tokSkip(); return u8HudTick(); }
    const c = e.target.closest('.pool-card'); if (c) return choosePick(+c.dataset.i);
    const v = e.target.closest('.v41-card'), u = v && UB.list[+v.dataset.i]; if (u && u.alive) { if (v.classList.contains('u8-ult')) return ultTap(u); showRangeRing(u); renderUInfo(); } }); /* 필살기가 찼으면 쓰고 · 아니면 사거리 · 정보 (v8.1) */
  d.addEventListener('pointerdown', e => { const c = e.target.closest('.pool-card'); if (!c || e.button > 0 || !drgOk() || e.target.closest('[data-info]')) return; drgEnd(); DRG.i = +c.dataset.i; DRG.el = c; DRG.pid = e.pointerId; DRG.x0 = e.clientX; DRG.y0 = e.clientY; }); /* 카드 끌어 놓기 (#pool 과 같은 흐름) */
  sb.appendChild(d); if (VIEW.ro) { VIEW.ro.observe(d.querySelector('.battle-topbar')); VIEW.ro.observe(d.querySelector('.battle-bottom')); } return d;
}
const U8_RING = { legend: '#f2c94c', epic: '#c77dff', rare: '#4d8ef7', limited: '#14b8a6', hidden: '#111' }; /* v8.1 V41_RING */
function u8Pool(d, me) { /* 배치 카드 (v8.1 pool-card) + 토큰 줄 (v8.1 「진형」 줄 자리) · 바뀐 때만 다시 그린다 */
  const put = (id, h) => { const el = d.querySelector(id); if (el._h !== h) { el._h = h; el.innerHTML = h; } }, coin = '<i class="u8-coin"></i>', tk = tokOn() && !$('tokBar').hidden;
  put('#u8_poolRow', (S.pool || []).map((id, i) => { const c = CHARS[id], m = mergeTile(me, id) != null, el = enhOf(me, id), st = enhStat(c, el), full = tokCost(id, me, !m), cost = full >= 99 ? full : Math.min(full, tokCost(id, me)), cx = m || full >= 99 ? 0 : r1(full - cost);
    return `<div class="pool-card${playable(me, id) ? '' : ' v470-dead'}${S.pick === i ? ' selected v467-pick' : ''}${m ? ' u8-mg' : ''}" data-i="${i}"><div class="char-portrait-zone"><div class="char-portrait" style="border-color:${c.color || '#d6d6d3'};">${pic(skinS(me, id))}</div></div><div class="char-info-zone"><div class="char-name">${esc(c.name)}</div><div class="char-mini-stats"><span>HP ${st.hp}</span><span>ATK ${c.noAttack ? '—' : st.atk}</span></div></div>${tk ? `<span class="u8-cost">${coin}${cost >= 99 ? '—' : tokF(cost)}${cx > 0 ? `<small>+${tokF(cx)}</small>` : ''}</span>` : ''}${m ? '<span class="u8-tag">Lv↑</span>' : ''}<button type="button" class="u8-inf" data-info="${id}" aria-label="${esc(c.name)} 정보">i</button></div>`; }).join(''));
  const mx = S.inc[me] >= TOK.MAX_INC;
  put('#u8_poolActions', tk ? `<div class="v42-presets"><span class="lab">토큰</span><span class="u8-tok">${coin}<b>${tokH(me)}</b><small>+${tokInc(me)} / 라운드</small></span><button type="button" data-tok="up" id="u8_btnTokUp"${canUp(me) ? '' : ' class="off"'}>업그레이드 ${mx ? 'MAX' : `${coin}${upCost(me)}`}</button><button type="button" data-tok="rr" id="u8_btnTokRr"${canRr(me) ? '' : ' class="off"'}>리롤 ${coin}${TOK.RR_COST} <small>${S.rr[me]}/${TOK.RR}</small></button><button type="button" data-tok="go" id="u8_btnTokGo" class="u8-go">전투 시작</button></div>` : '');
}
function u8Dock(d) { /* 전투 중 내 지후 (v8.1 v41-card) · 목록은 아래 줄 UB 와 같다 */
  const box = d.querySelector('#u8_v41Dock'), k = UB.key + ':' + UB.list.length;
  if (box._k !== k || box._l !== UB.list) { box._k = k; box._l = UB.list; box.innerHTML = UB.list.map((u, i) => `<button type="button" class="v41-card" data-i="${i}" style="--rc:${U8_RING[CHARS[u.id].rarity] || '#111'}"><span class="v41-ring"><span class="face">${pic(u.id, u.picSrc)}</span></span><span class="info"><span class="nm">${esc(CHARS[u.id].name)}</span><span class="hp"><i></i></span><span class="sub"></span></span></button>`).join('');
    box._c = [...box.children].map(c => ({ c, r: c.querySelector('.v41-ring'), hp: c.querySelector('.hp > i'), sub: c.querySelector('.sub') })); }
  UB.list.forEach((u, i) => { const x = box._c[i]; if (!x) return; const al = u.alive, hp = al ? clamp(u.hp / (u.baseMaxHp || u.maxHp), 0, 1) : 0, sk = u.def.skill, g = u.def.gauge, cdn = sk && sk.type === 'cooldown', f = !al ? 0 : g ? clamp(g(u) || 0, 0, 1) : !sk || u.skillDone ? 1 : clamp((cdn ? u.sk / sk.cd : u.sk / skNeed(u)) || 0, 0, 1);
    const ult = al && u.ult && !S.net && !S.replay && u.ult.t <= 0 && ultOk(u), sub = !al ? '전투 불능' : `Lv.${lvShow(u)} · ` + (ult ? '필살기 준비' : u.ult && u.ult.t > 0 ? `필살기 ${Math.ceil(u.ult.t)}s` : (!sk && !g) || u.skillDone ? '기본 공격' : f >= .98 ? '스킬 준비' : g || !cdn ? `스킬 ${Math.floor(f * 100)}%` : `스킬 ${Math.max(0, sk.cd - u.sk).toFixed(1)}s`);
    const w = (hp * 100).toFixed(1) + '%', cd = Math.round(f * 360) + 'deg', cls = 'v41-card' + (al ? '' : ' dead') + (al && hp <= .3 ? ' low' : '') + (al && (sk || g) && !u.skillDone && f >= .98 || ult ? ' ready' : '') + (ult ? ' u8-ult' : '');
    if (x.w !== w) { x.w = w; x.hp.style.width = w; } if (x.cd !== cd) { x.cd = cd; x.r.style.setProperty('--cd', cd); } if (x.k !== cls) { x.k = cls; x.c.className = cls; } if (x.s !== sub) { x.s = sub; x.sub.textContent = sub; } });
}
const u8Soon = () => { if (document.body.classList.contains('u8-hud')) queueMicrotask(() => { try { u8HudTick(); } catch (e) {} }); }; /* 카드 고르기 · 토큰이 바뀌면 바로 (renderPool · tokBar) */
function u8HudFold(open) { U8H.open = open; viewDirty(); u8HudTick(); } /* 접기 · 펼치기: 배치 = 카드 · 토큰 줄 · 전투 = 지후 줄 */
function u8Ins(s, v) { /* viewInsets 가 부른다: 전장 여백 = v8 위 띠 · 아래 독 + 그 밑의 카드 줄 */
  const t = U8H.el && U8H.el.querySelector('.battle-topbar'), k = U8H.el && U8H.el.querySelector('.battle-bottom'); if (!t || !k) return;
  v.t = v.h = t.offsetHeight; v.b = k.offsetHeight; }
const u8HudWant = () => { const s = $('screen-battle'); return !!(s && u8On() && s.classList.contains('active') && h4On() && !/(^| )(reels|cw|df2)( |$)/.test(s.className) && !TUT.on && !t3On() && tokOn()); }; /* 샌드박스 (토큰 없음) 도 예전 HUD */
function u8HudTick() {
  const on = u8HudWant();
  if (on !== U8H.on) { U8H.on = on; document.body.classList.toggle('u8-hud', on); if (!on) { U8H.open = true; U8H.ph = ''; } viewDirty(); }
  if (!on) return;
  const d = U8H.el && U8H.el.isConnected ? U8H.el : (U8H.el = u8HudMake()), q = s => d.querySelector(s), tx = id => (($(id) || {}).textContent || '').trim(), set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; }, cl = (el, k, v) => { if (el && el.classList.contains(k) !== !!v) el.classList.toggle(k, !!v); };
  const me = ME(), op = OPP(), dep = $('screen-battle').classList.contains('deploy'), ph = dep ? 'deploy' : 'combat', sc = q('#u8_screen-battle');
  if (U8H.ph !== ph) { U8H.ph = ph; sc.dataset.phase = ph; if (dep && !U8H.open) u8HudFold(true); viewDirty(); } /* 배치가 시작되면 카드는 늘 펼친다 (v8.1 openPoolSheet) */
  cl(sc, 'deathmatch', !!S.lives && isDeathmatch());
  set(q('#u8_roundNum'), tx('hudRound') || '1'); set(q('[data-h="ph"]'), tx('hudPhase'));
  const sp = tx('speedSeg').replace(/[^\d.]/g, '') || '1', fast = !dep && spdOn() && S.speed >= spdLate(); set(q('#u8_btnSpeed2'), `⏩ ${sp}×`); set(q('#u8_speedBadge'), `⏩ ${sp}배속`); cl(q('#u8_speedBadge'), 'show', fast); /* 배지는 막판 배속 때만 (v8.1) */
  const fin = S.phase === 'final', ug = !fin && $('hudMid').classList.contains('tlurg'), ring = q('#u8_phaseRing'), off = ((1 - (fin ? 1 : parseFloat($('hudRing').style.getPropertyValue('--p')) || 0)) * 138.2).toFixed(1);
  set(q('#u8_phaseTimer'), fin ? 'FINAL' : tx('hudTimer')); cl(q('#u8_phaseTimer'), 'fin', fin); cl(q('#u8_phaseTimer'), 'urgent', ug); cl(ring, 'urgent', ug); if (ring.dataset.o !== off) { ring.dataset.o = off; ring.style.strokeDashoffset = off; }
  const oa = parseInt(tx('oddsA'), 10), pa = oa >= 0 ? oa : 50, pe = 100 - pa; if (U8H.pa !== pa || d.dataset.pa !== String(pa)) { U8H.pa = pa; d.dataset.pa = pa; set(q('#u8_oddsEnemyLab'), `적 ${pe}%`); set(q('#u8_oddsAllyLab'), `아군 ${pa}%`); q('#u8_oddsEnemyFill').style.width = pe + '%'; q('#u8_oddsAllyFill').style.width = pa + '%'; }
  let na = 0, ne = 0; (S.units || []).forEach(u => { if (u.alive && !u.summoner && !u.small && CHARS[u.id]) { if (u.side === me) na++; else ne++; } }); /* 아래 줄 생존 수와 같은 셈 */
  set(q('#u8_oddsHpLab'), dep ? '예상 우세 · 전력 분석 중' : `예상 우세 · 적 생존 ${ne} : 아군 생존 ${na} · 체력·화력·최근 피해 반영`); set(q('#u8_v41AliveNum'), String(ne));
  const lv = S.lives || {}, mx = S.maxLives || CFG.LIVES, key = `${mx}:${lv[me]}:${lv[op]}`;
  if (d.dataset.lv !== key) { d.dataset.lv = key; [['#u8_enemyLivesRow', 'enemy', i => mx - i <= lv[op]], ['#u8_allyLivesDisplay', 'ally', i => i < lv[me]]].forEach(([s, k, f]) => { const r = q(s); r.querySelectorAll('.life-pip').forEach(e => e.remove()); r.insertAdjacentHTML('beforeend', Array.from({ length: mx }, (_, i) => `<div class="life-pip ${k}${f(i) ? ' on' : ''}"></div>`).join('')); }); } /* 적은 왼쪽부터 · 나는 오른쪽부터 빈다 (v8.1) */
  const msg = dep ? $('deployTip').innerHTML : fin ? '✦ <b>마지막 순간</b> — 전투 결과를 확인하고 있습니다' : S.phase === 'combat' ? `⚔️ <b>전투 진행중</b>${tokOn() && S.tok ? ` · 토큰 <b>${tokF(S.tok[me])}</b> · 다음 라운드 +${tokInc(me)}` : ''}` : esc(tx('hudPhase')), st = q('#u8_bottomStatusLine'); if (U8H.msg !== msg || !st.firstChild) { U8H.msg = msg; st.innerHTML = msg; }
  if (dep) u8Pool(d, me); else u8Dock(d);
  cl(q('#u8_poolSheet'), 'open', dep && U8H.open); cl(q('#u8_v41Dock'), 'folded', !U8H.open); cl(q('#u8_btnTogglePool'), 'on', U8H.open); set(q('#u8_btnV41Dock'), U8H.open ? '접기' : '펼치기'); set(q('#u8_btnExitBattle'), S.replay || (S.net && S.net.spec) ? '나가기' : '항복');
}
setInterval(() => { try { u8HudTick(); } catch (e) { if (DEV_HOST && !U8H.er) { U8H.er = 1; console.error('u8hud', e); } } }, 150);
