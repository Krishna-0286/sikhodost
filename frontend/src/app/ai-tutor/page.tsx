"use client";

import { useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";

type Message = {
  role: "user" | "assistant";
  content: string;
  subject?: string;
};

const SUBJECTS = [
  "Maths",
  "Reasoning",
  "English",
  "General Awareness",
  "General",
];

export default function AITutorPage() {
  const [subject, setSubject] = useState("Maths");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm SikhoDost, your AI study buddy. Ask me any SSC Maths, Reasoning, English, or GK doubt and I'll walk you through it step by step!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: question, subject }]);
    setInput("");
    setLoading(true);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";
      const res = await fetch(`${apiUrl}/api/ai/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, subject }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Could not get an answer right now.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, subject: data.subject },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard message="Please log in to ask questions to the AI Doubt Solver.">
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                SikhoDost AI Doubt Solver
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    subject === item
                      ? "bg-blue-600 text-white"
                      : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {msg.subject && msg.role === "user" && (
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-blue-100">
                      {msg.subject}
                    </p>
                  )}
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={handleAsk} className="mt-4 flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a ${subject} question (e.g., How to solve time & work quickly?)`}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              Ask
            </button>
          </form>
        </main>
      </div>
    </AuthGuard>
  );
}