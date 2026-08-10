# BUSY MAN — AI 활용 기술 문서

AI는 개발 과정에서만 사용했다. 완성된 게임은 실행 중 AI 서비스나 외부 API를 호출하지 않으며,
AI가 만든 코드·콘텐츠·이미지는 사람이 검토한 뒤 정적 파일로 포함했다.

## 1. 사용 도구와 전체 흐름

| 도구 | 사용 범위 |
| --- | --- |
| Claude Opus 5 웹 대화 | 아이디어 검토, 일정 산출, 프로토타입, 렌더러 비교, 밸런스 분석 |
| Claude Code — Claude Opus 5·Sonnet 5 | 요구사항 명세, 코드·테스트 작성, 오류 조사, 문서 정리 |
| Oh My Claude Code(OMC) | 요구사항 인터뷰, 계획 검토, 역할별 에이전트 조정 |
| Codex — gpt-5.5·gpt-5.6-terra·gpt-5.6-sol | 코드·콘텐츠 구현, 테스트, 검증, 이미지 생성 호출, 문서·자동화 작업 |
| GitHub Copilot code review | PR 변경 파일을 저장소 전용 기준으로 검토 |
| Gemini / Nano Banana | 휴대전화 UI 참고 이미지 생성 |
| ChatGPT 이미지 생성 | 도시 배치 참고 이미지와 시작 화면 키아트 생성 |

모델명은 작업 기록을 따르고 미확인 버전은 추정하지 않았다.

```text
사람이 목표·수정 범위·완료 기준 제시
        ↓
AGENTS.md와 OMC로 공통 제약·구현 범위·계획 확정
        ↓
Git worktree로 병렬 작업의 브랜치·폴더 분리
        ↓
AI가 코드·콘텐츠·문서를 생성하고 실행·테스트
        ↓
pr-commit으로 커밋·PR 정리 → Copilot 리뷰
        ↓
사람이 결과를 확인해 반영·수정·폐기 결정
        ↓
Hooks로 프롬프트·커밋 연결 → ai-log로 정식 기록
```

## 2. AI 작업을 통제한 구조

### 2.1 `AGENTS.md` — 공통 작업 지침

Claude Code와 Codex는 `AGENTS.md`를 저장소 지침의 정본으로 사용했다.

| 주요 지침 | 목적 |
| --- | --- |
| 다른 담당자의 파일은 합의 없이 수정하지 않는다 | AI 작업 간 덮어쓰기 방지 |
| 공유 값은 합의한 네 가지 접점으로 제한한다 | 연동 방식 불일치 방지 |
| 확정·잠정·열림으로 나누고 열림 항목은 구현하지 않는다 | 미정 사항의 임의 확정 방지 |
| three.js는 동봉하고 모듈·에셋은 상대경로로 참조한다 | 배포 환경의 실행 실패 방지 |
| PR로 병합하고 squash·rebase·force-push를 금지한다 | 커밋과 프롬프트 연결 유지 |

**공통 지시 패턴**

> 두 팀원이 여러 AI 세션으로 병렬 작업한다. 담당 파일과 공유 상태 네 가지를 고정하고, 다른
> 담당자의 파일과 합의되지 않은 결정은 수정하지 마라. 변경은 이유 단위의 커밋과 PR로 남겨라.

### 2.2 Hooks — 프롬프트와 결과 자동 연결

Claude Code와 Codex는 같은 `.agents/hooks/log-prompt.mjs`를 서로 다른 두 이벤트에서 실행했다.
입력 시점에는 결과 커밋이 아직 없으므로 원문 수집과 결과 연결을 두 단계로 분리했다.

#### 2.2.1 `UserPromptSubmit` Hook

- 프롬프트 원문, 시각, 브랜치, 도구·모델과 작업 시작 커밋을 기록한다.
- 아직 결과가 없으므로 반영 커밋 칸은 pending 상태로 만든다.
- 프롬프트 안에 코드 블록이 있어도 원문 형식이 깨지지 않게 보존한다.

#### 2.2.2 `Stop` Hook

- 작업 시작점 이후의 커밋을 찾아 가장 최근 pending 항목에 연결한다.
- 커밋이 없으면 `_없음_`으로 기록하고, 자정을 넘긴 세션은 최근 날짜 파일에서 찾는다.
- 두 훅 모두 기록 실패로 개발 세션을 중단시키지 않는다.

### 2.3 Skills — 기록과 Git 작업 표준화

두 Skill은 규칙을 복제하지 않고 `AGENTS.md`를 참조하며, 반복 작업의 실행 절차만 담당한다.

#### 2.3.1 `ai-log`

raw 원문과 실제 Git 변경을 대조해 정식 활용 로그로 승격한다. raw 내용은 정식 로그에 옮기지
않으며, 반영·폐기 여부와 사람이 수정한 부분은 사람이 확인한다. 이 스킬은 개발 기록 절차이며
이 기술 문서의 작성 지침은 아니다.

#### 2.3.2 `pr-commit`

파일 소유권과 공유 접점을 검사하고, 한 가지 이유의 변경끼리 커밋으로 나눈다. 커밋 메시지와
PR 본문을 먼저 제시하며 사람 확인 뒤 실행한다. 기록을 보존하기 위해 squash·rebase·force-push는
사용하지 않는다.

### 2.4 계획·병렬 작업·리뷰

| 수단 | 사용 방식 |
| --- | --- |
| Oh My Claude Code | `deep-interview`로 미정 사항을 좁히고 `ralplan`의 Planner·Architect·Critic 검토 뒤 구현 |
| Git worktree | 병렬 작업마다 브랜치와 폴더, 서버, 테스트 환경을 분리해 파일 충돌 방지 |
| GitHub Copilot | PR에서 소유권·공유 상태·배포 경로를 재검토. 사용량 제한으로 리뷰가 없으면 사람이 테스트 |

## 3. 대표 프롬프트 — 실제 활용 패턴

아래 문장은 원문 인용이 아니라, 실제 프롬프트에서 반복된 목표·제약·검증 기준을 심사용으로
압축한 대표형이다. 내용은 raw 기록과 반영된 결과를 기준으로 구성했다.
프롬프트에는 코드 작성 요청뿐 아니라 필요한 산출물, 지켜야 할 경계, 완료를 판정할 검증 기준을
함께 넣었다.

### 3.1 가능성과 기술 선택 검증

#### 핵심 상호작용 프로토타입

> 전방과 휴대전화를 번갈아 보는 상호작용만 검증할 수 있는 최소 프로토타입을 제작하라.
> 전방에는 행인을, 휴대전화에는 경로 정보를 배치해 한쪽만 계속 봐서는 진행하기 어렵게 하라.
> 1인칭 이동에서 화면 전환이 실제 선택을 만드는지와 멀미 가능성을 확인하라.

- **AI 역할:** 전방과 휴대전화에 정보를 나누고 시선을 전환하는 최소 프로토타입 제작.
- **사람의 결정:** 플레이 후 전방·휴대전화 전환을 현재 게임의 핵심 상호작용으로 채택.
- **산출물:** `prototype/busy-man-prototype.html`

#### 일정 산출

> 남은 개발 기간과 제출물 5종을 역산해 파일 단위 역할 분담과 일자별 일정을 한 페이지 공유
> 문서로 정리하라. 실패 위험까지 포함해 팀이 그대로 공유할 수 있게 하라.

- **AI 역할:** 가용 시간·제출물 역산, 파일 단위 역할 분담과 일자별 일정을 담은 공유용 문서 제작.
- **사람의 결정:** 실제 역할과 어긋난 A/B 표기를 발견해 정정하고, 코드 소유권은 `AGENTS.md`를 정본으로 우선.
- **산출물:** `docs/team-plan.html`

#### 렌더러 비교

> Canvas 2D와 three.js로 동일 장면을 도형·에셋 버전으로 각각 구현하라. 설명표가 아니라
> 회전·이동·3D 에셋 결과를 직접 비교할 수 있게 하라.

- **AI 역할:** 같은 조건의 비교 파일 제작.
- **사람의 결정:** three.js를 선택하고 r160 라이브러리를 저장소에 동봉.
- **산출물:** `docs/renderer-comparison.html`

#### 상벌과 질문 강제성

> 보상·오답·무응답 비용을 같은 기준으로 비교하고, 질문을 무시하는 전략이 클리어에 유리한지
> 계산하라. 권고는 자동 반영하지 말고 채택 여부를 판단할 근거로 제시하라.

- **AI 역할:** 손익분기점과 질문 응답 비용 분석.
- **사람의 결정:** 계산과 플레이를 대조해 일부 권고만 채택.
- **산출물:** `docs/game_balance_review.html`

### 3.2 제약을 고정한 기능 구현

> 확정됐거나 변경 비용이 낮은 부분만 구현하라. 폰·질문·콘텐츠를 분리하고 질문이 열리면 이동과
> 게임 시간을 멈춰라. 타임아웃은 오답과 같은 경로로 처리하고 합의된 공유 상태 외의 연결은
> 만들지 마라.

- **AI 역할:** 대화 스트림, 질문 모달, 정적 JSON 콘텐츠와 검증 화면 구현.
- **사람의 결정:** 폰 표시 방식, 정지 규칙, 공유 경계를 확정하고 계획의 충돌을 구현 전에 정정.

### 3.3 콘텐츠 생성과 품질 검증

> 시간·회의실·금액을 판마다 다시 생성하되 같은 판의 근거 대화와 정답은 일치시켜라. 두 정보를
> 묻는 문제는 한 정보만으로 답을 추론할 수 없게 보기를 구성하고, 새 판의 값 변경과 정답 판정을
> 검사하라.

- **AI 역할:** 동적 값 생성, 복합 질문과 콘텐츠 검사 코드 작성.
- **사람의 결정:** 한 정보만으로 추론 가능한 보기를 두 차례 거부하고 공정한 조합으로 수정.

### 3.4 리팩터링과 성능 검증

> 월드 파일을 기능별로 분리하되 기존 주행·충돌·경로 동작을 바꾸지 마라. 반복 에셋은 재사용하고,
> 모든 에셋이 준비되기 전에 게임 화면을 노출하지 마라.

- **AI 역할:** 월드 모듈 분리, 반복 에셋 인스턴싱, 초기 로딩 대기 구현.
- **사람의 결정:** 기존 동작 유지와 미완성 장면 미노출을 브라우저에서 확인.

### 3.5 제출 문서 PDF 조판과 검수

> `PDF_공통_스타일_명세.md`를 세 제출 문서의 조판 정본으로 삼아 Markdown 원문과
> 제목 계층을 바꾸지 말고 A4 세로 PDF로 변환하라. 표지·목차·머리말·꼬리말과 표 분할
> 규칙을 적용하고, 텍스트 선택·외부 링크·PDF 탐색 목차가 유지되는지 검수하라.

- **AI 역할:** 공통 색상·글꼴·여백과 문서별 제약을 변환용 스타일로 구현하고 Chrome 계열 인쇄 조건으로 PDF 생성·검수.
- **사람의 결정:** 세 문서의 내용은 각 Markdown을, 시각·조판 규칙은 `PDF_공통_스타일_명세.md`를 정본으로 삼고 표지 외 불필요한 장식을 추가하지 않도록 확정.
- **검수 기준:** A4 다중 페이지, 한글 글꼴, 줄바꿈, 반복 표 헤더, 클릭 가능한 링크, 제목 탐색, 잘림 여부를 최종 파일에서 확인.

## 4. 검증과 한계

| 대상 | 검증 방법 |
| --- | --- |
| 기획·분석 | 확정 조건과 대조하고 실제 플레이로 채택 여부 결정 |
| 코드·병렬 작업 | worktree별 변경과 기준 커밋 확인, 테스트와 브라우저 재현 |
| 콘텐츠·이미지 | 정답·편향·랜덤값을 검사하고 실제 화면에서 구도·가독성 확인 |
| PR | Copilot 의견을 재검토하고 테스트와 함께 병합 여부 판단 |
| 제출 PDF | `PDF_공통_스타일_명세.md`와 대조해 페이지 규격·조판·글꼴·링크·탐색 목차 확인 |

Copilot 사용량 제한으로 일부 PR에는 자동 리뷰가 없었다. AI 결과가 실제 실행과 다르면 수정하거나
되돌렸으며, 병합과 최종 사용 여부는 사람이 결정했다.

## 5. 외부 에셋·오픈소스 출처

### 5.1 게임에 포함한 오픈소스

| 파일 | 출처 | 버전·라이선스 | 사용 방식 |
| --- | --- | --- | --- |
| `vendor/three.module.js` | [three.js](https://unpkg.com/three@0.160.0/build/three.module.js) | r160 · MIT | 3D 렌더러. 저장소에 포함해 상대경로로 불러옴 |
| `vendor/GLTFLoader.js` | [three.js GLTFLoader](https://github.com/mrdoob/three.js/blob/r160/examples/jsm/loaders/GLTFLoader.js) | r160 · MIT | glTF/GLB 파일 로드. 내부 import만 저장소 상대경로로 변경 |
| `vendor/BufferGeometryUtils.js` | [three.js BufferGeometryUtils](https://github.com/mrdoob/three.js/blob/r160/examples/jsm/utils/BufferGeometryUtils.js) | r160 · MIT | GLTFLoader가 사용하는 보조 모듈. 내부 import만 상대경로로 변경 |

### 5.2 개발에 사용한 오픈소스

| 도구 | 출처 | 라이선스 | 사용 범위 |
| --- | --- | --- | --- |
| Oh My Claude Code | [Yeachan-Heo/oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | MIT | 요구사항 인터뷰, 계획 검토, 역할별 에이전트 조정 |

Git worktree는 병렬 작업 환경을 분리하는 Git 기능으로 사용했으며 게임 실행 파일에는 포함되지
않는다. GitHub Copilot은 외부 AI 리뷰 서비스이며 오픈소스 구성요소로 분류하지 않았다.

### 5.3 AI 생성 이미지

| 파일 | 생성 도구 | 용도 | 게임 포함 여부 |
| --- | --- | --- | --- |
| `docs/질문_이벤트_휴대폰_UI_예시.png` | Gemini / Nano Banana | 휴대전화 UI 참고 목업 | 미포함 |
| `docs/map/맵분위기.png` | ChatGPT 이미지 생성 | 도시 배치·분위기 참고 목업 | 미포함 |
| `assets/cover/cover-keyart.png` | ChatGPT 이미지 생성 | 시작 화면 키아트 | 포함 |

세부 모델 버전은 작업 기록에서 확인되지 않아 별도로 추정하지 않았다.

[Google 이용약관](https://policies.google.com/terms)에 따라 Gemini 생성 이미지에는 Google이
소유권을 주장하지 않으며, [OpenAI 이용약관](https://openai.com/policies/row-terms-of-use/)에 따라
ChatGPT 생성 이미지의 권리는 법이 허용하는 범위에서 사용자에게 귀속된다.

### 5.4 Pixabay 사운드

| 현재 파일 | 용도 | 원본 | 라이선스 |
| --- | --- | --- | --- |
| `sounds/game_start.mp3` | 게임 시작·질문 진입 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-game-start-317318/) | Pixabay Content License |
| `sounds/bgm.mp3` | 배경음악 | [Pixabay 원본](https://pixabay.com/music/video-games-game-gaming-minecraft-background-music-377647/) | Pixabay Content License |
| `sounds/game_over.mp3` | 시간 초과 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EB%AE%A4%EC%A7%80%EC%BB%AC-game-over-417465/) | Pixabay Content License |
| `sounds/game_clear.mp3` | 도착 성공 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EB%AE%A4%EC%A7%80%EC%BB%AC-victory-bell-success-fanfare-576275/) | Pixabay Content License |
| `sounds/correct.mp3` | 질문 정답 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-short-success-sound-glockenspiel-treasure-video-game-6346/) | Pixabay Content License |
| `sounds/incorrect.mp3` | 질문 오답 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-error-notification-08-206492/) | Pixabay Content License |
| `sounds/dash.mp3` | 가속 시작 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-cloud-spread-394490/) | Pixabay Content License |
| `sounds/bell.mp3` | 질문 종료 3초 전 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-winner-bell-game-show-91932/) | Pixabay Content License |
| `sounds/people_collision.mp3` | 보행자 충돌 | [Pixabay 원본](https://pixabay.com/ko/sound-effects/%EC%98%81%ED%99%94-%EB%B0%8F-%ED%8A%B9%EC%88%98-%ED%9A%A8%EA%B3%BC-impact-thud-291047/) | Pixabay Content License |

Pixabay의 [라이선스 요약](https://pixabay.com/service/license-summary/)과
[FAQ](https://pixabay.com/service/faq/)에 따라 콘텐츠는 무료로 사용·수정할 수 있다. 원본 파일을
그 자체로 독립 판매하거나 배포하는 것은 허용되지 않는다.
