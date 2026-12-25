# 지후 대여소 (1부: 필살기 · 규칙 · 픽업) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사람과 붙는 일반전에 필살기를 켜고, 지후 대여소의 규칙 · 전적 · 「단독 특종 픽업」 을 화면 없이 완성한다.

**Architecture:** 빌린 지후는 `profile.deck` · `owned` · `enh` 를 건드리지 않고, 일반전을 시작할 때만 `S.deck` · `S.enh` 에 끼운다. 그 판의 표시는 `S.rent` 하나이고 온라인 · 나간 판에도 이것을 넘긴다. 픽업은 기존 배너 구조에 열쇠 `rt` 하나를 더한다.

**Tech Stack:** `index.html` 하나 (빌드 없음 · 바닐라 JS) · 시험은 `tools/aitest/ai.js` (헤드리스 크롬 · `?ai=1`)

**Spec:** `docs/superpowers/specs/2026-12-25-jihoo-rental-design.md`

**2부 (이 계획에 없음):** 대여소 화면 · 영수증 · 앨범 화면 · 로비 표시. PC · 폰 시안을 사용자가 확정한 뒤 따로 쓴다. 1부까지는 빌리는 버튼이 없어 유저에게 대여소가 보이지 않는다.

## Global Constraints

- `index.html` 은 줄바꿈이 섞여 있다 → 파이썬 `open(P, encoding='utf-8', newline='')` 치환으로만 고친다 (치환마다 개수 확인).
- 줄 중간 설명은 `/* … */` 만. 고친 뒤 `python3 tools/comment-check.py` → 「의심 0줄」, 큰 `<script>` 를 뽑아 `node --check`.
- 시각은 `tNow()` · 날짜는 `stDay()`. `Date.now()` · `new Date()` 로 판정하지 않는다. 추첨은 `er('rent')`.
- 보상 · 소비 함수 맨 앞에 `alWhy('…')`. 값은 바로 저장하고 연출만 늦춘다.
- `firestore.rules` 는 바꾸지 않는다. 실서버로 시험하지 않는다.
- 숫자: 5분 · 하루 1회 · 금토일 18~24시 (KST) · 픽업 20% · 24시간 · 30회 · 전설 66.6% · 영웅 33% · 첫 승 ● 1,000 · 앨범 5 / 15 / 30종 ◆200 / 500 / 1,000 · 칭호 `regular` 「단골손님」.
- 클라우드에서 크롬: `--no-sandbox` 를 붙이는 래퍼를 scratchpad 에 만들어 `CHROME=<래퍼>` 로 준다 (`exec /opt/pw-browsers/chromium --no-sandbox "$@"`).
- 시험 묶음은 서로 독립이라 동시에 돌린다. 한 묶음은 1분 안.

## Review Focus

1. 5분이 **매칭 도중** 지났을 때: 매칭을 누른 때의 덱과 랭크로 끝까지 간다. 상대에게 보내는 준비물도 같아야 한다 → Task 3
2. **미니 화염을 빌려 사람과 붙을 때**: 불러내는 화염은 내 화염 지후의 랭크를 쓴다. 덱에 원래 없던 지후라 준비물에서 빠지기 쉽다. 두 화면이 같아야 한다 → Task 3
3. **대여 중에 납치로 그 지후를 얻어** 덱에 넣었을 때: 같은 지후가 두 칸이 되지 않는다 → Task 3
4. 저장된 `profile.rent` 가 망가졌거나 **시각이 미래**일 때: 대여가 영원히 안 끝나는 일이 없다 → Task 2
5. 특종 픽업이 9회 남았는데 **「다시 뽑기」 로 10회**를 누를 때: 다이아가 줄지 않는다 → Task 4

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | `RENT` 상수와 `rentNorm` (`let profile = loadProfile()` 앞) · 나머지는 `$('cuOk').onclick` 다음에 `// ═════════ 지후 대여소` 구간 |
| `tools/aitest/rent-test.js` | 새 시험 `<ult|rule|match|pickup>` · 틀은 `medal-test.js` 와 같게 |

---

### Task 1: 사람과 붙는 일반전의 필살기

따로 먼저 낼 수 있다.

**Files:** Modify `index.html` (`fmX` · `startFriendly` · `ultTap`) · Create `tools/aitest/rent-test.js`

**Interfaces:**
- Produces: `omRule(hostX: string, guestX: string) → { rk, art, ult, hp, rn }` · `fmX(m?: { deck: string[], rent: { id, rk, own } | null }) → string` (인자가 없으면 지금과 같고, 늘 `u: 1` 이 들어간다)

- [ ] **Step 1: 실패하는 시험** `ult` 묶음

```js
const X = u => JSON.stringify({ b: 'R9.9.1', r: { fire: 5 }, a: {}, s: {}, n: [], ...(u ? { u: 1 } : {}) });
// 규칙: 둘 다 있을 때만
omRule(X(1), X(1)).ult === 1; omRule(X(1), X(0)).ult === 0; omRule(X(0), X(1)).ult === 0;
omRule('', '').rk === 'none'; omRule('{망가짐', X(1)).ult === 0;
JSON.stringify(omRule(X(0), X(0))) === JSON.stringify({ ...FM_OLD, rk: 'own', art: 1, rn: 1 }); // 나머지 규칙은 그대로
JSON.parse(fmX()).u === 1;
// 방장과 손님 화면이 같은 전투 (switch-test.js 의 __REJHBT_NET_TEST · opt { col: 'omatch', ranked: true, vu: true })
// 양쪽 덱 · 배치 · 시드가 같고 화염 SSS · 필살기 쿨타임이 지나도록 45초 이상 stepCombat
host.noUlt === false && guest.noUlt === false;
host.casts > 0; // 필살기가 실제로 나갔다 (u.ultGlow 가 켜진 횟수)
JSON.stringify(host.units) === JSON.stringify(guest.units); // [side, id, 체력, x, y]
```

- [ ] **Step 2: 실패 확인** `node tools/aitest/rent-test.js ult` → `omRule is not defined`
- [ ] **Step 3: 구현**
  - `omRule` 은 `fmRule` 옆에. 준비물이 둘 다 있으면 지금 규칙 `{ ...FM_OLD, rk: 'own', art: 1, rn: 1 }`, 두 JSON 모두 `u === 1` 이면 `ult: 1`. 읽기 실패는 `ult: 0`.
  - `startFriendly` 의 `omatch` 갈래가 `omRule(mRaw.hostX, mRaw.guestX)` 를 쓴다. 친선전 (`fmRule`) 은 그대로.
  - `fmX` 의 JSON 에 `u: 1`. `m` 이 있으면 `m.deck` 을 쓰고 `m.rent` 의 지후 랭크를 `m.rent.rk` 로.
  - `ultTap`: `S.net.ranked` 이면 「온라인 필살기는 자동이에요」, 아니면 지금 글.
- [ ] **Step 4: 통과 확인** `rent-test.js ult` · `node tools/engine/switch-test.js` · `node tools/aitest/rune-test.js net` 모두 통과 (동시에)
- [ ] **Step 5: 낼 준비** build +1 · 패치노트 `system` 에 `{ tag: 'chg', t: '온라인 일반전 필살기', s: '자동 발동' }` · `node tools/site/build.js` · 첫 로딩 · 주석 · 문법 검사
- [ ] **Step 6: 커밋** `온라인 일반전에서도 필살기 (자동 · 둘 다 새 버전일 때만)`

---

### Task 2: 영업시간 · 대여 · 빌리는 랭크

**Files:** Modify `index.html` · Test `rent-test.js` (`rule`)

**Interfaces:**
- Produces:
  - `RENT = { MIN: 5, H0: 18, DAYS: [5, 6, 0], P: 0.2, PU_MS: 86400000, PU_N: 30, WIN_G: 1000, AL: [[5, 200], [15, 500], [30, 1000]] }`
  - `rentNorm(o: any) → { d, k, ids, pk, cur, rc, pu, al, ar }` (칸의 뜻은 설계의 「데이터」)
  - `rentOpen() → { on: boolean, key: string, end: number, next: number }` · 열쇠는 주말 `w<금요일 stDay>`, 긴급 `n<PU_NEW.t0>`
  - `rentRk(id) → 0..5` (0 = 못 빌림) · `rentCan(id) → '' | 'shut' | 'day' | 'busy' | 'dup' | 'lim' | 'rank' | 'deck'`
  - `rentGo(id: string, i: number) → boolean` · `rentNow() → cur | null` (5분이 지나면 null) · `rentPicks() → string[]` (추천 3칸)

- [ ] **Step 1: 실패하는 시험** `rule` 묶음 (시각은 `ST.off` 로 옮기고, 긴급 오픈은 `PU_NEW.t0` 을 옮겨 켜고 끈다)

```js
at('2027-01-08T17:59:59+09:00').on === false; // 금요일
at('2027-01-08T18:00:00+09:00').on === true; at('2027-01-10T23:59:59+09:00').on === true; at('2027-01-11T00:00:00+09:00').on === false;
at('2027-01-08T20:00+09:00').key === at('2027-01-10T20:00+09:00').key; at('2027-01-15T20:00+09:00').key !== at('2027-01-08T20:00+09:00').key;
at('2027-01-06T12:00+09:00').next === Date.parse('2027-01-08T18:00:00+09:00');
// 긴급: 수요일 낮 픽업 중이면 열림 · key 가 'n' 으로 시작 · end 는 픽업 끝 · 주말과 겹쳐도 'n'
// 랭크: [능력 있음 A → 3, A+ → 3, 필살기 있음 S → 5, SS → 5, SSS → 0] · [없음 1 → 2, 2 → 4, 3 → 4, 4 → 0] · 안 가짐 → 1
// rentGo: 처음 true · 같은 날 두 번째 'day' · 다음 날 같은 지후 'dup' · 다음 날 다른 지후 true · 닫힌 때 'shut' · 한정 'lim' · 덱 4기 'deck'
JSON.stringify([profile.deck, profile.owned, profile.enh]) === before; // 빌려도 그대로
// rentNow: 4분 59초 = 있음 · 5분 = null
// rentNorm: 없는 지후의 cur → null · t0 이 지금보다 뒤 → cur null · 문자열 · 배열 · null → 빈 기록 · normProfile({}) 에 rent 가 있음
rentPicks().length <= 3 && rentPicks().every(id => rentRk(id) > 0); // 긴급 때는 PU_NEW 의 지후가 먼저
```

- [ ] **Step 2: 실패 확인** `node tools/aitest/rent-test.js rule`
- [ ] **Step 3: 구현**
  - `rentNorm` 은 서버 시각을 모를 때도 불리니 미래 시각은 여기서 자르지 않고, `rentNow()` 와 Task 3 의 `rentTick()` 이 `t0 > tNow()` 를 끝난 대여로 본다. (시험의 「cur null」 은 `rentNow()` 로 확인)
  - 요일은 `(stDay() + 4) % 7` (0 = 일). `dayReady()` 가 거짓이면 `on: false`.
  - 후보는 `pubIds()`. 보유는 `(profile.owned[id] | 0) > 0` 으로 직접 본다 (개발자 · 테스터는 `owned()` 가 늘 참).
  - `rentRk`: 안 가짐 1 · 나머지는 설계의 표 (`ENH_SKILL[id][6]` · `ULT[id]` 가 있는지로 가른다).
  - `cur` 에 `k: 빌린 때의 열쇠` 를 같이 남긴다. `i` 는 덱에 이미 있으면 -1.
  - 평소의 추천: `puToday()` + `stDay()` 를 씨앗으로 고른 전설 · 영웅.
- [ ] **Step 4: 통과 확인** `rent-test.js rule` · 첫 로딩 오류 0
- [ ] **Step 5: 커밋** `지후 대여소: 영업시간 · 대여 · 빌리는 랭크 (화면 없음)`

---

### Task 3: 빌린 지후로 일반전 · 전적 · 반납

**Files:** Modify `index.html` (`newMatch` · `enhMatch` · `vuNetStart` · `vuNetFound` · `startFriendly` · `liveMark` · `liveForfeit` · `endMatch` · `useCount` 를 올리는 곳) · Test `rent-test.js` (`match`)

**Interfaces:**
- Consumes: `rentNow()` · `rentNorm` · `fmX({ deck, rent })`
- Produces: `rentDeck() → { deck: string[], rent: { id, rk, own } | null }` · `S.rent` (같은 모양) · `rentCount(win: boolean) → void` · `rentEnd() → void` · `rentTick() → void` · `profile.rent.rc = { id, rk, own, n, w, dm, kl, fw, pu: false }`

- [ ] **Step 1: 실패하는 시험** `match` 묶음

```js
// 안 가진 지후를 2번 칸에 → newMatch() 뒤
S.deck.a[2] === id && S.rent.id === id && enhOf('a', id) === 1; profile.deck[2] !== id;
// 덱에 있는 랭크 A 지후 → 칸은 그대로 · 랭크만
S.deck.a.join() === profile.deck.join() && enhOf('a', id) === 3 && profile.enh[id] !== 3;
// 대여 중에 얻어서 덱에 넣음 → 한 번만
S.deck.a.filter(x => x === id).length === 1;
// 디펜스 · 미러전 · 친선전 준비물 · 리더보드 덱에는 없음
S.rent == null; !JSON.parse(fmX()).r[id];
// 매칭 중 5분이 지남 (newMatch 뒤 ST.off += 6분): 판도 보내는 준비물도 빌린 그대로
S.deck.a.includes(id) && JSON.parse(fmX({ deck: S.deck.a, rent: S.rent })).r[id] === S.rent.rk;
// 미니 화염을 빌림 (화염 S): 준비물의 r.fire === 3 · 봇전의 enhOf('a', 'fire') === 3
// 온라인: startFriendly(…, { col: 'omatch', ranked: true, vu: true, rent }) 뒤 S.rent 가 남음 · 친선전과 관전은 null
// 전적: S.hist 1개 이상이면 n + 1, 빈 S.hist 로 끝난 판은 그대로 · dm 과 kl 은 내 진영의 그 지후만
// 첫 승: 골드 +1,000 은 한 번만 · 두 번째 승리에는 없음
// 나간 판: liveMark() → 새로 켠 것처럼 liveForfeit() → n + 1 · w 그대로
// 반납: 판을 하는 중에는 rentTick() 이 아무것도 안 함 · 끝난 뒤에는 cur null · rc 생김 · al[id] 기록 · 0판이면 rc 도 al 도 없음
// 안 가진 지후를 놓아도 profile.useCount[id] 가 늘지 않음 · 가진 지후를 빌리면 는다
```

- [ ] **Step 2: 실패 확인** `node tools/aitest/rent-test.js match`
- [ ] **Step 3: 구현**
  - `newMatch`: `o` 가 없을 때 `rentDeck()` 을 **한 번만** 부르고, `matchBase` 다음 · `enhMatch` 앞에서 `S.rent` 를 넣는다. `enhMatch` 는 `Math.max(내 랭크, S.rent.rk)`.
  - `matchBase` 가 `S` 를 새로 만드니 `vuNetFound` 가 지금 `S.rent` 를 `opt.rent` 로 넘기고 `startFriendly` 가 다시 넣는다 (`omatch` 이고 관전이 아닐 때만).
  - `vuNetStart` 는 `fmX({ deck: S.deck.a, rent: S.rent })`.
  - `liveMark` 가 `rent: S.rent || null` 을 남기고 `liveForfeit` 가 `matchBase` 뒤에 되돌린다.
  - `endMatch`: 일반전 보상 칸의 `save()` 앞에서 `rentCount(win)`. 친선전과 아케이드는 그 앞에서 끝나니 닿지 않는다. `cur` 가 없거나 지후가 다르면 무시한다.
  - `rentTick` 은 1초마다. `dayReady()` 이고 `S.phase` 가 idle 이고 `profile.live` 가 없을 때만 `rentEnd()` 를 부른다 (켤 때 나간 판의 정산이 먼저 되게). `rentEnd` 는 저장까지 하고 연출은 없다.
- [ ] **Step 4: 통과 확인** `rent-test.js match` · `rent-test.js rule` · `switch-test.js` · 봇전 한 판을 `g.start()` 로 시작해 오류 0 (동시에)
- [ ] **Step 5: 커밋** `지후 대여소: 일반전 덱 · 전적 · 첫 승 · 반납`

---

### Task 4: 단독 특종 픽업 · 앨범 보상

**Files:** Modify `index.html` (`rentEnd` · `puTarget` · `puGrpE` · `puOk` · `puEnd` · `pull` · `u3Pu` · `u3Recruit` · `gpBan` · `TITLES`) · Test `rent-test.js` (`pickup`)

**Interfaces:**
- Consumes: `rentEnd()` · `profile.rent`
- Produces: `rentPuId() → string` (꺼졌으면 `''`) · `rentPuLeft() → number` · 픽업 열쇠 `'rt'` · `rentAlN() → number` · `rentAlTake(i: 0 | 1 | 2) → boolean`

- [ ] **Step 1: 실패하는 시험** `pickup` 묶음

```js
// 조건을 갖춘 반납 4,000번 (매번 pk 와 pu 를 비움) → 0.17 < 비율 < 0.23
// 안 뜸: 희귀 · 일반 / 0판 / puToday() 인 지후 / PU_NEW 인 지후 / 같은 열림에서 이미 뜸 (pk === cur.k)
// 뜸: 이미 가진 전설도
// 같은 기록에서 반납을 두 번 계산하면 결과가 같다 (er('rent'))
puOk('rt') === true; /* 24시간 뒤 */ puOk('rt') === false; /* 30회 뒤 */ puOk('rt') === false;
// 9회 남음: pull(10, false, false, 'rt') 과 서명 뒤 (signed) 둘 다 profile.dia · profile.pulls · 남은 횟수가 그대로
// 전설 특종: puRoll('rt') 의 전설 중 대상 비율 0.72 ~ 0.78 (66.6% + 놓치면 다음 확정)
// 영웅 특종: 영웅 중 대상 0.28 이상 0.39 이하 · 전설이 나와도 profile.puLost 가 그대로
MILE().some(x => x[0] === 'pu:' + rentPuId()) === false;
// 배너 목록 맨 앞에 「단독 특종 픽업」 · 꺼지면 없음 · 다른 배너의 결과는 예전과 같음 (같은 씨앗으로 puRoll('td') 비교)
// 앨범: 4종 rentAlTake(0) false · 5종 true 와 ◆ +200 · 두 번째 false · 30종 (2) ◆ +1,000 과 칭호 regular
```

- [ ] **Step 2: 실패 확인** `node tools/aitest/rent-test.js pickup`
- [ ] **Step 3: 구현**
  - `rentEnd` 에서 조건이 맞을 때만 `er('rent') < RENT.P` 를 굴리고, 뜨면 `pu = { id, t0: tNow(), n: 0 }` · `pk = cur.k` · `rc.pu = true`. 이미 켜진 특종이 있으면 새것으로 바꾼다.
  - `puTarget('rt')` 는 전설일 때만 그 지후, 영웅이면 null (그러면 `puRoll` 이 `puLost` 를 건드리지 않는다). `puGrpE('rt')` 는 영웅일 때 `[그 지후]`.
  - `pull` 맨 앞에서 `pu === 'rt' && n > rentPuLeft()` 이면 알림만 띄우고 끝낸다. 서명 뒤에도 같은 함수로 다시 들어오니 한 곳이면 된다. 횟수는 다이아를 빼는 줄에서 늘린다.
  - `u3Pu`: 제목은 지후 이름 · 영웅이면 「영웅이 나오면 33% 픽업 지후」 · 남은 횟수. 10회가 안 남으면 10회 버튼은 알림만. `MILE` 은 그대로 둔다.
  - `rentAlTake` 는 `u5GW` 로 감싼다.
- [ ] **Step 4: 통과 확인** `rent-test.js ult` · `rule` · `match` · `pickup` 동시에 · 첫 로딩 · 주석 · 문법 · 모집 화면 (1280×720 · 412×915) 에서 특종 배너 사진 한 장씩 보기
- [ ] **Step 5: 문서** `CLAUDE.md` 에 「지후 대여소」 규칙 칸 (`S.rent` 만 보고 판단 · `profile.deck` 은 원래 덱 · 마일리지 목록에 넣지 않기) · `docs/next.md` 에 「2부 화면 시안」
- [ ] **Step 6: 커밋** `지후 대여소: 단독 특종 픽업 · 앨범 보상`
