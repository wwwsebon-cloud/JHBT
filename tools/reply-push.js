#!/usr/bin/env node
// 개발자의 답장 (supReplies) 이 오면 받는 사람의 기기에 푸시 알림 — 사용자 PC 에서 (서비스 계정 키 · 유료 요금제 필요 없음)
//   node tools/reply-push.js          새 답장을 한 번 확인해서 보낸다
//   node tools/reply-push.js --dry    보내지 않고 몇 건인지만
//   자동: 작업 스케줄러 「JHBT 답장 알림」이 1분마다 tools/reply-push.vbs (창 없이) → --auto · 등록 tools/reply-push-task.ps1 (지우기 -Remove)
//   딸깍 패치기 (tools/patcher/server.js) 도 켜 둔 동안 30초마다 확인한다 (둘이 같이 돌면 잠금 파일로 하나만)
//   --auto: 화면 대신 문서/jhbt-app/reply-push-last.txt 에 마지막 확인 결과를 적는다 (1분이 지나면 끝낸다)
//
// 보낸 기록: 문서/jhbt-app/reply-push.json { 답장 id: 보낸 답장의 시각 } · 최근 7일 답장만 · 고친 답장은 한 시간이 지났을 때만 다시 알린다
// 알림을 허용하지 않은 사람 (push_tokens 없음) 은 기기 없음으로 넘어간다 (게임에 들어오면 답장 창이 뜬다)
// 잠금 화면에 보이므로 편지 · 답장 내용은 알림에 넣지 않는다
const fs = require('fs'), path = require('path');
const { HOME, flag, loadKey, accessToken, call } = require('./sa');

const LOG = path.join(HOME, 'reply-push.json'), LOCK = path.join(HOME, 'reply-push.lock'), LAST = path.join(HOME, 'reply-push-last.txt'), SINCE = path.join(HOME, 'reply-push-since.txt'), DAY = 86400000, KEEP = 7 * DAY, AGAIN = 3600000;
const MSG = { title: '개발자가 답장을 보냈어요', body: '고객지원의 「받은 답장」에서 확인해 보세요.' }, LINK = 'https://jihoobattle.kr/';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore';

let TK = null, busy = false;
function lock() { // 다른 창 (패치기 · 작업 스케줄러) 이 확인하는 중이면 false · 2분 넘은 잠금은 꺼진 것으로 본다
  for (let i = 0; i < 2; i++) {
    try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); return true; }
    catch (e) { if (e.code !== 'EEXIST') throw e; try { if (Date.now() - fs.statSync(LOCK).mtimeMs < 120000) return false; fs.unlinkSync(LOCK); } catch (er) { if (er.code !== 'ENOENT') throw er; } }
  }
  return false;
}
async function token(sa) { if (!TK || Date.now() > TK.until) TK = { v: await accessToken(sa, SCOPE), until: Date.now() + 50 * 60000 }; return TK.v; }
const due = (log, r) => !log[r.id] || r.at - log[r.id] > AGAIN;
// 읽기 한도 (Firestore 무료 하루 5만): 예전엔 1분마다 최근 7일 답장을 모두 읽었다 (답장 12개 × 1,440번 = 하루 약 1.7만 · 패치기까지 켜면 두 배)
// → 마지막으로 다 보낸 시각 10분 전부터만 읽는다 (새 답장이 없으면 1번 · 답장을 고치면 at 이 새로 찍혀 다시 잡힌다 · 실패하면 그 시각을 안 옮겨 다음에 다시)
const sinceGet = () => { try { const t = Number(fs.readFileSync(SINCE, 'utf8')); if (t > 0) return Math.max(t, Date.now() - KEEP); } catch (e) {} return Date.now() - KEEP; };

async function replies(tk, base, since) { // since 뒤의 답장 (받는 uid 와 시각만)
  const rows = await call(tk, 'POST', base + ':runQuery', { structuredQuery: { from: [{ collectionId: 'supReplies' }], select: { fields: [{ fieldPath: 'to' }, { fieldPath: 'at' }] },
    where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN', value: { timestampValue: new Date(since).toISOString() } } } } });
  return rows.filter(x => x.document).map(({ document: d }) => ({ id: d.name.split('/').pop(), at: Date.parse(d.fields.at.timestampValue), to: (d.fields.to.arrayValue.values || []).map(v => v.stringValue) }));
}
async function device(tk, base, uid) {
  try { const d = await call(tk, 'GET', `${base}/push_tokens/${encodeURIComponent(uid)}`), t = d.fields && d.fields.token && d.fields.token.stringValue; return t ? { name: d.name, token: t } : null; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
async function push(tk, pid, dev) {
  try {
    await call(tk, 'POST', `https://fcm.googleapis.com/v1/projects/${pid}/messages:send`, { message: { token: dev.token, data: { tag: 'rejhbt-reply', url: LINK },
      webpush: { notification: { ...MSG, icon: LINK + 'icons/icon-192.png' }, fcm_options: { link: LINK }, headers: { Urgency: 'high', TTL: String(3 * 24 * 3600) } } } });
    return 'ok';
  } catch (e) {
    const gone = ((e.body && e.body.error && e.body.error.details) || []).some(x => x.errorCode === 'UNREGISTERED'); if (!gone) throw e;
    await call(tk, 'DELETE', 'https://firestore.googleapis.com/v1/' + dev.name).catch(() => {}); return 'gone'; // 만료된 토큰은 지운다
  }
}
// 결과 { n: 새 답장, ok: 보낸 기기, none: 받을 기기가 없는 답장, err: 실패한 답장 (다음에 다시) }
async function check({ dry = false } = {}) {
  const R = { n: 0, ok: 0, none: 0, err: 0, why: '' }; if (busy) return R; busy = true; let held = false;
  try {
    if (!dry && !(held = lock())) return R;
    const sa = loadKey(), tk = await token(sa), base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
    let log = {}; if (fs.existsSync(LOG)) log = JSON.parse(fs.readFileSync(LOG, 'utf8')); // 기록이 깨졌으면 멈춘다 (모두에게 다시 보내지 않게)
    const save = () => { for (const k in log) if (Date.now() - log[k] > KEEP * 2) delete log[k]; fs.writeFileSync(LOG, JSON.stringify(log)); };
    const t0 = Date.now(); /* 이번 확인 시각 (다 보냈으면 다음엔 이 10분 전부터) */
    for (const r of (await replies(tk, base, sinceGet())).filter(x => due(log, x))) {
      R.n++;
      try {
        const devs = new Map(); for (const uid of r.to) { const d = await device(tk, base, uid); if (d) devs.set(d.token, d); } // 같은 기기에는 한 번만
        if (dry) { if (devs.size) R.ok += devs.size; else R.none++; continue; }
        let sent = 0, fail = null; for (const d of devs.values()) { try { if (await push(tk, sa.project_id, d) === 'ok') sent++; } catch (e) { fail = e; } }
        if (!sent && fail) throw fail; // 하나도 못 보냈으면 다음에 다시
        log[r.id] = r.at; save(); R.ok += sent; if (!sent) R.none++;
      } catch (e) { R.err++; R.why = String(e.message || e).slice(0, 200); }
    }
    if (!dry && !R.err) try { fs.writeFileSync(SINCE, String(t0 - 10 * 60000)); } catch (e) {}
    return R;
  } finally { busy = false; if (held) try { fs.unlinkSync(LOCK); } catch (e) {} }
}
module.exports = { check, due };

const say = t => { if (!flag('auto')) return console.log(t); try { fs.writeFileSync(LAST, `${new Date().toLocaleString('ko-KR')} · ${t}\n`); } catch (e) {} };
if (require.main === module && flag('auto')) setTimeout(() => { say('✘ 1분 안에 끝나지 않았어요'); process.exit(1); }, 60000).unref();
if (require.main === module) check({ dry: flag('dry') }).then(r => {
  say(`새 답장 ${r.n}건 · ${flag('dry') ? '받을' : '보낸'} 기기 ${r.ok}대 · 받을 기기 없음 ${r.none}건 · 실패 ${r.err}건${r.why ? ' (' + r.why + ')' : ''}${flag('dry') ? '\n(--dry: 보내지 않았어요)' : ''}`);
  process.exit(r.err ? 1 : 0);
}).catch(e => { say('✘ ' + (e.message || e)); process.exit(1); });
