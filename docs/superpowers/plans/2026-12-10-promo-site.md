# 홍보 사이트 (`jihoobattle.kr/about`) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 게임 저장소 `about/` 에 스크롤 연출 홈 · 지후 도감 · 업데이트 소식으로 된 정적 홍보 사이트를 만들고, 도감 · 소식 데이터를 게임 `index.html` 에서 자동으로 뽑는다.

**Architecture:** 빌드 없는 손짠 HTML/CSS/JS (게임과 같은 방식). `tools/site/` 의 Node 스크립트가 `tools/aitest/ai.js` 의 `aiOpen` (AI 시험 모드 · `__rejhbt.ev`) 으로 게임을 열어 원본 데이터를 받고 → 순수 함수가 JSON 과 지후별 정적 페이지로 바꾼다. 연출은 GSAP + ScrollTrigger + Lenis, 저장소에 직접 넣는다.

**Tech Stack:** HTML · CSS · 바닐라 JS (ES 모듈 없이 `<script defer>`) · GSAP 3 + ScrollTrigger · Lenis · Node 22 (`node:test`) · 헤드리스 크롬 (`aiOpen`).

**Spec:** `docs/superpowers/specs/2026-12-10-promo-site-design.md` (사용자 승인 2026-12-10)

## Global Constraints

- 대답 · 주석 · 커밋 메시지는 한국어 (CLAUDE.md). 커밋 머리 「잠수함:」 (패치노트 · build 없음).
- 첫 화면 문구는 정확히 **`지후배틀 해라`** — 마침표 없음.
- 메인 컬러 블랙 + 화이트. 그 밖의 색은 지후 색 (`SIG_C[id]` 우선 · 없으면 `CHARS[id].color`) 에서만.
- 「지금 플레이」 링크는 `https://jihoobattle.kr/`.
- 3D · WebGL 금지. 애니메이션은 `transform` · `opacity` 만. `prefers-reduced-motion: reduce` 면 연출 끔.
- 휴대폰 우선 (기준 폭 375px). 게임 `index.html` (4MB) 를 사이트가 읽지 않는다.
- 외부 CDN 금지 — 라이브러리 · 글꼴은 저장소 파일.
- 게임 코드 (`index.html`) 는 바꾸지 않는다. `sw.js` 는 Task 1 의 `/about/` 제외만.
- 도감 수치 = Lv1 기본값 (`CHARS[id].hp` · `atk` · `atkSpeed` · `range` · `speed`). 랭크 · 룬 · 유물 반영 없음.
- 도감 대상 = `Object.keys(CHARS).filter(seeId)` (게임 안 도감과 같게).
- 패치노트는 `PATCH_NOTES[i].sections` 를 직접 읽지 않고 `pnxNorm(PATCH_NOTES[i])` 결과를 쓴다.
- 인포그래픽 이미지는 쓰지 않는다. 초상화는 `PORTRAITS[id]` 의 `icons/pt/...webp` 경로를 그대로 (`/icons/pt/...` 절대 경로로).
- CLAUDE.md 14번: 브라우저 검증은 짧게 · 실패 시 재시도 1번 · 스크린샷은 scratchpad 에.

## Review Focus

1. **서사(`story`)가 없는 지후** (213 중 약 25) — 상세 페이지에 서사 칸을 아예 그리지 않는다 (`undefined` · 빈 제목 금지). → Task 4 테스트.
2. **JS 나 GSAP 가 안 뜬 경우** — 모든 글 · 그림이 그대로 보여야 한다 (숨김 상태는 JS 가 `html.js-anim` 을 붙인 뒤에만 CSS 가 건다). → Task 3 테스트.
3. **`prefers-reduced-motion`** — 핀 · 스크롤 연출 없이 모든 섹션이 보이는 상태로 끝난다. → Task 3 테스트.
4. **예전 형식 패치노트 (R3.12 까지)** — 새 형식과 같은 모양으로 목록에 나온다 (`pnxNorm`). → Task 2 테스트.
5. **긴 이름 · 긴 서사 · 375px** — 가로 스크롤이 생기지 않는다 (`document.documentElement.scrollWidth <= 375`). → Task 7 스모크.

---

## 파일 구조

```
sw.js                              (수정) /about/ 은 가로채지 않음
tools/site/data.js                 원본 → dex · news JSON 바꾸는 순수 함수
tools/site/pages.js                지후별 정적 페이지 HTML 을 만드는 순수 함수
tools/site/build.js                게임 열기(aiOpen) → data → pages → about/ 에 쓰기
tools/site/smoke.js                375px 첫 로딩 · 가로 넘침 · 오류 검사
tools/site/test.js                 node:test 단위 시험 (sw · data · pages)
tools/site/fixture.json            시험용 원본 (지후 3 · 패치노트 2)
about/index.html                   홈
about/dex/index.html               도감 목록
about/dex/<id>/index.html          지후 상세 (build.js 가 만듦 · 커밋함)
about/news/index.html              업데이트 소식
about/data/dex.json · news.json    (build.js 가 만듦 · 커밋함)
about/css/site.css                 공용 디자인 (변수 · 레이아웃 · 연출 초기 상태)
about/js/site.js                   공용 (메뉴 · Lenis · 모션 켜기 판단)
about/js/home.js · dex.js · news.js  페이지별
about/vendor/gsap.min.js · ScrollTrigger.min.js · lenis.min.js (+ LICENSE 메모)
```

---

### Task 1: 서비스 워커가 `/about/` 을 건드리지 않게 (잠수함)

**Files:**
- Modify: `sw.js` (fetch 리스너 맨 앞 · `CACHE` 끝 숫자 +1)
- Create: `tools/site/test.js` (sw 시험부터)

**Interfaces:**
- Produces: `/about/` 로 시작하는 요청은 `event.respondWith` 를 부르지 않는다.

- [ ] **Step 1: 실패하는 시험** — `test('sw: /about/ 은 respondWith 안 함')`: `sw.js` 를 `vm` 으로 가짜 `self` (`addEventListener` 로 리스너 수집 · `registration.scope = 'https://jihoobattle.kr/'` · `caches` · `fetch` 는 빈 Promise 스텁) 위에서 실행 → fetch 리스너에 `{ request: { url: 'https://jihoobattle.kr/about/dex/fire/', mode: 'navigate', method: 'GET' }, respondWith: spy, waitUntil: spy }` → `assert.equal(respond.calls, 0)`. 같은 시험에서 `https://jihoobattle.kr/` navigate 는 `respondWith` 1번 (기존 동작 유지).
- [ ] **Step 2:** `node --test tools/site/test.js` → about 쪽 FAIL.
- [ ] **Step 3:** fetch 리스너 첫 줄에 `if (new URL(event.request.url).pathname.startsWith('/about/')) return;` (주석은 `/* … */` 또는 줄 끝 `//` 만 · CLAUDE.md 8번) · `CACHE` 끝 숫자 +1.
- [ ] **Step 4:** `node --test tools/site/test.js` → PASS. `node --check sw.js` 통과.
- [ ] **Step 5:** 커밋 `잠수함: 서비스 워커가 /about/ (홍보 사이트) 을 가로채지 않게`.

### Task 2: 데이터 추출 (`data.js` · `build.js` 의 데이터 부분)

**Files:**
- Create: `tools/site/data.js`, `tools/site/fixture.json`, `tools/site/build.js`
- Modify: `tools/site/test.js`

**Interfaces:**
- Produces:
  - `collectRaw(g) → Promise<Raw>` (build.js · `g = await aiOpen()` · `g.js(…)` 하나로 `{ chars: [{ id, name, rarity, role, roleTxt, color, story, passive, skill, info, hp, atk, atkSpeed, range, speed, portrait }], notes: [pnxNorm 결과 + v, date, title] }` · 대상은 `Object.keys(CHARS).filter(seeId)` · `roleTxt(c)` · `CHAR_INFO[id]` (2차원 배열 `[[제목, 설명], …]`) · 색은 `SIG_C[id] || c.color`)
  - `toDex(raw) → Dex[]` : `{ id, name, rarity, rarityKo, role, color, story|null, passive, skill, info: [{t, d}], stats: { hp, atk, atkSpeed, range, speed }, pic }` · HTML 태그 제거 (`<b>` 만 남김) · 등급 순 (legend → epic → rare → common) 다음 이름순 · `story` 빈 글이면 `null` · `pic` 은 `/` 로 시작.
  - `toNews(raw) → News[]` : `{ v, vShow, date, title, hl: [{t, s}], sections: [{ k, label, items: [...] }] }` · 최신순 · `vShow` 는 `R3.13` → `v3.13` · `label` 은 갈래 한글 (event 이벤트 · char 신규 지후 · rework 리워크 · ult 필살기 · rank S랭크 · defense 디펜스 · system 시스템 · balance 밸런스 · fix 버그 수정).
  - `writeData(dir, dex, news)` → `about/data/dex.json` · `news.json` (UTF-8 · 줄바꿈 LF).

- [ ] **Step 1: 실패하는 시험** (fixture: 전설 · 일반 · 서사 없는 지후 셋 · 새 형식 · 예전 형식 패치노트 하나씩):
  - `toDex: 등급 순 정렬` → 첫 원소 `rarity === 'legend'`.
  - `toDex: 서사 없으면 null` → `story === null`.
  - `toDex: 태그 정리` → `passive` 에 `<br` · `<span` 없음, `<b>` 는 남음.
  - `toDex: 그림 경로` → `pic.startsWith('/icons/pt/')`.
  - `toNews: 최신순 · vShow` → `[0].vShow === 'v3.17'` (fixture 기준).
  - `toNews: 예전 형식도 sections 있음` → 예전 항목의 `sections.length > 0` · 모든 `label` 이 위 표 안.
- [ ] **Step 2:** `node --test tools/site/test.js` → FAIL.
- [ ] **Step 3:** `data.js` 구현 · `build.js` 의 `collectRaw` · `writeData` (명령줄 `node tools/site/build.js` 는 이 Task 에서 JSON 만 쓴다).
- [ ] **Step 4:** 시험 PASS. 그리고 `node tools/site/build.js` 실행 → `about/data/dex.json` 원소 수가 게임 `Object.keys(CHARS).filter(seeId).length` 와 같다 (스크립트가 출력) · 화염 지후 `stats.hp === 1255` (스펙 시점 값 · 다르면 코드 값을 믿고 적는다).
- [ ] **Step 5:** 커밋.

### Task 3: 공용 틀 · 디자인 · 연출 라이브러리

**Files:**
- Create: `about/css/site.css`, `about/js/site.js`, `about/vendor/*`, `about/vendor/README.md` (출처 · 버전 · 라이선스)
- Modify: `tools/site/test.js`

**Interfaces:**
- Produces:
  - HTML 머리 공통 조각 (각 페이지가 복사): `<html lang="ko">` · 뷰포트 · `site.css` · `vendor/*.js` 와 `js/site.js` 를 `defer`.
  - 상단 메뉴 `<nav class="sn">` 링크: 홈 `/about/` · 도감 `/about/dex/` · 소식 `/about/news/` · 버튼 「플레이」 `https://jihoobattle.kr/`.
  - `site.js` 가 정하는 전역 `window.SITE = { anim: boolean, lenis: Lenis|null }` · `anim` 은 GSAP 가 있고 reduced-motion 이 아닐 때만 true · true 면 `<html>` 에 `js-anim` 클래스.
  - CSS 변수 `--bk #000` · `--wh #fff` · `--g1 … --g4` (회색 4단) · `--jc` (지후 색 · 요소에서 덮어씀). 연출 초기 숨김은 **`.js-anim [data-rv]`** 에서만 `opacity:0; transform:translateY(24px)`.
  - 글꼴: `fonts/` · `fonts/u5/` 중 한글 제목용 하나 · 본문 하나를 고른다 (빌더 판단 · 라이선스 파일 확인).

- [ ] **Step 1: 라이브러리 받기 — 먼저 사용자 허락** (CLAUDE 안전 규칙: 다운로드는 파일 이름 · 출처 · 크기를 알리고 묻는다): `npm pack gsap lenis` (npm 공식 레지스트리) 에서 `gsap.min.js` · `ScrollTrigger.min.js` · `lenis.min.js` 만 꺼내 `about/vendor/` 에. 버전 · 라이선스를 `vendor/README.md` 에.
- [ ] **Step 2: 실패하는 시험** — `test('site.css: 숨김은 js-anim 아래에만')`: `site.css` 에서 `[data-rv]` 를 포함한 모든 규칙의 선택자가 `.js-anim` 으로 시작하는지 (정규식) → 아직 파일 없으니 FAIL.
- [ ] **Step 3:** `site.css` · `site.js` 작성 (reduced-motion 이면 Lenis 도 만들지 않음).
- [ ] **Step 4:** 시험 PASS.
- [ ] **Step 5:** 커밋.

### Task 4: 지후 상세 정적 페이지 (`pages.js`)

**Files:**
- Create: `tools/site/pages.js`
- Modify: `tools/site/build.js` (데이터 다음에 `about/dex/<id>/index.html` 을 모두 쓰고 없어진 id 폴더는 지운다), `tools/site/test.js`

**Interfaces:**
- Consumes: `Dex` (Task 2) · 공통 머리 · 메뉴 (Task 3).
- Produces: `renderChar(c: Dex, all: Dex[]) → string` (완성된 HTML 문서) · `esc(s)` (HTML 이스케이프 · `<b>` 허용 칸은 `rich(s)`).
  - OG: `og:title` = `${name} | 지후배틀 도감` · `og:description` = 서사 첫 문장 (없으면 `${rarityKo} ${role}`) · `og:image` = `https://jihoobattle.kr${pic}` · `og:url` = `https://jihoobattle.kr/about/dex/${id}/`.
  - 본문 순서: 큰 초상화 · 이름 · 등급 · 역할 → 서사 (`story` 있을 때만) → 패시브 · 스킬 → 도감 설명 `info` → 수치 표 → 이전 · 다음 지후 링크.
  - `<body style="--jc:${color}">` 로 지후 색.

- [ ] **Step 1: 실패하는 시험**:
  - `renderChar: OG` → `og:image` 값이 `https://jihoobattle.kr/icons/pt/` 로 시작.
  - `renderChar: 서사 없으면 칸 없음` → 서사 없는 fixture 지후 HTML 에 `class="story"` 와 `undefined` · `null` 글자가 없다.
  - `renderChar: 이스케이프` → 이름에 `<script>` 를 넣은 fixture 는 `&lt;script&gt;` 로 나온다.
  - `renderChar: 수치` → HTML 에 `stats.hp` 숫자가 있다.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현 · `build.js` 연결.
- [ ] **Step 4:** 시험 PASS · `node tools/site/build.js` → `about/dex/` 폴더 수 = dex.json 원소 수.
- [ ] **Step 5:** 커밋 (생성 페이지 포함).

### Task 5: 도감 목록 페이지

**Files:**
- Create: `about/dex/index.html`, `about/js/dex.js`

**Interfaces:**
- Consumes: `/about/data/dex.json` (Task 2) · `/about/dex/<id>/` (Task 4).
- Produces: 초상화 그리드 (카드 = `<a href="/about/dex/<id>/">`) · 필터 칩 등급 4 + 「전체」 · 역할 칩 (dex.json 의 role 값으로 자동) · 이름 검색 (부분 일치 · 공백 무시) · 결과 0개면 「그런 지후는 없다」 · 카드 호버 / 포커스 때 `--jc` 빛 (`opacity` 만 애니메이션) · 필터 상태는 주소 `?r=legend&q=화염` 에 남긴다 (공유용).

- [ ] **Step 1:** 페이지 · 스크립트 작성 (JS 가 안 뜨면 `<noscript>` 안내 + 「전체 목록」 링크는 `dex.json` 대신 상세 페이지들로 가는 정적 목록을 `build.js` 가 `<noscript>` 안에 넣는다).
- [ ] **Step 2:** `node tools/site/smoke.js /about/dex/` (Task 7 에서 만든다 — 이 Task 에서는 수동으로 브라우저 1번: 375px · 「화염」 검색 → 카드 1개 이상).
- [ ] **Step 3:** 커밋.

### Task 6: 홈 · 업데이트 소식

**Files:**
- Create: `about/index.html`, `about/js/home.js`, `about/news/index.html`, `about/js/news.js`

**Interfaces:**
- Consumes: dex.json · news.json · `window.SITE` (Task 3).
- 홈 섹션 (스펙 5.1 순서 그대로):
  1. 히어로: 검정 바탕 흰 글씨 `지후배틀 해라` · 버튼 「지금 플레이」 · 스크롤 표시.
  2. 지후 집결 (핀): dex.json 에서 전설 우선 24명 초상화가 흩어진 자리에서 가운데로 모임 (`ScrollTrigger` `pin: true` · `scrub` · 핀 길이 화면 높이 ×2 안팎).
  3. 특징 3~4개: 문구는 아래 초안 → **사용자 확인 후** 확정 (확인 전엔 초안으로 커밋하고 보고에 적는다).
  4. 도감 맛보기: 무작위 아닌 고정 6명 (전설 · 영웅에서 서사가 있는 지후 · 빌더 선택) → 「도감 전체 보기」.
  5. 최근 업데이트: news.json[0] 의 `vShow` · `date` · `title` · `hl` → 「업데이트 소식」.
  6. 마무리: 「지금 플레이」 + 디스코드 · Threads 링크 (주소는 게임 `index.html` 안에서 grep 해 같은 주소 · 없으면 버튼을 빼고 보고).
- 특징 문구 초안 (무뚝뚝 톤 · 빌더가 다듬어도 됨): 「지후 200명. 다 다르게 이상하다」 · 「놓고 기다리면 싸운다」 · 「라운드마다 토큰. 아끼면 이긴다」 · 「혼자 막는 디펜스, 같이 막는 협동」 — 숫자는 dex.json 길이에서.
- 소식: 목록 (버전 · 날짜 · 제목) → 누르면 펼침 (`hl` → 갈래별 `items` · 밸런스 줄은 지후 초상화 작게 + `이전 → 이후`) · 최신 1개는 펼친 채.
- `SITE.anim` 이 false 면 home.js 는 연출 없이 끝 (Review Focus 2 · 3).

- [ ] **Step 1:** 홈 작성 · **Step 2:** 소식 작성 · **Step 3:** 브라우저 1번 (375px · 홈 끝까지 스크롤 · 소식 펼치기) · **Step 4:** 커밋.

### Task 7: 스모크 시험 · 갱신 절차 · 머지

**Files:**
- Create: `tools/site/smoke.js`
- Modify: `CLAUDE.md` (「업데이트 때 할 일」 5번 앞에 한 줄 · 「이름 · 버전 · 구조」에 사이트 한 줄), `_config.yml` (바꿀 것 없음을 확인만)

**Interfaces:**
- `node tools/site/smoke.js [경로…]` (기본 `/about/` `/about/dex/` `/about/dex/fire/` `/about/news/`): `aiOpen({ size: '375x812' })` 로 저장소를 띄운 뒤 `location.href` 로 각 경로 → 결과 JSON 한 줄 `{ path, errors: [], overflow: scrollWidth > 375, ms }` · 하나라도 오류 · overflow 면 종료 코드 1.
- reduced-motion 한 번: CDP `Emulation.setEmulatedMedia` 로 `prefers-reduced-motion: reduce` → `/about/` 에서 `[data-rv]` 모든 요소의 `getComputedStyle(el).opacity === '1'`.

- [ ] **Step 1:** smoke.js 작성 → 실행 → 모두 통과 (실패하면 고치고 1번만 다시 · CLAUDE.md 14번).
- [ ] **Step 2:** CLAUDE.md 에 「지후 수치 · 설명 · 패치노트를 바꾼 업데이트는 `node tools/site/build.js` 후 `about/` 도 커밋」 · 「홍보 사이트 `about/` (설계 · 계획 문서 경로)」.
- [ ] **Step 3:** `node --test tools/site/test.js` 전체 PASS · `git status` 에 PNG · 임시 파일 없음.
- [ ] **Step 4:** 커밋 → `main` 에 머지 → `main` 으로 돌아온다 (푸시는 사용자 · 보고에 「main 이 origin 과 갈라져 있음 (앞 14 · 뒤 22) → 푸시 전 맞추기 필요」와 「sw.js 잠수함이 사이트 공개 전에 배포돼야 함」).
