# 암시장 1: 환전소 · 대장장이 규칙 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 시세 환전소와 동전 던지기 대장장이의 규칙을 화면 없이 완성한다 (공개 스위치는 꺼 둔다).

**Architecture:** 시세는 시작 시각부터 10분 칸마다 시드 난수로 이어 계산해 모든 화면이 같다. 상태는 `profile.bmk` 하나에 두고, 대장장이 추첨은 `er('smith')`. 함수는 결과 객체만 돌려주고 화면 · 알림을 부르지 않는다.

**Tech Stack:** `index.html` 안의 순수 JS · 시험은 `tools/aitest/ai.js` (헤드리스 `?ai=1`).

**Spec:** `docs/superpowers/specs/2026-12-30-black-market-design.md`

## Global Constraints
- `index.html` 은 파이썬 `newline=''` 치환으로만 고친다. 줄 중간 주석은 `/* */`. 새 전역 이름은 먼저 grep.
- 재화 추첨은 `er('갈래')`, 시각은 `tNow()` · `stDay()` 만. `Math.random` · `Date.now` 금지.
- 다이아를 쓰면 `profile.dia -= n; diaUse(n);`, 재화 함수 맨 앞에 `alWhy('이유')`, 끝에 `saveNow()`.
- `BMK_GO = 0` 인 동안 유저에게 아무것도 보이지 않고 패치노트도 쓰지 않는다.
- 검사: `python tools/comment-check.py` → 의심 0줄 · 가장 큰 `<script>` 를 뽑아 `node --check` · `node tools/aitest/ai.js` → errors [].

## Review Focus
- 서버 시각을 모를 때 (`FB.on && !ST.ok`) 사고팔기 → 거절, 재화 그대로 (Task 2)
- 접속하지 않은 사이 상장폐지 → 그때 값으로 한 번만 정산 (Task 2)
- 기기 시계가 시작 시각보다 이르거나 저장된 칸이 미래 → 멈추거나 NaN 이 나오지 않음 (Task 1 · 2)
- 버튼 연타로 같은 주식을 두 번 팔기 → 두 번째는 거절 (Task 2)
- 망가진 `profile.bmk` 저장본 → 빈 상태로 켜짐 (Task 1)

---

### Task 1: 스위치 · 상태 · 시세

**Files:**
- Modify: `index.html` — 상수와 `bmkNorm` 은 `rentNorm` 바로 뒤 (`loadProfile` 보다 앞이어야 TDZ 가 안 난다), `normProfile` 의 `p.rent = rentNorm(p.rent);` 옆에 `p.bmk = bmkNorm(p.bmk);`, 시세 함수는 `er` 근처에 머리말 `// ═════════ 암시장`
- Create: `tools/aitest/bmk-test.js` (틀은 `rent-test.js` · 묶음 `price` · `stock` · `smith`)

**Interfaces — Produces:**
- `BMK_GO = 0`, `bmkOn(): boolean` = (`BMK_GO === 1` 또는 `AI_TEST` 이고 주소에 `bmk=1`) 그리고 `runeOpen()`
- `BMK = { T0: Date.parse('2026-12-28T00:00:00+09:00'), SLOT: 600000, DAY: 500, RATE: 1000 / 60, SD: 0.018, JP: 0.004, J: 0.25, LO: 20 }`
- `bmkNorm(o): { st: [{ k, d }], d: number, n: number }` — `st` 산 주식 (k 칸 번호, d 다이아, 둘 다 양의 정수만, 최대 200줄), `d` 마지막으로 산 `stDay()`, `n` 그날 쓴 다이아
- `bmkSlot(): number` = `max(0, floor((tNow() − T0) / SLOT))`
- `bmkPx(k): number` 칸 k 의 시세, `bmkDead(k): number` 칸 k 에서 상장폐지됐으면 그때 값, 아니면 0

- [ ] **Step 1: 실패하는 시험 `price`**

```js
const r = await g.js(`(() => { const P = []; for (let k = 0; k <= 60000; k++) P.push([bmkPx(k), bmkDead(k)]);
  return { a: P[0][0], lo: Math.min(...P.map(x => x[0])), nan: P.some(x => !isFinite(x[0])), dead: P.filter(x => x[1]).length,
    badDead: P.some(x => x[1] && (x[1] >= 20 || x[0] !== 100)), again: bmkPx(777) === P[777][0], neg: bmkPx(-5),
    norm: [null, 7, { st: 'x', d: -1, n: 'a' }, { st: [{ k: 1, d: 60 }, { k: -1, d: 5 }, null] }].map(x => JSON.stringify(bmkNorm(x))) }; })()`);
ok(r.a === 100 && r.neg === 100, '첫 칸과 음수 칸은 100');
ok(r.lo >= 20 && !r.nan, '시세는 늘 20 이상의 숫자');
ok(r.dead > 0 && !r.badDead, '상장폐지 칸은 20 미만을 남기고 100 에서 다시 시작');
ok(r.again, '몇 번을 물어도 같은 값');
ok(r.norm[0] === '{"st":[],"d":0,"n":0}' && r.norm[1] === r.norm[0] && r.norm[2] === r.norm[0], '망가진 저장본은 빈 상태');
ok(JSON.parse(r.norm[3]).st.length === 1, '망가진 줄만 버린다');
```

- [ ] **Step 2:** `node tools/aitest/bmk-test.js price` → `bmkPx is not defined` 로 실패
- [ ] **Step 3: 구현.** 난수 순서와 반올림이 화면마다 같아야 하니 계산은 이대로 쓴다 (배열에 이어 붙여 기억):

```js
const r = mulberry32(hashSeed('bmk', k)); /* 칸마다 새 난수 */
let m = Math.exp(BMK.SD * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) - BMK.SD * BMK.SD / 2);
if (r() < BMK.JP) m *= r() < 1 / 3 ? 1 + 1.6 * BMK.J : 1 - 0.8 * BMK.J; /* 평균 0 인 급등 · 급락 */
const p = Math.round(prev * m * 100) / 100; /* p < LO 면 dead[k] = p, px[k] = 100 */
```

- [ ] **Step 4:** 같은 명령 → 모두 PASS, 이어서 Global Constraints 의 검사 셋
- [ ] **Step 5: Commit** `git add index.html tools/aitest/bmk-test.js` → `git commit -m "암시장: 시세와 상태 (꺼 둠)"`

### Task 2: 주식 사고팔기

**Files:** Modify `index.html` (Task 1 구간) · Test `tools/aitest/bmk-test.js`

**Interfaces**
- Consumes: Task 1 전부, `ST`, `FB`, `diaUse`, `alWhy`, `saveNow`
- Produces (모두 `{ ok: boolean, why?: 'time' | 'day' | 'dia' | 'bad' | 'none', … }`):
  - `bmkLeft(): number` 오늘 더 살 수 있는 다이아
  - `bmkBuy(d): { ok, why }` — d 는 10 단위 정수
  - `bmkSettle(): { gold, dead }[]` 상장폐지된 줄을 정산하고 지운다 (산 칸 **다음** 칸부터 처음 만난 `bmkDead`)
  - `bmkSell(): { ok, why, dia, gold, rate }` 먼저 `bmkSettle()`, 남은 주식을 전부 판다 (`rate` = 받은 골드 ÷ 시세 그대로일 때의 골드)
  - `bmkGold(d, p0, p1): number` = `Math.floor(d * BMK.RATE * p1 / p0 + 1e-6)`

- [ ] **Step 1: 실패하는 시험 `stock`** (시각은 `ST.off` 로 옮기는 `at(칸)` 도우미)

```js
ok(r.g60 === 1000 && r.g250 === 2500 && r.g40 === 400, '◆60 → 1,000 / 2,500 / 400'); // bmkGold(60, 100, 100 | 250 | 40)
ok(r.buy.ok && r.dia === 1000 - 300 && r.left === 200, '◆300 을 사면 다이아가 줄고 오늘 200 남음');
ok(r.over.why === 'day' && r.odd.why === 'bad' && r.poor.why === 'dia', '한도 · 단위 · 잔액 거절');
ok(r.next === 500, '다음 날 한도가 돌아옴');
ok(r.same.gold === 5000 && r.twice.why === 'none', '같은 칸에 팔면 본전 · 두 번은 못 판다');
ok(r.dead.length === 1 && r.dead[0].gold === r.want && r.dead2.length === 0, '비운 사이 상장폐지는 그때 값으로 한 번만');
ok(r.off.why === 'time' && r.offDia === r.offDia0, '서버 시각을 모르면 거절하고 재화는 그대로'); // FB.on = true, ST.ok = false
ok(r.future.ok && isFinite(r.future.gold), '저장된 칸이 미래면 지금 칸으로 본다');
```

- [ ] **Step 2:** `node tools/aitest/bmk-test.js stock` → 실패 확인
- [ ] **Step 3: 위 네 함수 구현.** 살 때와 팔 때 모두 `FB.on && !ST.ok` 면 `time`
- [ ] **Step 4:** `price` · `stock` PASS + 검사 셋
- [ ] **Step 5: Commit** `"암시장: 주식 사고팔기 (꺼 둠)"`

### Task 3: 대장장이

**Files:** Modify `index.html` (Task 1 구간) · Test `tools/aitest/bmk-test.js`

**Interfaces**
- Consumes: `er`, `GLOW_OF`, `profile.items`
- Produces:
  - `SMITH = { up: { common: ['rare', 100, [20, 10, 7, 3]], rare: ['epic', 100, [20, 10, 7, 3]], epic: ['legend', 60, [7, 5, 4, 3]] }, down: { rare: ['common', 10, [40, 20, 14, 8]], epic: ['rare', 10, [40, 20, 14, 8]], legend: ['epic', 10, [40, 20, 14, 8]] } }` — 개수는 대성공 · 성공 · 실패 · 대실패
  - `smithRes(need, heads): 0 | 1 | 2 | 3`
  - `smithGo(rar, dir: 'up' | 'down'): { ok, why?: 'none' | 'bad', need, coins: number[5], res, to, n }` — 재료를 빼고 결과를 바로 넣고 저장한다. 화면은 `coins` 를 하나씩 보여 주기만 한다

- [ ] **Step 1: 실패하는 시험 `smith`**

```js
ok(r.tbl.join() === '7,35,15,7', '64가지 경우가 7 · 35 · 15 · 7'); // need 2 · 3 × 앞면 32가지를 smithRes 로
ok(r.one.ok && r.epic === 266 - 60 && r.legend === 29 + r.one.n, '영웅 60개를 쓰고 결과만큼 전설이 는다');
ok([7, 5, 4, 3][r.one.res] === r.one.n && r.one.coins.length === 5, '동전과 받는 개수가 맞는다');
ok(r.few.why === 'none' && r.top.why === 'bad' && r.low.why === 'bad', '모자람 · 전설 올리기 · 일반 내리기 거절');
ok(r.replay === r.first, '기록을 되돌려 다시 해도 같은 결과');
ok(Math.abs(r.avg - 4.77) < 0.15, '3,000번 평균이 약 4.77');
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 (`er('smith')` 를 필요 개수 1번, 동전 5번 순서로) → **Step 4:** 세 묶음 PASS + 검사 셋
- [ ] **Step 5:** `ivData` 의 재화 줄에 `['주식 (다이아)', 산 주식 합계]` 를 더하고 `node tools/aitest/ai.js` 오류 없음 확인
- [ ] **Step 6: Commit** `"암시장: 대장장이 동전 (꺼 둠)"`

## 이 계획 다음
암시장 2 (룬 경매장) → `/design` 시안 → 화면 계획. `BMK_GO` 는 화면까지 끝난 뒤 1 로 한다.
