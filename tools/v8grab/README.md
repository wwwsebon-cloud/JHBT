# v8grab — 지후배틀1 테마 4화면을 v8.1 과 똑같이 (2026-12-20 · 이어하기 메모)

사용자 지시: 「8.1하고 토씨 하나 틀리지 않는 레이아웃으로. 없는 버튼은 적당히 추가.」 (지후 탭 · 모집 · 퀘스트/업적 · 인게임 HUD)

## 방식 (추측하지 않고 v8.1 실제 화면에서 뽑는다)
1. v8.1 보관본: `git archive origin/archive/v8.1 index.html manifest.webmanifest icons sfx emo | tar -x -C .superpowers/v8` (git 밖).
2. 보관본 `index.html` 의 게임 IIFE 끝 `})();` 바로 앞에 훅 한 줄을 넣는다 (로그인 없이 안쪽 함수 호출 · 서버 안 씀):
   `window.__v8 = { ev: function (c) { return eval(c); } };`
3. `node tools/v8grab/v8grab.js .superpowers/v8 <출력폴더> tools/v8grab/steps.json` → 화면마다 `<이름>.json` (실제로 적용된 CSS 규칙 · 키프레임 · 변수 · 마크업) + `<이름>.png` (헤드리스 · 바깥 주소 차단 · 글꼴은 없음).
   - `steps.json` 의 `inject` = 받음 · 받기 가능 · 잠김 같은 상태 요소를 잠깐 복제해 그 상태 규칙도 뽑는다.
   - 전투 HUD 는 `steps-b.json` (로비 먼저 → `startMatch('ranked')`).
   - v8.1 실제 html 상태 = `ui-classic` (늘 켬) + `ui-v7` + `ui-brutal` + `data-theme="light"`.
4. `python tools/v8port.py out.css <json…>` → 게임용 CSS (`#u8root` 머리 · id 는 `u8_` · 키프레임 `u8k-` · `font` 줄임말을 잃는 5곳은 `SHFIX`).
5. 게임 마크업은 v8.1 마크업 그대로 + **원본 id 를 `u8_` 붙여 그대로** (v8.1 CSS 가 `#m6OddsBars` 같은 id 로 모양을 준다 · 빠지면 안 보인다).
6. `patch_v8real.py` 가 index.html 에 넣은 것 (이미 적용 · main a731a9f): u8-css 안 v8grab 블록 + 감싸개 · `ui8Tpl` 의 지후 탭 · 모집 (`tpl-gacha.html`) · 퀘스트 (`tpl-q.html`) 칸 · `u8Extra` 값 (`u8gq.js`) · 덱 카드 「빼기」 · Pretendard 글꼴.
7. 확인: `node tools/v8grab/g5.js units,gacha,quest,ach,main` (게임 안 사진 → 이 폴더에 `g-*.png` · 커밋하지 말 것).

## 끝난 것
- 지후 탭 (덱 설정) · 모집 (일반 · 픽업 스포트라이트) · 일일 퀘스트 · 메인 퀘스트 · 업적: 빈 페이지 비교는 원본과 픽셀 동일 · 게임 안 사진도 v8.1 배치.
- v8 옷의 `border-radius:0 !important` 는 `#u8root` 안을 뺐다.

- **인게임 HUD** (2026-12-20): `u8hud.js` (마크업 · 값 비추기) + `u8hud.css` (자리 · 폰) → `python tools/v8grab/patch_hud.py <v8port 결과.css>` 가 index.html 에 넣는다 (다시 돌려도 된다 · `u8hud-js` · `u8hud-css` 표시 사이를 바꿈).
- **전장** (2026-12-20 · 모든 모드 · 2D 고정): `u8field.css` (격자 종이 · 칸 · 진영 이름표 · 배치 화면 지후 · 라운드 시작 / WIN · LOSE / 결정적인 순간 / 스킬 콜아웃 · `@F` = 전장 머리 · `@C` = 전투 중 → `patch_hud.py` 가 펼친다) + `u8field.js` (전투 중 지후는 캔버스라 `u8Body` · `u8Bar` · `u8Lv` · `u8Num` 이 같은 모양으로) · 치수는 원본 `getComputedStyle` 값 × 1.25 (원본 한 칸 60px → 게임 75px) · 원본과 다른 것: 체력 숫자 8.5 → 13px · 「결정적인 순간」 글씨 흰색 → 검정 (밝은 바탕에서 안 읽힘) · 우리가 왼쪽 · 3 × 5칸.
  - CSS 는 `steps.json` 6화면 + `steps-b.json` 의 `hud-*` 4개 (배치 · 전투 × 위 띠 · 아래 독 · 데스매치 · 긴급 타이머 · 배속 배지 상태까지 켜고 뽑음) 를 `v8port.py` 에 같이 넣어 만든다.
  - 아래 줄도 v8.1 마크업 그대로: 배치 = `pool-card` (동그란 초상화 · 이름 · HP ATK) + 원본 「진형」 줄 자리에 **토큰 줄** (보유 · 업그레이드 · 리롤 · 전투 시작 · `u8Pool`) · 전투 = `v41-card` (스킬 고리 · 체력 · 글자 · `u8Dock` · 필살기가 차면 노란 테두리 → 눌러서 씀) · 게임의 `.tray` · `#ubar` 는 숨기고 값과 함수 (`choosePick` · `tokUp` · `tokReroll` · `tokSkip` · `ultTap` · 끌어 놓기 `DRG`) 만 쓴다.
  - 배치는 원본대로 「독 → 그 아래 카드 줄」 · 「배치」 (배치 단계) · 「접기」 (전투) 로 접는다 · 더한 버튼은 「설정」 하나.
  - 원본과 일부러 다른 것: 승률 글자가 EMOTE 버튼 밑으로 파고들던 것을 막대 끝에 맞춤 · 내 라이프를 배치 단계에도 보임 · 전투 중 상태 줄에 토큰.
  - 튜토리얼 · 3:3 · 샌드박스 · 디펜스 · 릴스는 예전 HUD (눌러야 할 칸 · 여섯 명 프로필이 거기 있다) → 예전 위 띠 CSS 를 남겨 둠.
- **매칭 · VS · 결과 · 작은 창** (2026-12-20): `u8win.css` (자리 · 폰 · 작은 창 공통 틀 `@W @T @X @P @Q` = `patch_hud.py` 의 `WIN` 이 창 id 로 펼친다) + `u8win.js` (`U8W` · `u8MmDraw` 매칭 · `u8Vs` · `u8Settle` 결과 1쪽 덱 → 2쪽 보상). CSS 는 `steps.json` 화면 + `lockd · mm1 · mm2 · vs1 · vs2 · endpre · res1 · res2` 를 같이 넣어 만든다.
  - 얹은 판 `.u8ov` 은 기준 높이 (PC 720 · 결과 780 · 폰은 `U8W.K`) 로 그린 뒤 `--k` 로 줄인다 · 폰 결과 1쪽은 덱을 좌우로.
  - 디펜스 · 협동 · 튜토리얼 · 3:3 · 관전 결과는 게임 것 그대로.
- **폭 규칙은 `@container`** (2026-12-20): v8.1 의 `@media (max-width …)` 를 `patch_hud.py` 가 `#u8root` 컨테이너 기준으로 바꾼다 (로비는 1170×540 판을 줄여 그려서, 화면 폭으로 재면 폰에서 지후 탭이 한 줄 3기가 됐다 · 원본은 4기 · PC 6기).
- 폰 크기로 원본을 뽑을 때: `node tools/v8grab/v8grab.js <보관본> <출력> <steps> 780x360` (높이 520 아래면 폰 흉내) · 게임 쪽은 `aiOpen({ size: '780x360', mob: 1 })`.
- 랭크 글자 그림 `icons/u8/` (A · A+ · S · SS · SSS).
- 버튼 눌러 보기: 빼기 · 1회 납치 · 퀘스트 단계 받기 · 업적 모두 받기 · HUD 의 EMOTE · 스탯 · 배치/접기 (915×412 · 1280×720 헤드리스).
- 확인: `node tools/v8grab/hb.js <사진 폴더> [1280x720]` (한 라운드를 돌며 사진) · 리눅스는 `CHROME=<no-sandbox 래퍼>`.

## 남은 것
- 실제 폰 · 아이패드 확인 · 관전 · 리플레이 · 친선전 화면에서 HUD 확인.
