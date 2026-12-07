// 시뮬 일꾼 프로세스 (2026-12-07 · 티어표 ⑥) — tier.js 가 fork 한다 · 게임 하나를 sim-node.js 로 켜고 부모의 요청을 받아 실행한다
// 요청 { id, k: 'js' (게임 안 · __rejhbt.ev) | 'page' (전역) , code } → 답 { id, v } 또는 { id, err }
'use strict';
const os = require('os'), vm = require('vm');
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {} /* 다른 프로그램이 먼저 (렉 방지) */
const { simOpen } = require('./sim-node.js');
const send = process.send.bind(process);
const g = simOpen({ file: process.env.JHBT_SIM_FILE || undefined });
send({ id: 0, ready: g.ok, fatal: g.fatal, loadMs: g.loadMs });
process.on('message', m => {
  if (!m || m.k === 'exit') process.exit(0);
  let r;
  try { const v = m.k === 'page' ? vm.runInThisContext(String(m.code)) : g.ev(String(m.code)); r = { id: m.id, v: v === undefined ? null : v, errs: g.errors.length ? g.errors.splice(0).slice(0, 3) : undefined }; }
  catch (e) { r = { id: m.id, err: String(e && e.stack || e).slice(0, 600) }; }
  try { send(r); } catch (e) { send({ id: m.id, err: '값을 보낼 수 없어요 (JSON.stringify 로 돌려주세요)' }); }
});
process.on('disconnect', () => process.exit(0)); /* 부모가 죽으면 같이 끝난다 */
