# 로비 왼쪽 메뉴 줄이기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로비 왼쪽 11줄 메뉴를 버튼 6개로 줄이고, 퀘스트류는 오른쪽 아이콘 줄, 아케이드는 모드 다이얼로 옮긴다.

**Architecture:** `index.html` 한 파일 · 값은 `u4Gate(v, gmList)` (`u4.g.*`) · 마크업은 `ui4Tpl` 의 `.u4g` · CSS `.u4g-*` · 파이썬 치환 (`newline=''` · cnt 확인).

**Tech Stack:** 바닐라 JS · 템플릿 `<sc-for>` · 헤드리스 `tools/aitest/ai.js`.

**Spec:** `docs/superpowers/specs/2026-12-09-lobby-left-menu-design.md`

## Global Constraints
- 왼쪽 = 지후 · 모집 · 상점 · 인벤토리 · 룬 (유물 포함) · 랭킹 6개 (이 순서).
- 오른쪽 = 퀘스트 · 출석부 · 업적 · (복귀) 아이콘 버튼 · 빨간 점.
- 아케이드 = 모드 다이얼 한 칸 · 고르면 `u2Go('arcade')`.
- 새 UI 인라인 색 금지 · 줄 중간 `//` 금지 · 짧은 클래스 이름은 전역 CSS 충돌 확인.

## Review Focus
- 랭크 2 전 계정: 룬 버튼이 유물을 열고 「RANK 2」 대신 유물로 동작해야 한다 → Task 1 시험.
- 복귀 유저 (rail 4개): 오른쪽 줄이 4칸이어도 모드 다이얼과 겹치지 않아야 한다 → Task 2 스크린샷.
- 튜토리얼 중 (`TUT.on`) 퀘스트류 버튼은 예전처럼 막혀야 한다 → rail 의 `go` 그대로 씀.
- 다크 테마에서 버튼 테두리 · 아이콘이 보여야 한다 → 변수 (`--u4-*`) 만 씀.
- 모드 다이얼의 「아케이드」 가 `on` 이 되어 일반전 표시를 가리면 안 된다 → `on: false`.

---

### Task 1: 왼쪽 버튼 6개 + 룬/유물 통합
**Files:** Modify `index.html` (`u4Gate` 의 `menu` · 템플릿 `.u4g-nav` · CSS `.u4g-nav` · `rpRender` 머리 · `artRender` 머리)
**Interfaces:** Produces `u4.g.menu: [{ t, en, d, go, dot, lock, sub }]` (6개) · `u4.g.side: [{ t, d, go, dot }]` (Task 2).
- [ ] `menu` = nav 에서 `units, gacha, shop, inv, rune, rank` 만 (인벤토리 「인벤토리」) · 룬 칸: `t '룬'`, `sub '유물'`, `go = runeOpen() ? runePgOpen : artOpen`, `lock ''`, `dot` = 룬 점 또는 곡괭이.
- [ ] 템플릿: `.it` 안에 `<span class="ic"><svg viewBox="0 0 24 24"><path d="{{ m.d }}"/></svg></span><span class="t">{{ m.t }}<small>{{ m.sub }}</small></span><small class="en u4-cp">{{ m.en }}</small>` + 점.
- [ ] CSS: 버튼 172×56 · 간격 8 · 테두리 2px · 모서리 2px · `box-shadow:3px 3px 0 var(--u4-soft)` · `:active` translate · 아이콘 칸 36 검정.
- [ ] 룬 머리 「룬 | 유물」 탭 (`data-rp="art"` → `rpClose(); artOpen()`) · 유물 머리 같은 탭 (`data-art="rune"` → 랭크 2 이상이면 `artClose(); runePgOpen()` · 아니면 배너).
- [ ] 시험: `profile.level=1` 이면 룬 버튼 → `#artPg` 열림 · 40 이면 `#runePg`.

### Task 2: 오른쪽 아이콘 줄 + 모드 다이얼 아케이드 + 「대표 바꾸기」 동그라미
**Files:** Modify `index.html` (`u4Gate` · 템플릿 · CSS · `gmList`)
- [ ] `u4.g.side = u.rail` · 템플릿 `.u4g-sd` (모드 다이얼 위 `right:24px; top:438px` · 56×52 칸 · 아이콘 + 작은 이름 · 점).
- [ ] `gmList` 친선전 앞에 `['아케이드', 'ARCADE', '미러전 · 랜덤전 · 탑', U3_D.arcade, 'joker', false, () => u2Go('arcade')]`.
- [ ] `.u4g-hn .sw` → `.hsw` (템플릿 · CSS).
- [ ] 스크린샷 1280×720 (보통 · 복귀 유저) · 다크 1장.

### Task 3: 검사 · 패치노트 · 커밋
- [ ] `comment-check.py` · `node --check` · `ai.js` 첫 로딩.
- [ ] build 2 · R3.18 항목에 시스템 한 줄 `{ tag: 'chg', t: '로비 메뉴 정리', s: '왼쪽 6개 · 아케이드는 모드로' }` · CLAUDE.md 최근 변경 · 커밋 · main 머지 · main 으로.
