#!/usr/bin/env node
// 실시간 DB 규칙 (database.rules.json) 게시 · 키는 rules-deploy.js 와 같은 것 (문서/jhbt-app/rules.json 의 key)
//   node tools/rtdb-rules.js        차이만 본다
//   node tools/rtdb-rules.js --go   지금 서버 규칙을 문서/jhbt-app/ 에 남겨 두고 게시한 뒤 다시 읽어 확인
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DIR = path.join(os.homedir(), 'Documents', 'jhbt-app'), sa = JSON.parse(fs.readFileSync(JSON.parse(fs.readFileSync(path.join(DIR, 'rules.json'), 'utf8')).key, 'utf8'));
const ROOT = path.join(__dirname, '..'), NEW = fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8'), URL0 = /databaseURL: *['"]([^'"]+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))[1].replace(/\/$/, '') + '/.settings/rules.json';
const b64 = b => Buffer.from(b).toString('base64url');
async function token() { const n = Math.floor(Date.now() / 1000), h = b64('{"alg":"RS256","typ":"JWT"}') + '.' + b64(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email', aud: 'https://oauth2.googleapis.com/token', iat: n, exp: n + 600 })), j = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: h + '.' + crypto.createSign('RSA-SHA256').update(h).sign(sa.private_key, 'base64url') }) })).json(); if (!j.access_token) throw Error('토큰 발급 실패: ' + (j.error_description || j.error)); return j.access_token; }
const strip = s => s.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, q) => q || ''), flat = (o, p = '', L = {}) => { for (const k in o) if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) flat(o[k], p + '/' + k, L); else L[p + '/' + k] = JSON.stringify(o[k]); return L; };
(async () => {
  const H = { Authorization: 'Bearer ' + await token() }, get = async () => { const r = await fetch(URL0, { headers: H }), t = await r.text(); if (!r.ok) throw Error('읽기 실패 ' + r.status + ' ' + t.slice(0, 200)); return t; };
  const cmp = t => { const a = flat(JSON.parse(strip(t))), b = flat(JSON.parse(strip(NEW))); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => (!(k in a) ? '더함 ' : !(k in b) ? '없앰 ' : '바꿈 ') + k); };
  const old = await get(), D = cmp(old); console.log(D.length ? D.join('\n') : '✔ 서버 규칙이 이미 최신'); if (!D.length || !process.argv.includes('--go')) return;
  const bk = path.join(DIR, `rtdb-rules-before-${Date.now()}.json`); fs.writeFileSync(bk, old); const r = await fetch(URL0, { method: 'PUT', headers: H, body: NEW }); if (!r.ok) throw Error('게시 실패 ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const left = cmp(await get()); console.log(left.length ? '✘ 게시했지만 다름: ' + left.join(', ') : '✔ 게시함 · 다시 읽어 확인함 · 예전 규칙 ' + bk);
})().catch(e => { console.error('✘ ' + e.message); process.exit(1); });
