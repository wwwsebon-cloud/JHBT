# 지후 설명글 말투 바꾸기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 지후 설명글 (간이 · 첫 줄 · 도감 · 랭크 S · 필살기) 을 확정된 말투 기준으로 모두 고치고, 검사기로 그 기준과 숫자를 지킨다.

**Architecture:** 파이썬 도구 3개 (`tools/voice/`) — `voice_lib.py` 가 `index.html` 에서 지후마다 글 칸의 값과 위치 (span) 를 뽑고, `voice-apply.py` 가 묶음 JSON 을 그 위치에 끼워 넣고, `voice-check.py` 가 말투 규칙과 고치기 전 숫자 (`base.json`) 를 대조한다. 글은 사람이 (= 실행자가) 묶음 JSON 에 쓴다. 화면은 `flav` 칸 하나만 더한다.

**Tech Stack:** Python 3 (표준 라이브러리 · `unittest`) · `index.html` (빌드 없음) · `node --check` · `node tools/aitest/ai.js`

**Spec:** `docs/superpowers/specs/2026-12-07-voice-rewrite-design.md` (말투 기준 · 기준 샘플 원문은 거기에만 있다 · 글을 쓰기 전에 반드시 읽는다)

## Global Constraints

- 대답 · 주석 · 커밋 메시지 한국어 (`CLAUDE.md`).
- `index.html` 은 CRLF · LF 섞임 → 파이썬 `open(P, encoding='utf-8', newline='')` 로만 읽고 쓴다 · Edit 도구 금지.
- 줄 중간 `//` 주석 금지 (`/* */`) · 수정 뒤 `python tools/comment-check.py` 「의심 0줄」.
- 문법: 가장 큰 `<script>` 를 뽑아 `node --check`.
- 첫 로딩: `node tools/aitest/ai.js` → `"errors":[]` · 브라우저 시험은 짧게 · 실패하면 1번만 다시.
- 말투 기준은 spec 「말투 기준」 그대로 · 눈금 = 롤롤 0 ~ 워즈 10 중 **4.5**.
- 숫자는 코드가 기준 · 설명과 코드가 어긋나면 안 된다.
- `passive` · `skill.desc` 의 숫자 `<b>…</b>` 강조는 지금처럼 둔다 (화면 관례 · 내 판단) · `CHAR_INFO` · `flav` 에는 태그 없음.
- 스크린샷 · 임시 파일은 scratchpad · 커밋 전 `git status`.
- 브랜치 `claude/hopeful-gates-qk95ms` 에 커밋 · 푸시 (PR #196) · main 머지는 마지막에 사용자에게 묻는다.

## Review Focus

1. 새 글에 작은따옴표 `'` · 백슬래시가 들어감 → JS 문자열이 깨지지 않게 apply 가 `\'` 로 바꾼다 (Task 3 테스트).
2. 같은 문구가 여러 지후에 똑같이 있음 → 전역 치환이 아니라 그 지후의 span 만 바뀐다 (Task 1 · 3 테스트).
3. `CHAR_INFO` 가 코드로 붙는 줄 (`출격제한` unshift · 코인 시세 getter) → 추출은 리터럴 줄만 · 붙는 줄은 건드리지 않는다 (Task 1 테스트).
4. `<b>` 태그 · `\n` 목록 줄이 길이 · 숫자 검사를 흐림 → 검사 전에 태그를 벗기고 목록 줄 (`♠:` 처럼 기호 + 콜론으로 시작) 은 단문 경고에서 뺀다 (Task 2 테스트).
5. `flav` 가 없는 지후 (변신 · 소환체 · 아직 안 쓴 지후) → 빈 상자 없이 아무것도 안 그린다 (Task 4 확인).

---

### Task 1: 추출기 `voice_lib.py` + 고치기 전 스냅숏

**Files:**
- Create: `tools/voice/voice_lib.py` · `tools/voice/test_voice.py` · `tools/voice/fixture.html` · `tools/voice/base.json` (생성물 · 커밋)

**Interfaces:**
- Produces: `extract(s: str) -> dict[str, dict[str, Field]]` — 지후 id → 칸 이름 (`flav` · `passive` · `desc` · `info` · `r6` · `ult`) → `Field = {'v': str, 'a': int, 'b': int}` (`v` = 따옴표 안 원문 그대로 · `a`/`b` = `s` 안 따옴표 안쪽 시작 · 끝). `info` 는 `{'v': [[k, v], …], 'a', 'b'}` (`a`/`b` = 그 지후 `[[…]]` 리터럴 전체).
- Produces: `plain(t: str) -> str` (태그 제거 · `\'` → `'` · `\\n` → 줄바꿈) · `nums(t: str) -> list[str]` (`plain` 뒤 `\d+(?:\.\d+)?` 전부).
- Produces: CLI `python tools/voice/voice_lib.py --save` → `tools/voice/base.json` = `{id: {칸: 숫자 목록}}`.

- [ ] **Step 1: fixture 와 실패하는 테스트**

`fixture.html` 에 진짜 모양을 흉내 낸 작은 `CHARS` (지후 3명 · 둘은 같은 `passive` 문구 · 하나는 `skill: { … desc: '…' }` · 하나는 `\'` 들어간 글) · `const CHAR_INFO = {` (줄 2개 · 하나는 `\n` 목록) 뒤에 `['x'].forEach(id => { (CHAR_INFO[id] …).unshift([...]) })` 한 줄 · `const ENH_SKILL = {` · `const ULT = {` 를 넣는다.

```python
def test_extract_spans(self):
    s = open(FX, encoding='utf-8', newline='').read(); E = extract(s)
    self.assertEqual(s[E['a1']['passive']['a']:E['a1']['passive']['b']], E['a1']['passive']['v'])
    self.assertNotEqual(E['a1']['passive']['a'], E['a2']['passive']['a'])   # 같은 문구 · 다른 위치
    self.assertEqual(E['a3']['info']['v'][1][1].count('\n'), 2)            # 목록 줄
    self.assertNotIn('출격제한', [k for k, _ in E['a1']['info']['v']])       # unshift 줄은 안 뽑음
    self.assertIn('r6', E['a1']); self.assertIn('ult', E['a2'])
def test_nums(self):
    self.assertEqual(nums('반경 <b>1.2칸</b> · <b>SP 5</b>'), ['1.2', '5'])
```

- [ ] **Step 2:** `python3 -m unittest tools/voice/test_voice.py -v` → FAIL (`extract` 없음)
- [ ] **Step 3: `extract` · `plain` · `nums` 구현** — 지후 구간은 `\n  <id>: { name: '` 부터 다음 `\n  \w+: { name:` 까지 (CHARS 안에서만) · 따옴표 문자열은 `'(?:[^'\\]|\\.)*'` · `desc` 는 그 구간의 `skill:` 뒤 첫 `desc:` · `CHAR_INFO` 는 `const CHAR_INFO = {` ~ 다음 `\n};` 사이 `\n  <id>: [[` 줄 · `ENH_SKILL` 은 `<id>: { 6: { name: '…', desc: '…'` 의 desc · `ULT` 는 `<id>: { name: '…'` 줄의 `desc:`.
- [ ] **Step 4:** 테스트 PASS · 그리고 진짜 파일로 `python3 tools/voice/voice_lib.py --save` → 지후 수 출력이 `grep -c "^  [a-z0-9_]*: { name: '" index.html` 근처인지 (± 숨김 지후) 확인.
- [ ] **Step 5: 커밋** `도구: 지후 설명글 추출기와 고치기 전 숫자 스냅숏`

### Task 2: 검사기 `voice-check.py`

**Files:**
- Create: `tools/voice/voice-check.py` · Modify: `tools/voice/test_voice.py`

**Interfaces:**
- Consumes: `extract` · `plain` · `nums` · `base.json`.
- Produces: `check(E: dict, base: dict, allow: dict) -> tuple[list[str], list[str]]` (실패 · 경고 · 줄마다 `id 칸: 이유`) · `allow = {id: {'drop': [숫자…], 'add': [숫자…]}}` (`tools/voice/allow.json` · 묶음마다 의도한 숫자 변화를 쌓는다).
- CLI: `python tools/voice/voice-check.py [--ids a,b,…]` → 실패가 있으면 종료 코드 1 · 마지막 줄 `실패 N · 경고 M`. `--ids` 없으면 `flav` 가 있는 (= 고친) 지후만.

규칙 (spec 「말투 기준」 · 실패 = F · 경고 = W):
- F: ` · ` · `「` · `」` · `그 누구보다` · `라고 합니다` · `라는 소문` · 문장 시작 `그는 ` · `~하는 지후입니다` 꼴 (`지후입니다.` 로 끝나는 `flav`) · 숫자 조각 문장 (`^(SP\s*)?\d+(\.\d+)?(초|칸|%)?\.$`) · 글 안 `(패시브)` · `(스킬)`.
- F: **숫자 대조** — 지후마다 (모든 칸을 합친) `Counter(nums)` 를 base 와 비교 · 빠진 숫자가 `allow.drop` 에 없거나 새 숫자가 `allow.add` 에 없으면 실패.
- W: 태그를 벗긴 문장 (`.` `!` `?` 로 나눔) 이 15자 미만 · 목록 줄 (`^[♠♣♥♦\w]{1,3}:`) 제외.
- 전체 (고친 지후들) W: `flav` 느낌표 비율 > 1/3 · 해요체 (`요[.!]$`) `flav` 비율 > 1/10 · 첫 어절이 같은 `flav` 3개 이상 (이름 어절 `XX 지후는` 은 빼고 그다음 어절).

- [ ] **Step 1: 실패하는 테스트** — 규칙마다 한 줄 fixture 문자열로 `check` 가 해당 `id 칸` 을 F / W 목록에 넣는지 (` · ` · 숫자 조각 · `SP 5를 모으면` 은 통과 · 「공격하지 않습니다.」 W · `♠: 150%` 는 W 아님 · 숫자 1100 이 빠지면 F · `allow.drop` 에 `1100` 이 있으면 통과).
- [ ] **Step 2:** FAIL 확인 · **Step 3:** 구현 · **Step 4:** PASS + 진짜 파일에서 `--ids fire,ice` 로 지금 글이 F (` · ` 등) 를 내는지 확인 (검사기가 지금 글을 잡아내야 맞다).
- [ ] **Step 5: 커밋** `도구: 설명글 말투 · 숫자 검사기`

### Task 3: 적용기 `voice-apply.py`

**Files:**
- Create: `tools/voice/voice-apply.py` · Modify: `tools/voice/test_voice.py`

**Interfaces:**
- Consumes: `extract`.
- 묶음 파일 `tools/voice/batches/<NN>.json`: `{"ids": {"<id>": {"flav"?: str, "passive"?: str, "desc"?: str, "info"?: [[k, v], …], "r6"?: str, "ult"?: str, "drop"?: [숫자], "add"?: [숫자]}}, "raw"?: [[old, new, cnt]]}` · 없는 칸은 그대로 · 글은 **사람이 읽는 원문** (따옴표 이스케이프 없이 · `info` 줄바꿈은 진짜 줄바꿈).
- Produces: `apply(s: str, batch: dict) -> str` · CLI `python tools/voice/voice-apply.py tools/voice/batches/NN.json` (index.html 을 고쳐 쓰고 `drop` · `add` 를 `allow.json` 에 합친다 · `raw` 는 `s.count(old) == cnt` 모두 확인 뒤에만 · 하나라도 틀리면 아무것도 안 쓰고 종료 1).
- `flav` 가 없던 지후는 그 지후 구간의 `name: '…', ` 바로 뒤에 `flav: '…', ` 를 넣는다.

- [ ] **Step 1: 실패하는 테스트** — fixture 에 apply 후: `'` 가 든 글이 `\'` 로 들어가고 다시 `extract` 하면 `plain` 값이 원문과 같다 · 같은 문구를 가진 두 지후 중 하나만 바뀐다 · `info` 의 줄바꿈이 `\n` 으로 들어간다 · `flav` 가 `name` 뒤에 새로 생긴다 · `raw` cnt 가 틀리면 원본 그대로.
- [ ] **Step 2:** FAIL · **Step 3:** 구현 (span 을 뒤에서부터 끼워 넣는다) · **Step 4:** PASS
- [ ] **Step 5: 커밋** `도구: 설명글 묶음 적용기`

### Task 4: `flav` 를 지후 탭 간이 설명 · 지후 상세에 보이기

**Files:**
- Modify: `index.html` — 값: `hasPas: !!c.passive, pas:` 가 있는 두 줄 (지후 탭 `p = {…}` · 지후 상세 `det: {…}` 쪽) 에 `hasFl: !!c.flav, fl: c.flav || ''` · 템플릿: `u3.un.p.hasPas` (ui3 · ui4 둘) 와 `u3.ov.det.hasPas` (ui3 · ui4 둘) 의 `<sc-if>` **바로 앞**에 `<sc-if value="{{ u3.un.p.hasFl }}"><p class="u4-fl">{{ u3.un.p.fl }}</p></sc-if>` (상세는 `u3.ov.det`) · CSS `.u4-fl` (기울임 없이 · 본문보다 한 단계 흐린 색 · 다크 `body.u4-dark` · ui3 는 같은 클래스에 ui3 색).
- 전투 설명창 · 목록 · 고르기 창은 손대지 않는다.

- [ ] **Step 1:** 파이썬 치환 (`r(old, new, cnt)` · 개수 확인) 으로 위 네 템플릿 · 두 값 · CSS 를 넣는다 · 시험용으로 `fire` 에만 Task 3 적용기로 `flav` 하나 (spec 화염 샘플).
- [ ] **Step 2:** `python tools/comment-check.py` 「의심 0줄」 · `node --check` · `node tools/aitest/ai.js` `errors: []`.
- [ ] **Step 3:** `ai.js` 모듈로 지후 탭에서 화염 지후를 고르고 (`u2Set` 으로 탭 · 선택) 스크린샷 1장 (scratchpad) → 첫 줄이 패시브 위에 보이고 · `ice` (flav 없음) 는 빈칸이 없는지 `g.js` 로 `.u4-fl` 개수 확인.
- [ ] **Step 4: 커밋** `화면: 지후 첫 줄 (flav) 칸`

### Task 5: 기준 10명 (묶음 00)

**Files:** Create `tools/voice/batches/00.json` · Modify `index.html` (적용기로)

- [ ] **Step 1:** spec 「기준 샘플」 의 10명 (`fire` · `ice` · `assassin` · `shield` · `heal` · `fisher` · `lonely` · `dealer` · `magic` · `burner`) 의 `flav` · `passive` · `desc` 를 **spec 원문 그대로** 넣는다 · 숫자에는 지금처럼 `<b>` (Global Constraints) · 이어서 그 10명의 `info` · `r6` · `ult` 를 spec 「상세」 · 「규칙 문장」 기준으로 새로 쓴다 (`heal` 의 `info` 는 spec 예 그대로) · 지운 예외의 숫자는 `drop` 에.
- [ ] **Step 2:** `python3 tools/voice/voice-apply.py tools/voice/batches/00.json` → `python3 tools/voice/voice-check.py` → 실패 0 · 경고는 하나씩 읽고 고치거나 이유를 적는다.
- [ ] **Step 3:** 주석 · 문법 · 첫 로딩 (Task 4 Step 2) · 지후 탭 스크린샷 1장 (마탄) 을 사용자에게 보여 준다 (**멈추지 않는다** · spec).
- [ ] **Step 4: 커밋** `설명글: 기준 지후 10명 새 말투`

### Task 6: 묶음 01 (30명) → 사용자 눈금 확인

- [ ] **Step 1:** 남은 지후 목록 뽑기 — `extract` 의 id 중 `flav` 없는 것 · 등급 · 역할이 섞이게 30명씩 묶음 순서를 정해 `tools/voice/batches/ORDER.txt` 에 적는다 (숨김 변신 지후 · 소환체 = `Object.defineProperty(CHARS, id, { enumerable: false })` 된 것은 `flav` 없이 규칙 칸만).
- [ ] **Step 2:** 묶음 01 을 쓴다 — 지후마다 먼저 그 지후의 지금 `passive` · `desc` · `info` · `r6` · `ult` 를 읽고 (숫자는 코드가 기준 · 의심나면 그 지후 코드 확인) spec 기준과 기준 샘플을 옆에 두고 쓴다 · `atkText` 가 문장이면 `raw` 로.
- [ ] **Step 3:** apply → check 실패 0 → 주석 · 문법 · 첫 로딩.
- [ ] **Step 4: 커밋 · 푸시** 하고 **멈춘다**: 사용자에게 묶음 01 에서 5명 (등급 섞어) 의 간이 설명을 대답에 붙이고 「롤롤 0 ~ 워즈 10 중 몇」을 묻는다 · 답에 맞춰 spec 기준 · 묶음 01 을 고친 뒤 다음으로.

### Task 7: 나머지 묶음 (02 ~ 끝)

- [ ] 묶음마다 Task 6 Step 2 ~ 3 → 커밋 (`설명글: 묶음 NN`) · 다섯 묶음마다 푸시 · 끝나면 `python3 tools/voice/voice-check.py --ids all` 실패 0 · 경고 목록을 보고 몰려 있는 틀 (같은 첫 어절 · 느낌표 비율) 을 고친다.

### Task 8: 규칙 고정 · 패치노트 · 마무리

**Files:** Modify `CLAUDE.md` · `index.html` (메타 · `PATCH_NOTES`)

- [ ] **Step 1: `CLAUDE.md`** — 「신규 지후 체크리스트」의 `passive` · `skill.desc` · `CHAR_INFO` 말투 줄 (「쉽게 · ~니다 · 한두 문장」 · 「`CHAR_INFO` 값은 조사까지 갖춘 `~니다` 문장」 · 「` · ` 로 이어 붙이지 않는다 · 누가 · 언제 …」) 을 spec 기준 요약 (4.5 · 첫 줄 `flav` · 단문 이어 붙이기 · 숫자 바뀌는 예외만) 으로 바꾸고 spec 경로를 가리킨다 · 「업데이트 때 할 일」 4번 검사에 `python tools/voice/voice-check.py` · 신규 지후는 `flav` 도 쓴다.
- [ ] **Step 2:** build +1 (`<meta name="jihoo-build">`) · `PATCH_NOTES` 오늘 (R3.17) 항목의 `system` 칸에 한 줄 `{ tag: 'chg', t: '지후 설명 새로 씀' }` (패치노트 규칙 · 압축) · `build: [처음, 끝]` 의 끝을 올림.
- [ ] **Step 3:** `python tools/comment-check.py` · `node --check` · `node tools/aitest/ai.js` · `python3 -m unittest tools/voice/test_voice.py` · `voice-check.py --ids all` 실패 0.
- [ ] **Step 4: 커밋 · 푸시** (`R3.17 build N: 지후 설명 새 말투`) · PR #196 본문 갱신 · 사용자에게 main 머지 여부를 묻는다 · `CLAUDE.md` 「최근 변경」 한 줄.
