import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const vibe = typeof body?.vibe === "string" ? body.vibe : "Gen Z Slang";
    const intensity =
      typeof body?.intensity === "string" ? body.intensity : "medium";
    const emojis = Boolean(body?.emojis);

    if (!text) {
      return NextResponse.json({ result: "" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is missing in Vercel settings." },
        { status: 500 }
      );
    }

    const prompt = `Rewrite the following text in the style of "${vibe}".
Intensity level: ${intensity} (mild = subtle tweaks, medium = clear rewrite, high = heavy internet slang).
${emojis ? "Include fitting emojis naturally." : "Do NOT include any emojis."}
Return ONLY the rewritten text, with no extra quotes or explanations.

Text: ${text}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData?.error?.message || "OpenAI API error." },
        { status: 500 }
      );
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content?.trim() ?? "";

    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: "Failed to translate text." },
      { status: 400 }
    );
  }
}
