# 봇 리그 (사람 같은 봇)

설계 `docs/superpowers/specs/2026-12-07-human-bot-design.md` · 단계 ① 계획 `docs/superpowers/plans/2026-12-07-human-bot-p1.md`.

게임 안 `vbMatch(선수A, 선수E, 시드)` (index.html 「R3.18 봇 리그 경기」) 를 Node 일꾼 (`tools/tierlist/sim-pool.js` · 크롬 없음) 으로 여러 판 돌려 새 봇 뇌 (뇌 A · `vbTok`) 의 세기 · 편차 · 사람다움을 잰다. 게임 흐름 (일반전 등) 은 건드리지 않는다.

## 선수 글자

- `old:<1~10>` — 예전 봇 (`botTok` · 그 난이도의 덱 · 실수 · 합체 · **추가 토큰** · 기본 성격)
- `vb:<0~1>[:<스타일>]` — 뇌 A (실력 · `VB_STYLE` 의 이름 · 반칙 없음)

둘 다 랭크 S · 유물 · 룬 없음 · 진짜 `TIER_SC` (반칙 중 **토큰만** 비교한다).

## 모드

```
node tools/botlab/league.js pair   <폴더> --a old:7 --e vb:0.6:merge [--games 400] [--workers 5]
node tools/botlab/league.js ladder <폴더> [--sk 0,0.2,0.4,0.6,0.8,1] [--d 1-10] [--games 200]
node tools/botlab/league.js series <폴더> --p vb:0.6:merge [--n 20] [--opp old:5]
```

- `pair` — 두 선수 · 경기 g 는 짝 ⌊g/2⌋ 같은 시드 · 홀수면 진영 바꿈 · `games.jsonl` (끊기면 다시 실행해 이어서) · `summary.md` (A 승률 = (승 + 무/2) / 판 · Wilson 95%).
- `ladder` — 뇌 A 실력 × 예전 난이도 표 + 같은 실력 거울전 · 칸마다 하위 폴더.
- `series` — 한 선수의 n 경기 기록으로 사람다움 지표 (덱 · 합체율 · 첫 업그레이드 · 줄 분포 · 자리 옮기기 · 리롤).

일꾼은 5개까지 (CLAUDE.md) · 결과 폴더는 저장소 밖 (scratchpad · 임시 폴더) 에.

## 시험

`node tools/botlab/test.js [이름…]` · 황금 값 `golden-tlg.json` = 고치기 전 `tlgMatch` 결과 (정밀 티어 시뮬이 그대로인지) — 일부러 엔진을 바꾼 뒤에만 `--make-golden` 으로 다시 만든다.
