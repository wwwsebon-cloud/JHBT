  const sh = u5.sh; if (sh && sh.isRc && sh.rc) { const rc = sh.rc, raw = u.rc || {}, EN = { common: 'COMMON', rare: 'RARE', epic: 'EPIC', legend: 'LEGEND' }; /* 3단계 모집 = v8.1 screen-gacha */
    const pid = String(raw.pv || '').split(',')[0], pc = raw.pu && CHARS[pid] ? CHARS[pid] : null, oddsTop = (rc.odds || []).slice(0, 2).map(d => d.t).join(' · ');
    o.g = { mileGo: rc.mileGo, mileN: rc.mileN, dia: u5.diaT || '0', nav: [],
      gm: (rc.bans || []).map((b, i) => ({ t: b.t, go: b.go, cls: b.on ? 'active' : '', ic: i === 0 ? '🎲' : '⭐', sub: i === 0 ? '1회 · 지후 상자' : '전설 확률 UP' })),
      tag: rc.tag, nm: rc.title, sub: rc.sub, note: raw.std ? oddsTop : '전설 확률 UP', desc: oddsTop + (raw.barOn ? ` · 전설 이상 없이 ${raw.barMax}번째 뽑기는 전설 확정` : ''),
      lay: 'gacha-layout' + (pc ? '' : ' no-spotlight'), nor: !pc,
      sp: pc ? { nm: pc.name, src: raw.hero, role: roleTxt(pc), badge: '★ ' + (EN[pc.rarity] || ''), rc: `var(--rarity-${pc.rarity})`, sub: `${RARITY[pc.rarity] || ''} · ${roleTxt(pc)}`, desc: rc.sub, pv: raw.pv || '' } : null,
      odds: (rc.odds || []).map(d => { const m = /^(.*?)\s*([\d.]+)%$/.exec(d.t) || [0, d.t, '0']; return { t: m[1], p: m[2] + '%', r: (100 - +m[2]).toFixed(1) + '%' }; }),
      btns: (rc.btns || []).map((b, i, A) => ({ t: b.t, c: b.c, go: b.go, cls: (i === 0 && A.length > 1 ? 'v4-sbtn' : 'v4-sbtn outline') + (/tut-hot/.test(b.cls || '') ? ' tut-hot' : ''), sw: i === 0 && A.length > 1, plus: i === A.length - 1 && /10|5회/.test(b.t) ? (/5회/.test(b.t) ? '5회' : '10회') : '' })),
      tix: (rc.tix || []).length ? rc.tix.map(t => ({ t: t.t, n: t.n, go: t.go })) : null,
      pity: raw.barOn ? { l: raw.std ? '천장' : '진행', f: String(Math.min(1, (raw.barN | 0) / (raw.barMax || 1))), t: `${raw.barN | 0} / ${raw.barMax}` } : null };
  }
  if (q9) { const fmt = n => (Number(n) || 0).toLocaleString('en-US'), d = q9.isD ? dq() : null; /* 4단계 = v8.1 screen-quests (일일) · screen-achievements (메인 · 업적) */
    o.q = { isD: !!q9.isD, isR: !q9.isD, close: q9.close, tabs: (q9.tabs || []).map(t => ({ t: t.t, go: t.go, cls: (t.cls === 'on' ? 'on' : '') + (t.dot ? ' has-dot' : '') })) };
    if (q9.isD) { const T = DAILY_TIERS, nx = T.find(t => d.points < t.p);
      o.q.pts = fmt(d.points); o.q.max = fmt(DAILY_GOAL); o.q.fill = q9.fill; o.q.goal = nx ? `다음 구간 ${nx.p}P` : '오늘 보상을 다 모았어요'; o.q.goalCls = 'v4-qgoal' + (nx ? '' : ' done');
      o.q.tiers = (q9.tiers || []).map((t, i) => ({ go: t.go, x: (T[i].p / DAILY_GOAL * 100).toFixed(2) + '%', cls: 'v7-tm' + (t.got ? ' got' : t.cls === 'on' ? ' ready' : ''), c: (t.cls === 'on' ? '받기 · ' : '') + String(T[i].label || '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/gu, '') }));
      o.q.ticks = ['0', ...T.map(t => String(t.p))];
      o.q.rows = DAILY_QUESTS.map((x, i) => { const val = Math.min(x.goal, d.progress[x.key] || 0), got = !!d.awarded[x.key]; return { cls: 'v4-qrow' + (got ? ' done' : ''), ic: got ? '✓' : String(i + 1).padStart(2, '0'), t: x.label, rw: '+' + x.points + 'P', prog: `${fmt(val)} / ${fmt(x.goal)}`, f: String(val / x.goal), got, wait: !got }; });
    } else if (q9.isM) { const m = q9.mq || {};
      o.q.sub = '메인 퀘스트를 따라 보상을 받아요.'; o.q.all = null;
      o.q.achs = [{ cls: 'v4-ach v44-ach' + (m.ok ? '' : ''), star: '★', t: m.t, s: `메인 퀘스트 ${m.no}`, rw: m.rw, f: String(parseFloat(m.w) / 100 || 0), prog: m.prog, go: m.has && m.ok ? m.go : null, bt: '받기' }]
        .concat((m.next || []).map(x => ({ cls: 'v4-ach v44-ach', star: '★', t: x.t, s: `메인 퀘스트 ${x.no}`, rw: '', f: '0', prog: '', go: null })))
        .concat((m.done || []).map(x => ({ cls: 'v4-ach v44-ach got', star: '✓', t: x.t, s: `메인 퀘스트 ${x.no}`, rw: x.rw, f: '1', prog: '완료', go: null })));
    } else { const a = q9.ac || {};
      o.q.sub = a.isFr ? '업적을 달성하면 테두리와 칭호를 얻어요.' : '플레이 기록으로 다이아를 모아요.'; o.q.all = a.can ? a.all : null;
      o.q.sub2 = (a.tabs || []).map(t => ({ t: t.t + (t.n ? ' ' + t.n : ''), go: t.go, cls: /on/.test(t.cls || '') ? 'on' : '' }));
      o.q.achs = a.isFr ? (a.frs || []).map(r => ({ cls: 'v4-ach v44-ach' + (/own/.test(r.cls) ? ' got' : ''), star: '✦', t: r.t, s: r.cond, rw: '', f: String(parseFloat(r.w) / 100 || 0), prog: r.prog, go: r.ready ? r.go : null, bt: '받기' }))
        : (a.rows || []).map(r => ({ cls: 'v4-ach', star: '★', t: r.t, s: r.tier + ' 달성', rw: '◆ ' + String(r.n || '').replace(/^x/, ''), f: String(parseFloat(r.w) / 100 || 0), prog: r.prog, go: r.ready ? r.go : null, bt: '받기' }));
    }
  }
