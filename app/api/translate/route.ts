import { NextResponse } from "next/server";

const PHRASE_MAP: Record<string, string> = {
  "i am hungry": "im starving",
  "i'm hungry": "im starving",
  "hey i am hungry": "yo im starving",
  "hello": "yo",
  "hey": "yo",
  "hi": "yo",
  "how are you": "hru",
  "i am tired": "im cooked",
  "i'm tired": "im cooked",
};

const WORD_MAP: Array<[RegExp, string]> = [
  [/\bi am\b/gi, "im"],
  [/\bi'm\b/gi, "im"],
  [/\bvery\b|\breally\b/gi, "lowkey"],
  [/\bhungry\b/gi, "starving"],
  [/\bhappy\b/gi, "hyped"],
  [/\byes\b|\btrue\b/gi, "fax"],
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const raw = typeof body?.text === "string" ? body.text.trim() : "";
    const vibe = typeof body?.vibe === "string" ? body.vibe : "Gen Z Slang";
    const intensity =
      typeof body?.intensity === "string" ? body.intensity.toLowerCase() : "medium";
    const emojis = Boolean(body?.emojis);

    if (!raw) {
      return NextResponse.json({ result: "" });
    }

    const normalized = raw.toLowerCase().replace(/[.!]+$/g, "");
    let out = PHRASE_MAP[normalized] ?? raw;

    if (!PHRASE_MAP[normalized]) {
      for (const [pattern, replacement] of WORD_MAP) {
        out = out.replace(pattern, replacement);
      }
    }

    if (vibe === "Gen Z Slang") {
      if (intensity === "medium") out = `${out} ngl`;
      if (intensity === "high") out = `bro ${out} fr no cap`;
    } else if (vibe === "Casual" && intensity === "high") {
      out = `${out} tbh`;
    }

    if (emojis) {
      out = `${out} ${vibe === "Casual" ? "🙂" : "😭"}`;
    }

    return NextResponse.json({ result: out.trim() });
  } catch {
    return NextResponse.json(
      { error: "Failed to translate text." },
      { status: 400 }
    );
  }
}
