# 경매 모드 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (이 세션에서 직접). 단계는 `- [x]` 로 표시한다.

**Goal:** 지후배틀1의 경매 모드를 규칙 그대로 지금 게임에 넣는다 (스위치를 끈 채).

**Architecture:** 진행자 화면만 상태 G 를 계산하고 (`aumR…` 규칙 · `aumB…` 봇 · `aumM` 미니게임), 화면 (`aumV…`) 은 G 를 그리고 행동만 보낸다. 전투는 지금 엔진 2 에 `S.ffa` 갈래를 더해 네 진영으로 돌리고 `#screen-battle` 의 캔버스에 그대로 그린다 (협동 디펜스처럼 정사각형 평면 전장).

**Tech Stack:** `index.html` 한 파일 (빌드 없음), Realtime Database (온라인만), 시험은 `tools/tierlist/sim-node.js` (화면 없음) 와 `tools/aitest/ai.js`.

**Spec:** `docs/superpowers/specs/2026-12-30-auction-mode-design.md`

## Global Constraints
- 규칙과 숫자는 스펙 2 · 3칸 그대로. 시안과 다르면 스펙 1칸이 먼저, 그 밖은 구현하며 판단한다 (사용자 허락).
- `S.ffa` 가 없으면 전투 계산과 난수 순서가 지금과 완전히 같다.
- 공개 스위치 `AUM_GO` = 0, 판정은 `aumOn()` 하나. 접두어 `aum` / `AUM`.
- 전투 난수는 `rng()`, 진행 난수는 `aumRnd()` (진행자만). 전투 코드에 `Math.random` · `Date.now` 금지.
- 화면 글은 `~습니다`, 가운뎃점 금지. 줄 중간 주석은 `/* */`. `index.html` 은 파이썬 치환 (`newline=''`).
- 프로필 이미지와 테두리는 `pfHtml(fr, 크기, 사진)`.
- 실서버 Firebase 에 접속하지 않는다.

## Review Focus
1. 경매 도중 나가기, 다른 화면으로 가기 → 타이머가 남아 로비에서 다음 장면이 뜨지 않는다 (작업 3 시험 `quit`).
2. 난투가 끝난 뒤 일반전 시작 → `S.ffa` 가 남아 네 진영으로 돌지 않는다 (작업 1 시험 `after`).
3. 탭을 숨겼다 돌아옴 → 단계가 멈추지 않고 이어진다. 전투는 프레임이 없어도 끝난다 (작업 3 시험 `hide`).
4. 지후 30기 이상을 모은 사람 → 자리가 전장 밖으로 나가지 않는다 (작업 1 시험 `many`).
5. 가려진 5초에 골드를 넘는 입찰, 숫자가 아닌 입찰 → 무시되거나 가진 만큼으로 잘린다 (작업 2 시험 `bid`).

## 파일
- `index.html`: 엔진 치환 몇 곳 + 새 구간 `// aum-begin` ~ `// aum-end` (JS), `/* aum-css-begin */` ~ `end`.
- `tools/auction/src/*.js · *.css` 새 구간의 원본, `tools/auction/build.py` 가 표시 사이에 넣는다 (손으로 고치는 곳은 src).
- `tools/auction/sim.js` 화면 없는 시험 `<same|dm|farm|rule>`, `tools/aitest/aum-test.js` 화면 시험.
- `icons/auction/*.webp` 그림, `database.rules.json` 방 규칙.

### Task 1: 네 진영 전투와 금고
**Files:** `index.html`, `tools/auction/sim.js`, `tools/auction/src/10-fight.js`
**Produces:** `SDS(): string[]`, `four(fn)`, `ffOp(u): side`, `aumField(teams: [[id, lv][]×4], kind: 'dm'|'farm', seed, buffs)`, `aumFightEnd(res)` 콜백 (`{ dmg: {side: n} }` 또는 `{ order: side[4], timedOut }`), 자리 `aumSpot(i, k): {x, y}`.
- [x] `sim.js same`: `tlgMatch` 24경기 지문을 고치기 전 파일로 저장
- [x] `sim.js dm|farm` 을 먼저 쓰고 실패 확인 (`SDS is not defined`)
- [x] 엔진 치환 (`docs/auction-proto/ffa-patch.py` 의 목록) + 진영별 상태 칸 전수 grep (`{ a: …, e: … }`)
- [x] 금고 피해: 치명타 5% ×5, 한도 넘는 한 방 무효, 소환체와 지속 피해도 주인 몫. 공격 간격 0.1초 하한
- [x] 판정: 전멸 순서, 같은 순간은 피해 적은 쪽 아래, 100초 판정 (체력 + 쉴드 → 피해 → 자리)
- [x] `after` (난투 뒤 1대1 지문 같음), `many` (진영마다 40기, 모두 전장 안)
- [x] 통과: `same` 지문 같음, `dm` 모든 지후가 나오며 오류 0, 커밋

### Task 2: 규칙과 봇
**Files:** `tools/auction/src/20-rule.js` · `30-bot.js`
**Produces:** `aumBegin(cfg)`, `aumAct(a)`, `aumHandle(seat, a)`, `aumRollLot(progress)`, `aumUseItem(p, key, side)`, `aumGo(k, data, ms, next)`, 상태 `AUM.G` = `{ round, ai, aiTotal, fight, ph: { k, id, endsAt, … }, ps: [{ side, name, bot, fr, ph, color, gold, units, items, buffs, rank }] }`, 단계 `k`: banner prep farm farmres mgroll mg mgres auction aucres dm over.
- [x] 시험 `rule`: 봇 넷 200판을 가상 시계로 (타이머를 앞당겨) 끝까지. 골드 ≥ 0, 지후 ≥ 1, 순위 네 개
- [x] 시험 `bid` (NaN · 음수 · 골드 초과 · 4 → 5단위), 공동 낙찰, 유찰, 아이템 13종 하나씩
- [x] 옛 코드 33976 ~ 34120줄, 35230 ~ 35320줄을 옮기고 스펙 3칸 값으로
- [x] 파밍 값 재기: `sim.js farm` 으로 Lv1 하나의 가운데값이 25 ~ 30골드가 되게 `FARM_PER` · `FARM_IMM` 확정, 커밋

### Task 3: 화면
**Files:** `tools/auction/src/40-view.js` · `aum.css`, `icons/auction/`
**Produces:** `aumOpen()` 입장, `aumDraw()` (G 가 바뀌면), `aumTick()` (시계), `aumQuit()`, 장면 함수 `aumV[단계]`.
- [x] 입장 → 경매 (공개, 불 꺼짐, 공개 순서, 도장, 날아가기) → 준비 → 뽑기 → 결과
- [x] 전장: 색 바랜 체크 바닥, 흐물거리는 금고 (선을 세 장 구워 0.36초마다), HUD 는 네 명 줄만
- [x] 폰 412 × 915 · 360 × 640, PC 1280 × 720. 시험 `quit` · `hide` · 글자 넘침 0, 사진으로 확인, 커밋

### Task 4: 미니게임 10종
**Files:** `tools/auction/src/50-mini.js`
**Produces:** `AUM_MG[종류] = { n: 이름, start(), input(p, a, mg), draw(mg, el), tick? }`.
- [x] 판정은 옛 34392 ~ 35210줄. 화면은 밝고 평평하게, 누를 것만 뚜렷하게
- [x] 종류마다 화면 없는 시험 20판 (끝까지, 보상 합이 맞음) + 폰 · PC 사진, 커밋

### Task 5: 봇과 하기 공개 준비
- [x] 모드 고르기 칸 (`gmList`, 켜졌을 때만), 보상 ◆ (하루 300 · `profile.aum = { d, n }`), `mtGuard()`, 그림 미리 받기, 다크 모드 제외
- [x] `aum-test.js <pc|ph|sm>` 진짜 마우스로 한 판, 첫 로딩, `comment-check.py`, `node --check`, 커밋

### Task 6: 온라인 방
**Files:** `tools/auction/src/60-net.js`, `database.rules.json`
**Produces:** `aumNet = { make(), join(code), send(a), push(state), leave() }`.
- [x] 방 `auc/<방>`: `s` 는 방장만, `in/<uid>` 는 본인이 쓰고 방장만 읽는다. 가려진 동안 상태에서 입찰가를 뺀다
- [x] 끊김 → 봇, 방장 나감 → 끝. 가짜 서버로 두 화면 시험, 커밋. **규칙 게시 필요**

## 공개할 때 남은 일
- [x] 사용자가 직접 해 보고 공개하기로 함 (2026-12-31 · 베타)
- [x] `database.rules.json` 게시 (방 `auc`)
- [ ] 실서버에서 친구 방 확인
- [x] `AUM_GO` 1 · build · 패치노트 · `python tools/sw_assets.py` + `sw.js` `CACHE`
- [x] 미니게임 10종 · 뽑기 · 순위 화면을 확정 시안 (https://claude.ai/artifact/5TSN151rzeCQTMgcbnpfsG) 대로 바꿈 (2026-12-31)
- [x] 글꼴: 카페24 아네모네 (눈누 · `fonts/auction/` · 2026-12-31 사용자가 명조 말고 다른 글씨체로) · 금고는 손그림 테두리 + 「금고」 글씨 + 흐물흐물
- [x] 사용자가 해 보고 준 세 가지 (2026-12-31): 장면 전환 (`45-cut.js` 막 · 둥근 구멍 · 매물 바꾸기, 제목, 날아가는 동전과 아이템), 파밍의 사람마다 누적 피해와 결과 순위, 덱 창은 누른 사람의 테두리 위
