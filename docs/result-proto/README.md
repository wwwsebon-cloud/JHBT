# 정산 화면 (2026-12-26 · 게임에 넣음 · 세로와 PC 새 화면이 같이 쓴다)

눌러 보는 시안: https://claude.ai/artifact/VKC41C9gnvVhiKnQk67VZM (비공개 · 그림과 글꼴은 아티팩트에 있다 · 이 폴더는 시안 코드)

- 흐름: 두 덱이 부딪힘 → 라운드마다 하트가 깨짐 → 이긴 쪽이 찢어진 경계를 밀어냄 → 내 지후가 딜 시상대로 (기둥 높이 = 준 피해) → 트로피가 날아와 숫자판과 랭크 막대 → (랭크 업 · 승급) → 보상 → 확인 한 번. 연출 중에 누르면 끝으로 건너뛴다.
- 사용자가 정한 것: 기존 느낌 (회색 · 노란 승리 · 빨간 패배 · 마름모 · 빗줄기 · VS · 흰 덱 칸) 은 살린다 · 배경에 격자 무늬를 그리지 않는다 · 끝난 전장이 뒤에 반투명하게 남는다.

## 게임 코드 (`index.html`)
- 들어오는 곳 `ptRes` (tlResult 가 부른다) → `rzData` (한 판의 값) → `rzGeo` (자리 · PC 1280 x 720 · 세로 412 x 732 ~ 915) → `rzBuild` (그리고 움직임을 만든다) → `rzSeek` (재생 · 건너뛰기). 상태 `RZ` 는 `loadProfile` 앞 (켤 때 show · banner 가 본다). 모양은 `#u3res.rzx` · 클래스 `z-…`.
- 움직임은 모두 `A(요소, [ms, 값, 가속]…)` 한 시계 위에 놓는다 → 새 연출도 setTimeout 이 아니라 A 로 · 글자가 바뀌는 것은 `tk(t => …)` · 소리는 `snd(ms, 이름, 크기)`.
- 끝난 전장: `body.rz-fld` 이면 `#screen-battle` 을 정산 뒤에 켜 두고 지후와 바닥만 보인다 (`rzFld` 가 켜고 `show` 가 끈다).
- 연출 중에 온 알림 (banner · twShow) 과 랭크 업 창은 정산에서 나간 뒤에 뜬다 (`rzHold` · `rzFlush` · `rkUpHold`).
- 트로피가 없는 모드는 보상 칸과 글만 · 경쟁전은 `S.resTp` 로 TP 막대 · 상대가 없는 모드는 바로 시상대 · 보상은 여섯까지 한 줄, 더 많으면 두 줄.
- 디펜스 · 협동 결과는 예전 그대로 (`ptDfRes`) · 3:3 은 자기 결과 화면.
- 시험: `node tools/aitest/pt-test.js result <폴더>` · `node tools/aitest/pcw-test.js battle <폴더>`.
