# PSHUN03 포트폴리오

외부 라이브러리 없이 HTML, CSS, JavaScript만으로 만든 반응형 자기소개 웹페이지입니다.
GitHub API로 공개 저장소 목록을 불러와 Projects 섹션에 카드로 보여 줍니다.
화면은 기와지붕이 이어진 미래 도시를 픽셀 그림으로 꾸몄습니다. 라이트 모드는 새벽, 다크 모드는 밤입니다.

- 배포 URL: https://pshun03.github.io/Codyssey-1-1/
- 저장소: https://github.com/PSHUN03/Codyssey-1-1

## 사용 기술

| 구분 | 내용 |
|---|---|
| 마크업 | HTML5 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `footer`) |
| 스타일 | CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, transition) |
| 스크립트 | JavaScript ES6+ (화살표 함수, 템플릿 리터럴, 구조분해 할당, `fetch` + `async/await`) |
| 외부 리소스 | Google Fonts (IBM Plex Sans KR), Formspree (문의 폼 메일 전달) |
| 배포 | GitHub Pages |

React, Vue, jQuery, Bootstrap, Tailwind 같은 라이브러리는 쓰지 않았습니다.

## 화면

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱 화면](docs/screenshots/desktop.png) | ![모바일 화면](docs/screenshots/mobile.png) | ![다크 모드 화면](docs/screenshots/dark.png) |

## 디자인

게임 산나비의 조선풍 사이버펑크 분위기에서 영감을 받았습니다. 게임의 캐릭터, 로고, 이미지는 쓰지 않았고, 배경과 프로필은 이 페이지용으로 새로 만든 그림입니다.

- 프로필: 등불 모양 머리를 한 수리 로봇
- 배경: 기와지붕 고층 건물과 등이 걸린 전선. 테마마다 그림이 따로 있고, CSS 변수 `--hero-image`로 색과 함께 바뀝니다.
- 픽셀 그림은 `image-rendering: pixelated`를 써서 키워도 번지지 않게 했습니다.

## 기능

- 반응형 레이아웃
  - 모바일 퍼스트로 작성했습니다. 브레이크포인트는 768px(태블릿)과 1024px(데스크톱)입니다.
  - 768px 미만에서는 메뉴를 숨기고 햄버거 버튼을 보여 줍니다.
- 네비게이션
  - Flexbox로 로고를 왼쪽, 메뉴를 오른쪽에 둡니다.
  - 메뉴를 누르면 해당 섹션으로 부드럽게 이동합니다.
- 다크 모드
  - 토글 버튼으로 바꿉니다. 선택한 값은 로컬스토리지(`theme`)에 저장되어 새로고침해도 유지됩니다.
  - 저장된 값이 없으면 운영체제 설정(`prefers-color-scheme`)을 따릅니다.
  - `script`에 `blocking="render"`를 붙여, 테마를 정한 뒤 첫 화면을 그립니다. 새로고침할 때 밝은 화면이 잠깐 보이는 것을 막습니다.
- 스크롤 효과
  - 맨 위로 버튼이 나타나고, 네비게이션 배경색이 바뀝니다.
  - 섹션이 화면에 들어오면 나타나는 애니메이션이 실행됩니다.
- Projects
  - GitHub 공개 저장소를 최근 수정 순으로 카드에 보여 줍니다.
  - Grid의 `auto-fit` + `minmax(260px, 1fr)`로 화면 폭에 따라 열 수가 바뀝니다.
  - 언어별 필터 버튼이 있습니다.
- 문의 폼
  - 빈 칸과 이메일 형식을 검사하고, 오류 메시지는 각 입력칸 아래에 표시합니다.
  - 입력칸을 벗어날 때(`focusout`)와 제출할 때 검사합니다. 오류가 난 칸은 고치는 즉시 메시지가 사라집니다.
  - 제출하면 `preventDefault()`로 페이지 이동을 막고 성공 메시지를 보여 줍니다.
  - 검사를 통과하면 `fetch`로 Formspree에 보내고, Formspree가 메일로 전달합니다. 폼 주소는 `js/main.js`의 `FORM_ENDPOINT`에 있습니다.
  - 전송 중에는 버튼을 잠그고, 실패하면 입력한 내용을 그대로 둔 채 오류 문구를 보여 줍니다.
- Hero 타이핑 효과: 첫 문장이 한 글자씩 나타납니다.

## 기준값

미션 기본값을 그대로 썼습니다. `js/main.js` 맨 위 상수에서 바꿀 수 있습니다.

| 항목 | 값 | 상수 |
|---|---|---|
| 맨 위로 버튼이 나타나는 스크롤 위치 | 300px | `SCROLL_TOP_OFFSET` |
| 네비게이션 배경색이 바뀌는 스크롤 위치 | 60px | `NAV_SCROLL_OFFSET` |
| 스크롤 애니메이션 IntersectionObserver threshold | 0.2 | `REVEAL_THRESHOLD` |

## 상태와 렌더링 흐름

이벤트가 일어나면 상태 값만 바꾸고, 화면은 render 함수가 상태를 보고 다시 그리도록 나눴습니다.

| 흐름 | 이벤트 | 상태 | 화면 변화 |
|---|---|---|---|
| 다크 모드 | 토글 버튼 클릭 | `theme` (`light` / `dark`) | `<html data-theme>`이 바뀌어 CSS 변수 값과 배경 그림이 교체됨 |
| 햄버거 메뉴 | 햄버거 버튼, 메뉴 링크 클릭 | `isMenuOpen` (`true` / `false`) | 메뉴와 버튼의 `active` 클래스 추가/제거 |
| 프로젝트 불러오기 | 페이지 로드, 다시 시도 클릭 | `projectState.status` (`loading` / `success` / `error` / `empty`) | 스피너, 카드 목록, 오류와 재시도 버튼, 빈 상태 문구 중 하나를 표시 |
| 프로젝트 필터 | 언어 버튼 클릭 | `projectState.filter` | 선택한 언어의 카드만 다시 그림 |
| 폼 검증 | 칸 벗어남, 입력, 제출 | `formState.errors` (필드별 오류 문구) | 입력칸 아래 오류 문구와 테두리 색 표시/숨김 |
| 폼 전송 | 제출 | `formState.sendStatus` (`idle` / `sending` / `success` / `error`) | 버튼 문구와 비활성화, 안내 문구 변경 |

## GitHub API 처리

- 엔드포인트: `https://api.github.com/users/PSHUN03/repos`. 수정일 기준으로 정렬하고 포크한 저장소는 뺍니다.
- 상태별 화면:
  - 로딩 중: 스피너와 "로딩 중..." 문구
  - 실패: "프로젝트를 불러올 수 없습니다." 문구와 [다시 시도] 버튼
  - 저장소 0개: "표시할 프로젝트가 없습니다." 문구
- 오류 처리:
  - 인증 없이 호출하면 시간당 60회 제한이 있습니다. 한도를 넘으면 403 응답이 옵니다. 이때는 한도 초과 안내와 함께 오류 화면을 보여 줍니다.
  - 네트워크 오류도 `try/catch`로 잡아 같은 오류 화면으로 보냅니다.
- 저장소 설명처럼 외부에서 온 글자는 `innerHTML`에 넣기 전에 HTML 특수문자를 바꿔서 넣습니다.

## 폴더 구조

```
.
|-- index.html          메인 페이지
|-- css/
|   `-- style.css       전체 스타일 (변수, 레이아웃, 반응형)
|-- js/
|   `-- main.js         인터랙션, 폼 검증, GitHub API 연동
|-- images/
|   |-- profile.png     About 섹션 프로필, 파비콘
|   |-- city-dawn.png   Hero 배경 (라이트 모드)
|   `-- city-night.png  Hero 배경 (다크 모드)
`-- docs/
    `-- screenshots/    README 화면 캡처
```

## 로컬에서 실행하기

VS Code의 Live Server 확장으로 `index.html`을 열면 됩니다.

Python이 설치되어 있다면 아래 명령으로도 실행할 수 있습니다. 실행한 뒤 브라우저에서 `http://localhost:5500`에 접속합니다.

```bash
python -m http.server 5500
```

## 보너스 과제

| 항목 | 상태 |
|---|---|
| 언어별 프로젝트 필터 | 완료 |
| Hero 타이핑 효과 | 완료 |
| 시스템 다크 모드 감지 (`prefers-color-scheme`) | 완료 |
| Formspree 실제 전송 | 연결 완료 |
