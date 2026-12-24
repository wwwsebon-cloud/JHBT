// 장면을 차례로 돌린다 · #s12 로 바로 가기 · 시안 조작 (이전 · 다음) 은 게임에는 없다
'use strict';
let CUR = 0, RUN = 0;
const fit = () => ST.style.setProperty('--z', Math.min(innerWidth / W, innerHeight / H).toFixed(4)); fit(); addEventListener('resize', fit);
function clean() { if (SC) SC.end(); TAP = DN = HIT = null; handOff(); hand.style.opacity = ''; capOff(); if (SAY) { clearInterval(SAY._t); SAY.remove(); SAY = null; } nx(0); $('#fx').innerHTML = $('#fxt').innerHTML = ''; }
async function play(k) { const run = ++RUN; for (CUR = k; run === RUN; CUR = (CUR + 1) % S.length) { clean(); SC = new Scene(); const s = S[CUR]; $('#ctl span').textContent = `${CUR + 1} / ${S.length}`; $('#ctl span').title = s.id; prog(s.ch, s.f); $('#prog').style.display = s.id === '끝' || s.id === '10회 납치' || s.id === '서명' || s.id === '덱에 넣기' || s.id === '바꿀 자리' || s.id === '이제 시작' ? 'none' : ''; try { history.replaceState(null, '', '#s' + (CUR + 1)); } catch (e) {} await s.run(SC); if (run !== RUN) return; } }
$('#pv').onclick = () => play((CUR + S.length - 1) % S.length); $('#nt').onclick = () => play((CUR + 1) % S.length);
document.addEventListener('keydown', e => { if (e.key === 'ArrowRight') $('#nt').click(); if (e.key === 'ArrowLeft') $('#pv').click(); });
const go0 = () => play(Math.min(S.length, Math.max(1, +(location.hash.match(/^#s(\d+)$/) || [0, 1])[1])) - 1);
(document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("20px 'U5 Title'", '가'), document.fonts.load("20px 'U5 Body'", '가')]), new Promise(r => setTimeout(r, 4000))]) : Promise.resolve()).then(() => { $('#ld').remove(); go0(); });
['b-c1', 'b-c1a', 'b-c1b', 'b-c2', 'b-c2b', 'b-c2c', 'b-c2m', 'b-c2n', 'b-c3', 'b-c3u', 'b-c3v', 'b-c3g', 'fire', 'unk', 'water', 'ice', 'shield', 'sword', 'sun', 't-recruit', 't-sign', 'q-eq1', 'q-eq2', 't-lobby'].forEach((k, i) => setTimeout(() => { new Image().src = src(k); }, 300 + i * 60));
