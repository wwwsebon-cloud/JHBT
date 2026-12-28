# 솔렘라멘트 이펙트 (R4.11 build 18 · 시안 https://claude.ai/artifact/SYt1h8VrDUqaLVVStE5Z6h · 사용자 확정 2026-12-28)

- 컨셉: 「간지나게」 (게임 마스코트) · **총을 쏘는 지후** → 총알이 먼저, 나비는 총알에서 나온다 · 날렵하게 (바늘 같은 탄 · 가는 궤적 · 먹 방울과 굵은 조각은 뺐다).
- 색은 검정 `LMK.ink` · 흰색 · 달빛 `LMK.moon` 셋뿐. 산나비 = 흰 몸에 검은 테 · 죽은나비 = 검은 몸에 흰 테 (`lmP`).
- 코드는 `index.html` 의 `/* ── 솔렘라멘트 (R4.11 build 18` 한 덩어리 (`lm…`) · 그리기만 하고 전투 계산은 건드리지 않는다. 저사양 · 옛 엔진은 예전 간단한 총격 (`slGunFx`).

| 언제 | 함수 |
|---|---|
| 쏠 때 · 맞을 때 | `lmShot` · `lmStrike` |
| [죽음을 찾는 자] 묶음 | `lmSeek` |
| [죽은 나비의 장례식] | `lmCoffin` |
| [장례] 동안 등 뒤 날개 | `lmWingsOn` |
| 재장전 시작 · 끝 | `lmReload` · `lmLoaded` |
| 처치 | `lmKill` |
| [나방] | `lmMoth` |
| 필살기: 갈라진 전장 · 준비 · 컷인 · 터짐 | `lmVeil` · `lmBegin` · `lmCut` · `lmImpact` (박자 `LMU`) |
| 머리 위 탄약 | `HD_ART.am` (전투 캔버스) · CSS `.xlv.am` (DOM) |

- 머리 위 탄약을 DOM 자식으로 붙이면 지후가 캔버스로 안 그려져, 폰에서 1.5칸쯤 위에 보이고 반동도 사라진다 → `xlTag` + `HD_ART` 로만.
