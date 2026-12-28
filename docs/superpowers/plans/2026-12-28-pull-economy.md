# 뽑기 값 인상과 보상 개편 — 작업 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 10회 모집을 ◆3,000 으로 올리고 지후를 키우는 재료를 늘린다. 시즌 패스는 시즌 6, 나머지는 2027-01-01 0시 (KST) 에 저절로 바뀐다.

**Architecture:** 새 값은 모두 `ecoOn()` 하나로 갈라진다. 날짜가 지나고 서버 시각이 맞춰지면 `ecoFlip()` 이 계정마다 한 번 실행되어 옛 랭크를 적고 소급 우편을 보낸 뒤 켠다. 시즌 패스만 시즌 번호로 갈라진다.

**Tech Stack:** `index.html` 한 파일 (빌드 없음) · 시험 `tools/aitest/ai.js` (헤드리스 · 실서버와 끊김)

**Spec:** `docs/superpowers/specs/2026-12-28-pull-economy-design.md`

## Global Constraints
- `index.html` 은 파이썬 치환으로만 고친다 (`newline=''` · 찾는 글 개수를 모두 확인한 뒤 쓴다). 줄 중간 주석은 `/* */` 만.
- 새 전역 이름은 먼저 grep. 새 CSS 이름도 grep. 새 UI 에 인라인 색 금지.
- 날짜는 `tNow()` · `stDay()` · `todayKey()` 만. `new Date()` 금지.
- 실서버에 접속하는 시험 금지. 시험은 `?ai=1` 만.
- 재화를 바꾸는 함수는 맨 앞에 `alWhy('이유')`. 다이아를 쓰면 `diaUse(n)`.
- 화면 글은 짧게. 설명 문장 · 칭찬 금지.
- 상점 가격 · 확률 · 업데이트 보상 · 패스 10회 모집권 3장 · 겨울 이벤트는 건드리지 않는다.
- 폰 세로 (`pt`) 와 PC (`pcw`) 를 둘 다 본다. 브라우저 시험은 실패하면 한 번만 다시.
- `firestore.rules` 는 바꾸지 않는다.

## Review Focus
1. 0시를 앱을 켠 채 넘긴 사람이 옛 값이 보이는 버튼을 누른다 → 돈이 나가지 않고 새 값으로 다시 그려진다 (Task 3)
2. 시계를 뒤로 돌린 기기 → 한 번 켜진 계정은 옛 값으로 돌아가지 않는다 (Task 2)
3. 옛 화면으로 시즌 6 패스를 이미 받은 사람 → 새 화면에서 빠진 전설조각을 받는다 (Task 1)
4. 랭크 보상 우편을 아직 안 받은 옛 계정 → 2배를 한 번만 받는다 (Task 5)
5. 옛 값과 새 값이 섞인 지후를 초기화 → 낸 만큼만 90% 돌려받는다 (Task 4)

## 파일
- Modify: `index.html`
- Create: `tools/aitest/eco-test.js` — `node tools/aitest/eco-test.js <pass|flip|pull|gold|rank|quest|ach|ui>` (갈래마다 독립 · `rku-test.js` 의 `ok()` · `PREP` 모양을 따른다)
- Modify: `tools/comment-check.py` — 업적 단계 검사 (Task 7)

---

### Task 1: 시즌 패스에 빛나는 전설조각 45개 (12-30 0시 전에 배포)

**Files:** `index.html` `SP_RW` · `spGet` · `spReady` · `spClaim` (37615 ~ 37636) · 패스 화면 `u5Sp` 48876 · 48860 · `ptSp` 48411 · 51037 ~ 51043

**Interfaces — Produces:**
- `spGlow(n: number): number` — 이번 시즌 n단계 (1~30) 의 전설조각 수. 시즌 6 미만은 0. 3의 배수 3~27 은 4, 30 은 9
- `spGlowDue(): number` — 받은 단계 (`p.cl`) 까지의 합 − 이미 준 수 (`p.gl`)
- `profile.sp.gl: number` — 이번 시즌에 준 전설조각. 시즌이 바뀌면 0

- [ ] **Step 1: 실패하는 시험 `pass`** — `ST.off` 로 시각을 옮긴다
```js
// 시즌 5 (2026-12-29 23:59 KST)
ok(sum30() === 0, '시즌 5 는 없음');
// 시즌 6 (2026-12-30 00:00 KST)
ok(sum30() === 45 && spGlow(3) === 4 && spGlow(4) === 0 && spGlow(30) === 9, '시즌 6 은 45');
// xp 4500 → spClaim(30): glowLegend +45 · pull10 +3 · legendRand +1, 다시 spClaim(30): +0
// 옛 화면이 받은 상태 { cl: 30, gl: undefined } → spReady() > 0, spClaim(30): glowLegend +45
// 시즌 7 로 넘기면 gl === 0
```
- [ ] **Step 2:** `node tools/aitest/eco-test.js pass` → FAIL (`spGlow is not defined`)
- [ ] **Step 3: 구현.** 지금 보상은 그대로 두고 전설조각을 따로 센다. `spClaim` 은 단계를 받은 뒤 `spGlowDue()` 만큼 한 번에 주고 돌려주는 값에 `g` 를 더한다. 새 단계가 없어도 `spGlowDue() > 0` 이면 받을 수 있고 `spReady()` 가 1 이상이다.
- [ ] **Step 4: 화면.** 패스의 해당 칸에 원래 보상 옆으로 전설조각 그림과 수 (4 · 9) 를 함께 보인다. 획득 연출에도 나온다. 폰 · PC 사진 한 장씩.
- [ ] **Step 5:** `eco-test.js pass` PASS · `node tools/aitest/ai.js` 오류 0 · `python tools/comment-check.py` 의심 0줄
- [ ] **Step 6:** 패치노트 한 줄 `시즌 패스에 빛나는 전설조각 45개` · build 올림 · 커밋 · main 머지 → **푸시 여부를 사용자에게 묻는다**

### Task 2: 날짜 스위치

**Files:** `index.html` `RKU_ON` 아래 (28640 근처) · `freshProfile` 29054 · `dayOpen` 51157

**Interfaces — Produces:**
- `ECO = { T: Date.parse('2027-01-01T00:00:00+09:00') }`
- `ecoOn(): boolean` — `profile.eco === 1`. **새 값을 쓰는 모든 곳은 이것만 본다**
- `ecoFlip(): boolean` — `ecoOn()` 이 아니고 `!stWait()` 이고 `tNow() >= ECO.T` 이면 한 번 실행하고 true. 순서: `profile.enhOld` 기록 → `ecoRankMail()` (Task 5 · 그 전에는 빈 함수) → `profile.eco = 1` → `save()`
- `profile.enhOld: { [id]: number }` — 켜질 때 랭크 2 이상인 지후의 랭크

- [ ] **Step 1: 실패하는 시험 `flip`**: 12-31 23:59:59 에 `ecoFlip() === false` · 0시에 true · 두 번째 false · `enhOld` 는 랭크 1 인 지후를 담지 않음 · 켜진 뒤 `ST.off` 를 하루 뒤로 돌려도 `ecoOn()` true · `stWait()` 가 참이면 false
- [ ] **Step 2:** 실행 → FAIL
- [ ] **Step 3: 구현.** `dayOpen()` (서버 기록과 맞춘 뒤) 과 로비 1초 틱에서 부른다. 로비 틱에서 켜졌으면 `u2Render()`. 경기 중에는 켜지 않는다.
- [ ] **Step 4:** PASS → 커밋

### Task 3: 모집 값 · Lite · 예고

**Files:** `CFG` 23019 · `pCost` 29013 · 35374 · 35417 ~ 35420 · 35478 · 35528 · 35708 · 47836 · 49709 ~ 49711 · 49933 · 51015 ~ 51017 · 21861 · 3735 · `buyPack` 39750 · 49959 · 50952 · `SUP_FAQ` · 도움말 · 팁

**Interfaces — Consumes:** `ecoOn`, `ecoFlip` · **Produces:** `pCost(n, nb, pu)` 가 모든 모집 값의 유일한 출처. `liteLeft(): 0 | 1`

| | 1회 | 10회 | 커스텀 1회 | 커스텀 5회 | 복귀 할인 |
|---|---|---|---|---|---|
| 옛 | 100 | 1,000 | 200 | 1,000 | 100 |
| 새 | 300 | 3,000 | 600 | 3,000 | 300 |

- [ ] **Step 1: 실패하는 시험 `pull`**: 위 표 열 칸을 `pCost` 로 · 복귀 중 10회 2,700 · 무료 10회는 여전히 0 · ◆2,999 로 10회 → 뽑히지 않고 다이아 그대로 · **0시가 지났는데 아직 안 켜진 상태에서 `pull(10)` → 뽑히지 않고 다이아 그대로, `ecoOn()` true** · Lite 두 번째 구매 거절, 다음 날 가능, 값 750 · 켜지기 전에는 Lite 여러 번 가능
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** `pull` · `buyPack` 맨 앞에서 `ecoFlip()` 이 true 면 토스트 `모집 비용이 바뀌었어요` 와 다시 그리기만 하고 끝낸다. 유료 모집은 1회 · 5회도 10회처럼 `stWait()` 이면 막는다. 화면의 값은 모두 `pCost` 에서 읽는다 (`CFG.PULL1` · `PULL10` 을 직접 읽는 곳을 없앤다). Lite 날짜는 `profile.liteD = todayKey()` · 산 날 버튼 `오늘 구매 완료`.
- [ ] **Step 4: 예고.** 켜지기 전 모집 화면 (폰 · PC) 에 한 줄 `1월 1일부터 10회 ◆3,000`. 켜지면 사라진다.
- [ ] **Step 5:** 시험 PASS · 옛 값이 글로 남은 곳 grep (`◆1,000` · `◆ 1,000` · `1,000개`) · 패치노트 기록은 고치지 않는다 → 커밋

### Task 4: 지후 랭크업 골드와 초기화권

**Files:** `enhCost` 36767 · `enhUp` 36790 · `rsBack` 36814 · `enhReset` 36819

**Interfaces — Produces:** `ENH_GOLD2 = [5000, 15000, 25000, 40000]` · `enhGold(lv: number, old?: boolean): number`

- [ ] **Step 1: 실패하는 시험 `gold`**: 켜기 전 전설 A→SS 골드 합 22,500 · 켠 뒤 모든 등급 45,000 · SSS 까지 85,000 · 조각 수 그대로 · 초기화 환급: 옛 값 SS → 20,250 · 새 값 SS → 40,500 · 옛 값 S 뒤 새 값 SS → `floor((2500 + 5000 + 25000) × 0.9)` = 29,250 · 초기화하면 `enhOld[id]` 가 없어지고 다시 SS 로 올린 뒤에는 40,500
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** `RK5.G` 는 고치지 않는다 (아주 옛 기록을 옮기는 `normProfile` 이 쓴다). `enhUp` · `enhReset` 맨 앞에 `ecoFlip()` — 이때 켜졌으면 값이 바뀐 것이니 다시 그리기만 하고 끝낸다.
- [ ] **Step 4:** PASS → 커밋

### Task 5: 계정 랭크업 다이아 2배와 소급 우편

**Files:** `rkGift` 41320 · `rkGive` 41326 · `rkBack` 41329 · 랭크 보상 화면 41546

**Interfaces — Produces:** `ecoRankMail(): number` — 보낸 다이아. 우편 id `eco-rank`

- [ ] **Step 1: 실패하는 시험 `rank`**: 켠 뒤 랭크 2 ◆1,000 · 3 ◆400 · 7 ◆1,000 · 10 ◆2,000 · 31 ◆1,000, 다이아 아닌 보상은 그대로 · 소급: `rkr` 10 → ◆3,750 · 20 → ◆8,750 · 1 → 우편 없음 · **`rkr == null` 인 옛 계정 → `eco-rank` 없음, `rk-back` 이 2배로 한 통** · `ecoFlip` 을 두 번 불러도 우편 한 통 · 새 계정이 켜진 뒤 랭크 3 → 합 ◆1,400
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** `rkGift` 가 `ecoOn()` 이면 다이아만 2배로 **새 객체**를 돌려준다 (표를 고치지 않는다). `rkBack` 맨 앞에 `ecoFlip()`. 우편 제목 `랭크 보상 추가`, 본문 `랭크업 보상이 2배가 됐어요.`. 큰 다이아 증가가 핵 흔적으로 적히지 않게 `alWhy` 를 먼저.
- [ ] **Step 4:** PASS · `node tools/aitest/rku-test.js gift` 와 `show` PASS → 커밋

### Task 6: 퀘스트와 업적 다이아

**Files:** `DAILY_QUESTS` 40850 · `questAdd` 40868 · `u5Qs` 49001 · `ptQs` 자리 48432 · `ACH` 37603 과 `a.dia` 를 읽는 곳 (37659 · 37670 · 37680 · 37685 · 50057) · `rewardsReady` 37652

**Interfaces — Produces:**
- `dqList(): Quest[]` — `ecoOn()` 이면 `gacha` 자리에 `{ key: 'games5', label: '게임 5회 플레이하기', goal: 5, points: 100 }`
- `GQ` 표 · `gqState(): { d, w, v, got }` (`profile.gq`) · `gqAdd(key, n)` · `gqReady(): number` · `gqClaim(k): boolean`
- `achDia(a): number`

| `GQ` 열쇠 | 글 | 세는 것 | 때 | 보상 |
|---|---|---|---|---|
| `c` | 게임 3회 플레이 | games 3 | 매일 | glowCommon 100 |
| `r` | 게임 1회 승리 | wins 1 | 매일 | glowRare 26 |
| `e` | 게임 10회 승리 | wins 10 | 매주 | glowEpic 70 |

주 번호 `Math.floor((stDay() + 3) / 7)` (월요일 0시에 바뀜).

업적 다이아 새 값: days 60 · wins 70 · kills 120 · dailyAll 150 · epic 120 · legend 200 · flawless 15 · dfWave 40.

- [ ] **Step 1: 실패하는 시험 `quest`**: 켜기 전 목록에 gacha · 켠 뒤 games5 이고 합계 600점 그대로 · 게임 5판으로 games 와 games5 둘 다 채워짐 · 뽑기 없이 하루 모두 완료 가능 · `GQ` 세 개를 채우고 받으면 +100 / +26 / +70, 두 번 받기 불가 · 일요일 → 월요일에 `e` 초기화, 월 → 화에는 유지 · 안 켜졌으면 `gqReady()` 0 · `achDia` 여덟 값과 켜기 전 값
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** `DAILY_QUESTS` · `a.dia` 를 직접 읽는 곳을 모두 새 함수로 바꾼다. 받을 것이 있으면 퀘스트 빨간 점에 포함.
- [ ] **Step 4: 화면.** 일일 퀘스트 탭 아래에 `빛나는 조각` 묶음 세 줄 (진행 · 조각 그림과 수 · 받기). 폰 · PC 사진 한 장씩.
- [ ] **Step 5:** PASS · `node tools/aitest/rich-test.js menu 390x810` PASS → 커밋

### Task 7: 칭호 · 이미지 · 테두리 조각

**Files:** `FRAMES` 아래에 표 · `pfrOf` 49072 와 그 화면 49087 ~ 49118 · `rewardsReady` 37652 · `tools/comment-check.py`

**Interfaces — Produces:**
- `ACG = { legend: { t, a, f }, epic, rare, common, none }` — 스펙 9번 목록의 id. `t` 칭호 · `a` 칭호와 짝이 아닌 이미지 · `f` 테두리
- `ACG_N = { legend: 10, epic: 30, rare: 80, common: 300 }`
- `agKey(kind: 'ti'|'av'|'fr', id): string` — 짝이 있는 이미지는 칭호의 열쇠
- `agTier(key): 'legend'|'epic'|'rare'|'common'|''`
- `agReady(): string[]` — 가졌고 안 받은 열쇠 · `agClaimAll(): { legend, epic, rare, common }` — 준 조각 수
- `profile.ag: string[]` — 받은 열쇠

- [ ] **Step 1: 실패하는 시험 `ach`**: 칭호 58 · 이미지 25 · 테두리 46 이 저마다 `ACG` 의 한 칸에만 있음 · 개수 12 / 31 / 34 / 23 · 홀인원 칭호와 이미지의 열쇠가 같음 · 홀인원과 입문자를 가진 계정 `agClaimAll()` → 전설 10 · 일반 300, 두 번째는 모두 0 · 안 켜졌으면 `agReady()` 빈 목록 · 전투력 1위 이미지는 `''`
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** 테두리는 이미 받은 것 (`frameState` 가 `own` · `eq`) 만 가진 것으로 본다.
- [ ] **Step 4: 화면.** 프로필의 고른 칸 옆에 조각 그림과 수, 받았으면 `받음`. 받을 것이 하나라도 있으면 `모두 받기` 버튼 하나. 폰 · PC 사진 한 장씩.
- [ ] **Step 5: 검사기.** `comment-check.py` 가 `TITLES` · `AVATARS` (짝 없는 것) · `FRAMES` 의 id 중 `ACG` 에 없는 것을 찾으면 실패하게 한다.
- [ ] **Step 6:** PASS → 커밋

### Task 8: 마무리와 배포 (12-31 안에)

- [ ] **Step 1:** `eco-test.js` 여덟 갈래를 동시에 5개까지 · `rku-test.js table draw gift gate show` · `pt-test.js all` · `pcw-test.js home units shop` · `ai.js` 첫 로딩
- [ ] **Step 2:** `ui` 갈래: 같은 계정을 12-31 과 1-1 로 열어 모집 · 상점 · 퀘스트 · 프로필 · 랭크 보상 사진을 폰 · PC 로 찍어 직접 본다
- [ ] **Step 3:** 패치노트 (오른 값도 `이전 → 이후` 로) · `CLAUDE.md` 에 `ecoOn()` · `ACG` 규칙 · 신규 업적 체크 · `node tools/site/build.js` → 커밋 · main 머지
- [ ] **Step 4:** 사용자에게 보여 주고 확인받을 것: 푸시 · 디스코드 추가 공지 (커스텀 픽업 값 · 일일 퀘스트 교체) 초안
