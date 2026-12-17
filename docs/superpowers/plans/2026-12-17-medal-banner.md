# 훈장 · 프로필 배너 · 지후 이벤트 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 새 재화 훈장 (매일 훈장 퀘스트 · 훈장 상점) · 프로필 배너 (장착 · 4곳 표시 · 남에게 보임) · 지후 이벤트 「암살해라!」 「애도해라!」 · 봇 꾸미기를 R4.4 build 1 로 넣는다.

**Architecture:** 배너 그림은 생성기 (`tools/banner/gen.js`) 가 만든 `icons/bn/<id>.svg` (움직임) · `<id>-s.svg` (멈춤) 파일을 `<img>` 로 쓴다. 게임 코드는 `index.html` 한 파일 — 데이터 표 (`BANNERS` · `MD_SHOP` · `MDQ` · `CQ_EV`) 와 엔진 함수를 `// ═════════ R4.4 훈장 · 배너` 구간 하나에 모으고, 화면은 ui5 템플릿 (`ui5Tpl` · `u5Extra`) 에 붙인다. 지후 이벤트는 표 하나로 도는 연쇄 퀘스트 엔진 (`CQ`) 이다.

**Tech Stack:** 단일 `index.html` (바닐라 JS · 빌드 없음) · Node 시험 (`tools/aitest/ai.js` 헤드리스 크롬 `?ai=1`) · Firestore 규칙 · 파이썬 치환 스크립트.

**Spec:** `docs/superpowers/specs/2026-12-17-medal-banner-design.md` (브랜치 `feat/medal-banner`)

## Global Constraints
- 모든 대답 · 주석 · 커밋 · 패치노트는 한국어 (CLAUDE.md 첫 줄).
- `index.html` 은 **파이썬 치환으로만** (`open(P, encoding='utf-8', newline='')` · `s.count(old) == cnt` 를 모두 확인한 뒤 쓴다) · Edit 도구 금지.
- 줄 중간 설명은 `/* … */` · 수정 뒤 `python tools/comment-check.py` 「의심 0줄」.
- 새 전역 이름은 먼저 grep (`md` · `bn` · `cq` 로 시작하는 기존 이름과 겹치지 않게).
- 날짜는 `todayKey()` · `stDay()` · 하루 처리는 `newDay(지난 날짜)` · `new Date()` 로 날짜 금지.
- 보상 · 소비 함수 맨 앞 `alWhy('…')` · 새 보상 받기 함수는 `u5GW` 목록 · 새 자동 팝업 금지.
- ui5 CSS 는 `/* u5-css-begin */` 안 · `.u4.u5 .u5-…` · 인라인 색 금지.
- 배너 id 는 `^[a-z0-9_]{1,8}$` · 테두리 id 8자 · 칭호 id `^[a-z0-9]{1,12}$`.
- 전투 코드에 `Math.random` · `Date.now` 금지 (봇 꾸미기는 `vuRng`) · 표시 연출만 `Math.random`.
- 이벤트 끝 `CQ_T1 = Date.parse('2026-12-30T00:00:00+09:00')`.
- 버전 `R4.4` build 1 · 패치노트 새 형식 · 압축 규칙 (CLAUDE.md 맨 위).
- 브라우저 시험은 짧게 · 같은 시험 2번 실패하면 생략하고 「확인 못 한 것」 에 적는다.
- 실서버 Firebase 에 쓰지 않는다 (`?ai=1` 프로필만).

## Review Focus
1. **날이 바뀔 때** (자정 넘겨 켜 둔 채 · 시간대 변경): 훈장 퀘스트 · 상점 하루 한도가 `stDay` 기준으로 한 번만 초기화 → Task 3 · 4 시험 `day rollover`.
2. **빠르게 두 번 누르기**: 받기 · 사기를 연달아 눌러도 한 번만 지급 · 훈장이 음수가 되지 않음 → Task 3 · 4 · 7 시험 `double take`.
3. **경쟁전 기록이 없는 계정** (`profile.comp` 없음 · peak 0): 상점이 깨지지 않고 아이언 배너만 살 수 있음 → Task 4 시험 `no comp`.
4. **모르는 배너 id** (예전 / 새 화면이 서로 다른 `bn` 을 받음 · 파일 없음): 배너 없이 기본 판 · 오류 없음 → Task 5 · 6 시험 `unknown bn`.
5. **이벤트가 끝난 뒤**: 더 세지 않고, 다 채운 미수령 보상은 우편으로 한 번만 → Task 7 시험 `after end`.

---

### Task 1: 배너 SVG 파일 생성기

**Files:**
- Create: `tools/banner/gen.js` (시안 생성기 `C:/Users/User/AppData/Local/Temp/claude/s/852684278064/scratchpad/banner/gen.js` + `part2.js` 의 배너 함수 · 캔버스 · 미리보기 부분은 버림)
- Create: `tools/banner/test.js`
- Create: `icons/bn/*.svg` (생성물 · 커밋)
- Modify: `sw.js` (CORE 갱신은 `python tools/sw_assets.py` · `CACHE` 끝 숫자 +1)

**Interfaces:**
- Produces: 파일 `icons/bn/<id>.svg` · 움직이는 배너는 `icons/bn/<id>-s.svg` 도. id 목록 (Task 2 `BANNERS` 와 같아야 함):
  정적 `deco frost ink doodle crest` · 움직임 `moon blaze circuit prism royal` · 티어 `t_iron t_brz t_slv t_gold t_plat t_dia t_ace t_mst t_gm t_chal` · 지후 `j_as j_lm` (쉴드 · 검 · 광폭화는 만들지 않음).
- 각 파일: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 160" preserveAspectRatio="xMidYMid slice">` + 그 배너 그림 + 쓰는 애니메이션 CSS 만 `<style>` 로 (`.bn` 접두 그대로). Google 글꼴 대신 텍스트는 `font-family="sans-serif"` 계열 (외부 요청 금지 · 낙서장 「VS」 「ㅋㅋㅋ」 는 path 로 바꾸거나 시스템 손글씨 대체 글꼴).

- [ ] **Step 1: 시험 작성** `tools/banner/test.js` — 모든 id 에 파일이 있음 · 모든 파일에 `http` 가 없음 (외부 요청 0) · `-s.svg` 에 `animation` 이 없음 · 움직이는 배너 (moon · blaze · circuit · prism · royal · 티어 · 지후) 본 파일에 `@keyframes` 가 있음 · 파일마다 60KB 이하 (쉴드처럼 큰 것은 경로를 줄인다).
- [ ] **Step 2: 실행해 실패 확인** `node tools/banner/test.js` → `FAIL 파일 없음`.
- [ ] **Step 3: `tools/banner/gen.js` 작성** — 시안 함수를 그대로 옮기고 `write(id, svgInner, css)` 로 파일 두 개 (`-s` 는 CSS 를 `.bn *{animation:none}` 만). 티어 · 지후 id 는 위 줄임 id 로.
- [ ] **Step 4: 실행 · 시험 통과** `node tools/banner/gen.js && node tools/banner/test.js` → 모두 PASS.
- [ ] **Step 5: 오프라인 목록** `python tools/sw_assets.py` → `sw.js` `CACHE` +1.
- [ ] **Step 6: 커밋** `git add tools/banner icons/bn sw.js && git commit -m "R4.4: 배너 그림 파일 (icons/bn) 과 생성기"`

### Task 2: 데이터 표 · 프로필 칸 · 시험 틀

**Files:**
- Modify: `index.html` (`// ═════════ R4.4 훈장 · 배너` 구간을 `FRAMES` 뒤 · `let profile = loadProfile()` 앞에 · `normProfile` · `U5_ICONS` · `U5_NMI`)
- Create: `tools/aitest/medal-test.js` (모드 `engine | shop | banner | cq | bot | ui` · `rune-test.js` 틀 그대로 · `ok(c, m)` · 마지막에 `process.exit(fail ? 1 : 0)`)

**Interfaces:**
- Produces:
  - `BANNERS = { id: { n: '이름', k: 'st'|'mv'|'tier'|'jh', p: 값|0, t: 티어 묶음 index (tier 만), how: '얻는 곳' } }` — 값은 설계 §3 표 그대로 (정적 3000 · 움직임 8000 · 황금 12000 · 티어 600/1000/1500/2500/3500/5000/7000/9000/12000/15000 · 지후 0 + how `'암살해라!'` / `'애도해라!'`).
  - 프로필 칸 (normProfile 이 고침): `md` 정수 ≥0 · `mdq = { d: '', v: [0,0,0], g: [0,0,0] }` · `mdb = { d: '', n: {} }` · `bns = {}` (BANNERS 키만) · `bn = ''` (보유한 것만) · `cq = {}` (`{ i, v, g: [] }` · 모르는 이벤트 id 버림).
  - `bnHas(id) -> bool` · `bnSrc(id, still) -> 'icons/bn/<id>(-s).svg' | ''` (모르는 id · 빈 id 는 `''` · 정적 배너는 still 이어도 본 파일).
  - `U5_ICONS.medal` (임시 SVG · 금 메달 + 빨간 리본) · `U5_NMI` 에 `[/훈장/, 'medal']`.

- [ ] **Step 1: 시험** `medal-test.js engine` 에 `normProfile` 칸: `normProfile({}).md === 0` · `normProfile({ md: -5, bns: { nope: 1, deco: 1 }, bn: 'moon' })` → `md 0 · bns 에 deco 만 · bn ''` · `bnSrc('moon', true) === 'icons/bn/moon-s.svg'` · `bnSrc('deco', true) === 'icons/bn/deco.svg'` · `bnSrc('xx') === ''`.
- [ ] **Step 2: 실패 확인** `node tools/aitest/medal-test.js engine` → FAIL (`BANNERS is not defined`).
- [ ] **Step 3: 구현** (표 · 함수 · normProfile 줄 · 아이콘).
- [ ] **Step 4: 통과 확인** 같은 명령 → PASS · `python tools/comment-check.py` 의심 0 · 스크립트 문법 (`node --check`) · `node tools/aitest/ai.js` → `errors: []`.
- [ ] **Step 5: 커밋** `R4.4: 배너 · 훈장 데이터 표와 프로필 칸`

### Task 3: 훈장 재화 · 훈장 퀘스트

**Files:** Modify `index.html` (R4.4 구간 · `questAdd` · `newDay`) · Test `medal-test.js engine`

**Interfaces:**
- Consumes: Task 2 프로필 칸.
- Produces:
  - `MDQ = [{ k: 'games', t: '일반전 3판', need: 3, rw: 100 }, { k: 'wins', t: '일반전 2승', need: 2, rw: 200 }, { k: 'kills', t: '적 200마리 처치', need: 200, rw: 300 }]`
  - `mdGive(n, why) -> 새 보유` (alWhy · 획득 연출 · `save()`) · `mdSpend(n, why) -> bool` (모자라면 false · 음수 금지)
  - `mdqDay()` (오늘 날짜가 아니면 v · g 초기화) · `mdqAdd(k, n)` (`questAdd` 맨 앞에서 부름 · games / wins / kills 만) · `mdqTake(i) -> 받은 훈장 | 0` (덜 찼거나 받았으면 0) · `mdqReadyN() -> 받을 수 있는 칸 수`
  - `newDay` 에서 `mdqDay()` · 받기 함수는 `u5GW` 목록에.

- [ ] **Step 1: 시험** — `mdqAdd('games',3); mdqTake(0) === 100; mdqTake(0) === 0` (double take) · `mdqTake(1) === 0` (덜 참) · `profile.mdq.d = '2000-1-1'; mdqDay(); profile.mdq.v` 모두 0 (day rollover) · `mdSpend(1e9) === false && profile.md >= 0`.
- [ ] **Step 2: 실패 확인** → FAIL.
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과 · 주석 · 문법 확인.**
- [ ] **Step 5: 커밋** `R4.4: 훈장 · 훈장 퀘스트`

### Task 4: 훈장 상점

**Files:** Modify `index.html` (R4.4 구간 · `u3Shop` 분류 · ui5 상점 템플릿 · `/* u5-css-begin */`) · Test `medal-test.js shop` · `ui`

**Interfaces:**
- Consumes: `mdSpend` · `BANNERS` · `compTierInfo` · `COMP_GROUPS`.
- Produces:
  - `MD_SHOP` = 배너 (BANNERS 의 st · mv · tier 를 자동으로) + 재화 · 아이템 줄 `{ id, n, p, lim (하루), give() }` — `dia100` 800 / 3 · `gold5k` 400 / 3 · `kit` 300 / 2 (임테기) · `pick` 300 / 2 (곡괭이) · `tix` 300 / 2 (아케이드 티켓) · `rune1` 1000 / 1 (룬 우편 종류 `runeSh`) · `kbox` 1500 / 1 (열쇠 상자). 지급은 코드의 기존 지급 함수를 따른다.
  - `mdPeak() -> 티어 묶음 index` = `COMP_GROUPS.indexOf(compTierInfo(profile.comp && profile.comp.peak || 0).group)` (없으면 0).
  - `mdBuy(id) -> { ok, why }` — why: `'own'` 이미 보유 · `'tier'` 최고 티어 부족 · `'lim'` 오늘 한도 · `'md'` 훈장 부족 · 성공 시 `questAdd('shopBuy')`.
  - 상점 분류 `medal` (「훈장 상점」 · `MEDAL`) · 맨 위 띠 = 훈장 퀘스트 3칸 (받기 버튼 `mdqTake`) + 보유 훈장 · 칸: 배너 (미리보기 `<img src=bnSrc(id)>` 5:1 · 티어 자물쇠 + 「최고 티어 ○○ 필요」) · 재화 · 아이템 (남은 횟수).

- [ ] **Step 1: 시험 (shop)** — `profile.md = 1e5; profile.comp = { peak: <다이아 점수> }`: `mdBuy('t_dia').ok` · `mdBuy('t_ace').why === 'tier'` · `mdBuy('t_dia').why === 'own'` · `mdBuy('dia100')` 세 번 ok · 네 번째 `'lim'` · `profile.mdb.d = '2000-1-1'` 뒤 다시 ok (day rollover) · `profile.md = 0; mdBuy('deco').why === 'md'` · `delete profile.comp; mdPeak() === 0 && mdBuy('t_iron')` 가 tier 로 막히지 않음 (no comp).
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현 (엔진 → 화면).**
- [ ] **Step 4: 통과** · `ui` 모드: 상점 → 훈장 상점 탭 스크린샷 1장 (scratchpad) · 콘솔 오류 0.
- [ ] **Step 5: 커밋** `R4.4: 훈장 상점`

### Task 5: 배너 장착 · 표시 4곳

**Files:** Modify `index.html` (프로필 창 `ov:profile` 탭 · `.u5-pf` · ui5 랭킹 줄 · `u2UserInfo` / `upfVals` · VS 인트로 `#intro.tli` · CSS) · Test `medal-test.js banner` · `ui`

**Interfaces:**
- Consumes: `bnHas` · `bnSrc` · `BANNERS`.
- Produces:
  - `bnEquip(id) -> bool` (보유 · 빈 id 만 · `save()` · 서버 순위 갱신 `lbPush` 예약)
  - `bnHtml(id, o = { still, cls }) -> string` — `<img class="bnimg …" src alt="" loading="lazy" decoding="async">` · id 가 없거나 모르면 `''`.
  - 저사양 판정 `bnStill()` (기존 그래픽 저사양 설정 값을 찾아 씀 · 없으면 `false`) → true 면 어디서나 `-s`.
  - 랭킹: 줄마다 `data-bn` · `IntersectionObserver` 하나가 보이는 줄만 움직임 파일로 바꿈 (안 보이면 `-s`).
  - 프로필 창 「배너」 탭: 보유 · 미보유 (how) · 누르면 `bnEquip`.
- 레이아웃은 시안 그대로 (로비 줄 배경 + 밝은 테두리 · 트로피 칸 `rgba(22,26,36,.58)` · 랭킹 이름 칸은 글자 길이만큼 · VS 인트로는 각 절반 바탕에 `object-fit: cover` · 그 위 기존 글씨).

- [ ] **Step 1: 시험 (banner)** — `bnEquip('moon') === false` (미보유) · 보유 뒤 true · `bnHtml('zz') === ''` (unknown bn) · `bnHtml('moon', { still: true })` 에 `moon-s.svg`.
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과** · `ui`: 로비 (배너 장착) · 랭킹 · VS 인트로 스크린샷 각 1장 · `?bench=50` 로 FPS 한 번 (배너가 전장에 영향 없는지).
- [ ] **Step 5: 커밋** `R4.4: 프로필 배너 장착 · 로비 · 랭킹 · 프로필 창 · VS 인트로`

### Task 6: 남의 배너 · 서버 규칙

**Files:** Modify `index.html` (`lbPush` · `pubPush` · 순위 읽기 · `S.pf` 세 곳 · `fmX` pf · `netClean`) · Modify `firestore.rules` (`r2lb` · `r2pub` 의 `hasOnly` 와 `bn` 검사) · Modify `tools/rules-test.js` (bn 칸: 새로 쓰기 · 있는 문서 고치기 둘 다) · Test `medal-test.js banner`

**Interfaces:**
- Produces: 순위 문서 `bn` (빈 문자열 허용 · `^[a-z0-9_]{0,8}$`) · `FB.noBn` (게시 전 permission-denied 면 빼고 다시 올림 · 기존 `FB.noXx` 패턴) · `S.pf[side].bn` (받은 값은 `hasKey(BANNERS, v) ? v : ''`).

- [ ] **Step 1: 시험** — 순위 올림 데이터 만드는 함수 결과에 `bn` 이 있음 · `FB.noBn = true` 면 없음 · 받은 pf `{ bn: '<script>' }` → `''` (unknown bn).
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현** (코드 · 규칙 · rules-test).
- [ ] **Step 4: 통과** · `node tools/rules-test.js` (서비스 계정 키가 없어 못 돌리면 「확인 못 한 것」) · 대답에 **규칙 게시 필요**.
- [ ] **Step 5: 커밋** `R4.4: 남의 배너 (순위 · 프로필 창 · 친선전) · 규칙`

### Task 7: 지후 이벤트 엔진 · 세는 훅 · 칭호 · 테두리

**Files:** Modify `index.html` (R4.4 구간 · `dealDamage` 처치 줄 · 피해 줄 · 암살 `tick` / 첫 공격 줄 (`nextHitPct` 소비 `pct` 줄) · `slModeGo` · 배치 단계 솔렘라멘트 모드 버튼 · 모집 결과 (`grantChar` 를 부르는 모집 경로) · `TITLES` · `FRAMES` · 우편) · Test `medal-test.js cq`

**Interfaces:**
- Consumes: `mdGive` · `titleGive` · 테두리 지급 (기존 방식) · `BANNERS` · `ttOn` 같은 조건식.
- Produces:
  - `CQ_EV = [{ id: 'as1', n: '암살해라!', c: 'assassin', steps: [ {k:'own'}→md 100, {k:'amb', need:15}→dia 300, {k:'rk', need:3}→title 'asking', {k:'pull', need:15}→frame 'asx', {k:'kill', need:50}→bn 'j_as' ] }, { id: 'lm1', n: '애도해라!', c: 'lament', steps: [ {k:'mode', need:10}→md 100, {k:'kill', need:20}→dia 300, {k:'rk', need:2}→title 'lament', {k:'dmg', need:300000}→frame 'lmx', {k:'kill', need:100}→bn 'j_lm' ] }]` · `CQ_T0` 패치 날 · `CQ_T1` (Global Constraints).
  - `cqLive() -> bool` (`tNow()` 이 T0~T1) · `cqAdd(c, k, n)` (그 지후 이벤트의 **지금 단계** k 가 같을 때만 · 끝났으면 무시) · `cqCheck()` (own · rk 상태 단계 · 3초마다 `titleCheck` 옆) · `cqTake(id) -> bool` (다 찬 지금 단계 보상 · 다음 단계로 · double take 막음) · `cqEnd()` (끝난 뒤 첫 실행: 다 찬 미수령 보상을 우편 한 번 · 플래그 `profile.cq._end`).
  - 세는 조건 `cqOn(side) = ttOn(side, false) && !isDf() && !(S.net && !S.net.ranked && S.net.fm)` (친선전 제외 · 코드의 친선전 판정 이름은 확인) .
  - 훅: 처치 `cqAdd(src.id, 'kill', 1)` · 암살 은신 처치 (첫 공격 1100% 를 쓴 타격이나 `src.st.stealth > 0` 일 때 처치) `cqAdd('assassin', 'amb', 1)` · 피해 `cqAdd('lament', 'dmg', 실제 깎인 체력)` · 모드 `cqAdd('lament', 'mode', 1)` (배치 버튼 · `slModeGo`) · 모집에서 암살 지후 `cqAdd('assassin', 'pull', 1)` (열쇠 상자 · 우편 제외).
  - `TITLES` += `{ id: 'asking', n: '암살왕', d: '암살해라! 3단계' }` · `{ id: 'lament', n: '라멘트', d: '애도해라! 3단계' }` · `FRAMES` += `asx` 「그림자 일격」 · `lmx` 「흑백의 애도」 (`kind: 'ev'` · orn = 시안 `Frames.dc.html` 의 SVG · 움직임 CSS `.pfw-asx` · `.pfw-lmx` · 업적 목록 제외).

- [ ] **Step 1: 시험 (cq)** — 시계를 이벤트 안으로: `cqAdd('assassin','kill',99)` 는 1단계라 무시 · 암살 지후 보유 → `cqCheck()` → `cqTake('as1')` 훈장 +100 · 두 번째 `cqTake` false (double take) · 단계 2 에서 `cqAdd('assassin','amb',15)` → `cqTake` 다이아 +300 · 헤드리스 전투 (`?bench=` 아님 · 시드 고정 · 내 덱에 암살 지후) 한 판 뒤 `profile.cq.as1.v` 가 늘었는지 (실제 훅) · 시계를 `CQ_T1` 뒤로: `cqAdd` 무시 · 다 찬 단계 하나 두고 `cqEnd()` 두 번 → 우편 1통 (after end).
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과** · 헤드리스 전투 100판 오류 0 (`tools/tierlist/run.js` 고정 시드 · 전과 결과가 같아야 함 = 훅이 전투를 바꾸지 않음).
- [ ] **Step 5: 커밋** `R4.4: 지후 이벤트 엔진 (암살해라! · 애도해라!) · 칭호 · 특별 테두리`

### Task 8: 지후 이벤트 화면

**Files:** Modify `index.html` (`evhList` · `evtReady` · `evhDraw` 의 페이지 분기 · CSS) · Test `medal-test.js ui`

**Interfaces:**
- Consumes: `CQ_EV` · `cqTake` · `bnHtml`.
- Produces: 이벤트 창 줄 `['cq_as1', '암살해라!', 'ASSASSIN', 'D-n', 받을 수 있음, 아이콘, '#fe01aa']` · `['cq_lm1', '애도해라!', 'LAMENT', …, '#737782']` (이벤트 동안만) · 페이지 = 위 지후 배너 (`bnHtml('j_as')`) · 5단계 목록 (지난 ✔ · 지금 = 진행 막대 + 받기 · 다음 = 「???」) · 보상 칸 (훈장 · ◆ · 칭호 글씨 · 테두리 미리보기 `pfHtml` · 배너 미리보기) · 남은 기간.

- [ ] **Step 1: 시험 (ui)** — `evOpen('cq_as1')` 뒤 단계 5칸 · 3~5단계 「???」 · 받기 버튼 `g.tap` 으로 진짜 눌러 훈장이 늘어남 · 스크린샷 1장.
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과 · 오류 0.**
- [ ] **Step 5: 커밋** `R4.4: 지후 이벤트 화면`

### Task 9: 봇 꾸미기

**Files:** Modify `index.html` (`botFrame` 옆 · `newMatch` 봇 `S.pf.e` · `vuSet` · 3:3 봇 칸 `o[k]`) · Test `medal-test.js bot`

**Interfaces:**
- Consumes: `FRAMES` · `AVATARS` · `TITLES` · `SKINS` · `BANNERS` · `vuRng` · `cqLive`.
- Produces: `botLook(lv, seed, o = { deck, tier }) -> { fr, ph, ti, bn }` — 같은 (lv, seed) 면 늘 같은 값 · 비율은 설계 §6-1 (사진 지후 45 · 아바타 40 · 스킨 15 · 한정 · 이벤트 아바타 10 · 칭호 60% · 겨울 테두리 8% · 이벤트 특별 테두리 · 칭호는 `cqLive()` 동안만 · 배너는 레벨 · 실력으로 없음 → 정적 → 움직임 · 경쟁전 봇은 `o.tier` 까지 티어 배너) · **제외 집합 `BOT_NO`** = 칭호 / 아바타 `gm · tester · official · vip · supporter · patron` 계열과 전투력 1~3위 (`rank` 있는 아바타).

- [ ] **Step 1: 시험 (bot)** — 같은 인자 두 번 같은 값 · 1000개 뽑아 `BOT_NO` 0개 · 모든 fr/ph/ti/bn 이 각 표에 있음 · 레벨 1 은 배너 거의 없음 (<10%) · 레벨 60 은 배너 대부분 (>70%) · 전투 난수 영향 없음 (botLook 앞뒤 `rng()` 값 비교).
- [ ] **Step 2: 실패 확인.**
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과** · VS 인트로 스크린샷 1장 (봇 쪽 배너 · 테두리).
- [ ] **Step 5: 커밋** `R4.4: 봇 꾸미기 (테두리 · 한정 사진 · 칭호 · 배너)`

### Task 10: 패치 마무리

**Files:** Modify `index.html` (`jihoo-version` R4.4 · `jihoo-build` 1 · `PATCH_NOTES` 맨 위 새 항목) · `CLAUDE.md` (버전 · 「최근 변경」 R4.4 · R4.3 만 남기고 R4.2 는 `docs/CLAUDE-history-2.md` 로) · `about/` (`node tools/site/build.js`)

- [ ] **Step 1: 패치노트** (새 형식 · 한 줄 14자 안팎 · 하루 10줄 안팎): hl 「훈장 · 훈장 상점」 「프로필 배너」 「암살해라! · 애도해라!」 · event 2줄 · system 「새 재화 훈장」 「훈장 상점」 「프로필 배너」 「봇 꾸미기」 · 게임 안 패치노트 화면으로 한 번 본다.
- [ ] **Step 2: 검사** `python tools/comment-check.py` · 스크립트 문법 · `node tools/aitest/ai.js` (오류 0) · `node tools/aitest/medal-test.js engine && … shop && … cq && … bot` · `node tools/banner/test.js`.
- [ ] **Step 3: 사이트** `node tools/site/build.js` · `node --test tools/site/test.js`.
- [ ] **Step 4: 커밋 · main 머지 · main 으로 돌아옴** (푸시는 사용자 · 「ㅍ」).
- [ ] **Step 5: 보고** — 패치노트 문구 · 정한 것 · 확인 못 한 것 · **규칙 게시 필요** (`tools/rules-copy.bat` 또는 `node tools/rules-deploy.js`) · 인포그래픽은 오늘 마지막 업데이트 때.
