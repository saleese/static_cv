# MyHub — 웹 기반 CV

프레임워크 없이 순수 HTML + CSS + Vanilla JS로 만든 정적 이력서(CV) 웹 애플리케이션입니다.
`data.json`만 수정하면 렌더러(HTML/CSS/JS) 변경 없이 이력서 내용을 갱신할 수 있습니다.

## 파일 구조

```
myhub_01_static/
├── index.html        # 페이지 골격 (헤더 / 프로필 패널 / 컨텐츠 패널)
├── style.css          # 라이트/다크 테마, 반응형, 인쇄 스타일
├── script.js          # data.json fetch·캐시, 렌더링, 언어·다크모드·모바일 네비 로직
├── data.json          # 이력서 데이터 (한/영 동시 관리)
└── resource/
    └── icon.png       # 프로필 사진 겸 favicon
```

## 로컬 실행

```bash
cd myhub_01_static
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속. `fetch('data.json')`이 상대경로라 어느 서브디렉터리(GitHub Pages 프로젝트 페이지 등)에 배포해도 동작합니다.

## 데이터 갱신 방법

이력서 내용은 전부 `data.json` 한 곳에서만 관리합니다. 페이지 로드 시 최초 1회만 fetch하고, 언어 전환 시에는 캐시된 데이터를 다시 렌더링할 뿐 재요청하지 않습니다.

### 다국어 필드 규칙

- 언어에 따라 내용이 달라지는 텍스트: `{ "ko": "...", "en": "..." }` 형태의 객체
  ```json
  "org": { "ko": "경상국립대학교", "en": "Gyeongsang National University" }
  ```
- 언어와 무관한 값(이메일, URL, 연도, 평점 등): 단일 값
  ```json
  "email": "saleese@gmail.com",
  "year": "2015"
  ```
- 기간(경력·프로젝트)은 `start`/`end`를 `"YYYY-MM"` 형식 단일 값으로 저장하고, `end`가 `null`이면 재직중을 의미합니다. 화면에는 언어에 맞춰 `2024.03 - 현재` / `Mar 2024 - Present` 형태로 자동 변환되어 표시됩니다(`script.js`의 `formatPeriod`).
- 생년월일(`birthDate`)도 `"YYYY-MM-DD"` 단일 값으로 저장하며, 언어별 표기(`1985년 4월 12일` / `Apr 12, 1985`)는 자동 변환됩니다(`formatDate`).

### 빈 섹션 자동 숨김

`education`, `career`, `projects`, `publications`, `awards`, `skills.tech`/`skills.languages`, `intro` 각각이 비어 있거나 존재하지 않으면 해당 섹션과 네비게이션 메뉴가 자동으로 숨겨집니다. 섹션을 통째로 없애고 싶으면 `data.json`에서 해당 키를 빈 배열(`[]`) 또는 빈 문자열로 두거나 키 자체를 제거하면 됩니다.

## 섹션별 필드 요약

### `profile` (프로필 패널)

| 필드 | 타입 | 설명 |
|---|---|---|
| `photo` | 단일 값 (경로) | 프로필 사진 경로 |
| `name.ko` / `name.en` | 단일 값 | 이름 (한글/영문 항상 함께 표시) |
| `degree` | ko/en 객체 | 이름 옆 괄호 표기 (예: 박사/Ph.D.) |
| `badges` | ko/en 객체 배열 | 직무·역할 칩(チップ) |
| `birthDate` | 단일 값 (`YYYY-MM-DD`) | 생년월일 |
| `address` | ko/en 객체 | 주소 (구 단위까지만 권장) |
| `militaryService` | ko/en 객체 | 병역 여부 |
| `email` | 단일 값 | 이메일 (mailto 링크 자동 생성) |
| `mobile` | 단일 값 | 휴대폰 번호 |
| `affiliation` | ko/en 객체 | 현재 소속 |
| `social` | 배열 | `{ type, label, url }` — `type`은 `github` / `scholar` / `linkedin` 지원(아이콘 매핑), 새 타입 추가 시 `script.js`의 `SOCIAL_ICONS`에 SVG 추가 필요 |

### `intro` (소개)

ko/en 객체 하나. 한 문단 자기소개.

### `education` (학력) — 배열

| 필드 | 타입 |
|---|---|
| `degree` | ko/en 객체 (학사/석사/박사 등) |
| `school` | ko/en 객체 |
| `major` | ko/en 객체 |
| `year` | 단일 값 (졸업년도) |
| `gpa` | 단일 값 (예: `"4.35/4.5"`) |

### `career` (경력) — 배열

| 필드 | 타입 |
|---|---|
| `start` / `end` | 단일 값 `YYYY-MM`, `end: null`이면 재직중 |
| `org` | ko/en 객체 (소속 기관) |
| `description` | ko/en 객체 (직위/역할) |

### `projects` (프로젝트) — 배열

| 필드 | 타입 |
|---|---|
| `category` | ko/en 객체 (구분: 정부과제/산학과제 등) |
| `year` | 단일 값 |
| `start` / `end` | 단일 값 `YYYY-MM` |
| `agency` | ko/en 객체 (수행·발주 기관) |
| `name` | ko/en 객체 (프로젝트명) |
| `role` | ko/en 객체 (역할: PI/공동연구원 등) |

### `publications` (논문 및 특허) — 배열

| 필드 | 타입 |
|---|---|
| `type` | ko/en 객체 (국제저널/국내학술대회/특허 등) |
| `title` | 단일 값 또는 ko/en 객체 (원문 제목이 언어 무관이면 단일 값 사용 가능) |
| `venue` | 단일 값 또는 ko/en 객체 (게재지·출원번호 등) |
| `year` | 단일 값 |

### `awards` (수상) — 배열

| 필드 | 타입 |
|---|---|
| `name` | ko/en 객체 |
| `org` | ko/en 객체 (수여 기관) |
| `year` | 단일 값 |

### `skills` (스킬)

```json
"skills": {
  "tech": [
    { "category": { "ko": "...", "en": "..." }, "items": ["Java", "Python", "..."] }
  ],
  "languages": [
    { "name": { "ko": "영어", "en": "English" }, "level": { "ko": "능숙", "en": "Fluent" } }
  ]
}
```

`items`의 기술명(Java, Python 등)은 언어 무관 고유명사이므로 단일 값 배열로 저장합니다.

## 기능 메모

- **언어 전환**: 헤더 우측 버튼(`EN` / `한글`), 선택값은 `localStorage("myhub-lang")`에 저장되어 재방문 시 유지됩니다.
- **다크 모드**: 헤더 우측 토글 버튼, `localStorage("myhub-theme")`에 저장됩니다. 기본값은 라이트 모드입니다.
- **인쇄**: 헤더의 프린터 아이콘 → `window.print()` 호출. 인쇄 시에는 다크 모드여도 라이트 모드 색상으로 강제 전환되고, 헤더/모바일 메뉴는 숨김 처리됩니다.
- **모바일(≤768px)**: 상단 네비게이션이 햄버거 버튼(좌측)으로 전환되고, 언어/다크모드/인쇄 버튼은 우측에 유지됩니다.
- **새 섹션 추가**: `script.js`의 `SECTIONS` 배열에 `{ id, title, hasData, render }` 형태로 항목을 추가하고, `data.json`에 대응 키를 추가하면 됩니다.

## 배포 (GitHub Pages)

이 디렉터리를 GitHub Pages로 배포하면 됩니다(예: repo 설정에서 Pages 소스를 이 폴더로 지정, 또는 별도 `gh-pages` 브랜치 사용). 모든 리소스 경로가 상대경로이므로 리포지토리 루트가 아닌 하위 경로(`/DAY00/myhub_01_static/`)로 배포되어도 정상 동작합니다.
