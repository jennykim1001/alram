async function fetchRecentNews(keyword, count = 5) {
  const response = await fetch(SUPABASE_NEWS_FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ keyword, count }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`뉴스 조회 실패: ${response.status}`);
  }

  return response.json();
}

function stripHtmlTags(str) {
  return str.replace(/<[^>]*>/g, "");
}

function buildNewsListHtml(items) {
  if (!items || items.length === 0) {
    return `<p class="status">표시할 뉴스가 없습니다</p>`;
  }

  return items
    .map((item) => {
      const title = stripHtmlTags(item.title);
      const description = stripHtmlTags(item.description);
      return `
        <article class="news-card">
          <h3 class="news-title">${title}</h3>
          <p class="news-description">${description}</p>
          <div class="news-meta">
            <span class="news-pubdate">${item.pubDate}</span>
            <a class="news-link" href="${item.link}" target="_blank" rel="noopener noreferrer">원문보기</a>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderNewsList(items) {
  const newsWindow = window.open("", "_blank", "width=480,height=640");
  if (!newsWindow) return;

  const newsCssHref = new URL("news/news.css", window.location.href).href;

  newsWindow.document.write(`
    <!DOCTYPE html>
    <html lang="ko">
      <head>
        <meta charset="UTF-8" />
        <title>최근뉴스</title>
        <link rel="stylesheet" href="${newsCssHref}" />
        <style>
          body {
            margin: 0;
            padding: 16px;
            background: #111827;
            color: #f9fafb;
            font-family: "Pretendard", "Apple SD Gothic Neo", sans-serif;
          }
          h1 {
            font-size: 1.2rem;
            margin: 0 0 12px;
          }
        </style>
      </head>
      <body>
        <h1>최근뉴스</h1>
        <div id="newsList">${buildNewsListHtml(items)}</div>
      </body>
    </html>
  `);
  newsWindow.document.close();
}

function buildOrdinalLabel(index) {
  const ordinals = ["첫번째", "두번째", "세번째", "네번째", "다섯번째"];
  return ordinals[index] ?? `${index + 1}번째`;
}

function buildBriefingText(items) {
  if (!items || items.length === 0) return "";

  return items
    .map((item, index) => {
      const title = stripHtmlTags(item.title);
      const description = stripHtmlTags(item.description ?? "");
      return `${buildOrdinalLabel(index)} 뉴스, ${title}. ${description}`;
    })
    .join(" ");
}

function renderNewsBriefing(items) {
  const newsBriefingEl = document.getElementById("newsBriefing");
  if (!newsBriefingEl) return;

  if (!items || items.length === 0) {
    newsBriefingEl.innerHTML = `<p class="status">표시할 뉴스가 없습니다</p>`;
    return;
  }

  newsBriefingEl.innerHTML = items
    .map((item, index) => {
      const title = stripHtmlTags(item.title);
      const description = stripHtmlTags(item.description ?? "");
      return `
        <article class="news-card">
          <h3 class="news-title">${buildOrdinalLabel(index)} 뉴스, ${title}</h3>
          <p class="news-description">${description}</p>
        </article>
      `;
    })
    .join("");
}

function speakBriefing(text) {
  if (!text || !("speechSynthesis" in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  window.speechSynthesis.speak(utterance);
}

function stopBriefing() {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}

function showNewsStatus(message, { retry } = {}) {
  const newsStatusEl = document.getElementById("newsStatus");
  if (!newsStatusEl) return;

  if (!message) {
    newsStatusEl.hidden = true;
    newsStatusEl.textContent = "";
    return;
  }

  newsStatusEl.hidden = false;
  newsStatusEl.textContent = message;

  if (retry) {
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "news-retry-btn";
    retryBtn.textContent = "재시도";
    retryBtn.addEventListener("click", retry);
    newsStatusEl.appendChild(retryBtn);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const newsBtn = document.getElementById("fetchNewsBtn");
  if (!newsBtn) return;

  const loadRecentNews = async () => {
    showNewsStatus("불러오는 중...");

    try {
      const data = await fetchRecentNews("IT");
      const items = data.items ?? [];

      if (items.length === 0) {
        showNewsStatus("표시할 뉴스가 없습니다");
        return;
      }

      renderNewsList(items);
      showNewsStatus(null);
      stopBriefing();
      speakBriefing(buildBriefingText(items));
    } catch (error) {
      if (error.name === "TimeoutError" || error.name === "AbortError") {
        showNewsStatus("뉴스를 불러올 수 없습니다", { retry: loadRecentNews });
      } else {
        showNewsStatus("뉴스를 불러올 수 없습니다");
      }
    }
  };

  newsBtn.addEventListener("click", loadRecentNews);
});
