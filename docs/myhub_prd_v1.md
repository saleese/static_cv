# MyHub PRD

> PRD = Product Requirements Document (제품 요구사항 정의서)

| 항목 | 내용 |
|---|---|
| 문서 ID | `PRD-MYHUB-001` |
| 버전 | v1.0 |
| 작성일 | 2026-08-10 |
| 상태 | 구현완료 |
| 작성자 | 이선아 |
| 저장소 | https://github.com/saleese/static_cv |

## 1. 개요

**배경.** 채용 담당자·협업 파트너가 열람할 개인 이력서를 웹으로 상시 공개할 필요가 있었고, 내용(학력·경력·프로젝트 등)이 주기적으로 갱신되는 만큼 코드 수정 없이 데이터만 바꿔 유지보수할 수 있는 구조가 필요했다.

**목적.** 프레임워크 없이 순수 HTML/CSS/JS로 동작하며, 단일 `data.json` 파일 수정만으로 한국어/영어 이력서를 동시에 관리할 수 있는 정적 CV 웹사이트를 구축한다.

**대상 사용자.** (1) 채용 담당자·협업 파트너 등 열람자, (2) 이선아 — 콘텐츠 소유자 겸 관리자.

## 2. 범위

**In Scope**
- 정적 HTML/CSS/JS 1페이지 CV 사이트 (앵커 기반 섹션 네비게이션)
- `data.json` 기반 렌더링, 한/영 동시 관리 및 언어 전환
- 라이트/다크 테마, 768px 기준 반응형(모바일 햄버거 메뉴)
- 브라우저 인쇄 지원, GitHub Pages 배포

**Out of Scope**
- 백엔드/DB, 콘텐츠 관리자(CMS) UI, 로그인·인증
- 한/영 외 추가 언어, 외부 UI 프레임워크·라이브러리
- 실시간 데이터 연동(모든 데이터는 빌드 시점 정적 파일)

## 3. 정보 구조 — 섹션 ID

| ID | 섹션 | 앵커/경로 | 데이터 소스 | 데이터 없을 때 |
|---|---|---|---|---|
| SEC-00 | 프로필 패널 | 없음(고정 사이드바) | `data.json: profile` | 필드 단위로 행 숨김 |
| SEC-01 | 소개 | `#intro` | `data.json: intro` | 섹션+네비 숨김 |
| SEC-02 | 학력 | `#education` | `data.json: education[]` | 섹션+네비 숨김 |
| SEC-03 | 경력 | `#career` | `data.json: career[]` | 섹션+네비 숨김 |
| SEC-04 | 프로젝트 | `#projects` | `data.json: projects[]` | 섹션+네비 숨김 |
| SEC-05 | 논문 및 특허 | `#publications` | `data.json: publications[]` | 섹션+네비 숨김 |
| SEC-06 | 수상 | `#awards` | `data.json: awards[]` | 섹션+네비 숨김 |
| SEC-07 | 스킬 | `#skills` | `data.json: skills.tech[]/languages[]` | 섹션+네비 숨김 |

## 4. 데이터 스키마

언어별로 값이 달라지는 필드는 `{ "ko": "...", "en": "..." }` 객체로, 이메일·URL·연도·기간 등 언어 무관 값은 단일 값으로 저장한다. 기간은 `start`/`end`를 `"YYYY-MM"` 단일 값으로 저장하고 `end: null`은 재직/진행 중을 의미하며, 화면 표기(`2024.03 - 현재` / `Mar 2024 - Present`)는 렌더러가 언어에 맞춰 생성한다.

| 키 | 필드 구성 |
|---|---|
| `profile` | `photo`, `name{ko,en}`, `degree{}`, `badges[]{}`, `birthDate`, `address{}`, `militaryService{}`, `email`, `mobile`, `affiliation{}`, `social[]{type,label,url}` |
| `intro` | `{ko,en}` (단일 문단) |
| `education[]` | `degree{}`, `school{}`, `major{}`, `year`, `gpa` |
| `career[]` | `start`, `end`, `org{}`, `description{}` |
| `projects[]` | `category{}`, `year`, `start`, `end`, `agency{}`, `name{}`, `role{}` |
| `publications[]` | `type{}`, `title`, `venue`, `year` |
| `awards[]` | `name{}`, `org{}`, `year` |
| `skills` | `tech[]{category{},items[]}`, `languages[]{name{},level{}}` |

## 5. 요구사항 명세

### 5.1 기술 요구사항 (TR)

| ID | 요구사항 | 상태 |
|---|---|---|
| TR-01 | 프레임워크/빌드 도구 없이 순수 HTML+CSS+Vanilla JS, 외부 라이브러리 미사용 | Done |
| TR-02 | 파일 3분리(`index.html`/`style.css`/`script.js`), 폰트는 Noto Sans KR | Done |

### 5.2 데이터 요구사항 (DR)

| ID | 요구사항 | 상태 |
|---|---|---|
| DR-01 | `data.json` 단일 파일로 한/영 이력서 동시 관리 | Done |
| DR-02 | 페이지 로드 시 1회만 `fetch`, 언어 전환 시 캐시 재렌더링(재요청 없음) | Done |
| DR-03 | `fetch('data.json')` 상대경로로 하위 경로 배포에도 대응 | Done |

### 5.3 UI/UX 요구사항 (UR)

| ID | 요구사항 | 상태 |
|---|---|---|
| UR-01 | 고정 헤더 + 프로필 패널 + 컨텐츠 패널 레이아웃, 푸터 없음 | Done |
| UR-02 | 라이트 모드 기본, SVG 아이콘 기반 다크모드 토글 | Done |
| UR-03 | 무채색 배경 + 단일 액센트 컬러(`#d97757`), 그라데이션 미사용 | Done |
| UR-04 | 768px 기준 반응형, 모바일은 좌측 햄버거·우측 언어/다크모드/인쇄 버튼 | Done |

### 5.4 기능 요구사항 (FR)

| ID | 요구사항 | 상태 |
|---|---|---|
| FR-01 | 탭 제목 `이름 CV`, 헤더 타이틀 `이름` | Done |
| FR-02 | 한/영 전체 전환, 선택 언어 `localStorage` 저장 | Done |
| FR-03 | 브라우저 인쇄 지원(라이트 모드 강제, 헤더 숨김) | Done |
| FR-04 | 데이터 없는 섹션은 본문·네비게이션 자동 숨김 | Done |

### 5.5 배포 요구사항 (DPR)

| ID | 요구사항 | 상태 |
|---|---|---|
| DPR-01 | `python -m http.server` 로컬 구동 후 렌더링/전환/반응형 검증 | Done |
| DPR-02 | GitHub 저장소(`saleese/static_cv`)에 push, GitHub Pages로 배포 | Done / Pages 활성화 확인 필요 |

## 6. 비기능 요구사항 (NFR)

| ID | 요구사항 |
|---|---|
| NFR-01 | 정적 자원(HTML/CSS/JS/JSON/이미지)만으로 동작, 외부 런타임 의존성 없음 |
| NFR-02 | 최신 데스크톱/모바일 브라우저 호환(CSS `color-mix()` 등 모던 문법 사용) |
| NFR-03 | 버튼 `aria-label`, 시맨틱 마크업 등 최소한의 접근성 확보 |
| NFR-04 | 콘텐츠 갱신은 `data.json` 수정만으로 가능(렌더러 코드 변경 불필요) |

## 7. 파일 구조

```
static_cv/
├── index.html
├── style.css
├── script.js
├── data.json
├── README.md
├── resource/
│   └── icon.png
└── docs/
    └── myhub_prd_v1.md
```

## 변경 이력

| 날짜 | 버전 | 변경 내용 |
|---|---|---|
| 2026-08-10 | v1.0 | 구현 완료된 MyHub 정적 CV 사이트 기준 최초 작성 |
