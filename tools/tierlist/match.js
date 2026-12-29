// 정밀 티어 시뮬 하네스 (R3.10) — tier.js 가 index.html?ai=1 에 __rejhbt.ev 로 넣는다 (게임 안 이름을 그대로 쓴다)
// window.__tm = { ids, info, match(A 덱 5기, E 덱 5기, seed) → { w, y, rounds, t, draws, rows [{ id, side, dealt }] } }
//
// 한 판이 아니라 「한 경기」: 라운드마다 토큰 지급 → 양쪽 봇 배치 (게임의 봇 botTok · 초고수 성격 · 업그레이드 · 합체 · 조커) → 전투 (beginCombat · stepCombat)
// → 라이프 −1 → 다음 라운드. 배치 기록 (S.place) 이 라운드를 넘어 남으니 포식 · 성장 · 예언 · 소믈리에 같은 쌓이는 능력과 토큰 값이 그대로 반영된다.
// 결과 점수 y = 라운드 점수의 평균 (라운드 점수 = 0.5 + (A − E 남은 체력 비율) / 2 · 남은 체력 비율 = 그 라운드에 놓은 지후의 남은 체력 / 최대 체력 평균) · yl = 남은 라이프 차이 (참고) · 초고수 봇 (R3.17 build 7~ 실제로 쓰는 게임 안 tlgMatch 는 카드 고르기 점수를 모두 50 · 모두 랭크 S · 이 파일의 예전 match 는 예전 index.html 용).
(() => {
  if (window.__tm) return 'ok';
  const TM = { on: false, res: null }, ORIG = { endRound, beginFinalMoment };
  endRound = function (w, timedOut) { if (!TM.on) return ORIG.endRound.apply(this, arguments); TM.res = { w, timed: !!timedOut }; S.phase = 'roundEnd'; }; // 라운드 결과만 받는다 (연출 · 타이머 없음)
  beginFinalMoment = function (w) { if (!TM.on) return ORIG.beginFinalMoment.apply(this, arguments); if (S.phase !== 'combat') return; TM.res = { w, timed: false }; S.phase = 'roundEnd'; };
  const SW = ['place', 'tok', 'inc', 'rr', 'end', 'put', 'deck', 'placedOnce', 'evf'];
  const swap = () => { for (const k of SW) { const o = S[k]; if (o && typeof o === 'object' && 'a' in o) { const t = o.a; o.a = o.e; o.e = t; } } }; // 봇 코드는 'e' 진영만 → A 진영은 바꿔 쓰고 되돌린다
  const bot = side => { if (side === 'e') return botTok(); swap(); try { return botTok(); } finally { swap(); } };
  const clone = L => L.map(p => p && { ...p });
  const IDS = Object.keys(CHARS), info = {}; IDS.forEach(id => { info[id] = { name: CHARS[id].name, rarity: CHARS[id].rarity, tok: tokCost(id) }; });
  function deploy() {
    S.rk++; S.phase = 'deploy'; S.units = []; S.shots = []; S.lines = []; S.zones = []; S.deployN = 0; S.end = { a: false, e: false }; S.put = { a: 0, e: 0 };
    if (S.reTok) { const o = JSON.parse(S.reTok); S.tok = o.tok; S.inc = o.inc; S.rr = o.rr; S.reTok = null; }
    else ['a', 'e'].forEach(s => { S.tok[s] = r1(S.tok[s] + tokBase(S.round | 0) + (S.inc[s] | 0) + (S.bls ? blsV(s, 'tokR') : 0)); }); // tokRound 와 같다 (봇 추가 토큰 · 유물 없음)
    S.tokRS = JSON.stringify({ tok: S.tok, inc: S.inc, rr: S.rr });
    ['a', 'e'].forEach(side => { S.place[side] = S.place[side].map(p => p && p.jk ? { id: 'joker', lv: p.lv, f: p.f } : p); });
    S.roundStart = { a: clone(S.place.a), e: clone(S.place.e) };
    const ord = S.round & 1 ? ['a', 'e'] : ['e', 'a'];
    for (let i = 0; i < 40 && !(S.end.a && S.end.e); i++) for (const sd of ord) if (!S.end[sd] && !bot(sd)) S.end[sd] = true;
    swap(); botJoker(); swap(); botJoker();
  }
  function combat(dealt) {
    TM.res = null; S.fast = true; beginCombat(); S.speed = 1;
    const tid = new Map(); S.units.forEach(u => { if (u.tile != null && !u.summoner && !u.small) { const p = S.place[u.side][u.tile]; tid.set(u, p ? (p.jk ? 'joker' : p.id) : u.id); } }); // 배치한 지후 (변장 · 변신 · 조커 뒤에도 원래 지후로)
    for (let i = 0; i < 4000 && !TM.res; i++) stepCombat(1 / 60);
    if (!TM.res) { const p = allyOdds(); TM.res = { w: p > 50 ? 'a' : p < 50 ? 'e' : 'draw', timed: true }; }
    tid.forEach((id, u) => { const k = u.side + ':' + id; dealt[k] = (dealt[k] || 0) + (u.dmgDealt || 0); });
    const rem = sd => { const L = [...tid.keys()].filter(u => u.side === sd); return L.length ? L.reduce((x, u) => x + (u.alive ? Math.max(0, Math.min(1, u.hp / (u.baseMaxHp || u.maxHp || 1))) : 0), 0) / L.length : 0; }; // R3.10 build 6: 이긴 정도 (라운드 결과 점수)
    TM.res.sc = 0.5 + (rem('a') - rem('e')) / 2; return TM.res;
  }
  function match(A, E, seed) {
    const MR = Math.random; let ms = (seed ^ 0x5bd1e995) >>> 0; Math.random = () => { ms = (ms + 0x6D2B79F5) >>> 0; let t = ms; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // 전투 시드 · 변이 같은 놓을 때의 무작위도 고정
    TM.on = true; let T = 0, draws = 0, re = 0; const SC = [];
    try {
      rng = mulberry32(seed >>> 0);
      matchBase({ deck: { a: A.slice(), e: E.slice() }, evOn: false, arc: null, persona: 'pro', botD: 0, weak: false });
      Object.assign(S, { enh: null, art: null, nick: { a: 'A', e: 'E' }, lvl: { a: 1, e: 1 }, pf: { a: {}, e: {} }, tutGo: false, boost: false, maxLives: CFG.LIVES, lives: { a: CFG.LIVES, e: CFG.LIVES } });
      const dealt = {};
      for (let r = 0; r < 20 && S.lives.a > 0 && S.lives.e > 0; r++) {
        deploy(); const { w, timed, sc } = combat(dealt); T += S.time; SC.push(sc);
        if (timed && w === 'draw' && re < 1) { re++; draws++; S.reTok = S.tokRS; S.place = { a: clone(S.roundStart.a), e: clone(S.roundStart.e) }; continue; } // 시간 종료 50:50: 같은 라운드를 처음 배치로 한 번 더 (게임과 같다 · 두 번째는 넘어간다)
        re = 0; if (w === 'draw') draws++; if (w === 'a') S.lives.e--; else if (w === 'e') S.lives.a--; S.round++;
      }
      const L = CFG.LIVES, la = Math.max(0, S.lives.a), le = Math.max(0, S.lives.e);
      const rows = Object.entries(dealt).map(([k, v]) => { const [side, id] = k.split(':'); return { id, side, dealt: Math.round(v) }; });
      return { w: la > le ? 'a' : le > la ? 'e' : 'draw', y: Math.round(SC.reduce((x, v) => x + v, 0) / Math.max(1, SC.length) * 1000) / 1000, yl: Math.round((0.5 + (la - le) / (2 * L)) * 1000) / 1000, rounds: S.round - 1, t: Math.round(T), draws, rows };
    } finally {
      TM.on = false; Math.random = MR; S.phase = 'idle'; S.units = []; S.shots = []; S.lines = []; S.zones = [];
      const f = document.getElementById('field'); if (f) f.querySelectorAll('.unit, .ufx').forEach(el => el.remove());
    }
  }
  window.__tm = { ids: IDS, info, match: typeof tlgMatch === 'function' ? tlgMatch : match }; // R3.10 build 6: 게임 안 정밀 생성기 (tlgMatch · 같은 계산) 가 있으면 그것을 쓴다 · 없으면 (예전 index.html) 위의 것
  return 'ok';
})()
