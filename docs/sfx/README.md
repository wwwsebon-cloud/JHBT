# 효과음 (R4.11 build 17~)

- 파일 `sfx/<이름>.mp3` (변형은 `_2` · `_3` …) · 표 `SFX` · 재생 `sfx(이름, 크기, 빠르기)` · 만들기 `python tools/sfx/build.py <음원 폴더> [이름,…]` → `python tools/sw_assets.py` + `sw.js` 의 `CACHE` 숫자 +1.
- 소리 하나를 바꿀 때는 `tools/sfx/build.py` 의 `R` 표 한 줄 (어떤 원본을 어디서 잘라 겹치는지) 만 고친다. 크기는 저절로 맞춰지고 게임 안 비율은 `SFX` 의 `vol`.
- 코드로 만든 소리 (oscillator · 잡음) 로 되돌리지 않는다 (사용자: AI 티가 난다).

- **취향 (사용자 · 2026-12-28)**: 누르기 · 화면 · 모집은 캐주얼하고 모던하게 (둥근 말렛 · 거품 = Dustyroom `DM-CGS-번호`) · **전투 · 배치 · 필살기 · 스킬은 녹음한 타격음** (둥근 소리로 바꿨다가 되돌렸다).
- 사용자가 정한 소리: 전투 개시 칼 · 라운드 패배 「엄」 · 경기 패배 「아 줴줴이야」 · 경기 승리 WOW · 모집 서명 LET'S GO (`sign`) · 전설 `Rise05`. `match_win` · `match_lose` 는 경기 승패에만 쓰고, 보상 · 방어 결과 같은 기쁜 소리는 `fanfare`.

## 누르는 소리 (`TAP` · 버튼마다 넣지 않는다)
- 화면의 누를 수 있는 것은 `tapKind` 가 저절로 가려서 난다: 닫기 · 뒤로 `tap_back` · 탭 `tap_tab` · 시작 버튼 `tap_go` · 나머지 `click`. 전장 칸과 지후는 뺀다 (배치 소리가 따로).
- 누른 순간에 나고, 손가락으로 넘기는 목록 안에서는 뗄 때 난다 (넘기려고 댄 것에는 안 나게). 코드의 `sfx('click')` 은 방금 난 누르는 소리와 겹치면 건너뛴다.
- 「전투 개시」 는 글씨가 찍히는 순간 (`r3Snd` · 글씨의 `animationstart` 부터 잰다).

## 늦지 않게 (사용자 · 재생 지연이 거의 없게)
- 로딩이 끝날 때 `sfxLoad` 가 모두 받아 풀어 둔다 · 첫 터치 · 키에 `sfxWake` 가 소리 장치를 켠다.
- 파일 앞의 무음 (mp3 는 25ms 안팎이 붙는다) 은 `buf.off` 만큼 건너뛴다 · 타격음은 `pre` 로 가장 큰 순간이 앞에 오게 자른다.
- 화면에 맞춰 예약하는 소리는 `sfxLag()` 만큼 먼저 튼다 (배치 `plcAdd`).
- 아직 못 받은 소리는 뒤늦게 틀지 않고 건너뛴다. 압축기 (DynamicsCompressor) 를 끼우지 않는다 (그만큼 늦어진다).

## 출처 (모두 CC0 · 표기 의무 없음 · OpenGameArt.org/content/…)
| 묶음 | 만든 이 |
|---|---|
| interface-sounds · 50-rpg-sound-effects · 51-ui-sound-effects-buttons-switches-and-clicks · 54-casino-sound-effects-cards-dice-chips · 85-short-music-jingles · sci-fi-sounds | Kenney (kenney.nl) |
| 100-cc0-sfx · 100-cc0-sfx-2 · 80-cc0-rpg-sfx · 75-cc0-breaking-falling-hit-sfx · 25-cc0-bang-firework-sfx · 40-cc0-water-splash-slime-sfx · 100-cc0-metal-and-wood-sfx | rubberduck |
| **Casual Game Sounds** (dustyroom.com/free-casual-game-sounds · 페이지에 CC0) · `DM-CGS-번호` | Dustyroom |
| 3-pop-sounds · 7-assorted-sound-effects-menu-level-up (Joth) | 각 페이지 |
| 30-weird-cc0-sfx | rubberduck |
| 20-sword-sound-effects-attacks-and-clashes | StarNinjas |
| 37-hitspunches (independent.nu) · punch · swish-bamboo-stick-weapon-swhoshes | qubodup |
| ice-breakingshattering | IgnasD |
| swishes-sound-pack · magic-spell-sfx · win-sound-effect · spell-sounds (CC0 / OGA-BY 중 CC0 로 씀) | 각 페이지 |

- **사용자가 준 파일** (`u_eom` · `u_jje` · `u_wow` · `u_knife` · `u_letsgo` · CC0 인지 확인 안 됨 · 원본은 사용자 PC): 앱 마켓 · 스팀에 낼 때 다시 확인한다.
- **쓰지 않은 것**: Freesound (자동 검색을 막아 둔 곳) · gunshot-sounds (페이지는 CC0 인데 묶음 안의 글은 CC-BY 3.0) · CC-BY · GPL 묶음. 새로 받을 때도 묶음 안의 라이선스 글까지 본다.
