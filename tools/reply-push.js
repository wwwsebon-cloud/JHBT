#!/usr/bin/env node
// 개발자의 답장 (supReplies) 이 오면 받는 사람의 기기에 푸시 알림 — 사용자 PC 에서 (서비스 계정 키 · 유료 요금제 필요 없음)
//   node tools/reply-push.js          새 답장을 한 번 확인해서 보낸다
//   node tools/reply-push.js --dry    보내지 않고 몇 건인지만
//   딸깍 패치기 (tools/patcher/server.js) 를 켜 두면 30초마다 알아서 확인한다
//
// 보낸 기록: 문서/jhbt-app/reply-push.json { 답장 id: 보낸 답장의 시각 } · 최근 7일 답장만 · 고친 답장은 한 시간이 지났을 때만 다시 알린다
// 알림을 허용하지 않은 사람 (push_tokens 없음) 은 기기 없음으로 넘어간다 (게임에 들어오면 답장 창이 뜬다)
// 잠금 화면에 보이므로 편지 · 답장 내용은 알림에 넣지 않는다
const fs = require('fs'), path = require('path');
const { HOME, flag, loadKey, accessToken, call } = require('./sa');

const LOG = path.join(HOME, 'reply-push.json'), DAY = 86400000, KEEP = 7 * DAY, AGAIN = 3600000;
const MSG = { title: '개발자가 답장을 보냈어요', body: '고객지원의 「받은 답장」에서 확인해 보세요.' }, LINK = 'https://jihoobattle.kr/';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore';

let TK = null, busy = false;
async function token(sa) { if (!TK || Date.now() > TK.until) TK = { v: await accessToken(sa, SCOPE), until: Date.now() + 50 * 60000 }; return TK.v; }
const due = (log, r) => !log[r.id] || r.at - log[r.id] > AGAIN;

async function replies(tk, base) { // 최근 7일 답장 (받는 uid 와 시각만)
  const rows = await call(tk, 'POST', base + ':runQuery', { structuredQuery: { from: [{ collectionId: 'supReplies' }], select: { fields: [{ fieldPath: 'to' }, { fieldPath: 'at' }] },
    where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN', value: { timestampValue: new Date(Date.now() - KEEP).toISOString() } } } } });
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
  const R = { n: 0, ok: 0, none: 0, err: 0, why: '' }; if (busy) return R; busy = true;
  try {
    const sa = loadKey(), tk = await token(sa), base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
    let log = {}; if (fs.existsSync(LOG)) log = JSON.parse(fs.readFileSync(LOG, 'utf8')); // 기록이 깨졌으면 멈춘다 (모두에게 다시 보내지 않게)
    const save = () => { for (const k in log) if (Date.now() - log[k] > KEEP * 2) delete log[k]; fs.writeFileSync(LOG, JSON.stringify(log)); };
    for (const r of (await replies(tk, base)).filter(x => due(log, x))) {
      R.n++;
      try {
        const devs = new Map(); for (const uid of r.to) { const d = await device(tk, base, uid); if (d) devs.set(d.token, d); } // 같은 기기에는 한 번만
        if (dry) { if (devs.size) R.ok += devs.size; else R.none++; continue; }
        let sent = 0, fail = null; for (const d of devs.values()) { try { if (await push(tk, sa.project_id, d) === 'ok') sent++; } catch (e) { fail = e; } }
        if (!sent && fail) throw fail; // 하나도 못 보냈으면 다음에 다시
        log[r.id] = r.at; save(); R.ok += sent; if (!sent) R.none++;
      } catch (e) { R.err++; R.why = String(e.message || e).slice(0, 200); }
    }
    return R;
  } finally { busy = false; }
}
module.exports = { check, due };

if (require.main === module) check({ dry: flag('dry') }).then(r => {
  console.log(`새 답장 ${r.n}건 · ${flag('dry') ? '받을' : '보낸'} 기기 ${r.ok}대 · 받을 기기 없음 ${r.none}건 · 실패 ${r.err}건${r.why ? ' (' + r.why + ')' : ''}${flag('dry') ? '\n(--dry: 보내지 않았어요)' : ''}`);
  process.exit(r.err ? 1 : 0);
}).catch(e => { console.error('✘ ' + (e.message || e)); process.exit(1); });
