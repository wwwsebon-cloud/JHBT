# 경매 모드 화면 시안 (2026-12-30 · 사용자 확정 · 아직 게임에 넣지 않음)

눌러 보는 시안: https://claude.ai/artifact/4zo8pLJN2rLvXZz5pcSPse (비공개) · 설계 `docs/superpowers/specs/2026-12-30-auction-mode-design.md`

- **시안과 다르게 구현할 것** (사용자): 아래 네 명은 실제 프로필 테두리와 이미지 · 전장은 평소 톤의 색 바랜 체크 바닥과 흐물거리는 금고 · 미니게임은 박물관 톤을 줄이고 명료하게. 그래서 `b_mar` · `b_rug` · `p_vault` · `f_sq` · `f_pt` (전장 바닥, 금고, 사람 액자) 는 그 자리에 게임에 쓰지 않는다.
- 분위기: 고급 박물관 · 경매사 괴도 지후. 밝은 크림 판과 뒷골목 경매소는 퇴짜.
- `gen.js` 화면 틀 · `logic.js` 장면과 시간 · `st.json` 멈춘 장면 10개 · `shot.js` · `click.js` · `loop.js` 확인 도구 (작업 폴더 기준 경로라 그대로는 안 돈다).
- `pics/` 쓴 그림 (지후 그림은 뺐다) · `art/` 그 그림을 만든 코드 (`pt.js` + `gl/` 입체 → `post.py` · `flat.py` 액자와 책상 · `orn.py` 장식).
- `ffa-patch.py` 네 진영 전투를 임시 사본에서 시험할 때의 치환 목록 (그날의 `index.html` 기준 · 그대로 게임에 넣지 않는다).
