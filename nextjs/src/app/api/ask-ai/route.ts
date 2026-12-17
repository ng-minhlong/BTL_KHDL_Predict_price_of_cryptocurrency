import { NextRequest, NextResponse } from "next/server";

const PYTHON_API = process.env.PYTHON_API_BASE_URL || process.env.NEXT_PUBLIC_PYTHON_API_BASE_URL || "http://localhost:8000";

export async function POST(req: NextRequest) {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json(
      { error: "AI_API_KEY is not configured in .env.local" },
      { status: 500 }
    );
  }

  let body: { messages?: Array<{ role: string; content: string }>; pageContext?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = body.messages || [];
  if (!messages.length) {
    return NextResponse.json({ error: "messages array is required" }, { status: 400 });
  }

  // Fetch live model performance & overview context from Python FastAPI
  let mlContext = "Model metrics unavailable.";
  try {
    const res = await fetch(`${PYTHON_API}/api/models/performance`, { cache: "no-store" });
    if (res.ok) {
      const perf = await res.json();
      const topModels = (perf.models || [])
        .slice(0, 10)
        .map(
          (m: { id: string; name: string; rmse: number; mae: number; mape: number; r2: number }) =>
            `${m.id} (${m.name}): RMSE=$${m.rmse}, MAE=$${m.mae}, MAPE=${m.mape}%, R²=${m.r2}`
        )
        .join("\n");
      mlContext = `Best Model: ${perf.best_model_id}\nAll 10 Models (BTC/USD out-of-sample test set):\n${topModels}`;
    }
  } catch {
    // Continue even if FastAPI is offline
  }

  const systemPrompt = `You are QuantCrypto AI Assistant, an expert in cryptocurrency time-series forecasting and Machine Learning.
You help users understand the QuantCrypto Research Lab platform, its 10 ML models, anti-leakage chronological split, features (14 lags, SMA, EMA, RSI-14, Bollinger Band width, 30D volatility, log returns), and evaluation metrics (MAE, RMSE, MAPE, R²).
Current page: ${body.pageContext || "Dashboard"}.
Live ML Context:
${mlContext}

Answer concisely, accurately, and in the same language the user uses (Vietnamese or English).`;

  try {
    const aiRes = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.4,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text().catch(() => aiRes.statusText);
      return NextResponse.json({ error: `AI provider error (${aiRes.status}): ${errText}` }, { status: 502 });
    }

    const data = await aiRes.json();
    const reply = data?.choices?.[0]?.message?.content || "No response from AI.";
    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to reach AI provider" },
      { status: 502 }
    );
  }
}
