const NAVER_NEWS_API_URL = "https://openapi.naver.com/v1/search/news.json";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  const keyword = body?.keyword;
  if (!keyword || typeof keyword !== "string") {
    return new Response(JSON.stringify({ error: "keyword is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  const requestedCount = Number(body?.count);
  const display = Number.isInteger(requestedCount)
    ? Math.min(Math.max(requestedCount, 1), 10)
    : 5;

  const clientId = Deno.env.get("NAVER_CLIENT_ID");
  const clientSecret = Deno.env.get("NAVER_CLIENT_SECRET");

  const url = `${NAVER_NEWS_API_URL}?query=${encodeURIComponent(keyword)}&display=${display}&sort=date`;

  try {
    const naverResponse = await fetch(url, {
      headers: {
        "X-Naver-Client-Id": clientId ?? "",
        "X-Naver-Client-Secret": clientSecret ?? "",
      },
    });

    if (!naverResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch news from Naver API" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const data = await naverResponse.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Failed to fetch news from Naver API" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
