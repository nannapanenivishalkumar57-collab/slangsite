"use client";

import { useState } from "react";

const STYLES = [
  "Gen Z Slang",
  "Brainrot",
  "Twitter / X",
  "TikTok Style",
  "Casual Internet",
  "Savage / Roasting",
  "Professional",
  "Meme Language",
  "Romantic",
  "Gen Alpha",
  "Slang to Normal",
  "Explain Slang",
];

export default function Home() {
  const [text, setText] = useState("");
  const [style, setStyle] = useState("Gen Z Slang");
  const [intensity, setIntensity] = useState<"mild" | "medium" | "extreme">("medium");
  const [emojis, setEmojis] = useState(true);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleTranslate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCopied(false);
    setLoading(true);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, style, intensity, emojis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to translate.");
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">SlangSite</h1>
          <p className="text-sm text-zinc-400">
            Say it differently. Say it internet-style.
          </p>
        </header>

        <form onSubmit={handleTranslate} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="I am very tired today and I don't want to go outside."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm outline-none focus:border-zinc-400"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Vibe / Mode</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs text-zinc-400">
              <span>Intensity</span>
              <select
                value={intensity}
                onChange={(e) => setIntensity(e.target.value as "mild" | "medium" | "extreme")}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
              >
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="extreme">Extreme</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={emojis}
                onChange={(e) => setEmojis(e.target.checked)}
              />
              Include emojis
            </label>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
            >
              {loading ? "Translating..." : "Translate"}
            </button>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </form>

        {result && (
          <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-300">Your Translation</h2>
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-200"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="text-base leading-relaxed">{result}</p>
          </section>
        )}
      </div>
    </main>
  );
}
