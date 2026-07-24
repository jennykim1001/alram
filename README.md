# 간단한 알람 (Simple Alarm)

브라우저에서 동작하는 순수 HTML/CSS/JavaScript 알람 웹앱입니다. 별도의 빌드 도구나 프레임워크 없이 바닐라 JS로 구현되었습니다.

## 파일 구성

- `index.html` — 알람 설정 폼과 알람 목록을 렌더링하는 마크업
- `style.css` — 다크 테마 기반 카드형 UI 스타일
- `script.js` — 알람 등록/삭제, 시간 감시, 알림 및 소리 재생 로직

## 주요 기능

- **알람 등록**: 시간(`<input type="time">`)과 이름을 입력해 알람을 추가
- **알람 목록 관리**: 등록된 알람을 리스트로 표시하고, 각 항목을 개별 삭제 가능
- **정시 감지**: `setInterval`로 1초마다 현재 시각을 확인해 등록된 알람 시각과 일치하면 알람을 울림
- **중복 실행 방지**: 알람별로 `lastTriggeredDate`(년-월-일 키)를 기록해 같은 날 동일 알람이 여러 번 울리지 않도록 처리
- **브라우저 알림(Notification API)**: 최초 알람 설정 시 알림 권한을 요청하고, 알람이 울릴 때 데스크톱 알림 표시
- **소리 알림**: Web Audio API(`AudioContext`)로 사인파 비프음을 생성해 재생 (별도 오디오 파일 불필요)

## 기술적 구현 포인트

### 상태 관리
- 알람 데이터는 전역 배열 `alarms`에 메모리 상으로만 저장(새로고침 시 초기화, 별도 영속화 없음)
- 각 알람 객체는 `{ id, label, time, isActive, lastTriggeredDate }` 구조

### 시간 감시 로직 (`checkAlarms`)
- `Date` 객체로 현재 시각을 `HH:MM` 형식 문자열로 변환 후 알람의 `time` 값과 문자열 비교
- 활성 상태(`isActive`)이고 오늘 아직 울리지 않은 알람만 트리거

### 오디오 재생 (`playBeep`)
- `AudioContext` + `OscillatorNode` + `GainNode`로 880Hz 사인파를 생성
- `exponentialRampToValueAtTime`으로 볼륨을 서서히 줄여 자연스러운 감쇠 효과 구현
- 재생 후 컨텍스트를 `close()`하여 리소스 정리

### UI 렌더링
- 알람 목록은 `innerHTML` + `map/join`으로 매번 전체 재렌더링하는 단순한 방식
- 삭제 버튼 클릭은 이벤트 위임(`alarmListEl`에 리스너 하나로 처리, `closest('.remove-btn')`으로 타겟 판별)

## 실행 방법

`index.html` 파일을 브라우저로 열면 바로 동작합니다. 별도 서버나 설치 과정이 필요 없습니다.

## 알려진 제한 사항

- 알람 데이터가 메모리에만 존재하여 새로고침/탭 종료 시 모두 사라짐 (구글 시트 연동 시에는 시트에 별도로 백업됨)
- 브라우저 탭이 백그라운드/절전 상태일 때 `setInterval` 타이머가 지연되거나 멈출 수 있음
- Notification API는 사용자가 권한을 허용한 경우에만 동작

## 구글 스프레드시트 연동

알람을 등록/삭제/발생시킬 때마다 지정한 구글 스프레드시트에 현재 알람 목록 전체를 자동으로 덮어써 저장합니다. 서버 없이 브라우저에서 Google Identity Services(OAuth)로 로그인해 Sheets API를 직접 호출하는 방식입니다.

### 사전 준비 (Google Cloud Console)

1. https://console.cloud.google.com/ 에서 새 프로젝트를 만듭니다 (또는 기존 프로젝트 사용).
2. "API 및 서비스 > 라이브러리"에서 **Google Sheets API**를 검색해 활성화합니다.
3. "API 및 서비스 > OAuth 동의 화면"에서 동의 화면을 구성합니다 (테스트 단계라면 "테스트 사용자"에 본인 구글 계정을 추가).
4. "API 및 서비스 > 사용자 인증 정보"에서 **OAuth 클라이언트 ID**를 생성합니다.
   - 애플리케이션 유형: **웹 애플리케이션**
   - 승인된 자바스크립트 원본에 실제 서비스 주소를 추가 (예: `http://localhost:5500`, GitHub Pages라면 `https://<username>.github.io`)
5. 발급된 클라이언트 ID를 복사합니다.

### 스프레드시트 준비

1. 구글 드라이브에서 새 스프레드시트를 만듭니다.
2. 시트 이름(탭 이름)을 `Alarms`로 지정합니다 (다른 이름을 쓰려면 `config.js`의 `SHEET_NAME` 값을 맞춰 변경).
3. 주소창 URL에서 `https://docs.google.com/spreadsheets/d/여기가_스프레드시트_ID/edit` 형태의 `여기가_스프레드시트_ID` 부분을 복사합니다.

### config.js 설정

`config.example.js`를 복사해 `config.js`로 저장한 뒤 아래 값을 채웁니다.

```js
const GOOGLE_CLIENT_ID = '발급받은 OAuth 클라이언트 ID';
const SPREADSHEET_ID = '복사한 스프레드시트 ID';
const SHEET_NAME = 'Alarms';
```

### 사용 방법

1. 앱을 열고 "구글 시트 연동" 카드의 **구글 계정으로 연결** 버튼을 클릭합니다.
2. 구글 로그인/권한 동의 팝업에서 스프레드시트 접근을 허용합니다.
3. 이후 알람을 추가/삭제하거나 알람이 울릴 때마다 자동으로 시트 전체가 최신 알람 목록으로 갱신됩니다.

### 참고

- 매 동기화마다 시트의 기존 내용을 지우고 현재 `alarms` 배열 전체를 다시 씁니다 (증분 저장이 아님).
- 액세스 토큰은 메모리에만 유지되며 탭을 새로고침하면 다시 로그인해야 합니다.
- `GOOGLE_CLIENT_ID` 또는 `SPREADSHEET_ID`가 설정되지 않으면 연동 기능은 비활성 상태로 표시됩니다.
