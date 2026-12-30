# 암시장 2: 룬 경매장 베타 규칙 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 지후코인과 하루 한 번의 봉투 입찰 룬 경매를 화면 없이 완성한다.

**Architecture:** 오늘의 룬과 지후의 입찰은 날짜 시드로 모든 화면이 같이 계산한다. 유저의 입찰만 `aucBid/<날>_<uid>` 문서로 남기고, 규칙이 마감 전에는 남의 문서를 못 읽게 한다. 마감 뒤 각자의 화면이 그날 문서를 읽어 승자를 정하고 자기 몫만 정산한다.

**Tech Stack:** `index.html` · `firestore.rules` · `tools/rules-test.js` · `tools/aitest/ai.js`.

**Spec:** `docs/superpowers/specs/2026-12-30-black-market-design.md` · 먼저 끝나야 하는 계획: `2026-12-30-black-market-1-exchange-smith.md`

## Global Constraints
- 1번 계획의 Global Constraints 를 그대로 지킨다.
- 실서버에 시험 계정이나 문서를 만들지 않는다. 서버 부분은 가짜 `net` 을 넣어 시험한다.
- 서버 쓰기는 `bkTimed` 로 감싼다. 지후코인은 다이아 · 골드로 살 수 없다.
- 끝나면 사용자에게 **「규칙 게시 필요」** 를 알린다.

## Review Focus
- 입찰 저장이 늦거나 끊김 → 코인이 사라지지 않고, 마감 뒤 문서가 없으면 전액 환불 (Task 3)
- 룬 보관함이 가득 찬 낙찰자 → 별가루로 갈리지 않고 자리가 날 때까지 기다림 (Task 3)
- 며칠 뒤에 접속한 낙찰자 → 그때 받는다, 두 번 정산되지 않음 (Task 3)
- 마감 뒤 목록 읽기 실패 → 환불도 지급도 하지 않고 다음에 다시 (Task 3)
- 환불로 보유 한도 100 을 넘음 → 환불은 깎지 않는다 (Task 3)

---

### Task 1: 지후코인

**Files:** Modify `index.html` — `bmkNorm` 확장, 일반전 정산의 `rentCount(win);` 옆에 `aucEarn(win);`, `ivData` 재화 줄에 `['지후코인', …]` · Test: Create `tools/aitest/auc-test.js` (묶음 `coin` · `draw` · `settle`)

**Interfaces — Produces:**
- `AUC = { WIN: 2, LOSE: 1, DAY: 10, MAX: 100, SELL: 10, MIN: 10 }`
- `bmkNorm` 결과에 `c` 코인, `cd` 번 날, `cn` 그날 번 수, `sw` 룬을 판 주, `bid: { day, v } | null`, `win: { day, v }[]` (받을 룬)
- `aucWeek(): number` = `Math.floor((stDay() + 3) / 7)` (월요일 시작)
- `aucEarn(win): number` 실제로 받은 수 (`bmkOn()` 이 아니거나 포기한 판 `S.quit` 이면 0, 저장은 부른 쪽)
- `aucSellRune(id): { ok, why?: 'week' | 'no' | 'full' }` — 전설 (`g === 3`) · 안 끼움 · 안 잠금만. 팔면 100 을 넘을 때는 `full`

- [ ] **Step 1: 실패하는 시험 `coin`**

```js
ok(r.days.join() === '2,1,2,2,2,1,0', '승 2 · 패 1 · 하루 10 에서 멈춤'); // 승패승승승승승
ok(r.next === 2, '다음 날 다시 번다');
ok(r.quit === 0, '포기한 판은 코인이 없다');
ok(r.cap === 100, '벌어서는 100 을 넘지 않는다');
ok(r.sell.ok && r.gone && r.plus === 10 && r.again.why === 'week', '전설 룬 하나 → 10, 같은 주 두 번째는 거절');
ok(r.eq.why === 'no' && r.lk.why === 'no' && r.myth.why === 'no' && r.full.why === 'full', '낀 룬 · 잠근 룬 · 신화 · 한도 거절');
```

- [ ] **Step 2:** `node tools/aitest/auc-test.js coin` → 실패 → **Step 3:** 구현 → **Step 4:** PASS + 검사 셋 + `node tools/aitest/bmk-test.js price` (확장된 `bmkNorm` 의 빈 상태 기대값을 새 칸까지 고친다)
- [ ] **Step 5: Commit** `"암시장: 지후코인 (꺼 둠)"`

### Task 2: 오늘의 룬 · 승자 정하기

**Files:** Modify `index.html` · Test `auc-test.js`

**Interfaces — Produces:**
- `aucRune(day): { g: 3, sj, ln, ex: null }` — `mulberry32(hashSeed('aucrune', day))`, 줄은 `runeLines(3, RUNE.N[3], rnd)`. `runeMake` 는 내 프로필의 추첨 순번을 쓰니 부르지 않는다
- `aucNpc(day): { id, v }[4]` — 서로 다른 지후 넷 (`pubIds()` 에서), v 는 10~40 정수, `hashSeed('aucnpc', day)`
- `aucWinner(day, bids: { uid, n, v, at: number }[]): { uid?, id?, n?, v }` — 금액 → 유저가 지후보다 먼저 → `at` 이 빠른 쪽 → `uid` 글자 순

- [ ] **Step 1: 실패하는 시험 `draw`**

```js
ok(r.a === r.b && r.a !== r.c, '같은 날은 같은 룬, 다른 날은 다른 룬');
ok(r.rn === r.rn0, '내 추첨 순번 (profile.rn) 이 그대로');
ok(r.ln === 4 && r.okNorm, '줄 4개이고 runeNorm 을 통과');
ok(r.npc.every(x => x.length === 4 && new Set(x.map(y => y.id)).size === 4 && x.every(y => y.v >= 10 && y.v <= 40)), '365일 모두 지후 넷 · 10~40');
ok(r.top === 'B' && r.tie === 'A' && r.npcTie === 'A' && r.none.id, '최고가 · 먼저 낸 사람 · 유저 우선 · 유저가 없으면 지후');
```

- [ ] **Step 2:** 실패 → **Step 3:** 구현 → **Step 4:** PASS + 검사 셋 → **Step 5: Commit** `"암시장: 오늘의 룬과 낙찰 규칙 (꺼 둠)"`

### Task 3: 입찰 · 정산

**Files:** Modify `index.html` · Test `auc-test.js`

**Interfaces**
- Consumes: Task 1 · 2, `bkTimed`, `FB.sdk`, `myUid`, `RUNE.INV`
- Produces:
  - `AUCN = { put(day, v): Promise<void>, list(day): Promise<bids[]> }` 서버와 닿는 곳은 이 둘뿐 (시험에서 바꿔 끼운다). `put` 은 문서 `{ uid, day, n: 닉네임, v, at: serverTimestamp() }` 를 새로 만들고, `list` 는 `where('day', '==', day)`
  - `aucBid(v): Promise<{ ok, why?: 'time' | 'done' | 'coin' | 'bad' | 'net' }>`
  - `aucSettle(): Promise<{ day, win: boolean, v, top } | null>` — `bid.day < stDay()` 일 때만
  - `aucClaim(): number` `win` 에 쌓인 룬을 보관함 자리만큼 넣은 수

입찰 순서 (사이에 앱이 꺼져도 코인이 안 사라지게):
1. 코인을 빼고 `bid = { day, v }` 를 적고 `saveNow()`
2. `put` → 규칙 거절 (`permission-denied`) 이면 되돌리고 `net`, 시간 초과면 그대로 둔다
3. 마감 뒤 `list` 에 내 문서가 없으면 전액 환불, 있으면 `aucWinner` 로 판정. 금액은 문서의 `v` 를 쓴다
4. 낙찰이면 `win` 에 넣고 `bid = null`, 저장한 뒤 `aucClaim()`. `runeKeep` 은 자동 분해가 있으니 쓰지 않고 `R.inv.push({ id: R.nid++, …aucRune(day), lk: 0 })`

- [ ] **Step 1: 실패하는 시험 `settle`**

```js
ok(r.bid.ok && r.coin === 50 - 30 && r.two.why === 'done', '30 을 내면 코인이 줄고 하루 한 번');
ok(r.low.why === 'bad' && r.poor.why === 'coin', '10 미만 · 잔액 부족 거절');
ok(r.deny.why === 'net' && r.denyCoin === 50, '규칙이 거절하면 바로 환불');
ok(r.lateCoin === 20 && r.lateAfter === 50, '시간 초과는 그대로 두었다가 문서가 없으면 전액 환불');
ok(r.early === null, '마감 전에는 정산하지 않는다');
ok(r.lose.win === false && r.loseCoin === 50, '지면 전액 환불');
ok(r.won.win && r.wonCoin === 20 && r.runes === 1 && r.again === null, '이기면 룬 하나, 두 번 정산 안 함');
ok(r.fullClaim === 0 && r.fullDust === r.dust0 && r.afterRoom === 1, '가득 차면 기다렸다가 자리가 나면 받는다');
ok(r.failNull === null && r.failBid, '목록을 못 읽으면 입찰을 남겨 둔다');
ok(r.over === 120, '환불은 한도 100 을 넘어도 전액');
```

- [ ] **Step 2:** 실패 → **Step 3:** 구현 (로비에 올 때 `bmkOn()` 이면 `aucSettle()` 을 1분에 한 번까지) → **Step 4:** 세 묶음 PASS + 검사 셋 → **Step 5: Commit** `"암시장: 봉투 입찰과 정산 (꺼 둠)"`

### Task 4: 서버 규칙

**Files:** Modify `firestore.rules` (`reviews` 뒤 · 날짜는 이미 있는 `kstDay()`) · `tools/rules-test.js`

**Interfaces — Produces:** `match /aucBid/{id}`
- create: 본인 · `!banned()` · `id == string(kstDay()) + '_' + uid` · 칸은 `uid, day, n, v, at` 만 모두 · `day == kstDay()` · `v` 정수 10~100 · `n` 글자 1~24 · `at == request.time`
- get: 본인, 운영자, 또는 `resource.data.day < kstDay()` / list: 운영자 또는 `resource.data.day < kstDay()`
- update · delete: 금지

- [ ] **Step 1: 실패하는 시험** — `tools/rules-test.js` 에 `test(…)` 줄: ALLOW 오늘 내 입찰 만들기 · 지난 날 남의 입찰 읽기 · 오늘 내 입찰 읽기 / DENY 어제 날짜 · 남의 uid · 9 · 101 · 소수 · 모르는 칸 · 이미 낸 입찰 고치기 · 지우기 · **오늘 남의 입찰 읽기** (get 과 list)
- [ ] **Step 2:** `node tools/rules-test.js` → 새 ALLOW 줄이 실패 → **Step 3:** 규칙 작성 → **Step 4:** 예전 줄까지 모두 통과, `node tools/rules-deploy.js --dry` 로 차이가 `aucBid` 뿐인지 확인 (게시하지 않는다)
- [ ] **Step 5: Commit** `"암시장: 입찰 서버 규칙 (게시 필요)"`

## 이 계획 다음
`/design` 시안 → 화면 계획. 규칙은 `BMK_GO` 를 켜기 전에 게시한다.
