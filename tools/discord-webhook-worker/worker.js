// RE : 지후배틀 → 디스코드 알림 중계 (Cloudflare Worker)
// 게임은 웹후크 주소를 모른다. 로그인한 플레이어의 Firebase ID 토큰을 붙여 여기로 보내면,
// 토큰을 검사한 뒤 정해진 모양의 메시지만 디스코드로 넘긴다.
//
// 받는 모양 두 가지:
//  1) JSON (예전 화면 · 그림 없음)
//  2) multipart/form-data — `payload` (JSON 글자) + 그림 파일 `mine` · `enemy` (덱 초상화를 한 줄로 합친 JPEG · 한 명이면 썸네일)
//     그림은 JPEG · PNG 만 · 크기 · 가로세로를 검사한다 (R3.14 build 7)
//
// 비밀값 (wrangler secret put DISCORD_WEBHOOK_URL): 디스코드 웹후크 주소
// 변수 (wrangler.toml [vars]): FIREBASE_PROJECT_ID, ALLOWED_ORIGINS(쉼표로 구분)

const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const COLORS = { win: 0x1f9d55, lose: 0xe5322d, draw: 0x8a8a87, join: 0x2f6fed, legend: 0xf2c94c, level: 0x14b8a6, streak: 0xf08c00, people: 0x2f6fed, record: 0xf08c00, jihoo: 0x8b5cf6, online: 0x22c55e, offline: 0x6b7280 };
const MODES = { ranked: '일반전', friendly: '친선전' };
// 소식 탭의 갈래 이름 (푸터에 붙는다)
const CAT = { people: '사람', win: '승부', record: '기록', level: '랭크업', jihoo: '지후', online: '접속' };
// 같은 플레이어가 너무 자주 보내지 못하게 (워커 인스턴스 안에서만 기억하는 간단한 제한)
const COOLDOWN_MS = { online: 10 * 60 * 1000, offline: 30 * 1000, join: 10 * 60 * 1000, back: 10 * 60 * 1000, legend: 3000, match: 15000, level: 5000, streak: 15000, defense: 10000, gain: 3000, charrank: 3000, broke: 15000, first: 60000, tower: 60000, promo: 30000, friend: 10000 };
const lastSent = new Map();
const IMG_MAX = 150 * 1024, IMG_W_MAX = 1400, IMG_H_MAX = 420;
let jwkCache = { keys: null, until: 0 };

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0] || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    };
    const reply = (status, text) => new Response(text, { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, 'POST only');
    if (allowed.length && !allowed.includes(origin)) return reply(403, 'origin');
    if (!env.DISCORD_WEBHOOK_URL) return reply(500, 'webhook not set');
    if (Number(request.headers.get('Content-Length') || 0) > IMG_MAX * 2 + 20000) return reply(413, 'big');

    const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    let uid;
    try { uid = await verifyFirebaseToken(token, env.FIREBASE_PROJECT_ID || 'jihoobattle'); } catch (error) { return reply(401, 'token'); }

    let body, files = {};
    try {
      if (/multipart\/form-data/i.test(request.headers.get('Content-Type') || '')) {
        const form = await request.formData();
        body = JSON.parse(String(form.get('payload') || ''));
        for (const name of ['mine', 'enemy']) {
          const f = form.get(name);
          if (!f || typeof f === 'string') continue;
          const bytes = new Uint8Array(await f.arrayBuffer());
          const kind = imageKind(bytes);
          if (!kind) return reply(400, 'image');
          files[name] = { bytes, name: name + '.' + kind };
        }
      } else body = await request.json();
    } catch (error) { return reply(400, 'json'); }
    const embeds = buildEmbeds(body, files);
    if (!embeds) return reply(400, 'type');

    const key = uid + ':' + body.type;
    const now = Date.now();
    if (now - (lastSent.get(key) || 0) < (COOLDOWN_MS[body.type] || 5000)) return reply(429, 'slow down');
    lastSent.set(key, now);
    if (lastSent.size > 5000) lastSent.clear();

    const json = { username: '지후배틀', allowed_mentions: { parse: [] }, embeds };
    let init;
    const names = Object.keys(files);
    if (names.length) {
      const form = new FormData();
      form.append('payload_json', JSON.stringify(json));
      names.forEach((n, i) => form.append('files[' + i + ']', new Blob([files[n].bytes], { type: files[n].name.endsWith('png') ? 'image/png' : 'image/jpeg' }), files[n].name));
      init = { method: 'POST', body: form };
    } else init = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(json) };
    const res = await fetch(env.DISCORD_WEBHOOK_URL, init);
    return reply(res.ok ? 204 : 502, res.ok ? null : 'discord ' + res.status);
  }
};

// ---- 그림 검사: JPEG · PNG 만 · 크기 · 가로세로 제한 (임의의 큰 그림을 못 올리게) ----
function imageKind(b) {
  if (!b || b.length < 24 || b.length > IMG_MAX) return null;
  let w = 0, h = 0, kind = '';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) { // JPEG: SOF 마커에서 크기를 읽는다
    kind = 'jpg';
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7) || m === 0xff) { i += m === 0xff ? 1 : 2; continue; }
      const len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { h = (b[i + 5] << 8) | b[i + 6]; w = (b[i + 7] << 8) | b[i + 8]; break; }
      i += 2 + len;
    }
  } else if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) { // PNG: IHDR
    kind = 'png';
    w = (b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]; h = (b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23];
  }
  return kind && w >= 32 && h >= 32 && w <= IMG_W_MAX && h <= IMG_H_MAX ? kind : null;
}

// ---- 메시지 모양 ----
// 플레이어가 보낸 글자는 짧게 자르고, 디스코드 서식·멘션이 먹지 않게 막는다
function clean(value, max = 24) {
  const text = String(value ?? '').replace(/[\u0000-\u001f]/g, '').replace(/https?:\/\//gi, '').trim().slice(0, max);
  return text.replace(/([\\*_~`|>#\[\]])/g, '\\$1').replace(/@/g, '@\u200b');
}
// 필드 제목은 서식이 먹지 않으니 이스케이프 없이 자르기만 한다
function plain(value, max = 24) {
  return String(value ?? '').replace(/[\u0000-\u001f]/g, '').replace(/@/g, '@\u200b').trim().slice(0, max);
}
function list(value, max = 8) {
  return Array.isArray(value) ? value.slice(0, max).map(v => clean(v, 24)).filter(Boolean) : [];
}
function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n) : null;
}
function fmt(n) {
  return Number(n).toLocaleString('en-US');
}
function sgn(n) { return (n < 0 ? '−' : '+') + fmt(Math.abs(n)); }

// 소식 탭처럼 한 칸: 머리 (author = 닉네임) · 갈래 푸터 · 시각 · 모서리 장식 (R3.14 build 7)
const TOP = '◜ ✧ ─────────── ✧ ◝', BOT = '◟ ✧ ─────────── ✧ ◞';
const frame = text => `${TOP}
${text}
${BOT}`;
const fieldName = f => ({ ...f, name: `「 ${f.name} 」` });
function card(cat, body, nick, o) {
  const e = Object.assign({ color: COLORS[cat] || COLORS.join, author: { name: plain(body.nickname, 12) || '플레이어' }, footer: { text: `✧ RE : 지후배틀 · ${CAT[cat] || '소식'} ✧` }, timestamp: new Date().toISOString() }, o);
  if (e.title) e.title = `✦ ${e.title} ✦`;
  if (e.description) e.description = frame(e.description);
  if (e.fields) e.fields = e.fields.map(fieldName);
  if (e.footer && o && o.footer) e.footer = { text: `✧ ${o.footer.text} ✧` };
  return e;
}
// 여러 칸일 때: 머리 (author) 는 첫 칸 · 푸터와 시각은 마지막 칸에만
function stack(list, cat, body) {
  list.forEach((e, i) => { if (i) delete e.author; if (i < list.length - 1) { delete e.footer; delete e.timestamp; } });
  return list;
}

function buildEmbeds(body, files) {
  const e = buildEmbed(body, files || {});
  return e ? (Array.isArray(e) ? e : [e]) : null;
}

function buildEmbed(body, files) {
  if (!body || typeof body !== 'object') return null;
  const nick = clean(body.nickname, 12) || '플레이어';
  const at = new Date().toISOString();
  const thumb = files.mine ? { url: 'attachment://' + files.mine.name } : undefined;
  const rank = num(body.rank);
  if (body.type === 'online' || body.type === 'offline') { // R3.14 build 7: 접속 · 퇴장
    const on = body.type === 'online', tr = body.tr && typeof body.tr === 'object' ? body.tr : null, fields = [];
    const tro = on ? num(body.tro) : tr ? num(tr.t) : null;
    if (rank) fields.push({ name: '랭크', value: `랭크 ${rank}${clean(body.tier, 8) ? ' · ' + clean(body.tier, 8) : ''}`, inline: true });
    if (tro != null) fields.push({ name: '트로피', value: `🏆 ${fmt(tro)}${!on && tr && num(tr.d) ? ` (${sgn(num(tr.d))})` : ''}`, inline: true });
    if (!on) {
      const m = Math.max(1, Math.min(9999, num(body.mins) || 1)), w = Math.max(0, num(body.w) || 0), l = Math.max(0, num(body.l) || 0);
      fields.push({ name: '플레이 시간', value: m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`, inline: true });
      if (w + l) fields.push({ name: '이번 접속', value: `${fmt(w)}승 ${fmt(l)}패`, inline: true });
    }
    const dk = list(body.myDeck);
    if (dk.length) fields.push({ name: `덱${rank ? ` (랭크 ${rank})` : ''}`, value: dk.join(' · '), inline: false });
    const e = card(on ? 'online' : 'offline', body, nick, { color: on ? COLORS.online : COLORS.offline, description: on ? `🟢 **${nick}** 님이 접속했어요` : `⚫ **${nick}** 님이 게임을 나갔어요`, fields });
    if (!on) e.footer = { text: '✧ RE : 지후배틀 · 퇴장 ✧' };
    if (files.mine) e.image = { url: 'attachment://' + files.mine.name };
    return e;
  }
  if (body.type === 'join') {
    return card('people', body, nick, { description: `🎉 **${nick}** 님이 RE : 지후배틀에 가입했어요!` });
  }
  if (body.type === 'back') {
    return card('people', body, nick, { description: `👋 **${nick}** 님이 지후왕국에 다시 돌아왔어요!` });
  }
  if (body.type === 'first') {
    return card('record', body, nick, { description: `🥇 **${nick}** 님이 첫 승리를 거뒀어요! 전설이 지금 시작되었습니다.` });
  }
  if (body.type === 'tower') {
    return card('record', body, nick, { title: '🗼 지후의 탑 정복', description: `**${nick}** 님이 타워를 정복했습니다!` });
  }
  if (body.type === 'promo') {
    const tier = clean(body.tier, 12);
    if (!tier) return null;
    return card('record', body, nick, { title: '📈 경쟁전 승급', description: `**${nick}** 님이 경쟁전 **${tier}**${/III$/.test(tier) ? '으로' : '로'} 승급했습니다.` });
  }
  if (body.type === 'friend') {
    const friend = clean(body.friend, 12);
    if (!friend) return null;
    return card('people', body, nick, { description: `🤝 **${nick}** 님과 **${friend}** 님이 친구가 되었어요!` });
  }
  if (body.type === 'legend') {
    const name = clean(body.name, 20);
    if (!name) return null;
    const line = clean(body.line, 90);
    const color = /^#[0-9a-fA-F]{6}$/.test(String(body.color || '')) ? parseInt(body.color.slice(1), 16) : COLORS.legend;
    const fields = [{ name: '지후', value: name, inline: true }];
    if (rank) fields.push({ name: '랭크', value: `랭크 ${rank}`, inline: true });
    return card('jihoo', body, nick, { color, title: '🌟 전설 지후 획득', description: line || `**${nick}** 님이 전설 지후 **${name}** 획득!`, fields, thumbnail: thumb, footer: { text: 'RE : 지후배틀 · 전설 · ' + name } });
  }
  if (body.type === 'gain') { // 스킨 · 프로필 이미지 · 칭호
    const kind = { skin: '스킨', av: '프로필 이미지', tt: '칭호' }[body.kind];
    const name = clean(body.name, 24);
    if (!kind || !name) return null;
    const more = clamp(num(body.more) || 0, 0, 999);
    return card('jihoo', body, nick, { title: `🎁 ${kind} 획득`, description: `**${nick}** 님이 ${kind} **「${name}」**${more ? ` 외 ${more}개` : ''} 획득!`, thumbnail: thumb });
  }
  if (body.type === 'charrank') { // 지후 랭크업 (A · A+ · S · SS · SSS)
    const name = clean(body.name, 20), rk = clean(body.rk, 6);
    if (!name || !rk) return null;
    return card('jihoo', body, nick, { title: '🔼 지후 랭크업', description: `**${nick}** 님이 **${name}** 의 랭크를 **${rk}** 로 올렸어요!`, thumbnail: thumb });
  }
  if (body.type === 'level') { // R3.14 build 5: 레벨 없앰 → 랭크업 (rank)
    if (!rank || rank < 2 || rank > 9999) return null;
    const tier = clean(body.tier, 8), tro = num(body.tro);
    const fields = [];
    if (tier) fields.push({ name: '티어', value: tier, inline: true });
    if (tro != null && tro >= 0) fields.push({ name: '트로피', value: `🏆 ${fmt(tro)}`, inline: true });
    return card('level', body, nick, { title: '⬆️ 랭크업', description: `**${nick}** 님이 **랭크 ${rank}** 달성!`, fields });
  }
  if (body.type === 'streak') {
    const streak = num(body.streak);
    if (!streak || streak < 3 || streak > 9999) return null;
    const mode = clean(body.mode, 10);
    return card('win', body, nick, { color: COLORS.streak, title: `🔥 ${streak}연승`, description: `**${nick}** 님 **${streak}연승** 중!${mode ? ` (${mode})` : ''}` });
  }
  if (body.type === 'broke') { // 연승이 끊겼다
    const streak = num(body.streak), enemy = clean(body.enemy, 12), name = clean(body.name, 20);
    if (!streak || streak < 5 || !enemy) return null;
    return card('win', body, nick, { color: COLORS.lose, title: '💔 연승 끊김', description: `**${nick}** 님의 **${streak}연승** 이 **${enemy}** 님${name ? `의 **${name}** 에게` : '에게'} 끊겼어요.`, thumbnail: thumb });
  }
  if (body.type === 'defense') { // R3.1 build 3 디펜스 기록
    const wave = num(body.wave);
    if (!wave || wave < 1 || wave > 99999) return null;
    const l = list(body.myDeck);
    const fields = l.length ? [{ name: `덱${rank ? ` (랭크 ${rank})` : ''}`, value: l.join(' · '), inline: false }] : [];
    const out = [card('record', body, nick, { color: COLORS.streak, title: `🛡 ${body.co ? '협동 ' : ''}디펜스 ${fmt(wave)}웨이브`, description: `**${nick}** 님 ${body.co ? '협동 ' : ''}디펜스 **${fmt(wave)}웨이브** 도달!${body.best ? ' (최고 기록)' : ''}`, fields })];
    if (files.mine) out[0].image = { url: 'attachment://' + files.mine.name };
    return out;
  }
  if (body.type === 'match') {
    const mode = MODES[body.mode];
    const result = ['win', 'lose', 'draw'].includes(body.result) ? body.result : null;
    if (!mode || !result) return null;
    const head = result === 'win' ? '🏆 승리' : result === 'lose' ? '💀 패배' : '🤝 무승부';
    const enemy = clean(body.enemyName, 40) || '상대';
    const score = /^\d{1,2}:\d{1,2}$/.test(String(body.score || '')) ? ` · ${body.score}` : '';
    const fields = [];
    const nickPlain = plain(body.nickname, 12) || '플레이어', enemyPlain = plain(body.enemyName, 40) || '상대';
    const enemyRank = num(body.enemyRank);
    // 트로피 · 랭크 (R3.14 build 7: 소식처럼 자세히)
    const tr = body.tr && typeof body.tr === 'object' ? body.tr : null;
    if (tr && num(tr.d) != null) fields.push({ name: '트로피', value: `🏆 ${num(tr.t) != null ? fmt(num(tr.t)) + ' ' : ''}(${sgn(num(tr.d))})`, inline: true });
    if (rank) fields.push({ name: '랭크', value: `랭크 ${rank}${clean(body.tier, 8) ? ' · ' + clean(body.tier, 8) : ''}${tr && tr.up ? ' ⬆️' : ''}`, inline: true });
    const sn = body.season && typeof body.season === 'object' ? body.season : null;
    if (sn && num(sn.w) != null && num(sn.l) != null) fields.push({ name: '이번 시즌', value: `${fmt(Math.max(0, num(sn.w)))}승 ${fmt(Math.max(0, num(sn.l)))}패`, inline: true });
    const deckField = (label, names) => { const l = list(names); return l.length ? { name: label, value: l.join(' · '), inline: false } : null; };
    const mineF = deckField(`${nickPlain}${rank ? ` (랭크 ${rank})` : ''}`, body.myDeck), enemyF = deckField(`${enemyPlain}${enemyRank ? ` (랭크 ${enemyRank})` : ''}`, body.enemyDeck);
    const tail = [];
    const mvp = (label, m) => {
      if (!m || typeof m !== 'object') return;
      const name = clean(m.name, 20), dealt = num(m.dealt), kills = num(m.kills);
      if (!name) return;
      tail.push({ name: label, value: `**${name}**${dealt != null ? ` · ${fmt(Math.max(0, dealt))} 피해` : ''}${kills != null ? ` · ${Math.max(0, kills)}처치` : ''}`, inline: true });
    };
    mvp('⭐ MVP', body.mvp);
    mvp('상대 MVP', body.enemyMvp);
    const extra = clean(body.extra, 60);
    if (extra) tail.push({ name: '결과', value: extra, inline: false });
    const color = COLORS[result];
    const title = `${head} · ${mode}${body.surrendered ? ' (항복)' : ''}`, description = `**${nick}** ⚔ **${enemy}**${score}`;
    if (!files.mine && !files.enemy) return card('win', body, nick, { color, title, description, fields: [...fields, mineF, enemyF, ...tail].filter(Boolean) }); // 그림이 없으면 한 칸
    // 그림이 있으면 유저 이름 · 덱 · 덱 사진 순으로 (임베드의 그림은 그 칸 맨 밑에 붙으니 유저마다 칸을 나눈다)
    const e1 = card('win', body, nick, { color, title, description, fields: [...fields, mineF].filter(Boolean) });
    if (files.mine) e1.image = { url: 'attachment://' + files.mine.name };
    const out = [e1];
    if (enemyF || files.enemy) { const e2 = { color, fields: enemyF ? [fieldName(enemyF)] : undefined }; if (files.enemy) e2.image = { url: 'attachment://' + files.enemy.name }; out.push(e2); }
    if (tail.length) out.push({ color, fields: tail.map(fieldName) });
    const last = out[out.length - 1]; last.footer = { text: `✧ RE : 지후배틀 · ${CAT.win} ✧` }; last.timestamp = new Date().toISOString();
    return stack(out, 'win', body);
  }
  return null;
}
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

// ---- Firebase ID 토큰 검사 (RS256) ----
function b64urlBytes(text) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
function b64urlJson(text) {
  return JSON.parse(new TextDecoder().decode(b64urlBytes(text)));
}
async function googleKeys() {
  if (jwkCache.keys && Date.now() < jwkCache.until) return jwkCache.keys;
  const res = await fetch(JWK_URL);
  if (!res.ok) throw new Error('jwk');
  const maxAge = Number((/max-age=(\d+)/.exec(res.headers.get('Cache-Control') || '') || [])[1]) || 3600;
  const { keys } = await res.json();
  jwkCache = { keys, until: Date.now() + maxAge * 1000 };
  return keys;
}
async function verifyFirebaseToken(token, projectId) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('shape');
  const header = b64urlJson(parts[0]), payload = b64urlJson(parts[1]);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('alg');
  const jwk = (await googleKeys()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('signature');
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId || payload.iss !== 'https://securetoken.google.com/' + projectId) throw new Error('audience');
  if (!(payload.exp > now - 60) || !(payload.iat <= now + 60) || !payload.sub) throw new Error('time');
  return payload.sub;
}
