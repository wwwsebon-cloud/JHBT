# 별의 7일 (룬 7일 이벤트) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 예전 「7일간의 여정」 엔진을 새 정의 `SD7` 로 다시 켜서, 쉬운 퀘스트 7일 · 상자 7개 · 마지막 상자 = 선택 과목 신화 룬 획득권을 준다.

**Architecture:** `index.html` 하나 (빌드 없음). `e7*` 함수들이 `profile.ev7` · `E7_Q` · `E7_BOX` 대신 정의 `SD7` 과 상태 `profile.e7s.sd7` 을 읽게 바꾼다 (예전 `ev7` 기록 · 표는 그대로 두고 안 씀). 획득권은 `profile.rune.tk` · 별 부르기 화면에서 쓴다.

**Tech Stack:** 순수 JS (index.html) · 시험은 헤드리스 크롬 `tools/aitest/ai.js` 의 `aiOpen` (리눅스는 `CHROME` 에 `--no-sandbox` 래퍼).

**Spec:** `docs/superpowers/specs/2026-12-07-rune-7day-event-design.md`

## Global Constraints
- `CLAUDE.md` 를 먼저 읽는다 · 대답 · 주석 · 커밋은 한국어.
- `index.html` 은 **파이썬 치환으로만** (`open(P, encoding='utf-8', newline='')` · `s.count(old) == cnt` 를 모두 확인한 뒤 쓰기 · 여러 줄 old 는 `\r\n` 도 시도) · Edit 도구 금지.
- 줄 중간 주석은 `/* */` · 끝나면 `python3 tools/comment-check.py` → 「의심 0줄」 · 가장 큰 `<script>` 를 뽑아 `node --check`.
- 재화 추첨은 `er('갈래')` · 날짜는 `stDay()` (`new Date()` 로 날짜 만들지 않기) · 보상 · 소비 함수 맨 앞 `alWhy('이유')` · 엔진 함수는 `save()` 를 안 부른다 (화면이 부른다).
- 대상 **계정 랭크 2 이상** (`runeOpen()`) · 시작 가능 12/8 ~ 12/21 · 받기 마감 12/28 (KST).
- 퀘스트 하루 3개: `접속하기` 10P · `게임 1판 하기` 10P · 그날 하나 10P (1일 별 부르기 1번 · 2일 일반전 1판 · 3일 지후 배치 · 소환 10번 · 4일 디펜스나 협동 1판 · 5일 지후 합체 3번 · 6일 아케이드 1판 · 7일 별 부르기 1번).
- 상자 **20 · 40 · 60 · 80 · 100 · 120 · 140P** · 자기 보상만 (쌓이지 않음): 별쪼가리 1 · 별가루 20 · 별쪼가리 2 · 별가루 30 · 별쪼가리 2 · 별쪼가리 3 · 선택 과목 신화 룬 획득권 1.
- 인게임 글은 짧게 (CLAUDE.md 9번) · 서버 규칙 변경 없음.
- 시험 PNG 는 scratchpad 에 · 브라우저 시험 실패는 1번만 다시.

## Review Focus
1. **새 퀘스트 종류 이름이 다른 이벤트 집계와 겹침** — `e7Add` 는 같은 종류를 `wnEv` · `evqAdd` · `rtbqAdd` 에도 넘긴다. `def` 같은 이름을 쓰면 겨울 퀘스트가 두 번 센다 → 새 종류는 `sdG` · `sdS` · `sdN` · `sdD` (Task 2 시험).
2. **예전 「7일간의 여정」 기록이 있는 계정** — `profile.ev7` 이 있어도 새 이벤트는 따로 시작하고 예전 기록은 그대로 (Task 1 시험).
3. **랭크 2 가 늦게 된 유저** — 시작 가능 마지막 날 (12/21 = 14일째 · d 13) 까지는 시작, 12/22 부터는 시작 안 됨 (Task 1 시험).
4. **기간이 끝난 뒤 남은 획득권** — 12/29 부터 이벤트는 안 보이지만 `rune.tk` 는 남고 쓸 수 있다 (Task 3 시험).
5. **별을 여는 중에 획득권** — `rune.star` 가 있으면 거절하고 획득권을 잃지 않는다 · 보관함이 가득이면 별가루 (Task 3 시험).

---

### Task 1: 엔진 — `SD7` 정의 · 상태 · 보상

**Files:**
- Modify: `index.html` (24919 근처 `E7_Q` ~ 24960 `e7Claim` · `normProfile` · `runeNorm` 15980)
- Create: `tools/aitest/sd7-test.js` (aiOpen 시험 · 갈래 `engine|hook|tk|ui` · 실패 줄마다 `FAIL …` 출력 · 끝에 `ALL PASS` 또는 종료 코드 1)

**Interfaces:**
- Produces:
  - `const SD7 = { id: 'sd7', n: '별의 7일', t0: Date.UTC(2026, 11, 7, 15) /* 12/8 0시 KST */, last: 14, end: 21, Q: [[ [종류, 목표, 점수, 이름] ×3 ] ×7], B: [20, 40, 60, 80, 100, 120, 140], RW: [{ sh: 1 }, { du: 20 }, { sh: 2 }, { du: 30 }, { sh: 2 }, { sh: 3 }, { tk: 1 }] }` — 퀘스트 종류는 `login` · `sdG` (게임 1판) · `sdS` (별 부르기) · `sdN` (일반전) · `deploy` · `sdD` (디펜스 · 협동) · `merge` · `arcade`.
  - `sd7D(): number` — 이벤트 첫날 0 (`stDay()` 와 `SD7.t0` 로 · `wnD` 와 같은 식).
  - `e7St(): object|null` — `profile.e7s[SD7.id]` (`{ s: 시작 stDay, q: {}, got: {}, box: [], lg: '' }`).
  - `e7Start(): boolean` — `runeOpen()` 이고 `0 <= sd7D() < SD7.last` 이고 상태가 없으면 만들고 `profile.e7Pop = 1` · 참 반환.
  - `e7Show(): boolean` — `0 <= sd7D() < SD7.end` (타일을 보일지 · 랭크 2 전이면 자물쇠).
  - `e7Live(): boolean` — `e7Show() && runeOpen() && !!e7St()`.
  - `e7Day()` — `stDay() - e7St().s` (0 = 1일차) · `e7Pts` · `e7Ready` · `e7Add` · `e7Login` (먼저 `e7Start()`) · `e7Claim(k)` 는 같은 이름 그대로 `SD7` · `e7St()` 를 읽게.
  - `e7Rw(k)` = `SD7.RW[k]` · `e7RwTxt(k)` = 「별쪼가리 N」 · 「별가루 N」 · 「선택 과목 신화 룬 획득권」 · `e7Claim(k)` 는 `profile.rune.sh` · `du` · `tk` 에 더한다 (지후 · 골드 지급 코드는 이 정의에선 안 씀).
  - `profile.e7s` 정리 (`normProfile` · 객체가 아니면 `{}` · 칸마다 모양 검사) · `runeNorm` 에 `tk: Math.min(99, N(o.tk))`.

- [ ] **Step 1: 시험 `engine` 갈래를 쓴다** (모두 AI 프로필 · `SD7.t0` 를 시험 안에서 당긴다)
  - `SD7.t0` 를 내일로 → `e7Show() === false` · `e7Live() === false`.
  - `SD7.t0` 를 오늘 0시 (KST) 로 · `profile.level` 을 랭크 1 값 → `e7Login()` 뒤 `e7St() === null` · `e7Show() === true`.
  - 랭크 2 이상 → `e7Login()` 뒤 `e7St().s === stDay()` · `e7Day() === 0` · 1일차 `login` 퀘스트 진행 1.
  - `profile.ev7 = { s: 1, q: { '0-0': 1 }, got: { '0-0': 1 }, box: [0, 1, 2, 3, 4, 5, 6] }` 를 넣어도 위 결과가 같고 `profile.ev7.box.length === 7` 그대로.
  - `SD7.t0` 를 13일 전으로 → 새 상태로 시작됨 · 14일 전으로 → 시작 안 됨 (`e7St() === null`).
  - 상태의 `got` 을 채워 `e7Pts() === 140` → `e7Claim(0..6)` 차례로 → `rune.sh` +8 · `rune.du` +50 · `rune.tk` +1 · 같은 상자 두 번째는 변화 없음 · `e7Pts() < 20` 이면 `e7Claim(0)` 변화 없음.
  - `runeNorm({ tk: 3 }).tk === 3` · `runeNorm({ tk: -1 }).tk === 0`.
- [ ] **Step 2: 시험이 실패하는지 본다** — `CHROME=<래퍼> node tools/aitest/sd7-test.js engine` → `FAIL` (SD7 없음).
- [ ] **Step 3: 위 Interfaces 대로 구현** — `E7_Q` · `E7_BOX` · `E7_ADD` 는 지우지 말고 둔다 · `e7Live` 의 예전 주석은 남기고 새 식으로 · `renderE7` · `u3Vals` 의 `s.u3e7` 칸 · `evhList` · `evhReady` (23977) 의 `profile.ev7` · `E7_Q` · `E7_BOX[6]` 를 `e7St()` · `SD7.Q` · `SD7.B[6]` 로 (화면 연결은 Task 4 에서 마저 확인).
- [ ] **Step 4: 시험 통과** — `node tools/aitest/sd7-test.js engine` → `ALL PASS` · `comment-check` · `node --check`.
- [ ] **Step 5: 커밋** — `별의 7일: 엔진 · 상태 · 보상`.

### Task 2: 진행 집계 — 게임 1판 · 일반전 · 디펜스 · 별 부르기

**Files:**
- Modify: `index.html` (`wnMatch` 24148 · `runeStarNew`)
- Test: `tools/aitest/sd7-test.js` 의 `hook` 갈래

**Interfaces:**
- Consumes: Task 1 의 `e7Add` · `e7Live`.
- Produces: `e7Match(g: 'normal'|'arc'|'df'|'co', wave?: number)` — `S.replay` · `S.quit` · `TUT.on` · (`wave != null && !(wave > 0)`) 면 안 셈 · `e7Add('sdG')` · `normal` 이면 `e7Add('sdN')` · `df` · `co` 면 `e7Add('sdD')`. `wnMatch` 에서 `g` 를 구한 **바로 뒤, `wnLive` 검사보다 앞에** `try { e7Match(g, wave); } catch (er) {}` (겨울 이벤트가 끝나도 세야 한다). `runeStarNew` 가 별을 만들 때 `e7Add('sdS')` (5번 부르기는 5번 셈).

- [ ] **Step 1: 시험 `hook` 갈래** — 시작한 상태에서 `wnMatch('normal', true)` → 1일차 `sdG` 1 · 2일차 `sdN` 1 (2일차가 열려 있게 `e7St().s` 를 하루 당김) · `wnMatch('co', false, 3)` → 4일차 `sdD` 1 · `wnMatch('df', false, 0)` → 변화 없음 · `S.replay = 1` 이면 변화 없음 · `runeStarNew()` (별쪼가리 1 주고) → 1일차 `sdS` 1 · **`wn().c?` 등 겨울 퀘스트의 `def` 진행값이 `e7Add('sdD')` 전후로 같다** (Review Focus 1 · 겨울 이벤트 기간이 아니면 `wnEv` 가 아무것도 안 하므로 `wnEv` 를 감싸 부른 횟수를 세는 방식으로: `const o = wnEv; let n = 0; wnEv = (t) => { if (t === 'def') n++; }; e7Add('sdD'); wnEv = o; n === 0`).
- [ ] **Step 2: 실패 확인** — `node tools/aitest/sd7-test.js hook` → `FAIL`.
- [ ] **Step 3: 구현** (위 Interfaces).
- [ ] **Step 4: 통과** — `hook` · `engine` 둘 다 `ALL PASS` · 검사 두 개.
- [ ] **Step 5: 커밋** — `별의 7일: 진행 집계`.

### Task 3: 선택 과목 신화 룬 획득권

**Files:**
- Modify: `index.html` (`runeMake` · `runeFinish` · `rgClick` · `rgRender` · `.rg-*` CSS)
- Test: `tools/aitest/sd7-test.js` 의 `tk` · `ui` 갈래

**Interfaces:**
- Produces:
  - `runeMake(g, pt, sjF)` — `sjF` 가 숫자면 그 과목으로 고정하고 **관심 과목 · 픽뚫 · 연마제 · 천장 상태를 건드리지 않는다** (`R.pol` · `R.pg` · `R.pc` 그대로).
  - `runeKeep(rune): { rune, dis }` — `runeFinish` 의 보관 부분을 뺀 것 (일반 자동 분해 · 가득이면 별가루) · `runeFinish` 도 이것을 쓴다.
  - `runeTk(sj: number): { rune, dis } | null` — `runeOpen()` · `R.tk > 0` · `!R.star` · `0 <= sj < RSUBJ.length` 아니면 null · `alWhy('신화 획득권')` · `R.tk--` · `runeKeep(runeMake(4, 0, sj))`.
  - 화면: idle 칩 `R.tk > 0` 일 때 `<button data-rg="tk">` 「신화 획득권 N」 · 누르면 `RG.tk = true` → 과목 15칸 (`data-rg="tk:<i>"` · 관심 과목 창 모양 · 클래스 `rg-favp`) → 고르면 `RG.tkS = i` 와 확인 버튼 `data-rg="tkgo"` 「<과목> 신화 받기」 → `rgTk()` = `runeTk` · `save()` · `postEvent('gacha', …)` (보통 뽑기와 같게) · `RG.st = { g: 4, left: 0 }` · `RG.res` · `RG.ph = 'res'`. 관심 과목 창 · 확률 창 · 획득권 창은 하나만 열린다.

- [ ] **Step 1: 시험 `tk` 갈래** — `R.tk = 1` · `R.pc = 7; R.pol = 12; R.pg = 1` → `runeTk(5)` 결과 `rune.g === 4` · `rune.sj === 5` · `R.tk === 0` · `R.pc === 7 && R.pol === 12 && R.pg === 1` · 보관함 +1 · 다시 `runeTk(5) === null` · `R.tk = 1; R.star = { g: 0, left: 4 }` → `null` 이고 `R.tk === 1` · `R.star = null` · 보관함을 `RUNE.INV` 개로 채우고 `runeTk(0)` → `dis === 2` · 별가루 +20 · `SD7.t0` 를 30일 전으로 (`e7Show() === false`) 해도 `runeTk` 동작.
- [ ] **Step 2: 시험 `ui` 갈래** — `R.tk = 1` · `runeGaOpen()` → `[data-rg=tk]` 있음 · 클릭 → `[data-rg="tk:3"]` 클릭 → `[data-rg=tkgo]` 클릭 → `RG.ph === 'res'` · `RG.res.rune.sj === 3` · 오류 0 · 스크린샷 한 장 (scratchpad · 과목 고른 화면).
- [ ] **Step 3: 실패 확인** — 두 갈래 `FAIL`.
- [ ] **Step 4: 구현** (위 Interfaces).
- [ ] **Step 5: 통과** — `tk` · `ui` · 앞 갈래 모두 `ALL PASS` · 검사 두 개 · 스크린샷 눈으로 확인.
- [ ] **Step 6: 커밋** — `별의 7일: 선택 과목 신화 룬 획득권`.

### Task 4: 화면 연결 · 첫 팝업 · 패치노트 · 문서

**Files:**
- Modify: `index.html` (`evhList` 23986 · `evhE7` · `e7Pop` · `renderE7` · `u3Vals` 의 `s.u3e7` (31416) · 로비 값 `e7On` · `e7Day` · `e7N` · `PATCH_NOTES` · `<meta name="jihoo-build">`) · `CLAUDE.md` (「최근 변경」 · 「룬」 칸 한 줄)
- Test: `tools/aitest/sd7-test.js` 의 `ui` 갈래에 더함

**Interfaces:**
- Consumes: Task 1 ~ 3 전부.
- Produces:
  - 허브 타일: `e7Show()` 이면 `['e7', SD7.n, '7 DAYS', 랭크 2 전이면 '랭크 2 부터' · 시작 전 '오늘 시작' · 아니면 'DAY N', R.e7, 'star', '#5b2bb0']` · 랭크 2 전에 누르면 `u2Toast('계정 랭크 2 부터 열려요')`.
  - 창 제목 · 머리: `SD7.n` · 「STARFALL 7 DAYS」 · 팁 문구 「상자를 누르면 보상을 볼 수 있어요」 (예전 「앞 상자 보상까지 모두」 문구는 둘 다 (`renderE7` · `u3Vals`) 바꿈) · 오른쪽 `POINT n / 140` · 퀘스트 진행 글은 `dfWave` 갈래를 그대로 두고 나머지는 `v / need`.
  - 자동 첫 열림: `e7Start()` 가 켠 `profile.e7Pop` 을 기존 `e7Pop()` 이 처리 (지금 `e7Pop` 을 부르는 곳이 튜토리얼 끝뿐이면 로비 진입 (`e7Login` 을 부르는 자리) 에서도 부른다 · `popCur` 줄을 따른다).
  - 패치노트 R3.17 항목: `build: [1, 10]` · `sections` 맨 앞에 `{ k: 'event', items: [ { tag: 'new', t: '별의 7일 이벤트', s: '선택 과목 신화 룬' } ] }` · `hl` 에 `{ t: '별의 7일 이벤트', s: '선택 과목 신화 룬 획득권' }` (4개를 넘으면 가장 작은 것과 바꿈) · build 메타 9 → 10.

- [ ] **Step 1: 시험 `ui` 갈래에 더함** — 시작 전 랭크 1: `evhList()` 에 `e7` 줄 · 그 줄 글 '랭크 2 부터' · 랭크 2: `e7Login()` → `profile.e7Pop === 1` · `u2Set({ u3e7: 1 })` 뒤 `u2Render()` 오류 없음 · 화면 글에 「앞 상자 보상까지」 없음 · `SD7.t0` 30일 전 → `evhList()` 에 `e7` 없음.
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현** (위 Interfaces) · `python3 tools/comment-check.py` 가 `tools/pn-count.json` 을 갱신.
- [ ] **Step 4: 통과 + 첫 로딩** — 네 갈래 `ALL PASS` · `node tools/aitest/ai.js` → `{"ready":true,…,"errors":[]}` · 게임 안 패치노트 화면 한 번 (`pnxPage` 스크린샷 · 한 화면에 들어오는지).
- [ ] **Step 5: CLAUDE.md** — 「최근 변경」 R3.17 머리를 build 1~10 으로 · build 10 줄 (`SD7` · `e7s` · `e7Start` · `e7Show` · `e7Match` · 새 종류 `sd*` 는 다른 이벤트와 겹치지 않게 · `rune.tk` · `runeTk` · `runeKeep` · `runeMake` 의 `sjF`) · 위 「이름 · 버전」 줄의 build 9 → 10.
- [ ] **Step 6: 커밋 · 푸시** — `R3.17 build 10: 별의 7일 이벤트` · `git push -u origin <작업 브랜치>`.
