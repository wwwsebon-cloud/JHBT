# 이벤트 모드 리뉴얼 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 모드 목록을 「일반전 (클래식 / 이벤트 반반) + 클래식」 으로 바꾸고, 이벤트 UI 세 화면을 새로 만든 뒤, 규칙형 카드를 더하고 숫자 카드 밸런스를 맞춘다.

**Architecture:** 게임 전체가 `index.html` 하나 (빌드 없음). 1단계는 판 틀 (모드 목록 · `newMatch` 추첨) 과 세 화면 (시작 연출 · 카드 창 · 전투 중 카드 칸) 을 ui5 문법으로 · 2단계는 `EVENTS` 정의에 시점 훅 `on` 을 더해 규칙형 카드를 한 곳에 두고, Node 시뮬로 카드마다 「고른 쪽 승률」 을 잰다.

**Tech Stack:** 바닐라 JS · CSS (`index.html`) · 시험은 `tools/aitest/ai.js` (헤드리스 크롬) · 시뮬은 `tools/tierlist/sim-pool.js` (Node 일꾼).

**Spec:** `docs/superpowers/specs/2026-12-15-event-mode-renewal-design.md`

## Global Constraints
- `CLAUDE.md` 를 먼저 읽는다. 대답 · 주석 · 커밋 · 패치노트는 한국어.
- `index.html` 은 **파이썬 치환으로만** (`open(P, encoding='utf-8', newline='')` · `s.count(old) == cnt` 를 모두 확인한 뒤 쓰기) · Edit 도구 금지 (줄바꿈이 섞여 있다).
- 줄 중간 주석은 `/* */` · 수정 뒤 `python tools/comment-check.py` → 「의심 0줄」 · 큰 `<script>` 를 뽑아 `node --check`.
- 전투 계산의 무작위는 `rng()` 만 (연출은 `Math.random`) · 고르는 순간의 무작위 결과는 배치 기록 (`S.place`) 에 남긴다.
- 이벤트는 「일반전」 모드의 봇 판에서만: `newMatch(o)` 에서 `!o && newbieLeft() <= 0` 일 때만 추첨 · 아케이드 (`o` 있음) · 온라인 · 친선전 (`S.evOn = false` 줄 그대로) · 경쟁전 (3:3) · 튜토리얼 · 초보자 판은 늘 클래식.
- 일반전 추첨 비율 `CFG.EV_RATE: 0.5` · 이벤트 판 하트 `CFG.EV_LIVES` 4 · 등급 확률 `CFG.EV_GRADE` [45, 35, 20] · 고르는 시간 `CFG.EV_PICK_SEC` 15 · 카드는 짝수 라운드 (지금 `evRoll` 그대로).
- 보상 ×1.3 삭제 (`evx` 는 1) · 트로피 · 퀘스트 · 승패는 클래식과 같다.
- 시뮬 경로 (`matchBase` · `tlgFight` · `harness.js`) 는 이벤트 꺼짐 그대로 · 측정만 `tlgCore` 옵션 `ev: 1` 로 켠다.
- 새 UI 는 ui5 (`ui5Tpl` · `u5-` 클래스 · `--u5-*` 변수 · 인라인 색 금지 · 다크 없음 · 글꼴 메이플스토리 Bold 제목 / 모두체 본문) · ui4 (`?ui5=0`) 는 모드 목록만 맞추고 새 화면은 ui5 모양을 같이 쓴다.
- 인게임 글은 짧게 · 쓸데없는 서술 금지 (규칙 9) · 「봇」 이라고 쓰지 않는다.
- 전투 화면 위 DOM: 위치는 `translate` · 반투명 opacity 금지 · 연출 (시작 연출 · 카드 창) 은 예쁘게 하되 `?bench=` 로 렉만 확인.
- 브라우저 시험은 짧게 · 실패하면 1번만 다시 · 2번 실패하면 생략하고 「확인 못 한 것」 에 적는다.
- **사용자 확인 관문 두 곳**: Task 2 (세 화면 시안) · Task 8 (규칙형 카드 목록). 확인 전에는 그 다음 Task 를 시작하지 않는다.
- 버전 · build · `PATCH_NOTES` 는 CLAUDE.md 「패치노트 작성 규칙」 (하루 한 항목 · 압축) · 단계마다 작업 브랜치 → main 머지 · 끝나면 main.

## Review Focus
1. **예전에 `profile.evOn = true` 로 이벤트만 하던 유저**: 업데이트 뒤 모드가 「일반전」 으로 보이고 판이 반반으로 걸려야 한다 (빈 모드 · 클래식 고정이면 안 됨) → Task 1 시험 `old-evon`.
2. **초보자 판 · 아케이드 판**: 몇 번을 시작해도 이벤트가 걸리면 안 된다 → Task 1 시험 `newbie` · `arcade`.
3. **카드 창 시간이 다 됐을 때 · 탭이 백그라운드일 때**: 15초 뒤 무작위 카드가 골라지고 창이 닫혀 배치로 넘어가야 한다 (멈춘 채 남으면 판이 막힘) → Task 4 시험 `timeout`.
4. **같은 라운드 재경기 (50:50 재경기)**: 카드를 다시 뽑지 않는다 (`S.evRound` 가드) · 새 창도 다시 뜨지 않는다 → Task 4 시험 `rematch`.
5. **리플레이 · 관전**: 이벤트 판을 리플레이하면 고른 카드 칸이 그대로 보이고 규칙형 카드 효과가 같은 결과로 재생된다 (`rpSnap` 은 `S` 를 통째로 복사 · 새 상태도 `S` 안에) → Task 9 시험 `replay`.

---

## 1단계: UI + 판 틀

### Task 1: 판 틀 (모드 목록 · 반반 추첨 · 보상)

**Files:**
- Modify: `index.html` — `CFG` (`EV_RATE` 추가) · `normProfile` (`p.clOn`) · `gmList` (ui4 · ui5 공용 모드 목록 · `const ev = …` 줄) · `U5W_MC` · `newMatch` 의 `EV_NEXT || profile.evOn` 조건 · `coModeSet` · `dfModeSet` · `mmModeSet` · 결과 보상 `evx` · 아케이드 `{ k: 'event' … }` 항목과 `m.k === 'event'` 분기 · ui3 / ui4 로비 토글 (`k-evt` · `evModeTog` · `u3.evS`) · 도움말 「이벤트 모드」 문단 · 팁 (`'<b>이벤트 모드</b>는 하트 4개 …'`) · `playSub` 문구
- Create: `tools/aitest/ev-test.js` (하위 명령 `mode` · 이후 Task 가 명령을 더한다)

**Interfaces:**
- Produces: `profile.clOn` (bool · 클래식 모드 선택) · `S.evRolled` (bool · 이번 판이 일반전 추첨을 거쳤는가 → Task 3 연출이 이걸 보고 뜬다) · `S.evOn` (기존 · 이벤트 판이면 true) · 시험용 `?ev=1` / `?ev=0` (개발 주소에서만 추첨 결과 고정).

- [ ] **Step 1: 시험 쓰기** — `tools/aitest/ev-test.js mode`: `aiOpen({ q: 'ai=1' })` 로 열고 게임 안 코드로 확인한다.
  - `gm` : 모드 목록 제목에 `'일반전'` · `'클래식'` 이 있고 `'이벤트 모드'` 가 없다.
  - `roll`: `profile.clOn=false` 로 `newMatch()` 200번 (매번 `S.phase` 만 보고 바로 버림) → `S.evOn` 참 비율이 0.40~0.60 · 모두 `S.evRolled === true`.
  - `classic`: `profile.clOn=true` → 50번 모두 `S.evOn === false` · `S.evRolled === false`.
  - `newbie`: `newbieLeft()` 가 0 보다 크게 만든 뒤 50번 → 모두 `S.evOn === false`.
  - `arcade`: `newMatch({ arc: { kind: 'random' }, decks: () => … })` 50번 → 모두 `S.evOn === false`.
  - `online`: 일반전이 온라인 대기열로 사람과 잡힌 판 (R3.17 build 10 부터 일반전에 합쳐짐 · 그 판을 여는 함수를 먼저 grep) 은 `S.evOn === false` · `S.evRolled === false`.
  - `old-evon`: `profile.evOn=true` · `clOn` 없음 → 목록에서 `'일반전'` 이 선택됨 (`on`).
  - `reward`: 이벤트 판 승리 골드가 클래식과 같은 범위 (`CFG.EV_REWARD` 를 읽는 곳이 없음 = `grep -c "EV_REWARD" index.html` 이 `CFG` 정의 줄 하나).
- [ ] **Step 2: 실패 확인** — `node tools/aitest/ev-test.js mode` → `gm` · `roll` FAIL.
- [ ] **Step 3: 구현** — 모드 목록의 「이벤트 모드」 줄을 「클래식」 (`'CLASSIC'` · 설명 `'이벤트 없음'` · 고르면 `clOn = true` 와 다른 모드 끄기) 으로 · 「일반전」 은 `clOn = false` · 선택 표시는 일반전 `!clOn && !df && !co` / 클래식 `clOn && !df && !co` · 다른 모드 고르기 함수들은 `clOn = false` · `U5W_MC` 에 `'클래식': 'm2'` · `newMatch` 는 `!o && nb <= 0 && !profile.clOn` 일 때 `S.evRolled = true` 와 `Math.random() < CFG.EV_RATE` (개발 주소의 `?ev=` 가 있으면 그 값) 로 `evOn` · `EV_NEXT` · `profile.evOn` · `evModeTog` · 로비 토글 · 아케이드 이벤트 항목을 지운다 · `evx` 줄을 지우고 `* evx` 도 · 도움말 · 팁 · `playSub` 는 「일반전은 클래식과 이벤트가 반반」 한 줄로.
- [ ] **Step 4: 통과 확인** — `node tools/aitest/ev-test.js mode` → 모든 항목 PASS · `python tools/comment-check.py` 의심 0줄 · `node --check` 통과 · `node tools/aitest/ai.js` → `errors: []`.
- [ ] **Step 5: 커밋** — 작업 브랜치 `ev-renewal` 에 `이벤트 리뉴얼 1: 일반전 반반 · 클래식 모드 · 보상 ×1.3 삭제`.

### Task 2: 세 화면 시안 (사용자 확인 관문)

**Files:**
- Create: Claude Design 캔버스 시안 (1280×720 · 세 화면을 한 보드에) · 링크를 `docs/next.md` 「이벤트 리뉴얼」 칸에 적는다
- Modify: `index.html` `U5_ICONS` — 카드 30장 아이콘 줄 (`ev_<id>` · 임시 SVG) · `python tools/ui5-icons.py` 로 `docs/ui5-icons.md` 갱신

**Interfaces:**
- Produces: 확정된 시안 링크 · 아이콘 id `ev_<EVENTS id>` (Task 4 · 5 가 `u5Ic('ev_' + id, px)` 로 쓴다).

- [ ] **Step 1: 디자인 스킬로 시안** — 세 화면: ① 판 시작 연출 (클래식 / 이벤트 가 정해지는 짧은 연출 · 이벤트면 하트 4 표시) ② 카드 고르는 창 (리본 제목 · 등급 · 가로 카드 3장 · 아이콘 · 이름 · 설명 · 규칙형 / 숫자 구분 · 남은 시간 · 상대 카드 공개 상태) ③ 전투 중 카드 칸 (양쪽 · 겹친 카드 합친 수치 · 누르면 설명). 레퍼런스: 사용자가 보낸 「카드 선택」 화면 (리본 제목 · 가로 카드 · 등급 테두리 색) · ui5 문법 · ui4 느낌 금지 · 가로 폰 844×390 모습도 한 칸.
- [ ] **Step 2: 아이콘 줄 추가** → `python tools/ui5-icons.py` → 그림 목록을 사용자에게 같이 준다.
- [ ] **Step 3: 사용자 확인** — 시안 링크를 보내고 **확인 전에는 Task 3~5 를 시작하지 않는다** · 고칠 점은 시안에 반영해 다시.
- [ ] **Step 4: 커밋** — `이벤트 리뉴얼 2: 카드 아이콘 자리` (아이콘 · `docs/ui5-icons.md` · `docs/next.md`).

### Task 3: 판 시작 연출

**Files:**
- Modify: `index.html` — `u5MatchGo` (`showIntro()` 뒤 `startRound` 예약) · ui4 경로의 같은 자리 · CSS `/* u5-css-begin */` 안 `#evRv` · JS `// u5-js-begin` 안
- Modify: `tools/aitest/ev-test.js` (하위 명령 `reveal`)

**Interfaces:**
- Consumes: `S.evRolled` · `S.evOn` (Task 1)
- Produces: `evReveal(done: () => void): void` — `S.evRolled` 가 아니면 바로 `done()` · 맞으면 시안의 연출을 보여 주고 끝나면 `done()` · `S.fast` · 리플레이 · 관전이면 바로 `done()`.

- [ ] **Step 1: 시험 쓰기** — `ev-test.js reveal`: `?ai=1&ev=1` 로 `g.start()` → 배치 단계까지 가는 동안 `#evRv` 가 한 번 보였다가 사라진다 · `?ev=0` 도 보였다 사라진다 (클래식 결과) · 클래식 모드 (`clOn`) 면 `#evRv` 가 안 보인다 · `g.errors` 빈 배열.
- [ ] **Step 2: 실패 확인** — `#evRv` 없음 FAIL.
- [ ] **Step 3: 구현** — `startRound` 를 부르던 3초 예약을 `evReveal(() => startRound())` 로 감싼다 (연출 길이만큼 늦춘다 · 총 길이는 시안 기준) · 모양은 Task 2 시안 그대로.
- [ ] **Step 4: 통과 확인** — `node tools/aitest/ev-test.js reveal` PASS · 스크린샷 1장 (scratchpad) 을 시안과 눈으로 비교.
- [ ] **Step 5: 커밋** — `이벤트 리뉴얼 3: 판 시작 연출`.

### Task 4: 카드 고르는 창

**Files:**
- Modify: `index.html` — `evShow(done)` 몸통 · `evRowHtml` · `evMiniHtml` · `evHide` · `#evPop` 안의 마크업 · 예전 `#evPop` CSS (`/* R2.23 이벤트 모드: 카드 고르기 */` · `/* R2.36 이벤트 카드 고르기 */`) 를 새 CSS 로 바꿈
- Modify: `tools/aitest/ev-test.js` (`pick` · `timeout` · `rematch`)

**Interfaces:**
- Consumes: `S.evCards` `{ g, a: [카드], e: [카드], pick }` (기존) · `evTake(side, c)` · `evName(c)` · `evDesc(c)` · `EV_GRADES` · `u5Ic('ev_' + id, px)` · `EVENTS[id].rule` (Task 7 전에는 없음 → 숫자 카드로 그림)
- Produces: `evShow(done)` 그대로 (부르는 곳 안 바뀜) · 카드 한 장 엘리먼트에 `data-ev="<i>"` (시험이 누른다).

- [ ] **Step 1: 시험 쓰기** — `?ai=1&ev=1` 로 2라운드까지 → `pick`: `#evPop [data-ev="1"]` 를 `g.tap` → `S.ev[ME()]` 길이 +1 · 고른 id 가 `S.evCards[ME()][1].id` · 창 닫힘 · 배치 단계 · `timeout`: 누르지 않고 `CFG.EV_PICK_SEC` + 2초 기다림 → 하나가 골라지고 창 닫힘 · `rematch`: 같은 라운드 50:50 재경기를 일으켜도 (`S.evRound === S.round`) 창이 다시 안 뜬다.
- [ ] **Step 2: 실패 확인** — `data-ev` 없음 FAIL.
- [ ] **Step 3: 구현** — 흐름 (15초 · 시간 끝나면 무작위 · 상대 카드 공개 · `done()`) 은 지금 `evShow` 그대로 두고 모양만 Task 2 시안으로 · 연출은 `transform` · `opacity` 애니메이션 · 타이머 정리는 `evHide` 가 전부 맡는다.
- [ ] **Step 4: 통과 확인** — `node tools/aitest/ev-test.js pick timeout rematch` PASS · 1280×720 · 844×390 스크린샷 각 1장.
- [ ] **Step 5: 커밋** — `이벤트 리뉴얼 4: 카드 고르는 창`.

### Task 5: 전투 중 카드 칸

**Files:**
- Modify: `index.html` — `evIcons()` · `#fevA` · `#fevE` 자리 마크업과 CSS · `evStack`
- Modify: `tools/aitest/ev-test.js` (`hud`)

**Interfaces:**
- Consumes: `S.ev[side]` · `S.evc[side]` (합친 수치) · `evStack(s, x)`
- Produces: `evIcons()` 그대로 · 같은 id 카드는 한 칸으로 합치고 수치는 `evN` 합 (덱 강화는 지후마다 한 칸).

- [ ] **Step 1: 시험 쓰기** — `hud`: 같은 카드를 두 번 `evTake` → `#fevA` 칸 수 1 · 그 칸 설명에 합친 수치 · 다른 카드 하나 더 → 칸 2 · 상대 쪽 `#fevE` 에도 상대가 고른 카드.
- [ ] **Step 2: 실패 확인** — 지금은 칸 2 → FAIL.
- [ ] **Step 3: 구현** — 시안 모양 · 누르면 설명 (지금 `data-tip` 방식 유지 가능) · 전장 위 반투명 opacity 금지.
- [ ] **Step 4: 통과 확인** — `ev-test.js hud` PASS · `?bench=20` 이벤트 판에서 FPS 가 클래식과 비슷 (한 번).
- [ ] **Step 5: 1단계 마무리 커밋** — 버전 / build · `PATCH_NOTES` (`system` 줄: 「일반전 클래식 · 이벤트 반반」 · 「클래식 모드 추가」 · 「이벤트 화면 새 디자인」 + 「이벤트 보상 ×1.3 삭제」) · `CLAUDE.md` 「최근 변경」 · `node tools/site/build.js` · 첫 로딩 `node tools/aitest/ai.js` → main 머지 · main 으로 돌아옴.

---

## 2단계: 새 카드 + 너프 / 버프

### Task 6: 측정 도구

**Files:**
- Modify: `index.html` — `tlgCore(A, E, seed, opt)` 에 `opt.ev` (참이면 `S.evOn = true` · 하트 `CFG.EV_LIVES` · 양쪽 봇 `evBotPick`) · 판이 끝나면 결과에 `ev: { a: [id…], e: [id…] }` 를 붙인다
- Create: `tools/evlab/measure.js` · `tools/evlab/README.md`

**Interfaces:**
- Produces: `node tools/evlab/measure.js <판 수=400> [--workers 5] [--out <폴더>]` → `<폴더>/cards.json` `{ "<id>": { picks, wins, rate } }` · 표 출력 (rate 내림차순 · 60% 넘는 줄에 `!`) · 덱은 `tools/tierlist` 의 무작위 5:5 · 일꾼은 `sim-pool.js` `simWorker`.

- [ ] **Step 1: 시험 쓰기** — `tools/evlab/measure.js --selftest`: 20판 → 모든 판의 `ev.a` · `ev.e` 길이가 그 판 짝수 라운드 수와 같다 · 같은 시드 두 번이 같은 결과 (결정성).
- [ ] **Step 2: 실패 확인** — `opt.ev` 없음 FAIL.
- [ ] **Step 3: 구현** — `opt.ev` 가 없으면 지금과 한 글자도 다르지 않게 (티어 시뮬 영향 0).
- [ ] **Step 4: 통과 확인** — `--selftest` PASS · `node tools/tierlist/run.js` 고정 시드 120판이 바꾸기 전과 같다 (`cmp`).
- [ ] **Step 5: 기준 측정** — `measure.js 400` (지금 숫자 카드 30장) → 결과를 `docs/event-cards.md` 「측정 (전)」 에 표로 · 커밋 `이벤트 리뉴얼 6: 카드 측정 도구`.

### Task 7: 카드 훅 구조

**Files:**
- Modify: `index.html` — `EVENTS` 정의 바로 아래 (`evVal` 근처) · `evInstant` · `evMerge` · `evRoundWin` · 라운드 시작 (`startRound`) · 전투 시작 (`beginCombat`) · 라운드 끝 (`endRound`) · `evDeal`

**Interfaces:**
- Produces:
  - 카드 정의 칸 `rule: 1` (규칙형 표시 · 카드 창 · 카드 칸이 구분해 그린다) · `on: { pick(side, c), round(side, v), combat(side, v), merge(side, t, v), end(side, won, v) }` (모두 선택).
  - `evHook(name: 'pick'|'round'|'combat'|'merge'|'end', side: 'a'|'e', ...args): void` — `S.evOn` 이 아니면 아무것도 안 함 · 그 진영이 고른 카드 중 `on[name]` 이 있는 것마다 한 번 · `v` 는 같은 카드 합친 수치 (`evN`).
  - `evDeal` 은 3장 중 `rule` 카드가 0장이면 마지막 장을 그 등급에 나오는 `rule` 카드로 바꾼다 (`rule` 카드가 없으면 그대로).
- [ ] **Step 1: 시험 쓰기** — `ev-test.js hook`: 게임 안에서 시험용 카드 `EVENTS.__t = { rule: 1, v: [1,1,1], on: { round: (s) => (S.__n = (S.__n|0) + 1) } }` 를 넣고 이벤트 판 2라운드에 고르게 한 뒤 3 · 4라운드 시작 → `S.__n === 2` · 클래식 판에서는 0 · `evDeal` 1,000번 → 모두 `rule` 카드가 한 장 이상 (시험 카드만 rule 일 때).
- [ ] **Step 2: 실패 확인** — `evHook` 없음 FAIL.
- [ ] **Step 3: 구현** — 시점 5개를 엔진의 그 자리에서 양쪽 진영으로 부른다 (`pick` 은 `evTake` 안 `evInstant` 옆) · 기존 숫자 카드 코드는 건드리지 않는다.
- [ ] **Step 4: 통과 확인** — `ev-test.js hook` PASS · 고정 시드 120판 `cmp` 같음 (클래식 영향 0) · `measure.js --selftest` PASS.
- [ ] **Step 5: 커밋** — `이벤트 리뉴얼 7: 카드 훅 (rule · on · evHook)`.

### Task 8: 규칙형 카드 목록 (사용자 확인 관문)

**Files:**
- Create: `docs/event-cards.md` 「규칙형 카드」 표 (이름 · 갈래 · 효과 · 브론즈 / 실버 / 골드 수치 · 쓰는 시점 훅)

- [ ] **Step 1: 목록 쓰기** — 시작점 8장 (외상 · 뒤집기 · 쌍둥이 · 연장전 · 올인 · 징집 영장 · 유령 · 난사) + 같은 맛 7장 안팎 = 15장 안팎 · 갈래 (토큰 · 배치 · 합성 · 라운드 · 하트 · 견제 · 생존 · 스킬) 가 고르게 · 숫자 카드와 겹치지 않게 · 이름은 기존 카드처럼 밈 맛 · 설명은 짧게 (규칙 9).
- [ ] **Step 2: 사용자 확인** — 표를 보여 주고 **확인 전에는 Task 9 를 시작하지 않는다**.
- [ ] **Step 3: 커밋** — `docs/event-cards.md`.

### Task 9: 규칙형 카드 구현

**Files:**
- Modify: `index.html` — `EVENTS` 끝에 확정 카드 (`rule: 1` · `on`) · `evBotPick` 의 `W` 에 새 카드 점수 · 필요하면 엔진의 그 자리 (토큰 `tokRound` · 하트 `endRound` · 합체 `levelUp`) 에 `evN` 검사 한 줄 · `U5_ICONS` 새 카드 줄
- Modify: `tools/aitest/ev-test.js` (`rules` · `replay`)

**Interfaces:**
- Consumes: `evHook` · `rule` · `on` (Task 7) · `u5Ic` (Task 2)

- [ ] **Step 1: 시험 쓰기** — `rules`: 카드마다 한 항목 · 그 카드를 강제로 고른 이벤트 판에서 표의 효과가 숫자로 맞는다 (예: 외상 골드 → 다음 라운드 토큰 +4 · 그 라운드를 지면 그다음 라운드 토큰 −표 값) · `replay`: 규칙형 카드를 고른 판을 리플레이 (`replayStart`) 하면 마지막 라운드 결과 (남은 체력 합) 가 원래 판과 같다.
- [ ] **Step 2: 실패 확인** — 카드 없음 FAIL.
- [ ] **Step 3: 구현** — 카드마다 동작은 `on` 칸 안에 · 새 상태는 `S.evf[side]` 안에 (리플레이 · `matchBase` 초기화가 따라온다) · 무작위는 `rng()` · 고르는 순간 결과는 배치 기록에.
- [ ] **Step 4: 통과 확인** — `ev-test.js rules replay` PASS · 헤드리스 이벤트 판 100판 오류 0 (`measure.js 100`) · 고정 시드 120판 `cmp` 같음.
- [ ] **Step 5: 커밋** — `이벤트 리뉴얼 9: 규칙형 카드 N장`.

### Task 10: 숫자 카드 너프 / 버프 · 측정 · 마무리

**Files:**
- Modify: `index.html` — `EVENTS` 의 `v` 배열 (줄마다 `/* R4.x: 이전 → 이후 */`) · 필요하면 `evBotPick` 점수
- Modify: `docs/event-cards.md` 「측정 (후)」

- [ ] **Step 1: 1차 너프** — 숫자 카드 대부분 20~30% · 판을 혼자 정하던 6장 (할렐야루 `veteran` · 단체 월반 `allup` · 짝수 / 홀수마스터 `even` · `odd` · 케인인님 `hardcore` · 개싸움 `star`) 은 더 · Task 6 기준 측정에서 낮은 카드는 올릴 수 있다.
- [ ] **Step 2: 측정** — `measure.js 400` → 고른 쪽 승률 60% 넘는 카드만 다시 조정 → 다시 측정 (최대 3번 · 그래도 넘는 카드는 「확인 못 한 것」).
- [ ] **Step 3: 통과 확인** — 모든 카드 60% 이하 (또는 보고) · `ev-test.js` 전체 PASS · `comment-check` · `node --check` · 첫 로딩.
- [ ] **Step 4: 마무리 커밋** — 버전 / build · `PATCH_NOTES` (규칙형 카드는 `system` 한 줄 「이벤트 카드 N장 추가」 · 숫자 카드는 `balance` 대신 `system` 줄 「이벤트 카드 수치 조정」 + 흐린 보충) · 도움말 이벤트 문단 · `CLAUDE.md` 「최근 변경」 + 위쪽 규칙 칸에 「이벤트 카드는 `rule` · `on` · `evHook`」 한 줄 · `node tools/site/build.js` → main 머지 · main 으로 돌아옴.
