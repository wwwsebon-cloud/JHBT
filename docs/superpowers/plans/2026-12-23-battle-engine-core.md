# 새 전투 엔진 · 뼈대 작업 계획 (설계의 1 · 2단계)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `?eng=2` 에서 켜지는 새 전투 뼈대 (생각 · 이동 · 자리 · 충돌 · 넉백) 를 만들고 사용자가 직접 해 본다.

**Architecture:** 새 엔진은 `index.html` 의 한 구간 (`// ═════════ 전투 엔진 2` ~ `// be-end`) 에 `be…` 함수로 모은다. 옛 함수는 맨 앞에서 `ENG.v === 2` 면 새 함수로 넘긴다. 상태 · 능력 · 피해 코드는 옛것을 그대로 부른다.

**Tech Stack:** 순수 JS (`index.html` 하나 · 빌드 없음) · Node 시뮬 (`tools/tierlist/sim-node.js`) · 헤드리스 크롬 (`tools/aitest/ai.js`).

**Spec:** `docs/superpowers/specs/2026-12-23-battle-engine-design.md`

뒤 단계 (능력 46종 · 타격감과 바닥 · 다른 모드 · 밸런스 · R5.0) 는 뼈대를 사용자가 통과시킨 뒤 따로 계획을 쓴다.

## Global Constraints
- 기본값은 옛 엔진 (`ENG.v` 1). 유저 주소에서는 `?eng=2` 가 먹지 않는다 (`DEV_HOST` 만).
- 옛 엔진의 결과는 한 글자도 바뀌지 않는다 (Task 1 의 지문으로 확인).
- 전투 난수는 `rng` 하나 · 새 엔진의 이동 판단에는 난수를 쓰지 않는다 · `Math.random` · 시계 · DOM · 카메라 · 화면 크기를 읽지 않는다.
- 공격 간격 · 피해 · 사거리 · 능력 넉백 칸 수는 그대로.
- `index.html` 은 파이썬 치환 (`newline=''` · 개수 확인) 으로만 고친다 · 줄 중간 주석은 `/* */` · 고친 뒤 `python tools/comment-check.py`.
- 처음 값: 막힘 0.6초 · 속도 35% · 피하기 1.5초 · 대상 바꾸기 1.7배 + 1칸 · 둘레 찬 적 +2.5칸 · 바꿈 20% · 방향 ±165° 15°마다 · 0.05초마다 · 비켜 주기 0.6칸 / 1초 · 넉백 이어짐 40%.
- 기준: 막힘 < 1.5% · 겹침 < 1% · 라운드 길이 ±15% · 시간 초과 < 5% · 같은 덱 왼쪽 승률 45~55% · 오류 0 · 계산 시간 ≤ 1.2배.

## Review Focus
1. 때리려는 순간 대상이 이미 쓰러졌거나 [은신] · [잠수] 에 들어감 → 헛치지 않고 다음 스텝에 새 대상 (Task 2).
2. 벽 · 구석에 몰린 지후 → 벽을 따라 빠져나오고 전장 밖으로 안 나감 (Task 3).
3. 좁은 길을 움직이지 않는 아군이 막음 → 떨지 않고 돌아가거나 기다림 (Task 3).
4. 순간이동 · 돌진한 지후가 무리 한가운데 떨어짐 → 1초 안에 겹침이 풀림 (Task 5).
5. 양쪽 모두 움직일 수 없는 지후만 남음 → 정체 판정 (`CFG.STALL`) 으로 끝남 (Task 2).

---

### Task 1: 재는 도구

**Files:** Create `tools/engine/measure.js` · `tools/engine/README.md`

**Interfaces:**
- Produces: `node tools/engine/measure.js [--eng 1|2] [--only move,rounds,mirror,same,hash,perf]` → 항목을 프로세스 5개까지 나눠 동시에 돌리고 (60초 안팎) 표 출력 · 기준을 넘으면 종료 코드 1. `--only hash` 는 옛 엔진 무작위 전투 60판의 결과 지문 (sha1) 한 줄.
- 시뮬 안에서 `ENG` 가 있으면 `ENG.v = <eng>` 로 정한다.

- [ ] Step 1: 항목 작성 — `move` (8:8 막힘 · 겹침 · 방향 뒤집힘 · 오류) · `rounds` (`tlgMatch` 길이 · 시간 초과) · `mirror` (같은 덱 · 같은 칸 400판) · `same` (같은 씨앗을 `CAM.yaw` · `innerWidth` 를 바꿔 다시 → 유닛 체력과 위치가 모두 같음) · `perf` (25:25 스텝당 ms).
- [ ] Step 2: 옛 엔진으로 돌려 기준값을 README 에 적는다. Expected: 막힘 약 7% (기준 실패가 맞다) · 오류 0 · `same` 통과.
- [ ] Step 3: `--only hash` 두 번 → 같은 지문. README 에 적고 커밋.

### Task 2: 스위치와 한 스텝의 순서

**Files:** Modify `index.html` (`stepCombat` · `stepUnit` · `moveToward` · `A.knock` · 새 구간은 `// ── 전투 한 스텝` 바로 앞) · Test `tools/engine/test.js`

**Interfaces:**
- Produces: `ENG = { v: 1|2 }` · `unitSpeed(u, mul) → px/초` (`moveToward` 에서 뽑음) · `canKnock(t) → bool` (`A.knock` 에서 뽑음) · `stepJudge(t0)` (`stepCombat` 의 `if (S.tl) tlScan()` 부터 끝까지) · `beStep(dt)` · `beThink(u, dt)` · `beAct(u, dt)` · `u._act` (이번 스텝에 때릴 대상 또는 null) · `u._bi` (`S.units` 안의 번호).

- [ ] Step 1: 실패하는 시험 — `eng2 로 5:5 40판 오류 0 · 모두 끝남` · `대상이 생각과 행동 사이에 쓰러지면 dmgDealt 가 늘지 않음` · `움직일 수 없는 지후끼리 (gift 대 slot) 도 60초 안에 끝남`.
- [ ] Step 2: 뽑아내기 셋 (`unitSpeed` · `canKnock` · `stepJudge`) → `measure --only hash` 가 Task 1 과 같음.
- [ ] Step 3: `beStep` 순서 = 머리 (옛것 그대로) → `gridBuild` → 모두 `stepUnit` (AI 부분은 건너뜀) → 모두 `beThink` → `beMove` → 모두 `beAct` (짝수 스텝은 앞에서 · 홀수는 뒤에서 · `Math.round(S.time * 60) & 1`) → 투사체 · 관통탄 · 지대 · 밭 · 스팸 · 예약 → `stepJudge`. `beThink` 의 앞부분 (차단 · 최면 · `steer` · 공포 · 도발 · `pickTarget`) 은 `aiSteerAndAttack` 과 같은 순서.
- [ ] Step 4: 시험 통과 · 지문 같음 · 커밋.

### Task 3: 대상 고르기와 돌아가기

**Files:** Modify `index.html` 새 구간 · `tools/engine/test.js`

**Interfaces:**
- Produces: `beTarget(u) → 적|null` · `beGo(u, tx, ty, mul, tgt)` (`u.desVx/desVy` 를 정함 · 새 엔진의 `moveToward`) · `u._hd` 방향 · `u._bt` 막힌 시간 · `u._avU` / `u._avE` 피하는 적과 끝나는 시각.

- [ ] Step 1: 실패하는 시험 — `나란히 선 아군 둘 (움직이지 않음) 뒤의 원거리가 3초 안에 사거리에 듦` · `구석의 근접이 3초 안에 1칸 넘게 빠져나오고 전장 안에 있음` · `완전히 둘러싸이면 1초 동안 움직인 거리 합이 12px 아래 (떨지 않음)`.
- [ ] Step 2: 방향 점수 = `cos(차이)` − 1.7 × 부딪힘 (가까울수록 1 · 같은 쪽으로 걷는 아군은 ×0.35) + 0.3 × `cos(지난 방향과의 차이)` − 0.8 (벽 밖). 가장 좋은 방향도 바로 앞이 막혔으면 멈춘다. 다시 정하는 때: `(스텝 번호 + u._bi) % 3 === 0`.
- [ ] Step 3: 시험 통과 · `measure --eng 2 --only move` 막힘 < 2% · 커밋.

### Task 4: 자리 잡기

**Files:** Modify `index.html` 새 구간 · `tools/engine/test.js`

**Interfaces:**
- Produces: `beSlots()` (스텝마다 `e._bm` = 그 적을 노리는 근접 목록) · `beCap(u, e) → 자리 수` (두 몸집 · 보통 6) · `beSlot(u, e) → { x, y }` · `u._ba` 자리 각도 · `u._yl` 비켜 달라는 신호 · `u._ys` 비키는 중.

- [ ] Step 1: 실패하는 시험 — `근접 6기가 한 적을 에워싸 5초 안에 5기 넘게 때리는 중` · `같은 적 둘레 두 근접의 각도 차이 40° 이상` · `비켜 준 원거리는 여전히 사거리 안 · 움직인 거리 0.6칸 아래 · 그동안 공격 횟수 같음`.
- [ ] Step 2: 구현 → 시험 통과 → 커밋.

### Task 5: 충돌과 넉백

**Files:** Modify `index.html` 새 구간 · `tools/engine/test.js`

**Interfaces:**
- Produces: `beMove(dt)` = `physIntegrate` → `beSolve()` → `physWalls` → 막힌 시간 재기 · `beSolve()` (위치만 풀고 튕김 없음 · 몇 번 되풀이) · `u.kb.ch` (이미 이어진 넉백).

- [ ] Step 1: 실패하는 시험 — `한 점에 겹친 8기가 1초 안에 15% 넘는 겹침 없음` · `5칸 넉백이 빈 곳에서 5칸 (±0.1)` · `날아가다 부딪히면 상대가 남은 거리의 40% (±10%) 밀리고 세 번째로는 안 이어짐` · `넉백 면역 (stainless) 은 이어진 넉백도 안 밀림`.
- [ ] Step 2: 구현 → 시험 통과 → `measure --eng 2 --only move` 겹침 < 1% → 커밋.

### Task 6: 다듬고 해 보기

**Files:** Modify `index.html` 새 구간 (숫자만) · `tools/engine/README.md`

- [ ] Step 1: `measure --eng 2` 전체 → 모든 기준 통과 (못 넘은 것은 숫자를 다듬고, 그래도 안 되면 그대로 보고).
- [ ] Step 2: 첫 로딩 (`node tools/aitest/ai.js`) · 주석 · 문법 · `measure --only hash` 같음.
- [ ] Step 3: 시험판 브랜치에 합쳐 (`feel-spike` ← `battle-engine`) 전투 화면에 「엔진 새것 / 옛것」 버튼을 단다 (다음 라운드부터 적용) → 스크린샷으로 확인 → 브라우저 창에 연다.
- [ ] Step 4: 사용자가 해 보고 「재미있다」면 3단계 계획으로, 아니면 이 계획의 Task 3 ~ 5 를 고친다.
