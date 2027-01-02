# RE : 지후배틀 (RE:JHBT) — 작업 규칙

> **⚠️ 대답은 무조건 한국어로 한다** (대답 · 코드 주석 · 커밋 메시지 · 패치노트 · 보고). 생각은 한국어로 옮길 필요 없다.

> 이 파일은 매 턴 통째로 읽힌다 → **규칙 · 방법 · 함정만** 둔다. 연혁 · 예전 수치 · 함수 이름은
> `docs/CLAUDE-history-2.md` (R2.21 ~ R3.6) · `docs/CLAUDE-history.md` (R2.18 까지) 에서 **필요한 부분만 grep**.
> 「최근 변경」은 맨 아래에 **최근 2개 버전만** · 그보다 오래된 것은 history-2 로 옮긴다 (2026-11-26 압축).

## ⚠️⚠️ 중요: 패치노트는 압축해서 (사용자 · 2026-12-03 · 여러 번 지적 · 아래 「패치노트 작성 규칙」보다 먼저)
- **유저가 체감하는 변화만 · 한 기능 = 한 줄.** 같은 기능의 세부 (HUD 안의 카드 뒤집기 · 라이프 표시 · 버튼 위치 · 연출 하나하나) 는 **따로 줄을 만들지 않고** 그 줄의 흐린 보충 `s` 로 묶거나 뺀다.
- **build 하나의 시스템 줄은 10개 안팎** · 넘으면 같은 주제끼리 묶는다 (예: 「인게임 HUD 새 디자인 · 카드 뒤집기 · 라이프 마름모」 → 한 줄 `인게임 HUD 새 디자인` + `s` `카드 뒤집기 · 라이프 마름모`).
- 쓰지 않는 것: 내부 구현 · 화면에 안 보이는 값 (속 레벨 · 봇 Lv) · 조금 다듬은 디자인 · 고친 김에 바꾼 작은 UI · 이미 적은 줄의 세부.
- **⚠️ build 가 올라갈 때마다 그 build 의 것만 따로 적는다** (사용자 · 2026-12-28 · 화면은 `build 23` / 내용 / `build 22` / 내용 … 새것이 위) → 줄마다 `b: <build>` · 지난 build 의 줄은 고치거나 옮기지 않는다 · 그 build 안에서는 묶어서 짧게.
- 다 쓰고 나서 **게임 안 패치노트 화면으로 한 번 보고** 유저 눈에 한 화면에 들어오는지 확인한다.

## 꼭 지킬 것
1. **작업 전에 이 파일을 읽는다.**
2. **인포그래픽은 오늘 하루의 마지막 업데이트 때 한 번에 만든다** (사용자 · 2026-11-27) — **build 번호만 올라갈 때는 만들지 않는다**. 사용자가 오늘은 끝 · 총정리라고 하면 그날 바뀐 것을 모아 만든다 (「인포그래픽」). 잠수함 패치는 제외.
3. **신규 지후가 나오면** 서사(`story`)가 없으면 서사도 · 신규 지후 인포그래픽은 2번처럼 하루 마지막에 함께.
4. 기본은 **main 에 머지까지** (작업 브랜치 → 커밋 → main 머지). 푸시는 보통 사용자 (사용자가 「푸시해줘」 · 암구호 「ㅍ」 이면 내가). **끝나면 `main` 으로 돌아와 둔다** (작업 브랜치에서 사용자가 `git push` 하면 upstream 없음 오류).
5. **실서버 Firebase 에 테스트 계정을 만들거나 로그인하지 않는다.** 실제 계정 데이터를 건드리지 않는다 (`?bench=` · 로컬 프로필 · 헤드리스는 Firebase 주소를 막는다).
6. 올리기 전에 **빈 브라우저로 첫 로딩** 확인 (오류 없이 로비까지 · `node tools/aitest/ai.js` · 아래 「브라우저 시험」).
7. **브라우저 시험은 소리를 끈다** (`?ai=1` · `tools/aitest/ai.js` 는 저절로 꺼진다): `localStorage` 의 `rejhbt-sfx-vol` · `rejhbt-bgm-vol` 을 `'0'` 으로 두고 새로고침 · 헤드리스 크롬은 `--mute-audio`.
8. **⚠️ 주석 사고** — 한 줄에 코드가 길게 이어지는 곳 (값 객체 · 한 줄 함수 · 템플릿 문자열) 에 `// 설명` 을 줄 중간에 넣으면 **그 뒤 코드가 통째로 주석이 되어 조용히 사라진다** (오류도 안 난다 · 여러 번 남).
   - 줄 중간 · 코드 앞에는 **반드시 `/* … */`**. `//` 는 그 줄의 진짜 맨 끝에만. 기존 줄 끝 `//` 뒤에 코드를 덧붙이지 않는다.
   - 수정 뒤 **`python tools/comment-check.py`** → 「의심 0줄」.
9. **⚠️ 인게임에 쓸데없는 서술 금지**: 카드 · 설명 · 배너 · 도감에 플레이에 필요 없는 말 (부연 · 괄호 속 덧말 · 등급 전용 표시) 을 붙이지 않는다. 짧게 · 핵심 수치만. (예외: 지후 상세 `CHAR_INFO` 는 문장형 · 「신규 지후 체크리스트」)
10. **⚠️ 패치노트를 지우지 않는다** — `comment-check.py` 가 버전마다 항목 수를 `tools/pn-count.json` 에 기록하고 줄면 실패 (일부러 지울 때만 `--pn-ok`).
11. **요청이 모호하면 정해서 하고, 정한 것을 대답에 적는다.** 되돌리기 어려운 것 (서버 · 계정 데이터 · 공지 올리기) 만 묻는다.
12. **규칙 (`firestore.rules`) 을 바꾼 작업은 끝날 때 「규칙 게시 필요」를 꼭 말한다** (게시를 잊어 기능이 안 보인 적이 많다). **규칙을 새로 쓰면 「있는 문서를 고치는」 경우도 `node tools/rules-test.js` 에 넣는다** — 식 1,000개 한도는 만들 때는 괜찮고 고칠 때만 넘기도 한다 (봇 통계가 그렇게 처음 9판만 남고 다 버려졌다 · 클라이언트는 조용히 끈다 · 칸이 많으면 하나씩 보지 말고 `diff().affectedKeys()`).
13. **세션은 동시에 2개까지만** (사용자: 한도를 많이 먹는다 · 2026-11-26). 나눌 때의 방법은 「큰 작업 나누기」.
14. **⚠️ 브라우저 테스팅 등의 검증 작업을 절대로 오랫동안 하지 말 것** (사용자 · 2026-11-26). 불가피하게 하는 게 좋다고 판단되면 **아주 간편하게, 최대한 압축해서 초고속으로** 테스트한다. 다만 작업 범위가 매우 방대하고 코드 자체에서 문제가 생겼을 때는 제대로 해도 된다. **브라우저 테스트가 어떤 이유로든 실패하면 재시도는 최대 1번만** — 2번 실패하면 검증하지 말고 생략한다 (「확인 못 한 것」에 적는다). (아래 「브라우저 시험」·「작업별 가이드」의 검사 목록보다 이 규칙이 먼저.)

## 이름 · 버전 · 구조
- 정식 이름 **RE : 지후배틀** · 부제 **RE:JHBT** · 지금 **R4.16** (build 9 · R3.9 다음은 R3.10 · 버전 비교는 `compareVersions` 의 숫자 정렬).
- **버전은 하루에 한 번만** 둘째 자리 +1 (R3.6 → R3.7). 「하루」는 달력이 아니라 **사용자가 잠들기 전까지** (밤샘은 같은 버전 · 애매하면 묻는다). 같은 날 이어지는 패치는 `<meta name="jihoo-build">` +1 · 패치노트는 그날 항목 하나에 `b: N` 을 단 줄을 더하고 title 을 그날 내용으로 고친다 (셋째 자리 R3.5.1 은 특별한 경우만).
- 버전 메타 `<meta name="jihoo-version">` (이름은 R1 과 같아야 한다 · 예전 화면이 새로고침 안내를 띄움).
- **같은 build 번호로 두 번 올리면 열려 있던 앱은 업데이트를 모른다** → 이미 푸시한 것을 고쳐 다시 올릴 때는 build 를 올린다.
- **잠수함 패치** (사용자가 「잠수함 패치」라고 하면): 패치노트 · 인포그래픽 · build 없이 코드만 커밋 · 머지 (커밋 메시지 머리 「잠수함:」).
- `index.html` 하나가 게임 코드 전체 (빌드 없음 · 약 4MB · gzip 1.2MB) · **지후 그림은 `icons/pt/<이름>-<해시>.webp`** (R3.11 build 13 · 「성능 규칙」의 첫 로딩). 로컬: `python -m http.server 8766` → `index.html?bench=` (로그인 없이 · 시험 함수 `window.__rejhbt` · 개발 주소에서만).
- R1 (v8.1) 코드: `git show origin/archive/v8.1:index.html`.
- **사이트 배포 (GitHub Pages · jihoobattle.kr)**: `_config.yml` 의 `exclude` 로 게임에 안 쓰는 폴더 (infographics · tools · docs · app · 지후초상화 …) 를 뺀다 (225MB 가 되자 10분 제한으로 실패했었다) · 큰 폴더를 새로 올리면 여기에 더한다. 상태: `https://api.github.com/repos/wwwsebon-cloud/JHBT/actions/runs` · 사이트 버전 `curl jihoobattle.kr` 의 `jihoo-version`.
- **⚠️ 공유 배너 `icons/og-image-2.png` 를 바꿀 때는 같은 이름으로 덮어쓰지 않는다** (카카오톡 · 디스코드 · 트위터가 이미지를 주소로 캐시해 설명만 새로 나오고 배너는 옛 그림이었다 · 2026-12-20) → 새 이름 (`og-image-3.png` …) 으로 만들고 `index.html` 의 `og:image` · `twitter:image` 와 `sw.js` 목록 · `CACHE` 숫자를 같이 고친다 · 이미 퍼진 카드는 카카오 공유 디버거 (developers.kakao.com → 도구) 에서 초기화. **파비콘도 같다** (`favicon2.ico` · `icons/favicon2-32/48/96/192.png` · 구글 검색 아이콘이 주소로 캐시됨 · 2026-12-20) → 바꿀 때는 `favicon3…` 새 이름으로 · `index.html` 의 `<link rel="icon">` 5개 · `replay/index.html` · `sw.js` 알림 `badge` 를 같이 고치고 `sw_assets.py` + `CACHE` · 루트 `favicon.ico` 는 홍보 사이트 · 브라우저 기본 주소라 남겨 두고 새 그림으로 덮어쓴다.
- **⚠️ 구글 색인 (2026-12-21)**: 구글봇은 HTML 을 **앞 2MB 까지만** 읽는다 (압축 풀기 전 기준 · 2026 문서) · 게임 `index.html` 은 7MB 라 `<body>` 안 큰 CSS 에서 잘린다 → **검색 · 공유에 필요한 것 (title · description · canonical · og · JSON-LD · robots) 은 꼭 `<head>` 맨 앞쪽에** · 서치콘솔 「색인 생성 요청」이 안 되면 사이트맵 다시 제출 (`sitemap.xml` = `node tools/site/sitemap.js` · `build.js` 도 끝에 다시 만든다 · 홍보 사이트 페이지 전부 + lastmod) 이나 가벼운 `/about/` 으로 요청. · **그래서 배포는 GitHub Actions** (`.github/workflows/pages.yml` · Settings → Pages → Source 「GitHub Actions」): Jekyll 로 만든 뒤 `tools/site/split.py` 가 `index.html` 의 큰 `<style>` · `<script>` (속성 없는 10만 바이트 이상) 를 맨 위 `g-<해시>.css / .js` 로 빼서 HTML 을 2MB 아래로 (저장소의 `index.html` · 도구는 그대로 · 2MB 를 넘으면 배포 실패) · `sw.js` 는 g- 파일을 캐시 `rejhbt-r2-g` 에 (최근 6개) · **큰 덩어리에 속성 (`<script id=…>`) 을 달면 빠지지 않는다**.
- **홍보 사이트 `jihoobattle.kr/about/`** (설계 `docs/superpowers/specs/2026-12-10-promo-site-design.md` · 계획 `docs/superpowers/plans/2026-12-10-promo-site.md`): 손으로 고치는 파일은 `about/css` · `about/js` · `tools/site/` (`pages.js` 상세 · 목록 · `front.js` 홈 · 소식 · 특징 문구 `feats`) · `about/index.html` · `about/dex/` · `about/news/` · `about/data/` 는 `build.js` 가 만든다 (손대지 않는다) · 시험 `node --test tools/site/test.js` · `MSYS_NO_PATHCONV=1 node tools/site/smoke.js` (375px · 넘침 · 오류 · 움직임 줄이기) · `sw.js` 는 `/about/` 을 가로채지 않는다 (지우지 말 것) · 블랙 + 화이트 · 색은 지후 색만 · 첫 문구 「지후배틀이나해라」 (사용자 · 2026-12-10 · 폰에서는 「지후배틀이나 / 해라」 두 줄 = h1 안 ZWSP) · 사이트 문구 원본 `docs/site-copy.md` (사용자가 고치면 front.js · pages.js · pc.js 에 반영) · **연출판** (2026-12-10 · 모든 기기 · `<head>` 의 `pcBoot` 가 `html.pc` + `about/css/pc.css` · `about/js/pc.js` · 휴대폰 (손가락 + 짧은 변 768 미만) · 767 이하 창은 세로 배치 `html.pcm` (pc.css 맨 아래 · pc.js `MOB`) · 움직임 줄이기 · `?pc=0` 이면 정적 판 (`.mo-only` 칸) · 연출 칸 `.pc-only` · 전투 각본 `about/js/battle.js` · 스모크 기본 = 375 세로 · `--pc` = 1440 · `?pc=1` = FPS 표시) · 문구 목록 `docs/site-copy.md` · **위 「성능 규칙」 은 게임 전용 — 사이트 연출에는 적용하지 않는다** (사용자).
- **서버 규칙** `firestore.rules`: 사용자 PC 에서 **`node tools/rules-deploy.js`** (서비스 계정 키 · `문서/jhbt-app/rules.json` · `--dry` 로 차이만) · 콘솔에 파일 전체를 붙여 넣어도 된다. 사용자가 직접 게시할 때는 **`tools/rules-copy.bat`** (클립보드에 복사하고 콘솔 규칙 화면을 연다).
- **사용자가 터미널 없이 GitHub 웹으로 `index.html` 만 올리는 때가 있다** («Add files via upload») → 다음 작업 시작에 `git fetch` → fast-forward → 패치노트 개수 확인 → 빠진 문서 · 인포그래픽 · 총정리를 채운다.

## 업데이트 때 할 일
1. `index.html` 수정 — `CHARS` 수치와 함께 `passive` · `skill.desc` · `atkText` · `CHAR_INFO` (도감) · 랭크 S `enh6` 설명 · 팁 (`TIPS_MORE` · `BOOT_TIPS`) 의 숫자도 같이. 토큰은 `CHARS[id].tok` 가 먼저 · 없으면 `TOK_COST` · 디펜스는 `DF2_TOK`.
2. 버전 / build 메타.
3. `PATCH_NOTES` — **아래 「패치노트 작성 규칙」** (R3.13~ 새 형식 · 하루 한 항목 · 줄마다 `b` = 그 줄이 나온 build).
4. 검사: `python tools/comment-check.py` · 스크립트 문법 (큰 `<script>` 를 뽑아 `node --check`) · 헤드리스 전투 · 첫 로딩 · 지후 설명을 건드렸으면 `python tools/voice/voice-check.py --ids <id,…>`.
5. **홍보 사이트 갱신**: 지후 수치 · 설명 · 서사 · 패치노트를 바꿨으면 `node tools/site/build.js` (도감 · 소식 · 홈을 게임에서 다시 뽑는다 · 약 10초) → `about/` 도 같이 커밋 · **게임 페이지 설명 (`meta description` · `og` · `twitter` · `manifest`) 의 「지후 N종」도 이때 도감 수로 저절로 바뀐다** (`syncMeta` · 문구 「지후끼리 야차까는겜😎 지후 N종을 전부납@치해라!」 · 사용자 2026-12-20) → `index.html` · `manifest.webmanifest` 도 같이 커밋.
6. 커밋 · 머지 (인포그래픽은 build 마다 만들지 않는다 → 하루의 마지막 업데이트 때 만들고 그때 PNG 를 `SendUserFile`).
7. 이 파일 맨 아래 「최근 변경」 갱신 (최근 2개 버전만 · 모든 세션이 알아야 할 것은 위쪽 규칙 칸으로).

## 패치노트 작성 규칙 (R3.13~ · 시안 https://claude.ai/artifact/DWA68mdapf5KPoaEq8qVDh · 사용자 확정 2026-12-02)
- **한 항목 = 한 줄 · 14자 안팎 · 명사형** (「모집 탭 새 디자인」 · 「~했어요」 금지) · 수치는 `이전 → 이후` (이전 값은 코드 기준) · 흐린 보충 `s` 는 꼭 필요할 때만 12자 안팎.
- **핵심 `hl` 2~4개** (그날의 큰일 한 줄씩) · 갈래 순서 고정: 이벤트 `event` → 신규 지후 `char` → 리워크 `rework` → 필살기 `ult` → S랭크 `rank` → 디펜스 `defense` → 시스템 `system` → 밸런스 `balance` → 버그 수정 `fix`.
- **하루 한 항목 · 줄마다 `b`** (R4.11 build 24~ · `{ b: 24, tag: 'new', t: … }`): build 를 올리면 그 build 에서 바뀐 것만 `b: <새 번호>` 로 각 갈래 맨 위에 더하고 머리 `build: [처음, 끝]` 을 올린다 · 같은 지후를 또 고쳐도 새 줄 (수치는 그 build 의 이전 → 이후) · 화면 · 홍보 사이트가 `b` 로 나눈다 (`pnxBlds` · `tools/site/data.js` `byBuild` · 핵심 `hl` 은 업데이트 창과 인포그래픽에만) · `b` 가 하나도 없는 예전 버전 (R4.10 까지) 은 한 덩어리로 보인다 (build 를 정확히 알 수 없어 나누지 않았다).
- 밸런스는 **지후 한 명 = 한 칸** `{ id, ch: [['+'|'-', 항목, '이전 → 이후']] }` (방향은 플레이어 기준) · 리워크 · 신규 지후 · 필살기 · S랭크는 `{ id, t, s }` · 줄은 `{ tag: new|chg|up|dn, t, s }` · 수정은 `{ t }` (증상만) · **잠수함은 쓰지 않는다**.
- 형식: `{ v, date, title, build: [1, N], hl: [{ t, s }], sections: [{ k, items: [ … ] }] }` · **items 는 한 줄에 하나** (딸깍 패치기가 줄로 찾는다) · 예전 형식 (R3.12 까지) 은 그대로 두고 화면이 `pnxNorm` 으로 바꿔 그린다 · 개수 검사는 맨 위 (오늘) 버전만 줄어도 통과.
- **패치노트 데이터를 읽는 새 코드는 `PATCH_NOTES[i].sections` 를 직접 읽지 않는다** (새 형식은 `name` · `desc` · `tag` · `sec.title` 이 없다 → 조용히 건너뛰어 매거진이 R3.12 에서 멈춘 적 있음) · 예전 모양이 필요하면 `pnLeg(n)` (밸런스 · 리워크 · 신규 · 필살기 · S랭크만) · 화면은 `pnxNorm`.
- 패치노트에 보이는 버전은 **`v3.13`** (`pnxV` · 데이터 `v` 는 `R3.13` 그대로). 화면에 버전을 보여 줄 때는 늘 빌드 번호까지 `verFull()` (R4.11.8 · 사용자 2026-12-28).
- 화면: 업데이트 창 왼쪽 `pnxPop` · ui4 패치노트 페이지 `pnxPage` (u3 창 `pnx`) · 본문 `pnxBody` · CSS `px-` · `.pnx` · `.pxm`.

## 인포그래픽 (`infographics/`)
- **지금 디자인 (2026-12-25 확정 · 시안 https://claude.ai/artifact/8MjXWCLjs81UvcUx8cVnDn · 값과 이유 `docs/infographic/README.md`)**: 흰 종이 + 큰 검은 글씨 (글꼴 페이퍼로지 · `tools/info/fonts`) + 평평한 색 · 테두리 없는 손그림. **게임 테마 (광택 판 · 외곽선 글씨 · 둥근 카드 · 알약) 로 되돌리지 않는다** (사용자: AI 티가 나서 구리다) · 밸런스는 초록 · 빨강 칸을 **지후별로** 묶는다 (상향 · 하향으로 나누지 않는다) · 틀은 `tools/info/sheet.html · sheet.js` 하나 (글 높이를 재서 10장 안으로 저절로 나눈다).
- **패치노트**: `node tools/pn-shot.js [버전]` → `infographics/today-<날짜>.png · -2.png …` (1080 × 1350 · 서버 불필요 · 「⚠ 넘친 곳」 이 나오면 고친다) → 커밋 · 푸시 → `post-patch.js --day` · 딸깍 패치기 버튼도 이것. **같은 날 여러 번 바꾼 것은 `tools/info/day.js` 가 「어제 → 지금」 하나로 합친다** (밸런스는 저절로 · 올렸다 내린 시스템 줄과 그날 생긴 것의 조정은 그 파일 `FIX` 에 버전마다 손으로 · 인포그래픽과 `--day` 공지가 같이 쓴다 · 게임 안 패치노트는 그대로). **티어표**: `node tools/tier-shot.js <버전>` → `tier-<버전>.png · -2 · -3 · -4` + 이은 한 장 `-all.png`. 신규 지후 표지는 `지후초상화/<이름> 지후 (등급).PNG` 큰 원본을 쓴다 (없으면 게임 그림 256). 아래 덱 · 클래식 순서는 예전 형식 (R3.12 까지) 용.
- **순서** (로컬 서버를 켠 뒤): `node infographics/extract.js` → `node infographics/notes2json.js <버전>` → (덱 JSON 손보기) → `python infographics/make.py infographics/<버전>.json` → `CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python infographics/shot.py "infographics/<버전>*.html"`. 파이썬 출력이 cp949 오류면 `PYTHONIOENCODING=utf-8`.
- **build 마다 만들지 않는다** — 하루의 마지막에 그날 총정리 `today-<날짜>.json` 하나로. build 덱이 없으니 공지도 `post-patch.js --day` 로 (「공지 올리기」의 build 덱 합치기는 덱이 있는 날만).
- **덱 레이아웃 (기본)**: 흰 바탕 · 1080 × 1350 (4:5) 여러 장 (`build_deck`) · 표지 (버전 · 「오늘 바뀐 것 N가지」 · 「그 밖에」 칩 10개까지) → **큰 사건 두 개씩 한 장** (`"headlines": [{title, icon, color: orange|blue|purple|green|yellow, lead, points: [{big, small}] 4개까지, chars}]` · **ink 색은 한글이 안 읽혀 쓰지 않는다**) → 밸런스 타일 (`"tiles"` · 3열 × 11줄 · 넘치면 「(계속)」 장) → 「그 밖에」 (`"more": [{icon, title, line}]`). 큰 사건은 내가 고른다 (같은 주제를 묶는다). 예: `infographics/R3.7.json` · `today-2026-11-25.json`. 예전 남색 한 장은 JSON 에 `"layout": "classic"` · `shot.py` 는 `info-height` 가 있으면 자르지 않는다. **인스타그램 캐러셀은 10장까지.**
- notes2json 이 만든 JSON 은 `sections` 형식 → 덱으로 바꿀 때 `tiles` 는 sections 의 `balance` 타일을 옮긴다.
- **타일 규칙**: 패치노트 항목마다 tag 를 따로 (nerf 빨강 · buff 초록 · adjust 는 방향 없는 글 타일) · 설명에 ` · ` 를 쓰면 타일이 나뉜다 (나뉘면 안 되면 「와」 · 「(…)」) · 넘치면 문구를 짧게 · 글꼴 Lilita One + Do Hyeon.
- **headline 제목에 ` · ` 를 쓰지 않는다** (Threads 짧은 글에서 잘린다 · 「와」로).
- **신규 지후**: `node infographics/notes2json.js <버전> --new` → make · shot. **새 지후는 `make.py` 의 `NAMES` 와 `infographics/portraits.json` 에도 넣는다** (안 넣으면 초상화가 빈 원).
- 🛡 · 🆕 처럼 그림 글꼴에 없는 이모지는 빈칸으로 나온다 → 다른 이모지로.
- **하루 총정리** `today-<날짜>.json` (사용자가 오늘은 끝 · 잔다 · 총정리하라고 할 때 · 새 모드는 최종 상태 · 밸런스는 `node infographics/balance-sum.js <처음> <마지막>` 결과에서 고친 타일 · 지저분한 지후는 `balance-sum.js` 안 `OVERRIDE`).
- **티어표 자료**: `infographics/tier-<버전>.json` (`apply.py` 가 쓴다) → `node tools/tier-shot.js <버전>`.
- **게임 스크린샷을 넣지 않는다** (`"shots"` 안 씀). 리눅스에서는 `CHROME` 에 `--no-sandbox` 래퍼.

## 공지 올리기 (디스코드 · Threads · 인스타그램)
- **밀린 공지는 `node tools/post-all.js`** (`--list` 확인 · `--dry` 그림과 글 미리보기 · 묻고 올림 · `--yes`): 올릴 곳마다 마지막으로 올린 것 다음부터 지금까지를 합친다 → build 덱들을 `infographics/sum-<버전>-b<처음>-<끝>.json` 으로 합쳐 그림 → 커밋 · 푸시 → 올리기. 큰 사건을 직접 고를 때는 그 JSON 을 고치고 `"keep": true`. 딸깍 패치기 「안 올린 것 모아 올리기」 · 바탕화면 `02_JHBT_도구/Discord Thread.bat` 도 이것을 부른다. 「올려줘」라고 해도 미리보기를 보여 주고 확인받는다.
- `node tools/post-patch.js` — 맨 위 패치노트 (그날 마지막 build 칸 · `--all` 은 버전 전체) 글 + 인포그래픽 → 디스코드 (웹후크) · Threads (500자 → 항목 이름만 · 캐러셀) · 인스타그램 (`--ig-token` 이 있을 때 · 지금은 토큰 없음 · `--only instagram` · JPEG 4:5 조각 `tools/ig-slices.py` → `infographics/ig/<이름>-ig<N>.jpg` 최대 10장).
- **이미지는 GitHub raw 주소로 받으니 커밋 · 푸시한 뒤에** 올린다 · `--dry` 로 확인. ⚠️ 푸시 전에 `--dry` 로 raw 주소를 열어 보면 CDN 이 404 를 몇 분 기억한다 → 푸시 뒤 주소가 200 이 될 때까지 백그라운드로 기다렸다 올린다.
- 설정은 저장소 밖 `문서/jhbt-app/post.json` (웹후크 · 토큰 · 올린 기록 `posted` — **내용을 출력하지 않는다**) · `--init` · `--threads-token` (20일마다 알아서 갱신) · `--discord-role <역할 ID>` (핑) · `--no-ping`.
- **매일 마지막 패치만 내가 올린다** (사용자 허락): 하루가 끝날 때 `today-<날짜>` 총정리 → 커밋 · 푸시 → **`node tools/post-patch.js --day`** · 다음 날 첫 작업에서 어제 `<버전>-day` 가 `posted` 에 없으면 먼저 올린다 · build 마다 · 잠수함 패치는 올리지 않는다.
- **웹 푸시 알림은 내가 자동으로 보낸다** (사용자 허락 · 2026-11-29): **버전을 올린 날**의 하루 공지 (`post-patch.js --day`) 를 올린 뒤 `node tools/push-send.js --key <키>` (`--dry` 로 기기 수 먼저 · 버전마다 한 번 · build 만 오른 날 · 잠수함은 안 보냄) · 키 경로는 `문서/jhbt-app/rules.json` 의 `key` (서비스 계정 JSON · **내용을 출력하지 않는다**) · 제목 · 내용은 버전 · 맨 위 패치노트 제목으로 저절로.
- **답장 푸시 알림** (`tools/reply-push.js` · `--dry`): 새 `supReplies` 를 찾아 받는 사람 기기에만 · **작업 스케줄러 「JHBT 답장 알림」이 1분마다 자동** (사용자 PC 가 켜져 있고 로그인한 동안 · `reply-push.vbs` → `--auto` · 등록 · 지우기 `tools/reply-push-task.ps1` (`-Remove`) · 마지막 결과 `문서/jhbt-app/reply-push-last.txt`) · 딸깍 패치기도 30초마다 (포트 8790 만 · 시험 포트 · `NO_OPEN` 은 안 보냄 · 둘은 잠금 파일로 하나만) · 보낸 기록 `문서/jhbt-app/reply-push.json` · 최근 7일 · 알림에 편지 · 답장 내용을 넣지 않는다 · 알림을 허용하지 않은 사람과 APK 는 못 받는다.

## 바탕화면 `JHBT-도구.bat` (딸깍 패치기 · 배포 · 공지 — 사용자가 직접 누른다)
- `tools/patcher/server.js` → http://127.0.0.1:8790 (이미 켜져 있으면 그 창을 연다 · 코드를 바꿨으면 그 창을 닫고 다시).
- **「딸깍 패치」 탭**: 지후 검색 → 기본 스탯 · 토큰 · 상수 · 도우미 함수 · 필살기의 숫자와 설명 글 (passive · skill.desc · CHAR_INFO · 랭크 S) → 고치면 글자 위치 그대로 넣고 (`core.js` `apply`) → 주석 · 문법 검사 (실패하면 되돌림) → 잠수함 / build +1 (그날 패치노트에 「추가 패치 (build N)」) / 새 버전 → main 커밋 → (푸시).
  - 숫자 이름은 앞뒤 코드로 짐작 (`guess` · 줄임말 `ABBR`) · 사용자가 이름을 누르면 바꿔 `tools/patcher/labels.json` 에 저장 (커밋한다).
  - 지후의 도우미는 「이 지후 근처에서만 쓰는 이름」 (함수 10번 · 상수 45번 이하 · 두 단계) → 공용 함수 숫자는 안 나온다 (일부러).
- **「배포 · 공지」 탭** (`jobs.js` · 한 번에 하나 · 기록을 0.7초마다 가져감): 지금 상태 (버전 · 안 올린 커밋 · 커밋 안 된 파일 · 인포그래픽 미리보기) · 한 번에 (인포그래픽 → 커밋 → 푸시 → 규칙) · 인포그래픽 (**자동판 = notes2json 남색 클래식** · 이미 있으면 「덮어쓰기」를 켜야 다시 · 내가 만든 덱이면 끈 채로) · 푸시 · 규칙 (차이 보기 / 게시) · 공지 (디스코드 · Threads · 인스타 · 하루 총정리 → **미리보기를 본 뒤에만 「이대로 올리기」**) · 티어리스트 (**정밀 · 간이** 고르기 · 「바뀐 지후만」 (기본 켬 · 지난 정밀 폴더 `tools/patcher/tier-last.json` (git 밖) 로 `--reuse`) · 일꾼 5개까지 · `tools/tierlist/tier.js` · apply · tier-shot · 커밋 · 예상 시간과 완성 시각 · 속도 기록 `tools/patcher/tier-rate.json` (git 밖) · 없으면 `TIER_DEF`).
- 시험은 다른 포트로: `PORT=8798 NO_OPEN=1 node tools/patcher/server.js` · 적용 시험은 worktree 에서 `JHBT_BRANCH=<브랜치>` (main 이 아닌 브랜치 허용) · 진짜 게시 · 공지 버튼은 시험에서 누르지 않는다 (미리보기 · `--dry` 만).

## 큰 작업 나누기 (세션 · 브랜치)
- 세션은 **동시에 2개까지**. 나눈 세션은 각자 worktree 브랜치에 **자기 지후 코드만** 바꾸고 커밋만 (머지 · 푸시 안 함).
- **공용 표는 메인 세션만**: 버전 · build 메타 · `PATCH_NOTES` · 토큰 (`tok` · `TOK_COST` · `DF2_TOK`) · `TIER_SC` · `CLAUDE.md` · `infographics/`. 안 그러면 머지 충돌.
- 같은 `CHARS` 줄 (체력 · 토큰이 한 줄) 을 메인과 세션이 같이 고치면 충돌 → 그 줄의 토큰은 세션 브랜치를 합친 **뒤에** 메인이 바꾼다. 충돌 해소는 양쪽 줄을 눈으로 보고 줄마다 고른다 (`<<<<<<<` 를 파이썬으로 풀 때 어느 쪽 몇 번째 줄인지 확인).
- 세션 브리프에 넣을 것: 이 파일 읽기 · 파이썬 `newline=''` 치환 · 건드리지 말 것 목록 · 검사 방법 · 마지막 보고에 **패치노트 문구 · 정한 것 · 확인 못 한 것**.

## 브라우저 시험 (AI 시험 모드 · 잠수함 R3.9)
- **먼저 「꼭 지킬 것」 14번**: 짧게 한 번에 끝낸다 (여러 화면 · 반복 측정을 늘리지 않는다).
- **헤드리스 크롬은 닫을 때 프로세스 트리째** (`killTree` · taskkill /T · 예전에는 렌더러가 남아 40개 넘게 쌓여 PC 가 느려졌다) · 시작할 때 주인 node 가 죽은 크롬을 치운다 (`sweepOrphans`).
- **도구는 `node tools/aitest/ai.js` 하나** — 서버를 따로 켜지 않는다 (저장소를 직접 띄움) · 헤드리스 크롬 (소리 끔 · 바깥 주소 차단 · 새 프로필 · 1280×720) · `index.html?ai=1` → 로비 준비 (`window.__aiReady`) 까지 약 2초.
  - 첫 로딩: `node tools/aitest/ai.js` → `{"ready":true,"loadMs":…,"errors":[]}` (「꼭 지킬 것」 6번은 이걸로).
  - 게임 안 코드: `--js "S.phase"` · `--file t.js` (전역 `S` · `profile` · `CHARS` … 그대로 · 마지막 식 값) · `--shot <scratchpad>/a.png` · `--q "bench=4&ids=satj"` · `--wait 3000` · `--size 412x915`.
  - 여러 단계는 모듈로: `const { aiOpen } = require('./tools/aitest/ai.js'); const g = await aiOpen(); await g.start(); await g.js('…'); await g.tap('#blsBtn'); await g.shot(경로); g.errors; g.close();`
  - `g.start()` = 로비 「전투 시작」 → VS 인트로 → 배치 단계까지 기다림 · `g.until("식")` = 참이 될 때까지 · `g.tap(선택자)` = **진짜 마우스** (가려져 있으면 `{ why: 'covered', by: 가린 요소 }`) · `g.click` = `el.click()`.
- **AI 시험 모드 (`?ai=1` · 게임 안 `AI_TEST`)**: localhost · 127.0.0.1 에서만 (앱 · 실서버 주소에서는 꺼짐) · 스튜디오 로고 · 부팅 화면 · 로그인 · Firebase (`fbInit` 이 바로 false) · 새 버전 확인 · 서비스 워커 · `updCheck` (만화 · 튜토리얼 · 닉네임 · 출석 · 업데이트 창) · 소리를 모두 건너뛴다 · 프로필은 따로 `rejhbt.profile.ai` (닉네임 AI시험) → **실서버 · 내 기록을 건드릴 수 없다** · `__rejhbt.ev(코드)` 로 게임 안 실행.
- 앱 브라우저 창 (미리보기) 에서도 `http://localhost:<포트>/index.html?ai=1` 이면 같은 모드 (로비까지 바로).
- **`window.__rejhbt.S` 는 낡은 참조** (`newMatch` 가 `S` 를 새로 만든다) → `g.js('S')` (지금 `S`) 나 `__rejhbt.cur()`.
- `?bench=` 는 벤치 루프가 전장을 계속 다시 만든다 → 디펜스 같은 모드 시작 (`df2Start`) 은 bench 없이 (`?ai=1` 만) · 덱이 비면 `profile.deck` · `profile.owned` 를 시험용으로 (AI 프로필이라 괜찮다).
- 클릭이 실제로 닿는지는 `g.tap` (**3D 전장 위 DOM 버튼은 바닥 칸에 가려질 수 있다** → 버튼은 지후 머리 위).
- 전투만 빠르게 많이 볼 때는 여전히 `?bench=2` + `tools/tierlist/harness.js` 의 `__tl.fight(팀A, 팀B, 시드)` (UI 없이) — `g.page(fs 로 읽은 harness)` 로 넣는다.
- **⚠️ 브라우저 시험이 실패하면 1번만 다시 하고, 2번 실패하면 그 시험은 생략**하고, 문법 · 헤드리스 전투 · 첫 로딩 같은 다른 검사로 대신한 뒤 「확인 못 한 것」으로 보고한다.
- 스크린샷 · 시험 PNG 는 **scratchpad 에** 저장 (저장소에 떨어지면 커밋에 섞인다 · `git status` 확인).

## 시뮬 · 티어
- **간이 · 정밀 두 가지** (R3.10 · `tools/tierlist/README.md` 맨 위): `node tools/tierlist/tier.js quick <폴더>` (한 판 5:5 · 약 4분) · `node tools/tierlist/tier.js precise <폴더>` (**한 경기** · 토큰 · 라운드를 넘어 쌓이는 능력 반영 · 적응형 표본 · 2,700경기 약 6분) → 끝나면 agg 까지 → `python tools/tierlist/apply.py <폴더> <버전> <날짜>` → `node tools/tier-shot.js <버전>`. 서버를 안 켠다 · **일꾼 5개까지** (사용자 허용 · 12개는 PC 가 멈췄다) · 이어하기 됨. 공개 티어표는 정밀.
- **Node 엔진 (2026-12-07 · 기본)**: 일꾼은 크롬이 아니라 Node 프로세스 (`sim-worker.js` · `sim-pool.js` `simWorker` · 게임 스크립트를 가짜 DOM (`sim-node.js` · 모든 것을 삼키는 Proxy · 타이머 없음) 위에서 `vm.runInThisContext` · 일꾼 약 120MB · 0.2초에 켜짐 · 결과는 크롬과 같다 · 크롬보다 약 2배 빠름) · 우선순위 「낮음」 · 일꾼 수 `autoWorkers` (요청 · CPU−2 · 남은 메모리 −1.5GB) · 예전 크롬은 `--engine chrome`. **sim 프로세스 안에서는 `console.log` 가 게임 것으로 바뀐다** → `process.stdout.write`. 가짜 DOM 에서 새 오류가 나면 `makeStub` 에 그 모양을 더한다.
- **바뀐 지후만 다시 재기** (`--reuse <지난 폴더>` · ⑤): 지후 지문 `tools/tierlist/fp.js` (정의 · 랭크 S · 토큰 · 그 지후만 쓰는 도우미 · 모든 정밀 실행이 `fp.json` 을 남긴다) 가 같은 지후 10기로만 된 지난 경기를 가져온다 · 그중 60경기를 지금 코드로 다시 돌려 95% 이상 같아야 쓴다 (엔진 · 봇이 바뀌면 전체) · 새 경기는 `--max-new` (바뀐 지후 × 100 · 400 이상).
- **결정성**: 경기 결과가 같은 일꾼의 앞 경기에 따라 달라지면 안 된다 → 라운드 열쇠 (`rk:round`) 로 지우는 상태 (화산재 `vAsh` · 태극 `tgQ` · 세금 `tax` …) 는 `matchBase` · `tlgFight` · `harness.js` 에서 비운다 · 시각에 따라 바뀌는 값 (동전 시세 `S.coinSlot`) 은 시드로 · 확인은 일꾼 수를 바꿔 같은 300경기가 모두 같은지.
- **클라우드 (리눅스)**: `tools/tierlist/run.sh <버전> [판수=1600] [병렬=4] [부트스트랩=100]`.
- 방식: 간이 = 무작위 10기 5:5 · Lv1 · 60초 · 남은 체력 차이 / 정밀 = 같은 덱으로 라이프 3 경기 · 양쪽 초고수 봇 (`botTok` · R3.17 build 7~: **시뮬 동안 카드 고르기 점수를 모두 50** (지난 `TIER_SC` 로 고르면 높은 지후는 몰아 쓰고 낮은 지후는 안 놓아 점수가 점수를 만들었다 · 화산 31 ↔ 94) · **랭크는 경기 짝 (진영만 바꾼 두 판) 마다 모두 A · A+ · SS 를 번갈아 = 1/3씩 한 표본으로 합산하고 필살기는 쓸 수 있을 때마다 바로 쓴다** (사용자 · 2026-12-29 · `tlgMatch(A, E, seed, rk)` · 게임 안 `tlgRk` 와 `tier.js` 의 `RKS` 를 같이 고친다 · 농부 · 탄환 · 메탈이 아끼는 조건도 안 본다 = `TLG_ULT` · 예전 A · S 폴더는 `--reuse` 못 함)) · 라운드 점수 (남은 체력) 평균 · 공통 Bradley-Terry (`bt.js`) · k-평균 · 진영 바꿔 두 번 · 부트스트랩 · 지난 `TIER_SC` 와 비교 ▲▼. **봇 배치 · 라운드 흐름 (`botTok` · `beginCombat` · `endRound`) 을 바꾸면 `tools/tierlist/match.js` 도 본다.**
- `TIER_SC`: SS 90~100 · S 80~89 · A 65~79 · B 40~64 · C 20~39 · D 0~19 · 없으면 50. **티어표 그림은 숫자 1 ~ 6 티어 여섯 줄** (R3.10 build 6 · 사용자 · SS → 1 … D → 6 · S 를 나누지 않는다 · 색 빨강 · 보라 · 파랑 · 은 · 동 · 갈색) · **티어 자르기는 크기 목표가 있는 k-평균** (`bt.js` `breaks` · 1 · 6티어 약 8기 (152기 기준 비율) · 나머지 고르게 · 무게 `TIER_SIZE_W` 0.05 = 점수가 크게 벌어지는 곳도 본다 · 0 이면 예전) · 한 판으로 못 재는 지후는 ? (`UNKNOWN`) · 2티어 이상 ▲▲ · ▼▼ · 토큰 5 이상 금색 딱지.
- **봇 리그** (사람 같은 봇 단계 ① · `tools/botlab/` README · 결과 `docs/botlab-p1.md`): 반칙 없는 뇌 A (`vbTok` · `vbDeck` · 무게 `VB` · 실력 `sk` 0~1 · 성향 `VB_STYLE`) 를 예전 봇 (`old:<D>`) 과 붙인다 · `node tools/botlab/league.js pair|ladder|series <폴더>` (결과는 scratchpad · 일꾼 5) · `tlgCore` 위라 정밀 티어와 같은 엔진 · 사다리 전체는 40분 넘게 걸린다 → 조율은 한 칸 (`pair` 200판 약 2분) 으로 · 시험 `node tools/botlab/test.js` (약 10분 · 백그라운드).
- 같은 버전을 이어서 돌리면 agg 전에 `TIER_SC` 를 지난 티어표 값으로 되돌린다. **메커니즘을 바꾸는 중에 돌린 시뮬은 무효.**
- `apply.py` 가 `TIER_SC` · `infographics/tier-<버전>.json` · `tools/tierlist/history/` 를 쓴다.
- **게임 안 생성기** (운영자 · 환경설정 → 개발자 설정 · `#tlgModal` · `// ═════════ R3.2 build 15 티어리스트 생성기`): 종류 정밀 (기본 · `tlgMatch` = 한 경기 · `tools/tierlist/match.js` 도 이것을 쓴다) · 간이 (`tlgFight`) · 계산 `TLB` (= `bt.js` · 바꾸면 둘 다) · 시작 전 예상 시간과 완성 시각 · 돌리는 중 남은 시간 (이 기기 속도 `localStorage rejhbt-tlg-rate`) · 도움말 티어표도 숫자 1 ~ 6 (`tlgTierB`) · 정밀로 등재하면 `ver` 에 「정밀」.
- **밸런스 시트** (사용자가 밸런스 패치할 때 보는 HTML 한 장 · 바탕화면 「지후배틀 밸런스 시트.html」): 티어표를 다시 재면 `apply.py` 뒤에 `node tools/balance/build.js <버전> <시뮬 폴더>` 로 다시 뽑는다 (화면 `tools/balance/sheet.html` · 메모는 그 브라우저에 버전마다 저장).
- 지금 `TIER_SC` · `tier-R4.16` = R4.16 build 6 · **정밀** 2,940경기 (2027-01-02 · 이상 지후는 사용자가 넣어 달라고 해서 그림에만 있다 = `tools/tierlist/add-dev.js` 로 240경기 더함 · `TIER_SC` 에는 없음 · 조커는 봇이 겹치기만 해 변신을 못 하니 실제보다 낮다 · 랭크 A · A+ · SS 900경기씩 · 필살기 포함 · 오류 0 · 일꾼 5개면 약 6분) · R4.9 까지는 A · S 반반이라 ▲▼ 에는 기준이 바뀐 몫도 들어 있다 · 결과 점수가 남은 체력이라 소환체로 싸우는 RC · 미니 화염 같은 지후는 낮게 나올 수 있다 · 오차 ±8%p 안팎이라 한 티어 차이는 흔들린다. ⚠️ **남은 메모리가 적으면 일꾼이 저절로 줄어 (1개 = 약 33분 · 3개 = 약 17분 · 5개 = 약 8분) → 시작하고 로그 첫 줄 「일꾼 N개」를 보고 시간을 알린다** · 사용자가 일꾼 수를 직접 정하면 `JHBT_FORCE_W=1` (메모리 검사를 건너뜀 · 같은 폴더로 다시 돌리면 이어서).

## 신규 지후 체크리스트
- **랭크 S (`ENH_SKILL` 의 6) 는 사용자가 안 줘도 내가 만든다 · 필살기 (`ULT`) 는 사용자가 사양에 줄 때만** (사용자 · 2026-11-28).
- **룬 (R3.17~ · 사용자 · 2026-12-07)**: 신규 지후마다 **과목 (속성)** 과 **룬 전용 능력**을 같이 만든다 → `docs/rune-attr-draft.md` (과목 표) · `docs/rune-exclusive.md` (전용 표) 에 줄을 넣고 `python tools/rune-gen.py --write` (「룬」 칸).
  - **과목**: 사용자가 안 주면 내가 15과목 중에서 능력 · 이름에 맞게 고르고 알린다 (각 과목의 「범위」 칸 기준).
  - **특수전용 2개** (정 없으면 1개) · 그 지후 능력을 바꾸는 줄 · 신화 기준 수치 · 공용전용 ①② 와 겹치지 않게 · 기능 줄은 구현한 뒤 `tools/rune-gen.py` 의 `FX` 표에 한 줄 (`'id:s0': (화면 글, 열쇠, 신화 값)`) → 뽑기에 나온다 (전투는 `rnV(u, '<id><줄 번호>')` · 배치 단계는 `rnS(진영, id, 열쇠)` · 열쇠 끝 `F` = 등급 배율 없는 고정값 · 값은 신화 기준 × 등급 배율 · 없으면 `ok: false`) · 공용전용 ①② 는 역할 기본값.
- **신규 픽업 모집 (사용자 · 2026-12-25 · 말하지 않아도 늘 같이)**: 신규 지후를 넣으면 `PU_NEW` 의 `ids` (전설) · `ep` (영웅) 를 그 지후들로 바꾸고 `t0` 를 공개하는 날 0시 (KST) 로 · 기간은 푸시하는 때부터 3일이 다 차게 · 배너는 전설이 하나 이상 있어야 뜬다 (`puNew`) → 영웅 이하만 나온 날은 배너가 안 뜨니 알린다 · 패치노트에 「신규 지후 픽업」 한 줄 · 모집 화면에서 배너를 눈으로 확인.
- **튜토리얼 모집** (사용자 · 2026-12-26): 영웅 · 전설은 `RKU.START` · 희귀는 `RKU.TRARE` 에서만 나오고 슬롯머신 한 장이 꼭 나온다 → 신규 지후는 저절로 들어가지 않는다 (첫 판에 쓰기 쉬운 지후면 사용자에게 넣을지 묻는다) · 시험 `node tools/aitest/rku-test.js tut`.
- **컬렉션 `COLS`**: 신규 지후는 어울리는 컬렉션에 내가 알아서 넣는다 (서사 · 컨셉이 맞는 것 · 맞는 게 없고 비슷한 지후가 셋 이상이면 새 컬렉션 · **⚠️ 지후 하나는 컬렉션 하나에만** — 새 컬렉션을 채우려고 이미 다른 컬렉션에 있는 지후를 또 넣지 않는다 (사용자 · 2026-12-25 · `comment-check.py` 가 검사)) · 넣은 곳은 알린다.
- 초상화: **흰 배경 256×256 PNG** (투명 금지) → `PORTRAITS` 에 base64 로 넣고 **`python tools/pic-split.py`** (`icons/pt` 파일로 빠짐) → `python tools/sw_assets.py` · 원본은 `지후초상화/`.
- **시그니처 색**: `python tools/sig-color.py --sheet <확인표.png>` → `SIG_C` · **확인표를 눈으로 보고** 다르면 `SIG_FIX` 에 `'id': '#색'` (두 색 `'#a,#b'`) 후 다시.
- **토큰 `tok`**: 사용자는 3~4 지후만 정한다 · 나머지는 내가 (1 = 물량이 많아도 판도를 안 흔듦 · 2 = 대부분 · 3 = 살짝 비쌈 · 4 = 하나로 판을 바꿈) · 정한 값은 알린다. 디펜스 토큰 `DF2_TOK` 도 (`docs/defense-scores.md` 와 같은 방법).
- `CHARS` 끝에 추가 (도우미는 `reapFx` 앞 `// ── R3.x 신규 지후 도우미 ──`). 안 준 역할군 · 사거리 등은 정하고 알린다.
- **⚠️ 지후 설명 말투 (R3.17 · 사용자 · 2026-12-07 · `docs/superpowers/specs/2026-12-07-voice-rewrite-design.md` 의 「규칙 문장」)**: `passive` · `skill.desc` · `CHAR_INFO` · 랭크 S · 필살기는 **롤롤식 담백 `~합니다`** · 짧은 문장 (20자 안팎) 을 마침표로 끊지 말고 `~하고` · `~하며` 로 잇는다 (예외는 주어를 넣어 이어 붙임) · 숫자 조각 문장 (`SP 5.` · `12초.`) 금지 → 「SP 5를 모으면」 · 「12초마다」 · ` · ` 와 「」 금지 · 글 안에 `(패시브)` 꼬리표 금지 · 비슷한 말로 바꿔 쓰지 않는다 · `passive` · `desc` 의 숫자는 `<b>` 유지 · **지후 첫 줄 (스토리 문장 `flav`) 은 쓰지 않는다** (사용자: 워즈풍 글은 너무 많다 · 스토리 소재는 `story` 에만) · 자세한 숫자는 `CHAR_INFO[id]` (버전명 · 「예전엔」 금지 · 지금 규칙만).
- **새 지후 · 밸런스로 설명을 쓰거나 고친 뒤 `python tools/voice/voice-check.py --ids <id,…>` 실패 0** (금지 문구 · 숫자가 원문 숫자 기록 `tools/voice/base.json` (의도한 변화는 allow.json 에 넣고 · 새 지후는 base 에 없으니 고친 뒤 `python3 tools/voice/voice_lib.py --save`) 과 달라지면 실패 → 의도한 변화는 `tools/voice/allow.json` 의 drop / add · 도구 `voice-apply.py` 는 묶음 JSON 으로 칸을 한 번에 고침 · 사용법은 `docs/superpowers/plans/2026-12-07-voice-rewrite.md`).
- **⚠️ `CHAR_INFO` 값은 조사까지 갖춘 `~니다` 문장** (사용자: 압축체는 일반 설명보다 알아보기 어렵다 · R3.9 build 2): `반경 3칸 · 2초 · 200%` 처럼 ` · ` 로 이어 붙이지 않는다 · 누가 · 언제 · 무엇을 하는지 쓴다 · 효과 목록은 값 안에서 `\n` 으로 한 줄에 하나 · 값에 `<` 태그 금지 · 밸런스 패치도 같은 말투로 고친다 · 숫자는 코드가 기준 (설명을 옮겨 적지 말고 확인).
- **서사 `story`**: ~입니다 · ~해요 · 5~7문장 · **개그 · 병맛** (말도 안 되는 사건 · 반전 · 마지막 펀치라인 · 외양 묘사는 줄인다) · 지후왕국 세계관과 다른 지후를 엮는다. **AI 티 금지**: 인용문 금지 · 능력 숫자 금지 (세계관 숫자 1호 · 314호 · 3년은 괜찮다) · 능력 서술 최소.
- **전설이면 획득 소식 문구**를 `NEWS_LINE` 에 한 줄 (`{n}` = 닉네임 · 한 문장 · 개그) · 영웅 이하는 「○○ 지후를 뽑았습니다」라 필요 없다.
- 뽑기 · 덱 · 도감에 안 나오는 변신 지후 (`prince` 등) 는 `Object.defineProperty(CHARS, id, { enumerable: false })`.
- **메탈 지후 (`def.metal`) 의 최대 체력은 레벨 · 랭크로만 오른다**: 새 최대 체력 버프 (유물 · 이벤트 · 축복 · 아군 능력) 를 만들면 `!u.def.metal` 로 뺀다 · `heal` 을 거치지 않고 체력을 채우면 `def.noHeal` 도 본다.
- 새 상태 · 버프는 `STATUS` · `FX_OF` / `fxList` · `BUFF_SRC` · 매거진 `MZ_STC` · `MZ_STD` · 스테인리스 반전 `ST_REV` 를 정할지.
- 배치 기록 (`S.place[side][t]`) 에 새 필드를 넣으면 친선전 `packPlace` / `unpackPlace` 와 합체 (`moveTile` 의 `canFuse`) 에도.
- 불 · 얼음은 `FIRE_T` · `ICE_T` · 인접 버프 `ADJ_BUFF` (컬렉션은 위 `COLS` 칸).
- 헤드리스 전투 (오류 · 이펙트 잔상) · **50기 이상에서도 프레임 드랍이 없게** (「성능 규칙」).

## 성능 규칙 (새 지후 · 새 이펙트)
- **⚠️ 이펙트 리마스터는 예외** (사용자 · 2026-12-15): 기존 지후 이펙트를 리마스터할 때는 아래 규칙 (transform · opacity 만 · DOM 금지 · 큰 그라데이션 금지 …) 에 얽매이지 말고 **예쁘게 · 화려하게** 만든다 (발광 · 블러 · 그라데이션 · 파티클 많이 OK) · 기준은 「과도한 렉이 걸리지 않을 정도」뿐 (`?bench=` 로 한 번 확인) · 시안도 같은 기준으로 공들여 그린다 (밋밋한 선 · 단색 도형 시안은 퇴짜 맞았다).
- 이펙트는 **`transform` · `opacity` 애니메이션만** (`box-shadow` · `filter` · `border-color` · `background` · `width` 애니메이션 금지 · 큰 반투명 그라데이션 원을 매번 새로 만들지 않는다).
- CSS 에 **`[style*=…]` 선택자 금지**.
- DOM 위치 · 크기는 프레임마다 한 번 이하 (`tick` 은 한 프레임에 여러 번 · 바뀐 값만 · `translate`).
- 매 스텝 `A.status` · `A.buff` 를 다시 걸지 않는다 (걸려 있으면 남은 시간만 늘린다).
- 자주 생기는 이펙트는 `CV.on` 이면 **전장 캔버스** (`CVF.under/over` · `fxRing` · `FXC.beams`) · 큰 원 · 긴 빛줄기 · 여러 유닛을 잇는 선은 DOM 금지 · 이펙트 DOM 은 `S.fast` 때 만들지 않고 끝나면 지운다 (`u.fx` 에 넣으면 자동).
- WebGL 층 (`GLC`) 은 원 · 빛 · 글씨만 → 경로 · 그라데이션 · clip 은 2D 층. **새 이펙트 좌표는 `W.x(x, y)` · `W.y(x, y)`** (3D 원근). DOM 을 지후 위에 띄울 때 화면 좌표는 `proj3(x, y)` (`P3.m` 일 때 · `cvPick` · `df2UpPos` 참고) · **디펜스 · 협동 디펜스 · 전투 설정의 「2D 모드」 는 평면** (`P3.m` 없음 · `proj3` 가 카메라를 빼고 돌려준다 → 화면 자리는 `ufPj` 로 · 튜토리얼이 이 때문에 어긋났다 · 시험 `tut-test.js 1280x720 --flat`).
- 넓은 범위 스킬 피해 숫자는 `dealDamage(..., { skill: true, lite: true })`.
- **`will-change` · transform 요소를 전장 크기로 크게 만들지 않는다** (폰 GPU 깜빡임) · **전장 위 HUD 에 반투명 opacity 금지**.
- 확인: `?bench=50&ids=<지후,…>` (FPS · 최악 프레임 · 계산 ms) · 데스크톱은 렉이 안 보이니 CPU 스로틀 ×4 · ×6.

- **첫 로딩 (느린 인터넷 · R3.11 build 13)**: `index.html` 을 다 받아야 게임이 켜진다 (gzip 1.2MB = 400kbps 에서 약 30초 · 예전 7.7MB 는 3분) → **큰 그림 · 소리를 페이지 안에 base64 로 두지 않는다** (스킨 · 적 그림도 `pic-split.py` · `icons/pt` 파일은 내용이 바뀌지 않으니 덮어쓰지 않고 새 파일로 · `index.html` 과 **같이 커밋**) · 시작할 때 막는 바깥 CSS · 스크립트 금지 (글꼴은 맨 위 스크립트가 뒤에서 · 느리면 `window.__slow` 부팅 뒤에) · 받는 동안의 진행률은 `#boot` 바로 뒤 스크립트 (`__b4pre` · `K` = 남은 크기 / 여기까지 크기) → `runBoot` 가 이어 감 · 서비스 워커는 부팅이 끝난 뒤 등록하고 로비에서 `fill` 로 천천히 (페이지 응답이 10초 없으면 받아 둔 게임) · 그림이 늦게 올 수 있다 (캔버스는 `cvImg` 가 알아서 다시) · 재기: `node tools/aitest/slow.js 400 --again` · 오프라인: `node tools/offline-test.js`.

## 전투 엔진 핵심
- **전투 엔진은 둘이다** (R4.8 build 3 · 사용자 「넣어줘」): 기본 = **엔진 2** (`// ═════════ 전투 엔진 2` ~ `// be-end` · 생각 `beThink` → 움직임 `beMove` → 행동 `beAct` · 타격감 `HF` ~ `// hf-end` · 바닥 `#screen-battle.e2`) · **옛 엔진 (1) 은 예전 다시보기와 업데이트 안 한 상대와의 온라인에서만** (경기마다 `S.eng` · 온라인은 `lv` 메시지의 `en` 이 둘 다 2 일 때만 새 엔진 · `ENG.use(x)` = 이 경기만 · `ENG.b` = 기본값) · 개발 주소 `?eng=1` · 도구 `JHBT_ENG=1` 이면 옛 엔진 · 시험 `node tools/engine/switch-test.js` · 설계 `docs/superpowers/specs/2026-12-23-battle-engine-design.md` · 재기 `tools/engine/README.md`.
- **옛 엔진을 지우기 전까지 전투 코드를 바꾸면 두 엔진을 다 본다 (전투 계산을 바꾼 버전끼리는 온라인 · 다시보기가 어긋난다)**: 이동 · 충돌 · 대상 고르기는 엔진마다 따로 · 능력 (`CHARS` · `dealDamage` · `A.*`) 은 함께 쓴다 · 새 지후는 `node tools/engine/ability.js --ids <id>` 로 비교 · 옛 엔진의 지문 (`measure.js --only hash`) 은 전투 수치를 바꾸면 달라지는 것이 맞다.
- 전투 난수는 `rng` 하나만 (친선전 두 화면 · 리플레이가 같아야 한다) · **전투 코드에 `Math.random` · `Date.now` 금지** (연출은 `Math.random` · 재화 · 지후 추첨은 `er('갈래')` (「계정 · 서버」)). 배치 때 정하는 무작위 (변이 성공작 등) 는 결과를 배치 기록에 저장한다.
- 스킬 도우미 `A` (`A.dmg` · `A.status` · `A.buff` · `A.line` · `A.zone` · `A.boom` · `A.knock` · `A.later` (전투 시간 예약) · `A.transform` · `A.spawnChild` · `A.portrait`) · 훅: `onStart` · `tick` · `customAttack` · `preHit` (일반 공격이 닿기 직전 · true 면 그 타격은 끝) · `onHit` · `onKill` · `onUnitDeath` · `onLethal` · `onDamaged` · `onCrit` · `steer` · `takenMult` · `atkMult` · `ivOf` · `pickTarget` · `gauge` (**스킬 있는 지후에 gauge 를 달면 SP 막대 대신 그게 보인다**).
- 즉사 `instaKill(src, t, label)` · 피해 `dealDamage` (받는 피해 감소 최대 90% · 최소 1) · 체력 비례 피해는 `pctD(t, v)` 로 (성 5% 한도) · 받는 피해 버프 키 `tk` · SP 는 `skNeed(u)` · `buffSum` 은 스테인리스의 음수 `tk` 를 뒤집지 않는다.
- 투사체 `S.shots` · 관통탄 `S.lines` 는 목록을 비우고 돈다 (`filter` 한 번으로 바꾸지 말 것).
- **`u.ghost` 면 물리가 안 움직인다** (위치를 직접) · 성뿌수기 · 디펜스는 쓰러진 유닛을 2.5초 뒤 `S.units` 에서 치운다 (`cwPurge` · 오래 들고 있는 코드는 깨진다 · 새 소환은 `cwFull` 확인).
- 전장: 가로 (`isEW()` · 릴스만 세로) · 진영마다 세로 3 (`CFG.COLS`) × 가로 5 (`CFG.ROWS`) = 15칸 · `ROW_KIND` [0 전열, 1, 1, 1 중열, 2 후열] · `MAX_UNITS` 15 · 라운드 60초 · 레벨은 경기 안에서만 (최대 Lv5 · 디펜스만 내부 Lv6 · **레벨업 곡선은 역할군마다 다르다** (R4.15 build 3 · 사용자 · 표 `CFG.LV_ROLE` · Lv5 체력 · 공격력: 탱커 ×5.1 · ×2.2 / 딜러 ×3.4 · ×2.8 / 어쌔신 ×2.6 · ×3.6 / 나머지 ×5.1 · ×3 = `LV_HP` 1.5 복리 · `LV_ATK` +50% 합연산 · 공격력이 안 오르는 `noLvAtk` (총 · 늑대) 는 체력이 나머지와 같다 · 고른 까닭과 다시 재는 법 `docs/levelcurve/README.md`) · **`lvHp` · `lvAtk` · `lvMult` · `lvPow` 에는 꼭 그 지후의 `def` 를 넘긴다** (빠뜨려도 오류 없이 나머지 역할군 곡선이 된다 · 시험이 잡는다) · 레벨 공격속도 `LV_ASPD` 0 · `lvMult` = `lvAtk` 별명 = 스킬 피해 · 소환체 공격력 (`u.mult`) 은 공격력 곡선 · **쉴드 · 회복 · 소환체 체력은 `lvHp`** (공격력 비례 회복은 `effAtk` 가 아니라 `effHeal(u)`) · 체력을 곱하는 새 코드는 `lvStatHp` / `lvHp` · 체급 어림은 `lvPow` · 튜토리얼은 둘 다 +60% 합연산 · 합체 효율표 `node tools/levelcurve/eff.js` (k = Lv5 한 기를 이기는 Lv1 수 · 클수록 합체가 셈) · 시험 `node tools/levelcurve/test.js curve`) · 출격제한 `OVL_LIM`.
- 랭크 (A · A+ · S · SS · SSS · `ENH_MAX` 5 · 이름 `rkN` · **숫자로 보여 주지 않는다**) · 고유능력 `enh6(u)` · 필살기 `ULT` (열리는 랭크는 지후마다 다르다 → 아래 「R4.11 에서 정한 규칙」 · `rkAt`) (`u.ult` · `ultStep` · 내 카드 줄 `#ubar` 를 눌러 `ultTap` · 쓸 조건 `ultOk` · 온라인 일반전 · 친선전은 자동 (`omRule` · 준비물의 `u` 가 둘 다 있을 때만) · 성뿌수기 없음) · 「랭크마다」 수치는 `rkX(u)`.
- 배속 (R4.1 build 2 · 디펜스 · 리플레이 · 관전 밖 = `spdOn`): 늘 1.5배 · 전투 시작 15초 뒤부터 (남은 시간 45초 `CFG.LATE_LEFT`) 2.5배 · VIP (복귀 혜택 포함 `spdVip`) 만 1.5 ↔ 2 를 고르고 막판 3배 · 튜토리얼 2 → 3 (`spdNow` · 루프가 매 프레임 맞춤) · 그 밖 (`fastSpeed`) · 디펜스 2배 (`dfSpd`) · 협동 디펜스 1× → 2× → 3× (`CO.SPD3` · 3배 기억 `rejhbt-speed3`) · 25초 뒤 자동 1.5배 · 루프는 한 프레임에 최대 4스텝 (3배속은 6 · 그 이상 배속은 느린 기기에서 안 나온다).

## 게임 규칙 요약 (수치는 코드가 기준)
- 유저 레벨: Lv.1→2 100 XP · 그 뒤 5% 복리 (`xpNeed`) · 레벨업 보상 `CFG.LEVEL_REWARD` ◆150.
- **속 레벨 (`Lv.`) 은 화면에 보이지 않는다** (로비 · 메뉴 · 설정은 랭크 · build 4) · **계정 랭크 (화면) 는 속 레벨로 정해진다** (랭크 16 까지 2 레벨에 1 · 그 뒤 3 · 4 · 5 레벨 · 최고 `RK.MAX` 50 · `rankOf` 와 반대 계산 `rkLv0` 를 늘 같이 고친다 · R4.11 build 16 · 트로피로 정해짐) · **봇 난이도 · 매칭은 `rankOf` 를 쓰지 않고 속 레벨 (`profile.level`) 을 쓴다** (랭크 간격을 바꿔도 봇이 그대로이게) · 순위 문서의 `rk` 는 믿지 않고 `rkRow` 로 다시 계산 · 시험 `node tools/aitest/rank-test.js`.
- 모드: 일반전 (봇 · 온라인 대기열) · 친선전 · 아케이드 (미러전 · 랜덤전 · 지후의 탑 · 경쟁전) · 샌드박스 (개발자 전용 · R4.16 build 9 · 개발자 도구 「샌드박스」 → 창 `#sbO`) · 이벤트 모드 · **디펜스 (R3.6 새 디펜스 · R3.7 정식)** · **협동 디펜스 (R3.9 · 봇 동료)**. 성뿌수기 · 예전 디펜스는 숨김 (코드는 있다).
- **초보자 보호는 표시하지 않는다** (R3.10 build 4 · 사용자): 일반전 처음 5판 봇 능력치 `CFG.EASY_MULT` 0.9 · 배너 · 봇 이름표 · 로비 띠 · 환영 카드 · 도움말 · 패치노트에 쓰지 않는다.
- **한정 지후** (R3.12 · 한정 등급은 없앰): 기존 등급 + 서브 역할군 「한정」 = 정의에 `lim: '<이벤트 id>'` (`isLim` · `roleTxt` 「컨트롤러 / 한정」 · 등장 연출 LIMITED) · **추첨 목록은 늘 `byRarity` · `pubIds`** (한정이 빠진다 · `Object.keys(CHARS)` 를 등급으로 직접 거르면 뽑기에 나온다) · 가진 것을 고르거나 보여 줄 때만 `rarAll` · 안 가졌을 때 글 `limTxt` (이벤트 중 「겨울 이벤트」 · 끝나면 「얻을 수 없어요」) · 이벤트가 시작되기 전에는 안 보인다 (`seeId`) · 조각 · S랭크권은 자기 등급 것을 쓴다.
- 덱 5기 · 등급 일반 / 희귀 / 영웅 / 전설 · 모집 `CFG.GACHA` (전설 2.9 · 영웅 3.5 · 희귀 8 · 일반 85.6%) · 천장 없음 (R4.11 build 3 삭제) · 픽업 (`puToday` · `puList`) · 중복은 조각 · 랭크업 = 조각 + 골드 (`RK5.SH` · `RK5.G`).
- 토큰제 (`TOK.BASE` · `TOK.UPS` · `tokCost` · **같은 지후를 몇 마리 놓아도 같은 가격** (R4.10 build 6 · 3마리째부터 +20% 는 없앰 · 사용자: 처음 온 사람이 이해하기 어렵다) · 옛 버전 상대와의 온라인만 예전 가격 = `crowdOld` · `lv` 메시지의 `nc` · 도배했을 때 튀는 지후는 그 지후 토큰으로 조절) · 봇 난이도 1~10 (`BOT_D` · 유저 MMR `mmr()` · `botDPick`) · 봇 덱 `botTierDeck` · 봇 랭크 `botRanks`.
- 화면: 로비는 **ui5** (위 「ui5」 칸) · 예전 로비 ui4 (`?ui5=0` · 화이트 · 그레이 · 블랙 미니멀 · 각진 모서리 2~4px · 글꼴 Do Hyeon `u4-dh` · Chakra Petch `u4-cp` · 강조 `#f04a14` · `?ui4=0` 이면 ui3) · 값은 `u3Vals` → `u4Extra` · 템플릿 `ui4Tpl` · CSS 는 `--u4-*` 변수와 `u4-` 클래스 (**새 UI 에 인라인 색 금지**) · `#ui2` 밖 창은 `body.u3-on` 테마를 ui4 로 덮어 쓰고 · 변수가 없으니 색을 CSS 에 직접 + `body.u4-dark` 덮어쓰기. 리더보드는 두 군데 (`#lbTabs` 옛 창 · `u3Vals` 의 `lbTabs` 로비) — 탭을 더하면 둘 다.

- **칭호** (R3.8 build 12 · `// ═════════ R3.8 build 12 칭호`): 표 `TITLES` (58종 · 없앤 id 는 `TT_GONE` · id 는 영문 소문자·숫자 12자까지 · `v` 가 있으면 프로필로 알아서 지급 (`titleCheck` 3초마다) · 없으면 그 일이 일어나는 곳에서 `titleGive` · `ttAdd(side, id, 일반전만)`) · 기록 `profile.titles` · `title` (장착) · `tc` (세는 값) · 표시는 `titleHtml` (`em.jttl` 금색 · 0.55초 펌핑) · 랭킹은 닉네임 아래 (테두리 이름 대신) · 매치 `S.pf[진영].ti` · 순위 문서 `ti` (rules `tiOk` · `gm` 은 운영자만 · 게시 전이면 `FB.noTi`) · **새 지후 능력으로 칭호를 만들면 훅에 `ttAdd`** · **다이아를 쓰는 코드를 새로 만들면 `profile.dia -= n; diaUse(n);`** (칭호 「자본주의」) · 전투 중에 자주 세는 것은 저장 없는 `ttCnt` · 업적을 더하면 `node tools/aitest/ach-test.js <fight|count|end|etc>` 에 한 줄 (동시에 돌린다) · 후원자는 운영자가 고객지원 「받은 편지」에서 우편 (`kind: 'title'`) · 후원 계좌 `SUP_PAY` («커피 사주기» 탭). 보유 인원은 `r2lb.tl` (가진 칭호 목록 · rules `tlOk`) 을 `titleCountLoad` 가 `getCountFromServer` 로 센다 (칭호 · 컬렉션 탭 · 1시간 캐시 · 하나에 읽기 1 · 칭호와 짝이 아닌 프로필 이미지 id (`TTC_AV`) 도 `tl` 에 같이 올린다 · 규칙 한도 100개).
- **고객지원** (R3.8 build 11 · `#supDesk` · `supOpen` · 메뉴 「고객지원」): FAQ `SUP_FAQ` (규칙이 바뀌면 답도) · 편지 `letters/<uid>_<날짜>_<0~4>` (읽기 운영자만 · 운영자는 `supWatch` 알림 · 「받은 편지」 탭) · 리뷰 `reviews/<uid>` (stars = 별 × 2 · 첫 리뷰 보상 `profile.rvRw`) · **답장** (R3.11 build 12 · `supReplies/l_<편지 id>` · `r_<리뷰 uid>` · 편지 · 리뷰 문서는 안 바꾸니 예전 것에도 답장 · `to` = 받는 uid 1~2개 (가입하면 uid 가 바뀌어 게스트 편지는 그 닉네임 계정에도) · 운영자 `repBox` · `repSend` · 유저 `repWatch` · 탭 「받은 답장」 · 읽은 시각 `profile.repAt`) · **새 답장 · 리뷰 부탁 창** `#supAsk` (`askTick` · 로비가 조용할 때 `skinAdIdle` · 리뷰는 `ASK` 20판 또는 Lv.10 · `profile.rvAsk` -1 = 끝 · 아니면 다시 물을 시각 · 자동 창은 `supOn()` 으로 기다린다) · **규칙 게시 필요**.
- **닉네임 규칙** (R3.8 build 11 · `nickRule`): 새로 정할 때만 2글자 이상 · 홀로 쓴 자모 금지 (rules `newNickOk` 는 새 등록만). 무작위 닉네임 버튼은 없앴다.
- **첫 실행 안내** (R3.10 build 4 · `#ob` · 스튜디오 로고 스크립트 바로 앞): 흰 화면 언어 선택 (한국어만 · 나머지 준비 중 · **누르면 바로**) → 스튜디오 로고 (`window.__obHold` · `__obGo`) → 부팅 → 인트로 만화 · 기록 `localStorage rejhbt-ob` · `?ai=1` · `?bench=` 는 건너뛰고 `?ob=1` 이면 다시. **개인정보 처리방침 안내와 업데이트 알림 (선택 · 기본 체크) 은 튜토리얼 뒤 입국 신청서** (`nickStep` 의 `.ns-pv` · 「입국」을 누르면 동의로 봄 · 알림은 누른 순간 `requestPermission` · 끄면 `profile.pushAsk` · `obNew` 유저에게는 알림 칸을 숨김) · 방침 전문 `privacy.html` · 이용약관 `terms.html` (jihoobattle.kr/… · 바꾸면 `.ns-pv` 문구 · 두 문서 서로 맞게).
- **전투기록 · 관전 (운영자 · 잠수함)** (`// ═════════ 잠수함 · 전투기록 (모든 유저) · 관전`): 판이 끝나면 `mrSave` → `mrp/<uid>_<0~19>` (사람마다 최근 20판 · 리플레이 gzip 약 3KB · 디펜스 · 협동은 결과만 · 개발 주소 `liveTest()` 는 안 올림) · 개발자 도구 「전투기록」 탭 `opRepLoad` → `replayStart` · 관전 `spvOpen` (「접속 중」 · 유저 카드의 👁): 운영자가 `watch/<uid>.until` 을 쓰는 동안만 유저 화면이 `spec/<uid>` 를 2초마다 올린다 (`spxState` · 평소 0회) → 리플레이 엔진 (`S.replay.live` · `tmax` = 유저가 지나온 시각보다 앞서 계산하지 않음 · `still` = 배치 모습) · 디펜스 · 튜토리얼 · 샌드박스는 위치 배치도 (`spvDraw`) · **새 경기 상태 칸은 `rpSnap` 에 들어가야 리플레이 · 관전이 맞는다** · **규칙 게시 필요** (`mrp` · `watch` · `spec`).
- **접속기록 (운영자 · 잠수함)** (개발자 도구 「접속기록」 탭 · `ACL` · `opAccLoad` · `aclSes`): 따로 모으지 않고 소식 `events` · `tevents` 의 들어옴 (login · back · welcome · visit) 과 나감 (leave · quit · gone) 을 짝지어 보여 준다 → **이 소식들을 없애거나 이름을 바꾸면 이 탭도 같이** · `at` 과 `type` 을 함께 거는 검색은 색인이 필요하니 날짜로만 읽고 화면에서 거른다.
- **인벤토리 (운영자 · 잠수함)** (개발자 도구 「인벤토리」 탭 · `IVW` · `opInvFind` · `ivData`): 닉네임 → `r2_backups` 저장본을 **읽기만** 한다 (유저가 마지막으로 저장한 모습 · 새로 모으는 것 없음 · 규칙 변경 없음) → 프로필에 새 재화 · 수집품 칸을 만들면 `ivData` 에도 한 줄.
- **수집 스위치 (운영자 · 잠수함)** (`COLLECT` · 개발자 도구 「수집」 탭 `opColSet`): `config/collect { rep 전투기록, spec 관전, dev 기기 연결 }` · 문서가 없으면 rep · spec 켜짐 · dev 꺼짐 (규칙 `collectOn` 과 같게) · 모든 화면이 지켜봐서 끄면 바로 멈추고 규칙도 거절 · **유저를 조사하는 수집을 더하면 여기 스위치와 규칙에 한 칸** (처음 값은 꺼짐) · 내가 켜고 끄지 않는다 (사용자가 누른다).
- **기기 연결 (운영자 · 잠수함)** (`DLK` · 개발자 도구 「기기 연결」 탭 `opDlkLoad` · `dlkGroups`): 같은 기기에서 쓴 계정 묶어 보기 · **처음엔 꺼짐** (`config/collect.dev` · 규칙도 꺼져 있으면 거절 · 개인정보 처리방침을 알린 뒤 사용자가 켠다 · 내가 켜지 않는다) · 기기 번호는 무작위 (`rejhbt-did`) · 기기 특징으로 사람을 알아내는 방식 (지문) 은 쓰지 않는다 · 같은 기기 ≠ 같은 사람 · **계정 삭제 요청 때 `devlink` · `mrp` · `spec` 도 지운다** · **규칙 게시 필요**.
- **프로필 이미지** (R3.11 build 7 · `// ═════════ R3.11 build 7 프로필 이미지`): 표 `AVATARS` (그림 `icons/av/<id>.png` 256 · 원본 `지후초상화/아바타/` · id 는 영문 소문자 · 밑줄만) · `title` 이 있으면 칭호와 함께 보유 · `rank` 1~3 = 전투력 순위 (`avRankWatch` 가 `r2lb` 를 지켜봄 · 뺏기면 `profile.fav` 비움 · 남의 화면은 `avRankOk`) · 나머지는 `need` · `v` (`avCheck`) 또는 `avGive` · `avCount` · 보유 `profile.avs` · 장착 `profile.fav` · **사진 id 를 확인할 때는 `picDef`** · 캐릭터가 필요한 곳은 `favChar()` (아바타가 아님) · 새 아바타 = 그림 + 표 한 줄 + `sw_assets.py`.
- **스킨** (R3.10 build 9 · `// ═════════ R3.10 build 9 스킨`): **새 스킨은 `SKINS` 맨 아래에** (접속 알림 창 `skinAd` 가 맨 아래 것을 계정마다 한 번 · `profile.skinAd` · R3.11 build 9) · 랭킹 덱 스킨은 순위 문서 `sk` (쉼표 글자 · `lbPic` · r2lb 규칙은 식 1,000개 한도에 가까우니 칸을 더하면 `node tools/rules-test.js`) · **새 스킨은 `python tools/sig-color.py` 로 시그니처 색도 뽑는다** (SIG_C 에 스킨 id · 여러 색 가능 · 어긋나면 `SIG_FIX` · `--skins --sheet` 확인표 · `col` 은 설치 이펙트 색) · 표 `SKINS` (id = `지후id_줄임` · 리더보드 `fav` 규칙에 맞아 남의 화면에도 보인다 · `c` 지후 · `col` 시그니처 · `fx` 설치 이펙트 burst/rise/fall/orb/glitch · `sh` 조각 모양 · `story`) · 그림 `PORTRAITS[스킨 id]` (흰 배경 256 · 원본 `지후초상화/스킨/`) · 기록 `profile.pz` (퍼즐 조각 · 일반전 승리 `er('pz')` 10~30) · `profile.skins` · `profile.skinEq` · 경기 `S.skin` (`newMatch` 가 내 진영만 · `makeUnit` 이 `u.skin` · `u.picSrc` · 스킨이면 `A.portrait` 무시) · 내 화면 그림은 `skinKey(id)` / 경기 안은 `skinS(진영, id)` · 서버 대표 사진은 `favPic()` · 창 `skinOpen` (지후 → 스킨 탭) · 상점 `u3Shop` 의 `skin` 분류 (`skinShopItems` · 랜덤 `skinRandom` 500 · 선택 `skinBuy` 3,500) · 상자 연출 `skinReveal` · 해커 C4 투사체 `c4hk` (`PORTRAITS.c4_hk_shot`) · **새 스킨은 `SKINS` 한 줄 + 그림 + (특수 투사체면) 공격 코드** · 변하는 모습은 `forms` · 소환수 그림은 `sub` · 결과 보상 칸 `S.resDrops` (`u3Res` 가 아이콘 · 개수 · 이름 칸으로).
- **관전 채팅 · 관전자 수** (R3.12 · `// ═════════ R3.12 관전 개편`): 방 `sroom/<rid>` (`m_` 친선전 · `o_` 온라인 · `u_<uid>` 운영자 관전 · 운영자가 보는 유저가 친선전 중이면 `spxState` 의 `rm` 으로 그 판의 방) · 관전자 `v/<uid>` (25초마다 `until` · 나가면 지움) · 채팅 `m/` (`k` c 채팅 · e 이모티콘 · `p` 선수 · `op` 운영자 = GM 딱지) · `svcTick` 이 1초마다 `svcWant` 로 들어갈 방을 고른다 (혼자 하는 판은 `SPX.until` 동안만 = 평소 읽기 0) · 칩 `#svcChip` (HUD 아래 · 운영자는 `#specV` 바의 `.svc-chip[data-svc]`) · 창 · 알림 `#svcL` (이모티콘 창 `.emp` 과 하나만 열린다) · **규칙 게시 필요** (`sroom`).
- **푸시 알림 쓰기 (운영자 · 잠수함)** (개발자 도구 「푸시 알림」 탭 `opPushDraw` · `OPJ`): `pushJobs/<id> { title 40자, body 120자, to all | me, st, by, at }` 에 적으면 **운영자 PC 가 1분 안에** 보낸다 (`tools/push-jobs.js` · `--dry` · 작업 스케줄러 「JHBT 답장 알림」의 `reply-push.vbs` 가 답장 다음에 · 딸깍 패치기도 30초마다 · 마지막 결과 `문서/jhbt-app/push-jobs-last.txt`) · **서비스 계정 키는 게임에 넣지 않는다** · 두 번 보내지 않게 `wait` → `send` 를 문서가 그대로일 때만 바꾸고 · 보내다 끊긴 것은 다시 안 보냄 · 30분이 지나면 `late` · 만료 (`UNREGISTERED`) 기기만 지움 · 시험은 `run({ api })` 에 가짜 서버를 넣는다 · 내가 실제로 보내지 않는다 · **규칙 게시 필요** (`pushJobs`).
- **서버 점검** (R3.12 build 3 · `// ═════════ R3.12 build 3 서버 점검 개편`): `config/maintenance { on, msg, st 예약 시작, until 예상 끝 (보이기만), ae 자동 종료 시각 (되면 저절로 풀림 · 0 = 직접), lk 시작 몇 분 전부터 게임 막기 }` · 상태 `mtNow()` (soon · lock · live · 운영자 · 다른 기기 접속 · 정지는 `mtOff`) · **새 게임을 시작하는 함수 맨 앞에 `if (mtGuard()) return;`** (`newMatch` · `df2Start` · `coGo` · `mmStart` · `fmInvite` · `compStart` · 아케이드 입장 · 돈 · 티켓 · ⚡ 를 쓰기 전에) · live 가 되면 `mtKick` (저장 → 새로고침 = 타이틀 · 2분 안에 또 하지 않음 `sessionStorage rejhbt-mtk`) · 알림창 `#mtOv` · 예약 띠 `#mtBar` · 타이틀 「터치하여 시작」 은 `window.__mtBlock` · 예상 시각이 지나도 자동 종료 시각이나 운영자가 끝낼 때까지 막힌다 · 진행 중에 고치면 시작 시각은 그대로 (`keep`) · 운영자 칸 `opMtHtml` · `opMtBind` · **규칙 게시 필요** (`st` · `lk` · `ae`).
- **겨울 이벤트** (R3.12 build 4 · 12/1 ~ 1/1 (32일) · 1/4 까지 상점 · 받기 · `// ═════════ R3.12 겨울 이벤트` · 구상안 `docs/event-winter.md`): 상태 `profile.wn` (`wn()`) · 표만 바꿔 다음 이벤트에 다시 쓴다 (`WN` 기간 · `WN_SLOT` 한정 보상 id · `WN_Q` · `WN_DOOR` · `WN_BALL` · `WN_SHOP` · `WN_SLED` · `WN_SYN` · `WN_W` 일지 단어 · `WN_BOX` · `WN_GRAND` · `WN7` · id 도 새로) · **눈꽃은 늘 `wnSn` 으로 얻는다** (보유 `n` · 누적 `tot` · 7일 상자 `g7`) · 보상 `wnGive` · 퀘스트 `wnEv` (`e7Add` 가 같이 부름) · 경기 `wnMatch` (하루 `WN.cap` · 추천 모드와 부스트는 안 겹친다) · **그림이 없는 한정 보상은 `owe` 에 쌓였다가 `WN_SLOT` 에 id 를 넣으면 `wnOwe` 가 준다** · 이벤트 스킨은 `SKINS` 에 `ev: 1` · `how` (얻는 곳) · `tab` (이벤트 창 탭) (퍼즐 상자 · 상점에서 빠지고 스킨 창 · 광고판 `skinIds` 에는 이벤트 때와 가진 것만 · 새 스킨 알림은 `skinAdWn` 한 장) · 얼음 한 칸마다 `WN.luck` % 로 `skinG` (한 번 · `er('wnluck')` · 확률은 화면에 보인다) · 이벤트 이모티콘은 이모티콘 상점 · 복귀 보상에서도 빼야 한다 · **7일 이벤트 (겨울 대작전) 는 첫날부터** 하루치씩 열리고 1/1 까지 언제든 (`WN.d7` 0 · `n7` 32 · 상자 게이지도 32일 동안 얻은 눈꽃) · 로비와 탭의 눈 · 전구는 `#wnFx` (`wnfTick` · 이벤트 동안만) · 화면은 `#evHub.wnx` (`wnHub` · `WN_V` · 누르면 `data-wn` → `wnAct`) · 일지의 은(는) · 을(를) 과 틀린 띄어쓰기는 **일부러** 그대로 · 정산 `wnTick` · 시험 `?ai=1&wn=<며칠째 (0부터)>`.
- **이벤트 테두리**: `FRAMES` 의 `kind: 'wn'` · `how` (얻는 곳) · 움직임은 `.pfw-*` · id 는 영문 소문자 · 숫자 8자까지 (순위 규칙) · 업적 목록에는 안 나온다.
- 업데이트 보상은 **우편함** (`updMail` · 안 받은 지난 `upd-` 우편은 새것으로 덮음).
- **업데이트 보상은 build 마다** (R3.8 build 10 · `updDue` · `profile.updB` = 버전#build · `updRw` 는 옛 화면 중복 지급 방지용). `u2DarkRules` (옛 어두운 테마를 모든 CSS 에 자동으로 덧씌움) 가 밝은 ui4 창을 남색으로 바꾼다 → 새 창이 이상한 색이면 `SKIP` 에 그 id 를 더한다.
- **복귀 유저** (R3.8 build 8 · `// ═════════ R3.8 build 8 복귀 유저`): 서버 시각 5일 이상 미접속 → 7일 · **계정당 3번** (`RTB.MAX` · `profile.rtbN`) (`profile.rtb` · `profile.seen` · 판정 `rtbCheck` 는 `attend()` 앞) · 상수 `RTB` · 출석부 `RTB_ATT` · 모집 비용은 `pCost` (5 · 10회만 할인) · 확률 `rtbGacha` · 보상은 일반전만 · 복귀 퀘스트 `evhRtb` (이벤트 탭 `rtbq` · 진행은 `e7Add` → `rtbqAdd` · 7개 중 `RTBQ_NEED` 5개 · 보상 `RTBQ_RW`) · 배지는 `pfHtml` 옵션 `me` · `uid` · `rtb` (다른 유저는 `r2lb.rtb` 를 30분마다 읽은 `RTB_SET` · 규칙 게시 필요).
- **새 유저 창 순서** (R4.0 build 2 · `profile.obNew` 1 → 2 → 0 · `obStep` · `show('lobby')` 가 `obLobby` 를 부름): 튜토리얼을 처음 마치거나 건너뛴 일반전 0판 유저는 입국 신청서만 → 일반전 2판 뒤 켤 때 창 (`dayPop`) → 다음 로비 별의 7일 → 3판 뒤 알림 허용 · 로비에 올 때마다 하나만 · **새 자동 팝업을 만들면 맨 앞에 `if (profile.obNew) return;`**.
- **켤 때 창** (R4.13 · 「오늘 도착」 은 사용자가 없앴다 · `dayDue` · `dayPop`): 업데이트 창 (보상은 우편함) → 복귀 출석 → 출석부 · 받을 것이 있을 때만 하나씩 · 하루 무료 별쪼가리는 말없이 받고 토스트만 · **켤 때 새 창을 만들면 `dayDue` 와 `dayPop` 에 한 줄** · 닉네임 뒤 환영은 `nuWelcome`.
- **켤 때 뜨는 창** (R3.8 build 7 · `// ═════════ R3.8 build 7 시작 팝업 줄`): 한 번에 하나 · 아래 같은 자리 버튼 `#popBar` 로 넘긴다 · **새 자동 팝업을 만들면 `popCur()` 에 더하고** 다른 창이 있으면 기다리게 (`attAuto` · `evbTick` · `e7Pop` 처럼) · 창 안의 같은 일 버튼은 `body.popq` 에서 숨김 (`.pop-own`) · 출석부는 받으면 바로 닫힘 (`attTake`).

## ui5 (R4.0 부터 기본 화면 · 진행 기록 `docs/next.md` 「ui5 진행」 · 설계 `docs/superpowers/specs/2026-12-10-ui5-design.md`)
- **R4.0 에서 켰다** (새 기능 멈춤 풀림) · **새 화면 · 고치는 화면은 ui5 로** (`ui5Tpl` · `u5Extra` · ui4 는 `?ui5=0` 로 돌아가는 길로만 남아 있다 · **ui3 는 로비 테마 「크림슨」으로 정식 (R4.6 · 지우지 않는다 · 아래 「최근 변경」) · ui2 는 지워도 된다**) · 레퍼런스 `C:\Users\User\Desktop\references\` (랜덤다이스 구버전 · 세로 UI 를 늘이지 말고 가로로 다시 짠다) · 시안은 Claude Design 캔버스 (몇 화면씩 묶어서) · 확정 값 `docs/ui5/README.md`.
- **⚠️ ui4 를 떠올리게 하는 UI 는 최소한으로만 남긴다** (사용자 · 2026-12-11): ui4 화면에 색만 바꿔 씌우지 말고 레퍼런스 구조로 새로 짠다 · ui4 의 바랜 흰 바탕 · 격자 · 각진 검은 판 · 주황 사선 · ui4 이펙트를 남기지 않는다 · 애매하면 바꾸는 쪽으로.
- 스위치 `?ui5=0` 이면 예전 화면 · `?ui5=1` 이면 다시 (`localStorage rejhbt-ui5` 가 `'0'` 만 아니면 켜짐 · `U5.on` · `u5Use()`) · **옮긴 화면만** `U5_DONE` 에 열쇠 (`u5Key` = `main` · 탭 이름 · 창은 `ov:<영문 머리말>`) → `ui5Tpl` · 값 `sc.u5 = u5Extra(sc)` (오류면 그 차례는 ui4 · `u5Fail`) · `#ui2.u5m` · `body.u5-on` · **다크는 R4.13 부터 자동 변환** (아래 「최근 변경」의 다크 모드).
- CSS `/* u5-css-begin */` ~ `end` (`--u5-*` 변수 · `u5-` 클래스 · 인라인 색 금지) · JS `// u5-js-begin` ~ `end` · 글꼴 `fonts/u5/` (메이플스토리 Bold = 제목 · 외곽선 `.u5-ttl` · 강원교육 모두체 ExtraBold = 나머지 · 2026-12-11 사용자 확정 · 라이선스 `fonts/u5/LICENSE.md` · 파일을 고치지 않는다).
- **아이콘은 임시 SVG** `U5_ICONS` (`use` · `size` · `core` 1 = 켜기 전에 그림 필요) · `u5Ic(id, px)` · 그림이 생기면 `icons/u5/<id>.webp` + `pic: 1` · **새 아이콘은 표에 한 줄** · 아이템 그림은 이름 표 `U5_NMI` 에도 한 줄 (`u5It`) · 목록 `python tools/ui5-icons.py` (`--core` · `--sheet`) → `docs/ui5-icons.md` (사용자에게 그릴 목록으로 준다).
- 숫자 세기 (익명) `fnHit(단계)` → `funnel/<처음 온 날>` · 스위치 `config/collect.fun` (처음 꺼짐 · 사용자가 켠다).
- **문법** (레퍼런스 · `docs/ui5/README.md` 「모양」): 검은 굵은 테두리 금지 · 정보 판 `.u5-pnl` (밝은 테두리 + 위 절반 광택) · 누르는 버튼 `.u5-btn` (얇은 어두운 테두리 + 아래 두께) · 흰 판 `.u5-pnl.w` (그림자만) · 흰 글씨 + 외곽선 · ui5 화면 CSS 는 `.u4.u5 .u5-…` (`.u4 button` 초기화가 이긴다) · 템플릿의 `{ html }` 값은 **혼자 있는 칸만** 그림이 된다 (`{{ a }}{{ b }}` 처럼 붙이면 글자로 샌다 → `<span>` 으로 나눈다).
- **새 탭 화면의 가운데 칸은 `U5_PGS` 에** (없으면 페이지 넘김이 안 나온다) · **새 보상 받기 함수는 `u5GW` 목록에** (획득 연출 `#u5Gain`).
- **작은 창의 공통 틀** (`/* ═ ui5 16단계` · 회색 틀 `#b9bfc6` + 외곽선 제목 + 노란 X + 흰 속판 + 노란 / 회색 버튼): 새 작은 창은 그 맨 위 선택자 묶음에 id 를 더한다 · 예전 ui3 · ui4 규칙이 세서 모두 `!important` (움직이는 `transform` · `opacity` 에는 붙이지 않는다 · 움직임이 멈춘다) · 아직 예전 모양인 창 목록은 `docs/next.md` 16단계.
- **WebGL 전장 층은 PC 에서 기본으로 끈다** (2026-12-12 · 화면 아래쪽 지후가 일자로 잘려 보임 · 2D 와 프레임이 같았다 · 설정에서 켜면 그대로 · 폰은 WebGL).
- **튜토리얼 안내 층** (2026-12-24 · `#tut` · `TG` · 설명 `docs/portrait/065-tutorial.md` 「구현」): 전투 HUD · 카드 · 토큰 · 모집 · 덱 화면을 바꾸면 `node tools/aitest/tut-test.js 412x915` 와 `1280x720` 으로 끝까지 돌려 본다 · 새 전투 버튼은 `body[data-tg]` 규칙에 더해 배우기 전에는 숨긴다.
- ⚠️ **튜토리얼 중에는 `.tut-hot` 이 붙은 것만 눌린다** (`body.tut-deck3`) → 튜토리얼이 지나는 버튼 (모집 10회 · 덱에 넣기 · 덱 칸) 을 새로 그리면 `tut-hot` 을 붙이고 튜토리얼을 끝까지 돌려 본다 (R4.0 을 켜기 직전에 처음 온 유저가 막히는 것을 두 군데 찾았다 · 화면 밖이면 `tutReveal` 이 내린다).
- 시험 `node tools/aitest/ui5-test.js <switch|parts|lobby|funnel|shop|units|left|rest>` · 화면을 옮길 때마다 그 화면 열쇠로 시험 한 칸.

## 세로 클라이언트 (폰 전용 · R4.8 부터 공개 · 진행 `docs/next.md` · 확정 값 `docs/portrait/README.md`)
- 세로인지는 **`ptOn()` 하나로만** 본다 (폭 · 방향을 따로 재지 않는다) · 공개 스위치는 맨 위 `pt0` 칸의 `window.PT_GO` 하나 (`PT_OPEN` 이 읽는다 · 모든 화면과 새 APK (`PT_APK0`) 가 끝난 뒤에만 1) · 확인은 `?ai=1&pt=1` · 언어 선택 · 로딩은 게임보다 먼저 떠서 `html.pt0` 로 따로 판정 (`docs/portrait/07-first.md`) · 시험 `node tools/aitest/first-test.js 412x915`.
- 화면을 옮기면 `uiPTpl` 에 `data-pt` 칸 (ui5 맨 위 `sc-if` 의 value) + `PT_DONE` 에 열쇠 + 값은 `ptExtra` · 안 옮긴 화면은 ui5 가 줄어든 모습이 정상 · CSS 머리 `body.pt-on #ui2 .u4.u5.pt` · 자리는 `pt-css` · `pt-begin` · `pt-js` 표시 사이.
- 화면마다 **브리프 → 사용자가 `/design` → 확정 → 구현** · 시험 `node tools/aitest/pt-test.js all` (360×640 · 412×915 · 430×932).
- **전장 카메라 (PC 도)**: 전장은 화면 비율에 맞춰 눕힌 각도를 정한다 (`fsSolve` · `CFG.TILT_DEG` 는 더는 고정값이 아니다) · 세로는 90도 돌려 그리니 화면에서 위로 띄우는 이펙트는 `fxAt(…, ...fxUp(u, 거리))` · 세로 전투 HUD 는 `#ptH` (`docs/portrait/README.md` 「전장 맞춤」).
- 지금 PC · 가로 폰 화면의 ui5 칸 (value 이름 · `u5Qs` · `u5Att` · `u4.gm` · `u3.menu` 의 이름) 을 바꾸면 세로 시험도 돌린다.

## PC 새 화면 (2026-12-25~ · 세로 디자인을 PC 가로로 · R4.10 build 2 공개 · 확정 값 `docs/pc/README.md` · 진행 `docs/next.md`)
- 스위치 `window.PCW_GO` = 1 (공개) · 예전 PC 화면은 개발 주소 `?ai=1&pcw=0` · 판정은 `pcwOn()` 하나로 · 옮긴 탭은 `pcwBg` · 템플릿 `uiCTpl` (`data-pc`) · 값 `pcwExtra` · CSS `body.pcw-on #ui2 .u4.u5.pcw` · 시험 `node tools/aitest/pcw-test.js <home|win|over|play|units|rune|art|shop|rec|event|rank|wins|battle|defense|off>` (갈래마다 나눠 동시에 · 한 번에 5개까지).
- 방향 (사용자): 모바일 게임을 PC 클라이언트로 낸 느낌 · 넓은 창에서는 메뉴 속 버튼을 밖으로 · **위 줄은 단순하게** (로비는 왼쪽 = 덱 · 오른쪽 = 누르는 것 · 우편 왼쪽 세로선은 꼭 둔다 · 나머지 버튼은 판 없이 몇 개만).
- **정산 화면은 폰과 PC 가 같은 것** (`ptRes` → `rz…` · `#u3res.rzx` · 끝난 전장이 뒤에 비침 `body.rz-fld` · 설명 `docs/result-proto/README.md`): 정산 중에 뜨는 알림 · 창을 새로 만들면 `rzPlay()` · `rzOpen()` 을 보고 나간 뒤로 미룬다 · 전장 HUD 를 body 바로 아래에 새로 만들면 정산 뒤에 비치지 않는지 본다.
- **라운드 결과 (라이프) 도 폰과 PC 가 같은 것** (`lfShow` · `.bfx-res.lfx` · 설명 `docs/life-proto/README.md`): 라이프를 바꾸는 카드 · 능력을 만들면 `evLife` 가 남기는 `S.lfI` 도 맞춘다.
- **창 부품과 카드 · 버튼 · 상점 · 룬 · 유물 조각의 CSS (`.pt-win` · `.ol` · `.di` · `.yb` · `.it` · `.tl` …) 는 세로와 PC 가 함께 쓴다** → 고치면 `pt-test.js` 와 `pcw-test.js` 를 둘 다. 이벤트 탭 · 디펜스 결과 (`ptDfRes`) 도 폰과 같은 것이다.
- **첫 화면 (언어 선택 · 로딩) 은 폰과 PC 가 같은 그림** (`html.pt0` 세로 · `html.pc0` 가로 1280 × 720 기준 · 맨 위 `pt0` 칸): 지후 · 타일 · 로고를 바꾸면 둘 다 본다 (`first-test.js 412x915` · `1280x720`).
- **포스터 · 로딩 그림 취향** (사용자 · 만들기 전에 `docs/poster-style.md` 를 읽는다): 예술작품급 (궁중화 · 수묵) 보다 **싼마이 느낌** · 지후 한 명을 원본 낙서 선 그대로 크게 · 단순한 배경이나 그 지후 색 **딱 두 가지** (미니멀) · 선이 꼬물거리는 **흐물흐물** 은 기본 · 로딩은 그 지후의 능력으로 오르고 개그는 `story` 에서 하나 · 구버전 일러 금지 · 원본에서 손댄 곳은 알린다 · 본보기는 파파라치 (「레전드다 그냥」) 와 솔렘라멘트.
- **로딩 화면은 포스터 10종 · 로고 → 포스터 전환과 터치 뒤 줄 색도 포스터마다 다르다** (R4.11 build 15 · `ldp-begin` ~ `ldp-end` · CSS `html[data-ld]` · 설명 `docs/portrait/07-first.md` 「로딩 포스터」): 하던 사람까지 모두 맨 처음은 괴도 (이것만 로딩보다 길어도 끝까지 보여 준다 · 사용자), 처음 온 사람은 그다음 두 번에 솔렘라멘트 · 파파라치, 그 뒤로는 무작위 (유저에게 알리지 않는다 · 기록 `localStorage rejhbt-ld`) · 환경설정 「로딩 포스터」 에서 고르면 그것만 (이 기기에만 · 새 포스터는 `LDP_NM` 이름 + `icons/load/th-<이름>.webp` 도) · 고치면 `node tools/aitest/ld-test.js <new|old|still|tr|film|pick>` · 개발 주소 `?ld=<lament|papar|star|sky|sea|orc|dj|lux|mono|thief>`.
- 모든 탭 · 창 · 전투 HUD · 디펜스 · 튜토리얼까지 옮겼다 (2026-12-26 · 사용자 확인 전) → 공개했다 (사용자 「스위치도 켜줘」). 바깥 창과 전투는 `body.pcw-w` 로 모양만 바꾼다 → 새 바깥 창은 그 묶음에 한 줄.

## 룬 (R3.17 build 2 · `// ═════════ R3.17 룬` · 설계 `docs/superpowers/specs/2026-12-06-rune-design.md`)
- 데이터 표 `RSUBJ` (과목 15) · `RSJ` (지후 → 과목) · `REX` (지후 → 전용 줄 `{ k: c0 · c1 공용 / s0… 특수, t, v, st, ok }`) 는 **`python tools/rune-gen.py --write`** 가 `docs/rune-attr-draft.md` · `docs/rune-exclusive.md` 에서 만든다 (`RUNE-DATA-BEGIN` ~ `END` 손으로 고치지 말 것) · `ok: false` 는 아직 구현 안 된 특수전용 = 뽑기에 안 나온다 · 구현된 기능 줄은 `rune-gen.py` 의 `FN` 표 (R3.17 build 7 · 세무 `taxP` · `taxD`) → `runeUnit` 이 `u.rnF` 에 값.
- **일반 줄 17종** (R3.19 · `RUNE.U` 일반 등급 값 · `STK` 열쇠 · `STN` 이름 · 새 줄은 세 배열 끝에 · 번호를 바꾸지 않는다 = 저장된 룬): 0~4 예전 · 5 · 6 치명타 · 7~16 희귀 줄 (`RARE` 7 · 나올 무게 `RW` 0.5 · 와일드만 `WW` 0.2 · 한 룬에 같은 것 하나) · 값 = `PP[등급]` × 0.7~1.3 × `U` (12 사망 토큰은 확률 20% 안팎 · 토큰이 등급으로 `TKV`) · 13 와일드 = 모든 과목 · 전투 `u.rnL` (cp · cd · sh · ls · la · ld · hl) · 쓰러질 때 `rnDie` · 설치 할인 `rnDisc` (한도 `DCM` 50% · `tokCost(…, true)` · `df2SumCost`) · 환급 `rnRefund` (`placeAt` · `df2Summon` · 한도 `RFM` 30%) · 레벨업 `rnLvUp` / `rnDfLv` · 글 `runeLnTxt(l, r)` · 뽑기 `runeLines`.
- **특수전용은 모두 구현됨** (R3.19 · 180줄 · 줄은 사용자가 구상한 것 = 값 · 내용을 마음대로 바꾸지 않는다): `rune-gen.py` `FX` 표 (id:줄 → 글 · 열쇠 · 값) → `rnV(u, 'lock0')` (없으면 0 → 계산 · 난수 순서가 룬 없을 때와 똑같아야 한다) · 배치 · 합성 · 강화는 `rnS(side, id, 'forge0')` · 스킬 SP 줄이기 `needF` (`runeUnit` 이 `u.need`) · 확률 줄은 값이 있을 때만 `rng()` 를 부른다.
- 상수 `RUNE` (탭 확률 · 줄 수 · 배율 · 별가루 · 하루 무료 · 상점 · 봇 2% · 열쇠 상자 5% · 전설 전용 줄이 특수전용일 확률 `LSP` 10% · 신학 아이콘은 `theo2.svg`) · 프로필 `profile.rune` (`runeNorm` · 서버 규칙 변경 없음 = payload 통째) · 추첨은 `er('rune:…')` · 엔진 함수는 `save()` 를 안 부른다 (화면이 부른다).
- 전투: `S.rn = { a, e, m }` (경기 시작 때 복사 · `rpSnap` 에 남음) · `runeOn()` = 일반전 · 친선전 (방 규칙 `rn`) · 디펜스 · 협동만 · `makeUnit` → `runeUnit` (체력 · 사거리 · `u.rnM` 배율 → `effAtk` · `aspdRate` · `moveToward` · `evSp`) · 메탈 · 샌즈 체력 제외 · 협동 동료는 `RN_K = 'm'` (`df2Put`) · **새 시뮬 경로는 `S.rn` 을 null 로 비운다** (`matchBase` · `tlgFight` · `harness.js`).
- 봇 `runeBot` (내 판 흉내 · Math.random 은 판을 만들 때만) · 친선전 `fmX` 의 `n` (`runePack` / `runeUnpack` · 받은 판은 등급 최대값으로 검사) · **온라인 일반전 (`omatch`) 은 룬 없음** (준비물 칸이 없다 · 넣으려면 규칙 `omatch` · `mmq` 에 칸 + 게시).
- 받는 곳: `runeDaily` (하루 5 · 켤 때 저절로 · 룬 화면을 열 때) · `runeBuy` (룬 탭 ◆300 하루 5번) · 일일 퀘스트 모두 완료 +1 · `runeKb` (열쇠 상자 5%) · `runeLaunch` (출시 우편 1 · 잠수함으로 10 → 1 · 안 받은 10개 우편 `rune-launch` 은 지우고 `rune-launch1` · 우편 보상 종류 `runeSh`).
- 화면: 별 부르기 `#runeGa` (`runeGaOpen` · 1280×720 무대를 줄여 씀 · 연출은 성능 규칙 예외 · 별 지후 그림 `icons/rune/star-sky.webp` 는 시안 전용 그림 (투명 · 연보라 선)) · 룬 탭 `#runePg` (`runePgOpen` · 카드 `runeCard` (**`rpCard` 는 채팅 리플레이 카드 이름이라 쓰지 않는다**) · 폰에서는 고른 카드 위 `.rp-qe` 로 바로 장착 · 가로 폰 (`rpLand` · 세로 폰은 안 쓴다 · 915×412 · 844×390 · 740×360 으로 확인) 은 `rpRender` 가 `.rp-main` (판 · 보관함) / `.rp-side` (고른 룬 · 미리보기 · 함께 넘김) 로 옮긴다 · 분해는 두 번 누름) · 고른 룬 머리의 「지후 N」 → 그 과목 지후 창 `.rp-sjl` (`RP_UI.sjv`) · 전설 이상 룬 소식은 `events` 의 `gacha` 에 `b` = `rune<등급>:<과목>` · `a` = 전용 지후 (규칙 그대로 · 예전 화면은 건너뜀) · 로비 메뉴 `rune` (랭크 3 전 자물쇠 · `RK.OPEN`) · 지후 상세 과목 `runeSjIc` · 지후 탭 카드 그림 오른쪽 아래 과목 아이콘 (`.u4-cc .art .sj`) · 과목 아이콘 `icons/rune/*.svg`.
- 시험: `node tools/aitest/rune-test.js <engine|battle|ui|net|reward> [스크린샷 폴더]`.

## 뽑기 값 · 보상 개편과 확장 튜토리얼 (R4.11 build 14 · 2026-12-28 부터 · 설계 `docs/superpowers/specs/2026-12-28-pull-economy-design.md` · `…-tutorial-expansion-design.md`)
- **새 값을 쓰는 곳은 `ecoOn()` 하나만 본다** (상수 `ECO` · 계정마다 `ecoFlip()` 이 조용한 로비에서 한 번 켬 = `profile.eco`) · 값이 걸린 버튼은 맨 앞에서 `ecoFlip()` 을 부르고 true 면 아무것도 쓰지 않고 다시 그린다 (보인 값과 내는 값이 달라지지 않게) · 시즌 패스의 전설조각만 시즌 번호 (6 부터).
- **빛나는 전설조각을 매일 · 매주 주는 보상에 넣지 않는다** (사용자 · 모아 둔 유저의 조각이 흔해진다) → 패스와 한 번뿐인 업적 (`ACG` 전설 단계), 신규 출석 5일차, 30일 출석의 마지막 날 (사용자가 정함) 에서만.
- **칭호 · 테두리는 빛나는 조각을 주지 않는다** (사용자 · build 28 · `agPay` · 그 전에 얻고 안 받은 것만 `profile.agc` 로 받는다 · 칭호와 짝이 아닌 프로필 이미지는 그대로 준다) · 그래도 **새로 만들면 `ACG` 에 단계 (일반 · 희귀 · 영웅 · 전설) 도** (`comment-check.py` 가 검사 · 이벤트나 운영자가 주는 것은 단계 없음) · 가장 어려운 것만 전설.
- 랭크업 재료는 늘 `enhPlan(id)` 로 센다 (그 지후 조각 먼저 · 모자란 만큼 빛나는 조각) · 유물이 열리는 랭크는 `artOk()` (새 계정 5 · 1월 1일에 이미 쓰던 계정은 그대로) · 새 계정의 지후 랭크업은 `enhOpen()` (랭크 3).
- **⚠️ 튜토리얼은 길되 불친절하게 · 그림은 최소한으로** (사용자 · 2026-12-28): 길이는 유저가 직접 하는 것 (진짜 한 판) 으로 채운다 · 그림은 첫 튜토리얼처럼 **말의 내용을 보여 주는 것만** (지후 · 물건이 나타나고 · 한 번 움직이거나 커지고 · 사라진다 = `show1`) · 말하는 사람을 또 크게 그리기 · 빛줄기 · 터짐 · 도장 · 물음표 · 번쩍임 · 계속 흔들리기는 「AI 냄새」 로 퇴짜 · 반대로 말풍선만 남긴 판도 「너무 많이 뺐다」 고 퇴짜.
- **뽑기 값 · 보상 개편은 2027-01-01 이 아니라 2026-12-28 부터** (사용자 · `ECO.T`) · 1회 ◆250 · 10회 ◆2,500 · 커스텀 1회 ◆500 · 복귀 할인 ◆250.
- **확장 튜토리얼** (`XS` = [배우기, 직접 한 판] · 각본 `xUp` · `xRune` · `xArt` 와 뒤에 2 · 한 판은 `xMatch` = `S.arc.kind` `'xt'` (전적 · 보상 없음 · 룬 · 유물 · 랭크는 그대로 · 그동안 `TUT.on` 은 false · `TUT.free`) · 껐다 켜면 `profile.xt.at` 이 한 판부터 · `TUT.xnext` 무엇을 · `xtick` 언제 · `short` 시작 · `xDone` 끝 · 기록 `profile.xt` 1 시작 2 끝): 랭크 3 랭크업과 필살기 · 4 룬 · 5 유물 · 첫 튜토리얼과 같은 부품이고 **대사는 사용자가 쓴 그대로 (맞춤법도 고치지 않는다)** · 재료는 시작할 때 한 번 · 튜토리얼 중인지 가릴 때 짧은 것은 `TUT.xk`.
- **확장 튜토리얼에서 재료를 주면 `gains([[그림, 이름, 개수], …])` 로 꼭 보여 준다** (말없이 넣지 않는다) · **전투로 들어갈 때는 컷인 `xCut(상대 이름, 지후 id)`** (어두운 화면에서 전투 시작을 또 누르게 하지 않는다 · 돌려받은 함수를 부르면 걷힌다) · 한 판 `xMatch` 는 내 쪽에 Lv3 화염 지후 하나 (`XH` 칸 · R4.13 에 셋 → 하나 · 사용자) 을 놓고 시작 (사용자 · 뉴비가 못 이겨서 · 2026-12-28).
- 직접 해 보는 주소 (로컬 서버): `index.html?ai=1&play=1&xt=3` (4 룬 · 5 유물 · 2 는 이겨서 랭크 3 이 되는 것부터) = 2027-01-02 의 새 계정 · 켤 때마다 처음부터 · `&keep=1` 이면 이어서 · 시험 `tools/aitest/eco-test.js` · `xtut-test.js` (**xtut-test 는 아직 한 번도 안 돌렸다**).

## 랭크 해금 · 랭크업 보상 (2026-12-26 · R4.10 build 4 부터 켜짐 · 설계 `docs/superpowers/specs/2026-12-26-rank-unlock-design.md`)
- 공개 스위치 `RKU_GO` = 1 (R4.10 build 4 에서 켬 · 2026-12-26) · 판정은 `RKU_ON()` 하나.
- **지후를 뽑아 주는 코드는 `byRarity` · `pubIds` 가 아니라 `ulPool(등급)`** (모집 · 상자 · 상점 · 우편 · 보상 전부) · 고르거나 보여 주는 목록은 `ulOk(id)` (지후 탭만 맨 아래 「잠김」 칸에 **회색 그림자와 작은 자물쇠로만** 보여 준다 (이름 · 정보 없음 · `lkq` · 그림자는 `lkPic` 이 그때 만든다 → 새 지후도 저절로) · 목록은 「잠김」 자물쇠 줄에서 멈추고 세게 당기거나 줄을 눌러야 열린다 (사용자 · 줄이 팽팽해지다 끊어짐 `lkgPull` · `lkgPop` · **당기는 동안 목록 높이를 바꾸지 않는다** = 칸이 보였다 말았다 했다 · `LKG` · 세기 `LKG_T` 손가락 px · `LKG_W` 휠 · 시험 `rku-test.js lock` · 이 칸의 카드를 재는 시험은 먼저 `lkgSet(true)`) · 모든 지후는 도감 칸 `uSub: 'dex'` · `jdexGo()` (R4.11 build 26 · 사용자: 관심 없는 유저에게는 적게, 궁금한 유저는 도감에서) → 안 열린 지후의 정보를 여는 곳을 만들면 저절로 도감으로 간다) · 아케이드 · 샌드박스 · 시뮬은 거르지 않는다 · 새 보상 길을 만들면 `rku-test.js draw` 에 한 줄.
- 신규 지후는 역할군의 랭크 (`RKU.ROLE`) 를 저절로 따른다 · 어렵거나 비싸면 `RKU.AT[11]` 에 넣고 알린다 · **R4.13 부터 랭크 2 ~ 11 로 나눔** (사용자 · 랭크마다 11 ~ 14종 · 2 딜러 · 3 탱커 · 4 어쌔신 · 5 컨트롤러 · 6 서포터 · 7 소환형 · 8 하이브리드 · 9 보조형 · 10 폭발형 · 11 고수용 · 어려운 지후는 제 역할군보다 뒤 랭크에) · 넣으면 `rku-test.js table` 의 수도 같이.
- **입문자가 만나는 봇** (R4.13 · 사용자 · `BGN` · `bgnOn` · `bgnDeck`): 속 레벨 9 까지 (랭크 5) 는 그 계정에 열린 지후 중 티어 점수가 낮은 것 위주 · 희귀 셋 이상 · **검 · 암살 금지** · 가상 유저도 이 덱을 쓰고 목표 승률 +15%p · 봇 덱 함수 (시뮬이 같이 쓴다) 는 고치지 않는다 · 유저에게 알리지 않는다.
- 계정 `profile.ul`: 1 = 하던 계정 · 0 = 새 계정 · **지후 해금은 둘이 똑같다** (사용자 「모든 사람이 다 동등해야지」 · build 28 · 뽑기 · 상자 · 상점 · 픽업 · 표시 모두 `ulOk` 하나 = 랭크 · 이미 가진 지후만 그대로 쓴다) · 룬 · 이벤트가 열리는 랭크는 `rkOpen()` (4 · 랭크 3 에서 이미 쓰던 계정만 3 = `profile.ro` · `RK.OPEN` 을 직접 읽지 않는다) · 봇 덱은 `newMatch` 의 `ulSwap` 이 바꾼다 (봇 덱 함수는 시뮬이 같이 쓰니 고치지 않는다).
- 보상 표 `RKU.RW` (평생 한 번 · 우편 보상과 같은 모양) · 지급 `rkGive` · 하던 계정의 지난 랭크는 우편 `rk-back` (다이아까지) · 우편과 랭크업의 보상 한 줄 지급은 `rwGive`.
- 화면은 창 하나 `#rkO` (`// ═════════ 랭크 보상 화면` · 상태 `RKO` · 켜졌고 세로나 PC 새 화면일 때만 `rkoOn()` · 아니면 예전 `#rkUp`): 랭크업 → 해금 장면은 `showRankUp` → `rkoRun` 이 줄 세운다 · 보상 길 `rkRoad()` (폰 · PC 모두 로비의 파란 트로피 판 · 하던 계정도 아직 안 온 랭크의 해금 띠는 그림자 · 가진 지후만 색 · 랭크로 열리는 기능 (룬 · 유물 · 이벤트) 은 `RKO_PLUS` 한 줄 = 별도 칸) · 대표 셋 `RKO_HERO` · 역할군 글 `RKO_ROLE` (해금 랭크를 바꾸면 같이) · 지후 그림은 `rkoCut` 이 그때 오린다 (새 지후도 저절로) · **`#rkO` 안의 클래스는 게임의 짧은 전역 클래스 (`.gt` · `.pc .nd` …) 와 겹치기 쉽다 → 새 이름은 앞에 k**.
- 시험 `node tools/aitest/rku-test.js <tut|table|draw|gift|gate|show|lock>` · 화면 `rku-test.js scene <412x915|360x640|820x1180|1280x720> [사진 폴더]` (서로 독립 · 동시에 돌린다).

## 지후 대여소 (R4.9 build 4 · `// ═════════ 지후 대여소` · 설계 `docs/superpowers/specs/2026-12-25-jihoo-rental-design.md`)
- 화면은 창 하나 `#rentO` (`RENTU` · `rentShow(보기)` · 보기마다 함수 하나 `rnIn` 가게 안 · `rnDesk` 계약서 · `rnAlbum` · `rnRc` 영수증 · `rnScoop` 특종 · `rnShut` 닫힘) · 상점에서는 `rentEnter(누른 요소)` 로 들어간다 (가게 그림이 커짐 → 문 → 안 · 누르면 건너뜀) · 무대는 폰 412 폭 (`ptK`) · PC 1280 × 720 (`rnFit`) · 폰 높이 800 미만은 계약서 `.sm`.
- 배경 그림 `icons/rent/*.webp` 는 `python3 tools/rent-art/art.py` → `node tools/rent-art/render.js` 가 그린다 (바깥 여백까지 그려 비율이 달라도 안 잘린다) · 상점 카드의 가게 그림 자리 (CSS `.ban.rn` · `.rnr`) 와 `rentEnter` 의 `A0` 은 그 그림 좌표라 같이 고친다.
- 로비 덱의 「대여 4:12」 는 `rentLb()` · 남은 시간 글자는 `.rnt-l` · `.rnt-e` · `.rnt-t.k` 를 0.5초마다 바꾼다 (로비 그리기에 맡기지 않는다) · 영수증은 `rentIdle()` 인 로비에서 저절로.
- **빌린 지후를 `profile.deck` · `owned` · `enh` 에 넣지 않는다**: 일반전을 시작할 때 `rentDeck()` 이 `S.deck` 에 끼우고, 그 판이 대여 판인지는 **`S.rent` { id, rk, own } 하나로만** 본다 (5분이 지나도 하던 판은 그대로라 `rentNow()` 로 판단하지 않는다).
- 온라인 일반전의 준비물은 `fmX({ deck: S.deck.a, rent: S.rent })` (인자가 없으면 친선전 = 내 덱) · 두 화면의 랭크가 다르면 판이 어긋난다.
- 특종 픽업 열쇠 `rt` 는 **마일리지 샵 `MILE` 에 넣지 않는다** (빌려서 띄우고 반값에 바꾸는 길이 된다).
- 시험 `node tools/aitest/rent-test.js <ult|rule|match|pickup>` · 화면 `rent-test.js ui <412x915|360x640|820x1180|1280x720> [사진 폴더]`.

## 암시장 (`// ═════════ 암시장` · 규칙 `docs/superpowers/specs/2026-12-30-black-market-design.md` · 시안 https://claude.ai/artifact/GE9vXypj6PERChxV3uMxZr)
- 골목 → 환전소 (세탁소로 위장) · 연금공방 (예전 대장장이 · 사용자). **룬 경매장은 숨김** (`AUC_GO` 0 · 사용자 2027-01-02 · 코드, 지후코인, 입찰 기록은 남긴다 · 낸 입찰은 마감 뒤 `aucSettle` 이 저절로 정산).
- **`index.html` 의 `// bm2-begin` ~ `// bm2-end` 와 `/* bm2-css-begin */` ~ `end` 는 직접 고치지 않는다**: 원본 `tools/bmk-art/ui/` (모양 `lib.py` · `rooms.py` · `alley.py`, 값과 누르기 `bm2.js`) 을 고치고 `python tools/bmk-art/ui/build.py` · 상점 배너도 여기서 (`bmBan`). 클래스는 `b2-`, 키프레임은 `b2` 가 저절로 붙는다.
- 화면을 고치면 `node tools/aitest/bmk-ui-test.js <pc|ph|sm>` (진짜 마우스, 손가락) · 규칙은 `bmk-test.js` · 짧은 폰은 묶음 (`gA` 위 · `gM` 기계 · `gL` 아래 · `gS` 솥) 이 줄어든다.
- 스위치 `BMK_GO` · 판정 `bmkOn()` · 직접 해 보기 `index.html?ai=1&play=1&bmk=1` + `&bv=up` 떡상 · `out` 상장폐지.
- 규칙 함수 (`bmk…` · `smith…` · `auc…`) 는 결과 객체만 돌려주고 화면 (`bm…` · 창 `#bmkO` · 상태 `BMU`) 이 그린다 · 시세는 시드로 모든 화면이 같아야 한다 → `bmkFill` · `aucRune` · `aucNpc` 의 난수 순서를 바꾸지 않는다 · 시세를 보이는 곳은 `bmkTime()` 이 참일 때만.
- 그림 `icons/bmk`: 새 건물과 가게 안은 `tools/bmk-art/shop/` (`in.py`), 소품은 `tools/bmk-art/art.py` → `node tools/bmk-art/render.js [이름 …]` · 취향은 대여소처럼 공들인 가게 (사용자).

## 폰 친구 창 (2027-01-02 · 사용자가 B안 「랭킹 창 방식」 확정)
- 회색 창 하나에 탭 둘 (친구 · 1:1 · 전체 채팅은 글로벌채팅 창으로) · 접속 중은 파란 카드, 경기 중은 노란 카드, 오프라인은 한 줄 · `fwH` · `fwGo` · `fwSync` · CSS `.fw-` · PC 는 예전 화면 그대로 · 시험 `node tools/aitest/friend-test.js <412x915|360x640|820x1180>`.

## 글로벌채팅 (2027-01-02 · `// ═════════ 글로벌채팅` · 창 `#gcO` · 홈의 띠 `.gcs` · 사용자가 말풍선 띠 A안 확정)
- **글로벌채팅에는 채팅 · 리플레이 공유 · 접속만** · 나머지 소식과 처음 온 사람은 소식 탭 (`gcIn` 이 가른다 · `NEWS.ins` 접속 · `NEWS.list` 소식) · 폰과 PC 새 화면 공용 (`gcUse()` · 그 밖의 옛 화면은 예전 그대로).
- 홈은 채팅 8개만 구독하고 창을 열 때 60개 (`watchChat(n)` · 읽기 한도) · 띠는 로비 그리기와 따로 `gcPaint` 가 그린다 (`data-u2frz`) · **클래스는 모두 `gc-` 로 시작** (`.gt` · `.gst` · `.ph` 같은 짧은 이름은 전역 규칙과 겹쳐 깨졌다) · 시험 `node tools/aitest/gc-test.js <ph|sm|tab|pc>`.

## 경매 모드 (R4.14 build 2 부터 베타로 공개 · 설계 `docs/superpowers/specs/2026-12-30-auction-mode-design.md` · 남은 일은 계획서 맨 아래)
- **`index.html` 의 `// aum-begin` ~ `// aum-end` 와 `/* aum-css-begin */` ~ `end` 는 직접 고치지 않는다**: 원본 `tools/auction/src/` (전투 10 · 규칙 20 · 봇 30 · 화면 40 · 미니게임 판정 50 · 미니게임 화면 60 · 온라인 70 · `aum.css`) 을 고치고 `python tools/auction/build.py`.
- 스위치 `AUM_GO` = 1 (급히 닫으려면 0 → 디펜스 버튼이 저절로 한 칸으로 돌아간다) · 판정 `aumOn()` · 들어가는 곳은 로비의 디펜스 옆 반쪽 버튼 `.dfz .auq` (BETA · 폰과 PC · 사용자) · 직접 해 보기 `index.html?ai=1` · 규칙은 지후배틀1 그대로 (사용자) · 미니게임은 박물관 톤 없이 명료하게 · 전장은 평소 톤에 바랜 체크 바닥 (사용자) · 글꼴은 카페24 아네모네 (`fonts/auction/` · 명조 금지) · 금고는 손그림 외곽선 안에 「금고」 글씨 + 로비 지후와 같은 흐물흐물 (`auVault` · 사용자).
- **미니게임 화면은 확정 시안대로** (2026-12-31 · https://claude.ai/artifact/5TSN151rzeCQTMgcbnpfsG · 원본 `60-mini-view.js` · CSS `#aumO.mini`): 위 담장 간판 · 가운데 놀이판 `.mb` (높이 `L.fh`) · 아래 네 명 · 눈치게임 둘 (`.nf`) 만 육각 규칙판과 한 줄 카드 · html 은 한 번만 그리고 `up` · `tick` 이 자리만 옮긴다 · 놀이판의 지후는 `amFig` (프로필이 아바타 사진이면 자리마다 정한 지후) · **클래스가 짧아서 게임의 `.pc .tr` · `.pc .dp` 같은 전역 규칙이 끼어든다** → PC 에서만 어긋나면 이것부터 본다.
- **장면 전환은 `45-cut.js`** (막 · 둥근 구멍 · 매물 바꾸기 · 표는 `auCutOf`): 새 단계가 오면 `aumDraw` 가 `auCutGo` 에 먼저 묻고, 덮는 동안 (`AUV.cv`) 에는 예전 장면을 그대로 둔 채 그리지도 똑딱이지도 않는다 → 단계가 바뀐 직후의 화면을 읽거나 누르는 코드 · 시험은 막이 걷히길 기다린다 (`AUCU.el.hidden`) · 단계 앞 1.1초는 가려지니 처음에 꼭 봐야 하는 것 (야바위 공 · 첫 문제) 은 그만큼 늦게 · 전투는 막이 열린 뒤에 시작 (`AUV.fq`) · 보상은 덮기 전에 바로.
- **경매 화면은 통째로 흐물거린다** (`35-jelly.js` · `JEL` · 사용자): 배경 · 판 · 버튼 · 소품 · 제목을 **있는 모양 그대로** 떠서 로비와 같은 물결로 세 장 굽는다 (「흐물하게」 = 새로 그리라는 뜻이 아니다 · 새 그림으로 바꿨다가 크게 퇴짜) · 세기 `jelA` 도 로비 비율 (더 세면 원이 각져 모양이 달라진다) · 작은 글씨와 숫자는 흔들지 않는다 → 새 판은 CSS 로 평소처럼 만들고 `JEL_S` 에 선택자 한 줄, 그림은 `<canvas data-i="파일">` (`auI`) · 다 굽기 전에는 원래 모습이 보여야 하니 원래 것을 먼저 숨기지 않는다 (`jelWhen`) · 막이 움직이는 동안은 굽지 않는다.
- **네 진영 전투는 `S.ffa` ('farm' | 'dm')** 로만 갈라진다 (진영 `a e b c` · 금고 `v`) → 적을 고르거나 진영을 뒤집는 전투 코드를 새로 쓰면 `side === 'a' ? 'e' : 'a'` 로 쓰지 말고 `foes(u)` 처럼 있는 함수로 · 새 지후는 `node tools/auction/sim.js dm 0 45` · 기존 1대1 이 그대로인지는 `sim.js same <고치기 전 지문>`.
- 진행은 방장만 계산하고 모든 행동은 `aumAct` → `aumHandle` 로 · 방은 Realtime Database `auc/<코드>` · 가려진 입찰가와 고른 것은 `aunPub` 이 빼고 보낸다 → 숨겨야 하는 값을 `AUM.G` 에 새로 넣으면 여기도 (비밀은 `AUM.sec`).
- 시험 (갈래마다 동시에): `node tools/aitest/aum-test.js <pc|ph|sm> <ui|mini|run>` · `aum-net-test.js <room|play|drop>` (규칙 파일을 그대로 읽는 가짜 서버) · `tools/auction/sim.js <same|after|many|dm|farm|rule>`.

## 공중 유닛 (R3.9 build 4 · `// ── R3.9 build 4 신규 지후 도우미`)
- 정의에 `air: true` → `makeUnit` 이 `u.dfFly = true` (디펜스 플라잉한철과 같은 표시) · `S.airN`. 역할군 글자는 `roleTxt(c)` (「딜러 / 공중」 · 로직의 `c.role` 은 그대로 · **역할군을 보여 주는 새 화면은 `roleTxt`**).
- 사거리 6칸 (`DF2.FLY_R`) 미만이고 공중이 아닌 지후: `foes(u)` 에서 공중이 빠진다 (공격 · 스킬 · 범위 모두) · `canTarget` · `dealDamage` · `addStatus` (`artCur` 기준) 도 막는다 · 공중끼리는 서로 친다 · 공중과 땅은 서로 밀지 않는다 (`physSolvePair`).
- 판정: 한쪽에 공중 유닛만 · 다른 쪽에 공중을 못 치는 지후만 (공중 없음 · 모두 사거리 6 미만) 1.5초 남으면 공중 쪽 승리 (`airWin` · `stepCombat` · 성뿌수기 · 디펜스 제외 · 사용자 확정). RC 지후 본체가 살아 있으면 공중 쪽이 아니라 판정이 안 난다.
- 디펜스에서 다시 태어나는 지후의 소환체 · 분신은 칸 번호 열쇠로 이어 쓴다 (`rcO` · `beeO` · 웨이브가 바뀌면 `tick` 에서 채움).
- **진영 축복** (축복 지후 `blessj` · R4.15 build 2 리워크 · 수치는 사용자가 정했다): 풀 `S.bls[side] = { v: {열쇠: 합}, list }` (경기 내내 · 디펜스 `df2Wipe` 에도 안 지움 · **`S` 는 하나뿐이라 경기마다 쌓는 칸은 `matchBase` · `tlgFight` · `harness.js` 에서 비운다**) · 표는 `BLS_N` 하나 (18종 · 「더 좋은 축복」은 없앴다 · 등급 1 ~ 3) · 창 합계 `BLS_SUM` · 계산 연결은 `S.bls ?` 로 (`blsAtk` · `blsAsp` · `blsTaken` · 회피 `dealDamage` · 사거리 `blsMake` · 일반 공격 `blsHit` · 맞을 때 `blsTook` · 처치 `blsKill`) · **새 축복 열쇠를 더하면 `BLS_SUM` 과 계산 연결도** · 전투 화면 `#blsBtn` · `#blsPan` (`blsUi` · 다크 변환 `SKIP` 에 `#bls`).
- 인공위성 지후 `satj`: `u.ghost` 로 직접 움직인다 (`satTick`) · 쉴드 `u.satSh` 는 수은 · 불사조 다음에 따로 막는다 (체력 막대에도) · 몸집 작게는 정의에 `tiny: true` (`unitRadius` · `cvD` · 슬라임 `small` 과 달리 다른 규칙에 안 걸린다).

## 디펜스 (R3.6~ · `// ═════════ R3.6 새 디펜스`)
- **⚠️ 새 게임처럼** (사용자): 일반전 · 성뿌수기 UI 부품을 가져다 쓰지 않는다 · 전용 바 `#df2Hud` · 전용 창 `#df2Up`.
- **화면은 2D** (R3.9 build 3 · 협동도 · `flatDf()` → `TILT()` 1): 전장은 `.tilt.flat` (모양은 `.tilt` 그대로 · 눕히기만 끔) · 체력 막대 · 레벨 같은 그리기 모양은 `ew` (가로 전장) 로 갈라진다 (`TILT() !== 1` 로 모양을 가르지 않는다).
- **디펜스 · 협동 디펜스는 1판에 ⚡1** (`enUse` · R3.10 build 11) · **유물 효과 없음** (`artNow`) · 토큰은 둘 다 처치당 `DF2.TOK_KILL` 0.1 · 웨이브 클리어 `DF2.TOK_CLEAR` 0.5 (협동은 나와 동료가 각각 받는다).
- **영구 업그레이드** (R3.10 build 11 · 디펜스 · 협동 둘 다 · `coUpBuy` · `c.cpu[나, 동료]`): 소환 카드 위 버튼 · 덱 지후마다 Lv1 → 5 (`CO.UP` 5 · 10 · 15 · 20) · 레벨마다 공격력 · 체력 +25% (메탈은 체력 제외) · 10웨이브 정리에도 남는다.
- **난이도 (R3.12 build 7 · 솔로만)**: `DF2.HARD` (모든 웨이브 체력 ×0.5) · `LATE` (22웨이브부터 새로 나오는 적 ×0.6 · `set` 은 그 값 그대로 = 실제 체력은 여기의 절반) · `MOB_UP` (80웨이브 뒤로 웨이브마다 잡몹 +2% 누적) · `BOSS_N` (50웨이브부터 둘 · 80부터 셋 · 한 기 체력 `df2BossK`) · **보스 웨이브에는 보스만** (잡몹 구성은 보스 체력 `hpB` 계산에만 쓴다) · 도감은 실제 체력 · 협동은 `coHp` 로 따로라 영향 없음.
- 설정 `DF2` · 적 도감 `DF2_FOES` (체력은 `hp × DF2.HPA (× HPK)` · `hpSet` 이 있으면 그 값 그대로) · 보스 `DF2_BOSS` · 구성 `df2Plan` · 한 스텝 `df2Step` (`S.cw.v2`) · 다음 웨이브 `df2Next` (열쇠 `df2KeyGive` · 10웨이브마다 `df2Wipe` · `df2Reborn`).
- 로스터 `c.ros` [{ id, lv (내부 1~6 = 보이는 Lv0~5 · `lvShow`), t, uid, dead }] · 소환 `df2Summon` · 업그레이드 `df2Up` (`df2UpCost` = 소환 비용 × `DF2.UP` · `df2MaxLv`) · 지후를 누르면 `df2UpTap` → 머리 위 `df2UpDraw` · 카드 고르기 `c.sum` (⚠️ `c.pick` 은 예전 정비 시간 = 시간이 멈춘다).
- 준보스 (흑화) 스킬 `DF2.MUB` [3, 20] 두 번만 · 체력 비례 `pctD` ×0.25 (최대 체력 `DF2.BIG_HP` 3001 이상은 ×0.05 · 원자 전자는 `flatD` = 늘 ×0.25 · 비례가 아닌 피해는 `flatD`) · 최면 · 잠금 · 감속은 `DF2.CC` 셋과 준보스에게만 (`ccImm`) · 저주 · 사신의 [즉사] 는 한철에게 0 · 즉사 → 최대 체력 20% · 휴대용 주마등 (`artLast`) 은 디펜스에서 꺼짐 (디펜스는 라이프 1 로 시작).
- **쌓인 효과는 10웨이브마다 초기화** (`df2Wipe` · 예외: 콤보 누적 `comboMult` 는 `df2Next` 에서 웨이브마다) · 웨이브가 바뀌면 쓰러진 지후만 다시 (`df2Reborn`) · 로스터 줄에 남기는 기록 (`ss` · `cbT0` · `wn` · `sm`) 을 더하면 `df2Wipe` 에서 지운다 · 배치 기록 `S.place` 는 비어 있으니 `smRec` 처럼 로스터 줄을 쓴다 · 검 강화 `c.fg` (`df2Forge`) · 개구리 · 솔렘라멘트 합체는 `df2Up`.
- **리더보드는 시즌별** (R3.16 · `r2dfs/{시즌}_{uid}` · 시즌 = `compSeason` · `DFS.S1` 4 = 리워크로 기록 초기화 · 기기 기록 `profile.dfS` { s, w, rec } (`dfSGet` · `dfSUp`) · 탭 `df2` 이번 시즌 · `ds<n>` 지난 시즌 (`dfSTabs` · 아래 줄 `lbSubL` 은 옛 창 · 로비 둘 다) · 예전 `r2df2` 는 안 보임) · 개인 최고 기록 `profile.dfBeta` (예전 디펜스 `dfBest` · 리더보드 `r2def` 와 따로) · 도감 `profile.dfSeen` · 측정 방법 `docs/defense-scores.md`.

## 협동 디펜스 (R3.9~ · `// ═════════ 협동 디펜스 (CO`)
- 1단계 = 봇 동료 (지금) · 2단계 = 친구와 방 만들기 (온라인 · `docs/next.md`). 디펜스 엔진 (DF2) 위의 변형: `S.arc = { kind: 'defense', co: true, mate }` → `isDf()` · `S.cw.v2` 그대로 · `S.cw.co` 면 갈래.
- 설정 `CO` (FW 바로 위 · 전장 `CO.MAP` 1160² · `coMap()` 이면 `FW` · `tileXY` · `tileSize` 가 협동 배치) · 아래 = 나 · 위 = 동료 · **동료 지후도 같은 side (아군)** · 동료 로스터 칸 번호는 `TILES` 를 더한 15~29 (`u.coP` · SQUAD 줄에서 뺀다).
- 동료 로스터 · 토큰은 `c.co[1]` · **`coAs(1, fn)` 으로 `c.tok` · `c.ros` · `c.deck` … 를 바꿔 쓴다** (그동안 `c.coI = 1` · `df2Render` · 퀘스트 · 소리는 건너뜀) · 둘 다 돌 때 `coEach` · uid 로 찾을 때 `coRos` (`c.ros.find` 만 쓰면 동료 지후를 못 찾는다).
- 적: 길 위 거리 `u.coS` 로 위치를 직접 (`coMove` · 넉백 · 매혹 · 최면 · 도발 · 공포 무시 · 기절 · 빙결 · 잠금 · 감속은 통함) · 보스가 아닌 적 (준보스 포함) 은 `u.coN` (체력 비례 · `flatD` 감소 없음) · 보스는 디펜스 그대로 · `coStep` (df2Step 대신) · `coNext` · `coSpawn` · 패배 `CO.LOSE` (50).
- 웨이브 구성 `coPlan` · 체력 `coHp`: 그냥한철 `CO.HP` (200) × 웨이브 · 30% 빠른한철 (×0.75 · 이동속도 ×2) · 10웨이브부터 25마리마다 두꺼운한철 (×3) · 20웨이브부터 20마리마다 무작위 준보스 (×2 · 능력은 `df2Mut`) · 마릿수 `c.coTc` · `c.coMc` (보스 · 네크로 소환 제외) · 네크로맨서는 셋을 한 마리씩 (×0.5 · `coRaise`) · `CO.BOSS2` (50) 웨이브부터 보스 둘 · 수치는 `CO.FAST` · `THICK` · `MU` · `NEC`.
- 소환 비용 `df2SumCost` = `df2Cost` + 0.5 × 그 지후를 소환한 횟수 (`c.sc` · 나 · 동료 따로 · `CO_K` · 합체 · 10웨이브에도 안 줄어든다) · **비용을 보이거나 비교하는 곳은 `df2SumCost`**.
- 머리 위 업그레이드는 없음 (`df2UpTap` · `df2Field` · 영구 업그레이드는 「디펜스」) · **합체는 손으로**: 카드를 안 고른 채 내 지후를 누르고 (`coTap` · `c.mgU` · 머리 위 안내 `coPickDraw`) 같은 지후 · 같은 레벨을 누르면 `coFuse` (누른 쪽 자리 · 자동 합체 아님 · 고른 카드와 **같은** 지후가 있는 칸은 새로 소환 · **다른** 지후를 누르면 카드를 풀고 합체 고르기 `coMergeTap`) · 봇은 `coBot` 이 짝을 찾아 `coFuse` · 처치 보상 · 클리어 보상은 **둘 다** 받는다 (`coKill`).
- 방어 실패 (디펜스 · 협동): `cwEnd` → `dfFail` (2초 슬로우모션 `S.slowK` · `.df-fail`) → `cwEndGo` (phase `final` = 캔버스 그대로 · `cvEnd` 를 부르면 한철이 바닥에 눕는다) → 결과 화면 (`df2End` 에서 phase 정리).
- 보급 `CO_BUFF` (`coBuff` · `c.coB` 쌓임 · 아군 공격력 · 공속 · 이속은 `c.k` → `dfA` / `dfK`) · 기록 `profile.coBest` · 로비 `profile.coOn` (`coModeSet` · 다른 모드 고르면 끈다) → 매칭 창 `#coLobby` (`coOpen` · `coGo`) · HUD `#df2Base.co` (필드 게이지) · `#coMate` (왼쪽 가운데 · 화살표 `.com-t` 로 접기 · `localStorage rejhbt-co-mate`) · 보급 카드 `.co-drop` · 결과 `.coe`.
- ⚠️ 새 창 CSS 가 남색으로 바뀌면 테마 자동 변환 (`u2DarkRules` 의 `SKIP`) 에 걸린 것 → 선택자를 `SKIP` 에 더한다.

## 세계관 (서사를 쓸 때)
- 지후들이 사는 **지후왕국**. 국왕 **화염 지후 1호** · 오른팔 **물 지후**. 같은 종류도 1호 · 2호 … 여럿.
- 메인: 황사 지후의 「황사회주의」 지령으로 서쪽 마을 **화염 지후 314호** 반란 → 소탕군 지원자는 암살 · 쉴드 · 검 · 얼음 넷뿐.
- 연결: 왕궁 (근위대장 수호자 · 의원 주사 · 금고 티타늄 · 시계방 시계 · 천문대 별) · 블리자드 ↔ 태양 · 얼음 ↔ 블리자드 (펜팔) · 촉수 ↔ 죠스 · 라이플의 러시안룰렛 트라우마 · 포식이 남의 음식을 먹음 · 조커가 슬롯머신을 털었음.
- 디펜스 세계관: 한철 마을 · 한철 1호 · 친철파 (`DF2_STORY`).
- 지후마다 자세한 연결은 기록 파일의 「세계관 · 서사」와 각 지후 `story` 를 grep.

## 계정 · 서버
- 순위 중복 방지: `r2lb` · `r2def` · `r2tower` · `r2comp` 업로드는 `await lbBlocked()` 를 거친다 (로그인이 풀린 계정 `accLost` · 게스트 uid 바뀜 `profile.guestUid` · 게스트가 남의 등록 닉네임) · 규칙은 `guestNickOk` · 새 순위를 더하면 둘 다 붙인다.
- Firebase `jihoobattle` · 게스트는 익명 인증 · 기록 `r2_backups/<uid>` · 이 기기 `rejhbt.profile.v1`.
- **서버 저장은 한 줄** (R3.8 build 4): `r2_backups` 에 `rev` (이전 + 1) · `sid` (`sessions/<uid>`) · `led {dia, gold, pulls, own}` → 규칙이 낡은 창 · 기기의 저장을 거절 · 접속 때 **자리 먼저** (`claimSession`) → 읽기 (`syncAfterLogin`) · 갈라지면 늘 서버 (`bkStop` · 고르기 창 없음) · 저장은 `backupNow` 하나만 (`ACC.synced` 가 지금 계정일 때) · 서버에 새 칸을 더하면 규칙 `hasOnly` 도 · 다이아 · 골드는 불러올 때 `led` 값.
- **재화 · 지후 추첨은 `er('갈래')`** (계정 · 갈래 · 순번 `profile.rn` 으로 정해진다) — 새 상자 · 보상에 `Math.random` 을 쓰면 기록을 되돌려 다시 뽑을 수 있다 · 갈래는 출처마다 따로.
- **하루 처리는 `newDay(지난 날짜)`** (접속 · 서버 시각 뒤 · 날짜가 앞으로 갈 때만 · `!== todayKey()` 로 쓰지 않는다) · 켤 때 처리는 `dayOpen()`.
- 남이 만든 데이터 (리플레이 · 친선전 · 온라인) 는 `netClean` 을 거친다 · 가입 · 로그인 풀림: `finishSignUp` (닉네임 못 차지하면 계정 삭제) · `pendSign` (끊긴 가입 이어서) · `lostAsk`.
- **유저 프로필 창** (R3.10 build 3 · 랭킹 · 친구에서 누르면 · `u2UserInfo` · `upfVals` · 마크업은 `ui3Tpl` · `ui4Tpl` 의 `.upf`): 남의 보유 지후 랭크 · 유물 레벨 · 경쟁전 티어는 `r2pub/<uid>` (`pubPush` 가 `lbPush` · 서버 저장 뒤 바뀐 것만 · 내 것은 `pubMine` 으로 바로) · **규칙 게시 필요** (게시 전이면 `FB.noPub` · 창에는 「아직 보유 정보가 없다」).
- 프로필 「정보」 탭의 내 계정 정보: `pfAccRows` (ui3 · ui4 템플릿 `.u4-pfacc`) · **비밀번호는 저장하지도 보여 주지도 않는다** (상태 · 바꾸기만) · 복구 질문 기능은 만들지 않기로 함.
- **비밀번호 찾기** (R3.8 build 6): 로그인 화면 `pwForgot` → 연결해 둔 Google 로 들어와 새로 정함 · 연결이 없으면 운영자가 `node tools/pw-reset.js <UID|닉네임>` (임시 비밀번호 · 본인 확인 먼저 · 서비스 계정 키 필요 · **내가 실행하지 않는다**) · 가짜 이메일이라 재설정 메일은 없다.
- 감시: `node tools/audit.js` (읽기 전용 · `--hist` `--backup` `--replays` · 기준 `문서/jhbt-app/audit.json` · **기준 · 결과를 저장소에 넣지 않는다**) · 규칙 시험 `node tools/rules-test.js` (서비스 계정 키 필요).
- **`normProfile` 이 보는 데이터 (`ITEMS` · `FRAMES` · `MQ` · `RK5` …) 는 `let profile = loadProfile()` 보다 앞에** (뒤면 TDZ 로 안 켜진다).
- 프로필을 한 번 옮기는 변환은 플래그로 (`p.rk5` · `profile.artC` …). 프로필에 없는 필드를 쓰지 않는다 (예: `profile.games` 는 없다 → `wins + losses`).
- 매일 보상 · 날짜는 **`todayKey()` · `stDay()`** (한국 · 서버 시간) · `new Date()` 로 날짜를 만들지 않는다 (시간대를 바꿔 무료 모집을 무한으로 돈 유저가 있었다).
- 보상 · 소비 함수 맨 앞에 `alWhy('이유')` (활동 기록).
- 운영: `admins/<uid>` · 정지 `bans/<uid>` · 점검 `config/maintenance` · 로비 공지 `config/announce` · 띠 `config/bcast` · 운영 우편 `giftMail` (`giftOk`) · 개발자 도구 `#opModal` (`opOpen(탭)` · 새 운영 기능은 탭으로) · 욕설 `hasBad` (금지어를 늘리면 rules 의 `cleanName` 도).
- **테스터 (잠수함 · 개발자 아래 등급)** (만화 · 튜토리얼 없이 시작 · 룬 · 유물 · 이벤트 · 이벤트 모드도 처음부터 열림 = `DEV.ts || DEV.tsHint` · 랭크로 잠그는 기능을 새로 만들면 여기도) (`// ═════════ 잠수함 · 테스터` · `DEV.ts` · 문서 `testers/<uid>` · 운영자가 개발자 도구 「테스터」 탭에서 닉네임으로 지정 · 해제 → 그 유저가 다시 접속하면 `devCheck` 가 읽음): 모든 지후 해금 (`owned`) · 테스트 도구 `#tstOv` (`tstOpen` · 재화 추가 상한 `TST.MAX` · 지후 랭크 A ~ SSS · 개발자도 씀 · 설정 3곳 + 개발자 도구 「설정」 탭) · 칭호 `tester` (권한이 없어지면 `tstTitleDrop` · rules `tiOk` · `tlOk`) · **소식은 `tevents` (`tstTag()` · 운영자만 읽는다 · 규칙이 테스터의 `events` 쓰기를 막는다 · 개발자 화면만 `newsMerge` 로 합쳐 `[TESTER]`)** · ⚠️ 숨기기를 화면 코드로만 하면 예전 코드 (켜 둔 창 · 서비스 워커 · APK) 에는 다 보인다 → 숨길 데이터는 따로 저장해 규칙으로 막는다 (새로 소식을 쓰는 곳은 `postEvent` 를 거치거나 `tstTag()` 를 같이 · 디스코드에는 안 올림) · 접속 중 목록 `pres.ro` (`dev` · `tst` → 딱지 dev · TESTER · 규칙이 운영자 · 테스터만 허용) · 재화 금고는 운영자 · 테스터의 큰 증가를 핵 흔적으로 안 적는다 · **로그아웃하거나 새로 켜면 초기화** (켤 때는 `tsBoot` · 서버 기록과 맞춰진 뒤 · 같은 탭 새로고침은 빼고 = `sessionStorage rejhbt-tsw` · `tstWipe` · 닉네임 · 저장 순번만 남기고 새 프로필을 서버에 · 리더보드 문서 r2lb · r2def · r2tower · r2pub · r2df2 · r2co · r2picks · 이번 시즌 r2rank · r2comp · r2dfs 를 지움 · 운영자는 제외) · 개발자 도구 · 유저 추적 · 공지는 못 씀 · **규칙 게시 필요** (`testers` · `tevents` · `events` · `pres.ro` · `tiOk`).
- 소식 `events` (type 은 rules 의 목록에 있어야 한다 · `ban` 은 운영자만 · 모양과 문구는 `newsItem` · 새 종류는 rules · `newsItem` · CSS `.nwk-*` 를 같이 · 닉네임 없는 손님은 `guestPost`) · 접속 중 목록 `pres/<uid>` (닉네임 있는 사람) · 동접 수는 `pulse` (손님까지 · `nowQ`) · 리더보드 `r2lb` (필드는 rules `hasOnly` 에 있어야 한다 · 규칙 게시 전이면 `FB.noXx` 로 빼고 다시 올리는 패턴).
- 서버에 쓰는 기능은 실서버로 시험하지 않는다 → 코드 · 규칙만 맞추고 「실서버 미확인 · 규칙 게시 필요」를 알린다.
- `dlg` 가 다른 dlg 에 밀리면 `null` — 꼭 골라야 하는 창은 null 이면 다시 묻는다.

## PC판 (Electron · 2026-12-14)
- `desktop/` · 창이 **jihoobattle.kr 을 그대로 연다** (게임 파일을 넣지 않음 → 웹에 푸시하면 PC판도 바로 새 버전 · 업데이트마다 다시 만들 필요 없음) · `index.html` 은 PC판을 따로 모른다 (UA 끝 `JHBT-Desktop/<버전>` 만 붙여 둠 · 스팀 기능을 붙일 때 쓴다).
- `cd desktop` → `npm install` (처음 한 번) → `npm start` (켜 보기) · **설치 파일 `npm run dist`** (electron-builder NSIS · `desktop/dist/RE-JHBT-Setup-<버전>.exe` · 설치 창 · 바탕화면 · 시작 메뉴 바로가기 · 제거 프로그램 · 약 116MB) · 켤 때 게임 파일을 받는 동안 다운로드 창 `splash.html` (받은 양은 `debugger` 의 Network · 받아 둔 게 있으면 0.4초 안이라 안 뜬다) · 바깥 주소는 PC 브라우저로 · 구글 · 파이어베이스 로그인 창만 앱 안 새 창 · F11 전체 화면 · F5 새로고침 · 인터넷이 없으면 `offline.html`.
- ⚠️ **앱 이름에 「:」 금지** (저장 폴더를 못 만들어 말없이 꺼졌다) → `userData` 는 `%APPDATA%/RE-JHBT` 로 고정 · 시험 때 실서버를 막으려면 `JHBT.exe "--host-rules=MAP *.firebaseio.com 0.0.0.0, …"`.
- 스팀은 아직 (등록비 · 스팀 로그인 ↔ Firebase 연결 서버 함수 · 결제는 스팀 결제만 · `steamworks.js`).

## 안드로이드 앱 (APK)
- **2026-12-15 부터 TWA** (`twa/` · 설명 `twa/README.md`): 크롬이 jihoobattle.kr 을 주소창 없이 앱 화면으로 띄운다 → **웹에 푸시하면 앱도 바로 새 버전** (업데이트마다 APK 를 만들지 않는다 · 아이콘 · 이름 · 주소를 바꿀 때만 `twa/app/build.gradle` 의 `versionCode` +1 → `cd twa` → `JAVA_HOME=<JDK 21> ./gradlew.bat assembleRelease` → `twa/app/build/outputs/apk/release/app-release.apk` 약 0.5MB) · 패키지 · 서명 키는 예전 Capacitor 앱과 같다 (`app/android/keystore.properties` 를 읽는다 · 예전 APK 위에 덮어 설치) · 사이트의 `/.well-known/assetlinks.json` (서명 키 SHA-256 · `_config.yml` 의 `include`) 이 없거나 틀리면 위에 주소 막대가 보인다 · 게임 안 판정 `IS_TWA` (첫 화면 referrer `android-app://kr.jihoobattle.app` · `sessionStorage rejhbt-twa`) · TWA 는 웹 그대로라 구글 로그인 · 웹 푸시 · 서비스 워커가 된다 (`IS_APP` 은 거짓).
- **게임 안에서 APK 받기 (R4.7 build 2)**: 파일 `apk/jihoobattle-<번호>.apk` (사이트에 배포) · 상수 `APK` { V, URL, ASK = 이 번호보다 옛 앱에만 「새 앱」 창이 저절로 }  · 환경설정 아래 줄 `#sxApp` 와 메뉴 「앱 다운로드」 (안드로이드 웹 · 옛 앱) · 하루 한 번 권유 `appNag` · 옛 앱에는 `apkNag` 가 번호마다 한 번 · 앱이 첫 주소에 `?app=<versionCode>` 를 붙여 `APK_V` 로 안다 (6 까지는 0) · **새 APK 를 만들면**: `versionCode` +1 → 빌드 → `apk/` 에 새 번호 이름으로 (옛 파일은 지움) → `APK.V` · `URL` (`?vc=` 번호까지) → 푸시 · URL 의 `?vc=` 를 빼면 옛 서비스 워커가 APK 를 게임 페이지 사본으로 덮을 수 있다.
- **알림을 한 번 거절하면 다시 묻는 창은 못 띄운다** (안드로이드 · 크롬 규칙) → 앱이면 `pushAsk(true)` 가 `twaNotifSet` (「알림 설정 열기」 → `intent://notif#Intent;scheme=jhbt;package=kr.jihoobattle.app;end` → 앱의 `NotifSettingsActivity` 가 폰의 앱 알림 설정을 연다 · versionCode 5 부터) · 돌아오면 `visibilitychange` 에서 다시 확인해 `pushGranted`.
- 시작 화면은 `twa/.../GameActivity` (LauncherActivity 를 물려받아 `getDisplayMode` 만 바꿈 · 라이브러리의 manifest `DISPLAY_MODE immersive` 는 노치 처리가 기본값이라 가로 화면 위에 빈 띠가 생겼다 → sticky + `SHORT_EDGES` · versionCode 6).
- 아래는 예전 Capacitor 앱 (R3.0 build 2 · versionCode 3 에서 멈춤 · 다시 쓰지 않는다).
- **Capacitor 7** · `app/` (패키지 `kr.jihoobattle.app` · 바꿀 수 없음) · 게임 파일을 APK 안에 → 업데이트마다 새 APK.
- 만들기: `cd app` → `npm run sync` (`tools/app-sync.js`) → `cd android` → `JAVA_HOME=<JDK 21> ./gradlew.bat assembleRelease` → `app/android/app/build/outputs/apk/release/app-release.apk`.
- **새 APK 마다 `app/android/app/build.gradle` 의 `versionCode` +1 · `versionName` = 게임 버전.**
- 도구 (저장소 밖): JDK 21 `C:/Users/User/AppData/Local/jhbt-android/jdk` · SDK 35 `…/jhbt-android/sdk`.
- **서명 키** `C:/Users/User/Documents/jhbt-app/jhbt-release.jks` + `keystore.properties` (git 에 안 올림 · **잃어버리면 업데이트를 못 낸다**).
- 게임 안 `IS_APP`: 서비스 워커 없음 · 새 버전 확인은 `APP_SITE` 와 비교 · 구글 로그인 막음.
- 로컬 파일 (아이콘 · 효과음 · 유물 그림 …) 을 더하면 `python tools/sw_assets.py` 로 오프라인 CORE 를 다시 만들고 `sw.js` 의 `CACHE` 끝 숫자를 올린다.

## 코드 리뷰 · 리팩터링 (`tools/review/` README)
- **동작을 바꾸지 않는 정리만**: 고치기 전 고정 시드 전투 120판 (`tools/tierlist/run.js`) 저장 → 정리 → 같은 결과 (`cmp`) + 첫 로딩 · 벤치 · `comment-check.py`.
- `survey.py` (안 쓰는 함수 · CSS) · `css-prune.py [--dry]` · `toc.py` (맨 위 목차 · 큰 구간에는 `// ═════════ 제목` 머리말).
- 이름을 조립해 쓰는 CSS (`r-<등급>` · `tier-<티어>` · `g1` 등) 는 안 쓰는 것처럼 보여도 지우지 않는다.

## ⚠️ 작업하다 겪은 함정 (꼭 읽기)
- **`index.html` 은 줄바꿈이 섞여 있다 (CRLF · LF).** 파이썬은 `open(P, encoding='utf-8', newline='')` 로 읽고 쓴다 (안 그러면 diff 2만 줄). **Edit 도구도 줄바꿈을 한쪽으로 바꾼다** → `index.html` 은 파이썬 치환으로만.
- **치환 스크립트 패턴**: `r(old, new, cnt=1)` 목록 → `s.count(old) == cnt` 를 모두 확인한 뒤에만 쓴다 (하나라도 틀리면 아무것도 안 쓰고 멈춤) · 여러 줄 old 는 `\r\n` 으로 한 번 더 · 치환은 순서대로라 **같은 줄을 바꾸는 치환은 하나로 합친다**.
- **찾는 문자열이 주석 · 도감 · 패치노트에도 있으면 개수가 2 이상** (예: 「최대 체력 80%」가 코드 주석과 `CHAR_INFO` 에 둘) → 미리 `grep -n` 으로 어디 있는지 보고 cnt 를 맞춘다.
- **새 전역 이름은 먼저 grep** (`const DD_RED` 를 만들었다가 이미 있는 색 상수와 겹쳐 스크립트 전체가 죽었다 · `node --check` 가 잡는다).
- **해시 · 비트 연산 결과로 배열을 고를 때 `>>> 0`** (`^` · `|` 는 음수를 만든다 → `L[-n]` = undefined → 기본값으로 빠진다 · 오늘의 픽업이 날에 따라 화염 지후로 나온 버그).
- **bash heredoc 함정**: 따옴표 · `\n` · 백틱이 많은 긴 파이썬은 깨진다 → **긴 스크립트는 Write 로 scratchpad 에 `.py` 로 쓰고 실행** · JS / CSS 덩어리도 따로 파일로 쓰고 스크립트가 읽어 넣는다.
- **`sleep` 을 앞에 붙인 명령은 막힌다** → `run_in_background` 나 조건 반복.
- 스크립트 문법 검사는 큰 `<script>` 를 정규식으로 뽑아 scratchpad 에 쓰고 `node --check` (여러 스크립트가 있다 · 가장 큰 것이 게임).
- `CHARS` 의 한 지후 정의는 여러 줄 → `awk` 로 다음 `^  id: { name:` 줄 전까지 본다 · 지후 id 는 이름과 다르다 (회오리 `whirl` · 부루스타 `burner` · 냉각 `frostj` · 마탄 `magic` · 더블딜러 `dealer` · 낚시 `fisher`) → `grep "name: '회오리 지후'"` 로 찾는다.
- 숫자 하나를 바꿀 때 같은 값이 쓰인 곳 (설명 · 도감 · 랭크 S 설명 · 표시 카드 · 다른 상수가 그 값을 비율로 쓰는 곳) 을 같이 찾는다 (예: `MX.T` 는 필살기 회복 비율에도 쓰인다).
- 커밋에 시험용 PNG · 임시 JSON 이 섞이지 않게 `git status` 확인.

## 토큰 아끼기 (작업 방식)
- **작업 하나 = 세션 하나.** 주제가 바뀌면 새 세션 · 남은 일은 `docs/next.md` 에 적고 다음 세션은 그것부터 읽는다.
- **`index.html` 을 통째로 읽지 않는다** (4MB): `grep -n "^function 이름\|^const 이름"` → 필요한 줄만 `sed -n 'a,bp' | cut -c1-600` · 긴 한 줄은 `grep -o ".\{0,80\}찾는말.\{0,120\}"` · **`cut -c` 로 자른다** (긴 줄이 많다) · 여러 곳은 한 번에 · 개수만이면 `grep -c` / `s.count`.
- 스크린샷은 꼭 필요할 때만 (한 장에 1,000~2,000 토큰).
- 요청이 여러 갈래면 패치 스크립트도 갈래별로 (실패 범위를 줄인다) · 체크리스트는 단계마다 바로 체크.
- UI 리디자인: 작은 것은 레퍼런스 → 코드 → 스크린샷 · 큰 것만 디자인 캔버스 (1280×720 · 한 장만).

## 작업별 가이드 (루틴 · 팁)

### 1. 신규 지후 만들기
**루틴**
1. 사용자가 준 것 (이름 · 등급 · 수치 · 능력 · 초상화) 과 안 준 것을 나눈다 → 안 준 것 (역할군 · 사거리 · 이동속도 · 토큰 · 디펜스 토큰 · 랭크 S · 필살기 · 룬 과목 · 특수전용 · 컬렉션) 은 **비슷한 지후를 grep 해서 맞춰 정하고** 대답에 적는다.
2. 초상화: 흰 배경 256 PNG → base64 를 `PORTRAITS` 에 (파이썬으로 · 줄이 길다) → `pic-split.py` → `sw_assets.py` → `sig-color.py` 로 `SIG_C` → 확인표를 눈으로 본다. 변신 · 스킬 그림이 따로 있으면 `portraitSkill` 등 · `A.portrait(u, src)` 로 바꾼다.
3. `CHARS` 끝에 정의 (비슷한 지후 하나를 통째로 읽고 모양을 따른다) · 도우미 함수는 `reapFx` 앞 도우미 칸 · 상수는 `const XX = { … }` 한 줄로 모아 둔다 (밸런스 때 한 곳만 고치게).
4. `passive` · `skill.desc` (쉽게 · 한두 문장) · `CHAR_INFO[id]` (자세한 숫자) · `story` · 랭크 S `enh6` 설명 · 필살기 `ULT` 가 있으면 그 칸.
5. 체크리스트 (위 「신규 지후 체크리스트」) 의 표들: `STATUS` · `FX_OF` · `BUFF_SRC` · `FIRE_T` · `ICE_T` · `COLS` · `ADJ_BUFF` · 배치 기록 필드 (`packPlace` · `canFuse`) · 변신 지후 숨김 · `TOK_COST` / `tok` · `DF2_TOK`.
6. 검사: 주석 · 문법 → 헤드리스 전투 (새 지후를 반드시 넣은 판 수십 판 · Lv1 · Lv5 · 랭크 S · SSS) → 디펜스 1판 (디펜스에서 깨지는 지후가 많다) → `?bench=50&ids=<새 지후>` 프레임 → 이펙트는 스크린샷 1장.
7. 패치노트 tag `new` → 신규 지후 인포그래픽 (`notes2json --new` · `make.py` `NAMES` · `infographics/portraits.json`).

**팁**
- 능력은 기존 훅 (`onHit` · `tick` · `onUnitDeath` …) 으로 거의 다 된다 → 비슷한 능력의 지후를 먼저 찾아 그 방식을 따른다 (새 엔진 코드는 마지막 수단).
- 스킬 타이밍 · 지속은 `A.later` (전투 시간) · 남은 시간은 `S.time` 기준 (`u.xxT = S.time + 5` 처럼) · `setTimeout` 은 연출에만.
- 판정 · 대상 고르기 무작위는 `rng()` · 연출만 `Math.random`.
- 머리 위 숫자 · 게이지는 `gauge(u)` 또는 캔버스 머리 위 글씨 · DOM 을 붙이면 50기에서 느려진다.
- 쓰러짐 · 부활 · 변신이 있으면 성뿌수기 · 디펜스의 `cwPurge` (2.5초 뒤 치움) · `df2Reborn` (웨이브마다 새로 태어남) 에서 깨지지 않는지 본다.
- 즉사 · 체력 비례는 `instaKill` · `pctD` 로만 (성 · 디펜스 · 보스 규칙이 거기 들어 있다).
- 정한 것 (토큰 · 역할군 · 랭크 S …) 은 「정한 것」 목록으로 따로 알린다 — 사용자가 고쳐 달라고 하기 쉽다.

### 2. 밸런스 패치
**⚠️ 사용자가 불러 주는 「이전 값」은 참고만 하고 믿지 않는다** (사용자 · 2026-11-30): 기억이 틀렸거나 다른 랭크의 수치일 수 있다 → 늘 코드의 현재 값을 확인 · 새 값 (「→ 뒤」) 을 적용하고 패치노트의 이전 값은 **코드 기준** · 다른 곳은 대답에 알린다 · 이전 값이 랭크가 반영된 수치와 맞아 새 값도 어느 랭크 기준인지 갈리면 (또는 「~만큼 올려」 같은 상대 변경이라 결과가 달라지면) 어느 기준인지 알리거나 묻는다.
**루틴**
1. 지후 이름 → id 찾기 (`grep "name: '회오리 지후'"` · id 가 이름과 다르다).
2. 지후마다 `CHARS` 정의 (여러 줄) + 그 지후 도우미 함수 + 상수 객체 (`FK` · `VC` · `DK` · `MX` …) + `CHAR_INFO` 줄 + 랭크 S `enh6` 설명 + `TOK_COST` / `DF2_TOK` 을 모아 본다.
3. 바꿀 값마다 **코드 · 설명 (`passive` · `skill.desc`) · 도감 (`CHAR_INFO`) · 랭크 S 설명 · 팁** 을 한 번에 고치는 치환 목록을 만든다 (주석 `/* R3.x: 이전 → 이후 */` 를 남긴다).
4. 패치 스크립트 하나로 적용 (cnt 확인) → 주석 · 문법 → 바뀐 지후를 넣은 헤드리스 전투 100판 이상.
5. 패치노트: **변경 하나 = 항목 하나** (체력 · 공격력을 한 줄에 몰지 않는다 · 타일이 하나씩 나온다) · 방향은 플레이어 기준 (적 체력 증가는 adjust) · 숫자는 `<b>이전 → 이후</b>`.
6. 인포그래픽 밸런스 타일 확인 (넘치는 문구는 짧게).

**팁**
- 「토큰 수는 일반전 기준」 · 디펜스 토큰은 `DF2_TOK` 로 따로.
- 토큰은 `CHARS[id].tok` 가 `TOK_COST` 보다 먼저 → 둘 중 어디 있는지 보고 고친다.
- 같은 숫자가 다른 계산에도 쓰이는지 본다 (`MX.T` 가 필살기 회복 비율에도 · 변신 지후 (`phoenix2`) 는 따로 정의라 원래 지후를 고쳐도 안 바뀐다).
- 「~% 상승」 은 +x% (×(1+x)) 로 읽고 · 애매하면 정해서 알린다 (예: 「200% 상승」 → ×3).
- 이미 그렇게 동작하는 요청 (예: 농부 밭 공유) 은 고치지 말고 「이미 그렇다」고 알리고 패치노트에도 넣지 않는다.
- 리워크와 수치 조정이 섞이면 리워크는 나눈 세션 · 수치는 메인 (「큰 작업 나누기」) · 같은 `CHARS` 줄을 둘 다 고치면 충돌한다.
- 메커니즘을 바꾼 뒤의 티어표는 다시 재야 맞다 (예전 `TIER_SC` 는 참고만).

### 3. 버그 고치기
**루틴**
1. **먼저 재현** — 증상의 화면 글자 · 이름으로 grep → 그 값을 만드는 함수를 거꾸로 따라간다 (예: 「오늘의 픽업」 템플릿 → `u4.pu` → `puToday`).
2. 원인을 한 줄로 말할 수 있을 때까지 읽는다 (추측으로 고치지 않는다) · 헤드리스에서 함수 값을 직접 찍어 본다 (`__rejhbt` 에 시험 함수를 더해서).
3. 고친다 · 같은 패턴이 다른 곳에도 있는지 grep (예: 다른 해시 · 다른 `S.lives === 1` 판정).
4. 재현 방법으로 고쳐졌는지 확인 → 다른 모드 (일반전 · 디펜스 · 친선전 · 리플레이) 에 영향이 없는지 → 주석 · 문법 · 헤드리스 전투.
5. 패치노트 tag `fix` · 「버그 수정」 칸 (증상만 짧게).

**자주 나온 원인**
- 모드마다 다른 규칙 (디펜스는 라이프 1 로 시작 → 「목숨 1개」 조건이 늘 참 · 디펜스 지후는 웨이브마다 다시 태어남 · 성뿌수기는 쓰러진 유닛을 치움).
- 비트 연산 음수 (`>>> 0`) · `undefined` 로 빠져 기본값 (화염 지후 · `fire`) 이 나오면 대개 고르기 실패.
- 줄 중간 `//` 로 코드가 사라짐 (오류 없이 기능만 없어짐) → `comment-check.py`.
- 변신 · 초상화가 다른 타이머에 덮임 (듀얼리스트: 베기 그림이 스킬 그림을 0.8초 뒤 되돌림) → 상태 시각 (`u.xxT`) 을 두고 우선순위를 정한다.
- 배속 · 느린 기기: 루프가 한 프레임에 최대 4스텝 → 높은 배속은 실제로 안 나온다.
- 서버 기능이 「안 된다」 → 대부분 규칙 게시 전 (`permission-denied` · `FB.noXx`).
- 프로필 필드가 없는데 쓴 것 (`profile.games` 없음) · TDZ (`normProfile` 데이터 순서).

### 4. 게임 UI 고치기
- **어느 UI 인지 먼저**: 로비 ui4 (`ui4Tpl` 템플릿 + `u3Vals` → `u4Extra` 값 · `<sc-if>` · `<sc-for>` · `{{ }}`) · 예전 ui3 (`?ui4=0`) · `#ui2` 밖 창 (설정 · 업데이트 안내 · 계정 · 결과 · 리더보드 옛 창 `#lbTabs`) · 전투 화면 (`#screen-battle` · h4 · `#ubar` · 디펜스 `#df2Hud`). 같은 기능이 두 군데 있는 일이 많다 (리더보드 탭 · 픽업 카드) → 둘 다 고친다.
- **디자인 (ui4)**: 화이트 · 그레이 · 블랙 미니멀 · **각진 모서리 2~4px** (사용자가 좋아함) · 굵은 검정 테두리 · 강조 주황 `#f04a14` · 글꼴 Do Hyeon (한글 제목 `u4-dh`) · Chakra Petch (영문 · 숫자 `u4-cp`) · 작은 영문 머리말 (`UPDATE` · `SQUAD` 같은 letter-spacing) · 반투명 블러 · 큰 그림자 · 둥근 알약 모양은 옛 디자인.
- CSS 는 `--u4-*` 변수와 `u4-` 클래스 · **인라인 색 금지** · `#ui2` 밖은 변수가 없으니 색을 CSS 에 직접 쓰고 다크 (`body.u4-dark`) 를 같이 · 예전 규칙을 덮을 때는 id 선택자로 (`#updateOverlay .update-card …`).
- 로비 갱신은 `u2Render()` (1초마다도 돈다 · 무거운 계산을 넣지 않는다) · iPad 스크롤은 `UI2.busy` 로 터치 중 쉰다.
- **전투 화면 위 DOM**: 3D 전장 바닥에 가려질 수 있다 → 머리 위에 · `#screen-battle` 안에 넣어 전투가 끝나면 같이 숨게 · 위치는 프레임마다 `translate` 만 · 반투명 opacity 금지 (폰 깜빡임) · 클릭은 `elementFromPoint` 로 확인.
- 글은 짧게 (규칙 9) · 버튼 · 탭 이름 1~4글자 · 영문 보조 라벨은 기존 표 (`EN = { cp: 'CP' … }`) 에 더한다.
- 모바일 · 좁은 화면: 세로 스크롤 칸은 `.u2-scroll` (자식 `flex-shrink:0`) · 탭이 늘면 가로로 넘치는지 확인.
- 확인: 스크린샷 1장 (1280×720) · 다크 · 모바일은 바뀐 곳에 영향이 있을 때만 · 큰 리디자인만 디자인 캔버스.

### 5. 신캐 리뷰 (유저 시선 · 사용자가 「신캐 리뷰」 · 「밸런스 분석」을 부탁할 때 · 자주 씀)
- **역할**: 나는 지후배틀을 매일 적극적으로 플레이하는 유저다. 유저라서 정밀한 코드나 승률은 모른다 → **평범한 유저의 시선**에서 밸런스 패치 · 신규 지후 전망 · 메타 합류 여부를 여러 시선과 관점 (랭커 · 라이트 유저 · 덱 빌더 · 디펜스 유저 · 과금 / 무과금 · 뉴비) 으로 분석한다.
- **재료는 유저가 볼 수 있는 것만**: 패치노트 · 인게임 설명 (`passive` · `skill.desc` · `CHAR_INFO`) · 등급 · 토큰 · 사거리 · 티어표 (공개된 것). 시뮬 승률 · 코드 수치 · 내부 사정은 쓰지 않는다 (「체감상」 · 「설명대로라면」 말투).
- **구성**: 한 줄 총평 → 신규 지후마다 (첫인상 · 강점 · 약점 · 카운터 · 어울리는 덱 · 메타 합류 예상 ★5 · 뽑을 가치) → 밸런스 패치 (상향 · 하향 · 리워크마다 체감 · 승자와 패자) → 메타 전망 (떠오를 덱 · 지는 덱 · 디펜스 · 협동) → 유저로서 걱정되는 점 · 바라는 점. 대화체지만 근거를 댄다 · 과장 · 칭찬 일변도 금지.
- 답만 쓰고 끝 (코드 · 커밋 없음). 공유할 만하면 아티팩트로 만들지 한 줄로 묻는다.

## 미뤄 둔 일
- 길드는 아직 만들지 않았다 (만들 때: 생성 ●20,000 · 탈퇴 뒤 24시간 재가입 · 최대 5명 · 길드마스터 / 부길드마스터 · 폭파 · 길드 랭킹은 길드원 전투력 합). 전투력 · 리더보드 cp 는 `docs/CLAUDE-history.md` 「R2.21」.
- 「build 는 배포 때만 올리기 · 맘에 안 드는 것은 `docs/next.md` 에 쌓기」 규칙은 사용자가 보류 중.
- 딸깍 패치기 모바일 (보류 · 2026-11-26): 같은 와이파이 (0.0.0.0 + 주소 토큰 비밀번호) 또는 Tailscale · 좁은 화면 한 줄 레이아웃 · PC 가 켜져 있어야 한다.
- 새 디펜스 최고 기록을 리더보드 (`r2def`) 에 올릴지 (지금은 예전 디펜스 기록만 · 정식 전환 때 따로 둠).

## 최근 변경 (R4.16 · 2027-01-02 · build 2 ~ 9) · 탄환 지후 · 온라인 멈춤 · 시험유저 · 밸런스 · 폰 배치 화면
- **폰 배치 화면은 평면** (build 9 · 사용자 · `DP` · `dpOn()` · `#field.dp`): 내 진영만 크게, 위아래로 밀면 적 진영과 내 진영을 바로 오간다 (가운데에서 멈추지 않는다) · 카드를 고르면 내 진영으로 · 튜토리얼, 디펜스, 경매는 예전 카메라 · **칸 그림 (`.tile::before`) 은 눌리는 자리와 똑같아야 한다** (눕힌 화면에서는 지후 키 때문에 그림을 위로 옮겨 둔 것이라, 평면에서 그대로 두면 누른 것보다 한 칸 위에 놓인다) · 시험 `node tools/aitest/dp-test.js <ph|sm|tab>`.
- **폰 카메라 자동 / 수동** (`camToggle` · `MC` · 전투 중 왼쪽 아래 버튼 `.cmt`): 수동이면 끌기와 두 손가락 확대만 (자동 카메라 `25-cam.js` 는 `MC` 를 목표로 삼는다).
- **친선전 필살기는 누를 때 쓴다** (`nu…` · `nuOn()` · 온라인 일반전은 그대로 자동): 누른 쪽이 `nu` 를 보내고 두 화면이 같은 전투 시각 (약 0.5초 뒤) 에 함께 쓴다 → 전투 중 온라인 입력을 새로 만들 때는 이 길을 쓴다 (받은 순간 바로 쓰면 판이 갈린다) · 상대 확인이 늦으면 `nuHold` 가 잠깐 기다린다 · 시험 `node tools/aitest/fult-test.js <even|lag|skew>`.
- **친구가 아니어도 친선전 신청** (채팅 프로필 카드 · 거절하면 10분 동안 조용히 · `firestore.rules` `matches`) · **윷놀이 친선전** (방 규칙 `yt` · 원본 `tools/newyear/src/65-yutfriend.js` · 보상 없음 · 차례 40초 · 시험 `ytf-test.js <pc|ph|sm> <사진 폴더> [play|leave]`).
- **샌드박스는 개발자 전용** (`#sbO` · `SB` · `sbDraw` · `sbAct`): 팀마다 1 ~ 15기, 라이프 1 ~ 5 (`sbNext`), 필살기 바로 / 쿨타임 / 끄기 (`sbUlt`), 지후마다 랭크 (`newMatch({ enh })`) · 시험 `sb-test.js <pc|ph|sm>`.
- **탄환 지후 [탄환 구멍]** (build 8 · 사용자 · 설계 `docs/superpowers/specs/2027-01-02-bullet-hole-design.md` · 연출과 확정 값 `docs/battle-fx/README.md` 「탄환 지후」): 필살기가 경기 중에 열린다 (`ultLk(u)` = 아직 잠김 · 배치 기록 `bh` 1 처치한 기록 2 열림) → 필살기를 쓸 수 있는지 보는 새 코드는 쿨타임만 보지 말고 `ultOk` 를 거친다 · 컷신은 인물을 원본 그림 그대로, 프레임을 일부러 낮추는 연출 금지 (퇴짜).
- **갓지후는 Lv5 (트루폼) 에서만 공중 유닛** (build 4 · 사용자 · `trueForm` 의 `air: true`): 공중인지는 `CHARS[id].air` 가 아니라 `u.def.air` · `u.dfFly` 로 본다 · **예약 너프** (build 7 · 사용자): 레벨업 (디펜스 [레벨]당 5%) 과 소울스틸러 (10웨이브마다 영혼 절반 · `ssHalf`) 의 디펜스 · 협동 너프는 디펜스 시즌 7 (2027-01-13 0시) 부터 저절로 걸린다 · 판정은 `dfNf()` 하나 (`DF_NF_S` · 판을 시작할 때 `S.cw.dn` 에 정해져 하던 판은 안 바뀐다) · 시즌 7 이 지나면 설명 글의 「시즌 7부터」를 지운다.
- **시험유저** (build 3 · 사용자 · `TRL` · `config/trial` · 운영자가 직접 지정 · 「테스터」 와 다르다): AI · 매크로로 하는 계정은 막지 않고 (동접이 된다) 모든 순위표에서 맨 아래로 내리고 순위를 가린다 → 순위표를 새로 만들면 `trlSink(rows)` 로 내리고 번호는 `trlOn(uid) ? '-'` · 순위로 주는 보상은 `trlOn` 을 빼고 세며 `TRL.ready` 를 기다린다 · 자동화 브라우저 표시 (`webdriver`) 는 AI 라고 밝힌 계정도 안 걸려서 판정에 쓰지 않는다 · 시험 `node tools/aitest/trial-test.js <1280x720|412x915>` · **규칙 게시 필요**.
- **온라인 전투는 그리기가 쉬어도 계산이 이어져야 한다** (`netBgStep` · `loopAt`): 창이 가려지면 브라우저가 `requestAnimationFrame` 을 멈춰 상대가 라운드 결과를 끝없이 기다렸다 → 전투를 진행시키는 것을 `loop` 안에만 두지 않는다.
- **라운드가 끝나면 손님은 방장의 배치 기록을 받는다** (`packPlace` → `placeKeep`): 거기 없는 칸은 내 화면의 것을 남긴다 · `packPlace` 에 칸을 더하면 `PL_K` 에도.
- 두 진영을 차례로 도는 전투 코드에 `rng()` 가 있으면 `ME()` · `S.artSide` 부터가 아니라 늘 `a` → `e` 순서로 (손님 화면만 순서가 뒤집혀 결과가 갈렸다 · 전기장판).

## 최근 변경 (R4.15 · 2027-01-02 · 잠수함) · 개발자 전용 이상 지후
- **전투 코드를 잠수함으로 바꾸면 `netB()` 의 꼬리 글자를 바꾼다**: 온라인과 친선전은 이 글자가 같은 화면끼리만 붙는다 (build 가 그대로라 옛 화면과 판이 어긋나는 것을 막는다 · build 를 올리면 꼬리는 지워도 된다).
- **개발자 전용 지후** (`DEV_CH` · `isDevCh` · 정의에 `dev: true` 와 열거되지 않게): 운영자 계정에만 보이고 덱에 넣을 수 있다 · 모집, 상점, 봇 덱, 도감, 홍보 사이트, 티어표에 나오지 않는다 · 랭크는 A 부터 · 빛나는 전설조각도 쓸 수 있고 (사용자) 전용 조각은 개발자 도구 「설정」 탭과 테스트 도구에서만 (`tstShard`) · 빛나는 조각 종류는 `GLOW_OF[등급]` 이 아니라 `glowOf(id)` 로 읽는다 · 지후 목록을 새로 그리는 화면은 `Object.keys(CHARS)` 가 아니라 `chKeys()` · 직접 해 보기 `index.html?ai=1&play=1&dch=1`.
- **이상 지후** (`yisang` · 림버스컴퍼니 팬메이드 · 사용자 확정): 무기는 올블랙, 빛은 파랑 (금색, 보라색 퇴짜) · 설계 `docs/superpowers/specs/2027-01-02-yisang-design.md` · 연출 `docs/battle-fx/README.md` 「이상 지후」 · 수치는 `YSG`, 무기 표는 `YSW` 에 모아 두었다 · 해금과 이월 대행은 배치 기록 `yg` 로 경기 내내 남는다 · 이름과 대사는 원작에서 왔으니 다듬지 않는다 · 원본 그림과 음원은 쓰지 않는다.

## 최근 변경 (R4.15 · 2027-01-01 · build 3) · 전투 연출 새 디자인 (KX)
- **`index.html` 의 `// kx-begin` ~ `// kx-end` 와 `/* kx-css-begin */` ~ `end` 는 직접 고치지 않는다** → 원본 `tools/battlefx/src/` 를 고치고 `python tools/battlefx/build.py` · 설명과 확정 값 `docs/battle-fx/README.md` · 한 화면에서 골라 보는 시험장 `node tools/battlefx/lab.js` (http://localhost:8792).
- **사용자 확정**: 평소 전장은 밝게, 내 스킬과 필살기 동안만 어둡게 (필살기 82% · 스킬은 바닥만) · 새 글꼴, HUD 불길, 검은 전장은 「중국겜 냄새」로 퇴짜 · 컷인 외곽은 흐물흐물 · 잉크는 1초 안에 마른다 · **「살짝 줄여」 는 5% 안팎** (15~40% 깎았다가 「왜 구려졌냐」).
- **예전 연출 (`BSET.ofx` · 전투 설정) 로 돌아갈 수 있어야 한다** → `UFX` · `bfx…` · `HF` 의 그리기 코드를 지우지 않는다 · 전투 화면을 고치면 켠 모습과 끈 모습을 둘 다 본다 (판정은 `kxFit()` · `KX.on`) · 저전력 모드, 움직임 줄이기에서도 저절로 예전 연출이다.
- 연출은 `rng()` 와 전투 계산을 건드리지 않는다 (`node tools/engine/measure.js --only hash` 가 그대로여야 한다) · 온라인, 관전, 디펜스는 전투를 멈추지 않는다 (`kxStop` 이 거른다) · 컷인은 봇전의 내 필살기만.
- **일반공격 · 카메라 (build 5 · 사용자)**: 일반공격에는 피를 쓰지 않고 적당한 임팩트만 (99% 비중 · 난잡하거나 눈 아프면 안 된다) · 죽을 때 피는 거의 안 보이게 (`KX_BL` 0.06) · 큰 칼날은 진짜 큰 한 방에만 (`kxFinal` 의 세기 셋 · 소환체의 마지막 한 방은 칼날 없음) · 자동 카메라는 `25-cam.js` (싸움을 따라가되 모두 화면 안에 · 디펜스, 경매, 튜토리얼, AUTO 를 끈 판에서는 쉰다).
- 움직임을 영상으로 뽑을 때는 `tools/aitest/rec.js` (가짜 시계 · 한 프레임도 안 빠진다) · 다른 판과 견줄 때는 `JHBT_PAGE=<다른 index.html>`.

## 최근 변경 (R4.15 · 2027-01-01 · build 1~3) · 축복 · 성장 · 슬롯머신 리워크 · 밸런스
- **공중 유닛 (`dfFly`) 은 떠 있게 그려지니 쏘는 연출도 그 높이로** (build 3 · 그리기만): 높이는 `flyH(u)` · 투사체 `shAir` · 관통탄 `ln.air` + `airAt` · 빛줄기는 `FXC.beams` 에 직접 넣지 말고 `fxBeam({ … }, 대상)` · 캔버스 이펙트는 `up: flyH(t)` · `ufWp(x, y, 14, 높이)` · DOM 은 `airPt` · 시험 `node tools/aitest/air-test.js <pc|ph|flat>`.
- **역할군별 레벨업 곡선** (build 3 · 사용자가 방향을 정하고 값은 시뮬로 골랐다 · `docs/levelcurve/README.md`): 체력을 곱하기로 올리면 높은 레벨일수록 카드 한 장의 이득이 커져 몰아주기가 답이 된다 → 딜러 · 어쌔신 체력은 더하기 · 딜러로 찍어 누르는 덱의 힘은 레벨업이 아니라 **Lv1 딜러 물량**에서 나온다 (곡선으로는 안 바뀐다 · 더 막으려면 상위 딜러의 토큰 · 수치) · 곡선을 바꾸면 `node tools/levelcurve/role.js` 로 견주고 `tools/levelcurve/test.js curve` 의 값도 같이.
- **성장 지후 [양분]** (`GRW` · `grw…` · 상태 `nutri`): 레벨 올리기는 `grwFeed`, 영구 소멸은 `grwGone` 하나로 · 소멸은 쓰러진 것으로 치지 않는다 (`u.grDone`) · 스킬로 준 것은 성장 지후가 쓰러지면 불발, 필살기로 준 것은 남는다 · 받을 수 있는 지후는 `grwPick` (자신 · 소환체 · 최고 레벨 · 이미 받은 지후 제외).
- **슬롯머신 [잭팟] 변신**은 배치 기록 (디펜스는 로스터) 의 `jp` 로 경기 내내 남고 전투 중에는 `u.slJ` · 일반전에 「그 자리에서 승리」는 없다 · **디펜스 · 협동은 리워크 전 규칙** (사용자 · 777 = 모든 적 전멸, 변신 · 토큰 없음) · 합체 · 친선전 · 다시보기까지 `jp` 가 따라간다.
- **갓지후는 카드로 겹칠 수 없다** (`stackable` · 사용자): 전장 합체와 이벤트 · [양분] 같은 특수한 경우만 · 디펜스는 업그레이드가 유일한 길이라 그대로 · 변신 정의에 `lvHp1` 이면 체력이 Lv1 그대로다 (`lvStatHp` · `lvShift` 둘 다 본다).
- **사신 [망령] · 부활 [선한 영혼] 은 라운드를 넘어 남는다** (build 2 · 날아오는 중인 것까지): 사신은 배치 기록 `sp` (`rprSave`), 부활은 `rv` 에 글자로 (`rvEnc` · `rvDec`) · 소환되거나 되살아난 지후는 남길 칸이 없다 (`kpRow` 가 null) · 사신은 8개 (사용자 · 12 → 8) · 봇끼리는 놓은 판 넷 중 하나꼴로 4라운드쯤 강림한다.
- **필살기는 `ULT` 에 `now` 를 달지 않는다** (사용자 · 시작하자마자 쓰는 필살기 없음).
- 콤보가 끊기면 걸리는 [기절] 은 스스로 치르는 대가라 `u.st.stun` 에 바로 넣는다 (면역이어도 걸린다 · `A.status` 로 바꾸지 않는다).
- 티어표 (R4.12) 는 이 패치 전에 잰 것 · 리눅스에서 `ai.js` 는 `CHROME=<--no-sandbox 를 붙인 래퍼>` 로 돌린다.

## R4.14 에서 정한 규칙 (계속 지킨다 · 2026-12-31) · 신년 이벤트 · 경매 모드 공개
- **신년 대잔치** (2027-01-01 0시 ~ 01-15 · 상점은 01-18 까지 · 서버 시각으로 저절로 여닫힌다 · 설계 `docs/superpowers/specs/2026-12-31-newyear-event-design.md`): **`index.html` 의 `ny-begin` ~ `ny-end` 와 `ny-css-…` 는 직접 고치지 않는다** → 원본 `tools/newyear/src/` (윷 규칙 10 · AI 20 · 달 규칙 30 · 상태와 보상 40 · 창 50 · 윷놀이 60 · 달 70 · 랭킹 80 · `ny.css`) 을 고치고 `python tools/newyear/build.py` · 급히 닫을 때는 `NY.yut` · `NY.moon` 을 0 (그 놀이만 닫힌다).
- **열기 전에는 미리 보기** (사용자 · `nySoon()`): 들어가는 길과 화면은 보이고 놀이 · 상점 · 상자는 타이머로 잠긴다 · 그동안 `ny()` 는 빈 기록 하나를 돌려줄 뿐 프로필에 아무것도 남기지 않는다 → 새 버튼은 `nyLock()` · 켜져 있는지는 `nyShown()` (보임) · `nyOpen()` (받기) · `nyLive()` (놀이).
- **한정 보상** (`NY_SLOT` · 비우면 상점이 「준비 중」, 채우면 먼저 얻은 사람에게 `nyOwe` 가 저절로): 달 도착 `phoenix_ny` · 상점 `courier_ny` · 테두리 `nyram` (적양) · 상자 `av_newyear` · 신년 스킨은 `SKINS` 에 `ev: 1, ny: 1` (신년 창으로 간다) · 스킨이 변신한 지후 (`rankOf` 가 있는 각성 불사조) 까지 바뀌게 하려면 `to: { 변신 id: 그림 id }`.
- **달 거리는 편차를 작게** (사용자): 폭발해도 부스트의 절반쯤 · 바늘이 끝에 붙은 뒤 터지기까지 0.8 ~ 3.6초 무작위 (`moNew` 의 `H` · `T`) · 거리를 바꾸면 규칙 `r2moon` 의 상한 (7,000 = 700m) 과 도전 (250 · 400m) 도 같이.
- **윷말은 스티커** (사용자 · `icons/ny/k` · `python tools/newyear/art/sticker.py`): `j:<지후>` 가 저절로 스티커를 쓰고, 선을 따라 오린 원래 그림은 `q:<지후>` · **말 옮기기는 「말 누르기 → 갈 칸 누르기」** (사용자 · 이동 버튼 없음 · `ytvPick` 의 `T` · `ytvGo`).
- 윷의 능력 20종은 사용자가 정했다 (바꾸지 않는다 · 승률은 AI 실수 확률로 60 ~ 65% 에 맞춘다) · 한 번에 끝까지 계산해 저장하고 화면은 걸음을 차례로 보여 준다 → 연출 뒤 화면의 판과 저장된 판이 같은지 시험이 본다.
- 달 랭킹 `r2moon/ny27_<uid>` 는 **더 먼 기록일 때만** 쓴다 (규칙도 같다 · 올리지 못한 기록은 랭킹을 볼 때 다시) · 리더보드 「달」 탭은 이벤트 동안만 (`lbMainL`).
- 그림은 `python tools/newyear/art/art.py` → `node tools/newyear/art/render.js [이름 …]` (다 그리면 2분 · 바뀐 이름만) · 직접 해 보기 `index.html?ai=1&play=1&ny=<며칠째 (0부터 · -1 이면 미리 보기)>&nyt=1` (윷 · 출발권 넉넉히) · 시험 `ny-test.js state|<pc|ph|sm|tab>-<menu|moon|yut|hit|rank>` · `ny-open.js <gate|new|end|fps>` · `node --test tools/newyear/*-test.js`.
- **폰에서 누르는 요소를 `transform` 으로 자리 잡지 않는다**: 누르는 손맛 (`ptPressUp` 옆의 pointerdown) 이 `scale` 을 걸어 자리까지 밀리고 클릭이 빗나간다 (윷판의 말이 안 눌렸다 · 꼭 써야 하면 거기서 뺀다) · 화면을 덮는 큰 버튼을 작은 버튼 뒤에 깔지 않는다 (폰 브라우저가 큰 것을 누른다).

## R4.13 에서 정한 규칙 (계속 지킨다 · 2026-12-30) · 암시장 · 토큰 가격 개편 · 해금 랭크 11 · 출석부 개편
- **샌즈 필살기 [가스터 블래스터] (build 5 · `GBL` · `gb…`)**: 벽은 `rng` 무작위 · 자리는 무작위 적의 줄 (빈 곳만 쏘지 않게) · 전장을 검게 덮는 것은 아래층 `CVF.under` 의 `njgbd` · 스킬 쿨타임을 바꾸면 `onStart` 의 `u.sk` 도 (쿨타임 − 3 = 첫 스킬 3초 뒤).
- **태풍 지후 (build 3 리워크 · `TYF` · `ty…`)**: 폼은 배치 기록 `tf` 와 라운드 (디펜스는 웨이브) 로 그때 계산한다 (`tyFm`) · 모드는 배치 기록 `bm` (0 칼바람 1 마엘스트롬) · 전투 중 바꾸기는 카드 위 스위치 (`.uq-md`) 와 디펜스 창 · **온라인과 친선전은 두 화면이 같아야 해서 배치 때만** · 다시보기는 라운드 기록 `m` · **전장 캔버스 이펙트 (`njFx`) 의 이름은 꼭 `nj` 로 시작한다** (아니면 오류 없이 안 그려진다).
- **다크 모드** (환경설정 「라이트 모드」를 끄면 · `UK` · `ud…` · `localStorage rejhbt-ui-dark`): ui5 의 CSS 규칙을 그 자리에서 어두운 색으로 바꾸고 끄면 되돌린다 → 새 화면은 밝은 색으로만 만들면 된다 · 안 바꿀 선택자는 `UD_SKIP`, 색 변수까지 밝게 둘 화면은 `UK_KEEP` (전장 · PC 전투 HUD · 정산 · 겨울 이벤트 창), 그림 칸은 `UD_PIC` (신규 출석부 `.atq` 도 밝은 그대로), 어긋난 곳만 `body.ui-dark …` · 바꾸는 방법을 고치면 `UK.V` +1 (바꿀 규칙 번호를 `rejhbt-ui-dkx` 에 적어 둔다).
- **지후 정보** (`.ifx` · `if…` · 폰과 PC 공용): 글 속 상태이상을 누르면 글씨 위에 `#ifTip` 상자 (설명은 `MZ_STD` 한 곳 · 새 상태를 만들면 거기 한 줄 · 시험 `iftip-test.js <pt|sm|pc>`) · 능력 / 랭크업 / 서사 · 필살기와 고유능력은 랭크업 탭 · 랭크업 탭에 조각 수와 골드를 쓰지 않고 차분하게 (사용자) · 스크롤 없이 한 번에 들어오게 `ifFit` 이 글을 줄인다 (블루스크린처럼 아주 긴 지후만 예외).
- **접속 시 이벤트 창** (`evpL()` 에 한 줄이면 배너가 는다 · `evPopAuto` · 「1일 동안 보지 않기」 `rejhbt-evp`) · 새 창 틀은 `nwOpen` (`.nwO`).
- **디펜스 보상**: 열쇠는 판마다 (`DF2.KEY` · `dfKeyN` · 예전 `df2Key` · `coKey` 는 안 쓴다) · 웨이브 달성 보상 `DF_GOAL` 은 솔로만, 계정마다 한 번 (`profile.dfGl`).
- **시즌 패스 단계 구매** ◆750 (`SP_BUY` · `spBuyLv` · 모으던 P 는 그대로) · 지후 매거진의 티어 시세표는 없앴다 (티어 점수 `TIER_SC` 는 봇과 덱 추천이 계속 쓴다).
- **토큰 가격** (사용자 확정): 1 ~ 2토큰은 모두 3 · 2.5 ~ 3토큰은 3.5 · 4토큰 이상은 그대로 · 예외 선물 2.5 · 조커 2.5 · 축복 3 · `tok` 도 `TOK_COST` 도 없으면 3 · 디펜스 토큰은 그대로 · 저토큰 물량이 고토큰보다 늘 낫던 것을 잡으려는 것 → 새 지후 토큰은 3 부터 생각한다 · 티어표는 이 가격 전에 잰 것.
- **진영 전체에 걸리는 효과 (스팸) 는 바뀌는 순간 그 진영 지후를 모두 다시 그린다** (`spmFx`): 효과 칩 (`_fxl`) 은 맞거나 때린 지후만 새로 고친다 → 새 진영 효과를 만들면 `fxList` 에 한 줄 + 이것처럼.
- **파이썬으로 `index.html` 을 고친 뒤 `git diff --stat` 이 몇 만 줄이면** 홀로 남은 `\r` (`\r\r\n`) 이 있는 것이다 (git 이 줄바꿈을 안 바꿔 준다) → `\r\n` 으로.
- **지후 탭 덱 칸은 색 띠** (사용자 확정 · `.dbn` · PC 가로 띠, 폰 세로 띠): 색은 `sigRaw(skinKey(id))` (두 색이면 그라데이션), 그림은 `dkCut` (흰 배경을 지우고 흰 테두리를 구운 것 · 새 지후와 스킨도 저절로) · 띠 하나가 버튼이고 `clip-path` 로 잘려 있어 테두리 · 그림자는 띠 밖에 안 보인다 · 룬 판의 `.d5` 와는 따로다.
- 커뮤니티 링크는 디스코드 · 스레드 · 카카오 오픈채팅 (`COMM_LINKS` · 인스타그램은 사용자가 뺌 · 홍보 사이트 `front.js` `LINKS` 도 같이).
- **출석부는 둘** (사용자): 신규 7일 `NEWBIE` (빨랫줄 그림 · 하던 유저도 한 번씩 = `profile.newbie.v` 3) → 받은 다음 날부터 30일 `ATT_30` (배경 없는 평범한 창 `.atm` · `profile.at30` { d, last, c } · 다 채우면 다시 1일) · 주간은 없앴다 · 하루 보상은 `[[무엇, 개수], …]` 라 여러 개도 되고 지급은 `rwGive` · 보상을 바꾸면 `att-test.js data` · 출석부를 또 모두에게 새로 열 때는 `v` 를 올린다.
- **신규 출석부는 창 전체가 한 장면** (사용자 확정 · 폰과 PC 공용 · `ATQ` · `atq…` · CSS `.atq` · `.aq-`): 하늘과 언덕에서 지후 17종 (폰 15) 이 뛰어놀고 보상은 빨랫줄에 집게로 건다 · 지후는 그림 한 장 `icons/att/crowd-1.webp` (`tools/att-art/crowd.py`) + 자리 표 `ATQ.S` · 카드 아래 남은 높이에 맞춰 저절로 늘고 준다 · 신규 보상에 새 아이템을 넣으면 짧은 이름 `ATQ_NM` 에 한 줄 (카드를 누르면 원래 이름) · 시험 `node tools/aitest/att-test.js <pc|ph|sm|big|tab|low|data>`.
- **받기는 값이 바로 들어가고 창만 1초 뒤에 닫힌다** (도장 → 다 같이 점프 → 획득 연출): 그동안 `ATQ.hold` 가 켜져 있고 `u5GainGo` 가 기다린다 · 신규 7일차는 받는 순간 책이 30일로 바뀌어 그동안 `ATQ.snap` 을 보여 준다.
- **캔버스를 ui2 화면에 얹을 때**: 그릴 때마다 `u2Morph` 가 떼어 내니 빈 칸만 템플릿에 두고 그린 뒤 다시 붙인다 (`atqPut` · `wbPut`).

## R4.12 에서 정한 규칙 (계속 지킨다 · 2026-12-29) · 대규모 밸런스 · 리워크 3종
- **부채꼴로 때리는 근접 지후는 `customAttack` 을 써도 정의에 `cleave: <각도>` 를 단다** (잠수함 · 낚시): 붉은 예고 · 여럿이 걸리는 조준 · 베기 자국 (`hfSweep`) 이 모두 이것을 본다 · 판정 방향은 `beAimPt` · 부채꼴을 따로 그리지 않는다.
- **로비 다섯 지후는 오각형 고무줄** (build 11 · 사용자 · `PGN` · `pg…` · 폰과 PC 공용): 자리는 `ptSpots` 하나 (맨 위 = 덱 1번 · 다섯 변의 길이가 같다 · 폰은 양쪽 아이콘을 피해 좁아진다) · 끌면 묶인 옆 지후가 딸려 오고, 잡은 곳에 매달리고, 놓으면 튕긴다 · 톡 치면 통통, 점선을 스치면 튕기고, **빈 곳을 눌러야 지후 탭** (지후를 누르면 화면이 안 넘어간다) · 움직임은 `transform` 만 매 프레임 (저사양 · 움직임 줄이기는 만졌을 때만) · `.ch` 의 `transform` · 점선 `path` 를 다른 곳에서 쓰지 않는다 · 토스트가 지후들을 빌리는 동안 (`TO.cast`) 에는 멈춘다 · 자리를 재는 시험은 `PGN.J` 의 `a` · `ox` · `oy` · `r` 을 0 으로 두고 바로 잰다 · 시험 `node tools/aitest/pg-test.js <pc|ph|sm|tab>`.
- **로비 지후만 흐물거린다** (build 11 · 사용자 확정 · `WBL` · `wb…` · 폰과 PC 공용): 「흐물흐물」 = 로딩 포스터처럼 선을 세 장 다시 그려 0.36초마다 넘기는 것 (액체처럼 매끈한 출렁임이 아니다 · 사용자가 퇴짜) · 판, 버튼, 글자까지 흔들면 눈이 아프다고 해서 **지후 말고는 흔들지 않는다** · 세기 `WBL.K` 도 확정값 · 원래 `img` 는 투명하게 남아 자리와 토스트가 쓴다 (`.ch.wbon` · 그림판 `.wbc`) → 로비 지후를 숨기거나 옮기는 코드는 둘 다 본다 · 저사양과 움직임 줄이기에서는 꺼진다.
- **레벨 곡선** (R4.15 build 3 부터 역할군마다 다르다 · 위 「전투 엔진 핵심」): **물량이 조금 더 유리한 것이 의도** (사용자: 유저들에게 편하고 그것도 전략이다) · build 7 ~ 11 의 공격력 +100% (Lv5 ×5) 는 레벨업 메타가 되어 되돌렸다 · 같은 카드 수로 재면 실제 판보다 레벨업이 불리하게 나온다 (실제는 15칸 제한) · 티어표는 이 곡선 전에 잰 것.
- **확장 튜토리얼이 먼저 · 나머지 창이 기다린다** (R4.13 · 예전에는 거꾸로라 별쪼가리 · 출석이 남아 있으면 계속 밀렸다): `TUT.xdue()` 지금 보여 줄 것 · `xready()` 로비에 떠 있는 것이 없는가 · `xafter()` 랭크업 · 해금 화면을 닫는 순간 바로 → **새 자동 창 · 알림을 만들면 맨 앞에 `if (xtDue()) return;`** · 밀린 튜토리얼은 한 판에 하나씩 · 시험 `node tools/aitest/xtut-test.js <show3|show4|show5|go3|go4|new3|late>` (`&xt=` 주소는 이 조건을 건너뛰니 이것으로 본다).
- **토스트는 `TO` 하나로** (build 6 · 사용자 확정 · 설명 `docs/toast/README.md`): 누른 것이나 그 물건에서 튀어나와 **버튼과 숫자가 없는 빈 자리**에 앉는다 (맨 위 가운데 금지) · 새 알림은 지금처럼 `u2Toast` · `banner` · `twShow` 를 부르면 되고 문구만 넘긴다 · 특수 지후 설명은 `tipX` · `tip(글, 0)` 은 토스트 없이 줄에만 · 로비에서는 화면의 진짜 지후 다섯이 움직이니, 로비 지후 자리를 재는 시험은 `!TO.cur` 를 기다린다 · 시험 `node tools/aitest/toast-test.js <묶음> <pc|ph|sm>`.
- **필살기는 같은 지후끼리 12초 간격** (build 5 · 사용자 · `ULT_LK` · `ultLock` · `S.ulk`): 한 기가 쓰면 같은 편의 같은 지후 남은 쿨타임이 12초 이상이 된다 (상대 편 · 협동 동료는 따로) → 필살기를 쓰게 하는 새 길도 `ultCast` 를 거친다.
- **라운드마다 유닛을 1기 이상 설치해야 한다** (build 5 · 사용자 · 봇도 · `putNeed` · `putHold` · `putAct` · `botMust` · `S.put`): 새로 놓기 · 겹치기 모두 센다 (`artPlaced` 가 표시) · 자리나 토큰이 없어 못 놓을 때만 예외 · 배치를 끝내거나 놓기 전에 토큰을 쓰는 새 길 (업그레이드 같은 것) 을 만들면 이것을 본다.
- **온라인 일반전도 `S.net` 이 있다** (build 5 · VS 화면 · 시즌 패스 · 전적이 친선전으로 나오던 것): 친선전인지는 `S.net` 이 아니라 **`netFr()`** 로 본다.
- **Lv1 파멸의 피해는 진영마다 한 라운드 (디펜스는 웨이브) 3번** (`ruinCan` · `S.rnB`) · 오케스트라 악기는 상대 진영 절반에만 (디펜스 · 협동은 맵 전체).
- **⚠️ 레벨업 [레벨] 은 이제 합성이 아니라 처치로 오른다** (`luKill` → `luUp` · `ll` 배치 기록 · 디펜스는 로스터 줄 · 35% · `df2Wipe` 때 1): 합성은 다른 지후와 똑같다 (특별 처리를 다시 만들지 않는다) · `luSet` 은 지금 값에 비율을 곱한다 (다른 증가를 지우지 않게).
- **대기열 번호는 진영이 함께** (`S.qjn` 경기 내내 · `S.qjo` 이번 라운드에 대기열이 나온 진영 · 상태 `qtk` 의 `sd` 진영): 대기열이 쓰러져도 번호표가 남으니 `x.by` 가 살아 있는지 보지 않는다 · 화면은 전광판 `#qjP` (`qjUi`) · 빨간 LED 7칸 숫자 (사용자 사진 · `QLS` · `qlSvg` · 받을 때와 불릴 때 적 머리 위로 잠깐 뜨는 번호는 `qlDraw`) · **경기 상태 칸을 만들면 `matchBase` · `tlgFight` · `harness.js` 세 곳에서 모두 비운다** (켜짐 표시 `qjN` 만 남아 다음 판의 모든 공격이 멈춘 적이 있다).
- **오케스트라**: 1악장에 아군을 앉히지 않는다 (관객 `u.aud` 는 6악장에 되살아난 아군뿐) · 악장 효과는 쌓이고 `ocAura` 가 0.5초마다 남은 시간만 늘린다 · 파동과 버프 범위는 네모 (`ocIn`) · [솔로] · [미완성 앙코르] 는 없앴다.
- **레벨이 올라도 공격력이 안 오르는 지후는 `noLvAtk: true`** (총 · `lvStat` · `lvShift` 가 본다).
- 전장에서 사라졌다가 돌아오는 능력은 `u.yeetT` + 표시 하나 (`u.asU` 암살 · `u.skUnder` 스껄) 로 하고 `yeetBack` 에 갈래를 더한다 · 시전하느라 멈추는 능력은 `steer` 가 true 를 돌려주고 `tick` 에서 `blocked(u)` 면 시간을 멈춘다 (버섯 `msT` · 지후함수 `tnC` · 쉴드 `shU`).
- 필살기마다 다른 타격 그림을 직접 그릴 때는 `ufFire` 의 기본 충격을 건너뛴다 (암살) → `ufPushO` 로 위층에 그린다 (`CVF` 는 `UFX` 아래라 가려진다).

## R4.11 에서 정한 규칙 (계속 지킨다 · 2026-12-27) · 필살기 A+ · 전투 손맛
- **랭크업 게이지는 지후 조각만 보여 준다** (build 29 · 사용자 확정 · `gzS` 카드 · `gzB` 정보 창 · 값과 이유 `docs/gauge/README.md`): 얼굴과 지후 색 = 그 지후 조각 (모은 만큼만 찬다), 꺾쇠 = 그 지후 조각만으로 지금 랭크업 가능 · 빛나는 조각은 등급 제목 옆과 정보 창에만 · **카드마다 붙는 표시를 늘리지 않는다** (빗금 · 금색 테두리 · 화살표는 빛나는 조각이 많은 계정에서 모든 카드가 번쩍여 「난잡하다」 고 퇴짜 → 목록에 붙는 표시는 다 켜진 계정으로 본다) · 골드가 모자란 것은 표시하지 않는다 · 시험 `node tools/aitest/gauge-test.js <pt|pc>`.
- **⚠️ 게임 화면의 글은 `~습니다` · 가운뎃점 (` · `) 금지** (사용자 · build 27): 문장은 마침표로 끊고, 늘어놓을 때는 쉼표나 슬래시 (` / `) · 어려운 용어를 써도 된다 · 유저를 과하게 배려하는 말 (격려 · 친절한 부연) 금지 · `~세요` 는 시키는 말에만 · 그대로 두는 것 = 사용자가 쓴 글, 튜토리얼 대사, 지후 서사, 봇 이름과 채팅, 밈 · 패치노트 데이터는 ` · ` 로 적으면 화면이 `/` 로 바꾼다 (`pnxDot`) · 토스트는 ` / ` 뒤가 작은 글 (`twEl` 위 `TWT`) · 글을 정규식이나 `split` 으로 읽는 곳이 있으니 문구를 바꾸면 먼저 grep.
- **안내 글은 사용자가 직접 쓴다** (build 26 · 첫 55개 · 「기록 터져서 없어짐 수고하세요」 같은 글도 일부러 = 고치거나 다듬지 않는다): 고칠 글 목록 `docs/game-copy.md` · `game-copy-2.md` · 적는 곳은 비공개 아티팩트 「지후배틀 글 갈아엎기」 (모음 `edits` · 번호 = 목록의 번호 · `v` 새 글 · `x` 지우기) · 「여기까지」 라고 하면 아직 안 넣은 것만 그대로 넣는다 (2026-12-28 15:42 UTC 까지 넣음).
- **인간 예약 매칭** (build 25 · `HR` · `hr…` · 대전 창 토글 `.hrv` · 규칙 변경 없음): 켜 두면 로비에 있는 동안 `mmq` 에 올라가 있고 사람하고만 붙는다 (봇 없음 = `newMatch` 맨 앞) · 한 번 만나면 꺼짐 · 1시간 3번 (`profile.hr` · 상대가 들어왔을 때 셈 · 매시 정각) · 아직 기다리는지는 접속 신호 `on/<uid>.w` = `'resv'` 로 본다 (`hrAlive` · 되풀이 쓰기 없음) · **로비를 덮는 새 창 · 연출은 화면 가운데가 `#ui2` 밖이면 저절로 예약이 쉰다** (`hrFree`) · 온라인 짝짓기는 `omPair` · `omGet` 을 같이 쓴다 · 시험 `node tools/aitest/hr-test.js <1280x720|412x915|360x640>`.
- **솔렘라멘트 이펙트는 `lm…` 한 덩어리** (build 18 · 사용자 확정 · 설명 `docs/lament-fx/README.md`): 총을 쏘는 지후 (총알 먼저 · 나비는 총알에서) · 색은 검정 · 흰색 · 달빛만 · 날렵하게 · **지후 DOM (`u.el`) 에 새 자식을 붙이면 그 지후만 캔버스에서 빠져 폰에서 엉뚱한 자리에 그려진다** (`cvPlain`) → 머리 위 표시는 `xlTag` + `HD_ART`.
- **효과음은 모두 녹음한 음원** (build 17 · `sfx/*.mp3` · 표 `SFX` · 출처와 만드는 법 `docs/sfx/README.md` · 만들기 `tools/sfx/build.py`): 코드로 소리를 만들지 않는다 (사용자: AI 티가 난다) · **누른 순간 들려야 한다** (사용자) → 새 소리는 `SFX` 표에 한 줄 + 파일 (미리 받기 `sfxLoad` 가 저절로) · `new Audio()` 나 `setTimeout` 으로 늦게 틀지 않는다 · 음원은 CC0 만 (묶음 안의 라이선스 글까지 본다) · 취향은 누르기 · 화면은 **캐주얼 · 모던**, 전투는 **녹음한 타격음** · 경기 승패 · 전투 개시 · 서명은 사용자가 준 밈 소리 (`match_win` · `match_lose` 는 경기 승패에만 · 다른 기쁜 소리는 `fanfare`) · **버튼 누르는 소리는 `TAP` 한 곳** (`tapKind` 가 닫기 · 탭 · 시작 · 나머지를 가린다) → 새 버튼에 `sfx('click')` 을 넣지 않는다 · 화면 연출에 맞추는 소리는 시계가 아니라 그 글씨의 `animationstart` 부터 잰다 (`r3Snd`).
- **랭크는 저장하지 않고 트로피 · 속 레벨로 그때 계산한다** (build 16): 곡선을 바꾸면 모두의 랭크 · 메달이 저절로 바뀌고 내려가는 사람도 생긴다 → 받은 보상은 랭크가 아니라 `profile.rkr` (받은 가장 높은 랭크) 로 본다 (`rkGot` 의 `ru.k` · 보상 길 `got`) · 시즌 6 부터 `r2rank` 의 `rk` 만 올린 때의 값이라 그 사람이 접속해야 바뀐다 · 랭크 50 은 `rkPip().max` (다음 랭크를 보여 주는 화면은 이것을 본다) · 랭크 31 ~ 50 메달은 `RKX` (석영 · 플래티넘 · 운석 · 오팔 · 30 까지는 `RKE`) · 단계를 더하면 `RK_T` · `RKX` 의 `X` · `L`.
- **⚠️ 시즌 점수는 꺼 두었다 = 순위는 다시 트로피** (R4.12 build 13 · 사용자: 새 시즌 첫날 순위표가 텅 비어 보기 그렇다 · `RKP.S0` 0 · 다시 켜려면 시즌 번호 · 경쟁전 트로피 5 / 0 과 일반전 하한은 그대로 둔다 · 시즌 6 만 트로피를 안 깎고 7 부터 예전처럼 랭크 시작 트로피로 · 지금 모습 시험 `season-test.js off 1280x720`) · 아래는 켰을 때의 규칙: 랭킹은 트로피가 아니라 시즌 점수 (build 13 · `RKP` · `rkp…` · 설계 `docs/superpowers/specs/2026-12-28-season-point-design.md`): 트로피 (`profile.tro`) = 계정 랭크 · 쌓이기만 하고 시즌이 바뀌어도 그대로 / 시즌 점수 (`profile.rt.pt`) = 순위 · 일반전만 · 상대 레이팅으로 (매칭이 승률을 47% 로 맞춰 승률로는 실력을 못 가린다) · 부스트 같은 배율을 붙이지 않는다 → **랭크 트로피를 주는 곳을 새로 만들 때는 판수만으로 쌓이지 않는지 본다** (경쟁전이 져도 트로피를 줘서 1위가 됐다) · `r2rank` 문서의 `tr` = 점수 · `rk` = 랭크 + 5000 (옛 화면이 올린 줄과 가름) → 읽을 때는 늘 `rkRow` · 시험 `node tools/aitest/season-test.js <calc|ui 1280x720|ui 412x915>`.
- **접속 신호는 Realtime Database** (build 11 · `RT` · `rt…` · 주소 `FB_CONFIG.databaseURL` 싱가포르 · 규칙은 `database.rules.json` 을 `node tools/rtdb-rules.js` (차이) → `--go` (게시) 로 · 운영자는 데이터에 `admins/<uid>: true`): `on/<uid>` 하나가 동접 · 접속 목록 · 친구 접속을 다 맡고 (`RT.map`) `live/<uid>` 는 운영자만 · 되풀이하는 신호 없이 바뀔 때만 쓰고 끊기면 서버가 지운다 → **몇 초 · 몇 분마다 되풀이하는 쓰기를 Firestore 에 만들지 않는다** (무료 하루 2만 번 · 다 쓰면 저장 · 매칭까지 멈춘다) · 데이터베이스나 규칙이 없거나 자리 (동시 100) 가 차면 `rtGo()` 가 거짓 = 예전 Firestore 방식 (`pulse` · `pres` · `presence` · `live` · `nowc`) · 시험 `node tools/aitest/rt-test.js <SDK 폴더> <two|move|old|none>` (동시에 돌린다).
- **서버 시각은 쓰기가 막혀도 알 수 있다** (build 11 · `stSync`): 먼저 `RT` 연결이 알려 주는 시각 · 없으면 `pulse` 쓰기 · 그것도 4초 안에 안 되면 로그인 토큰 발급 시각으로 잰다 (예전에는 `ST.busy` 가 영영 안 풀려 이벤트 보상 · 무료 모집 · 부스트가 모두 「서버 시간 확인 중」).
- **접속 · 화면 흐름에서 서버 쓰기 (`setDoc` · `deleteDoc` …) 를 그냥 `await` 하지 않는다** (build 10): 한도 초과 · 장애면 오류도 없이 영영 끝나지 않는다 (모두가 「계정 데이터」에서 멈췄다) → `bkTimed` (늦으면 오류) · `bkWait` (늦으면 넘어감) · 랭킹도 내 기록 올리기를 `lbMyUp` 으로 잠깐만 기다린다 (build 12) · 시험 `node tools/aitest/bootwait-test.js` · `lbwait-test.js`.
- **프로필 창은 폰 · PC 가 같은 것** (build 6 · 값 `pfr…` · CSS `pfr-` · 전적 탭은 예전 `u5p-` 에 스위치 전투기록 / 통계 / 쓸데없는 통계 = `s.u5pst` 0 ~ 2 · `pstHtml(all, part)`): 컬렉션 (예전 아바타) · 테두리 · 배너 · 칭호는 한 틀 `pfrOf` (이름 · 얻는 방법 · 보유 · 진행) → 새 종류의 테두리 · 이미지는 여기서 조건이 나오는지 본다 · 못 가진 것을 눌러도 토스트를 띄우지 않고 위쪽 칸에 조건을 보여 준다 (사용자) · **지후를 묶은 `COLS` 는 화면에서 「테마」**, 「컬렉션」 은 프로필 이미지.
- **사람끼리 매칭은 임시로 느슨하다** (build 5 · 사용자 · 동접 서너 명일 때 잡히게): `VU.NET_R` 0 (실력 차 제한 없음 · 되돌리면 150) · `NET_SKIP` 0 (최근 상대도 다시 만남 · 되돌리면 3) · `NET_MORE` 2000 (다른 접속자가 있을 때만 2초 더 찾기) · 유저에게 알리지 않는다 (가상 유저 판과 똑같이 보여야 한다).
- **관전은 라운드마다 전장을 갈아 끼운다** (build 5 · `replayRound`): 「배치 중」 (`S.replay.still`) 은 phase 가 `roundEnd` 라 전투 루프가 멈춘다 → 전투 HUD 에 남는 것을 새로 만들면 여기서 비운다 (카드 `UB` · 설명 창 `uqClose`) · 폰 HUD 는 `phStl()`.
- **폰에서 큰 요소를 한 층으로 칠하지 않는다** (build 4): 3D 로 눕힌 큰 층은 조각으로 나눠 그려지다가 조각이 빠진다 (안드로이드 폰 제보 · 전장 1740 × 840 의 칸이 직선으로 잘림 · PC 에서는 재현 안 됨) → 크기만 줄인 build 4 로는 또 잘렸다 → 그 뒤 잠수함부터 세로의 바닥 · 배치 칸은 평면 캔버스 `#flCv` (`flDraw` · 바뀌면 `flDirty()`) 가 그린다 · 칸 모양은 `.tile::before` 의 CSS (배경 · 테두리 · 둥글기 · 그림자) 를 읽어 그대로 그리니 CSS 만 고치면 되고, 그 요소 자체는 투명 (누르는 자리) · `#field` 는 크기 0 (`offsetWidth` 로 재지 말고 `FW()` · `FH()`), 사거리 원은 `rrW(el, 지름)` 으로 · 전투 중 화면 크기 캔버스를 `display` 로 껐다 켜지 않는다 · 폰의 랭크 엠블럼은 멈춘 그림 (`ekLow`).
- **전투 아래 카드 줄은 폰 · PC 가 같은 부품 `uq…`** (build 3 · `uqFill` · `uqTick` · CSS `uq-css` · PC 는 `#uqBar`, 폰은 `#ptH .us`): 톡 = 행동 (필살기 · 고르기), 꾹 (0.33초) = 정보 창 `#uqTip` → 카드에 i 버튼을 다시 만들지 않는다 · 손으로 필살기를 누를 카드가 없는 화면 (폰 디펜스) 은 `ultManual()` 이 거짓이라 자동.
- **랭크 엠블럼** (`ekCard` · `ekEm` · CSS `ek-css`): 전투 중 늘 떠 있는 것은 카드마다 작은 캔버스 (`ekDraw` · CSS 애니메이션으로 하면 150개가 돌아 폰이 느려졌다) · 매치 인트로만 CSS → 모양을 바꾸면 둘 다.
- **CSS 변수 · 짧은 클래스는 로딩 화면 (`html.pt0 --t0`) · `.ptx .rd` 와 겹치기 쉽다** → 새 이름은 먼저 grep · 앞에 `uq` · `ek`.
- **이벤트 카드 고르기 (`#evPop .ev5`) 의 폰 모양**은 `body.pt-on .ev5…` · 카드 설명을 길게 쓰면 `pt-test.js event` 로 (가장 긴 카드 3장이 360×640 에 들어오는지 본다).
- **랭크마다 얻는 것이 지후에 따라 다르다** (사용자): 필살기가 있는 74종 = A+ 필살기 · S 체력 · 공격력 +5% · SS 고유능력 · SSS 체력 · 공격력 · 공격속도 +5% (R4.15 build 2 에서 10 → 5%) / 나머지 = A+ 능력치 · S 고유능력 · SS 능력치 · SSS 필살기 자리 → 랭크를 숫자로 비교하지 말고 `rkAt(id, 6 고유 | 12 필살기 | 0 능력치)` · `enhMiles(id)` · 이 문서의 「랭크 S 고유능력」 은 이제 이 표를 따른다 · 지후에 필살기를 새로 만들면 랭크 순서도 저절로 바뀐다.
- **오프라인: 페이지와 나눈 파일 (`g-`) 은 한 벌로만 저장한다** (build 22 · `sw.js` `savePage`): 새 페이지는 그 페이지가 쓰는 `g-` 파일을 다 저장한 뒤에만 바꾼다 (예전에는 페이지부터 바꿔서, 받다가 끊기면 「게임을 다 받지 못했어요」 로 막혔다) · `g-` 파일은 개수로 지우지 않는다 (쓰는 CSS 까지 지웠다) · 저장소의 `index.html` 은 나뉘어 있지 않아 `tools/offline-test.js` 로는 안 보인다 → `sw.js` · `split.py` 를 고치면 `node tools/aitest/offline-test.js <full|first|update|many>`.
- **지후 색 테두리는 `ptSig(id)` / `sigBd(raw)`** (build 24): `SIG_C` 에는 두 색 이상인 지후가 30종 넘게 있다 → `split(',')[0]` · `sigC` 로 테두리를 그리면 한 색이 된다 (그 둘은 효과 · 글자처럼 한 색이 꼭 필요할 때만) · 전투 덱은 `ekGr`.
- **모집 미리보기 `#pvDock` 은 맨 위 층이라 그 위에 여는 목록에는 `data-pvok` 과 `data-pvtop` 을 함께** (build 24 · 그 자리를 뚫는다) · 모집 안의 버튼은 `.pt-rc button { position:relative }` 에 걸려 바깥 누르는 판이 높이 0 이 되기 쉽다 · **캔버스를 지울 때는 먼저 `setTransform(1, 0, 0, 1, 0, 0)`** (배율이 남아 1/4 만 지워져 파동이 전장에 남았다).
- **필살기 10종** (build 21 · 도우미 `// ── R4.11 build 21 필살기 10종` · 상수 `UL21`): 고독한 지후만 사용자가 SSS 로 정했다 → `ULT` 에 `sss: 1` 이면 예전 랭크 순서 (필살기 SSS · 고유능력 S) 이고, A+ 인지는 `hasKey(ULT, id)` 가 아니라 `ultA(id)` 로 본다 · 「이번 라운드 동안」 은 `gfKey()` 를 적어 두고 비교한다 (디펜스는 웨이브 · 버프로 걸면 `ulWave` 에서 지운다) · 지와와 백작의 `p.bd` 는 0 · 1 대형견 · 2 초대형견.
- **연출은 `UFX` (필살기 · 스킬 · 총알 · 특수 지후) 와 `PLC` (배치)** · 그리기만: `rng()` · 전투 계산을 건드리지 않는다 · 켜졌는지는 `ufxOn()` · 전투를 멈추는 컷인은 봇전의 내 필살기만 `ufxStage(u)` · 피해가 나중에 들어가는 필살기는 `UF_LATE` 에 한 줄 (첫 피해에 크게) · 길이는 `ufSpK()` 로 배속에 맞춘다 · 사용자 취향: 날렵하게 · 테마에서 벗어나지 않게 · 사족 없이.
- **`UFX` 그림에서 전장 자리를 화면 px 로 바꿀 때는 `ufPj` · `ufWp` · `ufPos` 만** (build 2 · `proj3` 는 평면 전장 (PC 디펜스 · 협동) 에서 카메라를 빼고 돌려줘 투사체가 엉뚱한 곳에서 나갔다) · 이펙트를 고치면 `node tools/aitest/shot-test.js <pc-n|ph-n|pc-df|ph-df|pc-co|ph-co>` (오류가 없어도 자리는 틀릴 수 있다).
- **능력 이름은 사용자가 지었다** (개그 이름 · 고치거나 줄이지 않는다) · 20자가 넘으면 `lnS` · `lnV` 로 글자만 작게.
- **온라인 일반전은 같은 build 끼리만 짝을 짓는다** (`omSame` · 준비물의 `b`) · `ptUp` · `u3Mob` 은 값을 1초 기억한다 (화면 크기를 물을 때마다 배치를 다시 계산해 느렸다).

## R4.9 에서 정한 규칙 (계속 지킨다 · 2026-12-25)
- **폰이 게임을 멋대로 어둡게 칠하지 않게 하는 표시** (R4.13 에 바꿈 · 맨 위 `color-scheme`): 페이지는 `light dark` · `body` 는 `only light` (예전 `only light` 하나는 크롬만 듣고 삼성 인터넷은 듣지 않는다 · 삼성 실기기는 아직 못 봤다) · 확인은 CDP `Emulation.setAutoDarkModeOverride` · 새 HTML 페이지에도 넣는다.
- **앱으로 켰는지는 `appStandalone()` 하나로만** (build 6 · 페이지를 켠 순간의 값 `window.__app0`): 웹도 첫 터치에 전체 화면이 되면 `display-mode: fullscreen` 이 참이라, 그때그때 재면 웹을 앱으로 착각한다 (메뉴 「APK 받기」 가 사라졌다).
- **모집하는 아이템 (`ITEMS` 의 `use`) 을 새로 만들면 `U2_TIX` 에도 한 줄** (build 6 · 납치 화면의 「뽑기권」 목록 · 빠지면 가방에만 보여 「안 들어왔다」 는 제보가 온다).
- **유물 레벨은 개수로 저절로 안 오른다** (build 3 · 사용자): 레벨은 `profile.artL` · 늘 `artLv(id)` 로 읽는다 · 모은 개수는 갈 수 있는 한도 (`artCap(id)`) 일 뿐이고 올리기는 `artUp(id)` = 골드 `ART_G[다음 레벨]` · `artL` 이 없는 기록은 `artLvs()` 가 그때 레벨로 한 번 만든다 (쓰던 사람의 레벨은 그대로) → 시험에서 `profile.art` 를 직접 넣으면 `delete profile.artL`.
- **이벤트 창은 `e5Draw`** (build 3 · ui5 의 폰 · PC 공용 · `#evHub.e5 .e5w` · 값과 누르는 일은 예전 `data-wn` · `data-evt` 그대로): 새 이벤트 화면은 `e5…` 함수 하나 (`[몸통, 바닥 버튼]` 을 돌려줌) + `E5_T` 제목 + `e5Bg` 언덕 높이 · 예전 `wnHub` · `WN_V` 는 `?ui5=0` 에서만 · 폰 로비 자리 `ptSpots` · 납치 `ptRecruit` · 소식 `ptNw` 는 `docs/portrait/README.md` 「새 화면」.
- **소식 · 동접 맞추기** (build 3): 소식 구독 `newsWatch(true)` 는 끊기면 3초 → 60초로 늘려 가며 다시 붙고 화면을 내렸다 오면 바로 다시 붙는다 · 접속자 수는 `nowc/all` 하나를 모두가 지켜보며 나눠 센다 (`nowShare` · `nowPut` · 사람이 많을수록 한 사람은 드물게 = 읽기는 그대로) · **규칙 게시 필요** (`nowc` · 게시 전이면 예전처럼 각자 60초).
- **「가로로 돌려 주세요」 는 `html.rotl` (가로 전용 옛 앱) 일 때만** 뜬다 · CSS 화면비만 보고 띄우지 않는다 (세로 표시 `pt-w` 가 붙기 전에 번쩍했다).
- **세로에서 지후 탭 위에 얹은 판** (룬 · 유물 · 스킨) 을 두고 다른 칸으로 갈 때는 `ptPnHide()` 를 부른다 (안 부르면 이모티콘을 눌러도 유물이 위에 남는다).
- **전투 미리보기 칸 (`.pvbox`) 위에 버튼을 얹으면 그 버튼에 `data-pvok`** (없으면 가려졌다고 보고 미리보기가 아예 안 켜진다 · 폰 모집에서 한 번도 안 나왔다).
- 룬: 전용 룬 색 `runeSg(r)` · 룬 하나가 한 지후에게 주는 줄 `runeRecv(r, id)` · 폰의 메뉴는 아홉 칸 (지후 TV · 패치노트가 따로).
- **두 손가락 확대 막기**: viewport `user-scalable=no` + `html, body { touch-action:pan-x pan-y }` + 맨 위 스크립트의 `gesturestart` · 두 손가락 `touchmove` 막기 (아이폰은 viewport 를 무시한다) · 시험 `pt-test.js zoom` (헤드리스에서 벌리기는 `synthesizePinchGesture` 가 안 먹혀 `dispatchTouchEvent` 두 점으로).
- **폰 상단바 색**: `ptBarGo(ms)` 가 화면이 바뀐 순간부터 잠깐 매 프레임 `ptBar` · 새 전체 화면 창은 `body` 바로 아래에서 클래스로 켜고 끄면 저절로 따라간다.
- **앱 받기**: 세로 메뉴 「APK 받기」 (아이폰은 「앱 설치」 · 최신 앱이면 없음) · `APK.V` 9.

## R4.8 에서 정한 규칙 (계속 지킨다 · 2026-12-24 · 휴대폰 세로 화면 공개)
- **⚠️ 폰은 세로 전용 · 가로 불가 · 태블릿은 환경설정 「화면 방향」 에서 고른다** (사용자 · R4.10 build 2 · 처음은 세로 · 가로 = PC 새 화면 · `localStorage rejhbt-ori` · 바꾸면 새로고침 · 경기 중에는 못 바꿈 · 기기인지는 `__dev0()` · 세로 판으로 볼지는 `__mob0()` · 태블릿 `__tab0()` · 가로로 쓰는 중 `__land0()` · 시험 `node tools/aitest/tablet-test.js`) (예전 규칙: 모두 세로 · 2026-12-24 · build 7 · `window.PT_GO = 1` · 맨 위 `pt0` 칸 · 되돌리려면 0 과 manifest `orientation`) · 기기 판정은 맨 위 `pt0` 칸의 `__mob0()` 하나 (게임의 `u3Mob` 도 이것 · 아이패드는 맥, 큰 안드로이드 태블릿 크롬은 리눅스라고 알려서 손가락으로 가린다 · 윈도우 · 크롬북 · 맥은 PC) · 눕히면 어디서든 (언어 선택 · 로딩도) `#rotPt` 「화면을 세로로 돌려 주세요」 만 · 방향을 잠글 수 있는 기기 (안드로이드) 는 `oriLock` 이 세로로 잠근다 (아이폰 · 아이패드 웹은 잠글 수 없다) · 옛 앱은 예전 가로 (`ptLocked` = `__lock0` · 폰은 앱 7 까지 · 태블릿은 8 까지) · 시험은 `as(g, 'pad' | 'tab' | 'and')` 로 기기 이름까지 흉내 · 공개 순서와 앱 안내 켜기 `docs/portrait/08-open.md`.
- **태블릿 세로** (build 6 · 사용자: 남는 곳을 색으로 채우지 말고 확장): 태블릿도 세로 판이고, 배율은 `ptK()` · 판 폭은 `ptW()` = CSS `--pw` (폰 412 그대로 · 태블릿 480 ~ 550 · 높이 732 이상이 되게) → **세로 코드에 `innerWidth / 412` · `width:412px` · `left:206px` 을 새로 쓰지 않는다** · 가운데로 밀기 `--dx` (넓어진 폭의 절반) · 태블릿만의 규칙은 `.pt.wd` · `body.pt-wd` · 시험 `pt-test.js tab` · `rich-test.js <묶음> 820x1180`.
- **화면을 새로 만들거나 고치면 세로도 같이 본다**: `node tools/aitest/pt-test.js <묶음>` · 처음 켜는 화면 `first-test.js 412x915` · 튜토리얼 `tut-test.js 412x915` · 노치는 CDP `Emulation.setSafeAreaInsetsOverride` 로 흉내 낼 수 있다.
- **⚠️ 화면은 채운 계정으로 본다**: `node tools/aitest/rich-test.js <menu|prof|unit|rune|shop|arc|pop|wn1|wn2> [390x810] [사진 폴더]` (긴 이름 · 큰 재화 · 가득 찬 목록 · 이벤트 진행 · 글이 찌그러지거나 가려지거나 겹치면 실패 · 공개 직후 실제 계정에서만 깨진 곳이 스무 군데 넘게 나왔다) · 새 화면은 그 목록 `S` 에 한 줄 · 시험이 통과해도 사진을 크게 본다.
- **로비 빠르기** (build 3): 버튼 하나 = 그리기 한 번 (`bindUi2` 의 `act` · 처리기가 이미 그렸으면 화면이 나온 뒤 `u2Render(true)` 로 확인만) · 세로는 목록을 나눠 그린다 (`ptCut` · `ptGrow` · 긴 목록을 새로 만들면 `ptCutL`) · 아래 탭은 누르는 순간 · 전환 `ptSwPre` / `ptSwPost` · 손맛 `ptTapFx` · 상단바 색 `ptBar` · 시험 `pt-test.js feel` · **배치 때 체력바 (DOM `.unit-hpbar`) 는 전투 (캔버스 `hbDraw` · 치수 `HBG`) 와 같은 모양** → 한쪽을 바꾸면 둘 다 (`docs/hp-proto/README.md` · 사용자: 작고 얇게 · 숫자는 있어야).
- **⚠️ 게임이 너무 친절하면 AI 티가 난다** (사용자 · build 4): 튜토리얼 · 창 · 배너에 상황 설명 (「지후들이 알아서 싸워요」) · 칭찬 도장 (「좋아요!」) · 조작 안내 (「아무 곳이나 누르면 닫혀요」) · 말풍선 옆 감정 그림을 넣지 않는다.
- **세로 CSS 는 PC 규칙보다 선택자가 세야 한다**: `html body.u5-on #ui2 #screen-social.u5f …` 처럼 `html` 까지 적힌 PC 규칙은 `body.pt-on #ui2 …` 를 이긴다 (친구 탭이 통째로 깨졌다) → `html body.pt-on.u5-on …` · `content-visibility:auto` 인 칸은 밖으로 나간 딱지를 자른다 → 여백 (padding) 을 두고 margin 으로 당긴다.
- **초마다 바뀌는 시계는 로비 그리기에 맡기지 않는다** (화면을 만지는 동안 `UI2.busy` 로 쉰다) → 자정까지 남은 시간은 `rst-t` 클래스 + `rstTxt()` 가 글자만 바꾼다.
- 지후 탭 정렬 (build 4): 기본순 없음 · 등급순 (일반 → 전설 · 안에서는 출시 순) 이 처음 값 · 뒤집기 기억 `rejhbt-u5-dir2` · 홈 지후의 움직임은 맨 아래 「로비 다섯 지후는 오각형 고무줄」.
- 납치를 보여 주는 곳에는 지후를 많이 그린다 (사용자: 새 유저가 어디서 뽑는지 몰랐다 · build 5) → `ptCrowd(줄 수, 한 줄 수)` · 홈 오른쪽 이벤트 바로가기는 `pt.evs` (`u5ArcEv` 에서 · 이벤트가 끝나면 저절로 빠짐 · 새 이벤트는 여기도).
- **화면 방향은 `oriLock()` 하나로만 고정** (안드로이드는 첫 터치 때 전체 화면이 되며 방향을 잠근다 → 다른 곳에서 `orientation.lock('landscape')` 를 부르면 폰이 가로로 돌아간다) · 설명에 위 · 아래 · 가로 · 세로를 쓰면 `ptWords()` 에 한 줄.
- 긴 알림 (`banner`) · 새 창은 세로에서 단어 단위로 줄이 바뀐다 (`body.pt-on { word-break:keep-all }`) · `white-space:nowrap` 을 쓰면 화면 밖으로 잘린다.
- 실제 폰으로 볼 때는 `node tools/phone.js` (같은 와이파이 · 실서버와 끊긴 시험 주소).

## R4.7 에서 정한 규칙 (계속 지킨다 · 2026-12-22)
- **로비 테마 「크림슨」 · 「지후배틀1」 은 잠시 내렸다** (사용자 · 2026-12-22): 스위치 `TH_OFF` = `['u3', 'v8']` (`const U4` 바로 위) → **다시 열 때는 `[]`** · 코드 · CSS 는 지우지 않는다 · 쓰던 기기는 켤 때 저절로 ui5 (시즌 패스 / 들판) · 개발 확인은 `?ui5=0&ui4=0` (크림슨 · 그 주소로 연 동안만) · v8 은 `TH_OFF` 를 비워야 보인다.
- **지후 능력을 새로 만들 때 지킬 것 (오늘 고친 충돌에서)**: ① 상태를 지울 때 (`정화`) 는 뒤따르는 효과의 표시 (`drowsyBy` · `_frostAfter`) 도 지운다 · ② 능력치를 깎는 `A.buff` 는 디버프 면역 (`dbOff`) 이 막는다 (스스로 거는 대가는 열쇠를 `DB_SELF` 에) · ③ 줄어드는 쉴드는 깨진 횟수 `u.shBr` 를 기억해 두고 달라졌으면 멈춘다 · ④ 변신해도 남길 칸은 `trKeep` 에 · 변신 뒤 불릴 수 있는 코드는 `u.def.<칸>` 이 없을 때를 본다 · ⑤ 대상 하나에 여러 기가 거는 상태는 `st.<열쇠>X` 하나를 덮어쓰지 않는다 (C4 는 목록 `L` · `c4By` / `c4Mine`) · 약한 것이 센 것을 덮지 않게 (`vuln`) · ⑥ `onStart` 에서 아군에게 한 번만 거는 효과는 디펜스에서 나중에 소환한 지후에게 안 걸린다 → `tick` 으로 다시 (수호자 `gdPut` · 쓰러지면 `gdDrop`) · ⑦ 회복 · 쉴드를 「새 값」 으로 넣을 때 지금이 더 많으면 줄이지 않는다.
- **창이 두 번 · 겹쳐 뜨지 않게**: 구매 확인 창 (`u3BuyOpen` · `confirm`) 을 거친 구매 함수는 `sure` 를 넘겨 다시 묻지 않는다 (`buyOffer` · `buyEmo`) · 물을 까닭이 사라질 수 있는 질문은 `dlg({ k })` + `dlgDrop(k)` · 랭크업 창은 판이 시작되면 미뤘다가 (`rkUpHold`) 로비에서 · 서버를 기다리는 버튼은 기다리는 동안 다시 눌리는 것을 막는다 (`MM.pre`).
- **값은 바로 · 연출만 늦게**: 보상 · 점수 · 무료 횟수를 `setTimeout` 안에서 바꾸지 않는다 (새로고침하면 사라짐 · `spAdd(n, why, wait)` 는 알림만 늦게) · 기간 · 날짜 판정은 `tNow()` · `stDay()`.
- 디펜스 · 협동 도중 꺼지면 `profile.live.wv` · `kl` (`dfLive` 가 웨이브마다) 로 `liveForfeit` 가 도착한 웨이브까지 기록 · 온라인 끊김은 `S.net.ack` (서버가 내 글을 마지막으로 받은 시각 · `NET_MINE_MS` 30초) 로 **내 쪽이 끊긴 것이면 패배**.
- **사용자가 정한 규칙 (2026-12-22)**: 온라인 일반전 중 앱을 끄면 패배 (상대의 첫 `lv` 메시지를 받은 뒤 `liveMark` 가 `profile.live.net` { me, opR } 을 남기고 `liveForfeit` 이 정산 · 친선전 · 관전 · 점검으로 끊긴 판은 아님) · 행동할 수 없는 동안 (`blocked(u)`) 은 순간이동하지 않는다 (암살 · 낫) · 디버프는 `t.st.<열쇠> = 초` 로 바로 넣지 않고 `A.status` 로 (면역이 막게 · 별 [졸음]) · 괴도 [예고장] 은 Lv1 메탈 지후도 즉사 (`instaKill(…, { metal: true })` · 다른 즉사는 그대로 면역) · 주사위 피해 = 굴린 값 × `effAtk` ÷ `def.atk` · [고자] 는 메탈에게도 적용 · 「피의 갈증」 과 디펜스 흡혈은 넘친 피해까지 회복 (둘 다 의도).
- **매칭 대기열 (`mmq`) 에서 나갈 때는 `mmLeave()`** (`deleteDoc` 으로 그냥 지우지 않는다): 그사이 짝이 지어졌으면 그 방에 `{ t: 'cx' }` 를 보내고 (`omCancel`) · 받은 쪽은 `netCx` 가 결과 없이 거두고 다시 찾는다 (상대가 아직 `lv` 를 안 보냈을 때만 받는다) · 다시 줄 서기 전에 `await mmBailed()` · 온라인 매칭 (`MM`) 과 일반전 매칭 화면의 사람 찾기 (`VUN` · `vuNet…`) 둘 다.
