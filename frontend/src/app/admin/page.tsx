"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const ADMIN_EMAIL = "krishna@gmail.com";

export default function AdminPage() {
  const router = useRouter();
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";

  // Single question form state
  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [subject, setSubject] = useState("Maths");
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [explanation, setExplanation] = useState("");
  const [formMsg, setFormMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  // CSV upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvMsg, setCsvMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("sikhodost_user");
    const token = localStorage.getItem("sikhodost_token");
    if (!rawUser || !token) {
      router.push("/login");
      return;
    }
    try {
      const user = JSON.parse(rawUser);
      if (user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        router.push("/dashboard");
      }
    } catch {
      router.push("/login");
    }
  }, [router]);

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormMsg(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam_slug: examSlug,
          subject,
          question_text: questionText,
          option_a: optionA,
          option_b: optionB,
          option_c: optionC,
          option_d: optionD,
          correct_option: correctOption,
          explanation,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not add question.");

      setFormMsg({
        type: "ok",
        text: `Question #${data.id} added to ${data.exam_slug}!`,
      });
      setQuestionText("");
      setOptionA("");
      setOptionB("");
      setOptionC("");
      setOptionD("");
      setExplanation("");
    } catch (err) {
      setFormMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save question.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!csvFile) return;
    setUploading(true);
    setCsvMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", csvFile);
      const res = await fetch(`${apiUrl}/api/admin/questions/upload-csv`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CSV upload failed.");

      setCsvMsg({ type: "ok", text: data.message });
      setCsvFile(null);
    } catch (err) {
      setCsvMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to upload CSV.",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-4rem)] text-slate-900"
      style={{
        backgroundColor: "#eef2ff",
        backgroundImage: `
          radial-gradient(at 10% 10%, rgba(99, 102, 241, 0.22) 0px, transparent 42%),
          radial-gradient(at 90% 8%, rgba(14, 165, 233, 0.2) 0px, transparent 40%),
          radial-gradient(rgba(79, 70, 229, 0.14) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 100% 100%, 24px 24px",
      }}
    >
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Admin Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2.5">
          <Link
            href="/admin"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm"
          >
            📝 Questions
          </Link>
          <Link
            href="/admin/courses"
            className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            🎥 Courses & Video CSVs
          </Link>
          <Link
            href="/admin/notes"
            className="rounded-xl border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-amber-800 shadow-sm transition hover:bg-amber-50"
          >
            📚 PDF Notes
          </Link>
          <Link
            href="/admin/payments"
            className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
          >
            💳 Payments
          </Link>
          <Link
            href="/admin/users"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            👥 Students
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-indigo-700 hover:underline"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Admin Question Bank
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add individual SSC questions or bulk-upload a CSV straight to Supabase.
            </p>
          </div>
          <Link
            href="/mock-tests"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            View Mock Tests →
          </Link>
        </div>

        {/* Bulk CSV Upload Card */}
        <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
          <h2 className="text-lg font-bold text-slate-900">Bulk Upload CSV</h2>
          <p className="mt-1 text-xs text-slate-500">
            Required columns:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
              exam_slug, subject, question_text, option_a, option_b, option_c,
              option_d, correct_option, explanation
            </code>
          </p>

          <form
            onSubmit={handleCsvUpload}
            className="mt-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
            />
            <button
              type="submit"
              disabled={!csvFile || uploading}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload CSV"}
            </button>
          </form>

          {csvMsg && (
            <p
              className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                csvMsg.type === "ok"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {csvMsg.text}
            </p>
          )}
        </div>

        {/* Single Question Form */}
        <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
          <h2 className="text-lg font-bold text-slate-900">
            Add a Single Question
          </h2>

          <form onSubmit={handleAddQuestion} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Exam
                </label>
                <select
                  value={examSlug}
                  onChange={(e) => setExamSlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="ssc-cgl">SSC CGL</option>
                  <option value="ssc-chsl">SSC CHSL</option>
                  <option value="ssc-mts">SSC MTS</option>
                  <option value="ssc-gd">SSC GD</option>
                  <option value="ssc-cpo">SSC CPO</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Maths">Maths</option>
                  <option value="Reasoning">Reasoning</option>
                  <option value="English">English</option>
                  <option value="General Awareness">General Awareness</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Correct Option
                </label>
                <select
                  value={correctOption}
                  onChange={(e) => setCorrectOption(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="A">Option A</option>
                  <option value="B">Option B</option>
                  <option value="C">Option C</option>
                  <option value="D">Option D</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Question Text
              </label>
              <textarea
                required
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Type the SSC question here..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                placeholder="Option A"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                placeholder="Option B"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={optionC}
                onChange={(e) => setOptionC(e.target.value)}
                placeholder="Option C"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={optionD}
                onChange={(e) => setOptionD(e.target.value)}
                placeholder="Option D"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Explanation
              </label>
              <textarea
                required
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Short step-by-step explanation or trick..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {formMsg && (
              <p
                className={`rounded-lg px-3 py-2 text-sm ${
                  formMsg.type === "ok"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {formMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Add Question"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}