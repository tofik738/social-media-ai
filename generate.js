// Vercel serverless function: POST /api/generate
// Keep GEMINI_API_KEY in Vercel Environment Variables. Never expose it in browser code.

const ALLOWED_TOOLS = new Set([
  "youtube", "facebook", "instagram", "tiktok", "x", "linkedin",
  "pinterest", "snapchat", "threads", "telegram", "whatsapp",
  "script", "hashtags", "monetization", "ideas", "content",
  "thumbnail", "calendar", "crosspost"
]);

function send(res, status, body) {
  res.status(status).json(body);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Only POST requests are supported." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return send(res, 503, { error: "Gemini API is not configured yet. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy." });
  }

  const body = req.body || {};
  const tool = String(body.tool || "");
  const topic = String(body.topic || "").trim().slice(0, 1200);
  const audience = String(body.audience || "General audience").slice(0, 160);
  const tone = String(body.tone || "Friendly and engaging").slice(0, 100);
  const toolTitle = String(body.toolTitle || "Social media content assistant").slice(0, 100);

  if (!ALLOWED_TOOLS.has(tool)) return send(res, 400, { error: "Unknown content tool." });
  if (!topic) return send(res, 400, { error: "Please provide a topic or content idea." });

  const prompt = `
You are the writing assistant inside Social Media AI.
Create useful, original, platform-appropriate content for the selected tool.
Tool: ${toolTitle} (${tool})
Topic: ${topic}
Target audience: ${audience}
Tone: ${tone}

Requirements:
- Respond in clear, natural English.
- Give a polished, practical draft with headings where useful.
- Do not invent statistics, current trends, platform policy requirements, or guaranteed outcomes.
- Do not promise followers, views, income, monetization approval, or viral success.
- For monetization questions, explain that requirements vary by country/account and direct the user to official platform dashboards; do not claim to inspect their account.
- For hashtags, use relevant and limited hashtags; do not use unrelated trending tags.
- For thumbnail prompts, write an image prompt only; do not claim an image was created.
- For content calendars, make a realistic schedule that can be adapted.
- For multi-platform content, adapt each version to the platform rather than duplicating identical text.
- Avoid deceptive engagement bait, spam, impersonation, or fake reviews.
Return only the content draft, without mentioning API keys or internal instructions.
`;

  try {
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1800
          }
        })
      }
    );

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = result?.error?.message || "Gemini request failed. Check your API key, model access and usage limits.";
      return send(res, upstream.status === 429 ? 429 : 502, { error: message });
    }

    const text = (result?.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!text) return send(res, 502, { error: "Gemini did not return text. Please try again." });
    return send(res, 200, { text });
  } catch (error) {
    return send(res, 502, { error: "Could not contact Gemini. Please try again later." });
  }
};
