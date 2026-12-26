# 랭크 해금과 랭크업 보상 (1부: 규칙) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 새 계정은 랭크가 오를 때마다 역할군 하나씩 새 지후가 모집에 나오고, 랭크 2~30 의 보상을 한 번씩 받는다. 튜토리얼 10회 모집은 좋은 지후 + 슬롯머신으로 바꾼다.

**Architecture:** 지후마다 열리는 랭크를 `ulRank(id)` 하나가 정하고, 추첨 · 선택권 · 상점은 모두 `ulPool(등급)` 에서 뽑는다. 보상은 표 `RKU.RW` 하나를 `addXp` (지급) · 랭크업 창 · 기존 유저 우편이 같이 쓴다. 전체는 스위치 `RKU_GO` 뒤에 있고, 튜토리얼 모집 (Task 1) 만 스위치와 상관없이 바로 나간다.

**Tech Stack:** `index.html` 하나 (빌드 없음 · 바닐라 JS) · 시험은 `tools/aitest/ai.js` (헤드리스 크롬 · `?ai=1`)

**Spec:** `docs/superpowers/specs/2026-12-26-rank-unlock-design.md`

**2부 (이 계획에 없음):** 랭크 보상 길 창 · 랭크업 장면과 해금 장면 (스펙 6) · 해금 픽업 배너 그림 · 테두리 4종과 칭호 그림. 폰 · PC 시안을 사용자가 확정한 뒤 따로 쓴다. 스위치는 2부 끝에 켠다.

## Global Constraints

- `index.html` 은 줄바꿈이 섞여 있다 → 파이썬 `open(P, encoding='utf-8', newline='')` 치환으로만 고친다 (치환마다 개수 확인).
- 줄 중간 설명은 `/* … */` 만. 고친 뒤 `python tools/comment-check.py` → 「의심 0줄」, 큰 `<script>` 문법 검사.
- `normProfile` 이 보는 값 (`RKU` · `RKU_ON`) 은 `let profile = loadProfile()` 보다 앞에 둔다.
- 추첨은 지금 쓰는 `er('갈래')` 를 그대로 둔다 (갈래 이름 · 부르는 횟수를 바꾸지 않는다). 보상 함수 맨 앞에 `alWhy('…')`.
- 봇 난이도 · 매칭은 `rankOf` 를 쓰지 않는다. 해금만 `rankOf(profile.level)` 을 쓴다.
- `firestore.rules` 는 바꾸지 않는다. 실서버로 시험하지 않는다.
- 스위치가 꺼져 있으면 Task 1 말고는 게임이 지금과 똑같아야 한다.
- 화면 글에 설명 · 칭찬 · 조작 안내를 덧붙이지 않는다.
- 시험 묶음은 서로 독립이라 동시에 돌린다. 한 묶음은 1분 안. 실패하면 다시 하기는 한 번만.

## Review Focus

1. **스위치를 켜기 전에 만든 계정**: 꺼진 동안 새 칸을 적어 두면, 켜는 날 그 유저의 지후가 잠긴다. 꺼져 있을 때는 아무것도 적지 않는다 → Task 2
2. **새 기기에서 기존 계정으로 로그인**: 기기의 빈 기록은 잠김, 서버 기록은 열림이다. 서버 기록을 불러온 뒤에는 열려 있어야 한다 → Task 2
3. **지금 랭크 3 인 기존 유저**: 룬이 열리는 랭크가 3 → 4 로 바뀌어도 쓰던 룬 · 유물이 잠기지 않는다 → Task 5
4. **한 판에 랭크가 둘 오를 때**: 건너뛴 랭크의 선물도 받고, 같은 랭크를 두 번 주지 않는다 → Task 4
5. **낮은 랭크에서 이미 가진 잠긴 지후** (퀘스트의 선물 지후): 목록에 보이고 덱에 넣을 수 있다 → Task 3

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | `// ═════════ 랭크 해금` 구간 둘: 표와 스위치는 `normProfile` 앞, 함수는 `byRarity` 바로 뒤. 나머지는 부르는 곳만 고친다 |
| `tools/aitest/rku-test.js` | 새 시험 `<tut|table|draw|gift|gate|pick>` · 틀은 `rent-test.js` 와 같게 · `tut` 말고는 `aiOpen({ q: 'rku=1' })` |

---

### Task 1: 튜토리얼 10회 모집 (먼저 공개)

**Files:**
- Modify: `index.html` — `TUT_NOLEG` 자리 (튜토리얼 구간) · `TUT.pull` 의 `ids`
- Modify: `CLAUDE.md` — 「튜토리얼 첫 전설」 줄
- Create: `tools/aitest/rku-test.js`

**Interfaces:**
- Produces: `RKU.START` = 시작 24종 id 배열 (표 구간에 이 Task 에서 먼저 만든다) · `RKU.TRARE` = 튜토리얼 희귀 8종 id 배열

시작 24종: `gun combo rifle laser rush bbgun sniper vampire cactus tank water dryice` / `berserk atom whirl devour bullet holy raincloud soulsteal spider bat star lurker`
희귀 8종: `slime dice coin berserker radiation bow rain skul`

- [ ] **Step 1: 실패하는 시험 `tut`** — `TUT.wantPull = true; TUT.pull(true)` 를 300번 (`gpShow` 는 빈 함수로, `profile.owned` 는 매번 기본 지후만)

```js
ok(r.n === 10 && r.shape === '일반2 슬롯1 희귀4 영웅2 전설1', '구성');      // 300번 모두 같은 구성
ok(r.lastLegend, '전설은 마지막 카드 · TUT.legend 와 같음');
ok(r.dup === 0, '일반 말고는 한 판 안에서 겹치지 않음');
ok(r.legKinds === 12 && r.epicKinds === 12 && r.rareKinds === 8, '명단이 모두 나옴');
ok(r.outside.length === 0, `명단 밖 지후 없음 (${r.outside})`);
```

- [ ] **Step 2: 돌려서 실패 확인** — `node tools/aitest/rku-test.js tut` → 「구성」 FAIL
- [ ] **Step 3: 구현** — `ids` = 일반 2 → `slot` → 희귀 4 (`RKU.TRARE`) → 영웅 2 → 전설 1 (`RKU.START` 를 등급으로 거름). 안 가진 지후 먼저인 규칙 (`pickN`) 은 그대로. `TUT_NOLEG` 는 지운다.
- [ ] **Step 4: 통과 확인** — 같은 명령 → 모두 PASS. 이어서 `node tools/aitest/tut-test.js 412x915` 로 튜토리얼을 끝까지.
- [ ] **Step 5: `CLAUDE.md`** — 「튜토리얼 첫 전설」 줄을 「튜토리얼 모집은 `RKU.START` · `RKU.TRARE` 에서만 나온다 · 신규 지후를 저절로 넣지 않는다」 로 바꾼다.
- [ ] **Step 6: 패치노트** — 지금 줄 「튜토리얼 첫 전설 개선」 을 `{ tag: 'up', t: '튜토리얼 모집 개선', s: '쓰기 쉬운 지후 위주로' }` 로. build 3 을 이미 푸시했으면 build 를 올린다. `node tools/site/build.js`.
- [ ] **Step 7: 커밋** — `튜토리얼 모집: 좋은 지후 명단과 슬롯머신 1장`

---

### Task 2: 해금 표와 계정 표시

**Files:**
- Modify: `index.html` — 표 구간 · `normProfile`
- Test: `tools/aitest/rku-test.js` `table`

**Interfaces:**
- Produces:
  - `RKU` = `{ START, TRARE, LATE, ROLE, STEPS: [2, 3, 4, 5, 6, 8], ALL: 8, RW }` (`RW` 는 Task 4)
  - `RKU_ON() → boolean` — `RKU_GO === 1` 이거나 `AI_TEST` 이면서 주소에 `rku=1`
  - `ulRank(id) → 0 | 2 | 3 | 4 | 5 | 6 | 8`
  - `ulOk(id) → boolean` — 지금 이 계정에 열렸는가
  - `ulPool(rarity) → id[]` — `byRarity(rarity)` 에서 열린 것만
  - `profile.ul` — `1` 모두 열린 기존 계정 · `0` 새 계정 · 없음 = 스위치를 켜기 전

`ROLE`: 딜러 2 · 탱커 3 · 어쌔신 3 · 서포터 4 · 컨트롤러 5 · 소환형 6 · 보조형 6 · 하이브리드 6 · 폭발형 8
`LATE`: `sun reaper golf funcj chessm train orchestra termj paladin papar`
순서: 일반 · 희귀 · `START` → 0, `LATE` → 8, 나머지는 역할군. 한정 지후 (`isLim`) 는 늘 0.

- [ ] **Step 1: 실패하는 시험 `table`**

```js
ok(JSON.stringify(r.count) === JSON.stringify({ 0: 46, 2: 20, 3: 27, 4: 18, 5: 21, 6: 27, 8: 15 }), '랭크마다 수');   // pubIds() 기준 · 합 174
ok(r.rk.lament === 2 && r.rk.nuke === 8 && r.rk.heal === 0 && r.rk.slot === 0 && r.rk.funcj === 8 && r.rk.lock === 5, '대표 지후');
ok(r.noRole.length === 0, '랭크가 안 정해진 지후 없음');
ok(r.newAcc === 0 && r.oldPull === 1 && r.oldWin === 1 && r.kept0 === 0, 'normProfile: 새 기록 0 · 모집하거나 판을 한 기록 1 · 0 인 기록은 모집해도 0');
ok(r.poolNew === 46 && r.poolOld === 174, '랭크 1: 새 계정 46 · 기존 계정 174');
ok(r.at.join() === '66,93,111,132,159,159,174', '랭크 2~8 에서 열린 수');
ok(off.ulKey === false && off.pool === 174, '스위치를 끄면 새 칸도 없고 모두 열림');                                    // rku=1 없이 연 창
```

- [ ] **Step 2: 실패 확인** — `node tools/aitest/rku-test.js table`
- [ ] **Step 3: 구현** — `normProfile`: 스위치가 켜졌고 `p.ul` 이 0 · 1 이 아니면 `모집 > 0 또는 승 + 패 > 0 또는 tut · tutSkip · tutPull` 일 때 1, 아니면 0. 꺼져 있으면 건드리지 않는다. 운영자 · 테스터 (`devOn()` · `DEV.ts`) 는 `ulOk` 가 늘 참.
- [ ] **Step 4: 통과 확인**
- [ ] **Step 5: 커밋** — `랭크 해금: 지후마다 열리는 랭크 표`

---

### Task 3: 열린 지후만 나오게

**Files:**
- Modify: `index.html` — 아래 함수들
- Test: `tools/aitest/rku-test.js` `draw`

**Interfaces:**
- Consumes: `ulPool(rarity)` · `ulOk(id)` · `ulRank(id)`

**`byRarity` → `ulPool` 로 바꾸는 곳:** `renderGacha` 의 `gachaOdds` · `useItem` (선택 전설 창 · `BOX_RAR` · 임테기 · 모집권) · `rollLegend` · `rollOne` · `kitRoll` · `towerGrant` · `claimMail` · 코드 보상 · 메인 퀘스트 보상 · `shopRarity` · 상점 매물 · `buyOffer` · 지후 패키지 · 디펜스 보상 (`dfrw`) · `keyBox` · `puList`
**`ulOk` 로 거르는 곳:** 이벤트 보상 (`er('ev')` 의 전설) · `puNew` · `puGrpE` · `u3Recruit` 의 `L` · 대여소 셋 (`rentCan` 은 `'lim'` · 목록 · 추천 매물)
**그대로 두는 곳:** 튜토리얼 · `towerOpts` · 경쟁전 드래프트 · 미러전 · 랜덤전 · 샌드박스 · 봇 덱 (Task 5) · 전투 미리보기 · 시뮬 도구

- [ ] **Step 1: 실패하는 시험 `draw`** — `profile.ul = 0`, 트로피 10 (랭크 2)

```js
// 길마다 충분히 돌려 나온 지후의 ulRank 최댓값을 본다
for (const k of ['상시 모집', '상급 상자', '임테기', '고급 임테기', '랜덤 전설 모집권', '열쇠 상자', '탑 상자', '우편 전설', '상점 매물', '지후 패키지', '이벤트 전설']) ok(r[k].max <= 2 && r[k].n > 0, `${k}: 열린 지후만`);
ok(r.pickGrid === r.legends2, '선택 전설 모집권 창에는 열린 전설만');
ok(r.today2 <= 2 && r.nw.every(x => x <= 2), '오늘의 픽업 · 신규 픽업');
ok(r.scan.length === 0, `byRarity 를 직접 쓰는 추첨이 남지 않음 (${r.scan})`);     // index.html 에서 grantChar 와 byRarity 가 한 줄에 있는 곳
ok(r.see.nuke === false && r.see.lament === true, '안 열린 지후는 목록에서 숨김');
ok(r.gift.see && r.gift.deck, '가진 잠긴 지후 (선물) 는 보이고 덱에 들어감');
ok(r.old.max === 8, '기존 계정은 모두 나옴');
```

- [ ] **Step 2: 실패 확인** — `node tools/aitest/rku-test.js draw`
- [ ] **Step 3: 구현** — 위 목록. `seeId(id)` = 지금 조건이면서 (`owned(id)` 또는 `ulOk(id)`). `limTxt(id)` 는 안 열린 지후면 `랭크 N` (컬렉션 창처럼 이름이 보이는 곳). `u2Sorted` 와 보유 수는 이미 `seeId` 를 쓴다.
- [ ] **Step 4: 통과 확인** — `draw` 와 `table`, 그리고 `node tools/aitest/rent-test.js pickup`
- [ ] **Step 5: 커밋** — `랭크 해금: 모집 · 상자 · 상점 · 대여소는 열린 지후만`

---

### Task 4: 랭크업 보상

**Files:**
- Modify: `index.html` — `RKU.RW` · `addXp` · `rkUpDia` · `claimMail` · `showRankUp` · `FRAMES` · `TITLES` · 우편 (`dayOpen`) · 도움말 두 곳 (`랭크업 ◆`)
- Test: `tools/aitest/rku-test.js` `gift` · `tools/aitest/rank-test.js`

**Interfaces:**
- Produces:
  - `RKU.RW[r]` = 우편 보상과 같은 모양의 배열 (예: `[{ kind: 'diamonds', amount: 500 }]`)
  - `rkGift(r) → 보상[]` — 표에 없으면 (31~) `[{ kind: 'diamonds', amount: 500 }]`
  - `rkGive(from, to) → 보상[]` — `from + 1 … to` 를 지급하고 준 것을 돌려준다. `profile.rkr` 이하는 건너뛴다
  - `rwGive(r, got)` — `claimMail` 안의 보상 한 줄 지급을 뺀 것 (우편 · 랭크업이 같이 쓴다)
  - `rkBack()` — 기존 계정의 지난 랭크 우편 한 통 (id `rk-back`)
  - `profile.rkr` = 보상을 받은 가장 높은 랭크
- 스펙의 표를 그대로 옮긴다. 상급 상자 `item boxHigh` · 별쪼가리 `runeSh` · 곡괭이 `item pickaxe` · 랜덤 스킨 상자 `pz 500` · 선택 스킨 상자 `pz 3500` · 테두리 `frame` id `rk13` `rk17` `rk22` `rk27` · 칭호 `title` id `rank30`

- [ ] **Step 1: 실패하는 시험 `gift`** (새 계정)

```js
ok(r.up2.dia === 500 && r.up2.rkr === 2, '랭크 2');
ok(r.jump.dia === 200 && r.jump.boxHigh === 1 && r.jump.sh === 3 && r.jump.rkr === 4, '2 → 4 로 한 번에: 랭크 3 · 4 선물 모두');
ok(r.again.dia === 0, '트로피가 줄었다 다시 올라도 또 주지 않음');
ok(r.saved.rkr === 4 && r.saved.boxHigh === 1, '바로 저장됨 (저장된 기록을 다시 읽음)');
ok(r.sum27 === 1750, '랭크 2~7 다이아 합 1,750');
ok(r.r10.dia === 1000 && r.r10.legendPick === 1 && r.r31.dia === 500, '랭크 10 · 31');
ok(r.bad.length === 0, `표의 아이템 · 테두리 · 칭호가 모두 있음 (${r.bad})`);
ok(r.back.n === 1 && r.back.dia === 0 && r.back.legendPick === 1 && r.back.rkr === 12, '기존 랭크 12: 우편 한 통 · 다이아 없음');
ok(r.back2 === 1, '다시 켜도 우편은 하나');
ok(r.old13.dia === 500 && r.old13.r6Epic === 1, '기존 유저가 13 이 되면 새 표대로');
```

- [ ] **Step 2: 실패 확인** — `node tools/aitest/rku-test.js gift`
- [ ] **Step 3: 구현** — 켜져 있으면 `addXp` 는 `profile.dia += rkDia(…)` 대신 `rkGive(r0, r0 + ru)`. `rkUpDia(r)` 는 표의 다이아를 돌려줘 결과 화면의 ◆ 가 저절로 맞는다. 꺼져 있으면 예전 식 그대로. `rkBack()` 은 `dayOpen` 에서 `runeLaunch()` 옆 (서버 기록을 읽은 뒤). 새 계정은 `rkr` 1 에서 시작.
- [ ] **Step 4: 랭크업 창** — `rkuRw` 를 `rewardText(준 보상)` 으로 (모양은 2부에서).
- [ ] **Step 5: 테두리와 칭호** — `FRAMES` 에 `kind: 'rk'` · `how: '랭크 13'` 식으로 네 줄 (`wn` 테두리처럼 업적 목록에는 안 나옴 · 색은 `RK_T` 의 그 단계 색 · 그림은 2부) · `TITLES` 에 `{ id: 'rank30', n: '지후왕국의 전설', d: '랭크 30 달성' }`.
- [ ] **Step 6: 통과 확인** — `gift` PASS · `node tools/aitest/rank-test.js` 가 고치지 않고도 PASS (스위치 꺼짐)
- [ ] **Step 7: 커밋** — `랭크업 보상: 랭크 2~30 선물 표`

---

### Task 5: 이벤트 모드 · 룬 잠금 · 튜토리얼 다이아 · 봇 덱

**Files:**
- Modify: `index.html` — `evRollMode` · 로비 모드 목록 · `runeOpen` 과 `RK.OPEN` 을 쓰는 글 · `TUT_DIA` · `newMatch`
- Test: `tools/aitest/rku-test.js` `gate`

**Interfaces:**
- Produces:
  - `evModeOk() → boolean` — 새 계정은 랭크 3 부터
  - `rkOpen() → 3 | 4` — 룬 · 유물 · 이벤트가 열리는 랭크. 켜졌고 `profile.ul === 0` 이면 4, 아니면 `RK.OPEN` (3)
  - `ulSwap(deck) → id[]` — 안 열린 지후를 같은 등급 · 덱에 없는 것 중 `TIER_SC` 가 가장 가까운 열린 지후로 바꾼 새 배열

- [ ] **Step 1: 실패하는 시험 `gate`**

```js
ok(r.ev.r2 === 0 && r.ev.r3 > 0, '이벤트 모드: 랭크 2 에서 200번 중 0 · 랭크 3 부터 나옴');
ok(r.ev.spin2 === false, '랭크 3 전에는 모드 룰렛도 없음');
ok(r.rune.new3 === false && r.rune.new4 === true && r.rune.old3 === true, '룬: 새 계정 4 · 기존 계정 3');
ok(r.txt.new === '랭크 4 부터' && r.txt.old === '랭크 3 부터', '잠금 글');
ok(r.tutDia === 1000 && off.tutDia === 2000, '튜토리얼 다이아');
ok(r.bot.max <= 2 && r.bot.dup === 0 && r.bot.len === 5, '랭크 2 새 계정의 봇 덱 300판');
ok(r.botOld.max === 8, '기존 계정의 봇 덱은 그대로');
```

- [ ] **Step 2: 실패 확인** — `node tools/aitest/rku-test.js gate`
- [ ] **Step 3: 구현** — `RK.OPEN` 을 읽는 글과 판정은 모두 `rkOpen()` 으로. 로비 모드 목록은 `evModeOk()` 가 아니면 일반전 설명을 `클래식` 으로 하고 「클래식 모드」 줄을 뺀다. `newMatch` 의 일반전 봇 덱 셋 (초보자 · 가상 유저 · 보통) 은 `matchBase` 에 넘기기 직전에 `ulSwap` 을 거친다. **봇 덱 함수는 고치지 않는다** (시뮬이 같이 쓴다).
- [ ] **Step 4: 통과 확인** — `gate` · `node tools/aitest/rune-test.js ui` · `node tools/aitest/pt-test.js home` (`랭크 3` 을 찾는 시험이 꺼진 상태로 그대로 통과)
- [ ] **Step 5: 시뮬이 그대로인지** — 고치기 전 커밋과 지금에서 `node tools/tierlist/run.js` 고정 시드 120판 → `cmp` 로 같음
- [ ] **Step 6: 커밋** — `랭크 해금: 이벤트 모드 · 룬 · 튜토리얼 다이아 · 봇 덱`

---

### Task 6: 해금 픽업

**Files:**
- Modify: `index.html` — `puOk` · `puRoll` · `puEnd` · `u3Pu` · `u3Recruit` · `pull`
- Test: `tools/aitest/rku-test.js` `pick`

**Interfaces:**
- Produces:
  - 배너 열쇠 `'ul'` (이름 「해금 픽업」 · 모집 맨 앞)
  - `ulStep() → 0 | 2 | 3 | 4 | 5 | 6 | 8` — 지금 랭크까지 가장 최근에 열린 단계. 기존 계정 · 랭크 1 · 랭크 10 이상 · 스위치 꺼짐이면 0
  - `ulBatch(rarity) → id[]` — `ulStep()` 묶음의 그 등급 지후
  - `profile.ulp` = `{ s: 단계, n: 이 묶음에서 뽑은 횟수, got: 0 | 1 }` — 단계가 바뀌면 새로

- [ ] **Step 1: 실패하는 시험 `pick`**

```js
ok(r.on.join() === '0,2,3,4,5,6,6,8,8,0', '랭크 1~10 의 단계');
ok(r.first === '해금 픽업' && r.hidOld, '배너 맨 앞 · 기존 계정에는 없음');
ok(r.epLeg.every(x => x === 2), '영웅 · 전설은 모두 이번 묶음 (2,000회)');
ok(Math.abs(r.rate.legend - 2.2) < 1.2 && Math.abs(r.rate.common - 86.5) < 3, '확정을 쓴 뒤에는 등급 확률 그대로');
ok(r.five.every(Boolean), '새 묶음마다 5회 안에 묶음 지후 1명 이상 (300번)');
ok(r.fiveNew, '확정으로 나오는 것은 안 가진 영웅');
ok(r.once, '확정은 묶음마다 한 번 · 다음 단계에서 다시 생김');
ok(r.cost5 === 500 && r.short === 0, '5회 ◆500 · 모자라면 다이아가 줄지 않음');
```

- [ ] **Step 2: 실패 확인** — `node tools/aitest/rku-test.js pick`
- [ ] **Step 3: 구현** — `puRoll('ul')`: 등급은 지금처럼 굴리고, 영웅 · 전설이면 `ulBatch` 에서 고른다. `got` 이 0 인 채 5번째면 안 가진 영웅 (다 가졌으면 아무 영웅) 으로 바꾼다. 묶음의 지후가 나오면 `got = 1`. 두 번째 버튼은 커스텀 픽업처럼 5회. 배너 설명은 `영웅 · 전설은 모두 새 지후`, 확정이 남아 있으면 `N회 안에 새 영웅 확정`.
- [ ] **Step 4: 통과 확인** — `pick` · `node tools/aitest/rent-test.js pickup`
- [ ] **Step 5: 커밋** — `해금 픽업: 이번에 열린 지후만 · 5회 안에 영웅 확정`

---

### Task 7: 1부 마무리

- [ ] **Step 1: 꺼진 상태가 예전과 같은지** — `node tools/aitest/ai.js` (첫 로딩 오류 0) · `rank-test.js` · `rku-test.js tut` · 주석 · 문법 검사
- [ ] **Step 2: 켠 상태로 새 유저 한 바퀴** — `?ai=1&rku=1&pt=1` 412×915 에서 튜토리얼 → 첫 승 → 랭크업 창 → 해금 픽업 5회. 스크린샷은 랭크업 창과 모집 화면 두 장.
- [ ] **Step 3: 문서** — `CLAUDE.md` 에 「랭크 해금」 칸: `ulPool` 로만 추첨한다 · 새 보상 길을 만들면 `ulPool` · 신규 지후는 역할군을 따르고 어려우면 `RKU.LATE` · 스위치 `RKU_GO` · 시험 이름. `docs/next.md` 에 2부 할 일 (보상 길 창 · 랭크업 장면 · 해금 장면 · 테두리 그림 · 확률표 · 스위치 켜기 · 스토어 확률 표시 규정 확인).
- [ ] **Step 4: 커밋 · main 에 머지** — 2~6 은 유저에게 안 보이므로 패치노트에 쓰지 않는다.
