#!/usr/bin/env node
// firestore.rules 시험 — Firebase 규칙 시험 API (projects.test) 로 「허용돼야 하는 쓰기 · 거절돼야 하는 쓰기」를 확인한다
//   node tools/rules-test.js [--key <서비스 계정 JSON>]
// 게시하지 않고 · 데이터를 읽거나 쓰지 않고 · 계정도 만들지 않는다 (가짜 요청을 규칙에 대입해 볼 뿐)
// 한계: 시험 API 는 시각 값을 만들 수 없어 `updatedAt is timestamp` · `== request.time` 검사는 참으로 바꾸고 시험한다
const fs = require('fs'), path = require('path');
const { loadKey, accessToken, call } = require('./sa');

const src = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8')
  .replace(/request\.resource\.data\.(updatedAt|at|created) is timestamp/g, 'true')
  .replace(/request\.resource\.data\.(updatedAt|at|created) == request\.time/g, 'true')
  .replace(/(^|[^.w])d.at == request.time/g, '$1true')
  .replace(/request\.time > resource\.data\.at \+ duration\.value\(4, 's'\)/g, 'true'); /* nowc 의 4초 간격 */ /* mmDoc (대기열) */

const DB = '/databases/(default)/documents', NOW = '2026-12-01T03:00:00Z';
const SEASON = Math.floor((Date.parse(NOW) - 1792767600000) / 1209600000) + 1;
const auth = uid => ({ uid, token: { firebase: { sign_in_provider: 'password' } } });
const mock = (fn, p, value) => ({ function: fn, args: [{ exactValue: DB + p }], result: { value } });
const base = (uid, sid) => [
  mock('exists', '/bans/' + uid, false), mock('exists', '/admins/' + uid, false),
  mock('get', '/sessions/' + uid, { data: { sid } }),
  mock('exists', '/nicknames/n_tester', false),
];
const T = [];
function test(name, expectation, { method = 'update', p, data, old, uid = 'u1', sid = 'S1', mocks, time = NOW }) {
  const request = { auth: auth(uid), path: DB + p, method, time }; if (data) request.resource = { data };
  const c = { expectation, request, functionMocks: mocks || base(uid, sid) }; if (old) c.resource = { data: old };
  T.push({ name, c });
}

const led = { dia: 100, gold: 200, pulls: 10, own: 5 };
const doc = extra => ({ payload: '{}', savedAt: 1, updatedAt: 'x', ...extra });
const B = '/r2_backups/u1';
test('새 계정 첫 저장 (rev 1)', 'ALLOW', { method: 'create', p: B, data: doc({ rev: 1, sid: 'S1', led }) });
test('다음 저장 (rev +1)', 'ALLOW', { p: B, data: doc({ rev: 8, sid: 'S1', led }), old: doc({ rev: 7, sid: 'S0', led }) });
test('rev 없는 옛 기록 → 새 방식', 'ALLOW', { p: B, data: doc({ rev: 1, sid: 'S1', led }), old: doc({}) });
test('옛 화면 · 아직 rev 가 없는 계정', 'ALLOW', { p: B, data: doc({}), old: doc({}) });
test('낡은 rev (두 번째 기기)', 'DENY', { p: B, data: doc({ rev: 7, sid: 'S1', led }), old: doc({ rev: 7, sid: 'S0', led }) });
test('rev 건너뛰기', 'DENY', { p: B, data: doc({ rev: 100, sid: 'S1', led }), old: doc({ rev: 7, sid: 'S0', led }) });
test('다른 창이 접속한 뒤 (sid 다름)', 'DENY', { p: B, data: doc({ rev: 8, sid: 'S0', led }), old: doc({ rev: 7, sid: 'S0', led }), sid: 'S1' });
test('새 방식 계정에 옛 방식 쓰기', 'DENY', { p: B, data: doc({}), old: doc({ rev: 7, sid: 'S0', led }) });
test('장부 없이', 'DENY', { p: B, data: doc({ rev: 8, sid: 'S1' }), old: doc({ rev: 7, sid: 'S0', led }) });
test('음수 장부', 'DENY', { p: B, data: doc({ rev: 8, sid: 'S1', led: { ...led, dia: -1 } }), old: doc({ rev: 7, sid: 'S0', led }) });
test('기록 삭제', 'DENY', { method: 'delete', p: B, old: doc({ rev: 7, sid: 'S0', led }) });
test('남의 기록 쓰기', 'DENY', { p: B, uid: 'u2', data: doc({ rev: 8, sid: 'S1', led }), old: doc({ rev: 7, sid: 'S0', led }) });
test('정지된 계정', 'DENY', { p: B, data: doc({ rev: 8, sid: 'S1', led }), old: doc({ rev: 7, sid: 'S0', led }),
  mocks: [mock('exists', '/bans/u1', true), mock('get', '/bans/u1', { data: { until: 0 } }), mock('get', '/sessions/u1', { data: { sid: 'S1' } })] });

const lb = extra => ({ nickname: 'tester', level: 3, wins: 1, losses: 0, deck: [], fav: '', xp: 0, dia: 1, gold: 1, pulls: 0, own: 5, cheat: 0, updatedAt: 'x', ...extra });
test('순위 올리기', 'ALLOW', { method: 'create', p: '/r2lb/u1', data: lb() });
{ const d = lb(); delete d.dia; test('순위에서 재화 칸 빼기', 'DENY', { method: 'create', p: '/r2lb/u1', data: d }); }
/* 덱 스킨 sk: 칸을 모두 채운 순위 문서 (규칙 식 개수 한도까지 확인) */
const SK = { deck: ['matrix', 'rain', 'bbgun', 'reaper', 'c4'], rk: [5, 5, 5, 5, 5], sk: 'matrix_mw,rain_cam,bbgun_pb,reaper_sp,c4_hk', frame: 'none' };
const full = lb({ ...SK, fav: 'c4_hk', cp: 100, pt: 10, rtb: 1, ti: 'fan', tl: Array.from({ length: 40 }, (_, i) => 't' + i) });
test('순위에 덱 스킨 (칸 모두)', 'ALLOW', { method: 'create', p: '/r2lb/u1', data: full });
test('순위 덱 스킨이 글자가 아님', 'DENY', { method: 'create', p: '/r2lb/u1', data: { ...full, sk: 1 } });
{ const d = { ...full }; delete d.sk; test('순위 칸 모두 (스킨 없이)', 'ALLOW', { method: 'create', p: '/r2lb/u1', data: d }); }
/* R4.4 배너 bn: 칸을 모두 채운 순위 문서 (새로 쓰기 · 있는 문서 고치기 둘 다 · 식 1,000개 한도) */
test('순위 칸 모두 + 배너 (새로 쓰기)', 'ALLOW', { method: 'create', p: '/r2lb/u1', data: { ...full, bn: 't_chal' } });
test('순위 칸 모두 + 배너 (고치기)', 'ALLOW', { p: '/r2lb/u1', data: { ...full, bn: 'moon' }, old: { ...full, bn: 'deco' } });
test('순위 배너 빈 값', 'ALLOW', { method: 'create', p: '/r2lb/u1', data: lb({ bn: '' }) });
test('순위 배너가 너무 김', 'DENY', { method: 'create', p: '/r2lb/u1', data: lb({ bn: 'abcdefghi' }) });
test('순위 배너에 이상한 글자', 'DENY', { method: 'create', p: '/r2lb/u1', data: lb({ bn: '<b>' }) });
// R3.17 build 6 공개 정보 (프로필 창) 에 룬 판 rn
{ const pub = extra => ({ own: 'fire.1,', art: '', tp: 0, peak: 0, se: 1, updatedAt: 'x', ...extra });
  test('공개 정보 (룬 없이 · 예전 화면)', 'ALLOW', { method: 'create', p: '/r2pub/u1', data: pub() });
  test('공개 정보 고치기 + 룬 판', 'ALLOW', { p: '/r2pub/u1', data: pub({ rn: '[[3,0,[[0,4.5]],0]]' }), old: pub() });
  test('룬 판이 글자가 아님', 'DENY', { p: '/r2pub/u1', data: pub({ rn: 1 }), old: pub() });
  test('룬 판이 너무 김', 'DENY', { p: '/r2pub/u1', data: pub({ rn: 'x'.repeat(1201) }), old: pub() });
  test('남의 공개 정보', 'DENY', { p: '/r2pub/u2', data: pub({ rn: '[]' }), old: pub() }); }
/* R3.17 build 10 일반전 매칭 (가상 유저 · 사람끼리): 대기열 문서에 준비물 x · 레이팅 r */
{ const mq = extra => ({ n: 'tester', deck: ['matrix', 'rain', 'bbgun', 'reaper', 'c4'], lv: 5, fr: 'none', ph: 'matrix', st: 'wait', at: 'x', ...extra });
  test('대기열 올리기 (예전 화면)', 'ALLOW', { method: 'create', p: '/mmq/u1', data: mq() });
  test('대기열 올리기 + 준비물 · 레이팅', 'ALLOW', { method: 'create', p: '/mmq/u1', data: mq({ x: '{"b":1}', r: 1450 }) });
  test('대기열 고치기 (내 문서 · 준비물)', 'ALLOW', { p: '/mmq/u1', data: mq({ x: '{"b":2}', r: 1460 }), old: mq({ x: '{"b":1}', r: 1450 }) });
  test('대기열 준비물이 너무 김', 'DENY', { method: 'create', p: '/mmq/u1', data: mq({ x: 'x'.repeat(3001) }) });
  test('대기열 레이팅이 숫자 아님', 'DENY', { method: 'create', p: '/mmq/u1', data: mq({ r: '1450' }) });
  test('남의 대기열', 'DENY', { method: 'create', p: '/mmq/u2', data: mq({ x: '{}', r: 1 }) }); }
const df = extra => ({ nickname: 'tester', best: 12, fav: '', ti: 'fan', updatedAt: 'x', ...SK, ...extra });
test('디펜스 순위에 덱 스킨', 'ALLOW', { method: 'create', p: '/r2df2/u1', data: df() });
test('협동 순위에 덱 스킨', 'ALLOW', { method: 'create', p: '/r2co/u1', data: df({ mate: SK.deck }) });
test('예전 디펜스 순위에 덱 스킨', 'ALLOW', { method: 'create', p: '/r2def/u1', data: df() });
const comp = s => ({ nickname: 'tester', tp: 100, season: s, wins: 1, losses: 0, fav: '', updatedAt: 'x' });
test('경쟁전 이번 시즌', 'ALLOW', { method: 'create', p: `/r2comp/${SEASON}_u1`, data: comp(SEASON) });
test('경쟁전 지난 시즌', 'DENY', { method: 'create', p: `/r2comp/${SEASON - 1}_u1`, data: comp(SEASON - 1) });
{ const p = `/r2comp/${SEASON}_u1`, pk = deck => ({ ...comp(SEASON), frame: 'none', ti: 'fan', deck }), T = ['fire', 'ice', 'sword']; /* R4.1 build 5 최근 팀 픽 */
  test('경쟁전 팀 픽 3종', 'ALLOW', { method: 'create', p, data: pk(T) }); test('경쟁전 팀 픽 고치기', 'ALLOW', { p, data: pk(T), old: pk(['water', 'bow', 'shield']) }); test('경쟁전 팀 픽 (예전 문서에 더하기)', 'ALLOW', { p, data: pk(T), old: comp(SEASON) });
  test('경쟁전 팀 픽 4종', 'DENY', { method: 'create', p, data: pk([...T, 'bow']) }); test('경쟁전 팀 픽이 글자', 'DENY', { method: 'create', p, data: pk('fire') }); }
/* R4.14 신년 달 랭킹 */
{ const M = '/r2moon/ny27_u1', on = '2027-01-05T03:00:00Z', mo = x => ({ ...df(), ev: 'ny27', best: 2184, ...x }), t = (n, e, q) => test('달 랭킹 ' + n, e, { method: q.old ? 'update' : 'create', p: M, time: on, ...q });
  t('첫 기록 (칸 모두)', 'ALLOW', { data: mo() }); t('더 멀리 (칸 모두)', 'ALLOW', { data: mo({ best: 3000 }), old: mo() }); t('같은 거리', 'DENY', { data: mo(), old: mo() }); t('더 가까이', 'DENY', { data: mo({ best: 100 }), old: mo() });
  t('700.0m', 'ALLOW', { data: mo({ best: 7000 }) }); t('700.1m', 'DENY', { data: mo({ best: 7001 }) }); t('0m', 'DENY', { data: mo({ best: 0 }) }); t('소수', 'DENY', { data: mo({ best: 10.5 }) }); t('다른 이벤트', 'DENY', { data: mo({ ev: 'ny28' }) }); t('모르는 칸', 'DENY', { data: mo({ x: 1 }) });
  t('남의 문서', 'DENY', { data: mo(), p: '/r2moon/ny27_u2' }); t('시작 1초 전', 'DENY', { data: mo(), time: '2026-12-31T14:59:59Z' }); t('시작한 순간', 'ALLOW', { data: mo(), time: '2026-12-31T15:00:00Z' }); t('마지막 날 밤', 'ALLOW', { data: mo(), time: '2027-01-15T14:59:00Z' }); t('1월 16일', 'DENY', { data: mo(), time: '2027-01-15T15:20:00Z' });
  t('내 기록 지우기', 'ALLOW', { method: 'delete', old: mo() }); t('남의 기록 지우기', 'DENY', { method: 'delete', old: mo(), uid: 'u2' }); t('읽기', 'ALLOW', { method: 'list', old: mo(), uid: 'u2' }); }
/* R3.16 디펜스 시즌 리더보드 */
test('디펜스 시즌 순위 (칸 모두)', 'ALLOW', { method: 'create', p: `/r2dfs/${SEASON}_u1`, data: df({ season: SEASON }) });
test('디펜스 시즌 순위 고치기 (칸 모두)', 'ALLOW', { p: `/r2dfs/${SEASON}_u1`, data: df({ season: SEASON, best: 30 }), old: df({ season: SEASON }) });
test('디펜스 지난 시즌 쓰기', 'DENY', { method: 'create', p: `/r2dfs/${SEASON - 1}_u1`, data: df({ season: SEASON - 1 }) });
test('디펜스 시즌 남의 문서', 'DENY', { method: 'create', p: `/r2dfs/${SEASON}_u2`, data: df({ season: SEASON }) });
test('우편 수령 표시 다시 쓰기', 'DENY', { p: '/giftMail/g1/claims/u1', data: { name: 'tester', at: 'x' }, old: { name: 'tester', at: 'x' },
  mocks: [...base('u1', 'S1'), mock('get', '/giftMail/g1', { data: { to: 'all' } })] });

/* 개발자의 답장 (supReplies) */
const rp = extra => ({ to: ['u1'], from: 'op', kind: 'letter', q: '안녕하세요', text: '고마워요', at: 'x', ...extra });
const RP = '/supReplies/l_u1_20000_0', opM = (uid, col) => [mock('exists', '/bans/' + uid, false), mock('exists', '/admins/' + uid, uid === 'op'), mock('exists', '/config/collect', !!col), ...(col ? [mock('get', '/config/collect', { data: col })] : [])]; // col = 수집 스위치 (없으면 문서 없음)
test('운영자가 편지에 답장', 'ALLOW', { method: 'create', p: RP, uid: 'op', data: rp(), mocks: opM('op') });
test('운영자가 답장 고치기 (계정 2개)', 'ALLOW', { p: RP, uid: 'op', data: rp({ to: ['u1', 'u2'] }), old: rp(), mocks: opM('op') });
test('유저가 답장 쓰기', 'DENY', { method: 'create', p: RP, data: rp({ from: 'u1' }), mocks: opM('u1') });
test('빈 답장', 'DENY', { method: 'create', p: RP, uid: 'op', data: rp({ text: '' }), mocks: opM('op') });
test('받는 사람이 답장 읽기', 'ALLOW', { method: 'list', p: RP, old: rp(), mocks: opM('u1') });
test('가입한 계정으로 답장 읽기', 'ALLOW', { method: 'get', p: RP, uid: 'u2', old: rp({ to: ['u1', 'u2'] }), mocks: opM('u2') });
test('남의 답장 읽기', 'DENY', { method: 'get', p: RP, uid: 'u3', old: rp(), mocks: opM('u3') });
// 잠수함: 운영자 접속 목록 live · AI 딱지
const lv = (x = {}) => ({ n: 'tester', w: '로비', lv: 3, m: false, at: 'x', ...x });
test('접속 기록 (AI)', 'ALLOW', { method: 'create', p: '/live/u1', data: lv({ ai: true }) });
test('접속 기록 AI 가 참거짓 아님', 'DENY', { method: 'create', p: '/live/u1', data: lv({ ai: 'y' }) });
test('운영자가 답장 목록 읽기', 'ALLOW', { method: 'list', p: RP, uid: 'op', old: rp(), mocks: opM('op') });

/* 전투기록 · 관전 (mrp · watch · spec) */
const mr = extra => ({ by: 'u1', n: 'tester', on: '봇', win: true, kind: 'normal', r: 3, b: 'R3.11.13', d: 'z:x', at: 'x', ...extra });
test('내 전투기록 올리기', 'ALLOW', { method: 'create', p: '/mrp/u1_7', data: mr(), mocks: opM('u1') });
test('전투기록 덮어쓰기 (19번)', 'ALLOW', { p: '/mrp/u1_19', data: mr(), old: mr(), mocks: opM('u1') });
test('전투기록 20번', 'DENY', { method: 'create', p: '/mrp/u1_20', data: mr(), mocks: opM('u1') });
test('남의 전투기록 쓰기', 'DENY', { method: 'create', p: '/mrp/u1_7', uid: 'u2', data: mr({ by: 'u2' }), mocks: opM('u2') });
test('유저가 전투기록 읽기 (지후 TV)', 'ALLOW', { method: 'get', p: '/mrp/u1_7', uid: 'u2', old: mr(), mocks: opM('u2') });
test('프로필 정보가 붙은 전투기록', 'ALLOW', { p: '/mrp/u1_7', data: mr({ pf: 'fire', ti: 'x', fr: 'none', op: 'ice', ot: '', of: 'none' }), old: mr(), mocks: opM('u1') });
test('지나치게 긴 사진 id', 'DENY', { p: '/mrp/u1_7', data: mr({ pf: 'x'.repeat(30) }), old: mr(), mocks: opM('u1') });
test('조회수 +1', 'ALLOW', { method: 'update', p: '/tv/u1_7', uid: 'u2', data: { v: 5, l: 1 }, old: { v: 4, l: 1 }, mocks: opM('u2') });
test('조회수 +10', 'DENY', { method: 'update', p: '/tv/u1_7', uid: 'u2', data: { v: 14, l: 1 }, old: { v: 4, l: 1 }, mocks: opM('u2') });
test('좋아요 +1', 'ALLOW', { method: 'update', p: '/tv/u1_7', uid: 'u2', data: { v: 4, l: 2 }, old: { v: 4, l: 1 }, mocks: opM('u2') });
test('좋아요 -1', 'ALLOW', { method: 'update', p: '/tv/u1_7', uid: 'u2', data: { v: 4, l: 0 }, old: { v: 4, l: 1 }, mocks: opM('u2') });
test('주인이 새 판에 0 으로', 'ALLOW', { method: 'update', p: '/tv/u1_7', data: { v: 0, l: 0 }, old: { v: 9, l: 3 }, mocks: opM('u1') });
test('남이 0 으로 지우기', 'DENY', { method: 'update', p: '/tv/u1_7', uid: 'u2', data: { v: 0, l: 0 }, old: { v: 9, l: 3 }, mocks: opM('u2') });
test('내 좋아요 목록', 'ALLOW', { method: 'list', p: '/tvlike/u2_u1_7', uid: 'u2', old: { u: 'u2' }, mocks: opM('u2') });
test('남의 좋아요 목록', 'DENY', { method: 'list', p: '/tvlike/u2_u1_7', uid: 'u3', old: { u: 'u2' }, mocks: opM('u3') });
{ const m = [mock('exists', '/bans/u1', false), mock('exists', '/admins/u1', false)], p = '/nowc/all'; /* 동접 나눠 세기 */
  test('접속자 수 처음 쓰기', 'ALLOW', { method: 'create', p, data: { n: 12, at: 0 }, mocks: m }); test('접속자 수 고치기', 'ALLOW', { p, data: { n: 13, at: 0 }, old: { n: 12, at: 0 }, mocks: m }); test('접속자 수 읽기', 'ALLOW', { method: 'get', p, old: { n: 12, at: 0 }, mocks: m });
  test('접속자 수 5,000 넘게', 'DENY', { p, data: { n: 5001, at: 0 }, old: { n: 12, at: 0 }, mocks: m }); test('접속자 수에 다른 칸', 'DENY', { p, data: { n: 5, at: 0, x: 1 }, old: { n: 12, at: 0 }, mocks: m }); test('접속자 수 다른 문서', 'DENY', { method: 'create', p: '/nowc/x', data: { n: 5, at: 0 }, mocks: m }); test('접속자 수 지우기', 'DENY', { method: 'delete', p, old: { n: 12, at: 0 }, mocks: m }); }
test('LIVE 목록 읽기', 'ALLOW', { method: 'list', p: '/onair/u1', uid: 'u2', old: { n: 't', k: 'normal', pf: 'fire' }, mocks: opM('u2') });
test('운영자가 전투기록 목록', 'ALLOW', { method: 'list', p: '/mrp/u1_7', uid: 'op', old: mr(), mocks: opM('op') });
test('운영자가 관전 신청', 'ALLOW', { method: 'create', p: '/watch/u1', uid: 'op', data: { until: 1, at: 'x' }, mocks: opM('op') });
test('유저가 관전 신청', 'DENY', { method: 'create', p: '/watch/u2', data: { until: 1, at: 'x' }, mocks: opM('u1') });
test('내 관전 신청 읽기', 'ALLOW', { method: 'get', p: '/watch/u1', old: { until: 1 }, mocks: opM('u1') });
test('남의 관전 신청 읽기', 'DENY', { method: 'get', p: '/watch/u1', uid: 'u2', old: { until: 1 }, mocks: opM('u2') });
test('내 화면 올리기', 'ALLOW', { method: 'create', p: '/spec/u1', data: { n: 'tester', d: '{}', at: 'x' }, mocks: opM('u1') });
test('남의 화면 읽기', 'DENY', { method: 'get', p: '/spec/u1', uid: 'u2', old: { n: 't', d: '{}' }, mocks: opM('u2') });
test('운영자가 화면 읽기', 'ALLOW', { method: 'get', p: '/spec/u1', uid: 'op', old: { n: 't', d: '{}' }, mocks: opM('op') });

/* 기기 연결 (devlink) — first 는 고칠 때 그대로여야 한다 (만들 때의 == request.time 은 시험 API 가 시각을 못 만들어 여기서 못 본다) */
const DID = 'a1b2c3d4e5f6a1b2c3d4e5f6', dk = extra => ({ did: DID, uid: 'u1', n: 'tester', m: true, pf: 'PC', first: 'f', at: 'x', ...extra });
const dkM = (on, uid = 'u1') => opM(uid, { rep: true, spec: true, dev: on });
test('기기 연결 (켜짐)', 'ALLOW', { p: `/devlink/${DID}_u1`, data: dk(), old: dk(), mocks: dkM(true) });
test('기기 연결 (꺼짐)', 'DENY', { p: `/devlink/${DID}_u1`, data: dk(), old: dk(), mocks: dkM(false) });
test('기기 연결 처음 시각 바꾸기', 'DENY', { p: `/devlink/${DID}_u1`, data: dk({ first: 'g' }), old: dk(), mocks: dkM(true) });
test('남의 계정으로 기기 연결', 'DENY', { p: `/devlink/${DID}_u1`, uid: 'u2', data: dk(), old: dk(), mocks: dkM(true, 'u2') });
test('유저가 기기 연결 읽기', 'DENY', { method: 'get', p: `/devlink/${DID}_u1`, old: dk(), mocks: dkM(true) });
test('운영자가 기기 연결 목록', 'ALLOW', { method: 'list', p: `/devlink/${DID}_u1`, uid: 'op', old: dk(), mocks: dkM(true, 'op') });
test('기기 연결 (스위치 문서 없음)', 'DENY', { p: `/devlink/${DID}_u1`, data: dk(), old: dk(), mocks: opM('u1') });
/* 수집 스위치 (config/collect) */
const sw = extra => ({ rep: true, spec: true, dev: false, by: 'op', at: 'x', ...extra }), OFF = { rep: false, spec: false, dev: false };
test('운영자가 수집 스위치 바꾸기', 'ALLOW', { method: 'create', p: '/config/collect', uid: 'op', data: sw({ dev: true }), mocks: opM('op') });
test('유저가 수집 스위치 바꾸기', 'DENY', { method: 'create', p: '/config/collect', data: sw({ by: 'u1' }), mocks: opM('u1') });
test('수집 스위치 칸 빠짐', 'DENY', { method: 'create', p: '/config/collect', uid: 'op', data: { rep: true, by: 'op', at: 'x' }, mocks: opM('op') });
test('운영자가 숫자 세기 켜기', 'ALLOW', { method: 'create', p: '/config/collect', uid: 'op', data: sw({ fun: true }), mocks: opM('op') });
test('숫자 세기 스위치가 참거짓 아님', 'DENY', { method: 'create', p: '/config/collect', uid: 'op', data: sw({ fun: 'y' }), mocks: opM('op') });
/* ui5 숫자 세기 (funnel) */
const FON = { rep: true, spec: true, dev: false, fun: true };
test('숫자 세기 첫 칸', 'ALLOW', { method: 'create', p: '/funnel/2026-12-10', data: { u5_load: 1 }, mocks: opM('u1', FON) });
test('숫자 세기 +1', 'ALLOW', { p: '/funnel/2026-12-10', data: { u5_load: 4, u4_m1s: 2 }, old: { u5_load: 3, u4_m1s: 2 }, mocks: opM('u1', FON) });
test('숫자 세기 새 칸 +1', 'ALLOW', { p: '/funnel/2026-12-10', data: { u5_load: 3, u5_d1: 1 }, old: { u5_load: 3 }, mocks: opM('u1', FON) });
test('숫자 세기 +2', 'DENY', { p: '/funnel/2026-12-10', data: { u5_load: 5 }, old: { u5_load: 3 }, mocks: opM('u1', FON) });
test('숫자 세기 줄이기', 'DENY', { p: '/funnel/2026-12-10', data: { u5_load: 2 }, old: { u5_load: 3 }, mocks: opM('u1', FON) });
test('숫자 세기 두 칸 한꺼번에', 'DENY', { p: '/funnel/2026-12-10', data: { u5_load: 4, u4_m1s: 3 }, old: { u5_load: 3, u4_m1s: 2 }, mocks: opM('u1', FON) });
test('숫자 세기 없는 칸', 'DENY', { method: 'create', p: '/funnel/2026-12-10', data: { uid: 1 }, mocks: opM('u1', FON) });
test('숫자 세기 스위치 꺼짐', 'DENY', { method: 'create', p: '/funnel/2026-12-10', data: { u5_load: 1 }, mocks: opM('u1', { rep: true, spec: true, dev: false }) });
test('숫자 세기 스위치 문서 없음', 'DENY', { method: 'create', p: '/funnel/2026-12-10', data: { u5_load: 1 }, mocks: opM('u1') });
test('숫자 세기 날짜 아닌 문서', 'DENY', { method: 'create', p: '/funnel/abc', data: { u5_load: 1 }, mocks: opM('u1', FON) });
test('유저가 숫자 읽기', 'DENY', { method: 'get', p: '/funnel/2026-12-10', old: { u5_load: 1 }, mocks: opM('u1') });
test('운영자가 숫자 읽기', 'ALLOW', { method: 'get', p: '/funnel/2026-12-10', uid: 'op', old: { u5_load: 1 }, mocks: opM('op') });
test('수집 스위치 지우기', 'DENY', { method: 'delete', p: '/config/collect', uid: 'op', old: sw(), mocks: opM('op') });
test('누구나 수집 스위치 읽기', 'ALLOW', { method: 'get', p: '/config/collect', old: sw(), mocks: opM('u1') });
test('전투기록 (꺼짐)', 'DENY', { method: 'create', p: '/mrp/u1_7', data: mr(), mocks: opM('u1', OFF) });
test('전투기록 (켜짐)', 'ALLOW', { method: 'create', p: '/mrp/u1_7', data: mr(), mocks: opM('u1', { ...OFF, rep: true }) });
test('관전 신청 (꺼짐)', 'DENY', { method: 'create', p: '/watch/u1', uid: 'op', data: { until: 1, at: 'x' }, mocks: opM('op', OFF) });
test('화면 올리기 (꺼짐)', 'DENY', { method: 'create', p: '/spec/u1', data: { n: 'tester', d: '{}', at: 'x' }, mocks: opM('u1', OFF) });

/* R3.12 관전 채팅 (sroom) */
const sv = extra => ({ n: 'tester', op: false, until: 1, at: 'x', ...extra }), sm = extra => ({ by: 'u1', n: 'tester', k: 'c', x: '안녕', t: 1, p: true, op: false, at: 'x', ...extra });
const mM = uid => [...opM(uid), mock('exists', '/matches/M1', true), mock('get', '/matches/M1', { data: { host: 'u1', guest: 'u2', status: 'playing' } })];
test('운영자가 유저 방에 관전자로', 'ALLOW', { method: 'create', p: '/sroom/u_u1/v/op', uid: 'op', data: sv({ op: true }), mocks: opM('op') });
test('운영자 관전자 갱신 (있는 문서)', 'ALLOW', { p: '/sroom/u_u1/v/op', uid: 'op', data: sv({ op: true, until: 2 }), old: sv({ op: true }), mocks: opM('op') });
const oaM = on => [...opM('u2'), mock('exists', '/onair/u1', on)];
test('LIVE 유저 방에 모르는 관전자로', 'ALLOW', { method: 'create', p: '/sroom/u_u1/v/u2', uid: 'u2', data: sv(), mocks: oaM(true) });
test('LIVE 유저 방에 이모티콘', 'ALLOW', { method: 'create', p: '/sroom/u_u1/m/a', uid: 'u2', data: sm({ by: 'u2', k: 'e', x: 'art_1', p: false }), mocks: oaM(true) });
test('경기 중이 아닌 남의 방', 'DENY', { method: 'create', p: '/sroom/u_u1/v/u2', uid: 'u2', data: sv(), mocks: oaM(false) });
test('닉네임 검열 (운영자)', 'ALLOW', { method: 'create', p: '/config/badnick', uid: 'op', data: { L: ['3|이상한이름'], by: 'op', at: 'x' }, mocks: opM('op') });
test('닉네임 검열 (일반 유저)', 'DENY', { method: 'create', p: '/config/badnick', data: { L: [], by: 'u1', at: 'x' }, mocks: opM('u1') });
test('시험유저 지정 (운영자)', 'ALLOW', { method: 'create', p: '/config/trial', uid: 'op', data: { L: ['u9|봇'], by: 'op', at: 'x' }, mocks: opM('op') });
test('시험유저 고치기 (운영자)', 'ALLOW', { p: '/config/trial', uid: 'op', data: { L: [], by: 'op', at: 'x' }, old: { L: ['u9|봇'], by: 'op', at: 'x' }, mocks: opM('op') });
test('시험유저 해제 (일반 유저)', 'DENY', { p: '/config/trial', data: { L: [], by: 'u1', at: 'x' }, old: { L: ['u1|봇'], by: 'op', at: 'x' }, mocks: opM('u1') });
test('시험유저 명단 읽기', 'ALLOW', { method: 'get', p: '/config/trial', uid: 'u2', old: { L: [], by: 'op', at: 'x' }, mocks: opM('u2') });
test('검열 목록 읽기', 'ALLOW', { method: 'get', p: '/config/badnick', uid: 'u2', old: { L: [], by: 'op', at: 'x' }, mocks: opM('u2') });
test('남의 유저 방에 관전자로', 'DENY', { method: 'create', p: '/sroom/u_u1/v/u2', uid: 'u2', data: sv(), mocks: opM('u2') });
test('내 방 채팅 (선수 · 채팅은 R3.14 에서 없앰)', 'DENY', { method: 'create', p: '/sroom/u_u1/m/a', data: sm(), mocks: opM('u1') });
test('운영자 딱지 사칭', 'DENY', { method: 'create', p: '/sroom/u_u1/m/a', data: sm({ op: true }), mocks: opM('u1') });
test('채팅 61자', 'DENY', { method: 'create', p: '/sroom/u_u1/m/a', data: sm({ x: 'ㅋ'.repeat(61) }), mocks: opM('u1') });
test('친선전 선수 채팅 (없앰)', 'DENY', { method: 'create', p: '/sroom/m_M1/m/a', data: sm(), mocks: mM('u1') });
test('친선전 방 관전자 목록 읽기 (선수)', 'ALLOW', { method: 'list', p: '/sroom/m_M1/v/u3', uid: 'u2', old: sv(), mocks: mM('u2') });

/* R3.12 build 3 서버 점검 (config/maintenance) */
const mt = extra => ({ on: true, msg: '업데이트', until: 2, st: 1, lk: 10, by: 'op', at: 'x', ...extra });
test('운영자 점검 예약', 'ALLOW', { method: 'create', p: '/config/maintenance', uid: 'op', data: mt(), mocks: opM('op') });
test('운영자 점검 고치기 (있는 문서)', 'ALLOW', { p: '/config/maintenance', uid: 'op', data: mt({ lk: 5 }), old: mt(), mocks: opM('op') });
test('점검 잠금 181분', 'DENY', { method: 'create', p: '/config/maintenance', uid: 'op', data: mt({ lk: 181 }), mocks: opM('op') });
test('유저가 점검 쓰기', 'DENY', { method: 'create', p: '/config/maintenance', data: mt({ by: 'u1' }), mocks: opM('u1') });
test('점검 자동 종료', 'ALLOW', { p: '/config/maintenance', uid: 'op', data: mt({ ae: 5 }), old: mt(), mocks: opM('op') });
test('점검 자동 종료가 글자', 'DENY', { p: '/config/maintenance', uid: 'op', data: mt({ ae: '5' }), old: mt(), mocks: opM('op') });

/* 잠수함 푸시 알림 (pushJobs) */
const pj = extra => ({ title: '제목', body: '내용', to: 'all', st: 'wait', by: 'op', at: 'x', ...extra }), PJ = '/pushJobs/j1';
test('운영자가 푸시 쓰기', 'ALLOW', { method: 'create', p: PJ, uid: 'op', data: pj(), mocks: opM('op') });
test('유저가 푸시 쓰기', 'DENY', { method: 'create', p: PJ, data: pj({ by: 'u1' }), mocks: opM('u1') });
test('푸시 제목 41자', 'DENY', { method: 'create', p: PJ, uid: 'op', data: pj({ title: '가'.repeat(41) }), mocks: opM('op') });
test('보낸 것처럼 푸시 쓰기', 'DENY', { method: 'create', p: PJ, uid: 'op', data: pj({ st: 'done' }), mocks: opM('op') });
test('기다리는 푸시 취소', 'ALLOW', { p: PJ, uid: 'op', data: pj({ st: 'cancel' }), old: pj(), mocks: opM('op') });
test('취소하며 내용 바꾸기', 'DENY', { p: PJ, uid: 'op', data: pj({ st: 'cancel', body: '다른 내용' }), old: pj(), mocks: opM('op') });
test('보내는 중인 푸시 취소', 'DENY', { p: PJ, uid: 'op', data: pj({ st: 'cancel' }), old: pj({ st: 'send' }), mocks: opM('op') });
test('취소한 푸시 다시 보내기', 'DENY', { p: PJ, uid: 'op', data: pj(), old: pj({ st: 'cancel' }), mocks: opM('op') });
test('유저가 푸시 읽기', 'DENY', { method: 'get', p: PJ, old: pj(), mocks: opM('u1') });

/* 봇 통계 (botstats) — 있는 문서를 고칠 때 식 1,000개 한도를 넘겨 다 버려졌었다 (표본 9판) */
const bsFull = {}; for (let i = 1; i <= 10; i++) { bsFull['g' + i] = 5; bsFull['w' + i] = 2; }
const bs = (name, want, data, old) => test('봇 통계 ' + name, want, { p: '/botstats/fire', data, old, mocks: opM('u1') });
bs('칸 20개에 유저 승', 'ALLOW', { ...bsFull, g3: 6 }, bsFull);
bs('칸 20개에 유저 패 (난이도 10)', 'ALLOW', { ...bsFull, g10: 6, w10: 3 }, bsFull);
bs('새 난이도', 'ALLOW', { g3: 1, g5: 1, w5: 1 }, { g3: 1 });
bs('한 번에 +2', 'DENY', { ...bsFull, g3: 7 }, bsFull);
bs('두 난이도를 한 번에', 'DENY', { ...bsFull, g3: 6, g4: 6 }, bsFull);
bs('판 수 없이 승만', 'DENY', { ...bsFull, w3: 3 }, bsFull);
bs('값 줄이기', 'DENY', { ...bsFull, g3: 4 }, bsFull);
bs('칸 지우기', 'DENY', { g3: 6 }, { g3: 5, w3: 2 });
bs('모르는 칸', 'DENY', { ...bsFull, g3: 6, x: 1 }, bsFull);

/* R3.14 build 6 친선전 로비 (matches · 있는 문서 고치기) · 친구 관전 */
const fr = (uid, col) => [...opM(uid, col), mock('get', '/friendships/u1_u2', { data: { status: 'accepted', members: ['u1', 'u2'] } })];
const room = extra => ({ host: 'u1', guest: '', hostName: 'a', guestName: '', hostDeck: ['fire'], guestDeck: [], status: 'room', seed: 1, cs: 1, code: '123456', rule: '{}', hostX: '{}', guestX: '', at: 'x', ...extra });
const MP = '/matches/M1';
test('방 만들기', 'ALLOW', { method: 'create', p: MP, data: room(), mocks: opM('u1') });
test('방 만들기 (guest 있음)', 'DENY', { method: 'create', p: MP, data: room({ guest: 'u3' }), mocks: opM('u1') });
test('예전 신청 (친구)', 'ALLOW', { method: 'create', p: MP, data: { host: 'u1', guest: 'u2', hostName: 'a', guestName: 'b', hostDeck: ['fire'], guestDeck: [], status: 'invite', seed: 1, cs: 1, at: 'x' }, mocks: fr('u1') });
test('코드로 참가', 'ALLOW', { p: MP, uid: 'u3', data: room({ guest: 'u3', guestName: 'c', guestDeck: ['fire'], guestX: '{}', status: 'accepted' }), old: room(), mocks: opM('u3') });
test('찬 방에 참가', 'DENY', { p: MP, uid: 'u3', data: room({ guest: 'u3', guestName: 'c', status: 'accepted' }), old: room({ guest: 'u2', guestName: 'b', status: 'accepted' }), mocks: opM('u3') });
test('남을 참가시키기', 'DENY', { p: MP, uid: 'u3', data: room({ guest: 'u4', guestName: 'c', status: 'accepted' }), old: room(), mocks: opM('u3') });
test('참가자가 규칙 바꾸기', 'DENY', { p: MP, uid: 'u3', data: room({ guest: 'u3', status: 'accepted', rule: '{"hp":5}' }), old: room({ guest: 'u3', status: 'accepted' }), mocks: opM('u3') });
test('방장이 규칙 바꾸기', 'ALLOW', { p: MP, data: room({ rule: '{"hp":5}' }), old: room(), mocks: opM('u1') });
/* R4.16 build 9: 친구가 아니어도 초대할 수 있다 (실제 uid 는 10자 이상) */
const U9 = 'strangerUid0123456789abcdef';
test('방장이 모르는 사람 초대', 'ALLOW', { p: MP, data: room({ guest: U9, guestName: 'b', status: 'invite' }), old: room(), mocks: opM('u1') });
test('방장이 초대 없이 남을 참가시키기', 'DENY', { p: MP, data: room({ guest: U9, guestName: 'b', status: 'accepted' }), old: room(), mocks: opM('u1') });
test('방장이 이상한 uid 초대', 'DENY', { p: MP, data: room({ guest: 'a/b', guestName: 'b', status: 'invite' }), old: room(), mocks: opM('u1') });
test('정지된 방장이 초대', 'DENY', { p: MP, data: room({ guest: U9, guestName: 'b', status: 'invite' }), old: room(), mocks: [mock('exists', '/bans/u1', true), mock('get', '/bans/u1', { data: { until: 0 } }), mock('exists', '/admins/u1', false), mock('exists', '/config/collect', false)] });
test('참가자 나가기', 'ALLOW', { p: MP, uid: 'u3', data: room(), old: room({ guest: 'u3', guestName: 'c', guestDeck: ['fire'], guestX: '{}', status: 'accepted' }), mocks: opM('u3') });
test('방장이 내보내기', 'ALLOW', { p: MP, data: room(), old: room({ guest: 'u3', guestName: 'c', guestDeck: ['fire'], status: 'accepted' }), mocks: opM('u1') });
test('방장이 시작', 'ALLOW', { p: MP, data: room({ guest: 'u3', guestName: 'c', guestDeck: ['fire'], status: 'playing' }), old: room({ guest: 'u3', guestName: 'c', guestDeck: ['fire'], status: 'accepted' }), mocks: opM('u1') });
test('방장 덱 바꾸기', 'DENY', { p: MP, data: room({ hostDeck: ['ice'] }), old: room(), mocks: opM('u1') });
test('예전 화면 수락 (guestDeck 만)', 'ALLOW', { p: MP, uid: 'u2', data: room({ guest: 'u2', guestName: 'b', guestDeck: ['fire'], status: 'accepted' }), old: room({ guest: 'u2', guestName: 'b', status: 'invite' }), mocks: opM('u2') });
test('빈 방 목록 (코드 찾기)', 'ALLOW', { method: 'list', p: MP, uid: 'u3', old: room(), mocks: opM('u3') });
test('친구 관전 신청', 'ALLOW', { method: 'create', p: '/watch/u1', uid: 'u2', data: { until: 1, at: 'x' }, mocks: fr('u2') });
test('친구 아닌 관전 신청', 'DENY', { method: 'create', p: '/watch/u1', uid: 'u3', data: { until: 1, at: 'x' }, mocks: opM('u3') });
test('친구 화면 읽기', 'ALLOW', { method: 'get', p: '/spec/u1', uid: 'u2', old: { n: 'a', d: '{}', at: 'x' }, mocks: fr('u2') });

/* 잠수함 테스터 (testers · 소식 ts · 접속 목록 딱지 ro) */
const tsM = (uid, on) => [...opM(uid), mock('exists', '/testers/' + uid, !!on)];
const tdoc = { n: 'abc', by: 'op', at: 'x' };
test('테스터 지정 (운영자)', 'ALLOW', { method: 'create', p: '/testers/u2', uid: 'op', data: tdoc, mocks: opM('op') });
test('테스터 지정 (일반 유저)', 'DENY', { method: 'create', p: '/testers/u1', uid: 'u1', data: { ...tdoc, by: 'u1' }, mocks: opM('u1') });
test('테스터 지정 (by 가 남)', 'DENY', { method: 'create', p: '/testers/u2', uid: 'op', data: { ...tdoc, by: 'u9' }, mocks: opM('op') });
test('테스터 문서 읽기 (본인)', 'ALLOW', { method: 'get', p: '/testers/u1', uid: 'u1', old: tdoc, mocks: opM('u1') });
test('테스터 문서 읽기 (남)', 'DENY', { method: 'get', p: '/testers/u2', uid: 'u1', old: tdoc, mocks: opM('u1') });
test('테스터 해제 (운영자)', 'ALLOW', { method: 'delete', p: '/testers/u2', uid: 'op', old: tdoc, mocks: opM('op') });
const ev = extra => ({ uid: 'u1', nickname: 'abc', type: 'login', a: '', b: '', at: 'x', ...extra });
test('소식 (ts 없음)', 'ALLOW', { method: 'create', p: '/events/E1', data: ev(), mocks: tsM('u1', false) });
test('예전 ts 표시 (일반 유저)', 'ALLOW', { method: 'create', p: '/events/E1', data: ev({ ts: true }), mocks: tsM('u1', false) });
test('소식 ts = false', 'DENY', { method: 'create', p: '/events/E1', data: ev({ ts: false }), mocks: opM('u1') });
test('테스터가 일반 소식에 쓰기', 'DENY', { method: 'create', p: '/events/E1', data: ev(), mocks: tsM('u1', true) });
test('테스터 소식 (tevents)', 'ALLOW', { method: 'create', p: '/tevents/E1', data: ev(), mocks: tsM('u1', true) });
test('일반 유저가 tevents 에 쓰기', 'DENY', { method: 'create', p: '/tevents/E1', data: ev(), mocks: tsM('u1', false) });
test('tevents 읽기 (운영자)', 'ALLOW', { method: 'list', p: '/tevents/E1', uid: 'op', old: ev(), mocks: opM('op') });
test('tevents 읽기 (일반)', 'DENY', { method: 'list', p: '/tevents/E1', uid: 'u1', old: ev(), mocks: opM('u1') });
const pr = extra => ({ n: 'abc', lv: 3, fav: 'fire', fr: 'none', dk: ['fire'], at: 'x', ...extra });
test('접속 목록 (딱지 없음 · 고치기)', 'ALLOW', { p: '/pres/u1', data: pr(), old: pr(), mocks: tsM('u1', false) });
test('접속 목록 TESTER 딱지 (테스터 · 고치기)', 'ALLOW', { p: '/pres/u1', data: pr({ ro: 'tst' }), old: pr(), mocks: tsM('u1', true) });
test('접속 목록 TESTER 딱지 (일반)', 'DENY', { p: '/pres/u1', data: pr({ ro: 'tst' }), old: pr(), mocks: tsM('u1', false) });
test('접속 목록 dev 딱지 (운영자)', 'ALLOW', { method: 'create', p: '/pres/op', uid: 'op', data: pr({ ro: 'dev' }), mocks: tsM('op', false) });
test('접속 목록 dev 딱지 (테스터)', 'DENY', { p: '/pres/u1', data: pr({ ro: 'dev' }), old: pr(), mocks: tsM('u1', true) });
test('접속 목록 모르는 딱지', 'DENY', { p: '/pres/u1', data: pr({ ro: 'vip' }), old: pr(), mocks: tsM('u1', true) });

// 암시장 룬 경매장 입찰 (aucBid/<날>_<uid>)
const KD = Math.floor((Date.parse(NOW) + 32400000) / 86400000), AB = '/aucBid/' + KD + '_u1', ab = extra => ({ uid: 'u1', day: KD, n: 'abc', v: 30, at: 'x', ...extra });
const abT = (name, exp, o) => test('입찰: ' + name, exp, { method: 'create', p: AB, mocks: opM(o.uid || 'u1'), ...o });
abT('오늘 내 입찰', 'ALLOW', { data: ab() });
abT('최소 10', 'ALLOW', { data: ab({ v: 10 }) });
abT('최대 100', 'ALLOW', { data: ab({ v: 100 }) });
abT('어제 날짜', 'DENY', { p: '/aucBid/' + (KD - 1) + '_u1', data: ab({ day: KD - 1 }) });
abT('내일 날짜', 'DENY', { p: '/aucBid/' + (KD + 1) + '_u1', data: ab({ day: KD + 1 }) });
abT('문서 이름과 날짜가 다름', 'DENY', { p: '/aucBid/' + (KD - 1) + '_u1', data: ab() });
abT('남의 자리', 'DENY', { uid: 'u2', data: ab() });
abT('내 자리에 남의 uid', 'DENY', { data: ab({ uid: 'u2' }) });
abT('9', 'DENY', { data: ab({ v: 9 }) });
abT('101', 'DENY', { data: ab({ v: 101 }) });
abT('소수', 'DENY', { data: ab({ v: 30.5 }) });
abT('글자', 'DENY', { data: ab({ v: '30' }) });
abT('모르는 칸', 'DENY', { data: ab({ x: 1 }) });
abT('빈 이름', 'DENY', { data: ab({ n: '' }) });
abT('이미 낸 입찰 고치기', 'DENY', { method: 'update', data: ab({ v: 99 }), old: ab() });
abT('지우기', 'DENY', { method: 'delete', old: ab() });
abT('오늘 내 입찰 읽기', 'ALLOW', { method: 'get', old: ab() });
abT('아직 안 낸 내 입찰 읽기 (없는 문서)', 'ALLOW', { method: 'get' }); abT('안 낸 남의 입찰 읽기 (없는 문서)', 'DENY', { method: 'get', uid: 'u2' });
abT('오늘 남의 입찰 읽기', 'DENY', { method: 'get', uid: 'u2', old: ab() });
abT('오늘 입찰 목록', 'DENY', { method: 'list', uid: 'u2', old: ab() });
abT('오늘 입찰 목록 (운영자)', 'ALLOW', { method: 'list', uid: 'op', old: ab() });
abT('지난 날 남의 입찰', 'ALLOW', { method: 'get', p: '/aucBid/' + (KD - 1) + '_u1', uid: 'u2', old: ab({ day: KD - 1 }) });
abT('지난 날 목록', 'ALLOW', { method: 'list', p: '/aucBid/' + (KD - 1) + '_u1', uid: 'u2', old: ab({ day: KD - 1 }) });
abT('정지된 계정', 'DENY', { data: ab(), mocks: [mock('exists', '/admins/u1', false), mock('exists', '/bans/u1', true), mock('get', '/bans/u1', { data: { until: 0 } })] });

(async () => {
  const sa = loadKey(), tk = await accessToken(sa, 'https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/cloud-platform');
  const res = await call(tk, 'POST', `https://firebaserules.googleapis.com/v1/projects/${sa.project_id}:test`, { source: { files: [{ name: 'firestore.rules', content: src }] }, testSuite: { testCases: T.map(t => t.c) } });
  if (res.issues && res.issues.some(i => i.severity === 'ERROR')) { res.issues.forEach(i => console.error(`✘ ${i.sourcePosition ? i.sourcePosition.line + '번째 줄: ' : ''}${i.description}`)); process.exit(1); }
  let bad = 0;
  (res.testResults || []).forEach((r, i) => { const ok = r.state === 'SUCCESS'; if (!ok) bad++; console.log(`${ok ? '✔' : '✘'} [${T[i].c.expectation}] ${T[i].name}${ok ? '' : ' — ' + (r.debugMessages || []).join(' / ').slice(0, 300)}`); });
  if ((res.testResults || []).length !== T.length) { console.error('✘ 결과 개수가 달라요'); process.exit(1); }
  console.log(bad ? `실패 ${bad} / ${T.length}` : `모두 통과 (${T.length})`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✘ ' + (e.message || e)); process.exit(1); });
