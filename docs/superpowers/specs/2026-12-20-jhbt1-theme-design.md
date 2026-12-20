# 로비 테마 「지후배틀1」 (v8.1 브루탈) — 설계 (2026-12-20)

## 왜
- 예전 지후배틀1 (R1 · v8.0 ~ v8.1) 을 하던 유저를 위한 테마. 「옛날 그 화면」 그대로 하고 싶은 사람에게.
- 범위: 처음엔 C (모든 화면 새로) 로 시작했다가 사용자가 **A (홈은 v8.1 판 · 나머지 화면은 ui5 에 v8 옷)** 로 바꿨다 (2026-12-20). 아래 「화면 목록과 순서」는 나중에 화면을 하나씩 v8 판으로 옮길 때의 순서로만 남긴다.

## 목표 · 아닌 것
- 목표: 테마를 고르면 로비 홈과 탭 · 창이 v8.1 브루탈 모양 (굵은 검정 테두리 · 딱딱한 그림자 · 흑백 + 노랑 `#ffd23f` · Archivo Black + Noto Sans KR) 으로 보인다. 기능은 지금 게임 (R4.x) 그대로 (값 · 버튼은 지금 것).
- 아닌 것: 예전 게임 규칙 · 모드 (야추 · WWE · 경매 · 2:2) 되살리기 · 전투 화면 바꾸기 · v8.1 코드 옮겨 붙이기 (모양만 참고해 새로 짠다).
- 실패로 볼 것: 테마를 바꾸면 기능이 빠지는 것 (지금 ui5 에서 되는 버튼이 v8 에서 없음) · 다른 테마 (시즌 패스 · 들판 · 크림슨) 가 깨지는 것.

## 참고 자료
- v8.1 코드: `git show origin/archive/v8.1:index.html` (19MB · 큰 스크립트가 `(function(){ … })` 로 감싸져 밖에서 함수를 못 부른다).
- 브루탈 CSS: 그 파일의 `<style id="jb-brutal">` (7907 ~ 8539 줄 · `html.ui-brutal` · 변수 `--jb-k #000` · `--jb-w #fff` · `--jb-r #ffd23f` · `--jb-num` Archivo Black).
- 화면 칸: `id="screen-<이름>"` (lobby · draft · gacha · shop · quests · leaderboard · chat · patch · inventory · attendance · achievements · end · complobby · compdraft).
- 모습 보기: `.superpowers/v8/` (git 밖) 에 `git archive origin/archive/v8.1 index.html icons sfx emo` 를 풀고 바깥 주소를 막은 크롬으로 연다 (로그인 창을 감추고 `#screen-<이름>` 에 `active` 를 붙여 찍는다 · 스크립트는 scratchpad `v8shot.js` 를 다시 만들면 된다 — 실서버에 닿지 않게 `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1`).

## 방법 (고른 것)
- **ui5 위의 셋째 ui5 테마 `v8`** (`U5TH` 에 `['v8', '지후배틀1']`) → 새로고침 없이 바뀐다 · 값은 지금 `u3Vals` → `u4Extra` → `u5Extra` 를 그대로 쓰고 모자란 것만 `u8Extra(sc)` (`sc.u8`).
- **템플릿 합치기**: `<template id="ui8Tpl">` 에는 v8 칸만 둔다. 칸마다 `data-u8="<바꿀 ui5 칸>"` (`top` = 위 띠 `div.u5-top` · `nav` = 아래 줄 `nav.u5-nav` · 그 밖은 ui5 의 맨 위 `sc-if` 의 value 글자 그대로, 예: `{{ u3.isMain }}`). 처음 쓸 때 `ui5Tpl` 을 복제하고 그 칸들을 v8 칸으로 바꿔 끼운 합친 템플릿을 한 번 만들어 둔다 (`u8Tpl()`). 공용 창 (메뉴 · 구매 · 확인 · 토스트 · 아직 안 옮긴 창) 은 ui5 그대로 따라온다.
- **옮긴 화면만** `U8_DONE` 에 열쇠 (`u5Key` 와 같은 열쇠) → `u2Render` 가 `u5 && u5Th() === 'v8' && U8_DONE.has(key)` 이면 합친 템플릿 · 아니면 ui5 그대로. `u8Extra` 가 오류면 그 차례는 ui5 (`u8Fail`).
- 표시: `#ui2.u8m` · `body.u8-on` (v8 테마를 고른 동안) · 템플릿 루트 클래스 `u3 u4 u5 u8` (공용 창이 ui5 모양을 그대로 쓰게).
- CSS `/* u8-css-begin */` ~ `end` · 클래스 `u8-` · 선택자 `.u4.u5.u8 .u8-…` · 인라인 색 금지 · 글꼴은 테마를 고를 때만 구글 글꼴 (Archivo Black · Noto Sans KR 500/700/900) 을 뒤에서 받는다 (첫 로딩을 막지 않는다).
- 버린 것: v8.1 CSS 78KB 를 통째로 옮기기 (클래스 · 구조가 달라 대부분 안 맞는다) · ui4 를 노랗게 칠하기 (ui4 는 지우는 중).

## 화면 목록과 순서 (열쇠 → v8.1 참고 칸)
1. `main` 로비 홈 → `screen-lobby` (이번 세션)
2. `units` 지후 탭 · `ov:deck` → `screen-draft`
3. `recruit` 모집 → `screen-gacha`
4. `shop` 상점 · `ov:mileage` · `ov:arcade-shop` → `screen-shop`
5. `ov:quest` · `ov:achievement` · `ov:attendance` → `screen-quests` · `screen-achievements` · `screen-attendance`
6. `rank` 랭킹 · `ov:records` → `screen-leaderboard`
7. `arcade` (이벤트 탭) · `pg:comp` · `pg:tower` · `pg:sandbox` → `screen-complobby` · `screen-compdraft`
8. `ov:post` 우편 · `ov:inventory` → `screen-inventory`
9. `ov:profile` · `ov:player` · `pg:social` · `ov:community` → `screen-chat`
10. `ov:news` · `ov:patch-notes` · `ov:magazine` · `ov:season-pass` · `ov:starfall-7-days` · `units-emo` → `screen-patch` 등 · v8.1 에 없는 창은 브루탈 문법으로 새로
11. 공용 창 (메뉴 · 구매 확인 · 작은 창 틀 · 결과 화면) — 마지막
- v8.1 에 없는 기능 (룬 · 디펜스 · 협동 · 시즌 패스 · 마일리지) 은 같은 문법으로 새로 짠다.

## 로비 홈 (1단계) 배치 — v8.1 `screen-lobby` 를 따름
- 왼쪽 검은 판 (화면 폭 약 40%): 머리 `JIHOO BATTLE — 지후배틀` · 버전 (노랑) · 큰 로고 `JH` / `BT` (흰 글씨 + 노랑 그림자) · 대표 지후 큰 그림 (`favChar()`) · 아래 두 칸 = 이벤트 (`u5.ev`) · 오늘의 픽업 (`u4.pu`).
- 오른쪽 흰 판: 위 줄 = 랭크 칩 (프로필 · 트로피) · 에너지 · 골드 · 다이아 · 소식 (패치노트) · 우편 · 메뉴 (검은 네모) → 속보 띠 (`news1`) → 퀘스트 칸 (`u5.qs`) → 「어떤 싸움을 할래?」 모드 칸 (지금 모드 목록 · 고른 모드는 노랑) → 메뉴 버튼 줄 (지후 · 모집 · 상점 · 아케이드 · 룬 · 랭킹) → 작은 버튼 줄 (출석부 · 업적 · 열쇠 상자 · 인벤토리 · 패치노트 · 디스코드) → 덱 5칸 + 큰 노란 「전투 시작 GO→」 (부스트 칩 위).
- 아래 탭 줄 (`nav.u5-nav`) 은 v8 홈에서 숨긴다 (v8.1 에 없음 · 메뉴 버튼 줄이 대신).

## 내 판단으로 정한 것
- 테마 이름 「지후배틀1」 · 설정 미리보기 칸은 흑백 + 노랑 세 줄.
- 모드 칸은 지금 게임의 모드 고르기 (`u3` 의 모드 목록 · 없으면 `goArc` 등 기존 함수) 를 그대로 부른다 · 잠긴 모드는 점선 테두리 (v8.1 과 같게).
- 첫 단계에서 옮기지 않은 화면은 ui5 로 보인다 (ui5 를 옮길 때와 같은 방식).

## 빌더에게 남긴 것
- 화면마다 v8.1 모습을 한 장 찍어 보고 같은 배치로 짠다 · 값 이름은 ui5 칸에서 가져온다 · 단계마다 `docs/next.md` 「v8 테마 진행」 에 체크.
