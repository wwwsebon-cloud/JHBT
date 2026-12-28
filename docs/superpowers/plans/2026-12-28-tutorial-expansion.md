# 확장 튜토리얼 (랭크 3 · 4 · 5) — 작업 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 랭크 3 에 지후 랭크업과 필살기, 4 에 룬, 5 에 유물을 가르치고, 새 유저가 좋아하는 지후를 SS 까지 올릴 수 있음을 스스로 발견하게 한다.

**Architecture:** 첫 튜토리얼의 안내 층 (`TG`) 안에 짧은 각본 세 개를 더하고 `xtNext()` 가 로비가 조용할 때 하나를 고른다. 재료는 랭크 보상에 섞어 준다. 랭크업 버튼은 빛나는 조각을 저절로 쓴다.

**Tech Stack:** `index.html` 한 파일 · 시험 `tools/aitest/ai.js`

**Spec:** `docs/superpowers/specs/2026-12-28-tutorial-expansion-design.md`

## Global Constraints
- 먼저 `2026-12-28-pull-economy.md` 의 Task 2 (`ecoOn` · `ecoFlip`) · 4 · 5 가 끝나 있어야 한다. 이 계획의 모든 변화는 `ecoOn()` 일 때만.
- `index.html` 은 파이썬 치환으로만 · 줄 중간 주석은 `/* */` 만 · 새 이름은 먼저 grep.
- 고르기 화면 · 「선물」 창 · 재료가 있다는 말 · 상황 설명 · 칭찬 · 「아무 곳이나 누르세요」 금지.
- 말은 스펙의 「대본」 을 한 글자도 고치지 않고 넣는다 (맞춤법이 틀린 것도 그대로). 기존 대사도 고치지 않는다.
- 실서버 시험 금지 (`?ai=1` 만). 폰 412×915 와 PC 1280×720 둘 다.

## Review Focus
1. 조각은 넉넉한데 골드가 모자란 지후 → 「랭크업 가능」 표시가 없다 (Task 1)
2. 빛나는 조각을 아껴 둔 유저 → 누르기 전에 몇 개 쓰는지 보인다 (Task 1)
3. 튜토리얼 도중 앱을 끄거나 건너뜀 → 재료를 두 번 받거나 잃지 않는다 (Task 2 · 4)
4. 화염 지후가 이미 SSS 인 유저 → 멈추지 않고 끝난다 (Task 4)
5. 랭크 4 에서 유물을 쓰던 새 계정 → 다시 잠기지 않는다 (Task 3)

## 파일
- Modify: `index.html`
- Create: `tools/aitest/xtut-test.js` — `node tools/aitest/xtut-test.js <glow|gift|lock|up|art|rune|old> [412x915|1280x720]`

---

### Task 1: 빛나는 조각까지 세는 랭크업

**Files:** `enhUp` 36790 · `enhGlow` 36808 · 36827 · 47700 · `u4nGauge` 47845 · 47853 · 48942 ~ 48992 · 거르기 `STT.up` 49639 근처 · 49641 · 50911

**Interfaces — Produces:** `enhPlan(id): null | { sh, gold, own, glow, ok }` — 다음 랭크에 드는 조각 · 골드, 그 지후 조각에서 쓸 수 `own`, 빛나는 조각에서 쓸 수 `glow`, 지금 누르면 되는지 `ok` (골드 포함). 최대 랭크 · 미보유는 null. **「랭크업 가능」을 보이는 모든 곳은 `ok` 만 본다.**

- [ ] **Step 1: 실패하는 시험 `glow`** (전설 A → A+ · 조각 10 · 골드 5,000)
```js
// 조각 0 · 빛 45 · 골드 45,000 → { own: 0, glow: 10, ok: true }
// 조각 4 · 빛 45           → { own: 4, glow: 6, ok: true }
// 조각 10 · 빛 45          → { own: 10, glow: 0, ok: true }
// 조각 0 · 빛 9            → ok: false
// 조각 0 · 빛 45 · 골드 4,999 → ok: false
// enhUp 세 번 → 랭크 4 (SS) · 빛 0 · 골드 0
// 영웅 지후에는 glowEpic 만 쓰임
```
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** `enhUp` 이 `enhPlan` 으로 검사하고 뺀다. 상세 화면의 게이지는 빛나는 조각을 더한 값으로 차고, `glow > 0` 이면 버튼 옆에 그 등급 빛나는 조각 그림과 수. 「빛나는 조각 넣기」 버튼은 없앤다.
- [ ] **Step 4:** 지후 목록 카드의 표시가 `ok` 와 같음 · 탭 빨간 점은 늘지 않음 · 폰 · PC 사진
- [ ] **Step 5:** PASS → 커밋

### Task 2: 재료

**Files:** `rkGift` 41320 근처 · `rkGive` 41326 · `ecoFlip`

**Interfaces — Produces:** `XG = { 2: [glowLegend 20, glowEpic 60], 3: [glowLegend 25, glowEpic 75, gold 45000] }` · `xgGive(upto: 2 | 3): boolean` — 안 준 몫만 주고 `profile.xg` (비트 1 = 랭크 2 몫, 2 = 랭크 3 몫) 에 적는다 · `xgOf(from, to): Reward[]` — 랭크업 화면에 보일 몫

- [ ] **Step 1: 실패하는 시험 `gift`**: 새 계정이 랭크 2 → 빛 전설 20 · 영웅 60, 랭크 3 → 합 45 · 135 · 골드 45,000 · 한 번에 1 → 3 도 같은 합 · 다시 불러도 0 · 켜질 때 랭크 2 이던 계정이 랭크 3 → 두 몫 다 · 켜질 때 랭크 8 이던 계정은 `rkGive` 로는 안 받고 `xgGive(3)` 로 전부 · 안 켜졌으면 0
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** 랭크업 보상 화면과 결과 칸에 다른 보상과 똑같이 섞여 보인다. 따로 붙는 글 없음. 하던 계정의 랭크 보상 길에는 넣지 않는다.
- [ ] **Step 4:** PASS · `rku-test.js gift` PASS → 커밋

### Task 3: 잠금과 유물 랭크

**Files:** `rkOpen` 40310 · `runeOpen` 40312 · `artOpen` 40790 과 유물 자물쇠 · `RKO_PLUS` 41481 · `enhUp` · 랭크업 칸 (47700 · 48943 · 48986)

**Interfaces — Produces:** `enhOpen(): boolean` · `artRank(): 3 | 4 | 5` · `profile.ar5: 0 | 1` (켜질 때 정함: 유물이 이미 열려 있었으면 0, 아니고 `ul === 0` 이면 1 · 켜진 뒤 만든 계정은 1)

- [ ] **Step 1: 실패하는 시험 `lock`**: 새 계정 랭크 2 `enhOpen()` false 이고 `enhUp` 이 재료를 안 씀 · 랭크 3 true · 랭크 2 라도 이미 A+ 지후가 있으면 true · 하던 계정 (`ul` 1) 은 늘 true · 새 계정 유물: 랭크 4 false, 5 true · 룬 · 이벤트: 랭크 4 true · 켜질 때 랭크 4 이던 새 계정은 유물 그대로 true · 테스터는 모두 true
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** 유물이 `runeOpen()` 을 빌려 쓰는 곳을 grep 해서 `artOk()` 로 나눈다. 해금 장면의 유물 칸은 5 로, 룬 · 이벤트는 4 그대로. 랭크업 칸 자물쇠 글 `랭크 3`.
- [ ] **Step 4:** PASS · `rku-test.js gate` · `rune-test.js ui` PASS → 커밋

### Task 4: 짧은 튜토리얼 틀과 랭크 3

**Files:** 튜토리얼 닫힘 안 (47439 ~ 47540 · `guide` 옆) · `showRankUp` 이 끝나는 곳 · `obStep` 36429 · `popCur` 36373

**Interfaces — Produces:**
- `profile.xt: { up?: 1 | 2, art?: 1 | 2, rune?: 1 | 2 }` — 1 = 시작함 (재료 줌), 2 = 끝남 · 건너뜀
- `xtNext(): '' | 'up' | 'rune' | 'art'` — 지금 나올 것. 랭크 3 / 4 / 5 이상이고 2 가 아닌 첫째. `art` 는 유물이 하나도 없을 때만, `rune` 은 룬이 하나도 없을 때만 (새 계정은 늘)
- `xtTick()` — 로비가 조용하면 `TUT.short(xtNext())`. 접속 한 번에 하나 (랭크업으로 새로 열린 것은 바로)
- `TUT.short(k): Promise<void>`

- [x] **Step 1: 대본** — 사용자가 줌 (스펙 「대본」).
- [ ] **Step 2: 실패하는 시험 `up`** (진짜 누르기 `g.tap` · 두 크기): 랭크 3 이 되고 장면이 닫힌 뒤 저절로 시작 · 지후 탭 → 화염 지후 → 랭크업 차례로 구멍 자리가 누를 버튼과 겹침 · 화염 지후 A+ · 연습 전투에서 필살기 카드를 눌러야만 나아감 · 지와와 백작이 분노 모습으로 바뀌고 필살기에 쓰러짐 · 전투가 트로피 · 전적 · 퀘스트 · 도감 · 시즌 패스를 바꾸지 않음 · 끝나면 지후 목록이 보임 · 빛 전설 45 · 영웅 135 · 골드 45,000 이 **그대로 남아 있음** · 전설 지후 카드에 랭크업 표시 · 이어서 `enhUp` 세 번으로 SS
- [ ] **Step 3: 실패하는 시험 `old`**: 하던 랭크 8 계정이 켜자마자가 아니라 오늘 도착 창이 닫힌 뒤 시작, 재료가 그때 들어옴 · 화염 A+ 이상 → 랭크업 누르기를 건너뛰고 연습 전투로 · 건너뛰기 → 재료 받음, 다시 안 나옴 · 도중에 새로고침 → 처음부터 다시, 재료는 그대로 · 유물과 룬을 가진 계정은 `up` 다음이 `''` · `obNew` 가 남아 있으면 기다림
- [ ] **Step 4:** 둘 다 FAIL 확인
- [ ] **Step 5: 구현.** `up` 시작 때 `xgGive(3)` 와 연습 재료 (화염 지후 조각이 300 이 되게 · 골드 +5,000) 를 주고 `xt.up = 1`. 튜토리얼이 지나는 버튼에 `tut-hot`. `xtTick` 은 `popCur()` · 랭크 장면 · 정산 · 전투 · 다른 창이 없을 때만.
- [ ] **Step 6:** PASS · `tut-test.js 412x915` 와 `1280x720` PASS → 커밋

### Task 5: 랭크 4 룬 · 랭크 5 유물

**Files:** `artOpen` 40790 · `artDig` 40838 · `runeGaOpen` 40446 · `runePgOpen` 40502 · Task 4 의 각본 자리

**Interfaces — Consumes:** `TUT.short`, `xtNext`, `profile.xt`

- [ ] **Step 1: 실패하는 시험 `art` · `rune`** (두 크기): 유물 — 곡괭이 3개 받음, 한 번 발굴한 뒤 유물 1 · 곡괭이 2 남음 · 룬 — 별쪼가리가 한 번 부를 만큼은 있음, 부른 뒤 룬 1 = 전설이고 고유 능력 줄이 있으며 그 지후를 가지고 있음, 판에 끼워짐 · 둘 다 끝나면 `xt` 2 · 건너뛰어도 곡괭이 3 · 별쪼가리는 받음
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3: 구현.** 룬은 전설 · 고유 능력 줄 고정이고 나머지는 원래 추첨 (`er('rune:…')`). 재료는 `xt` 가 1 이 될 때 한 번.
- [ ] **Step 4:** PASS → 커밋

### Task 6: 마무리

- [ ] **Step 1:** `xtut-test.js` 일곱 갈래 · `eco-test.js` 여덟 갈래 · `rku-test.js show` · 첫 로딩 · 주석 검사 (동시에 5개까지)
- [ ] **Step 2:** 새 계정으로 처음부터 랭크 5 까지 두 크기로 한 번씩 지나가며 사진을 직접 본다
- [ ] **Step 3:** 패치노트 · `docs/portrait/065-tutorial.md` 에 짧은 튜토리얼 칸 · `CLAUDE.md` 에 `enhPlan` · `xtNext` 규칙 → 커밋 · main 머지
- [ ] **Step 4:** 푸시는 사용자에게 묻는다 (2026-12-31 안에)
