export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { model, messages, system } = req.body;

  try {
    // ── GEMINI ──────────────────────────────────────────────────────────────
    if (model === "gemini") {
      const GEMINI_KEY = process.env.GEMINI_API_KEY;
      const geminiMessages = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const body = {
        system_instruction: system ? { parts: [{ text: system }] } : undefined,
        contents: geminiMessages,
        generationConfig: { maxOutputTokens: 300, temperature: 0.9 },
      };

      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      );
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || "Gemini error");
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return res.status(200).json({ text });
    }

    // ── GROK ────────────────────────────────────────────────────────────────
    if (model === "grok") {
      const GROK_KEY = process.env.GROK_API_KEY;
      const body = {
        model: "grok-3-mini",
        messages: [
          ...(system ? [{ role: "system", content: system }] : []),
          ...messages,
        ],
        max_tokens: 300,
        temperature: 0.9,
      };

      const r = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${GROK_KEY}` },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || "Grok error");
      const text = data.choices?.[0]?.message?.content || "";
      return res.status(200).json({ text });
    }

    // ── ARBITER (Claude Haiku — бесплатный tier через Anthropic) ────────────
    if (model === "arbiter") {
      const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
      const body = {
        model: "claude-haiku-4-5-20251001",
        max_tokens: 500,
        system: system || "You are an impartial debate judge.",
        messages,
      };

      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || "Anthropic error");
      const text = data.content?.[0]?.text || "";
      return res.status(200).json({ text });
    }

    return res.status(400).json({ error: "Unknown model" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
