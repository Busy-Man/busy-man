# Deep Interview Spec: 폰·퀴즈 카드 비율 고정 (정답 유출 버그 수정)

## Metadata
- Interview ID: ui-scale-lock-2026-08-09
- Rounds: 5
- Final Ambiguity Score: 19.5%
- Type: brownfield
- Generated: 2026-08-09
- Threshold: 20%
- Threshold Source: default
- Initial Context Summarized: no
- Status: PASSED

## Clarity Breakdown
| Dimension | Score | Weight | Weighted |
|-----------|-------|--------|----------|
| Goal Clarity | 0.9 | 0.35 | 0.315 |
| Constraint Clarity | 0.75 | 0.25 | 0.1875 |
| Success Criteria | 0.7 | 0.25 | 0.175 |
| Context Clarity | 0.85 | 0.15 | 0.1275 |
| **Total Clarity** | | | **0.805** |
| **Ambiguity** | | | **0.195** |

## Topology
| Component | Status | Description | Coverage / Deferral Note |
|-----------|--------|-------------|---------------------------|
| 폰/퀴즈 카드 비율 사이징 | active | `phone.js`·`quiz.js`의 고정 px·캡 단위를 뷰포트 상대(vh) 비례 단위로 통일 | 본 스펙의 전체 범위 |
| 퀴즈 모달 오버레이 불투명화 | deferred | 오버레이를 42%에서 더 불투명하게 바꾸는 이중 안전장치 | 사용자가 명시적으로 보류 — "크기·위치만 정확히 맞추면 된다 (지금 42% 유지)" (Round 4) |
| 3D 씬 포함 전체 letterbox | deferred | `world.js` 카메라·렌더링까지 고정 비율 박스에 가두는 방식 | 폰/퀴즈만 비례 단위로 바꿔도 동일 목표(정답 유출 방지 + 정면 시야 차폐율 유지) 달성 가능해져 불필요, `world.js`(A 소유) 미변경으로 스코프 축소 (Round 3) |
| HUD(속도계·게이지·타이머) 비율 고정 | deferred | `main.js` 소유의 HUD 요소도 화면 비율과 무관하게 고정 | 이번 작업 범위 밖. "HUD도 해당 작업이 필요는 하지만 결과 보고 판단" (Round 5) — 이번 수정 결과를 본 뒤 별도로 논의 |

## Goal
`src/phone.js`의 대화 폰(`.bm-phone`)과 `src/quiz.js`의 퀴즈 모달 카드(`.bm-quiz-phone`)를 **같은 뷰포트 상대 비례 단위**로 통일하여, 화면 해상도·모니터 크기·브라우저 확대/축소와 무관하게:

1. 퀴즈 모달이 뜬 동안 폰 대화창 내용이 항상 완전히 가려지도록(정답 유출 버그 수정) 하고,
2. 대화 폰이 정면 시야(3D 씬)를 가리는 비율이 항상 일정하게 유지되도록(게임 핵심 메커닉 보존) 한다.

3D 씬(`world.js`)과 HUD(`main.js`)는 이번 스코프에서 제외한다 — 둘 다 A 소유 파일이며, 폰·퀴즈만 고쳐도 목표를 달성할 수 있다는 것이 인터뷰 중 확인되었다(Round 3 피벗).

## Constraints
- 수정 파일은 `src/phone.js`, `src/quiz.js`로 한정한다. `src/world.js`, `src/main.js`, `index.html`은 건드리지 않는다(파일 소유권, `AGENTS.md` §1).
- 퀴즈 모달 배경 오버레이는 현재의 42% 반투명(`rgba(20,24,30,.42)`)을 그대로 유지한다 — 불투명도를 높이는 방식은 채택하지 않는다.
- 정답 유출 방지는 오버레이 불투명도가 아니라 **크기와 위치를 정확히 맞추는 것**으로 달성한다.
- `.bm-phone`은 `bottom:14px`로 하단 고정, `.bm-quiz`는 `align-items:center; justify-content:center`로 중앙 정렬이라는 서로 다른 배치 전략을 쓰고 있음(`phone.js:260-261`, `quiz.js:420-421`) — 비례 단위로 크기만 맞춰도 배치 기준점이 다르면 위치가 어긋날 수 있으므로, 퀴즈 카드의 배치 기준점을 폰과 동일하게(또는 폰의 실제 위치를 정확히 덮도록) 맞춰야 한다.
- 접점(`src/state.js`)은 건드리지 않는다 — 이번 변경은 CSS 크기/배치 문제이며 접점 4개(`speedMul`/`gauge`/`quizOpen`/`onGate`)와 무관하다.
- 번들러 없음, ES 모듈 유지, 기존 코드 스타일 준수(`AGENTS.md` 코드 스타일 절).

## Non-Goals
- `world.js`의 3D 카메라·렌더링 비율 고정(letterbox)은 이번 스코프에 포함하지 않는다.
- `main.js` 소유의 HUD(속도계·게이지·타이머) 비율 고정은 이번 스코프에 포함하지 않는다 — 결과를 본 뒤 별도 논의.
- 퀴즈 모달 오버레이 불투명도 변경은 포함하지 않는다.
- 랜덤 패널티 부여 연출, 스크랩 등 게임플레이 기능과 무관.

## Acceptance Criteria
- [ ] `.bm-phone`과 `.bm-quiz-phone`의 크기가 고정 px 대신 뷰포트 상대 단위(vh 등)로 정의되어, 화면/줌이 달라져도 서로 같은 비율로 커지고 작아진다.
- [ ] 여러 뷰포트 크기(작은 노트북 화면, 큰 데스크톱 모니터, 브라우저 줌 50%~150% 등)에서 퀴즈 모달이 뜬 동안 `.bm-phone`의 대화 내용이 시각적으로 전혀 보이지 않는다(텍스트를 읽을 수 없어야 함).
- [ ] 퀴즈 카드의 위치가 폰의 실제 화면 위치(하단 고정)를 정확히 덮도록 배치 기준점이 조정된다.
- [ ] 대화 폰이 화면(정면 시야)에서 차지하는 비율이 화면 크기와 무관하게 시각적으로 일정하게 유지된다.
- [ ] `world.js`, `main.js`, `index.html`, `src/state.js` 파일에 변경이 없다.
- [ ] 퀴즈 모달 오버레이의 배경색/불투명도(42%) 값이 변경되지 않는다.

## Assumptions Exposed & Resolved
| Assumption | Challenge | Resolution |
|------------|-----------|------------|
| "UI 비율 고정"이 게임 전체(맵 포함)를 letterbox로 가두는 것을 의미한다 | Round 1: 화면 비율이 기준과 다를 때 정확히 어떤 동작을 원하는지 질문 | 레터박스 + 고정 디자인 해상도로 축소·확대(초기 방향) |
| letterbox가 3D 씬까지 포함해야 한다 | Round 2~3: 레터박스 적용 범위가 3D 씬까지인지, "정면 시야를 가리는 비율" 요구사항이 나오며 재검토 | 처음엔 3D+UI 전체로 확정했으나, Round 3에서 사용자가 "폰 2개가 차지하는 비율만 일정하면 되지 않나"라고 재질문하며 스코프가 축소됨 |
| 크기만 비례로 맞추면 위치도 자동으로 맞는다 | Round 4: 퀴즈 카드는 중앙 정렬, 폰은 하단 고정이라 배치 기준점이 다름을 지적 | 오버레이 불투명도는 그대로 두고, 크기와 위치(배치 기준점)를 정확히 맞추는 것으로 해결 |
| 이번 수정에 HUD(속도계 등)도 포함된다 | Round 5: 초기 요청이 "UI 요소"라는 복수형이었음을 근거로 범위 확인 | HUD는 이번 스코프 밖. 결과 보고 후 별도 판단 |

## Technical Context
- `src/phone.js:260-266` — `.bm-phone { position:fixed; left:50%; bottom:14px; width:292px; height:396px; margin-left:-146px; z-index:100; }`
- `src/quiz.js:419-436` — `.bm-quiz { position:fixed; inset:0; z-index:200; display:flex; align-items:center; justify-content:center; background:rgba(20,24,30,.42); }` / `.bm-quiz-phone { width:min(320px,84vw); height:min(520px,78vh); }`
- z-index 대역 주석(양쪽 파일 동일): 캔버스 0~9 / HUD 10~99 / 폰 100~199 / 모달 200~299 — 이번 변경으로 대역 구조 자체는 바뀌지 않는다.
- `world.js:864-871`의 `resize()`는 three.js 카메라 `aspect = w/h`만 갱신하며, 이번 스코프에서는 미변경.
- 파일 소유권: `phone.js`·`quiz.js` = B, `world.js`·`main.js`·`index.html` = A (`AGENTS.md` §1). 이번 스펙은 B 소유 파일만 수정하므로 A와의 조율 없이 진행 가능.

## Ontology (Key Entities)
| Entity | Type | Fields | Relationships |
|--------|------|--------|----------------|
| Phone (`.bm-phone`) | core domain | position(bottom-fixed), width, height, z-index(100) | Quiz Modal이 뜨는 동안 완전히 가려져야 함 |
| Quiz Modal Card (`.bm-quiz-phone`) | core domain | position(centered), width(capped), height(capped), z-index(200) | Phone의 실제 위치를 덮어야 함 |
| Quiz Overlay Background | supporting | opacity(42%, 불변) | Quiz Modal Card와 별개 레이어, 이번 스코프에서 불변 |
| Viewport / 화면 비율 | context | width, height, zoom level | Phone·Quiz Modal Card 크기·위치의 기준 |
| HUD (속도계/게이지/타이머) | 지연됨 (deferred) | - | 이번 스코프 밖, main.js 소유 |
| 3D 씬 (world.js) | 지연됨 (deferred) | camera aspect | 이번 스코프 밖, A 소유 |

## Ontology Convergence
| Round | Entity Count | New | Changed | Stable | Stability Ratio |
|-------|-------------|-----|---------|--------|------------------|
| 0 | 2 | 2 (Phone, Quiz Modal) | - | - | N/A |
| 1 | 6 | 4 (Design Resolution, Letterbox, Scale Factor, Stage) | - | 2 | 33% |
| 3 | 4 | 0 | 0 | 4 (Phone, Quiz Modal Card, Viewport, 3D Scene[재분류]) | 100%(핵심 4종 수렴, Letterbox/Scale Factor는 3D 씬 스코프와 함께 폐기) |
| 5 | 6 | 2 (Quiz Overlay Background, HUD) | 0 | 4 | 67% |

## Interview Transcript
<details>
<summary>Full Q&A (5 rounds + Round 0)</summary>

### Round 0 — Topology
**Q:** 이 요청을 2개의 최상위 컴포넌트(퀴즈 모달 차단 강화 / 전역 UI 비율 고정 시스템)로 읽었다. 맞는가?
**A:** 2번만, 1번은 이미 해결된 것으로 간주.

### Round 1
**Q:** 화면 비율이 기준과 다를 때 정확히 어떤 동작을 원하는가?
**A:** 레터박스(검은 마진) + 내부는 고정 디자인 해상도로 축소·확대.
**Ambiguity:** 46% (Goal: 0.75, Constraints: 0.25, Criteria: 0.4, Context: 0.75)

### Round 2
**Q:** 레터박스가 적용되는 범위는 어디까지인가(3D 씬 포함 여부)?
**A:** 잘 모르겠음 — 추천 요청 → AI가 "2D 오버레이만 잠금(3D 풀블리드 유지)"을 추천, 사용자 확인 절차 진행.

### Round 2 (계속)
**Q:** 추천대로 2D 오버레이만 잠그는 방향으로 진행할까?
**A:** "대화 휴대폰이 정면 시야를 충분히 가려야 하는데, 큰 화면에서는 다 보이는 문제도 있음" — 새 제약 등장, 추천 반전(3D+UI 전체 잠금으로).

### Round 3
**Q:** 정정된 추천(3D 씬까지 포함 letterbox, world.js 수정 포함)으로 진행해도 될까?
**A:** "예" → 이후 사용자가 직접 재질문: "화면 크기 상관없이 휴대폰 2개가 차지하는 비율만 일정하면 해결되는 문제 아닌가?" → AI가 동의, 스코프를 phone.js/quiz.js 비례 사이징으로 축소(world.js 불필요).

### Round 4
**Q:** 크기만 비례로 맞춰도 위치가 어긋나면 대화가 비칠 수 있는데, 오버레이 불투명도도 함께 바꿀까?
**A:** 아니오, 크기·위치만 정확히 맞추면 된다 (42% 오버레이 유지).
**Ambiguity:** ~32%

### Round 5
**Q:** 이번 범위에 HUD(속도계·게이지·타이머)도 포함되는가?
**A:** 우선 폰과 퀴즈 카드만. HUD도 필요는 하지만 결과 보고 판단.
**Ambiguity:** 19.5% (Goal: 0.9, Constraints: 0.75, Criteria: 0.7, Context: 0.85)

</details>
