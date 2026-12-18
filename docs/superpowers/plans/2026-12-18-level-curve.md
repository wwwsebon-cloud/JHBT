# 레벨 곡선 개편 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 레벨마다 체력 ×1.5 · 공격력 ×1.25 복리 · 레벨 공격속도 0 으로 바꾸고, 바꾸기 전 · 후의 합체 효율표로 효과를 잰다.

**Architecture:** 지금 하나뿐인 레벨 배율 `lvMult` 를 체력 `lvHp` · 공격력 `lvAtk` 둘로 나눈다. `lvMult` 는 `lvAtk` 의 별명으로 남겨 스킬 수치 (쉴드 · 회복 · 소환체 · `u.mult`) 가 저절로 공격력 곡선을 따르게 하고, 체력을 곱하는 곳만 `lvHp` 로 바꾼다. 측정은 Node 시뮬 엔진 (`tools/tierlist/sim-node.js`) 위의 새 도구 `tools/levelcurve/eff.js`.

**Tech Stack:** `index.html` 한 파일 (빌드 없음) · Node (`vm` 시뮬 · `node:assert`) · 파이썬 치환 스크립트 (`newline=''`).

**Spec:** `docs/superpowers/specs/2026-12-18-level-curve-design.md`

## Global Constraints
- 체력 레벨마다 **×1.5 복리** (Lv5 = 5.0625) · 공격력 레벨마다 **×1.25 복리** (Lv5 = 2.44140625) · 레벨 공격속도 **0**.
- 그대로 둠: `EFFECT_MULT` 1.1 · `effMult` · `noLvStat` · `hpNoLv` · `hpLock` · `noLvAspd` · `fixAspd` · **튜토리얼 배율 (체력 · 공격력 모두 `1 + 0.6 × (lv − 1)` · 공속 0)**.
- 디펜스 (내부 Lv6) 값은 이 계획에서 조정하지 않는다 (측정 뒤 따로).
- `index.html` 은 파이썬 치환으로만 (`open(P, encoding='utf-8', newline='')` · `s.count(old) == cnt` 를 모두 확인한 뒤 쓰기) · Edit 도구 금지.
- 줄 중간 설명은 `/* … */` · 고친 뒤 `python tools/comment-check.py` 「의심 0줄」.
- 주석 꼬리표 `/* R4.5 build 2: … */` (이전 → 이후).
- 작업 브랜치 → 커밋 → main 머지 → main 으로 돌아오기 · 푸시는 사용자.

## Review Focus
1. **괴도 지후의 전투 중 레벨 바꾸기** (`lvShift` 가 19581 줄 · 21363 줄 **두 번 정의** — 뒤의 것이 이긴다): 체력은 체력 비율 · 공격력은 공격력 비율로 바뀌어야 한다 → Task 2 테스트 `lvShift` 칸.
2. **꿀벌 분열 `beeSplit`**: Lv5 를 Lv1 로 되돌릴 때 체력은 `lvHp` 로, 공격력은 `lvAtk` 로 나눠야 원래 Lv1 값이 된다 → Task 2 테스트 `beeSplit` 칸.
3. **변이 (`mfMake`)**: 체력에 `lvStat` 을 곱하던 곳이 체력 곡선을 써야 한다 → Task 2 테스트 `mfMake` 칸.
4. **튜토리얼 대본 승패**: 튜토리얼 배율이 바뀌면 대본 전투 결과가 달라진다 → Task 2 테스트 `tutorial` 칸.
5. **봇 판 세기 어림 (`vbPow`) 과 인트로 표시 (`reelsIntro`)**: `CFG.LEVEL_ADD` 를 직접 쓴다 → 지우면 `NaN` → Task 2 테스트 `vbPow` 칸 (숫자인지).

---

### Task 1: 합체 효율표 도구 + 지금 코드로 측정

**Files:**
- Create: `tools/levelcurve/eff.js`
- Create: `tools/levelcurve/test.js` (Task 2 와 같이 쓴다 · 여기서는 `eff` 칸만)

**Interfaces:**
- Produces: `node tools/levelcurve/eff.js [--ids a,b] [--w N] [--out 경로]` → JSON `{ ver, build, rows: [{ id, name, k, spam }] }` (기본 출력 scratchpad 의 `eff-<build>.json`) · 표준 출력에 k 오름차순 상위 · 하위 15줄.
  - `k` = **본전 수**: Lv5 X 1기 (a) vs Lv1 X k기 (e) 에서 e 가 시드 4개 중 2판 이상 이기는 가장 작은 k (1~15 · 이분 탐색 · 끝까지 못 이기면 16). 16 = 토큰 본전.
  - `spam` = **물량 상대 승률**: Lv5 X 1기 vs 고정 물량 덱 3개 (토큰 2 이하 지후 8기 · `mulberry32(1|2|3)` 로 고름 · X 는 빼고) · 진영 바꿔 2판씩 = 6판 승률 (0~1).
- 한 판: 게임 안에서 `tlgFight` 를 따라 하되 **진영마다 레벨**을 받는 함수를 도구가 `g.ev` 로 넣는다 (`effFight(A, lvA, E, lvE, seed)` · `tlgPlace` · `makeUnit(side, id, lv, …)` · `S.place[side][t] = { id, lv }` · 결과 `w`). 게임 코드는 바꾸지 않는다.
- 지후 목록은 `tools/tierlist/tier.js` 와 같은 목록 · 일꾼은 `sim-worker.js` 를 fork (`{ id, k: 'js', code }` → `{ id, v }`) · 기본 3개 · 최대 5개.

- [ ] **Step 1: 실패하는 테스트** — `tools/levelcurve/test.js eff`: `eff.js --ids fire,assassin --w 1` 을 돌려 `rows.length === 2` · 각 `k` 가 1~16 정수 · `spam` 이 0~1 · 같은 명령을 두 번 돌리면 결과가 같다 (결정성).
- [ ] **Step 2: 실패 확인** — `node tools/levelcurve/test.js eff` → 파일 없음으로 FAIL.
- [ ] **Step 3: `eff.js` 구현** (위 Interfaces 그대로).
- [ ] **Step 4: 통과 확인** — `node tools/levelcurve/test.js eff` → PASS.
- [ ] **Step 5: 전체 측정 (지금 코드 · 백그라운드)** — `node tools/levelcurve/eff.js --w 5 --out <scratchpad>/eff-before.json` · 끝나면 k 하위 15 (합체가 센 지후) · 상위 15 (합체가 약한 지후) 를 기록.
- [ ] **Step 6: 커밋** — `git add tools/levelcurve && git commit -m "도구: 합체 효율표 (tools/levelcurve/eff.js)"`.

### Task 2: 레벨 곡선 바꾸기

**Files:**
- Modify: `index.html` (`CFG` 17537 줄 근처 · `lvMult` · `lvStat` 24086~24087 · `makeUnit` 24096~24099 · `lvAspd` 24140 · `lvShift` 두 곳 · `beeSplit` · `mfMake` · `vbPow` · `reelsIntro` · 도움말 39257 줄)
- Modify: `tools/levelcurve/test.js` (`curve` 칸)

**Interfaces:**
- Consumes: 없음.
- Produces (게임 전역):
  - `CFG.LV_HP = 1.5` · `CFG.LV_ATK = 1.25` · `CFG.LV_ASPD = 0` · `CFG.LEVEL_ADD` 는 **지운다** (남은 쓰임 0 이어야 함).
  - `lvHp(lv) → number` = `1.5 ** (lv − 1)` · `lvAtk(lv) → number` = `1.25 ** (lv − 1)` · 튜토리얼이면 둘 다 `1 + 0.6 × (lv − 1)`.
  - `lvMult(lv)` = `lvAtk(lv)` (별명 · 기존 쓰임 그대로 = 스킬 수치는 공격력 곡선).
  - `lvStat(def, lv)` = 공격력용 (그대로 이름) · 새 `lvStatHp(def, lv)` = 체력용 (`noLvStat` 이면 1).
  - `lvPow(lv) → number` = `Math.sqrt(lvHp(lv) * lvAtk(lv))` — 체급 어림 (`vbPow` · 판 세기 비교 26973 줄 · 예전 `1 + LEVEL_ADD × (lv − 1)` 자리).
- 체력을 곱하던 곳 → 체력 곡선: `makeUnit` 의 `maxHp` · `lvShift` 두 곳의 `kh` (체력 비율) · `beeSplit` 의 체력 되돌리기 · `mfMake` 의 `maxHp` · `reelsIntro` 의 체력 표시.

- [ ] **Step 1: 실패하는 테스트** — `tools/levelcurve/test.js curve` (sim-node `simOpen()` · `g.ev`):
  - `lvHp(5) === 5.0625` · `lvAtk(5) === 2.44140625` · `lvMult(3) === lvAtk(3)`.
  - `makeUnit('a','fire',5,0,0).maxHp === Math.round(CHARS.fire.hp * 5.0625)` · `.atk === Math.round(CHARS.fire.atk * 2.44140625)`.
  - `aspdRate(Lv5 fire) === aspdRate(Lv1 fire)`.
  - `effMult(5) === 1.1 ** 4`.
  - `lvShift`: Lv1 fire 를 `lvShift(u, 2)` → `maxHp` 비율 2.25 · `atk` 비율 1.5625.
  - `beeSplit`: 꿀벌 지후 Lv3 을 분열시킨 본체의 `maxHp === Math.round(CHARS[꿀벌 id].hp)` · `atk` 도 Lv1 값.
  - `mfMake`: 변이 Lv2 의 `maxHp` 가 체력 곡선 비율 (Lv1 대비 1.5).
  - `tutorial`: `S.arc = { kind: 'tutorial' }` 일 때 `lvHp(3) === 2.2 && lvAtk(3) === 2.2 && lvAspd(Lv3 유닛) === 0`.
  - `vbPow`: Lv5 지후가 든 판의 `vbPow` 결과가 유한한 숫자.
  - 정적: `index.html` 에 `CFG.LEVEL_ADD` 가 0개.
- [ ] **Step 2: 실패 확인** — `node tools/levelcurve/test.js curve` → `lvHp is not defined` 로 FAIL.
- [ ] **Step 3: 파이썬 치환으로 구현** (위 Produces 그대로 · scratchpad 에 `.py` 로 써서 실행 · 각 old 의 개수 확인).
- [ ] **Step 4: 통과 확인** — `node tools/levelcurve/test.js curve` → PASS · `python tools/comment-check.py` 「의심 0줄」 · 큰 `<script>` 를 뽑아 `node --check` 통과.
- [ ] **Step 5: 회귀** — `node tools/aitest/ai.js` → `{"ready":true,…,"errors":[]}` · 헤드리스 전투 100판 (`tools/tierlist/run.js` · Lv1 · Lv5 섞어) 오류 0 · 디펜스 1판 (`?ai=1` · `df2Start`) 오류 0 (실패하면 1번만 다시 · 2번 실패면 「확인 못 한 것」).
- [ ] **Step 6: 커밋** — `git commit -m "R4.5 build 2: 레벨 곡선 — 체력 ×1.5 · 공격력 ×1.25 복리 · 레벨 공격속도 없음"` (index.html · test.js).

### Task 3: 설명 글 · 패치노트 · 바꾼 뒤 측정

**Files:**
- Modify: `index.html` (도움말 레벨 규칙 줄 · `TIPS_MORE` / `BOOT_TIPS` · `CHAR_INFO` 중 레벨 공속을 말한 곳 · `PATCH_NOTES` 맨 위 R4.5 항목 · `<meta name="jihoo-build">` 2)
- Modify: `CLAUDE.md` 「전투 엔진 핵심」의 레벨 줄 (`CFG.LEVEL_ADD` 0.25 → `LV_HP` 1.5 · `LV_ATK` 1.25 복리 · 공속 0) 과 「최근 변경」 R4.5 칸.
- Modify: `about/` (`node tools/site/build.js`).

**Interfaces:**
- Consumes: Task 1 `eff.js` · Task 2 `lvHp` · `lvAtk`.

- [ ] **Step 1: 설명 글 찾기** — `grep -n "레벨마다.\{0,20\}\(공격속도\|공격 속도\|체력\)\|+25%\|×4.2\|Lv5 모두" index.html` → 레벨 규칙을 말하는 글만 새 규칙으로 (지후 고유 「레벨마다 +x」 능력은 건드리지 않는다).
- [ ] **Step 2: 패치노트** — 맨 위 R4.5 항목에 `build: [1, 2]` · `system` 갈래 한 줄 `{ tag: 'chg', t: '레벨업 능력치 개편', s: '체력 복리 · 공속 고정' }` · `hl` 한 줄 `{ t: '레벨업 개편', s: 'Lv5 체력 ×5 · 공속 그대로' }` · title 을 그날 내용으로.
- [ ] **Step 3: 검사** — `python tools/comment-check.py` (패치노트 개수 줄지 않음) · `node --check` · `node tools/aitest/ai.js` · 게임 안 패치노트 화면 한 장으로 한 화면에 들어오는지.
- [ ] **Step 4: 바꾼 뒤 측정 (백그라운드)** — `node tools/levelcurve/eff.js --w 5 --out <scratchpad>/eff-after.json` → 전 · 후 비교표 (k 와 spam 이 크게 바뀐 지후 · k ≤ 4 로 여전히 합체가 센 지후 · k = 16 으로 합체가 쓸모없는 지후) 를 사용자에게 보고. 튀는 지후 조정은 이 계획 밖 (사용자와 다음에).
- [ ] **Step 5: 사이트 · 커밋 · 머지** — `node tools/site/build.js` → `git add index.html CLAUDE.md about tools/levelcurve` → 커밋 → main 머지 → main 으로.
- [ ] **Step 6: 티어표 다시 재기** — `node tools/tierlist/tier.js precise <폴더>` (메커니즘 변경 = `--reuse` 없이 전체 · 로그 첫 줄 「일꾼 N개」로 시간 알림) → `python tools/tierlist/apply.py <폴더> R4.5 2026-12-18` → 커밋 · 머지.
