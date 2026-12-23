# 전투 엔진 재기 · 시험

- `node tools/engine/measure.js [--eng 1|2] [--only move,rounds,mirror,same,perf]` — 설계 문서의 「확인」 표를 잰다 (일꾼 5개 · 약 1분 · 기준을 넘으면 종료 코드 1).
- `node tools/engine/measure.js --only hash` — 옛 엔진 전투 60판의 결과 지문. **옛 엔진을 건드리지 않았으면 늘 같다**: `6c3e88424e893b0dc5f99c069f280c358c9f4aba` (R4.7 build 3).
- `node tools/engine/test.js [step|go|slot|solve]` — 새 엔진의 동작 시험.

## 기준값 (옛 엔진 · R4.7 build 3 · 2026-12-23)
막힘 6.6% · 겹침 0.1% · 떨림 0.090번/초 · 라운드 23.5초 (10% 12.6 · 90% 38.5) · 시간 초과 1.3% · 같은 덱 왼쪽 승률 54.5% · 50기 1.857ms / 스텝
