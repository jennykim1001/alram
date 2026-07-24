const alarmTimeInput = document.getElementById('alarmTime');
const alarmNameInput = document.getElementById('alarmName');
const setAlarmBtn = document.getElementById('setAlarmBtn');
const statusEl = document.getElementById('status');
const alarmListEl = document.getElementById('alarmList');
const alarmRingingCard = document.getElementById('alarmRingingCard');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');

let alarms = [];
let watcherId = null;

function formatTime(timeString) {
  if (!timeString) return '';
  const [hour, minute] = timeString.split(':');
  return `${hour}시 ${minute}분`;
}

function updateAlarmList() {
  if (alarms.length === 0) {
    alarmListEl.innerHTML = '<li>설정된 알람이 없습니다.</li>';
    return;
  }

  alarmListEl.innerHTML = alarms
    .map((alarm) => {
      const statusText = alarm.isActive ? '대기 중' : '울림 완료';
      return `
        <li>
          <span>${alarm.label} · ${formatTime(alarm.time)} (${statusText})</span>
          <button class="remove-btn" data-id="${alarm.id}">삭제</button>
        </li>
      `;
    })
    .join('');
}

function showStatus(message) {
  statusEl.textContent = message;
}

function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function playBeep() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = 880;
  gain.gain.value = 0.12;

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
  oscillator.stop(ctx.currentTime + 0.6);
  ctx.close();
}

async function playAlarmNewsBriefing() {
  try {
    const data = await fetchRecentNews('IT', 3);
    const items = data.items ?? [];
    renderNewsBriefing(items);
    speakBriefing(buildBriefingText(items));
  } catch (error) {
    // 실패 허용 원칙: 뉴스 브리핑 실패가 알람 핵심 동작을 막지 않도록 격리 처리
    renderNewsBriefing([]);
  }
}

function ringAlarm(alarm) {
  alarm.isActive = false;
  showStatus(`🔔 ${alarm.label} 알람이 울리고 있습니다!`);

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('알람', { body: `${alarm.label} 시간입니다.` });
  }

  playBeep();
  updateAlarmList();

  if (alarmRingingCard) {
    alarmRingingCard.hidden = false;
  }
  playAlarmNewsBriefing();
}

function checkAlarms() {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getSeconds() < 60 ? now.getMinutes() : now.getMinutes()).padStart(2, '0')}`;

  alarms.forEach((alarm) => {
    if (alarm.isActive && alarm.time === currentTime && alarm.lastTriggeredDate !== todayKey) {
      alarm.lastTriggeredDate = todayKey;
      ringAlarm(alarm);
    }
  });
}

function startWatcher() {
  if (watcherId) clearInterval(watcherId);
  watcherId = setInterval(checkAlarms, 1000);
}

setAlarmBtn.addEventListener('click', () => {
  const time = alarmTimeInput.value;
  if (!time) {
    showStatus('시간을 먼저 선택해주세요.');
    return;
  }

  requestNotificationPermission();

  const label = alarmNameInput.value.trim() || '알람';
  alarms.push({
    id: Date.now(),
    label,
    time,
    isActive: true,
    lastTriggeredDate: null,
  });

  alarmNameInput.value = '';
  alarmTimeInput.value = '';
  updateAlarmList();
  showStatus(`${label} 알람이 ${formatTime(time)}에 설정되었습니다.`);
  startWatcher();
});

if (stopAlarmBtn) {
  stopAlarmBtn.addEventListener('click', () => {
    stopBriefing();
    if (alarmRingingCard) {
      alarmRingingCard.hidden = true;
    }
    showStatus('알람을 껐습니다.');
  });
}

alarmListEl.addEventListener('click', (event) => {
  const button = event.target.closest('.remove-btn');
  if (!button) return;

  const id = Number(button.dataset.id);
  alarms = alarms.filter((alarm) => alarm.id !== id);
  updateAlarmList();
  showStatus('알람이 삭제되었습니다.');
});

updateAlarmList();
startWatcher();

const weatherResultEl = document.getElementById('weatherResult');
const SEOUL_LAT = 37.5665;
const SEOUL_LON = 126.9780;

async function getWeather() {
  const apiKey = typeof WEATHER_API_KEY !== 'undefined' ? WEATHER_API_KEY : '';
  const lat = SEOUL_LAT;
  const lon = SEOUL_LON;

  if (!apiKey || apiKey === 'YOUR_OPENWEATHERMAP_API_KEY') {
    weatherResultEl.textContent = 'config.example.js를 복사해 config.js를 만들고 API Key를 입력해주세요.';
    return;
  }

  weatherResultEl.textContent = '날씨 조회 중...';

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&appid=${encodeURIComponent(apiKey)}&units=metric&lang=kr`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      weatherResultEl.textContent = `조회 실패: ${data.message || response.status}`;
      return;
    }

    const cityName = data.name || '알 수 없는 위치';
    const description = data.weather?.[0]?.description ?? '';
    const temp = data.main?.temp;
    const feelsLike = data.main?.feels_like;
    const humidity = data.main?.humidity;

    weatherResultEl.textContent =
      `${cityName}: ${description}, 기온 ${temp}°C (체감 ${feelsLike}°C), 습도 ${humidity}%`;
  } catch (error) {
    weatherResultEl.textContent = '날씨 정보를 가져오는 중 오류가 발생했습니다.';
  }
}

getWeather();
