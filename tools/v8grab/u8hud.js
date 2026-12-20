// ── 지후배틀1 테마 · 인게임 HUD = v8.1 battle-topbar · battle-bottom 마크업 그대로 (값은 게임 HUD 에서 비춰 온다 · 버튼은 숨긴 게임 버튼을 누른다 · CSS 는 v8grab 블록 + 「인게임 HUD 감싸개」 · 원본 tools/v8grab/u8hud.js) ──
// 튜토리얼 · 3:3 · 디펜스 · 릴스 · 성뿌수기는 예전 HUD (눌러야 할 칸 · 여섯 명 프로필이 거기 있다)
const U8H = { el: null, on: false, open: true, ph: '' };
function u8HudMake() {
  const sb = $('screen-battle'), d = document.createElement('div'); d.id = 'u8root'; d.className = 'u8h';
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
    </div>
  </div></div>`;
  d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.stopPropagation(); if (b.dataset.k === 'tray') return u8HudFold(!U8H.open); const t = $(b.dataset.k); if (t) t.click(); });
  sb.appendChild(d); if (VIEW.ro) { VIEW.ro.observe(d.querySelector('.battle-topbar')); VIEW.ro.observe(d.querySelector('.battle-dock')); } return d;
}
function u8HudFold(open) { U8H.open = open; document.body.classList.toggle('u8-tf', !open); viewDirty(); u8HudTick(); } /* 접기 · 펼치기: 배치 = 카드 줄 (.tray) · 전투 = 지후 줄 (#ubar) */
function u8Ins(s, v) { /* viewInsets 가 부른다: 전장 여백 = v8 위 띠 · 아래 독 + 그 밑의 카드 줄 */
  const t = U8H.el && U8H.el.querySelector('.battle-topbar'), k = U8H.el && U8H.el.querySelector('.battle-bottom'); if (!t || !k) return;
  const h = e => (e && e.offsetParent !== null ? e.offsetHeight : 0), b = Math.max(h(s.querySelector('.tray')), h($('ubar'))); s.style.setProperty('--u8b', b + 'px'); v.t = v.h = t.offsetHeight; v.b = b + k.offsetHeight; }
const u8HudWant = () => { const s = $('screen-battle'); return !!(s && u8On() && s.classList.contains('active') && h4On() && !/(^| )(reels|cw|df2)( |$)/.test(s.className) && !TUT.on && !t3On()); };
function u8HudTick() {
  const on = u8HudWant();
  if (on !== U8H.on) { U8H.on = on; document.body.classList.toggle('u8-hud', on); if (!on) { U8H.open = true; U8H.ph = ''; document.body.classList.remove('u8-tf'); } viewDirty(); }
  if (!on) return;
  const d = U8H.el && U8H.el.isConnected ? U8H.el : (U8H.el = u8HudMake()), q = s => d.querySelector(s), tx = id => (($(id) || {}).textContent || '').trim(), set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; }, cl = (el, k, v) => { if (el && el.classList.contains(k) !== !!v) el.classList.toggle(k, !!v); };
  const me = ME(), op = OPP(), dep = $('screen-battle').classList.contains('deploy'), ph = dep ? 'deploy' : 'combat', sc = q('#u8_screen-battle');
  if (U8H.ub !== $('ubar')) { U8H.ub = $('ubar'); if (U8H.ub && VIEW.ro) VIEW.ro.observe(U8H.ub); }
  if (U8H.ph !== ph) { U8H.ph = ph; sc.dataset.phase = ph; if (dep && !U8H.open) u8HudFold(true); viewDirty(); } /* 배치가 시작되면 카드 줄은 늘 펼친다 (v8.1 openPoolSheet) */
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
  const msg = dep ? $('deployTip').innerHTML : fin ? '✦ <b>마지막 순간</b> — 전투 결과를 확인하고 있습니다' : S.phase === 'combat' ? `⚔️ <b>전투 진행중</b>${tokOn() && S.tok ? ` · 토큰 ${tokF(S.tok[me])} · 다음 라운드 +${tokInc(me)}` : ''}` : esc(tx('hudPhase')), st = q('#u8_bottomStatusLine'); if (U8H.msg !== msg || !st.firstChild) { U8H.msg = msg; st.innerHTML = msg; }
  cl(q('#u8_btnTogglePool'), 'on', U8H.open); set(q('#u8_btnV41Dock'), U8H.open ? '접기' : '펼치기'); set(q('#u8_btnExitBattle'), S.replay || (S.net && S.net.spec) ? '나가기' : '항복');
}
setInterval(() => { try { u8HudTick(); } catch (e) { if (DEV_HOST && !U8H.er) { U8H.er = 1; console.error('u8hud', e); } } }, 150);
