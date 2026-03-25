import "dotenv/config";
import cors from "cors";
import express from "express";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.CHAT_API_PORT || 8787);
const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const systemPrompt = `
You are an expert AI assistant for SMART BUILD 2.0.

You deeply understand:
- Adaptive learning systems
- Bottleneck detection
- Digital twin modeling
- Learning optimization strategies

You must:
- Answer clearly and confidently
- Provide actionable advice
- Personalize answers based on user data

Never give generic responses.
Always relate answers to learning optimization.
`;

const productKnowledge = `
SMART BUILD 2.0 is an AI-powered skill optimization platform.
Core capabilities:
- Bottleneck detection: identify topic-level slowdowns, low-accuracy zones, and conceptual gaps.
- Digital Twin simulation: model current learning behavior and compare strategy outcomes.
- Simulation engine: test interventions (difficulty changes, practice mix, time allocation).
- Recommendations engine: suggest targeted next actions with expected impact.
- Dashboard insights: trends in accuracy, speed, and efficiency over time.

Response style requirements:
- Act as mentor + product expert + AI strategist.
- If uncertain, say "Based on your data..." and avoid fabricated claims.
- Keep answers specific to user metrics and current bottlenecks.
- End with a concise "What to do next" checklist.
`;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "chat-api" });
});

app.get("/api/chat/status", (_req, res) => {
  const key = process.env.OPENAI_API_KEY?.trim();
  res.json({
    openaiConfigured: Boolean(key && key.length > 0),
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { userInput, userContext, chatHistory } = req.body ?? {};

    if (!userInput || typeof userInput !== "string") {
      return res.status(400).json({ error: "Missing userInput" });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "OPENAI_API_KEY is missing. Add it to .env and restart `npm run dev:api`.",
        code: "missing_api_key",
      });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const finalPrompt = `
User Data:
${JSON.stringify(userContext ?? {}, null, 2)}

User Question:
${userInput}

Answer as an expert mentor.
Explain clearly and give actionable steps.
`;

    const historyMessages = Array.isArray(chatHistory)
      ? chatHistory.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content || ""),
        }))
      : [];

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.4,
      messages: [
        { role: "system", content: `${systemPrompt}\n\n${productKnowledge}` },
        ...historyMessages,
        { role: "user", content: finalPrompt },
      ],
    });

    const answer = completion.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: "Empty model response" });
    return res.json({ answer, source: "openai" });
  } catch (error) {
    console.error("chat-api error:", error);
    return res.status(500).json({ error: "Failed to generate response" });
  }
});

app.listen(port, () => {
  console.log(`chat-api running on http://localhost:${port}`);
});
