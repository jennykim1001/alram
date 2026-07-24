# CLAUDE.md — news 폴더 세부 규칙

이 문서는 `news/` 폴더 안의 파일을 다룰 때만 참고할 세부 규칙이다.
프로젝트 전체 공통 규칙(보안, 실패 허용 원칙 등)은 루트 `CLAUDE.md`를 따르며 여기서는 반복하지 않는다.

## 담당 범위

이 폴더는 알람 앱의 '최근뉴스' 조회 및 TTS 브리핑 기능을 담당한다.

## 파일 구조 규칙

- 이 폴더에는 `news.js`, `news.css` 파일만 둔다. 다른 파일을 임의로 추가하지 않는다.

## 함수 이름 규칙

- 데이터를 가져오는 함수: `fetchXxx` (예: `fetchRecentNews`)
- 화면에 그리는 함수: `renderXxx` (예: `renderNewsList`, `renderNewsBriefing`)
- 순수 변환 함수: `buildXxx` / `stripXxx` (예: `buildBriefingText`, `stripHtmlTags`)

## 함수 시그니처

- 함수 시그니처는 `guide/최근뉴스_기술명세서.md`의 5번(프론트엔드 — news.js), 9.4번(news.js 추가 함수) 표를 그대로 따른다.
- 파라미터 이름, 개수, 순서를 임의로 바꾸지 않는다. 표에 정의된 함수:
  - `fetchRecentNews(keyword, count)`
  - `renderNewsList(items)`
  - `stripHtmlTags(str)`
  - `renderNewsBriefing(items)`
  - `buildBriefingText(items)`
  - `speakBriefing(text)`
  - `stopBriefing()`

## script.js와의 경계

- `script.js`(알람 로직)는 이 폴더의 함수를 호출만 하고, 뉴스 관련 로직(조회, 렌더링, TTS 등)을 직접 작성하지 않는다.
- 뉴스 관련 로직 변경이 필요하면 항상 `news/news.js` 안에서 처리한다.
