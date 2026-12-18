import { NextResponse } from "next/server";

const DICTIONARIES: Record<string, Array<[RegExp, string]>> = {
  "Gen Z Slang": [
    [/\bhello\b|\bhey\b|\bhi\b/gi, "yo"],
    [/\byou good\b|\bare you okay\b/gi, "u good bro"],
    [/\bhow are you\b|\bhow r u\b/gi, "hru"],
    [/\bvery\b|\breally\b/gi, "lowkey"],
    [/\bagreed\b|\btrue\b|\byes\b/gi, "fax"],
  ],
  "Casual": [
    [/\bhello\b|\bhey\b|\bhi\b/gi, "hey"],
    [/\bhow are you\b|\bhow r u\b/gi, "how's it going"],
  ],
};

const SUFFIXES: Record<string, string> = {
  mild: "",
  medium: " ngl",
  high: " fr no cap",
};

const EMOJI_MAP: Record<string, string> = {
  "Gen Z Slang": " 💀",
  "Casual": " 🙂",
};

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

    const rules = DICTIONARIES[vibe] ?? DICTIONARIES["Gen Z Slang"];
    let output = text;

    for (const [pattern, replacement] of rules) {
      output = output.replace(pattern, replacement);
    }

    const suffix = SUFFIXES[intensity] ?? "";
    const emoji = EMOJI_MAP[vibe] ?? "";
    const collapsed = `${output}${suffix}`.replace(/\b(\w+)\s+\1\b/gi, "$1");
    const finalText = emojis ? `${collapsed}${emoji}` : collapsed;

    return NextResponse.json({ result: finalText });
  } catch {
    return NextResponse.json(
      { error: "Failed to translate text." },
      { status: 400 }
    );
  }
}
