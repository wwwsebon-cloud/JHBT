# 홍보 사이트 PC판 — 계획

Spec: docs/superpowers/specs/2026-12-10-promo-site-design.md (「추가: PC판」)

**Global Constraints:** 휴대폰판 동작 · 모양을 바꾸지 않는다 · 휴대폰은 PC 파일을 안 받는다 · 움직임 줄이기 PC = 정적 · 생성물 (`about/index.html` 등) 은 `build.js` 로만 · 시험은 짧게 (CLAUDE.md 14번).

### Task 1: 전환 장치 · 커서
- 시험 먼저: `head()` 에 PC 판별 스크립트 (`html.pc` · `/about/css/pc.css` · `/about/js/pc.js`) · 휴대폰 조건이면 아무것도 안 넣음 (vm 으로 matchMedia 가짜).
- `pages.js` head · `about/css/pc.css` (커서 · `.pc-only` / `.mo-only`) · `about/js/pc.js` (커서 · 자석 버튼 · 카드 기울기 · 커서 빛).
### Task 2: 히어로 · 큰 글자 전환
- 시험: `renderHome` 에 `.px-float` (지후 14명) · `.px-type` · `data-hold`.
- `front.js` 마크업 · pc.js 히어로 (글자 피하기 · 시차 · 꾹 누르기) · 큰 글자 흩어짐.
### Task 3: 지후 행렬
- 시험: `.px-river` 에 모든 지후 (lazy) · 세 줄.
- 고정 + 가로 흐름 · 올림 · 끌어서 던지기 (관성).
### Task 4: 미니 전투 시연
- 시험: `.px-battle` 에 10명 · 각 스킬 글 · 순수 함수 `battleScript(seed)` 가 같은 시드 → 같은 결과 · 한쪽 전멸로 끝남.
- 스크롤로 재생되는 타임라인 · 누르면 스킬.
### Task 5: 카드 더미 · 특징 · 마무리 · 도감 페이지
- 시험: `.px-deck` 카드 (앞 그림 · 뒤 서사) · `data-drag`.
- 기울기 · 뒤집기 · 스와이프 · 특징 큰 글자 · 자석 버튼 · 도감 목록 / 상세 기울기.
### Task 6: 시험 · 리뷰 · 머지
- `smoke.js --pc` (1440×900) · 휴대폰 스모크 · 최종 리뷰 · CLAUDE.md 한 줄 · main 머지.

## Review Focus
- 휴대폰에서 PC 파일 · PC 칸 그림을 받지 않는가 · 창 크기를 바꿀 때 (PC ↔ 좁게) 깨지지 않는가 · 터치 노트북 · 움직임 줄이기 · 키보드로 누를 수 있는가 (꾹 누르기 · 던지기 대신 버튼).
