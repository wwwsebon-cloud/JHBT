# RE : 지후배틀 (RE:JHBT) — 작업 규칙

> **⚠️ 대답은 무조건 한국어로 한다** (대답 · 코드 주석 · 커밋 메시지 · 패치노트 · 보고). 생각은 한국어로 옮길 필요 없다.

> 이 파일은 매 턴 통째로 읽힌다 → **규칙 · 방법 · 함정만** 둔다. 연혁 · 예전 수치 · 함수 이름은
> `docs/CLAUDE-history-2.md` (R2.21 ~ R3.6) · `docs/CLAUDE-history.md` (R2.18 까지) 에서 **필요한 부분만 grep**.
> 「최근 변경」은 맨 아래에 **최근 2개 버전만** · 그보다 오래된 것은 history-2 로 옮긴다 (2026-11-26 압축).

## ⚠️⚠️ 중요: 패치노트는 압축해서 (사용자 · 2026-12-03 · 여러 번 지적 · 아래 「패치노트 작성 규칙」보다 먼저)
- **유저가 체감하는 변화만 · 한 기능 = 한 줄.** 같은 기능의 세부 (HUD 안의 카드 뒤집기 · 라이프 표시 · 버튼 위치 · 연출 하나하나) 는 **따로 줄을 만들지 않고** 그 줄의 흐린 보충 `s` 로 묶거나 뺀다.
- **하루 시스템 줄은 10개 안팎** · 넘으면 같은 주제끼리 묶는다 (예: 「인게임 HUD 새 디자인 · 카드 뒤집기 · 라이프 마름모」 → 한 줄 `인게임 HUD 새 디자인` + `s` `카드 뒤집기 · 라이프 마름모`).
- 쓰지 않는 것: 내부 구현 · 화면에 안 보이는 값 (속 레벨 · 봇 Lv) · 조금 다듬은 디자인 · 고친 김에 바꾼 작은 UI · 이미 적은 줄의 세부.
- **build 를 더할 때 새 줄을 밑에 덧붙이지 않는다** → 그날 항목 전체를 다시 읽고 묶어서 다시 쓴다 (나쁜 예: R3.14 build 6 첫 판 · 시스템 33줄).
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
- 정식 이름 **RE : 지후배틀** · 부제 **RE:JHBT** · 지금 **R3.14** (build 1 · R3.9 다음은 R3.10 · 버전 비교는 `compareVersions` 의 숫자 정렬).
- **버전은 하루에 한 번만** 둘째 자리 +1 (R3.6 → R3.7). 「하루」는 달력이 아니라 **사용자가 잠들기 전까지** (밤샘은 같은 버전 · 애매하면 묻는다). 같은 날 이어지는 패치는 `<meta name="jihoo-build">` +1 · 패치노트는 그날 항목 하나에 `추가 패치 (build N)` 칸을 맨 위에 더하고 title 을 그날 내용으로 고친다 (셋째 자리 R3.5.1 은 특별한 경우만).
- 버전 메타 `<meta name="jihoo-version">` (이름은 R1 과 같아야 한다 · 예전 화면이 새로고침 안내를 띄움).
- **같은 build 번호로 두 번 올리면 열려 있던 앱은 업데이트를 모른다** → 이미 푸시한 것을 고쳐 다시 올릴 때는 build 를 올린다.
- **잠수함 패치** (사용자가 「잠수함 패치」라고 하면): 패치노트 · 인포그래픽 · build 없이 코드만 커밋 · 머지 (커밋 메시지 머리 「잠수함:」).
- `index.html` 하나가 게임 코드 전체 (빌드 없음 · 약 4MB · gzip 1.2MB) · **지후 그림은 `icons/pt/<이름>-<해시>.webp`** (R3.11 build 13 · 「성능 규칙」의 첫 로딩). 로컬: `python -m http.server 8766` → `index.html?bench=` (로그인 없이 · 시험 함수 `window.__rejhbt` · 개발 주소에서만).
- R1 (v8.1) 코드: `git show origin/archive/v8.1:index.html`.
- **사이트 배포 (GitHub Pages · jihoobattle.kr)**: `_config.yml` 의 `exclude` 로 게임에 안 쓰는 폴더 (infographics · tools · docs · app · 지후초상화 …) 를 뺀다 (225MB 가 되자 10분 제한으로 실패했었다) · 큰 폴더를 새로 올리면 여기에 더한다. 상태: `https://api.github.com/repos/wwwsebon-cloud/JHBT/actions/runs` · 사이트 버전 `curl jihoobattle.kr` 의 `jihoo-version`.
- **서버 규칙** `firestore.rules`: 사용자 PC 에서 **`node tools/rules-deploy.js`** (서비스 계정 키 · `문서/jhbt-app/rules.json` · `--dry` 로 차이만) · 콘솔에 파일 전체를 붙여 넣어도 된다. 사용자가 직접 게시할 때는 **`tools/rules-copy.bat`** (클립보드에 복사하고 콘솔 규칙 화면을 연다).
- **사용자가 터미널 없이 GitHub 웹으로 `index.html` 만 올리는 때가 있다** («Add files via upload») → 다음 작업 시작에 `git fetch` → fast-forward → 패치노트 개수 확인 → 빠진 문서 · 인포그래픽 · 총정리를 채운다.

## 업데이트 때 할 일
1. `index.html` 수정 — `CHARS` 수치와 함께 `passive` · `skill.desc` · `atkText` · `CHAR_INFO` (도감) · 랭크 S `enh6` 설명 · 팁 (`TIPS_MORE` · `BOOT_TIPS`) 의 숫자도 같이. 토큰은 `CHARS[id].tok` 가 먼저 · 없으면 `TOK_COST` · 디펜스는 `DF2_TOK`.
2. 버전 / build 메타.
3. `PATCH_NOTES` — **아래 「패치노트 작성 규칙」** (R3.13~ 새 형식 · 하루 한 항목을 최종 결과로 고친다 · 「추가 패치 (build N)」 칸은 만들지 않는다).
4. 검사: `python tools/comment-check.py` · 스크립트 문법 (큰 `<script>` 를 뽑아 `node --check`) · 헤드리스 전투 · 첫 로딩.
5. 커밋 · 머지 (인포그래픽은 build 마다 만들지 않는다 → 하루의 마지막 업데이트 때 만들고 그때 PNG 를 `SendUserFile`).
6. 이 파일 맨 아래 「최근 변경」 갱신 (최근 2개 버전만 · 모든 세션이 알아야 할 것은 위쪽 규칙 칸으로).

## 패치노트 작성 규칙 (R3.13~ · 시안 https://claude.ai/artifact/DWA68mdapf5KPoaEq8qVDh · 사용자 확정 2026-12-02)
- **한 항목 = 한 줄 · 14자 안팎 · 명사형** (「모집 탭 새 디자인」 · 「~했어요」 금지) · 수치는 `이전 → 이후` (이전 값은 코드 기준) · 흐린 보충 `s` 는 꼭 필요할 때만 12자 안팎.
- **핵심 `hl` 2~4개** (그날의 큰일 한 줄씩) · 갈래 순서 고정: 이벤트 `event` → 신규 지후 `char` → 리워크 `rework` → 필살기 `ult` → S랭크 `rank` → 디펜스 `defense` → 시스템 `system` → 밸런스 `balance` → 버그 수정 `fix`.
- **하루 한 항목**: build 를 올려도 새 칸을 만들지 않고 **같은 항목을 최종 결과로 고친다** (되돌린 변경은 지움 · 수치는 처음 값 → 마지막 값 · 머리 `build: [처음, 끝]` 만 올림 · title 은 그날 내용으로).
- 밸런스는 **지후 한 명 = 한 칸** `{ id, ch: [['+'|'-', 항목, '이전 → 이후']] }` (방향은 플레이어 기준) · 리워크 · 신규 지후 · 필살기 · S랭크는 `{ id, t, s }` · 줄은 `{ tag: new|chg|up|dn, t, s }` · 수정은 `{ t }` (증상만) · **잠수함은 쓰지 않는다**.
- 형식: `{ v, date, title, build: [1, N], hl: [{ t, s }], sections: [{ k, items: [ … ] }] }` · **items 는 한 줄에 하나** (딸깍 패치기가 줄로 찾는다) · 예전 형식 (R3.12 까지) 은 그대로 두고 화면이 `pnxNorm` 으로 바꿔 그린다 · 개수 검사는 맨 위 (오늘) 버전만 줄어도 통과.
- 패치노트에 보이는 버전은 **`v3.13`** (`pnxV` · 데이터 `v` 는 `R3.13` 그대로).
- 화면: 업데이트 창 왼쪽 `pnxPop` · ui4 패치노트 페이지 `pnxPage` (u3 창 `pnx`) · 본문 `pnxBody` · CSS `px-` · `.pnx` · `.pxm`.

## 인포그래픽 (`infographics/`)
- **R3.13~ 패치노트 인포그래픽 = 게임 안 패치노트 화면 그대로**: `node tools/pn-shot.js [버전]` → `infographics/today-<날짜>.png · -2.png …` (1080 × 1350 · `pnxShot` 이 칸이 장 사이에서 잘리지 않게 밀어 둔다 · 서버 불필요 · 한 장이면 세로 가운데) → 커밋 · 푸시 → `post-patch.js --day`. 딸깍 패치기 인포그래픽 버튼도 새 형식이면 이것. 아래 덱 · 클래식 순서는 예전 형식 (R3.12 까지) · 티어표용.
- **순서** (로컬 서버를 켠 뒤): `node infographics/extract.js` → `node infographics/notes2json.js <버전>` → (덱 JSON 손보기) → `python infographics/make.py infographics/<버전>.json` → `CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python infographics/shot.py "infographics/<버전>*.html"`. 파이썬 출력이 cp949 오류면 `PYTHONIOENCODING=utf-8`.
- **build 마다 만들지 않는다** — 하루의 마지막에 그날 총정리 `today-<날짜>.json` 하나로. build 덱이 없으니 공지도 `post-patch.js --day` 로 (「공지 올리기」의 build 덱 합치기는 덱이 있는 날만).
- **덱 레이아웃 (기본)**: 흰 바탕 · 1080 × 1350 (4:5) 여러 장 (`build_deck`) · 표지 (버전 · 「오늘 바뀐 것 N가지」 · 「그 밖에」 칩 10개까지) → **큰 사건 두 개씩 한 장** (`"headlines": [{title, icon, color: orange|blue|purple|green|yellow, lead, points: [{big, small}] 4개까지, chars}]` · **ink 색은 한글이 안 읽혀 쓰지 않는다**) → 밸런스 타일 (`"tiles"` · 3열 × 11줄 · 넘치면 「(계속)」 장) → 「그 밖에」 (`"more": [{icon, title, line}]`). 큰 사건은 내가 고른다 (같은 주제를 묶는다). 예: `infographics/R3.7.json` · `today-2026-11-25.json`. 예전 남색 한 장은 JSON 에 `"layout": "classic"` · `shot.py` 는 `info-height` 가 있으면 자르지 않는다. **인스타그램 캐러셀은 10장까지.**
- notes2json 이 만든 JSON 은 `sections` 형식 → 덱으로 바꿀 때 `tiles` 는 sections 의 `balance` 타일을 옮긴다.
- **타일 규칙**: 패치노트 항목마다 tag 를 따로 (nerf 빨강 · buff 초록 · adjust 는 방향 없는 글 타일) · 설명에 ` · ` 를 쓰면 타일이 나뉜다 (나뉘면 안 되면 「와」 · 「(…)」) · 넘치면 문구를 짧게 · 글꼴 Lilita One + Do Hyeon.
- **headline 제목에 ` · ` 를 쓰지 않는다** (Threads 짧은 글에서 잘린다 · 「와」로).
- **신규 지후**: `node infographics/notes2json.js <버전> --new` → make · shot. **새 지후는 `make.py` 의 `NAMES` 와 `infographics/portraits.json` 에도 넣는다** (안 넣으면 초상화가 빈 원).
- 🛡 · 🆕 처럼 그림 글꼴에 없는 이모지는 빈칸으로 나온다 → 다른 이모지로.
- **하루 총정리** `today-<날짜>.json` (사용자가 오늘은 끝 · 잔다 · 총정리하라고 할 때 · 새 모드는 최종 상태 · 밸런스는 `node infographics/balance-sum.js <처음> <마지막>` 결과에서 고친 타일 · 지저분한 지후는 `balance-sum.js` 안 `OVERRIDE`).
- **티어표**: `"type": "tierlist"` · `infographics/tier-<버전>.json`.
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
- **「배포 · 공지」 탭** (`jobs.js` · 한 번에 하나 · 기록을 0.7초마다 가져감): 지금 상태 (버전 · 안 올린 커밋 · 커밋 안 된 파일 · 인포그래픽 미리보기) · 한 번에 (인포그래픽 → 커밋 → 푸시 → 규칙) · 인포그래픽 (**자동판 = notes2json 남색 클래식** · 이미 있으면 「덮어쓰기」를 켜야 다시 · 내가 만든 덱이면 끈 채로) · 푸시 · 규칙 (차이 보기 / 게시) · 공지 (디스코드 · Threads · 인스타 · 하루 총정리 → **미리보기를 본 뒤에만 「이대로 올리기」**) · 티어리스트 (**정밀 · 간이** 고르기 · 일꾼 5개까지 · `tools/tierlist/tier.js` · apply · make · shot · 커밋 · 예상 시간과 완성 시각 · 속도 기록 `tools/patcher/tier-rate.json` (git 밖) · 없으면 `TIER_DEF`).
- 시험은 다른 포트로: `PORT=8798 NO_OPEN=1 node tools/patcher/server.js` · 적용 시험은 worktree 에서 `JHBT_BRANCH=<브랜치>` (main 이 아닌 브랜치 허용) · 진짜 게시 · 공지 버튼은 시험에서 누르지 않는다 (미리보기 · `--dry` 만).

## 큰 작업 나누기 (세션 · 브랜치)
- 세션은 **동시에 2개까지**. 나눈 세션은 각자 worktree 브랜치에 **자기 지후 코드만** 바꾸고 커밋만 (머지 · 푸시 안 함).
- **공용 표는 메인 세션만**: 버전 · build 메타 · `PATCH_NOTES` · 토큰 (`tok` · `TOK_COST` · `DF2_TOK`) · `TIER_SC` · `CLAUDE.md` · `infographics/`. 안 그러면 머지 충돌.
- 같은 `CHARS` 줄 (체력 · 토큰이 한 줄) 을 메인과 세션이 같이 고치면 충돌 → 그 줄의 토큰은 세션 브랜치를 합친 **뒤에** 메인이 바꾼다. 충돌 해소는 양쪽 줄을 눈으로 보고 줄마다 고른다 (`<<<<<<<` 를 파이썬으로 풀 때 어느 쪽 몇 번째 줄인지 확인).
- 세션 브리프에 넣을 것: 이 파일 읽기 · 파이썬 `newline=''` 치환 · 건드리지 말 것 목록 · 검사 방법 · 마지막 보고에 **패치노트 문구 · 정한 것 · 확인 못 한 것**.

## 브라우저 시험 (AI 시험 모드 · 잠수함 R3.9)
- **먼저 「꼭 지킬 것」 14번**: 짧게 한 번에 끝낸다 (여러 화면 · 반복 측정을 늘리지 않는다).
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
- **간이 · 정밀 두 가지** (R3.10 · `tools/tierlist/README.md` 맨 위): `node tools/tierlist/tier.js quick <폴더>` (한 판 5:5 · 약 4분) · `node tools/tierlist/tier.js precise <폴더>` (**한 경기** · 토큰 · 라운드를 넘어 쌓이는 능력 반영 · 적응형 표본 · 2,700경기 약 6분) → 끝나면 agg 까지 → `python tools/tierlist/apply.py <폴더> <버전> <날짜>` → make · shot. 서버를 안 켠다 · **일꾼 5개까지** (사용자 허용 · 12개는 PC 가 멈췄다) · 이어하기 됨. 공개 티어표는 정밀.
- **클라우드 (리눅스)**: `tools/tierlist/run.sh <버전> [판수=1600] [병렬=4] [부트스트랩=100]`.
- 방식: 간이 = 무작위 10기 5:5 · Lv1 · 60초 · 남은 체력 차이 / 정밀 = 같은 덱으로 라이프 3 경기 · 양쪽 초고수 봇 (`botTok` · 카드는 TIER_SC 로 고름) · 라운드 점수 (남은 체력) 평균 · 공통 Bradley-Terry (`bt.js`) · k-평균 · 진영 바꿔 두 번 · 부트스트랩 · 지난 `TIER_SC` 와 비교 ▲▼. **봇 배치 · 라운드 흐름 (`botTok` · `beginCombat` · `endRound`) 을 바꾸면 `tools/tierlist/match.js` 도 본다.**
- `TIER_SC`: SS 90~100 · S 80~89 · A 65~79 · B 40~64 · C 20~39 · D 0~19 · 없으면 50. **티어표 그림은 숫자 1 ~ 6 티어 여섯 줄** (R3.10 build 6 · 사용자 · SS → 1 … D → 6 · S 를 나누지 않는다 · 색 빨강 · 보라 · 파랑 · 은 · 동 · 갈색) · **티어 자르기는 크기 목표가 있는 k-평균** (`bt.js` `breaks` · 1 · 6티어 약 8기 (152기 기준 비율) · 나머지 고르게 · 무게 `TIER_SIZE_W` 0.05 = 점수가 크게 벌어지는 곳도 본다 · 0 이면 예전) · 한 판으로 못 재는 지후는 ? (`UNKNOWN`) · 2티어 이상 ▲▲ · ▼▼ · 토큰 5 이상 금색 딱지.
- 같은 버전을 이어서 돌리면 agg 전에 `TIER_SC` 를 지난 티어표 값으로 되돌린다. **메커니즘을 바꾸는 중에 돌린 시뮬은 무효.**
- `apply.py` 가 `TIER_SC` · `infographics/tier-<버전>.json` · `tools/tierlist/history/` 를 쓴다.
- **게임 안 생성기** (운영자 · 환경설정 → 개발자 설정 · `#tlgModal` · `// ═════════ R3.2 build 15 티어리스트 생성기`): 종류 정밀 (기본 · `tlgMatch` = 한 경기 · `tools/tierlist/match.js` 도 이것을 쓴다) · 간이 (`tlgFight`) · 계산 `TLB` (= `bt.js` · 바꾸면 둘 다) · 시작 전 예상 시간과 완성 시각 · 돌리는 중 남은 시간 (이 기기 속도 `localStorage rejhbt-tlg-rate`) · 도움말 티어표도 숫자 1 ~ 6 (`tlgTierB`) · 정밀로 등재하면 `ver` 에 「정밀」.
- 지금 `TIER_SC` · `tier-R3.11` = R3.11 build 11 코드 · **정밀** 2,700경기 (2026-11-30 · 일꾼 5 · 약 9분 · 랭크 1 이라 랭크 S · 필살기는 안 들어간다 · 결과 점수가 남은 체력이라 소환체로 싸우는 RC 같은 지후는 낮게 나올 수 있다).

## 신규 지후 체크리스트
- **랭크 S (`ENH_SKILL` 의 6) 는 사용자가 안 줘도 내가 만든다 · 필살기 (`ULT`) 는 사용자가 사양에 줄 때만** (사용자 · 2026-11-28).
- 초상화: **흰 배경 256×256 PNG** (투명 금지) → `PORTRAITS` 에 base64 로 넣고 **`python tools/pic-split.py`** (`icons/pt` 파일로 빠짐) → `python tools/sw_assets.py` · 원본은 `지후초상화/`.
- **시그니처 색**: `python tools/sig-color.py --sheet <확인표.png>` → `SIG_C` · **확인표를 눈으로 보고** 다르면 `SIG_FIX` 에 `'id': '#색'` (두 색 `'#a,#b'`) 후 다시.
- **토큰 `tok`**: 사용자는 3~4 지후만 정한다 · 나머지는 내가 (1 = 물량이 많아도 판도를 안 흔듦 · 2 = 대부분 · 3 = 살짝 비쌈 · 4 = 하나로 판을 바꿈) · 정한 값은 알린다. 디펜스 토큰 `DF2_TOK` 도 (`docs/defense-scores.md` 와 같은 방법).
- `CHARS` 끝에 추가 (도우미는 `reapFx` 앞 `// ── R3.x 신규 지후 도우미 ──`). 안 준 역할군 · 사거리 등은 정하고 알린다.
- `passive` · `skill.desc` 는 **쉽게 · ~니다 · 한두 문장** · 자세한 숫자는 `CHAR_INFO[id]` (버전명 · 「예전엔」 금지 · 지금 규칙만).
- **⚠️ `CHAR_INFO` 값은 조사까지 갖춘 `~니다` 문장** (사용자: 압축체는 일반 설명보다 알아보기 어렵다 · R3.9 build 2): `반경 3칸 · 2초 · 200%` 처럼 ` · ` 로 이어 붙이지 않는다 · 누가 · 언제 · 무엇을 하는지 쓴다 · 효과 목록은 값 안에서 `\n` 으로 한 줄에 하나 · 값에 `<` 태그 금지 · 밸런스 패치도 같은 말투로 고친다 · 숫자는 코드가 기준 (설명을 옮겨 적지 말고 확인).
- **서사 `story`**: ~입니다 · ~해요 · 5~7문장 · **개그 · 병맛** (말도 안 되는 사건 · 반전 · 마지막 펀치라인 · 외양 묘사는 줄인다) · 지후왕국 세계관과 다른 지후를 엮는다. **AI 티 금지**: 인용문 금지 · 능력 숫자 금지 (세계관 숫자 1호 · 314호 · 3년은 괜찮다) · 능력 서술 최소.
- **전설이면 획득 소식 문구**를 `NEWS_LINE` 에 한 줄 (`{n}` = 닉네임 · 한 문장 · 개그) · 영웅 이하는 「○○ 지후를 뽑았습니다」라 필요 없다.
- 뽑기 · 덱 · 도감에 안 나오는 변신 지후 (`prince` 등) 는 `Object.defineProperty(CHARS, id, { enumerable: false })`.
- **메탈 지후 (`def.metal`) 의 최대 체력은 레벨 · 랭크로만 오른다**: 새 최대 체력 버프 (유물 · 이벤트 · 축복 · 아군 능력) 를 만들면 `!u.def.metal` 로 뺀다 · `heal` 을 거치지 않고 체력을 채우면 `def.noHeal` 도 본다.
- 새 상태 · 버프는 `STATUS` · `FX_OF` / `fxList` · `BUFF_SRC` · 매거진 `MZ_STC` · `MZ_STD` · 스테인리스 반전 `ST_REV` 를 정할지.
- 배치 기록 (`S.place[side][t]`) 에 새 필드를 넣으면 친선전 `packPlace` / `unpackPlace` 와 합체 (`moveTile` 의 `canFuse`) 에도.
- 불 · 얼음은 `FIRE_T` · `ICE_T` · 컬렉션 `COLS` · 인접 버프 `ADJ_BUFF`.
- 헤드리스 전투 (오류 · 이펙트 잔상) · **50기 이상에서도 프레임 드랍이 없게** (「성능 규칙」).

## 성능 규칙 (새 지후 · 새 이펙트)
- 이펙트는 **`transform` · `opacity` 애니메이션만** (`box-shadow` · `filter` · `border-color` · `background` · `width` 애니메이션 금지 · 큰 반투명 그라데이션 원을 매번 새로 만들지 않는다).
- CSS 에 **`[style*=…]` 선택자 금지**.
- DOM 위치 · 크기는 프레임마다 한 번 이하 (`tick` 은 한 프레임에 여러 번 · 바뀐 값만 · `translate`).
- 매 스텝 `A.status` · `A.buff` 를 다시 걸지 않는다 (걸려 있으면 남은 시간만 늘린다).
- 자주 생기는 이펙트는 `CV.on` 이면 **전장 캔버스** (`CVF.under/over` · `fxRing` · `FXC.beams`) · 큰 원 · 긴 빛줄기 · 여러 유닛을 잇는 선은 DOM 금지 · 이펙트 DOM 은 `S.fast` 때 만들지 않고 끝나면 지운다 (`u.fx` 에 넣으면 자동).
- WebGL 층 (`GLC`) 은 원 · 빛 · 글씨만 → 경로 · 그라데이션 · clip 은 2D 층. **새 이펙트 좌표는 `W.x(x, y)` · `W.y(x, y)`** (3D 원근). DOM 을 지후 위에 띄울 때 화면 좌표는 `proj3(x, y)` (`P3.m` 일 때 · `cvPick` · `df2UpPos` 참고) · **디펜스 · 협동 디펜스는 평면** (`P3.m` 없음).
- 넓은 범위 스킬 피해 숫자는 `dealDamage(..., { skill: true, lite: true })`.
- **`will-change` · transform 요소를 전장 크기로 크게 만들지 않는다** (폰 GPU 깜빡임) · **전장 위 HUD 에 반투명 opacity 금지**.
- 확인: `?bench=50&ids=<지후,…>` (FPS · 최악 프레임 · 계산 ms) · 데스크톱은 렉이 안 보이니 CPU 스로틀 ×4 · ×6.

- **첫 로딩 (느린 인터넷 · R3.11 build 13)**: `index.html` 을 다 받아야 게임이 켜진다 (gzip 1.2MB = 400kbps 에서 약 30초 · 예전 7.7MB 는 3분) → **큰 그림 · 소리를 페이지 안에 base64 로 두지 않는다** (스킨 · 적 그림도 `pic-split.py` · `icons/pt` 파일은 내용이 바뀌지 않으니 덮어쓰지 않고 새 파일로 · `index.html` 과 **같이 커밋**) · 시작할 때 막는 바깥 CSS · 스크립트 금지 (글꼴은 맨 위 스크립트가 뒤에서 · 느리면 `window.__slow` 부팅 뒤에) · 받는 동안의 진행률은 `#boot` 바로 뒤 스크립트 (`__b4pre` · `K` = 남은 크기 / 여기까지 크기) → `runBoot` 가 이어 감 · 서비스 워커는 부팅이 끝난 뒤 등록하고 로비에서 `fill` 로 천천히 (페이지 응답이 10초 없으면 받아 둔 게임) · 그림이 늦게 올 수 있다 (캔버스는 `cvImg` 가 알아서 다시) · 재기: `node tools/aitest/slow.js 400 --again` · 오프라인: `node tools/offline-test.js`.

## 전투 엔진 핵심
- 전투 난수는 `rng` 하나만 (친선전 두 화면 · 리플레이가 같아야 한다) · **전투 코드에 `Math.random` · `Date.now` 금지** (연출은 `Math.random` · 재화 · 지후 추첨은 `er('갈래')` (「계정 · 서버」)). 배치 때 정하는 무작위 (변이 성공작 등) 는 결과를 배치 기록에 저장한다.
- 스킬 도우미 `A` (`A.dmg` · `A.status` · `A.buff` · `A.line` · `A.zone` · `A.boom` · `A.knock` · `A.later` (전투 시간 예약) · `A.transform` · `A.spawnChild` · `A.portrait`) · 훅: `onStart` · `tick` · `customAttack` · `preHit` (일반 공격이 닿기 직전 · true 면 그 타격은 끝) · `onHit` · `onKill` · `onUnitDeath` · `onLethal` · `onDamaged` · `onCrit` · `steer` · `takenMult` · `atkMult` · `ivOf` · `pickTarget` · `gauge` (**스킬 있는 지후에 gauge 를 달면 SP 막대 대신 그게 보인다**).
- 즉사 `instaKill(src, t, label)` · 피해 `dealDamage` (받는 피해 감소 최대 90% · 최소 1) · 체력 비례 피해는 `pctD(t, v)` 로 (성 5% 한도) · 받는 피해 버프 키 `tk` · SP 는 `skNeed(u)` · `buffSum` 은 스테인리스의 음수 `tk` 를 뒤집지 않는다.
- 투사체 `S.shots` · 관통탄 `S.lines` 는 목록을 비우고 돈다 (`filter` 한 번으로 바꾸지 말 것).
- **`u.ghost` 면 물리가 안 움직인다** (위치를 직접) · 성뿌수기 · 디펜스는 쓰러진 유닛을 2.5초 뒤 `S.units` 에서 치운다 (`cwPurge` · 오래 들고 있는 코드는 깨진다 · 새 소환은 `cwFull` 확인).
- 전장: 가로 (`isEW()` · 릴스만 세로) · 진영마다 세로 3 (`CFG.COLS`) × 가로 5 (`CFG.ROWS`) = 15칸 · `ROW_KIND` [0 전열, 1, 1, 1 중열, 2 후열] · `MAX_UNITS` 15 · 라운드 60초 · 레벨은 경기 안에서만 (최대 Lv5 · 디펜스만 내부 Lv6 · `CFG.LEVEL_ADD` 0.25) · 출격제한 `OVL_LIM`.
- 랭크 (A · A+ · S · SS · SSS · `ENH_MAX` 5 · 이름 `rkN` · **숫자로 보여 주지 않는다**) · 랭크 S 고유능력 `enh6(u)` · SSS 필살기 `ULT` (`u.ult` · `ultStep` · 내 카드 줄 `#ubar` 를 눌러 `ultTap` · 쓸 조건 `ultOk` · 친선전 · 성뿌수기 없음) · 「랭크마다」 수치는 `rkX(u)`.
- 배속: 누구나 1.5배 · VIP 2배 · 디펜스 2배 (`dfSpd`) · 협동 디펜스 1× → 2× → 3× (`CO.SPD3` · 3배 기억 `rejhbt-speed3`) · 25초 뒤 자동 1.5배 · 루프는 한 프레임에 최대 4스텝 (3배속은 6 · 그 이상 배속은 느린 기기에서 안 나온다).

## 게임 규칙 요약 (수치는 코드가 기준)
- 유저 레벨: Lv.1→2 100 XP · 그 뒤 5% 복리 (`xpNeed`) · 레벨업 보상 `CFG.LEVEL_REWARD` ◆150.
- 모드: 일반전 (봇 · 온라인 대기열) · 친선전 · 아케이드 (미러전 · 랜덤전 · 지후의 탑 · 경쟁전) · 샌드박스 · 이벤트 모드 · **디펜스 (R3.6 새 디펜스 · R3.7 정식)** · **협동 디펜스 (R3.9 · 봇 동료)**. 성뿌수기 · 예전 디펜스는 숨김 (코드는 있다).
- **초보자 보호는 표시하지 않는다** (R3.10 build 4 · 사용자): 일반전 처음 5판 봇 능력치 `CFG.EASY_MULT` 0.9 · 배너 · 봇 이름표 · 로비 띠 · 환영 카드 · 도움말 · 패치노트에 쓰지 않는다.
- **한정 지후** (R3.12 · 한정 등급은 없앰): 기존 등급 + 서브 역할군 「한정」 = 정의에 `lim: '<이벤트 id>'` (`isLim` · `roleTxt` 「컨트롤러 / 한정」 · 등장 연출 LIMITED) · **추첨 목록은 늘 `byRarity` · `pubIds`** (한정이 빠진다 · `Object.keys(CHARS)` 를 등급으로 직접 거르면 뽑기에 나온다) · 가진 것을 고르거나 보여 줄 때만 `rarAll` · 안 가졌을 때 글 `limTxt` (이벤트 중 「겨울 이벤트」 · 끝나면 「얻을 수 없어요」) · 이벤트가 시작되기 전에는 안 보인다 (`seeId`) · 조각 · S랭크권은 자기 등급 것을 쓴다.
- 덱 5기 · 등급 일반 / 희귀 / 영웅 / 전설 · 모집 `CFG.GACHA` · 천장 80 · 픽업 (`puToday` · `puList`) · 중복은 조각 · 랭크업 = 조각 + 골드 (`RK5.SH` · `RK5.G`).
- 토큰제 (`TOK.BASE` · `TOK.UPS` · `tokCost`) · 봇 난이도 1~10 (`BOT_D` · 유저 MMR `mmr()` · `botDPick`) · 봇 덱 `botTierDeck` · 봇 랭크 `botRanks`.
- 화면: 로비는 **ui4** (화이트 · 그레이 · 블랙 미니멀 · 각진 모서리 2~4px · 글꼴 Do Hyeon `u4-dh` · Chakra Petch `u4-cp` · 강조 `#f04a14` · `?ui4=0` 이면 ui3) · 값은 `u3Vals` → `u4Extra` · 템플릿 `ui4Tpl` · CSS 는 `--u4-*` 변수와 `u4-` 클래스 (**새 UI 에 인라인 색 금지**) · `#ui2` 밖 창은 `body.u3-on` 테마를 ui4 로 덮어 쓰고 · 변수가 없으니 색을 CSS 에 직접 + `body.u4-dark` 덮어쓰기. 리더보드는 두 군데 (`#lbTabs` 옛 창 · `u3Vals` 의 `lbTabs` 로비) — 탭을 더하면 둘 다.

- **칭호** (R3.8 build 12 · `// ═════════ R3.8 build 12 칭호`): 표 `TITLES` (34종 · 없앤 id 는 `TT_GONE` · id 는 영문 소문자·숫자 12자까지 · `v` 가 있으면 프로필로 알아서 지급 (`titleCheck` 3초마다) · 없으면 그 일이 일어나는 곳에서 `titleGive` · `ttAdd(side, id, 일반전만)`) · 기록 `profile.titles` · `title` (장착) · `tc` (세는 값) · 표시는 `titleHtml` (`em.jttl` 금색 · 0.55초 펌핑) · 랭킹은 닉네임 아래 (테두리 이름 대신) · 매치 `S.pf[진영].ti` · 순위 문서 `ti` (rules `tiOk` · `gm` 은 운영자만 · 게시 전이면 `FB.noTi`) · **새 지후 능력으로 칭호를 만들면 훅에 `ttAdd`** · 후원자는 운영자가 고객지원 「받은 편지」에서 우편 (`kind: 'title'`) · 후원 계좌 `SUP_PAY` («커피 사주기» 탭). 보유 인원은 `r2lb.tl` (가진 칭호 목록 · rules `tlOk`) 을 `titleCountLoad` 가 `getCountFromServer` 로 센다 (칭호 탭 · 1시간 캐시 · 칭호마다 읽기 1).
- **고객지원** (R3.8 build 11 · `#supDesk` · `supOpen` · 메뉴 「고객지원」): FAQ `SUP_FAQ` (규칙이 바뀌면 답도) · 편지 `letters/<uid>_<날짜>_<0~4>` (읽기 운영자만 · 운영자는 `supWatch` 알림 · 「받은 편지」 탭) · 리뷰 `reviews/<uid>` (stars = 별 × 2 · 첫 리뷰 보상 `profile.rvRw`) · **답장** (R3.11 build 12 · `supReplies/l_<편지 id>` · `r_<리뷰 uid>` · 편지 · 리뷰 문서는 안 바꾸니 예전 것에도 답장 · `to` = 받는 uid 1~2개 (가입하면 uid 가 바뀌어 게스트 편지는 그 닉네임 계정에도) · 운영자 `repBox` · `repSend` · 유저 `repWatch` · 탭 「받은 답장」 · 읽은 시각 `profile.repAt`) · **새 답장 · 리뷰 부탁 창** `#supAsk` (`askTick` · 로비가 조용할 때 `skinAdIdle` · 리뷰는 `ASK` 20판 또는 Lv.10 · `profile.rvAsk` -1 = 끝 · 아니면 다시 물을 시각 · 자동 창은 `supOn()` 으로 기다린다) · **규칙 게시 필요**.
- **닉네임 규칙** (R3.8 build 11 · `nickRule`): 새로 정할 때만 2글자 이상 · 홀로 쓴 자모 금지 (rules `newNickOk` 는 새 등록만). 무작위 닉네임 버튼은 없앴다.
- **첫 실행 안내** (R3.10 build 4 · `#ob` · 스튜디오 로고 스크립트 바로 앞): 흰 화면 언어 선택 (한국어만 · 나머지 준비 중 · **누르면 바로**) → 스튜디오 로고 (`window.__obHold` · `__obGo`) → 부팅 → 인트로 만화 · 기록 `localStorage rejhbt-ob` · `?ai=1` · `?bench=` 는 건너뛰고 `?ob=1` 이면 다시. **개인정보 처리방침 안내와 업데이트 알림 (선택 · 기본 체크) 은 튜토리얼 뒤 입국 신청서** (`nickStep` 의 `.ns-pv` · 「입국」을 누르면 동의로 봄 · 알림은 누른 순간 `requestPermission` · 끄면 `profile.pushAsk`) · 방침 전문 `privacy.html` · 이용약관 `terms.html` (jihoobattle.kr/… · 바꾸면 `.ns-pv` 문구 · 두 문서 서로 맞게).
- **전투기록 · 관전 (운영자 · 잠수함)** (`// ═════════ 잠수함 · 전투기록 (모든 유저) · 관전`): 판이 끝나면 `mrSave` → `mrp/<uid>_<0~19>` (사람마다 최근 20판 · 리플레이 gzip 약 3KB · 디펜스 · 협동은 결과만 · 개발 주소 `liveTest()` 는 안 올림) · 개발자 도구 「전투기록」 탭 `opRepLoad` → `replayStart` · 관전 `spvOpen` (「접속 중」 · 유저 카드의 👁): 운영자가 `watch/<uid>.until` 을 쓰는 동안만 유저 화면이 `spec/<uid>` 를 2초마다 올린다 (`spxState` · 평소 0회) → 리플레이 엔진 (`S.replay.live` · `tmax` = 유저가 지나온 시각보다 앞서 계산하지 않음 · `still` = 배치 모습) · 디펜스 · 튜토리얼 · 샌드박스는 위치 배치도 (`spvDraw`) · **새 경기 상태 칸은 `rpSnap` 에 들어가야 리플레이 · 관전이 맞는다** · **규칙 게시 필요** (`mrp` · `watch` · `spec`).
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
- **오늘 도착** (R3.10 build 4 · `#digest` · `digOpen` · `digRows`): 켤 때 · 입국 신청 뒤 (환영 `{ hello }`) 창 (업데이트 · 복귀 출석 · 출석 · 이벤트 공지 · 튜토리얼 우편) 을 한 장으로 · **아무 곳이나 누르면 모두 받고 닫힘** (지후 없는 우편은 바로 받음 `digMail`) · 「보기」는 그 창으로 · 아래 넘기기 버튼 `#popBar` 은 꺼 둠 (`popDraw` 의 `show = false`) · **켤 때 새 알림 · 보상을 만들면 `digRows` 에 한 줄**.
- **켤 때 뜨는 창** (R3.8 build 7 · `// ═════════ R3.8 build 7 시작 팝업 줄`): 한 번에 하나 · 아래 같은 자리 버튼 `#popBar` 로 넘긴다 · **새 자동 팝업을 만들면 `popCur()` 에 더하고** 다른 창이 있으면 기다리게 (`attAuto` · `evbTick` · `e7Pop` 처럼) · 창 안의 같은 일 버튼은 `body.popq` 에서 숨김 (`.pop-own`) · 출석부는 받으면 바로 닫힘 (`attTake`).

## 공중 유닛 (R3.9 build 4 · `// ── R3.9 build 4 신규 지후 도우미`)
- 정의에 `air: true` → `makeUnit` 이 `u.dfFly = true` (디펜스 플라잉한철과 같은 표시) · `S.airN`. 역할군 글자는 `roleTxt(c)` (「딜러 / 공중」 · 로직의 `c.role` 은 그대로 · **역할군을 보여 주는 새 화면은 `roleTxt`**).
- 사거리 6칸 (`DF2.FLY_R`) 미만이고 공중이 아닌 지후: `foes(u)` 에서 공중이 빠진다 (공격 · 스킬 · 범위 모두) · `canTarget` · `dealDamage` · `addStatus` (`artCur` 기준) 도 막는다 · 공중끼리는 서로 친다 · 공중과 땅은 서로 밀지 않는다 (`physSolvePair`).
- 판정: 한쪽에 공중 유닛만 · 다른 쪽에 공중을 못 치는 지후만 (공중 없음 · 모두 사거리 6 미만) 1.5초 남으면 공중 쪽 승리 (`airWin` · `stepCombat` · 성뿌수기 · 디펜스 제외 · 사용자 확정). RC 지후 본체가 살아 있으면 공중 쪽이 아니라 판정이 안 난다.
- 디펜스에서 다시 태어나는 지후의 소환체 · 분신은 칸 번호 열쇠로 이어 쓴다 (`rcO` · `beeO` · 웨이브가 바뀌면 `tick` 에서 채움).
- **진영 축복** (R3.9 build 5 · 축복 지후 `blessj`): 풀 `S.bls[side] = { v: {열쇠: 합}, list }` (경기 내내 · 디펜스 `df2Wipe` 에도 안 지움 · **`S` 는 하나뿐이라 경기마다 쌓는 칸은 `matchBase` · `tlgFight` · `harness.js` 에서 비운다**) · 표 `BLS_N` (보통) · `BLS_B` (더 좋은) · 창 합계 `BLS_SUM` · 계산 연결은 `S.bls ?` 로 (`effAtk` · `aspdRate` · `moveToward` · `dealDamage` · 치명타 · `evSp` · `tokRound` · `makeUnit` 의 `blsMake` · 일반 공격 `blsHit`) · **새 축복 열쇠를 더하면 `BLS_SUM` 과 계산 연결도** · 전투 화면 `#blsBtn` · `#blsPan` (`blsUi` · 다크 변환 `SKIP` 에 `#bls`).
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
- 최고 기록 `profile.dfBeta` (예전 디펜스 `dfBest` · 리더보드 `r2def` 와 따로) · 열쇠 기록 `profile.df2Key` · 도감 `profile.dfSeen` · 측정 방법 `docs/defense-scores.md`.

## 협동 디펜스 (R3.9~ · `// ═════════ 협동 디펜스 (CO`)
- 1단계 = 봇 동료 (지금) · 2단계 = 친구와 방 만들기 (온라인 · `docs/next.md`). 디펜스 엔진 (DF2) 위의 변형: `S.arc = { kind: 'defense', co: true, mate }` → `isDf()` · `S.cw.v2` 그대로 · `S.cw.co` 면 갈래.
- 설정 `CO` (FW 바로 위 · 전장 `CO.MAP` 1160² · `coMap()` 이면 `FW` · `tileXY` · `tileSize` 가 협동 배치) · 아래 = 나 · 위 = 동료 · **동료 지후도 같은 side (아군)** · 동료 로스터 칸 번호는 `TILES` 를 더한 15~29 (`u.coP` · SQUAD 줄에서 뺀다).
- 동료 로스터 · 토큰은 `c.co[1]` · **`coAs(1, fn)` 으로 `c.tok` · `c.ros` · `c.deck` … 를 바꿔 쓴다** (그동안 `c.coI = 1` · `df2Render` · 퀘스트 · 소리는 건너뜀) · 둘 다 돌 때 `coEach` · uid 로 찾을 때 `coRos` (`c.ros.find` 만 쓰면 동료 지후를 못 찾는다).
- 적: 길 위 거리 `u.coS` 로 위치를 직접 (`coMove` · 넉백 · 매혹 · 최면 · 도발 · 공포 무시 · 기절 · 빙결 · 잠금 · 감속은 통함) · 보스가 아닌 적 (준보스 포함) 은 `u.coN` (체력 비례 · `flatD` 감소 없음) · 보스는 디펜스 그대로 · `coStep` (df2Step 대신) · `coNext` · `coSpawn` · 패배 `CO.LOSE` (50).
- 웨이브 구성 `coPlan` · 체력 `coHp`: 그냥한철 `CO.HP` (200) × 웨이브 · 30% 빠른한철 (×0.75 · 이동속도 ×2) · 10웨이브부터 25마리마다 두꺼운한철 (×3) · 20웨이브부터 20마리마다 무작위 준보스 (×2 · 능력은 `df2Mut`) · 마릿수 `c.coTc` · `c.coMc` (보스 · 네크로 소환 제외) · 네크로맨서는 셋을 한 마리씩 (×0.5 · `coRaise`) · `CO.BOSS2` (50) 웨이브부터 보스 둘 · 수치는 `CO.FAST` · `THICK` · `MU` · `NEC`.
- 소환 비용 `df2SumCost` = `df2Cost` + 0.5 × 그 지후를 소환한 횟수 (`c.sc` · 나 · 동료 따로 · `CO_K` · 합체 · 10웨이브에도 안 줄어든다) · **비용을 보이거나 비교하는 곳은 `df2SumCost`**.
- 머리 위 업그레이드는 없음 (`df2UpTap` · `df2Field` · 영구 업그레이드는 「디펜스」) · **합체는 손으로**: 카드를 안 고른 채 내 지후를 누르고 (`coTap` · `c.mgU` · 머리 위 안내 `coPickDraw`) 같은 지후 · 같은 레벨을 누르면 `coFuse` (누른 쪽 자리 · 자동 합체 아님 · 고른 카드와 **같은** 지후가 있는 칸은 새로 소환 · **다른** 지후를 누르면 카드를 풀고 합체 고르기 `coMergeTap`) · 봇은 `coBot` 이 짝을 찾아 `coFuse` · 처치 보상 · 클리어 보상은 **둘 다** 받는다 (`coKill`).
- 방어 실패 (디펜스 · 협동): `cwEnd` → `dfFail` (2초 슬로우모션 `S.slowK` · `.df-fail`) → `cwEndGo` (phase `final` = 캔버스 그대로 · `cvEnd` 를 부르면 한철이 바닥에 눕는다) → 결과 화면 (`df2End` 에서 phase 정리).
- 보급 `CO_BUFF` (`coBuff` · `c.coB` 쌓임 · 아군 공격력 · 공속 · 이속은 `c.k` → `dfA` / `dfK`) · 기록 `profile.coBest` · 열쇠 `profile.coKey` · 로비 `profile.coOn` (`coModeSet` · 다른 모드 고르면 끈다) → 매칭 창 `#coLobby` (`coOpen` · `coGo`) · HUD `#df2Base.co` (필드 게이지) · `#coMate` (왼쪽 가운데 · 화살표 `.com-t` 로 접기 · `localStorage rejhbt-co-mate`) · 보급 카드 `.co-drop` · 결과 `.coe`.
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
- 소식 `events` (type 은 rules 의 목록에 있어야 한다 · `ban` 은 운영자만 · 모양과 문구는 `newsItem` · 새 종류는 rules · `newsItem` · CSS `.nwk-*` 를 같이 · 닉네임 없는 손님은 `guestPost`) · 접속 중 목록 `pres/<uid>` (닉네임 있는 사람) · 동접 수는 `pulse` (손님까지 · `nowQ`) · 리더보드 `r2lb` (필드는 rules `hasOnly` 에 있어야 한다 · 규칙 게시 전이면 `FB.noXx` 로 빼고 다시 올리는 패턴).
- 서버에 쓰는 기능은 실서버로 시험하지 않는다 → 코드 · 규칙만 맞추고 「실서버 미확인 · 규칙 게시 필요」를 알린다.
- `dlg` 가 다른 dlg 에 밀리면 `null` — 꼭 골라야 하는 창은 null 이면 다시 묻는다.

## 안드로이드 앱 (APK)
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
1. 사용자가 준 것 (이름 · 등급 · 수치 · 능력 · 초상화) 과 안 준 것을 나눈다 → 안 준 것 (역할군 · 사거리 · 이동속도 · 토큰 · 디펜스 토큰 · 랭크 S · 필살기) 은 **비슷한 지후를 grep 해서 맞춰 정하고** 대답에 적는다.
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

## 최근 변경 (R3.13 · 2026-12-02 · build 1~14)
- build 11: **랭크 · 시즌 트로피** (`// ═════════ R3.13 build 11 랭크 · 트로피 · 시즌` · 시안 https://claude.ai/artifact/MRWPdieKX8DhbUiBE6SXku): 랭크 = `rankOf(level)` = ⌊레벨 ÷ 4⌋ + 1 (영구) · 경험치 `xpNeed` 등차 (100 + 10 × (레벨 − 1) · 옮김 `p.xp2`) · 레벨업 ◆ 없음 → 랭크업 ◆1,000 (`addXp.ru` · 창 `showRankUp` `#rkUp`) · 트로피 `profile.rt` (`rtGet` · 일반전 · 온라인 일반전만 `rtMatch` · 승 +10 · 패 −⌊(랭크 − 1) ÷ 2⌋ 최소 1 최대 20 · build 13 · 상대 레벨 차로 ±2 `RK.OPP` · build 14) · 서버 `r2rank/<시즌>_<uid>` (`rtPush` · `rkSeasonRows` = 시즌 하나를 읽어 여기서 정렬 · 색인 없음) · 리더보드 「레벨」 탭 → 「랭크」 (`lbRk` · 엠블럼 `rkEmb(랭크, 높이, lite)` · 배지 `rkBadge`) · 지난 시즌은 기타 탭 `ss<번호>` (`lbEtcSync` · 최근 6시즌) · 지난 시즌 1~3위 우편 `rkSeasonReward` (`RK.RW` · 로비에서 1분에 한 번) · **시즌은 경쟁전 · 시즌 패스와 같은 `compSeason()`** (`COMP.SEASON0` 2026-10-21 → 시즌 4 = 12-02 · 규칙 `compSeasonAt` 과 같게) · 조기 종료 보상 `rkEarlyMail` (시즌 4 동안 한 번 · 초기화권 · 7일) · **규칙 게시 필요** (`r2rank` · `compSeasonAt`).
- **레벨 대신 랭크를 보여 줄 곳을 더하면 `rkEmb` (목록은 `lite` · 하나만 크게면 움직이는 판)** · 엠블럼 CSS 는 `rke-` (기존 `.rk-*` 와 따로).
- build 8~10: 튜토리얼 모집도 서명 연출 (`gpOpen({ tut })` · `TUT.pull(signed)`) · 튜토리얼 중 오른쪽 줄 버튼 막음 · 튜토리얼 반짝이는 칸 겹침 (`dimTick` 이 겹치는 구멍을 합침) · 봇 토큰 보너스 난이도별 (`BOT_D[].add` · 초보자 보호 0) · 신규 20판 2연패 구제 · 레벨 곡선 `BOT_LV_C` 가파르게 + 레이팅 중심이 곡선 − 0.5 아래로 안 내려감.
- build 8: **레벨업 지후 리워크** (`LU` · `luStart` · `luSet` · `luAdd` · `luFuse` · `luDraw` 캔버스 k `njluh` · 배치 칸 `luPHead`): 레벨 (`lv`) 은 늘 1 · **[레벨] = 배치 기록 `ll`** (카드 겹치기 +1 · 전장끼리 합 · 친선전 18번째 칸 · 디펜스는 로스터 `ll` = 업그레이드 +1 · 협동 합체는 합 · 전장 정리에도 남음) · 능력치는 `_luB` (처음 값) × [레벨] · S랭크 [경험치 보존] 30% (`enhOf`) · 필살기 [단체 레벨업] `ultLevel` · 콤보 공격력 50 · 1.2초 · 저장 20% (`CMB.SK`) · 성검 15% (`HS.P`) · 성검 SP 는 배치 기록 `sp` 로 라운드를 넘는다 (`hsRow`).
- build 6: ui4 로비에 없던 **시즌 패스는 광고판 (`u4-adbn`) 의 한 장** (이벤트 → 시즌 패스 → 스킨 · `u4.bn.sp` · 장 수가 바뀌면 `.p1` · `.p2` CSS · 왼쪽 화살표 `prev`) · **라이플은 디펜스 · 협동에서도 패시브** (R3.12 build 6 롤백) · 빨라진 공격속도는 2웨이브마다 처음으로 (`u.rfW` = `wave >> 1` · tick 에서 `onStart` 다시) · **디펜스 전장 정리 (`df2Wipe`) 뒤 지후는 있던 자리에서** (로스터 줄 `r.px` · `r.py` → `df2Reborn` 이 쓰고 지움) · 업적 `dfWave` (디펜스 · 협동 도달 웨이브 누적 · 30마다 ◆50 · `df2End` · `coEnd` · 업적 단위 글자는 `ACH` 의 `u`) · 저격 공격력 1100 → 940 (build 그대로) · **디펜스 적 체력은 도감 값 (= 실제) 으로 말한다** → 코드는 그 2배 (`DF2.HARD` 0.5) 를 `DF2.LATE.set` 에 (구성 예산 `hp0` 은 그대로) · 출현 빈도는 `df2Plan` 가중치 `wk` + 웨이브당 `cap` (cap 이 막으면 가중치만 올려도 안 는다) · 보스 `once` = 스킬 한 번 (타락한 사신).
- build 5: **성검 이펙트 새 디자인** (시안 https://claude.ai/artifact/6ChhsfjZwwoC1tYaUtrr6L · `hsDraw` · `hsSword` · `hsParts`): 단색 세 겹 빛 덩어리 · 위로 긴 가시 섬광 · 바닥 성역 문양 (`W.x` · `W.y` 바닥 좌표) · 균열 · 구덩이 · 검은 날 1/3 이 땅속 (clip + 앞 흙더미) · 깃털 14 (천상 34 · 빛의 날개) · 빛살 · 더하기 합성 빛 번짐 (`glow`) · **성검만 성능 규칙 예외 (사용자 · 그라데이션 · 많은 깃털 허용)** · 손잡이 위 후광은 사용자가 뺐다.
- build 4: **성검 리워크** (`HS` · `hsHit` · `hsDrop` · 이펙트 `hsDraw` · `hsSword` · 파편 `hsParts` = 전장 캔버스 k `hsw` (빛기둥 · 섬광 · 바닥 불빛 · 파동 · 돌 · 흙먼지 · 단색 레이어 만화풍) · 공격력 40 (고정) · 사거리 4.8 · SP 는 성검이 떨어질 때 `njSpAdd` 만 · [신의 축복] 에 맞은 적은 공격력 −50% 5초 뒤 디버프 면역 `pure` 8초 (`HS.IT` · 사용자 의도)) · 필살기 4종 (`ULT` 맨 위 · 폭주족은 `now1` = 경기 첫 라운드만 바로 · 스키드마크 `bkSkid` 는 `A.later` 반복 + 캔버스 k `skid`) · 강령술사 필살기 누적 `S.scU` (`matchBase` · `tlgFight` · `harness.js` 에서 비움) · 디펜스 준보스 스킬 한 번 (`DF2.MUB` [2] · 능력마다 `at`) · 준보스 탄 이펙트 `dfxShot` / `dfxDraw` · 웨이브 적 수 `DF2.CNT` · 보스 버블 / 보호막은 사거리 6칸 (`df2Taken`).
- build 4: 솔로 디펜스는 적이 남은 채 웨이브가 넘어가면 쓰러진 지후를 **필드가 빌 때** 다시 (`c.rbW` · `df2RebornAll`) · 협동 아군은 자기 진영 절반 안에서만 (`physWalls` 의 `u.coH`) · 지후 상세가 열려 있으면 로비 1초 갱신을 쉬고 뒤 목록은 얼린다 (`data-u2frz` · `u4.frz`) · 점검 창은 매초 글자 · 막대만 · **알림창 `#dlg` ui4 디자인** (머리 띠 `.dh` · 주황 오프셋 그림자 · 좁으면 버튼 세로).
- build 3: 로비 위쪽 패치노트 버튼 (ui4 `.u4-pnb` · 모서리가 접힌 종이 + 버전 `pnVer` · 공지가 있으면 접힌 모서리 주황 `annCls` · 올리면 검정으로 뒤집힘 · ui3 는 그대로).
- **모집 공고 연출** (`// ═════════ R3.13 모집 공고 연출` · 시안 https://claude.ai/artifact/ALQgP1pyjBuJUJRQTZq36A 의 `Board`): 5 · 10회 모집 (무료 · 초보자 포함 · ui4 · 튜토리얼 아닐 때 `gpWant`) 은 버튼 → `gpOpen` (포스터 서명) → 한 획 서명이 끝나면 `gpGo` → **그때 `pull(..., signed)` 이 다이아를 쓰고 뽑는다** (뒤로가기는 아무것도 안 씀 · 무료 10회는 `p10f.n` 되돌림) → `gpShow` (게시 중 → 게시 완료! → 지원 댓글 = 지후 · 일반 → 전설 순 · 전설은 `gpLegend` 맞서명) → `gpDone` (마감 · 다시 모집은 다시 서명) · 1회 · 상자 · 우편은 예전 `showReveal` · 연출 중 온 보상 연출은 `GR.q` 로 기다린다.
- 연출 CSS 는 시안 CSS 에 **`gp-` 접두사** (클래스 · 키프레임 `gp_`) · 마크업은 `gpCls` 가 `class="…"` 에 붙인다 (JS 에서 클래스를 다룰 때는 `gp-` 를 직접) · 화면은 1280×720 무대 `#gpSt` 를 `--gps` 로 맞춘다 · 다크 자동 변환 `SKIP` 에 `#gpOv` · `.gp-`.
- 잠수함: **조회수는 댓글이 달릴 때만 한 칸씩** (`gpVSeq` 수열 · 게시 완료 뒤 저절로 오르지 않는다 · 한 번에 확 오르지 않는다) · **마지막 댓글 직전 값 (10회 = 9번째) 이 힌트**: 300 이상 전설 · 200 이상 영웅 · 100 이상 희귀 · 그 밑은 일반뿐 (그 앞 값은 무작위) · 추천 번쩍임 · 오른쪽 위 알림은 없앰 · **서명다움 `gpSigQ`** (모양만: 크기 · 비율 · 곧음 · 왼→오 진행 · 굴곡 · 뾰족한 꺾임 · 자기 교차 · 들쭉날쭉함) 이 그 모집의 전설 확률을 ±0.1%p (`GP_ADJ` · `rollRarity` 가 일반에서 빼고 더함 · 화면에 안 알림) · 제목 (급구) · 중복은 딱지 자리에 「중복」 · 다시 쓰기 버튼 없음 · 딱! 순간 서명 획 위 파티클 8단계 (`gpSigEval` 의 `lv` · 표 `GP_SPK` · 1~2 대충 · 3~5 기준 몇 개 · 6~8 서명다움 + 풍부함 · 확률 보정은 그대로 3가지) · 알림 (개념글 등극 포함) 없음 · 댓글 간격 `GP_DUR` 일반 · 희귀 · 영웅 15% 빠르게 (전설은 맞서명 길이 그대로).
- 지원 댓글 문구 `GP_TX` (사용자가 준 59개 · 토씨 그대로 · 무작위 · `넌 나가라` 는 첫 댓글 금지 `GP_NOFIRST`) · 날짜는 `gpD` (한국 · 서버 시각).
- 모집 탭 (ui4) 새 배치: 왼쪽 배너 · 모집권 · 마일리지 / 오른쪽 큰 패널 (`.u4-rcx` · 값 보정 `u4RecruitFix` 의 `en1` · `lt` · `one` · 확률 `o.cls`) · 버튼은 패널 오른쪽 아래 (`.b1` · 주황 `.b2` = 연출의 다이아 조각 위치).
- build 2: **패치노트 리뉴얼** (위 「패치노트 작성 규칙」 · 인포그래픽 = `tools/pn-shot.js` · `ai.js` 에 `g.clip` · 공지 `post-patch.js` 는 `pnLegacy` 로 새 형식을 읽는다 · 딸깍 패치기 `core.js` 는 새 형식이면 같은 지후 칩을 합친다 (`pnCh` · `pnSecAdd`) · `post-all.js` 는 새 형식이 섞이면 `pn-shot.js <버전,버전…> --name <합친 이름>` 으로 여러 버전을 한 벌로 찍는다 (최신이 위) · 예전 형식만이면 예전 덱).

## 최근 변경 (R3.14 · 2026-12-03 · build 1~22)
- 잠수함: 설정에 푸시 알림 토글 (`pushSt` · `pushOffNow` · `pushTap`) + 로비 패치노트 버튼 옆 종 버튼 (`.u4-psb`) · 솔렘라멘트 공격 간격 2초 · 이동속도 1.4 (패치노트는 최종값).
- build 19~22: **솔렘라멘트 재리워크**: 모드 능력치는 [고유] (`SL_MB` · 검 공격력 +10% · 흰 공격 속도 +10% · 슬픔 사거리 · 관통 거리 +0.3칸 `SLU.SOR` · 옛 흰 +1칸 · 공속 −10% 같은 증감은 삭제) · **모드의 기계 효과 (재장전 변환 · 처치 뒤 산나비 · 슬픔 침잠) 는 유지** · **전투 중 모드 버튼 `#slBtn` 삭제** (모드는 배치 단계에서만 · 리플레이 `rr.m` 처리 `slModeGo` 는 예전 기록용으로 남김) · **[고유] 능력치는 랭크 S 부터 (`enh6`) · 랭크 S 아래는 기계 효과만** (랭크 S [나비의 변주] = [고유]) · 필살기 [엄숙한 애도] 이펙트 `lmbDraw` (캔버스 k `njlmb` · 컷인 뒤 0.6초) · 힐 지후 랭크 회복량은 비율에 **더한다** (`16 + 0.15 × rkX` · 곱하지 않음).
- build 16: **전투 미리보기** (`// ═════════ R3.14 build 16 전투 미리보기` · R1 의 ?preview= 방식): 이 페이지를 `index.html#pv=<id>[,1]` 로 iframe 에 띄워 실제 엔진을 돈다 (`PVW` = 맨 위 스크립트의 `window.__pv` · Storage 쓰기를 막고 AI 시험 모드처럼 서버 · 소리 · 로비 없이 · `pvBoot` · `pvGo` = 그 지후 (+서포터면 화염) vs 같은 등급 무작위 · 판이 끝나면 새 상대 · `,1` = 랭크 SSS 로 필살기 자동 (`pvTick`)) · **2D 가로 전장 `CFG.MAP_PV` 900×450 = 칸 전체 · 테두리가 벽** (`FW` · `flatDf` · `SKW` · `tileXY` · `fitZoom` · `camFollow` 에 `PVW` 갈래 · 흰 격자 CSS `html.pv-mode`) · 부모는 칸 `.pvbox[data-pv]` (id · 「a,b,c」 = 칸이 생길 때마다 하나 · `data-pvu="1"` 필살기 · 늘 2:1) 위에 iframe 하나 `#pvDock` 을 띄워 따라다닌다 (`pvLoop` · 조금이라도 가리거나 잘리면 숨기고 iframe 은 쉼 (`loop` 의 `PV.off`) · 1분 안 쓰면 지움 · 칸을 누르면 다른 상대) · 붙인 곳: ui4 지후 상세 「전투」 탭 (`u3Det` 의 `pv`) · 픽업 모집 그림 칸 (`u3Pu` 의 `pv` · 커스텀은 `pvL`) · 패치노트 리워크 · 신규 · 필살기 카드 (`PNX_PV` · 인포그래픽 `pnxShot` 에는 안 나옴). **전투 흐름 · 카메라 · 전장 크기 코드를 바꾸면 iframe 쪽 (`PVW`) 도 본다.**
- build 15: **점검 알림창 「다른 계정으로 로그인」** (`mtAcc` · 지금 계정은 `accRemember` 로 기기 목록에 남기고 `ACC.adding` 로그인 창 · 계정 창 (z 960) 이 떠 있으면 `#mtOv` (z 2000) 를 `hidden` · 운영자 계정이면 `devCheck` → `mtOff` 로 풀림).
- build 14: 케이크 공격 간격 3초 되돌림 · 포식은 공격 속도 증감 모두 받음 (`noLvAspd` = 레벨 공속만 없음) · 솔렘 모드 `SL_MB` 흰 공속 −10% · 검 공격력 −10% · **튜토리얼 2라운드 봇 `TUT_EBUFF` = { hp 1, atk 1.5 } · 튜토리얼 치명타 `TUT_CRIT` 나 0% · 봇 10%** (`dealDamage` · 시뮬 = 실제 배치 그대로 2라운드 250판 0% · 1 · 3라운드 100%) · 디펜스에서 포탈 사슬은 포탈 지후가 쓰러지면 끝 · RC 드론 종류마다 2기까지 · **헤드리스 시험 하네스는 `S.lives` 가 없으면 판 끝 `isDeathmatch` 에서 멈춘다** → 시험 전에 `S.lives = { a: 3, e: 3 }`.
- build 13: **대규모 밸런스 (지후 59명)** · 화염 · 쉴드는 사용자가 준 값이 랭크 A+ (×1.1) 라 기본 값 = 준 값 ÷ 1.1 · **솔렘라멘트 리워크** (`SLU` · 모드 능력치 `SL_MB` 는 버프 `slMd` + 흰 모드 `u.range` (`slModeSet`) · 모드 바꾸기 = `slModeGo` · **랭크 S [나비의 변주] = 내 솔렘라멘트 머리 위 버튼 `#slBtn`** (`slBtnTick` 은 루프의 `fmbTick` 뒤 · 10초 · 친선전 · 리플레이 안 보임 · 리플레이 기록 `rr.m` → `ultStep` 이 `S.slQi` 로 다시) · 필살기 [엄숙한 애도] `ultLament` · 상태 `moth` (`e.mothBy` · `mothT` → `dealDamage` 가 +60)) · 마탄 (`MG.P` 0.4 · 1개 · 랭크 S `P6` = 하나 더) · RC (라운드 첫 스킬 `u.rcSk` → `rcBoth`) · 케이크 랭크 S `cakeMini` (`CK`) · 파멸 랭크 S `ruinPan` (16%) · **샌즈 `hpLock` · `noShield` (`hpLockTick`) / 블루스크린 `hpNoLv`** (`makeUnit` · `lvShift`) · 인공위성 쉴드는 주는 위성마다 `t.satP` · 별 `splashK` (`u._spK`) · 포식 `noLvAspd` · 포탈은 라운드 끝까지 (`A.later` 사슬) · 축복 `BLS.MAX` 50 · **봇 추가 토큰: D1~D4 0 · D5 1.5 · D6~D10 2 (build 4 되돌림) · 모든 봇 4라운드부터 −1 (`botTokAdd`)** · 티어 시뮬 (`TOK.BOT_ADD`) 도 4라운드부터 −1.
- build 9: **로비 프로필 바 = B안 + C안 게이지** (시안 https://claude.ai/artifact/6dMrHYMXCy6yisonAF2pg8): 랭크 엠블럼 (`pfRkH` = `rkEmbC(r, 40)` · `<!--pf-->` 로 감싸 `u4Recolor` 가 안 바꿈) 을 아바타 오른쪽 아래에 메달처럼 (`.u4-pf-rkb` · 둥근 흰 상자 없앰 · 그림자만) · 회색 칸 아랫줄 = 트로피 배지 + 다음 랭크 막대 + 「N 남음」 (`pfTrH` · `rkPip`) · **칭호 (`jttl`) CSS 는 그대로 둔다** (사용자).
- build 9: **느와르 크레딧** (`// ═════════ R3.14 build 9 느와르 크레딧` · 시안 https://claude.ai/artifact/F7RtEqux55WcgYmMTpQqVi 의 B안): 예전 스크롤 크레딧 (`renderCredits` · `#crRoll`) 을 없애고 13장면이 영상처럼 흐른다 · 1280×720 무대 `#ncSt` 를 `--ncs` 로 맞춤 · 장면 = `NC_S[i]()` 가 HTML 을 만들어 `#ncSc` 에 넣는다 (넣을 때마다 CSS 애니메이션이 처음부터) · 길이 `NC_D` (USERS 장면은 지휘관 수로 `ncUsersD` · 최대 30초) · 이름은 `CREDITS` 의 role 로 찾는다 (`ncNm` · **역할을 더하면 그 역할이 나올 장면을 정해 `NC_S` 에도**) · 숫자는 `data-to` (`ncCt`) · 지후 그림 `NC_PIC` (없는 id 는 로스터로 채움) · 지후배틀 1 은 `r1jihoo/` · 클래스 `nc-` · 키프레임 `nc_` · 글꼴 (Playfair Display · 나눔명조 · Special Elite) 은 열 때 `ncFont` · 그레인은 캔버스로 한 번 만든 그림 · 칭호 [열혈 팬] = 손대지 않고 마지막 장면 끝까지 (`ncEnd`) · 다크 변환 `SKIP` 에 `#credits` · `.nc-`.
- build 8: **관전 개편**: 관전 채팅 없앰 (`svcOk` 는 이모티콘만 · 규칙 `sroom/m` k 는 'e' 만 · **규칙 게시 필요**) · 패널 「관전자」 (목록 + 이모티콘) · 관전자 수 칩 `#svcChip` 은 새 HUD 에서도 그대로 · 패널 자리는 배속 버튼 왼쪽 (`svcPlace`) · LIVE 로 보면 칩이 빨간 LIVE (`.svc-chip.live` · `.lv`) · 지후 TV 리플레이는 빨간 TV + 눈 + 조회수 (`#tvChip` · `tvChipTick`).
- build 7: **지후 TV · LIVE** (`// ═════════ R3.14 build 7 지후 TV · LIVE` · 햄버거 · 소식 탭 「지후 TV」 `tvOpen` · `#tvOv`): 전투기록 `mrp` (모든 유저 · 샌드박스 제외 · 개발자 포함) 을 로그인한 누구나 읽는다 (예전 운영자만) · `mrSave` 가 프로필 사진 · 칭호 · 테두리 (`pf` `ti` `fr` · 상대 `op` `ot` `of`) 를 같이 저장 · 조회수 · 좋아요 숫자 `tv/<기록 id>` { v, l } (주인이 새 판을 저장하면 0 · 남은 `increment`) · **좋아요는 내 복사본 `tvlike/<내 uid>_<기록 id>`** (원본 칸은 사람마다 20판 돌려 쓰니 덮여도 남도록 · 최대 100) · 디펜스 · 협동은 결과만 (재생 없음) · **LIVE**: 판 하는 동안 `onair/<uid>` 를 40초마다 (`airTick` · 샌드박스 · 튜토리얼 · 관전 · 리플레이 제외) → 햄버거 `LIVE` (`liveGo`) 가 무작위 하나를 `spvOpen(uid, nick, 'live')` 로 관전 (`watch` · `spec` 은 `onair` 가 있으면 누구나 · 오른쪽 위 LIVE 표시 `.sv-live` · 「다른 경기」) · **규칙 게시 필요** (`mrp` 읽기 · `tv` · `tvlike` · `onair` · `watch` · `spec` · 시험은 `rules-test.js` 에 넣었으나 못 돌림) · **개인정보 처리방침에는 아직 안 넣음**.
- build 7: 로비 프로필 바: 랭크 엠블럼은 테두리 좌상단 흰 상자 (`.u4-pf-rkb` · 「RANK n」 글자 없앰) · 닉네임 · 트로피 · 칭호는 회색 칸 (`.u4-pf-tx`) · 재화 칩은 오른쪽으로 (`.u4-chips` margin) · 햄버거 메뉴에서 패치노트 · 우편함 항목 삭제 (맨 위 버튼에 있음) · 디펜스 누적 웨이브 업적 보상 ◆50 → ◆30 · **디스코드 접속 · 퇴장 · 친선전** (`dcPresTick` · `pagehide` keepalive · 워커 `online` · `offline` · `friendly` · 접속은 30분에 한 번 · **워커 재배포 필요**).
- build 7: **디스코드 개편** (`tools/discord-webhook-worker/worker.js` · `discordNotify(payload, decks)` · `dcStrip` · `dcNews` = `postEvent` 가 부름): 소식 탭과 같은 일 (첫 승리 · 연승 끊김 · 탑 · 경쟁전 승급 · 친구 · 복귀 · 스킨 · 아바타 · 칭호 · 지후 랭크업 · 협동 디펜스) 도 보내고 · 전설 · 일반전 결과 · 디펜스에 **덱 초상화 띠** (게임이 JPEG 로 합쳐 multipart 로 올림 · 워커가 JPEG · PNG 150KB · 1400×420 이하만 받음) · **새 종류는 워커 `buildEmbed` · `COOLDOWN_MS` + 게임 `discordNotify` 호출에 함께 · 워커를 Cloudflare 에 다시 배포해야 보인다** (배포 전엔 새 종류는 400 으로 거절 · 예전 종류는 그대로).
- build 6: **친선전 개편** (`// R3.14 build 6 친선전 로비`): 게임 모드 「친선전」 → 로비 `#fmLobby` (`fmLobbyOpen` · 방 = `matches/<id>` status `room` · 6자리 `code` 로 누구나 참가 `fmJoin` · 친구 초대 `fmInviteIn` · 친구 탭 신청도 로비를 연다) · 방장 규칙 `rule` (`fmRule` · 랭크 own/A/SSS · 유물 · 필살기 · 하트 3~5 · 기본 `FM_DEF` 하트 4 · 규칙 없는 예전 방 · 온라인 일반전은 `FM_OLD`) · 준비물 `hostX` / `guestX` (`fmX` 버전 · 덱 랭크 · 유물 · 스킨 · **netClean 전에 읽는다** = 따옴표가 지워짐) · 버전 (`rpBuild`) 이 다르면 시작 못 함 · **친선전 필살기는 두 화면 모두 자동** (`ultAuto` · 손으로 못 씀) · 유물 배치 난수는 `actKey` 해시 (`artPlaced`) · 신청 · 로비 중엔 화면 전체를 막고 인게임에 들어가면 끝 (`fmGuard`) · 관전 허용 토글 없앰 (늘 관전) · 친구 탭 관전 = 친선전은 예전 관전 · 그 밖의 판은 운영자 관전 화면 (`spvOpen(uid, nick, true)` · `watch` · `spec` 규칙에 친구) · **규칙 게시 필요** (`matches` · `watch` · `spec` · `sroom`).
- build 5: **트로피 개편 · 레벨 없앰** (사용자): 트로피 = 누적 기록 `profile.tro` (= 지금까지 모은 경험치 ÷ 10 · `normProfile` 이 옮김 · 옛 화면이 레벨을 더 올렸으면 큰 쪽) · **레벨 · 경험치는 트로피에서 계산하는 속 값** (`troSync` · `troLv` · `xpCum` · 봇 난이도 · MMR · 서버 `level` 칸 · `rankOf(profile.level)` 이 그대로 돈다 · **화면에 레벨을 보이지 않는다**) · `addXp(n)` = 트로피 n ÷ 10 (지면 줄지만 지금 랭크 시작 트로피 `rkTro(r)` 아래로는 안 내려감 · 돌려주는 값 = 오른 랭크 수 · 바뀐 트로피 `addXp.d`) · **새 시즌이 되면 트로피를 지금 랭크의 시작 트로피 `rkTro(r)` 로 내린다** (랭크는 그대로 · `rtGet` 의 시즌 바뀜 · 사용자 확정) · `rtMatch` 는 시즌 승패만 · `rtGet().tr` 안 씀 · 랭크 탭 (`r2rank` 이번 시즌 문서) 의 `tr` = 누적 트로피 (접속하면 한 번 `rtPushOnce`) · `rkPip(tro)` 랭크 안 트로피 막대 · 레벨 테두리 업적은 트로피 (`lvTro(n)`).
- **트로피를 보여 줄 곳은 `profile.tro`** (시즌 트로피 `rtGet().tr` 는 이제 안 쓴다). **화면 · 운영자 화면 · 디스코드에 레벨 숫자를 내지 않는다** (테두리 꾸미기 · 입국 신청 · 계정 줄 · 소식 `level` 은 **랭크업 소식** (`a` = `R<랭크>` · `addXp` 가 올림 · 숫자만인 예전 레벨 소식은 안 보임 · 소식 탭 이름 「랭크업」) · 운영자 목록은 랭크 · 디스코드는 `level` 대신 `rank` (랭크업 알림 · 일반전 결과 · 디펜스의 덱 옆 「(랭크 N)」 · **`tools/discord-webhook-worker/worker.js` 를 Cloudflare 에 다시 배포해야 보인다** · 배포 전엔 레벨 · 랭크 둘 다 안 나옴)) · R1 시절 기록 (`profile.legacy`) 은 「R1 기록 Lv.N」 으로 (시즌과 헷갈리지 않게) · 속 레벨을 쓰는 기준 (라이프 4 · 덱 추천 · 리뷰 부탁 · 가입 권유 · 봇 · MMR · 전투력 계산) 은 그대로 (안 보임).
- build 4: **봇 난이도 소폭 하향** · 추가 토큰 `BOT_D[].add` 최대 2 → 1.5 (D6~D10 · 아케이드 · 시뮬의 `TOK.BOT_ADD` 2 는 그대로) · 레벨 곡선 `BOT_LV_C` 를 Lv31 까지 (D9 는 Lv20 · D10 은 Lv24 부터 · 예전 Lv13 · Lv15) · 테마 성격 확률은 Lv19 기준 그대로 (`botPersona` 의 19).
- build 3: **운영자 관전이 「○○ 님은 지금 「전투 · 일반전」에 있어요」에서 멈추던 것** (두 번째 신고): 유저 화면 `spxState` 가 전투 중 배치 사이 단계 (`deploy-resolve` = 카드를 놓는 순간 · 기다림) 를 「그 밖」 `x` 로 보내 운영자 화면이 전투에서 튕겨 나갔고 · `rpSnap` 이 `structuredClone` 실패 (옛 iOS 는 함수가 없다) 면 `null` → 그 유저는 늘 `x` · 너무 큰 상태는 조용히 안 보냈다 → 전투 화면이면 늘 배치도 `d` (기록이 있는 전투만 `r`) · `rpSnap` 은 칸마다 · 안 되면 JSON (리플레이도 같이 고쳐짐) · 너무 크면 `why: 'big'` · 패킷에 단계 `ph` · 운영자는 전투 중 온 이유 없는 `x` 를 무시하고 메시지에 이유 · 단계를 붙인다. **실서버 관전은 확인 못 함** (로컬에서 유저 화면 패킷을 녹화해 운영자 화면 `spvGet` 에 그대로 넣어 확인).
- build 2: **배치 카드 뒤집기는 오른쪽 아래 삼각형 (`data-flip`) 만** · 고른 카드를 다시 누르면 고르기가 풀린다 (예전처럼 · 두 번 누름 = 뒤집기는 없앰 → 전장 유닛을 못 누르던 문제). **프로필 창 왼쪽 카드 `.u4-pfl`** (ui4Tpl 만 · 머리 · 움직이는 랭크 엠블럼 `rkEmbA` (글을 캐시해 1초 갱신에도 애니메이션이 안 끊김 · `<!--pf-->` 로 감싸 `u4Recolor` 가 빛 번짐 색을 안 바꿈) · 랭크 안 레벨 칸 `rkPip` (`.rkpp` · 색은 `--pp-on` / `--pp-off`) · 이번 시즌 트로피 `rkBadge` · 덱) · 로비 왼쪽 위는 두 줄 (닉네임 + 칭호 / `.u4-pf-rk` 랭크 + 트로피 · 칭호가 셋째 줄이 되어 위로 밀려나던 것) · 결과 화면 LV · XP 줄 → 랭크 + 레벨 칸 + 트로피 · 계정 창 · 접속 중 · 매칭 카드 · 남의 프로필 (`ui.rkH`) 도 랭크 · ui3 템플릿 (`?ui4=0`) 의 LV · EXP 는 그대로.
- **TUG LINE 인게임 HUD** (시안 https://claude.ai/artifact/TGqqXBAnEU9UBvxkhgxovA · `// ═════════ R3.13 build 9 TUG LINE` 도우미 + CSS `R3.13 build 9 TUG LINE 인게임 HUD`): 예전 `h4` 위에 얹는 층 `#screen-battle.tl` (`h4Ensure` 가 붙임 · `tlUse()` · `tlOn()` · **`localStorage rejhbt-tl` = `'0'` 이면 예전 h4**) · ID 와 동작은 그대로 · CSS 는 `html body.u4-on #screen-battle.h4.tl:not(.reels):not(.cw)` 로 h4 를 덮는다 (예전 규칙이 `!important` 로 이름 · 라이프 · 버튼을 덮어 써서 덮기 규칙을 따로 더 했다 → 새로 고칠 때 예전 규칙과 겹치는지 먼저 본다).
- 맨 위 줄 = `#hudOdds .og` (파랑 나 · 주황 상대 · `#oddsBar::after` 매듭) · 탭 = `#hudMid` (남은 시간이 적으면 `tlurg` · 탭 아래 줄 · 전투 시작 버튼 줄은 `--tp` = `setRing`) · 라이프 마름모 `renderLives` (`.tlh` · LV 는 `data-lv`) · 메뉴 `#tlMenu` → `#tlPop` (통계 · 설정 · 항복 = 숨긴 원래 버튼을 `click`) · 전투 중에도 프로필 · 라이프 (덱은 숨김).
- 배치 카드 `tlCard` (클래스 `pcard tlc` · 튜토리얼이 `#pool .pcard` 를 쓰니 `pcard` 를 지우지 않는다) · 앞면 역할군 · 사거리 (`tlRn`: 근접 2.5칸 이하 · 중거리 4.5칸 미만 · 원거리) · 뒤집기 `tlFlip` (`TLF` · 접힌 모서리 `data-flip` · 고른 카드를 한 번 더 · 튜토리얼 중엔 예전처럼) · i = `charDetail` (전투 중 도감) · 지갑 `tlWallet` (`#btnTokUp` · `#btnTokRr` ID 그대로).
- 전투 아래 줄 `#ubar` 투명 · 테두리 = SP · `.tlov` 덮개 + 흰 숫자 = 필살기 쿨타임 (`u.ult.t`) · 준비되면 덮개가 사라짐 (`ur`) · 필살기 없는 지후는 덮개만 · 남은 지후 `#tlSv` (`ubTick`).
- 연출 4종: `tlIntro` (`showIntro` · `#intro.tli`) · `tlRound` (`r3Round` · `.bfx-r.tlr`) · `tlUlt` (`ultCut` · `#ultCut.tlu` · `--uc` 시그니처 색) · `tlRes` (`r3Result` · `.bfx-res.tlr2`) · 크기 단위 `--tu` (1280×720 에서 1px) · 경기 결과 `tlResult` (`u3Res` · `#u3res.tlx` · 1280×720 무대를 `--u3g` 로).
- **레벨 대신 랭크 엠블럼** (사용자 · 유저 레벨은 프로필에만 작게): 리더보드 (ui4 `lvT` · ui3 `lbVal`) · 로비 왼쪽 위 (`rkPf`) · 매치 인트로 · 인게임 HUD (`renderIds` 의 `.hrk` · TUG LINE 라이프 줄 `.tlrk`) · 협동 매칭 카드 · 결과 「상대 랭크」 · 채팅 · 친구 줄 · **목록처럼 자주 다시 그리는 곳은 `rkEmbC(랭크, 높이)` (정지 그림 캐시)** · 명예의 전당 (R1 레벨) 은 그대로 · 새로 레벨을 보여 줄 곳도 랭크로.
