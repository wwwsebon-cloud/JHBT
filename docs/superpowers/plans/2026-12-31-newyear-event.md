# 신년 이벤트 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 1/1 0시 (한국 시간) 에 「지후 윷놀이」 와 「달 갈꺼니까~」 를 퀘스트 상자, 상점, 랭킹과 함께 동시에 연다.

**Architecture:** 규칙 (윷판, 비행, 이벤트 상태) 은 화면을 모르는 순수 함수로 만들어 Node 에서 시험하고, 화면은 새 전체 화면 창 `#nyO` 하나가 그린다. 경매 모드처럼 원본은 `tools/newyear/src/` 에 두고 `build.py` 가 `index.html` 의 표시 사이에 넣는다. 겨울 이벤트 코드 (`WN…`, `profile.wn`) 는 고치지 않고 부르는 자리에 한 줄씩만 더한다.

**Tech Stack:** 빌드 없는 바닐라 JS, 캔버스 2D, Firestore, Node (시험), `tools/aitest/ai.js` (헤드리스)

**Spec:** `docs/superpowers/specs/2026-12-31-newyear-event-design.md`

## Global Constraints
- 기간: 놀이 1/1 ~ 1/15 (15일), 상점과 받기 1/16 ~ 1/18. 날짜는 `stDay()`, 시각은 `tNow()`. `new Date()` 금지.
- 보상과 연결된 무작위는 `er('갈래')`. 순수 함수는 `rng` 를 인자로 받는다. 화면 연출만 `Math.random`.
- 빛나는 전설조각 (`glowLegend`) 은 어디에도 주지 않는다. 출발권과 윷은 다이아로 팔지 않는다.
- 값은 누른 순간 저장하고 연출만 늦게. 보상 함수 맨 앞에 `alWhy('이유')`.
- 화면 글: `~습니다`, 가운뎃점 금지, 짧게, 친절한 부연 금지.
- 새 전역은 `NY` / `ny…`, `YT` / `yt…`, `MO` / `mo…`, CSS 는 `#nyO` 아래 `ny-`. 넣기 전에 `index.html` 에서 grep 해 겹침 0.
- `index.html` 은 파이썬 (`newline=''`) 으로만 고친다. 한 줄 코드 가운데에 `//` 금지. 끝나면 `python tools/comment-check.py` 의심 0줄.
- 새 자동 창은 `xtDue()` 와 `profile.obNew` 를 본다. 이벤트는 `runeOpen()` 랭크부터.
- 브라우저 시험은 짧게, 실패하면 재시도 1번. 실서버 로그인 금지.
- 작업 브랜치 `newyear`, 끝나면 main 에 머지. 커밋 메시지 끝에 Co-Authored-By 줄.

## Review Focus
1. 날아가는 도중 새로고침: 출발권은 이미 쓰였고, 다시 켜면 저장해 둔 폭발 거리로 한 번만 정산된다 (Task 3).
2. 화면을 켜 둔 채 자정이 지남: 새 날 퀘스트와 출발권 3개가 한 번만 들어온다 (Task 3).
3. 1/15 이 끝날 때 두던 윷판: 더 던질 수 없고, 남은 윷과 세뱃돈은 정산 때 골드가 된다 (Task 3).
4. 능력이 서로를 부르는 판 (사신 여럿, 도둑과 스파이): 한 번의 이동이 끝없이 돌지 않는다 (Task 1).
5. 부스트나 던지기를 빠르게 두 번 누름: 한 번만 듣는다 (Task 5, 6).

## 파일
| 파일 | 맡는 일 |
|---|---|
| `tools/newyear/build.py` | `src/*.js`, `src/ny.css` 를 `// ny-begin` ~ `// ny-end`, `/* ny-css-begin */` ~ `/* ny-css-end */` 에 넣는다 |
| `src/10-yut.js` | 윷판, 말, 능력 (순수) |
| `src/20-yutbot.js` | AI 가 고르는 수 (순수) |
| `src/30-moon.js` | 바늘, 거리 (순수) |
| `src/40-state.js` | 기간, `profile.ny`, 퀘스트, 상자, 상점, 보상, 정산 |
| `src/50-view.js` · `ny.css` | `#nyO` 틀, 첫 화면, 퀘스트 상자, 상점 |
| `src/60-yutview.js` | 말 장착, 윷판, 연출 |
| `src/70-moonview.js` | 비행 화면 |
| `src/80-rank.js` | 랭킹 올리기, 읽기 |
| `tools/newyear/yut-test.js` · `moon-test.js` · `sim.js` | Node 시험과 시뮬 |
| `tools/aitest/ny-test.js` | 갈래 `state`, `pc`, `ph`, `sm`, `rank` |

순수 파일 셋의 맨 끝에는 `if (typeof module !== 'undefined') module.exports = { … };` 를 둔다 (20 은 10 을 `require` 하지 않고 시험 쪽에서 `global` 에 올린다).

---

### Task 1: 윷판 규칙과 말 스무 종
**Files:** Create `tools/newyear/build.py`, `src/10-yut.js`, `tools/newyear/yut-test.js`

**Interfaces — Produces:**
- 칸 번호: 0 대기, 1 ~ 20 바깥 (5, 10, 15 모서리, 20 참먹이), 21·22 (5 → 가운데), 23 가운데, 24·25 (가운데 → 15), 26·27 (10 → 가운데), 28·29 (가운데 → 20), 30 완주
- `YT_LINE`: `[[20,1,2,3,4,5],[5,6,7,8,9,10],[10,11,12,13,14,15],[15,16,17,18,19,20],[5,21,22,23,24,25,15],[10,26,27,23,28,29,20]]`
- `YT_ID`: 말 20종의 게임 id. `fire lament wolf burglar bomb chessm shield heal teemo warp revive courier minifire kickr reaper train spy slot gravj coin`
- `ytThrow(rng) → -1|1|2|3|4|5`
- `ytNew(deckA, deckE, first) → g` · `g = { P: [[말×4],[말×4]], s, q, L, n, w }`, 말 = `{ id, p, ab: [능력 id], rv: 되살아날 차례 수 또는 0, hs: 윷·모 연속 이동 수, st: 도둑이 훔친 id 또는 '' }`. `q` = 남은 던지기, `L` = 아직 안 쓴 결과, `w` = -1 또는 이긴 편
- `ytPath(p, n) → 지나는 칸 배열` (n 이 −1 이면 뒤로 한 칸)
- `ytMoves(g) → [{ i: L 의 자리, k: [함께 움직이는 말 번호], to, ev }]` · `ev` 는 복사한 판에 `ytDo` 를 해 본 결과 (미리 보기에 그대로 쓴다)
- `ytPut(g, v)` 던진 값을 넣는다 (`q` 와 `L` 갱신)
- `ytDo(g, mv) → ev` · 사건 `{ t: 'move'|'more'|'hit'|'block'|'ride'|'revive'|'bomb'|'swap'|'steal'|'yut'|'goal'|'win', s, k, … }`
- `ytEnd(g)` 차례 넘기기 (되살아나기 처리)

- [ ] **Step 1: 실패하는 시험.** `yut-test.js` 에 `node:test` 로. 도우미 `at(sideA, sideE)` 가 말 위치를 직접 놓은 판을 만든다.
```js
test('지름길', () => { eq(ytPath(3,2), [4,5]); eq(ytPath(5,3), [21,22,23]); eq(ytPath(4,3), [5,6,7]); eq(ytPath(23,3), [28,29,20]); eq(ytPath(22,2), [23,24]); eq(ytPath(27,2), [23,28]); });
test('완주는 참먹이를 지나야', () => { eq(last(ytPath(18,2)), 20); eq(last(ytPath(18,3)), 30); eq(last(ytPath(20,1)), 30); });
test('빽도', () => { eq(ytPath(1,-1), [20]); eq(ytPath(21,-1), [5]); eq(ytPath(23,-1), [27]); /* 판에 말이 없으면 */ eq(movesWith(-1, 모두 대기).length, 0); });
test('던지기 분포 16만 번', () => near({ '-1': 1/16, 1: 3/16, 2: 6/16, 3: 4/16, 4: 1/16, 5: 1/16 }, 0.005));
test('윷, 모, 잡기는 한 번 더', …q 가 1 늘어난다); test('업으면 함께 움직이고 함께 잡힌다', …);
```
능력은 하나에 시험 하나, 스무 개. 기대값:
| 말 | 놓기 → 결과 |
|---|---|
| fire | 2 에서 도 → 3, 적 3 과 4 모두 0 |
| lament | 적 3 과 1, 내가 3 에 도착 → 둘 다 0, `q` 는 +1 만 |
| wolf | 잡으면 `ev` 에 `{ t:'yut', n:2 }` |
| burglar | teemo 를 잡으면 `ab` 가 `['burglar','teemo']`, 다음에 shield 가 아닌 heal 을 잡으면 `['burglar','heal']` |
| bomb | 잡히면 잡은 말과 업힌 말 모두 0 |
| chessm | 3 에 도착, 적 4 → 나 4, 적 3, 잡기 아님 |
| shield | 적이 도착해도 그대로, `q` 안 늘고 두 편이 같은 칸 |
| heal | 같은 줄 아군이 안 잡힘. heal 자신은 잡힘 |
| teemo | 같은 줄의 적 shield 가 잡힘 |
| warp | 도착 6 → 5, 11 → 10, 24 → 23 |
| revive | 잡히면 0, `rv` 1, 다음 내 차례 시작에 23. 23 에 적이 있으면 그대로 기다림 |
| courier | 아군이 잡히면 배달의 칸으로 |
| minifire | 업힌 채 개 → 3칸 |
| kickr | 도 → 3칸 |
| reaper | 누가 잡히든 +2, 한 차례에 한 번, 대기 중이면 0 그대로 |
| train | 윷 → 5칸, 모 → 7칸 |
| spy | 아군 kickr, bomb 이 차례로 잡히면 `ab` 셋 |
| slot | 윷 다음 모로 이동 → 30, 업힌 말도 30. 사이에 걸로 움직이면 다시 센다 |
| gravj | 도착 칸 앞에 아군 → 그 칸으로 가서 업음 |
| coin | 빽도로 이동 → 23 |

겹침: 쉴드가 힐보다 먼저 · 티모가 쉴드를 막음 · 막히면 `q` 안 늘음 · 배달과 부활로 자리를 뺏기면 `q` +1 · 완주한 말의 능력은 없음 · 사신 넷씩 놓은 판에서 `ytDo` 의 사건이 40개 이하 · 무작위 덱 2,000판이 모두 400차례 안에 끝난다.
- [ ] **Step 2:** `node --test tools/newyear/yut-test.js` → 함수 없음으로 실패.
- [ ] **Step 3: 구현.** `ytDo` 의 순서: 봉인된 능력 계산 (`ytAb(g, s, k)`, 늘 이걸로 읽는다) → 이동 → 더 움직임 (한 번) → 지난 도착 칸과 마지막 칸에서 잡기 → 막기 (쉴드, 힐, 배달, 부활) → 잡은 뒤 능력 → 사신 → 완주와 승리.
- [ ] **Step 4:** 같은 명령 → 모두 통과. `python tools/newyear/build.py` 는 표시가 없으면 `index.html` 의 `// aum-begin` 줄 앞과 `/* aum-css-begin */` 앞에 표시를 만든다.
- [ ] **Step 5: 커밋** `신년: 윷판 규칙과 말 스무 종`

### Task 2: AI 와 비행 규칙, 시뮬
**Files:** Create `src/20-yutbot.js`, `src/30-moon.js`, `tools/newyear/moon-test.js`, `tools/newyear/sim.js`

**Interfaces — Consumes:** Task 1 전부. **Produces:**
- `ytBot(g) → mv` (`ytMoves` 중 하나, 없으면 null) · `ytDeck(rng) → 서로 다른 id 넷`
- `moNew(seed) → f` · `f = { b0: 폭발 거리 m, T: 터지는 시각 ms, seed }`
- `moNeedle(f, ms) → 0 ~ 1` (같은 `f` 와 `ms` 면 늘 같은 값) · `moRed = 0.6`
- `moBoost(f, ms) → 거리 (0.1m 단위 정수)` · `moBase(f, ms) → 지금까지 거리 (0.1m 정수)`
- `moPay(d10, full) → 세뱃돈` · `moPhase(day0) → 0 ~ 1`

- [ ] **Step 1: 시험.**
```js
test('바늘은 3 ~ 10초 안에 꼭 끝에 닿고 그 전엔 안 닿는다', () => 2000개 시드: 3000 <= f.T && f.T <= 10000; moNeedle(f, f.T) === 1; 10ms 마다 t < f.T 이면 < 1);
test('폭발 거리', () => 모든 시드 600 <= moBase(f, f.T) && moBase(f, f.T) <= 1500);
test('끝에 가까울수록 멀리', () => { 평균(바늘 .3) < 평균(.7) < 평균(.9) < 평균(.98); 중앙값(.7~.9) 이 1500 ~ 4000; 중앙값(.97 이상) >= 6000 });
test('부스트는 폭발 거리보다 짧지 않다', …); test('1,000m 를 넘는 것은 직전 부스트의 3 ~ 15%', …);
test('세뱃돈', () => { moPay(1060, false) === 20; moPay(1060, true) === 40; moPay(99999, false) === 110 });
test('달', () => { moPhase(0) <= .08; moPhase(14) === 1; 날마다 커진다 });
test('AI 는 이길 수 있으면 이긴다', …); test('AI 는 완주 > 잡기 > 지름길 > 업기', …);
```
- [ ] **Step 2:** `node --test tools/newyear/moon-test.js` → 실패 확인. **Step 3: 구현.** 바늘은 시드로 정한 세 성격 (튐, 되돌아옴, 떨림) 의 식. AI 는 `ev` 로 판을 점수 매긴다.
- [ ] **Step 4: 시뮬.** `node tools/newyear/sim.js yut 10000` · `moon 10000`. 출력: 한 판 윷 수, 선공 승률, 말마다 승률 차이, 하루 3번씩 15일의 누적 거리. 사람 대역은 바늘 0.75 에서 누르되 반응 오차 ±120ms.
  맞출 값: 하루 9개로 한 판이 이틀 안팎 · 사람 대역이 8,000m 에 12 ~ 14일째 · 승률은 플레이어 60 ~ 65% (AI 가 가끔 둘째로 좋은 수를 두는 비율 `YT_SLIP` 로 맞춘다). 벗어나면 달 도착 거리나 `YT_SLIP`, 완주 보상만 고치고 **사용자가 정한 능력은 고치지 않는다**. 어떤 말이 승률을 12%p 넘게 바꾸면 보고에 적는다.
- [ ] **Step 5: 커밋** `신년: AI, 달 비행 규칙, 시뮬`

### Task 3: 이벤트 상태와 보상
**Files:** Create `src/40-state.js`, `tools/aitest/ny-test.js` (갈래 `state`) · Modify `index.html` (`wnMatch` 안 `e7Match` 옆에 `nyMatch(kind, win, wave)`, `e7Add` 의 `wnEv` 옆에 `nyEv(type, n, max)`, `TITLES` 끝)

**Interfaces — Consumes:** `evGive`, `evDone`, `er`, `titleGive`, `grantChar`, `skinGive`, `avGive`, `addMail`, `wnSync`, `dayReady`. **Produces:**
- `NY = { id: 'ny27', t0: Date.UTC(2026, 11, 31, 15), days: 15, shop: 3, yut: 1, moon: 1 }` (`yut`, `moon` 0 이면 그 놀이만 잠금) · `nyD()`, `nyLive()`, `nyOpen()`, `nyLeft()`
- 시험 주소 `?ai=1&ny=<며칠째 (0부터)>`
- `ny() → e` = `profile.ny` · `{ s, day, n 세뱃돈, bok, yut, go 출발권, q, qg, ch, chg, box, sh, own: [말 id], deck: [4], yg: 윷판 또는 null, yw 승, yl 패, md 누적 0.1m, mb 최고 0.1m, mm 누적 보상 받음, fl: 날고 있는 f 또는 null, owe, end }`
- `NY_Q`, `NY_CH`, `NY_BOX`, `NY_SHOP`, `NY_MILE`, `NY_SLOT` (한정 보상 자리, 처음엔 모두 `''`) 는 스펙의 표 그대로
- `nyEv`, `nyMatch`, `nyBox(i)`, `nyBuy(id)`, `nyMile(i)`, `nyReady() → 받을 것 수`
- `nyGo() → f|null` (출발권을 쓰고 `e.fl` 저장) · `nyLand(d10, how) → { pay, best, miles }` (`how`: `'boost'|'boom'`)
- `nyDeck(ids)`, `nyYutStart()`, `nyYutThrow() → 값|null`, `nyYutMove(mv) → ev`, `nyYutBot() → [{ v, mv, ev }]`, `nyPick([id, id])`

정한 것: 매일 퀘스트와 도전은 이루는 순간 저절로 들어온다. 상자, 누적 거리, 상점만 누른다. 윷은 던지는 순간 쓰고 `e.yg` 를 저장한다. 늑대의 윷 2개는 내 편일 때만 `e.yut` 에. 정산은 세뱃돈 15, 윷 50, 출발권 100 골드씩 우편으로.

- [ ] **Step 1: 시험 (`ny-test.js state`, 화면 없이 `g.js`).** 단언: 첫날 접속 → 윷 3, 출발권 3, 복 10, 말 4종 · 같은 날 다시 `ny()` 해도 그대로 · 날짜 +1 → 윷 6, 출발권 6 · 게임 3판, 1승, 달, 디펜스, 일일 완료 → 그날 윷 12, 복 60 · `nyBox(0)` 두 번 → ◆150 한 번 · 일곱 상자의 다이아 합 2,000 · `NY_BOX` 등 모든 표에 `glowLegend` 없음 · `nyGo()` 뒤 `e.fl` 이 남은 채 새로 켜면 폭발로 한 번 정산 · 15일째 (`ny=14`) 세뱃돈 두 배, 거리는 그대로 · `ny=15` 에는 `nyGo()` 와 `nyYutThrow()` 가 null, 상점은 됨 · `ny=18` 정산 우편 하나, 두 번 돌려도 하나 · 이기면 새 말 둘, 남은 새 말이 하나면 말 하나와 세뱃돈 50 · 상대 덱은 새로 켜도 같다 · `profile.wn` 은 앞뒤가 같다.
- [ ] **Step 2:** 실패 확인. **Step 3: 구현.** 칭호 셋: `moonrun` 달 도착, `yutking` 윷 10승, `yutall` 말 스무 종 (`ACG` 단계 없음 = 이벤트).
- [ ] **Step 4:** `node tools/aitest/ny-test.js state` 통과, `comment-check` 0줄. **Step 5: 커밋** `신년: 상태, 퀘스트, 상자, 상점`

### Task 4: 창 틀과 들어가는 길
**Files:** Create `src/50-view.js`, `src/ny.css` · Modify `index.html` (`evhList` 맨 앞에 `['ny', …]`, `evtReady` 에 `R.ny`, `evOpen` 에서 `tab === 'ny'` → `nyOpen()`, `u5ArcEv` 맨 앞 배너, 폰 홈 `o.evs` 와 PC 홈의 겨울 찾는 두 곳, `evpL` 맨 앞 두 장, 다크 `SKIP` 에 `#nyO|\.ny-`)

**Interfaces — Produces:** `nyShow(v)` (`'home'|'deck'|'yut'|'moon'|'quest'|'shop'`), `nyClose()`, `NYV = { el, v, t }`, `nyFit()`, 화면 등록 `NY_V[v] = { html(), on(el), off() }`

- 폰은 `ptK()` 와 `ptW()`, PC 는 1280 × 720 무대. 첫 화면은 밤하늘 한 장면: 오늘의 달, 달로 가는 점프대, 앞마당의 윷판. 달과 윷판을 직접 누른다. 아래에 상자 길과 상점.
- [ ] **Step 1: 시험 (`pc`, `ph`, `sm`).** 이벤트 탭 배너를 진짜로 누름 → `#nyO` 가 열림 → 달, 윷판, 상자, 상점을 누르고 뒤로 · 글이 넘치거나 화면 밖인 요소 0 · 겨울 배너도 그대로 열린다 · 오류 0.
- [ ] **Step 2:** 실패 확인. **Step 3: 구현. Step 4:** 세 갈래를 동시에 돌려 통과, 사진 3장을 크게 보고 고친다. **Step 5: 커밋** `신년: 창과 들어가는 길`

### Task 5: 달 갈꺼니까~ 화면
**Files:** Create `src/70-moonview.js` · Modify `ny.css`, `ny-test.js`

**Interfaces — Consumes:** `nyGo`, `nyLand`, `moNeedle`, `moBase`, `moBoost`, `moPhase`

- 캔버스 하나. 내리막 → 점프 → 상승. 폭주족 지후가 스케치 같은 주황 손그림 차에 타고, 선은 꼬물거린다. 위에 큰 거리, 아래에 계기판 (빨간 구간은 60% ~ 끝), 화면 아래 절반이 모두 부스트 버튼. 부스트는 불꽃과 카메라, 직전 부스트는 「달 갈꺼니까~」 글씨, 폭발은 차 조각. 결과에 거리, 세뱃돈, 최고 기록, 누적 길.
- 시간은 흐른 ms 를 쌓고 한 프레임은 최대 50ms, 화면을 내리면 멈춘다.
- [ ] **Step 1: 시험.** 출발 → 바늘 0.7 에서 `pointerdown` 두 번 연속 → `nyLand` 한 번, 거리는 `moBoost` 값과 같음 · 안 누르면 `boom` · 날 때 창을 닫아도 정산 한 번 · CPU ×4 스로틀에서 프레임 중앙값 33ms 이하.
- [ ] **Step 2 ~ 4:** 실패 확인, 구현, `ph` 와 `pc` 통과와 사진. **Step 5: 커밋** `신년: 달 갈꺼니까 화면` 뒤 **사용자에게 사진을 보낸다**.

### Task 6: 윷놀이 화면
**Files:** Create `src/60-yutview.js` · Modify `ny.css`, `ny-test.js`

**Interfaces — Consumes:** Task 3 의 `nyYut…`, `nyDeck`, `nyPick`, Task 1 의 `ytMoves`

- 말 장착: 위에 네 자리, 아래에 말 스무 종 (없는 말은 그림자와 능력 글). 능력 글은 `YT_TX[id]` 한 문장씩.
- 윷판: 지후 그림이 그대로 말. 가락 넷이 실제로 던져져 떨어지고 결과를 크게. 쌓인 결과를 고르고 말을 누르면 도착할 칸, 잡힐 말, 터질 능력을 미리 보여 준 뒤 한 번 더 누르면 움직인다. 능력이 터지면 그 지후가 커지고 이름표. 상대 차례는 같은 연출을 1.4배로. 말을 길게 누르면 능력 글.
- 이기면 상대 말 넷 중 둘을 고르는 화면. 지면 새 상대. 윷이 없으면 얻는 곳 목록.
- [ ] **Step 1: 시험.** 장착 네 자리 → 시작 → 던지기를 빠르게 두 번 → 윷 1개만 줄어듦 → 말을 눌러 끝까지 한 판 (시험은 윷 99개) → 이기면 말 둘, `own` 6 · 판 중간에 새로고침 → 같은 판, 같은 `L` · 업힌 말 넷이 한 칸에 있을 때도 누를 수 있음 · 넘침 0.
- [ ] **Step 2 ~ 4:** 실패 확인, 구현, `pc`, `ph`, `sm` 통과와 사진. **Step 5: 커밋** `신년: 윷놀이 화면` 뒤 **사용자에게 사진을 보낸다**.

### Task 7: 달 랭킹
**Files:** Create `src/80-rank.js` · Modify `firestore.rules`, `tools/rules-test.js`, `index.html` (`LB_MAIN` 의 `etc` 앞에 `['moon', '달']` 은 `nyOpen()` 동안만, `lbLoad` 갈래, `lbSub` 글, `lbGhostDel`, `tstWipe` 목록)

**Interfaces — Produces:** `moRankPush()`, `moRankLoad() → { rows, me }`
- 문서 `r2moon/ny27_{uid}` = `{ nickname, best, ev: 'ny27', fav, frame, deck, rk, sk, ti, updatedAt }`. `best` 는 0.1m 정수 1 ~ 50000. 읽기는 `ev` 로 거르고 `best` 내림차순, 같으면 `updatedAt` 이 먼저인 쪽.
- 올리는 때는 `nyLand` 가 최고 기록을 넘었을 때만, `await lbBlocked()` 뒤. 거절되면 `FB.noMoon` 으로 멈추고 랭킹 칸에 「아직 기록이 없습니다」.
- [ ] **Step 1: 규칙 시험.** 만들기 ALLOW · 더 높게 고치기 ALLOW · 같거나 낮게 고치기 DENY · 50001 DENY · 남의 문서 DENY · 기간 전 DENY · 1/16 DENY. 시험마다 시각을 줄 수 있게 `test` 에 `time` 을 더한다 (기본 `NOW`).
- [ ] **Step 2:** `node tools/rules-test.js` 실패 확인. **Step 3: 규칙과 화면 구현** (시간 칸은 1798729200000 ~ 1800025200000 ms). **Step 4:** 규칙 시험 전부 ALLOW / DENY 맞음, `ny-test.js rank` (가짜 `FB`) 에서 기록 갱신 때만 쓰기 1번, 표 순서. **Step 5: 커밋** `신년: 달 랭킹`

### Task 8: 공개 준비
**Files:** Modify `index.html` (버전 R4.14 build 1, `PATCH_NOTES`), `sw.js`, `CLAUDE.md`, `docs/next.md`, `about/`
- [ ] 패치노트 (`event` 갈래, 세 줄: 지후 윷놀이 / 달 갈꺼니까~ / 신년 퀘스트 상자). 자정 전에 올려도 열리는 때가 보이게 `s` 는 `1/1 ~ 1/15`.
- [ ] `ny-test.js` 모든 갈래 동시, `node tools/aitest/ai.js`, `pt-test.js all` 과 `pcw-test.js event`, `comment-check`, 스크립트 문법. `?ai=1` 을 하루 전 (`ny=-1`) 으로 열면 신년이 어디에도 안 보이고 겨울은 그대로.
- [ ] `python tools/sw_assets.py`, `node tools/site/build.js`, CLAUDE.md 「최근 변경」.
- [ ] 다시 읽는 검토 한 번 → main 머지.
- [ ] **사용자 허락을 받은 뒤** 규칙 게시 (`node tools/rules-deploy.js`) 와 푸시. 늦어도 23:30 까지. 사이트의 `jihoo-version` 이 R4.14 인지 확인.
