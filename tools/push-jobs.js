#!/usr/bin/env node
// 개발자 도구 「푸시 알림」에서 쓴 알림 (pushJobs) 을 보낸다 — 사용자 PC 에서 (서비스 계정 키는 게임에 넣지 않는다)
//   node tools/push-jobs.js          기다리는 알림을 한 번 확인해서 보낸다
//   node tools/push-jobs.js --dry    보내지 않고 무엇이 몇 대에 갈지만
//   자동: 작업 스케줄러 「JHBT 답장 알림」이 1분마다 tools/reply-push.vbs → 답장 확인 다음에 --auto · 딸깍 패치기도 켜 둔 동안 30초마다
//
// pushJobs/<id> = { title, body, to 'all' | 'me' (쓴 운영자의 기기), st, by, at } · 결과 { n 기기, ok, gone 만료, err, doneAt }
// st: wait 기다림 → send 보내는 중 → done 끝 · cancel 취소 (운영자) · late 30분이 지나 안 보냄 · bad 내용이 잘못됨
// 두 번 보내지 않는다: 보내기 전에 wait → send 로 바꾸는데, 그 사이 문서가 바뀌었으면 (다른 창 · 취소) 실패한다 · 보내다 끊기면 send 로 남고 다시 보내지 않는다
const fs = require('fs'), path = require('path');
const { HOME, flag, loadKey, accessToken, call } = require('./sa');

const LAST = path.join(HOME, 'push-jobs-last.txt'), LATE = 30 * 60000, LINK = 'https://jihoobattle.kr/';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore', FS = 'https://firestore.googleapis.com/v1/';
const str = (f, k) => (f[k] && typeof f[k].stringValue === 'string' ? f[k].stringValue : '');
const val = v => (typeof v === 'number' ? { integerValue: String(v) } : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: v });

async function set(api, name, o, updateTime) { // 정한 칸만 고친다 · updateTime 이 있으면 그대로일 때만 (바뀌었으면 null)
  const q = Object.keys(o).map(k => 'updateMask.fieldPaths=' + k).concat(updateTime ? 'currentDocument.updateTime=' + encodeURIComponent(updateTime) : 'currentDocument.exists=true').join('&');
  try { return await api('PATCH', `${FS}${name}?${q}`, { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)])) }); }
  catch (e) { if (updateTime && (e.status === 400 || e.status === 404 || e.status === 409) && /FAILED_PRECONDITION|NOT_FOUND|ABORTED/.test(JSON.stringify(e.body || ''))) return null; throw e; }
}
async function exists(api, url) { try { await api('GET', url); return true; } catch (e) { if (e.status === 404) return false; throw e; } }
async function devices(api, base, to, by) {
  const L = new Map(), add = d => { const t = d.fields && str(d.fields, 'token'); if (t) L.set(t, { name: d.name, token: t }); }; // 같은 기기에는 한 번만
  if (to === 'me') { try { add(await api('GET', `${base}/push_tokens/${encodeURIComponent(by)}`)); } catch (e) { if (e.status !== 404) throw e; } return [...L.values()]; }
  let page = ''; do { const j = await api('GET', `${base}/push_tokens?pageSize=300&mask.fieldPaths=token${page ? '&pageToken=' + encodeURIComponent(page) : ''}`); (j.documents || []).forEach(add); page = j.nextPageToken || ''; } while (page);
  return [...L.values()];
}
async function push(api, pid, d, job) {
  try {
    await api('POST', `https://fcm.googleapis.com/v1/projects/${pid}/messages:send`, { message: { token: d.token, data: { tag: 'rejhbt-msg-' + job.id, url: LINK },
      webpush: { notification: { title: job.title, body: job.body, icon: LINK + 'icons/icon-192.png' }, fcm_options: { link: LINK }, headers: { Urgency: 'high', TTL: String(24 * 3600) } } } });
    return 'ok';
  } catch (e) { // 만료된 기기만 지운다 (다른 오류로는 절대 지우지 않는다)
    if (!((e.body && e.body.error && e.body.error.details) || []).some(x => x.errorCode === 'UNREGISTERED')) return 'err';
    await api('DELETE', FS + d.name).catch(() => {}); return 'gone';
  }
}
async function run({ api, pid, now = Date.now(), dry = false }) { // api(method, url, body) 만 바꾸면 가짜로 시험할 수 있다
  const base = `${FS}projects/${pid}/databases/(default)/documents`, out = [];
  const rows = await api('POST', base + ':runQuery', { structuredQuery: { from: [{ collectionId: 'pushJobs' }], where: { fieldFilter: { field: { fieldPath: 'st' }, op: 'EQUAL', value: { stringValue: 'wait' } } } } });
  const jobs = rows.filter(x => x.document).map(({ document: d }) => { const f = d.fields || {}; return { name: d.name, id: d.name.split('/').pop(), ut: d.updateTime, title: str(f, 'title'), body: str(f, 'body'), to: str(f, 'to'), by: str(f, 'by'), at: Date.parse((f.at && f.at.timestampValue) || '') || 0 }; }).sort((a, b) => a.at - b.at);
  for (const j of jobs) {
    const ok = j.title && j.title.length <= 40 && j.body && j.body.length <= 120 && (j.to === 'all' || j.to === 'me') && j.by && !j.by.includes('/') && await exists(api, `${base}/admins/${encodeURIComponent(j.by)}`); // 운영자가 쓴 것만
    const st = !ok ? 'bad' : now - j.at > LATE ? 'late' : '';
    if (dry) { out.push({ ...j, st: st || 'wait', n: st ? 0 : (await devices(api, base, j.to, j.by)).length }); continue; }
    if (st) { if (await set(api, j.name, { st, doneAt: new Date(now) }, j.ut)) out.push({ ...j, st }); continue; }
    const L = await devices(api, base, j.to, j.by); // 기기를 먼저 읽는다 (여기서 실패하면 아직 wait 라 다음에 다시)
    if (!(await set(api, j.name, { st: 'send' }, j.ut))) continue; // 다른 창이 먼저 가져갔거나 취소됨
    const R = { n: L.length, ok: 0, gone: 0, err: 0 }; let i = 0;
    await Promise.all(Array.from({ length: Math.min(16, L.length) }, async () => { while (i < L.length) R[await push(api, pid, L[i++], j)]++; }));
    await set(api, j.name, { st: 'done', ...R, doneAt: new Date() }); out.push({ ...j, st: 'done', ...R });
  }
  return out;
}
let TK = null, busy = false;
async function check({ dry = false } = {}) {
  if (busy) return []; busy = true;
  try {
    const sa = loadKey(); if (!TK || Date.now() > TK.until) TK = { v: await accessToken(sa, SCOPE), until: Date.now() + 50 * 60000 };
    return await run({ api: (m, u, b) => call(TK.v, m, u, b), pid: sa.project_id, dry });
  } finally { busy = false; }
}
const line = j => `${{ done: '보냄', late: '30분이 지나 안 보냄', bad: '잘못된 알림', wait: '보낼 알림' }[j.st] || j.st} · ${j.to === 'me' ? '내 기기' : '모두'}${j.n != null ? ` ${j.n}대` : ''}${j.st === 'done' ? ` (성공 ${j.ok} · 만료 ${j.gone} · 실패 ${j.err})` : ''}`;
module.exports = { check, run, line };

const say = t => { if (!flag('auto')) return console.log(t); try { fs.writeFileSync(LAST, `${new Date().toLocaleString('ko-KR')} · ${t}\n`); } catch (e) {} };
if (require.main === module) setTimeout(() => { say('✘ 5분 안에 끝나지 않았어요 (보내다 끊긴 알림은 다시 보내지 않아요)'); process.exit(1); }, 5 * 60000).unref();
if (require.main === module) check({ dry: flag('dry') }).then(L => { say(L.length ? L.map(line).join('\n') : '기다리는 알림 없음'); process.exit(0); }).catch(e => { say('✘ ' + (e.message || e)); process.exit(1); });
