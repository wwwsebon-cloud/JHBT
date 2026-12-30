class Component extends DCLogic {
  state = { f: 0 };
  // ── 자료 ──
  D() {
    return this._d || (this._d = {
      C: ['#c4202f', '#2c5fd6', '#d2921a', '#25874a'], T: ['#f0cfc0', '#cdd6ea', '#f3dfab', '#cfe2c6'], V: ['#5c0f1a', '#13265e', '#5e3f0c', '#0f4425'],
      N: ['지후짱', '짠돌이', '큰손', '스나이퍼'], F: ['fire', 'water', 'bee', 'frog'],
      U: { fire: '화염', water: '물', bee: '꿀벌', frog: '개구리', dragon: '드래곤', gumiho: '구미호', atom: '원자', gun: '총', sword: '검', radar: '레이더', kickr: '킥라니', coin: '코인', cupid: '큐피드', cactus: '선인장', jason: '제이슨', necro: '네크로맨서', cake: '케이크', thief: '괴도' },
      R: { l: ['전설', '#a8620a'], e: ['영웅', '#6a2fb5'], r: ['희귀', '#2459b0'], i: ['아이템', '#5a5262'], g: ['골드', '#8a6212'] },
      I: { crush: ['지후 분쇄권', '상대의 지후 하나를 없앱니다.'], gsteal: ['골드 강탈권', '상대 골드의 25%를 빼앗습니다.'], power: ['힘의 물약', '내 지후 하나의 공격력이 50% 오릅니다.'] },
      G: [['블랙잭', '#2f6b4a', 'p_card', ''], ['초성 퀴즈', '#4a5796', '', 'ㅈㅎ'], ['경마장', '#7d8f57', 'p_horse', ''], ['러시안 룰렛', '#a4604f', 'j_roulette', ''], ['포탈 지후', '#6d5f9c', 'j_portal', ''], ['눈치게임', '#b98443', '', '1 2'], ['길건너 지후들', '#75818c', 'j_kickr', ''], ['AI인척하기', '#4f8890', 'j_cyborg', ''], ['지후 눈치게임', '#b06a87', 'j_cupid', ''], ['야바위', '#22305e', 'p_hat', '']],
      SC: [['auc1', 15], ['sold1', 5], ['auc2', 15], ['sold2', 5], ['prep', 8.6], ['farm', 12], ['roll', 4.4], ['cups', 13], ['dm', 15], ['over', 7]],
      B: { // [초, 자리, 입찰가]
        auc1: [[1.1, 1, 10], [1.9, 2, 25], [3.0, 3, 30], [3.9, 0, 20], [4.6, 2, 50], [5.6, 1, 35], [6.7, 3, 55], [7.6, 0, 45], [8.4, 2, 80], [9.3, 3, 60], [11.4, 2, 20], [12.4, 3, 75], [12.9, 0, 65], [13.7, 1, 5]],
        auc2: [[0.9, 3, 15], [1.8, 1, 20], [2.8, 0, 25], [3.9, 2, 30], [5.2, 1, 40], [6.6, 0, 50], [7.9, 3, 35], [9.0, 2, 55], [11.2, 0, 70], [12.2, 1, 60], [13.3, 2, 40]],
      },
      LOT: { 1: [{ u: 'dragon', r: 'l', lv: 1 }, { g: 40 }], 2: [{ u: 'gumiho', r: 'l', lv: 2 }, { q: 'necro', r: 'e' }, { it: 'crush' }] },
    });
  }
  g() {
    if (this._g) return this._g;
    const g = this._g = { k: 0, t: 0, gold: [185, 150, 240, 170], units: [[['fire', 2], ['gun', 1], ['kickr', 1], ['sword', 2]], [['water', 1], ['gun', 1], ['radar', 1]], [['bee', 2], ['gun', 1], ['coin', 1], ['cake', 1]], [['frog', 1], ['gun', 1], ['cactus', 2]]], items: [['gsteal', 'power'], [], ['crush'], []], pop: [0, 0, 0, 0], n: 0 };
    const S = this.D().SC.map(x => x[0]), at = START.at, w = START.scene || this.props.scene || 'auc1';
    for (let i = 0; i < 9 && S[g.k] !== w; i++) { this.enter(g.k); this.finish(); g.k = (g.k + 1) % S.length; }
    this.enter(g.k);
    if (at != null) while (g.t < at) this.step(0.05);
    return g;
  }
  id() { return this.D().SC[this._g.k][0]; }
  enter(k) {
    const g = this._g; g.k = k; g.t = 0; g.e = 0; g.n++; g.bid = [0, 0, 0, 0]; g.mine = false; g.paid = false; g.pick = [-1, -1, -1, -1]; g.sel = null; g.used = null; g.msg = ''; g.farm = [0, 0, 0, 0]; g.at = 0;
    const s = this.id();
    if (s === 'sold1' || s === 'sold2') { g.bid = g.last || [65, 5, 20, 75]; const m = Math.max(...g.bid); g.win = m > 0 ? g.bid.map((v, i) => (v === m ? i : -1)).filter(i => i >= 0) : []; g.price = m; }
    if (s === 'cups') { let x = 7; const r = () => (x = (x * 16807) % 2147483647) / 2147483647; g.pos = [0, 1, 2, 3]; g.sw = Array.from({ length: 26 }, () => { const a = Math.floor(r() * 4); let b = Math.floor(r() * 3); if (b >= a) b++; return [a, b]; }); g.si = 0; }
  }
  finish() { const s = this.id(), g = this._g; if (s === 'auc1' || s === 'auc2') { if (START.at == null || !g.t) g.last = s === 'auc1' ? [65, 5, 20, 75] : [70, 60, 40, 35]; } if (s === 'sold1' || s === 'sold2') this.pay(); if (s === 'farm') { [110, 75, 95, 60].forEach((v, i) => { g.gold[i] += v; }); } }
  lot() { return this.D().LOT[this.id().slice(-1)] || []; }
  pay() {
    const g = this._g; if (g.paid) return; g.paid = true;
    g.win.forEach(i => { g.gold[i] -= g.price; this.lot().forEach(c => { if (c.u) g.units[i].push([c.u, c.lv]); if (c.q) g.units[i].push([c.q, 1]); if (c.it) g.items[i].push(c.it); if (c.g) g.gold[i] += c.g; }); g.pop[i]++; });
  }
  set(i, v) { const g = this._g; v = Math.max(0, Math.min(Math.floor(g.gold[i] / 5) * 5, v)); if (v !== g.bid[i]) { g.bid[i] = v; g.pop[i]++; } }
  use(i) { const g = this._g; if (!g.sel) return; const k = g.sel, D = this.D(); const a = g.items[0]; const n = a.indexOf(k); if (n >= 0) a.splice(n, 1); g.used = [k, i, g.t]; g.sel = null;
    if (k === 'crush') { const u = g.units[i].splice(g.units[i].length - 1, 1)[0]; g.msg = D.N[i] + '의 ' + D.U[u[0]] + ' 지후를 없앴습니다.'; }
    if (k === 'gsteal') { const v = Math.floor(g.gold[i] * 0.25); g.gold[i] -= v; g.gold[0] += v; g.msg = D.N[i] + '에게서 ' + v + ' 골드를 빼앗았습니다.'; }
    if (k === 'power') g.msg = '검 지후의 공격력이 50% 올랐습니다.'; g.pop[i]++; }
  step(dt) {
    const g = this._g, D = this.D(), s = this.id(); g.t += dt; const t = g.t;
    if (D.B[s]) { const L = D.B[s]; while (g.e < L.length && L[g.e][0] <= t) { const [, i, v] = L[g.e++]; if (i || !g.mine) this.set(i, v); } }
    if (s.startsWith('sold') && t > 3.55) this.pay();
    if (s === 'farm') { const r = [110, 75, 95, 60], w = [0, 1.7, 0.6, 2.6]; r.forEach((m, i) => { const q = Math.min(1, Math.max(0, (t - 0.6) / 10.6)), v = Math.floor((m * (q + 0.04 * Math.sin(q * 14 + w[i]) * (1 - q) * q * 4)) / 5) * 5; if (v > g.farm[i]) { g.farm[i] = v; g.pop[i]++; } }); if (t > 11.3 && !g.paid) { g.paid = true; g.farm.forEach((v, i) => { g.gold[i] += v; }); } }
    if (s === 'cups') { while (g.si < 26 && t > 2.1 + g.si * 0.115) { const [a, b] = g.sw[g.si++]; g.pos = g.pos.map(p => (p === a ? b : p === b ? a : p)); }
      const P = [[7.9, 0, null], [6.3, 1, 2], [7.0, 2, 0], [8.8, 3, 3]]; P.forEach(([q, i, v]) => { if (t > q && g.pick[i] < 0) { if (i || !g.mine) { g.pick[i] = i ? v : g.pos[1]; g.pop[i]++; } } });
      if (t > 10.3 && !g.paid) { g.paid = true; g.pick.forEach((v, i) => { const w = v === g.pos[1] ? 40 : 10; g.gold[i] += w; g.pop[i]++; }); } }
    if (s === 'prep' && !g.mine) { const A = [[1.0, () => { g.sel = 'crush'; }], [3.2, () => this.use(2)], [5.4, () => { g.sel = 'power'; }], [6.7, () => this.use(0)]]; if (A[g.at] && t > A[g.at][0]) A[g.at++][1](); if (t > 2 && !g.items[0].includes('crush') && !g.used) { g.sel = null; } }
    if (s === 'dm') { const n = this.alive(t); if (g.al) n.forEach((v, i) => { if (v !== g.al[i]) g.pop[i]++; }); g.al = n; }
    if (t >= D.SC[g.k][1]) { if (s.startsWith('auc')) g.last = g.bid.slice(); this.finish2(); const nk = (g.k + 1) % D.SC.length; if (nk === 0) { this._g = null; this.g(); return; } this.enter(nk); }
  }
  finish2() { if (this.id().startsWith('sold')) this.pay(); }
  // 난투: 언제 쓰러지는지
  dead(i, j) { const E = [[0, 0, 13.2, 12.4, 0, 0, 0], [3.1, 5.2, 6.8, 6.8, 6.8, 6.8], [4.2, 7.1, 8.8, 10.4, 10.4, 10.4], [5.9, 9.2, 11.6, 13.8, 13.8]][i]; return E[j] || (i ? E[E.length - 1] : 99); }
  alive(t) { return this._g.units.map((L, i) => L.filter((u, j) => t < this.dead(i, j)).length); }
  componentDidMount() {
    this.g(); if (START.at != null) return;
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let last = 0;
    const run = () => { const n = performance.now(), dt = last ? Math.min(0.25, (n - last) / 1000) : 0; last = n; if (mq.matches) { if (!this._rm) { this._rm = 1; while (this._g.t < 9.6 && this.id() === 'auc1') this.step(0.05); this.setState({ f: this.state.f + 1 }); } return; }
      if (this.props.scene && this.props.scene !== this._ps) { this._ps = this.props.scene; this._g = null; this.g(); }
      this.step(dt); this.setState({ f: this.state.f + 1 }); };
    this._ps = this.props.scene; this._iv = setInterval(run, 66);
  }
  componentWillUnmount() { clearInterval(this._iv); }
  // ── 화면 값 ──
  renderVals() {
    const g = this.g(), D = this.D(), s = this.id(), t = g.t, L = LAY, auc = s.startsWith('auc'), sold = s.startsWith('sold'), blind = auc && t >= 10;
    const re = () => this.setState({ f: this.state.f + 1 });
    const dur = D.SC[g.k][1], no = s.slice(-1);
    const head = auc || sold ? '경매 ' + no + ' / 2' : { prep: '준비 시간', farm: '파밍', roll: '미니게임', cups: '미니게임', dm: '데스매치', over: '경매 종료' }[s];
    const rd = auc || sold ? 2 : s === 'dm' || s === 'over' ? 4 : 3;
    let rt, rs;
    if (auc) { rt = blind ? '비공개 입찰' : '공개 입찰'; rs = blind ? '지금부터 입찰가가 보이지 않습니다.' : '가장 비싸게 부른 사람이 가져갑니다.'; }
    if (sold) { rt = t > 1.75 ? '낙찰' : '입찰가 공개'; rs = !(t > 1.75) ? '입찰가를 공개합니다.' : g.win.length ? D.N[g.win[0]] + '에게 낙찰되었습니다.' : '아무도 부르지 않았습니다.'; }
    if (s === 'prep') { rt = '아이템'; rs = '아이템은 지금만 쓸 수 있습니다.'; }
    if (s === 'farm') { rt = '금고 털기'; rs = '금고에 준 피해만큼 골드를 얻습니다.'; }
    if (s === 'roll') { rt = t < 3 ? '뽑는 중' : '야바위'; rs = t < 3 ? '이번 미니게임을 정합니다.' : '화염 지후가 든 모자를 맞힙니다.'; }
    const cst = s !== 'cups' ? '' : t < 2.1 ? 'show' : t < 5.3 ? 'mix' : t < 10.3 ? 'pick' : 'done';
    if (s === 'cups') { rt = '야바위'; rs = { show: '화염 지후가 든 모자를 기억하세요.', mix: '모자를 섞습니다.', pick: '모자를 하나 고르세요.', done: '맞히면 40골드, 틀리면 10골드입니다.' }[cst]; }
    if (s === 'dm') { rt = '마지막 난투'; rs = '마지막까지 살아남으면 1등입니다.'; }
    if (s === 'over') { rt = '1등 지후짱'; rs = '마지막까지 살아남았습니다.'; }
    // 남은 시간
    let left = auc ? 15 - t : s === 'prep' ? 8 - t : s === 'farm' ? 12 - t : s === 'cups' && cst === 'pick' ? 10.3 - t : s === 'dm' ? 100 - t * 4 : null;
    if (left != null) left = Math.max(0, left);
    const tm = sold ? (t > 1.75 ? '경매 종료' : '공개') : cst === 'done' ? '정답' : s === 'roll' ? '뽑기' : s === 'over' ? '결과' : left == null ? '준비' : auc && left < 10 ? left.toFixed(1) : String(Math.ceil(left));
    const hot = left != null && left < 5 && s !== 'dm';
    // 불: 전구 15개가 1초에 하나씩 꺼진다 (바깥부터 · 가운데 다섯이 마지막 5초)
    const lit = sold && t > 1.75, off = auc ? Math.floor(t) : sold ? (lit ? 0 : 15) : 0, OD = [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7], dark = blind || (sold && !lit), cone = blind ? Math.max(0, 15 - off) : 0;
    const bulbs = auc || sold ? Array.from({ length: 15 }, (_, i) => { const on = OD.indexOf(i) >= off, h = Math.abs(i - 7) < 3; return { x: Math.round(L.lx + (i - 7) * L.bg - 8), y: Math.round(4 + 9 * (1 - ((i - 7) / 7) ** 2)), bg: on ? (h ? 'linear-gradient(#ffd9a0,#ff7a35)' : 'linear-gradient(#fff6d8,#ffc65a)') : '#2a2536', sh: on ? '0 0 16px 6px ' + (h ? 'rgba(255,110,50,.55)' : 'rgba(255,205,110,.5)') : '0 0 0 0 rgba(0,0,0,0)', k: on ? 1 : 0.55 }; }) : [];
    const dk = dark ? 1 : auc ? off * 0.045 : s === 'roll' && t < 3 ? 0.35 : 0;
    // 매물
    const lot = (auc || sold ? this.lot() : []), W = L.lot[lot.length] || 120, H = L.gh;
    const fly = sold && t > 2.95 && g.win.length, wx = fly ? L.px[g.win[0]] : 0;
    const cards = lot.map((c, i) => {
      const r = c.g ? D.R.g : c.it ? D.R.i : D.R[c.r], rev = sold && t > 2 && c.q, cx = L.lx + (i - (lot.length - 1) / 2) * (W + L.lgap);
      return { w: W, rc: r[1], tag: r[0], cl: c.u ? 'j_' + c.u : c.it ? 'p_' + c.it : c.g ? 'i_gold' : rev ? 'j_' + c.q : '', name: c.u ? D.U[c.u] + ' 지후' : c.it ? D.I[c.it][0] : c.g ? '+' + c.g + ' 골드' : rev ? D.U[c.q] + ' 지후' : '무작위 ' + r[0], lv: c.lv > 1, lt: 'Lv' + (c.lv || 1),
        an: auc && t < 1 ? (g.n % 2 ? 'dropA' : 'dropB') + ' .5s ' + (i * 0.09).toFixed(2) + 's both' : 'none', tf: fly ? 'translate(' + Math.round(wx - cx) + 'px,' + Math.round(L.fy) + 'px) scale(.42) rotate(' + (i % 2 ? 8 : -8) + 'deg)' : 'none', op: sold && t > 3.55 ? 0 : 1, tr: sold ? 'transform .6s cubic-bezier(.5,-.25,.7,1), opacity .12s' : 'none', zi: fly ? 9 : 1, clt: c.q ? (rev ? 'translateY(-115%) rotate(-10deg)' : 'none') : 'none', clo: rev ? 0 : 1, hasq: !!c.q };
    });
    // 입찰
    const my = g.bid[0], step = d => () => { g.mine = true; if (this.id().startsWith('auc')) { this.set(0, this._g.bid[0] + d); re(); } };
    const won = lit, shown = !sold ? my : won ? g.price : Math.max(0, ...[0, 1, 2, 3].sort((a, b) => g.bid[a] - g.bid[b]).filter((i, n) => t > 0.3 + n * 0.36).map(i => g.bid[i]));
    // 말풍선
    const asc = [0, 1, 2, 3].sort((a, b) => g.bid[a] - g.bid[b]), lead = Math.max(...g.bid), al = s === 'dm' ? this.alive(t) : null;
    const ord = al ? [0, 1, 2, 3].map(i => al.filter((v, j) => j !== i && (v > 0 || this.last(j) > this.last(i))).length + 1) : [];
    const CR = 'linear-gradient(#fbf3df,#e9d9b6)', GD = 'linear-gradient(#ffe9ad,#d9a447)', OFF = '#2b2a42';
    const ps = [0, 1, 2, 3].map(i => {
      let tx = '', bg = CR, fg = '#2a1a10', sc = 1, hand = false, coin = false, dim = false, show = true, night = blind && i > 0;
      if (auc) { if (blind && i) hand = true; else if (!g.bid[i]) { tx = '0'; bg = OFF; fg = '#cbbfa6'; sc = 0.9; } else { tx = String(g.bid[i]); if (!blind && g.bid[i] === lead) { sc = 1.18; bg = GD; } } }
      if (sold) { const open = t > 0.3 + asc.indexOf(i) * 0.36, w = g.win.includes(i); if (!open) { hand = i > 0; tx = i ? '' : String(g.bid[i]); } else { tx = String(g.bid[i]); if (won) { if (w) { tx = '낙찰'; bg = GD; sc = 1.22; } else { bg = OFF; fg = '#cbbfa6'; sc = 0.9; dim = true; } } } if (!open || !i) night = !open && i > 0; }
      if (s === 'farm') { tx = '+' + g.farm[i]; coin = true; if (g.farm[i] === Math.max(...g.farm) && g.farm[i]) { sc = 1.12; bg = GD; } }
      if (s === 'cups') { if (cst === 'done') { const ok = g.pick[i] === g.pos[1]; tx = ok ? '+40' : '+10'; coin = true; if (ok) { bg = GD; sc = 1.12; } else { bg = OFF; fg = '#cbbfa6'; } } else if (g.pick[i] >= 0) hand = true; else show = false; }
      if (s === 'roll') show = false;
      const tg = s === 'prep' && i > 0 && (g.sel === 'crush' || g.sel === 'gsteal');
      if (s === 'prep') { show = false; if (g.used && g.used[1] === i && t - g.used[2] < 1.8) { show = true; tx = { crush: '-1기', gsteal: '강탈', power: '+50%' }[g.used[0]]; if (g.used[0] !== 'power') { bg = '#8c1022'; fg = '#f6ead0'; } else bg = GD; } }
      if (al) { if (al[i]) { tx = al[i] + '기'; if (al[i] === Math.max(...al)) sc = 1.12; } else { tx = ord[i] + '등'; bg = OFF; fg = '#cbbfa6'; sc = 0.95; dim = true; } if (al.filter(v => v > 0).length === 1 && al[i]) { tx = '1등'; bg = GD; sc = 1.22; } }
      return { x: L.px[i] - L.pw / 2, i, name: D.N[i], me: i === 0, beam: sold && !lit && !night, nc: night ? '#8b87a0' : i ? '#f4ead2' : '#f0c871', c: D.C[i], b: D.T[i], wx: 's_' + i, cl: 'j_' + D.F[i], sub: '지후 ' + g.units[i].length + (g.items[i].length ? '  아이템 ' + g.items[i].length : ''), tx, bg, fg, sc, hand, pad: !hand, coin, show, tg, op: dim ? 0.6 : 1, gs: night ? 'brightness(.2) saturate(.4)' : dim && al ? 'grayscale(1) brightness(.7)' : 'none', fl: dark ? (night ? 'brightness(.78) saturate(.8)' : 'none') : 'none', eyes: night, ed: (i * 0.7).toFixed(1), an: (g.pop[i] % 2 ? 'popA' : 'popB') + ' .3s', av: tg ? 'wob .5s infinite' : 'none', go: () => { this._g.mine = true; this.use(i); re(); } };
    });
    // 전장
    const f = s === 'farm' || s === 'dm', pw = L.W, ph = L.ph, un = [], co = L.co;
    if (f) g.units.forEach((A, i) => A.forEach((u, j) => {
      const row = Math.floor(j / 3), col = j % 3, dx = co[i][0] < 0.5 ? 1 : -1, dy = co[i][1] < 0.5 ? 1 : -1;
      let x = co[i][0] * pw + (col - 1) * L.us * 0.82, y = co[i][1] * ph + (row - 0.5) * L.us * 0.8, op = 1, sc = 1, hp = 1;
      if (s === 'dm') { const d = this.dead(i, j), T = Math.min(t, d), q = Math.min(1, T / 4), ang = i * 1.57 + j * 0.9 + 0.8, R = L.us * (0.7 + (j % 3) * 0.6); x += (pw / 2 + Math.cos(ang) * R * 1.5 - x) * q + Math.sin(T * 2.3 + i * 2 + j) * L.us * 0.16; y += (ph / 2 + Math.sin(ang) * R - y) * q + Math.cos(T * 2 + j * 1.7 + i) * L.us * 0.12; hp = d > 90 ? Math.max(0.35, 1 - t * 0.045) : Math.max(0, 1 - t / d); if (t >= d) { op = 0; sc = 0.3; } }
      un.push({ x: Math.round(x - L.us / 2), y: Math.round(y - L.us / 2), s: L.us, cl: 'j_' + u[0], c: D.C[i], dead: s === 'dm' && t >= this.dead(i, j), hp: Math.round(hp * 100), bar: s === 'dm' && op, op, sc, z: Math.round(y), an: s === 'farm' || t < 13.8 ? (dx > 0 ? 'jabR ' : 'jabL ') + (0.5 + ((i * 3 + j * 5) % 5) * 0.07).toFixed(2) + 's ' + (((i + j * 2) % 7) * 0.08).toFixed(2) + 's infinite' : 'none' });
    }));
    const hits = s === 'farm' ? [0, 1, 2, 3, 4].map(i => ({ x: Math.round(pw / 2 + [-70, 62, -20, 84, -96][i] * L.k), y: Math.round(ph / 2 + [-60, -74, -96, -20, -8][i] * L.k), n: ['128', '342', '96', '215', '1,020'][i], an: 'rise 1s ' + (i * 0.21).toFixed(2) + 's infinite' })) : [];
    const coins = s === 'farm' ? [0, 1, 2, 3, 4, 5].map(i => ({ an: 'coin' + (i % 3) + ' .9s ' + (i * 0.16).toFixed(2) + 's infinite', f: i % 2 ? 'scaleX(-1)' : 'none' })) : [];
    const marks = s === 'dm' ? un.filter(u => u.dead).map(u => ({ x: u.x + L.us / 2 - 15, y: u.y + L.us / 2 - 12, c: u.c })) : [];
    // 뽑기
    const list = [], TI = 29; for (let i = 0; i < 33; i++) { const q = D.G[i % 10]; list.push({ n: q[0], bg: q[1], cl: q[2], tx: q[3], x: i * L.rs }); }
    const spun = s === 'roll' && t > 0.15;
    // 야바위
    const bgs = { hall: auc || sold ? 1 : 0, night: dark ? 1 : 0, wood: s === 'prep' || s === 'cups' ? 1 : 0, red: s === 'roll' ? 1 : 0, mar: f ? 1 : 0, ext: s === 'over' ? 1 : 0 };
    const cups = s === 'cups' ? [0, 1, 2, 3].map(c => { const p = g.pos[c], up = (cst === 'show' && t > 0.4 && t < 1.5 && c === 1) || cst === 'done', mineP = g.pick[0] === p && cst !== 'done'; return { x: Math.round(pw / 2 + (p - 1.5) * L.cs - L.cw / 2), up: up ? 'translateY(-' + Math.round(L.cw * 0.86) + 'px) rotate(' + (c % 2 ? 7 : -7) + 'deg)' : mineP ? 'translateY(-14px)' : 'none', has: c === 1 && (cst === 'show' || cst === 'done'), dis: cst !== 'pick', cur: cst === 'pick' ? 'pointer' : 'default', nm: p + 1 + '번 모자', shw: up ? 0.35 : 0.75, who: cst === 'done' ? [0, 1, 2, 3].filter(i => g.pick[i] === p).map(i => ({ c: D.C[i], cl: 'j_' + D.F[i], b: D.T[i] })) : [], go: () => { const G = this._g; G.mine = true; G.pick[0] = p; G.pop[0]++; re(); } }; }) : [];
    // 준비
    const its = s === 'prep' ? ['crush', 'gsteal', 'power'].filter(k => g.items[0].includes(k)).map(k => ({ k, cl: 'p_' + k, n: D.I[k][0], on: g.sel === k, bd: g.sel === k ? '#c4202f' : '#b8945c', sh: g.sel === k ? '0 22px 26px rgba(10,2,0,.6)' : '0 8px 12px rgba(10,2,0,.55)', tf: g.sel === k ? 'translateY(-12px)' : 'none', go: () => { const G = this._g; G.mine = true; G.sel = G.sel === k ? null : k; G.msg = ''; re(); } })) : [];
    const tgt = g.sel === 'crush' || g.sel === 'gsteal';
    // 결과
    const rows = s === 'over' ? [[0, 200], [3, 100], [2, 50], [1, 10]].map(([i, d], n) => ({ top: !n, r: n + 1 + '등', name: D.N[i], cl: 'j_' + D.F[i], c: D.C[i], b: D.T[i], d, an: START.at == null && t < 1.5 ? 'inL .4s ' + (n * 0.13).toFixed(2) + 's both' : 'none' })) : [];
    return {
      cls: START.at != null ? 'still' : '', head, rd, rt, rs, tm, tc: hot ? '#ff8a6a' : '#fbf0d8', tan: hot && auc ? 'tick 1s infinite' : 'none', clk: left != null,
      go: (auc && !blind) || s === 'farm' || (s === 'cups' && cst !== 'done') || (s === 'dm') || s === 'roll' || s === 'prep', slow: blind, stop: sold || s === 'over' || cst === 'done',
      gav: sold && t > 1.35 && t < 2.8, hit: lit && t < 2.4, stamp: lit && g.win.length > 0, nob: lit && !g.win.length, rays: (lit && g.win.length > 0) || (s === 'roll' && t > 3), conf: lit && g.win.length > 0 ? Array.from({ length: 14 }, (_, i) => ({ r: Math.round(i * 25.7), c: [D.C[g.win[0]], '#e7bd62', '#fbf3df'][i % 3], an: 'conf' + (i % 3) + ' .9s both' })) : [], dk, cone: (cone / 5).toFixed(2), bulbs, lit: !dark, dark, brd: auc || sold, brd2: s === 'prep', x: { auc: auc || sold, bid: auc, sold, farm: s === 'farm', field: f, roll: s === 'roll', cups: s === 'cups', prep: s === 'prep', over: s === 'over', ps: s !== 'over', dm: s === 'dm' },
      cards, shown, lab: won ? '최종 낙찰가' : sold ? '최고 입찰가' : '내 입찰가', pan: auc && g.pop[0] ? (g.pop[0] % 2 ? 'numA' : 'numB') + ' .2s' : won ? 'popA .35s' : 'none', gold: g.gold[0], wn: won ? (g.win.length ? D.N[g.win[0]] : '유찰') : '', wc: g.win && g.win.length ? D.C[g.win[0]] : '#7a6a58', bgs, pdim: sold && !lit ? 'brightness(.8)' : 'none',
      dn: step(-5), up: step(5), chips: [['-50', -50], ['-10', -10], ['0', -9999], ['+10', 10], ['+50', 50]].map(([n, d]) => ({ n, go: step(d) })),
      ps, vel: D.V, top: rows.slice(0, 1), rest: rows.slice(1), un, marks, hits, coins, list, rx: spun ? -(TI * L.rs) : 0, rd2: spun ? 2.7 : 0, rw: [['1등', 40], ['2등', 30], ['3등', 20], ['4등', 10]].map(([n, v]) => ({ n, v })), rdone: s === 'roll' && t > 3,
      cups, its, eff: g.sel ? D.I[g.sel][1] : g.msg || '쓸 아이템을 고르세요.', tgt, usable: g.sel === 'power', use: () => { this._g.mine = true; this.use(0); re(); },
      mine: g.units[0].slice(-L.rn).map(u => ({ cl: 'j_' + u[0], lv: 'Lv' + u[1], up: u[1] > 1 })), myit: ['crush', 'gsteal', 'power'].filter(k => g.items[0].includes(k)).map(k => ({ cl: 'p_' + k })), rows,
    };
  }
  last(i) { return Math.max(...this._g.units[i].map((u, j) => this.dead(i, j))); }
}
