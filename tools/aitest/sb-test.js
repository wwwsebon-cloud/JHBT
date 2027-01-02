// 샌드박스 (개발자 전용 · #sbO): node tools/aitest/sb-test.js <pc|ph|sm> [사진 폴더] — 고르기 · 라이프 3 · 필살기 바로 · 랭크 · 결과
const { aiOpen } = require('./ai.js');
const k = process.argv[2], size = { pc: '1280x720', ph: '412x915', sm: '360x640' }[k], dir = process.argv[3];
(async () => {
  const g = await aiOpen({ size, ...(k === 'pc' ? {} : { mob: true, q: 'pt=1' }) }); const out = (...a) => console.log(k, ...a), w = ms => new Promise(r => setTimeout(r, ms));
  try {
    await g.js('openSandbox()'); await w(500);
    await g.js("sbAct('cap:8'); sbAct('lives:3'); sbAct('ult:1'); ['fire','lament','bullet','fire'].forEach(i => sbAct('add:' + i)); sbAct('rk:5'); sbAct('lv:3'); sbAct('side:e'); sbAct('rand:e'); sbAct('sel:a:0'); 1");
    await w(900); if (dir) await g.shot(`${dir}/sb-${k}-1.png`);
    out('넘침', await g.js("(() => { const o = $('sbO'); const bad = [...o.querySelectorAll('button,input,label')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); }).map(b => b.textContent.slice(0, 12)); return JSON.stringify({ sw: o.scrollWidth, iw: innerWidth, bad, rk: SB.a.map(x => x.id + ':' + x.lv + ':' + x.rk) }); })()"));
    const t = await g.tap('#sbO [data-sb="go"]'); out('시작', JSON.stringify(t || 'ok'));
    out('전투', await g.until("S.phase === 'combat'", 15000)); await w(1500);
    out('상태', await g.js("JSON.stringify({ arc: S.arc, lives: S.lives, n: [S.units.filter(u => u.side === 'a').length, S.units.filter(u => u.side === 'e').length], enh: S.enh.a, ut: S.units.filter(u => u.side === 'a').map(u => u.id + ':' + !!u.ult + ':' + (u.ult ? ultOk(u) : '-')), man: ultManual() })"));
    if (dir) await g.shot(`${dir}/sb-${k}-2.png`);
    await g.js("S.units.filter(u => u.side === 'e').forEach(u => instaKill(S.units.find(x => x.side === 'a'), u, '시험')); S.units.filter(u=>u.side==='e').forEach(u=>{u.hp=0;}); 1"); 
    out('2라운드', await g.until("S.round === 2 && S.phase === 'combat'", 22000)); out('라이프', await g.js("JSON.stringify([S.round, S.lives])"));
    await g.js("S.lives.e = 1; 1"); await w(500);
    await g.js("S.units.filter(u => u.side === 'e').forEach(u => { u.hp = 0; }); S.units.filter(u => u.side === 'e').forEach(u => instaKill(S.units.find(x => x.side === 'a'), u, '시험')); 1");
    await w(1500); out('끝', await g.until("document.querySelector('#screen-result.active, #u3res.show, #u3res.on')", 22000), await g.js("S.phase + ' ' + JSON.stringify(S.lives) + ' ' + resBack"));
    await w(5000); if (dir) await g.shot(`${dir}/sb-${k}-3.png`);
  } catch (e) { out('FAIL', e.message); }
  out('오류', JSON.stringify(g.errors)); g.close(); process.exit(0);
})();
