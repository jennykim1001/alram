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

- 알람 데이터가 메모리에만 존재하여 새로고침/탭 종료 시 모두 사라짐 (localStorage 등 영속화 미구현)
- 브라우저 탭이 백그라운드/절전 상태일 때 `setInterval` 타이머가 지연되거나 멈출 수 있음
- Notification API는 사용자가 권한을 허용한 경우에만 동작
