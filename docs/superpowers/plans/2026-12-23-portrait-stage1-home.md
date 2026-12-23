# 세로 클라이언트 1단계 (바탕 + 홈) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 폰을 세로로 들었을 때 확정 시안대로의 홈 · 대전 창 · 메뉴 · 퀘스트 창이 뜨게 한다. 공개 전까지 유저에게는 보이지 않는다.

**Architecture:** 지후배틀1 테마 (`ui8Tpl` · `u8Tpl()` · `u8Extra`) 와 같은 방식이다. 새 템플릿 `uiPTpl` 의 `data-pt` 칸을 `ui5Tpl` 복제본에 바꿔 끼우고, 값과 누르면 하는 일은 `u3Vals` · `u4Extra` · `u5Extra` 것을 그대로 쓴다. 옮긴 화면만 `PT_DONE` 에 넣고, 안 옮긴 화면은 ui5 그대로 뜬다.

**Tech Stack:** `index.html` 하나 (빌드 없음 · 바닐라 JS · 템플릿 엔진 `u2Walk` / `u2Morph`) · 시험은 Node + 헤드리스 크롬 (`tools/aitest/ai.js`).

**Spec:** `docs/superpowers/specs/2026-12-23-portrait-client-design.md` · 확정 값 `docs/portrait/README.md` · 시안 원본 `docs/portrait/board/Ok*.dc.html`

## Global Constraints
- `PT_OPEN = false` 로 끝낸다. 개발 주소 (`DEV_HOST`) 에서 `?pt=1` 일 때만 세로가 켜진다. 실제 유저 화면은 이 단계 전후가 같아야 한다.
- 세로 판정은 `ptOn()` 하나만 쓴다. 다른 곳에서 폭이나 방향을 따로 재지 않는다.
- 기준 폭 412 · 확인할 크기 **360×640 · 412×915 · 430×932**. 높이는 `var(--vh, 100dvh)` · 위아래는 `env(safe-area-inset-*)`.
- 치수 · 색 · 간격은 `docs/portrait/board/Ok*.dc.html` 의 인라인 값을 CSS 로 옮긴다. 화면 템플릿에 인라인 색 금지. CSS 머리는 `body.pt-on #ui2 .u4.u5.pt`.
- 누르는 곳 44px 이상 · 글자 12px 이상.
- 홈에서 누를 수 있는 곳은 시안에 있는 것만 (새 버튼을 더하지 않는다).
- `index.html` 은 CRLF 와 LF 가 섞여 있다 → 파이썬 치환 (`newline=''` · 개수 확인) 으로만 고친다. 줄 중간에 `//` 주석 금지 (`/* … */`).
- 새 전역 이름은 쓰기 전에 grep 한다. 이 계획이 쓰는 이름은 모두 `pt` / `PT` 로 시작한다.
- 패치노트 · build 는 올리지 않는다 (유저에게 보이는 변화가 없다). 커밋 머리는 「세로 1단계:」.
- 태스크마다 마지막에 `python tools/comment-check.py` → 「의심 0줄」 · 큰 `<script>` 를 뽑아 `node --check`.
- 브라우저 시험은 한 번에 1분 안쪽 · 실패하면 1번만 다시.

## Review Focus
1. **덱이 덜 찬 유저 (0 ~ 4기)** → 있는 지후만 서고 빈 칸은 `+`, 오류 없음 (태스크 3 · 4).
2. **랭크가 낮아 이벤트 · 모드가 잠긴 유저** → 지금처럼 잠금 안내가 뜬다 (태스크 4).
3. **긴 닉네임 (12자) · 재화 1억 이상** → 다른 칸을 밀거나 넘치지 않는다 (태스크 4).
4. **세로와 가로를 오가며 돌리는 폰** → 새로고침 없이 바뀌고, 열려 있던 창이 닫히거나 눌리지 않는 상태가 되지 않는다 (태스크 2).
5. **부스트를 실수로 누름** → 하루 2번뿐이라, 켜고 끄는 스위치가 아니라 「지금 시작」 버튼으로 보여야 한다 (태스크 5).

## 파일
| 파일 | 할 일 |
|---|---|
| `index.html` | 세로 스위치와 자동 배치 (`// ═════════ 세로 클라이언트` 구간 · ui8 구간 바로 뒤) · 템플릿 `uiPTpl` (`ui8Tpl` 바로 뒤) · CSS (`/* pt-css-begin */` ~ `/* pt-css-end */`) |
| `tools/aitest/pt-test.js` | 새 시험 · `node tools/aitest/pt-test.js <switch|cast|home|match|menu|quest> [스크린샷 폴더]` · 모양은 `ui5-test.js` 와 같게 |
| `docs/next.md` | 「세로 클라이언트 진행」 칸 |

---

### Task 0: 시작 준비
- [x] (2026-12-23 끝 · main 에 합침) **Step 1:** 작업 폴더에 남아 있는 R4.7 build 3 변경 (`index.html` · `CLAUDE.md` · `about/`) 을 사용자가 정한 대로 처리한다. 정하기 전에는 `index.html` 을 고치지 않는다.
- [ ] **Step 2:** `main` 최신에서 브랜치 `portrait-1` 을 만들고 문서 커밋 (설계 · 확정 값 · 이 계획) 을 넣는다.

### Task 1: 스위치
**Files:** Modify `index.html` · Create `tools/aitest/pt-test.js`

**Interfaces — Produces:**
- `const PT_OPEN = false` · `const PT_APK = 8` (세로가 되는 첫 앱 번호)
- `ptWant(): boolean` — `PT_OPEN`, 또는 `DEV_HOST` 이고 `?pt=1` (개발 주소에서는 `sessionStorage rejhbt-pt` 에 기억 · `?pt=0` 이면 지움)
- `ptPhone(): boolean` — 손가락 기기 (`pointer:coarse`) 이고 짧은 변 560 미만
- `ptLocked(): boolean` — `IS_TWA && APK_V < PT_APK` (가로로 고정된 옛 앱)
- `ptOn(): boolean` — `ptWant() && ptPhone() && !ptLocked() && innerHeight > innerWidth && !PVW && !TUT.on`

- [ ] **Step 1: 실패하는 시험** — `switch`: `aiOpen({ size, mob: true, q })` 로 연 뒤
  - `412x915` · `pt=1` → `ptOn() === true` · `body.pt-on`
  - `412x915` · 주소에 pt 없음 → `ptOn() === false` · `body` 에 `pt-on` 없음
  - `1280x720` (손가락 아님) · `pt=1` → `false`
  - `768x1024` · `pt=1` → `false` (태블릿)
  - `ptLocked` 를 참으로 바꿔 끼우면 `ptOn() === false`
  - `PT_OPEN === false`
- [ ] **Step 2:** `node tools/aitest/pt-test.js switch` → FAIL (`ptOn is not defined`)
- [ ] **Step 3:** 위 함수들을 만든다. `body.pt-on` 은 `u2RenderGo` 에서 `u5-on` 을 켜고 끄는 자리에서 같이 바꾼다.
- [ ] **Step 4:** 같은 명령 → 모두 PASS
- [ ] **Step 5:** 커밋 「세로 1단계: 스위치」

### Task 2: 판 크기 · 템플릿 끼우기 · 돌리기 안내
**Files:** Modify `index.html` (`u3Fit` · `u2RenderGo` · `#rotAll` · `.u3-rot`) · Test `pt-test.js switch`

**Interfaces — Consumes:** `ptOn()` 등 태스크 1. **Produces:**
- `const PT_DONE: Set<string>` (열쇠는 `u5Key` 와 같다 · 처음에는 빈 집합)
- `ptTpl(): DocumentFragment` — `u8Tpl()` 과 같은 방식 (`data-pt="top" | "nav" | "<ui5 맨 위 sc-if 의 value>"`) · 뿌리에 class `pt` · 한 번 만들면 기억
- `ptExtra(v): object` → `v.pt` · 실패하면 `ptFail(e)` 로 그 차례는 ui5
- `ptFit()` — `ptOn()` 일 때 `u3Fit` 대신: `--u3s = innerWidth / 412` · `--u3w = 412px` · `--u3h = (보이는 높이 / 배율)px`

- [ ] **Step 1: 실패하는 시험** — `412x915` · `360x640` 에서 `PT_DONE.add('main')` 뒤
  - `#ui2 > .u4` 의 화면 폭이 `innerWidth` 와 1px 안에서 같고 `document.documentElement.scrollWidth === innerWidth`
  - `ptExtra` 를 오류 나게 바꿔 끼우면 `ui5` 로 그려지고 버튼이 5개보다 많다
  - 세로에서 `#rotAll` · `.u3-rot` · `#rotOv` 가 보이지 않는다
  - 크기를 `915x412` 로 바꾸면 `ptOn() === false` 이고 「세로로 돌려 주세요」 가 보인다. 다시 `412x915` 면 사라진다
  - 메뉴를 연 채 돌렸다가 되돌리면 메뉴의 버튼이 진짜 누르기 (`g.tap`) 로 눌린다
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** 구현. `#rotAll` 문구는 하나만 두고 `ptWant() && ptPhone() && !ptLocked()` 이면 가로일 때 세로 안내, 그 밖은 지금처럼 세로일 때 가로 안내. 방향은 이 함수에서만 정한다.
- [ ] **Step 4:** 실행 → PASS · `node tools/aitest/ui5-test.js switch` 도 PASS (PC 그대로)
- [ ] **Step 5:** 커밋

### Task 3: 덱 지후 자동 배치
**Files:** Modify `index.html` · Test `pt-test.js cast`

**Interfaces — Produces:**
- `ptCast(ids: string[]): { pts: {id, x, y}[], rows: number }` — x · y 는 0 ~ 1 · 순서는 점선이 지나는 순서 · 난수와 화면 크기를 쓰지 않는다
- `ptCastBox(W, H, rows, most, ratio): { w, h }` — `ratio` = 그림 폭 ÷ 높이 · `most` = 한 줄에 가장 많은 수
- 규칙과 수치는 모두 `docs/portrait/README.md` 「덱 지후 자동 배치」

- [ ] **Step 1: 실패하는 시험**
  - 기본 덱 `['fire','ice','sword','assassin','shield']` → 순서 `sword, shield, ice, fire, assassin` · y `.16 .16 .5 .5 .84` · x `.23 .77 .68 .33 .5` · `rows` 3
  - 모두 후열 `['heal','moon','magic','gun','dice']` → `rows` 1 · y 가 `.21 .79 .21 .79 .21`
  - `ptCast([])` → `{ pts: [], rows: 0 }`
  - `roleRow` 를 바꿔 끼워 1 ~ 5기의 모든 줄 조합을 만들고, W×H 가 412×318 · 360×204 · 430×335, 비율 1 과 1.29 일 때 어느 둘도 가로와 세로가 **모두** 8% 넘게 겹치지 않는다
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** 구현
- [ ] **Step 4:** 실행 → PASS
- [ ] **Step 5:** 커밋

### Task 4: 홈
**Files:** Modify `index.html` (`uiPTpl` 의 `top` · `{{ u3.isMain }}` · `nav` 칸, CSS) · Test `pt-test.js home`

**Interfaces — Consumes:** `ptCast` · `ptCastBox` · `u5Cut(src)` (지후 흰 테두리 그림 · 이미 있음). **Produces:** `v.pt = { cast: {src, st}[], line: {html}, nav, match, … }` · `PT_DONE` 에 `'main'`

누르면 하는 일 (새로 만들지 않는다):

| 칸 | 값 · 동작 |
|---|---|
| 이름 판 · 트로피 | `openMyProfile` |
| 골드 · 다이아 | `u5.goldT` · `u5.diaT` · `goShop` |
| 시즌 패스 | `u4.bn.sp` (tier · bar · ready · go) |
| 메뉴 | `toggleMenu` · 점은 `menuDot` 또는 `u3.mailDot` |
| 이벤트 | `u5.ev` · 픽업 `u5.puGo` + `u4.pu` · 열쇠 상자 `u3.kb` |
| 가운데 · 덱 5칸 | `u3.goUnits` · 덱 번호 `u5.pre` |
| 대전 | 태스크 5 전까지 `u3.play` |
| 협동 | `coOpen()` · 번개는 `enS` |
| 탭 | 상점 `openTab('shop')` · 지후 `u2Go('units')` · 전투 `u2Go('battle')` · 퀘스트 `openQs()` · 모드 `runeOpen() ? u2Go('arcade') : rkLockMsg()` |

- [ ] **Step 1: 실패하는 시험** (세 크기에서)
  - 누를 수 있는 곳이 시안과 같은 개수 **21** · 모두 44px 이상 (점선 칸 · 덱 줄은 하나로 센다)
  - 화면 밖으로 나가거나 서로 덮는 버튼 없음: 버튼마다 가운데 점의 `elementFromPoint` 가 그 버튼 안
  - 가운데 지후 수 = 덱 수 · 덱 0기 · 3기일 때도 오류 0
  - 닉네임 12자 · 골드와 다이아 123,456,789 에서 `scrollWidth === innerWidth` 이고 글자가 옆 칸과 겹치지 않음
  - 랭크 1 에서 모드 탭을 누르면 화면이 안 바뀌고 잠금 안내가 뜬다
  - 탭 다섯 개를 하나씩 눌러 `UI2.st` 가 위 표대로 바뀐다
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** `docs/portrait/board/OkHome.dc.html` · `OkSmall.dc.html` 을 템플릿과 CSS 로 옮긴다. 높이가 다른 폰은 가운데 칸이 늘고 줄며, 나머지 줄의 크기는 시안 값이다. 폭 380 미만은 `OkSmall` 의 값.
- [ ] **Step 4:** 실행 → PASS
- [ ] **Step 5:** 412×915 · 360×640 스크린샷을 `docs/portrait/lobby-ok.png` 와 나란히 붙여 확인하고 사용자에게 보낸다
- [ ] **Step 6:** 커밋

### Task 5: 대전 창
**Files:** Modify `index.html` (`{{ u3.isMain }}` 칸 안의 `sc-if value="{{ pt.match.on }}"`) · Test `pt-test.js match`

**Interfaces — Produces:** `UI2.st.ptm: boolean` · `v.pt.match = { on, open, close, quick, friend, modes: [{t, on, go}], boost: {t, go, off} }`

- [ ] **Step 1: 실패하는 시험**
  - 홈의 「대전」 → 창이 열리고 전투는 시작되지 않는다 · X 와 어두운 바탕을 누르면 닫힌다
  - 「빠른 대전」 → 창이 닫히고 `newMatch` 로 일반전이 시작된다 (`profile.dfOn` · `coOn` · `mmOn` 은 거짓)
  - 「친구와 대전」 → `fmLobbyOpen` 이 한 번 불린다
  - 「클래식」 · 「이벤트」 → `profile.clsOn` 이 참 · 거짓 (`u4.gm.list` 의 클래식 모드 · 일반전 고르기를 그대로 부른다)
  - 부스트: 누르기 전에는 `boostLeft()` 가 그대로 · 누르면 `boostTap` 이 한 번 불린다 · 글자는 켜기 전 「보상 2배 · 5분」 과 「시작」, 켠 뒤 남은 시간, 다 쓰면 「내일 다시」
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** `OkMatch.dc.html` 대로 구현. **시안의 켜고 끄는 스위치는 「시작」 버튼으로 바꾼다** (부스트는 끌 수 없고 하루 2번이라).
- [ ] **Step 4:** 실행 → PASS
- [ ] **Step 5:** 커밋

### Task 6: 메뉴
**Files:** Modify `index.html` (`{{ menuOpen }}` 칸) · Test `pt-test.js menu`

**Interfaces — Consumes:** `u3.menu` (`{t, go, d, tag, dot}`) · `u3.mail` · `u3.notice`. **Produces:** `v.pt.menu: {t, go, ic, dot}[]` 8개

- [ ] **Step 1: 실패하는 시험**
  - 이름과 순서: 우편 · 소식 · 랭킹 · 친구 · 전투기록 · 커뮤니티 · 도감 · 설정
  - 각각 눌렀을 때 열리는 화면: `u3.mail` · `u3.notice` · 랭킹 탭 · 친구 · 전투기록 · 커뮤니티 · 지후 매거진 · 환경설정
  - 이 단계에서 갈 곳이 없어지는 항목 (LIVE · 적 도감 · 고객지원 · JHBT 계정 · 앱 다운로드 · 크레딧 · 알림) 은 「설정」 바로 위의 작은 글자 줄 「더 보기」 를 누르면 지금 메뉴 목록 그대로 나온다. 3단계에서 각 창 안으로 옮기고 이 줄을 지운다
  - 360×640 에서 메뉴 안이 스크롤되고 마지막 「설정」 이 눌린다
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** `OkMenu.dc.html` 대로 구현
- [ ] **Step 4:** 실행 → PASS
- [ ] **Step 5:** 커밋

### Task 7: 퀘스트 창
**Files:** Modify `index.html` (`{{ u5.q9 }}` · `{{ u5.a9 }}` 칸) · Test `pt-test.js quest`

**Interfaces — Consumes:** `u5Qs(ov)` · `u5Att(ov)` 의 값 그대로. **Produces:** `v.pt.qtabs: {t, on, dot, go}[]` 4개 · `PT_DONE` 에 `'ov:quest'` · `'ov:achievement'` · `'ov:attendance'`

- [ ] **Step 1: 실패하는 시험**
  - 탭 일일 · 메인 · 업적 · 출석이 서로 오가고, 창은 늘 하나만 열려 있다 (출석으로 가면 `UI2.st.qs` 가 비고 `UI2.st.att` 가 참, 돌아오면 반대)
  - 받을 수 있는 퀘스트를 만들고 「받기」 → 점수가 오르고 「완료」 로 바뀐다 · 두 번 눌러도 한 번만 받는다
  - 업적 · 출석이 360×640 에서 가로 넘침 없이 스크롤된다
  - X 를 누르면 홈
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3:** `OkQuest.dc.html` 대로 구현. 메인 · 업적 · 출석은 같은 창 틀과 줄 모양을 쓴다.
- [ ] **Step 4:** 실행 → PASS
- [ ] **Step 5:** 커밋

### Task 8: 마무리
- [ ] **Step 1: PC 가 그대로인지** — 고치기 전 커밋과 지금을 1280×720 (`?ai=1`) 과 폰 가로 `915x412` 로 열어 `#ui2` 의 HTML 이 같은지 비교한다 (시각이 들어간 글자는 빼고). `node tools/aitest/ai.js` → 오류 0
- [ ] **Step 2: 세로 전장 크기 미리 보기** (버리는 시험 · 커밋하지 않는다) — 412×915 에서 전투를 켜고 `CAM.yaw = -90` 과 돌린 뒤의 폭 · 높이로 맞춘 배율로 한 장 찍는다. 볼 것은 지후 지름 (px) 과 전장 높이뿐. 결과를 `docs/next.md` 에 숫자로 적고 사진을 사용자에게 보낸다
- [ ] **Step 3:** `docs/next.md` 에 「세로 클라이언트 진행」 (끝난 것 · 다음 = 2단계 브리프 · 켜는 주소 `?ai=1&pt=1`) · `CLAUDE.md` 에 규칙 다섯 줄 이내 (`ptOn` 하나 · `PT_DONE` · `uiPTpl` · 시험 명령 · 확정 값 문서)
- [ ] **Step 4:** `main` 에 합친다 (유저에게 보이는 변화 없음 · 푸시는 사용자가 말할 때)

## 이 단계에서 하지 않는 것
지후 탭 · 상점 · 모집 (2단계) · 그 밖의 창 (3 · 4단계) · 전장 회전 (5단계) · 앱과 `manifest` 방향 (8단계) · 지후가 떠다니는 움직임. 혼자 하는 디펜스는 4단계에서 모드 탭에 넣기 전까지 세로에 들어가는 길이 없다 (`docs/portrait/README.md` 의 ⚠️). 안 옮긴 화면은 세로에서 PC 화면이 줄어든 모습으로 뜨는 것이 정상이다.
