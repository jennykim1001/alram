// 이 파일을 복사해 config.js로 저장하고 본인 API Key를 입력하세요.
// config.js는 .gitignore에 등록되어 있어 커밋되지 않습니다.
const WEATHER_API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';

// Google Cloud Console에서 발급받은 OAuth 2.0 클라이언트 ID (웹 애플리케이션 유형)
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_OAUTH_CLIENT_ID';

// 알람을 저장할 구글 스프레드시트 ID (시트 URL의 /d/ 뒤 문자열)
const SPREADSHEET_ID = 'YOUR_GOOGLE_SPREADSHEET_ID';

// 데이터를 기록할 시트(탭) 이름
const SHEET_NAME = 'Alarms';

// Supabase에 배포한 naver-news Edge Function의 호출 URL
const SUPABASE_NEWS_FUNCTION_URL = 'YOUR_SUPABASE_NEWS_FUNCTION_URL';

// Supabase 프로젝트의 anon(publishable) key. 비밀키가 아니라 공개용 키이므로 프론트엔드에 둬도 안전합니다.
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
