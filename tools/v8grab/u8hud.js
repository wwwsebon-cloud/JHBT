// ── 지후배틀1 테마 · 인게임 HUD = v8.1 battle-topbar · battle-bottom 마크업 그대로 (값은 게임 HUD 에서 비춰 온다 · 버튼은 게임 버튼을 누른다) ──
const U8H = { el: null, on: false, tray: true };
function u8HudMake() {
  const sb = $('screen-battle'); if (!sb) return null;
  const pips = (k, n) => Array.from({ length: n }, (_, i) => `<div class="life-pip ${k}"${k === 'enemy' ? ` id="u8_enemyLife${n - 1 - i}"` : ''}></div>`).join('');
  const d = document.createElement('div'); d.id = 'u8root'; d.className = 'u8h';
  d.innerHTML = `<div id="u8_app"><div id="u8_screen-battle" class="screen active">
    <div class="battle-topbar v4-hud">
      <div class="v4-hud-left"><div class="round-badge" id="u8_roundBadge">ROUND <span id="u8_roundNum">1</span></div><div class="speed-badge" id="u8_speedBadge" hidden></div><div class="v4-phase-chip"><i></i><span data-h="ph">배치 단계</span></div></div>
      <div class="odds-wrap" id="u8_oddsWrap">
        <div class="v4-hud-row"><div class="lives-row" id="u8_enemyLivesRow"><span class="lives-label">적</span><span data-h="le"></span></div><div class="odds-lab"><span class="oe" id="u8_oddsEnemyLab">적 50%</span><span class="oa" id="u8_oddsAllyLab">아군 50%</span></div></div>
        <div class="odds-track"><div class="odds-enemy" id="u8_oddsEnemyFill" style="width:50%"></div><div class="odds-ally" id="u8_oddsAllyFill" style="width:50%"></div></div>
        <div class="odds-hp" id="u8_oddsHpLab">예상 우세 · 전력 분석 중</div>
      </div>
      <div class="v4-hud-right">
        <button type="button" class="btn-stats" id="u8_btnEmo" data-k="btnEmo">EMOTE</button>
        <button type="button" class="btn-stats" id="u8_btnSpeed2" data-k="speedSeg">⏩ 1×</button>
        <button type="button" class="btn-stats" id="u8_btnStats" data-k="btnStatsHud">스탯</button>
        <button type="button" class="btn-stats" data-k="btnBset">설정</button>
        <button type="button" class="btn-stats" id="u8_btnExitBattle" data-k="btnQuit">항복</button>
        <div class="v4-tring"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" class="bg"></circle><circle cx="25" cy="25" r="22" class="fg" id="u8_phaseRing" style="stroke-dashoffset: 0;"></circle></svg><div class="phase-timer" id="u8_phaseTimer">15</div></div>
      </div>
    </div>
    <div class="u8h-sp"></div>
    <div class="battle-bottom">
      <div class="battle-dock">
        <div class="bottom-status-line" id="u8_bottomStatusLine" style="flex:1;text-align:left;min-height:0;"></div>
        <span class="v41-alive" hidden><i></i><span>전투 중 · 적 <b id="u8_v41AliveNum">0</b>기 남음</span></span>
        <button type="button" class="btn-dock" id="u8_btnTogglePool" data-k="tray">배치</button>
        <div class="lives-row" id="u8_allyLivesDisplay" style="display: flex; margin: 0px;"><span class="lives-label">라이프</span><span data-h="la"></span></div>
        <button type="button" class="btn-v41-dock" id="u8_btnV41Dock" data-k="tray">접기</button>
      </div>
    </div>
  </div></div>`;
  d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.stopPropagation(); const k = b.dataset.k;
    if (k === 'tray') { U8H.tray = !U8H.tray; document.body.classList.toggle('u8-tf', !U8H.tray); return u8HudTick(true); }
    const t = $(k); if (t) t.click(); });
  d.pips = pips; sb.appendChild(d); return d;
}
function u8HudTick(force) {
  const sb = $('screen-battle'), on = !!(sb && u8On() && document.body.dataset.scr === 'battle' && !/\b(reels|cw|df2)\b/.test(sb.className) && typeof S === 'object' && S);
  if (on !== U8H.on) { U8H.on = on; document.body.classList.toggle('u8-hud', on); if (!on) { U8H.tray = true; document.body.classList.remove('u8-tf'); } }
  if (!on) return;
  const d = U8H.el && U8H.el.isConnected ? U8H.el : (U8H.el = u8HudMake()); if (!d) return;
  const q = s => d.querySelector(s), tx = id => (($(id) || {}).textContent || '').trim(), set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
  set(q('#u8_roundNum'), tx('hudRound') || String(S.round || 1));
  set(q('[data-h="ph"]'), tx('hudPhase'));
  const sp = tx('speedSeg') || '1×', sbg = q('#u8_speedBadge'); set(q('#u8_btnSpeed2'), '⏩ ' + sp); sbg.hidden = sp === '1×'; set(sbg, '⏩ ' + sp.replace('×', '배속'));
  const tm = tx('hudTimer'); set(q('#u8_phaseTimer'), tm);
  const ring = q('#u8_phaseRing'), tot = S.phase === 'deploy' ? (S.deployMax || CFG.DEPLOY_TIME || 15) : (CFG.ROUND_TIME || 60), f = Math.max(0, Math.min(1, (parseFloat(tm) || 0) / tot)); if (ring) ring.style.strokeDashoffset = String(((1 - f) * 138.2).toFixed(1));
  const oa = parseFloat(tx('oddsA')) || 50, oe = parseFloat(tx('oddsE')) || (100 - oa);
  set(q('#u8_oddsEnemyLab'), `적 ${Math.round(oe)}%`); set(q('#u8_oddsAllyLab'), `아군 ${Math.round(oa)}%`);
  q('#u8_oddsEnemyFill').style.width = oe + '%'; q('#u8_oddsAllyFill').style.width = oa + '%';
  const alive = k => (S.units || []).filter(u => u.side === k && u.hp > 0 && !u.dead && !u.ghost).length, ea = alive('e'), aa = alive('a');
  set(q('#u8_oddsHpLab'), S.phase === 'deploy' ? '예상 우세 · 전력 분석 중' : `예상 우세 · 적 생존 ${ea} : 아군 생존 ${aa} · 체력·화력·최근 피해 반영`);
  const lv = S.lives || { a: 0, e: 0 }, mx = Math.max(CFG.LIVES || 3, lv.a | 0, lv.e | 0), key = `${mx}:${lv.a}:${lv.e}`;
  if (force || d.dataset.lv !== key) { d.dataset.lv = key; const P = (k, n) => Array.from({ length: mx }, (_, i) => `<div class="life-pip${mx - 1 - i < n ? ' on' : ''} ${k}"></div>`).join('');
    q('[data-h="le"]').innerHTML = P('enemy', lv.e | 0); q('[data-h="la"]').innerHTML = P('ally', lv.a | 0); }
  const dep = S.phase === 'deploy', st = q('#u8_bottomStatusLine'), msg = dep ? tx('deployTip') : tx('hudPhase'); if (st.dataset.m !== msg) { st.dataset.m = msg; st.innerHTML = dep ? escHtml(msg) : `✦ <b>${escHtml(msg)}</b>`; }
  const al = q('.v41-alive'); al.hidden = dep; set(q('#u8_v41AliveNum'), String(ea));
  q('#u8_btnTogglePool').style.display = U8H.tray ? 'none' : ''; set(q('#u8_btnV41Dock'), U8H.tray ? '접기' : '펼치기');
}
setInterval(() => { try { u8HudTick(); } catch (e) {} }, 150);
