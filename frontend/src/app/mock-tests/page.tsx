"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";

type Question = {
  id: number;
  exam_slug: string;
  subject: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
};

type QuizResultItem = {
  question_id: number;
  selected: string | null;
  correct_option: string;
  is_correct: boolean;
  explanation: string;
};

type QuizSubmitResponse = {
  total: number;
  correct: number;
  score_percent: number;
  results: QuizResultItem[];
};

const SUBJECTS = ["All", "Maths", "Reasoning", "English", "General Awareness"];

export default function MockTestsPage() {
  const [subject, setSubject] = useState("All");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";

  async function fetchQuestions(selectedSubject: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    try {
      const url =
        selectedSubject === "All"
          ? `${apiUrl}/api/quizzes/questions?exam_slug=ssc-cgl`
          : `${apiUrl}/api/quizzes/questions?exam_slug=ssc-cgl&subject=${encodeURIComponent(
              selectedSubject
            )}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load questions.");
      const data = await res.json();
      setQuestions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load quiz.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchQuestions(subject);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject]);

  function selectOption(questionId: number, optionKey: string) {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  }

  async function handleSubmit() {
    if (Object.keys(answers).length === 0) {
      setError("Please answer at least one question before submitting.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/api/quizzes/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Submission failed.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  }

  function getResultForQuestion(qId: number) {
    return result?.results.find((r) => r.question_id === qId);
  }

  return (
    <AuthGuard message="Please log in to attempt Live Mock Tests.">
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                SSC CGL Mock Test
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Pick a subject, answer the questions, and get instant explanations.
              </p>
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

          {result && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-6">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Quiz Complete!
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  Score: {result.correct} / {result.total} ({result.score_percent}%)
                </p>
              </div>
              <button
                onClick={() => fetchQuestions(subject)}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          )}

          {error && (
            <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <p className="mt-10 text-center text-sm text-slate-500">
              Loading questions...
            </p>
          ) : questions.length === 0 ? (
            <p className="mt-10 text-center text-sm text-slate-500">
              No questions found for this subject yet.
            </p>
          ) : (
            <div className="mt-8 space-y-6">
              {questions.map((q, idx) => {
                const qResult = getResultForQuestion(q.id);
                const options = [
                  { key: "A", text: q.option_a },
                  { key: "B", text: q.option_b },
                  { key: "C", text: q.option_c },
                  { key: "D", text: q.option_d },
                ];

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        Question {idx + 1} • {q.subject}
                      </span>
                      {qResult && (
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                            qResult.is_correct
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {qResult.is_correct ? "Correct" : "Incorrect"}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-base font-medium text-slate-900">
                      {q.question_text}
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {options.map((opt) => {
                        const isSelected = answers[q.id] === opt.key;
                        const isCorrectOpt = qResult?.correct_option === opt.key;

                        let btnStyle =
                          "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
                        if (qResult) {
                          if (isCorrectOpt) {
                            btnStyle =
                              "border-green-500 bg-green-50 text-green-800 font-semibold";
                          } else if (isSelected && !qResult.is_correct) {
                            btnStyle =
                              "border-red-400 bg-red-50 text-red-800 font-semibold";
                          }
                        } else if (isSelected) {
                          btnStyle =
                            "border-blue-600 bg-blue-50 text-blue-800 font-semibold";
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => selectOption(q.id, opt.key)}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${btnStyle}`}
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                              {opt.key}
                            </span>
                            <span>{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {qResult && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                        <p className="font-semibold text-slate-900">
                          Explanation:
                        </p>
                        <p className="mt-1">{qResult.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {!result && (
                <div className="flex justify-end">
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="rounded-xl bg-blue-600 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submitting ? "Checking Answers..." : "Submit Mock Test"}
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}