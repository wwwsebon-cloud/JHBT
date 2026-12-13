# 계정 랭크 간격 개편 — 구현 계획

> 설계: `docs/superpowers/specs/2026-12-13-rank-rework-design.md` · 실행: 이 세션에서 차례로 (superpowers:executing-plans)

**목표:** 화면 랭크를 속 레벨 2마다 하나로 바꾸고, 봇 난이도는 바꾸기 전과 완전히 같게 둔다.
**방법:** `RK.LV` 하나만 바꾸고 랭크를 조건으로 쓰던 곳을 속 레벨이나 `RK.OPEN` 으로 옮긴다. `index.html` 은 파이썬 치환 (`newline=''`) 으로만 고친다.

## 놓치기 쉬운 것
- 기존 프로필을 불러오는 것만으로 ◆ 나 트로피가 변하면 안 된다.
- 예전 `rk` 가 저장된 순위 문서도 트로피 기준 랭크로 보여야 한다.
- 트로피 33 미만이면 랭크 2 여도 룬은 잠겨 있어야 한다.
- 한 판에 랭크가 둘 오르면 보상도 둘 (◆1,000).
- 져도 지금 랭크의 시작 트로피 아래로 내려가지 않는다.

## 작업
- [x] 1. 바꾸기 전 스냅샷: 레벨 1~60 × 레이팅 6 × 판 수 2 × 연패 4 마다 `botDPick` 난이도 비율, 가상 유저 × 레벨 1~60 의 `vuRunes`
- [x] 2. 시험 `tools/aitest/rank-test.js`: 위 「놓치기 쉬운 것」 + 설계의 랭크 표 → 먼저 실패하는지 본다
- [x] 3. `RK` 에 `LV: 2` · `UP_DIA: 500` · `OPEN: 3` · `runeOpen` 은 `RK.OPEN` · `botDPick` · `vuRunes` 는 속 레벨
- [x] 4. `rkSeasonRows` 가 `tr` 로 `rk` 를 다시 계산 · 해금 문구 랭크 3 · 도움말
- [x] 5. 스냅샷 비교 (차이 0) · `rank-test.js` · `rune-test.js` · 주석 · 문법 · 첫 로딩
- [x] 6. build 3 · 패치노트 · 홍보 사이트 · CLAUDE.md → 커밋 · main 머지
