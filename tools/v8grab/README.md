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

## 남은 것
1. **인게임 HUD (안 넣음)**: `u8hud.js` = v8.1 `battle-topbar` · `battle-bottom` 마크업을 `#screen-battle` 에 얹고 150ms 마다 게임 HUD 값 (`hudRound` · `hudPhase` · `hudTimer` · `oddsA` / `oddsE` · `S.lives` · `deployTip`) 을 비추며 버튼은 게임 버튼 (`btnEmo` · `speedSeg` · `btnStatsHud` · `btnBset` · `btnQuit`) 을 누른다.
   - 넣기 전에 확인할 이름: `escHtml` 이 있는지 · `CFG.DEPLOY_TIME` / `CFG.ROUND_TIME` / `S.deployMax` 실제 이름 (타이머 고리 비율).
   - CSS: `v8port.py` 에 `grab/battle2.json` 도 넣어 다시 뽑는다 · `body.u8-hud #screen-battle .hud { display:none }` · `#screen-battle > #u8root.u8h { position:absolute; inset:0; z-index:60; pointer-events:none }` · 위 띠 · 아래 독만 `pointer-events:auto` · `.u8h-sp { flex:1 }` · `#u8_screen-battle` 배경은 투명으로 덮기 · `body.u8-tf` 면 `.tray` 숨김 (접기) · 게임 카드 줄 (`.tray`) 은 아래 독 위로.
   - 그 뒤 예전 HUD CSS (u8-css 안 `/* 5단계 인게임 HUD` 블록) 중 위 띠 부분은 지운다.
2. 버튼 실제 눌러 보기 (빼기 · 모집 · 퀘스트 받기) · 폰 (915×412) 확인.
3. `docs/next.md` 「v8 테마」 · `CLAUDE.md` 최근 변경에 이 방식 한 줄.
