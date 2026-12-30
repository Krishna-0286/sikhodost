"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";

type Note = {
  id: number;
  title: string;
  exam_slug: string;
  subject: string;
  description: string;
  pdf_url: string;
  is_premium: boolean;
  price_inr: number;
};

type Msg = { type: "ok" | "err"; text: string } | null;

export default function AdminNotesPage() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";

  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [subject, setSubject] = useState("Maths");
  const [description, setDescription] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [priceInr, setPriceInr] = useState(49);
  const [msg, setMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);

  async function fetchNotes() {
    try {
      const res = await fetch(`${apiUrl}/api/notes`);
      if (res.ok) {
        const data = await res.json();
        setNotes(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch notes:", err);
    }
  }

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          exam_slug: examSlug,
          subject,
          description,
          pdf_url: pdfUrl,
          is_premium: isPremium,
          price_inr: isPremium ? Number(priceInr) : 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.detail || "Failed to add note." });
        return;
      }
      setMsg({
        type: "ok",
        text: `Added ${
          data.is_premium ? `paid (₹${data.price_inr})` : "free"
        } note: "${data.title}"!`,
      });
      setTitle("");
      setDescription("");
      setPdfUrl("");
      setIsPremium(false);
      fetchNotes();
    } catch {
      setMsg({ type: "err", text: "Network error while saving note." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthGuard message="Please log in to view & download PDF Notes.">
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/admin"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                ← Back to Admin Questions
              </Link>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                Manage Study Notes & PDFs
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Add free or paid PDF short notes, formula sheets, and revision guides.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/admin/payments"
                className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
              >
                Approve Payments
              </Link>
              <Link
                href="/notes"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                View Student Notes →
              </Link>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Add a New PDF Note
            </h2>
            <form onSubmit={handleAddNote} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note Title (e.g., Geometry Formulas)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={examSlug}
                  onChange={(e) => setExamSlug(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="ssc-cgl">SSC CGL</option>
                  <option value="ssc-chsl">SSC CHSL</option>
                  <option value="ssc-mts">SSC MTS</option>
                  <option value="ssc-gd">SSC GD</option>
                  <option value="ssc-cpo">SSC CPO</option>
                </select>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Maths">Maths</option>
                  <option value="Reasoning">Reasoning</option>
                  <option value="English">English</option>
                  <option value="General Awareness">General Awareness</option>
                </select>
              </div>

              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description (optional, e.g., All Mensuration 2D & 3D formulas)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <input
                type="url"
                required
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/... or direct .pdf link"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={isPremium}
                    onChange={(e) => setIsPremium(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Paid PDF (Require UPI QR Payment)
                </label>

                {isPremium && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-700">
                      Price (₹):
                    </span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={priceInr}
                      onChange={(e) => setPriceInr(Number(e.target.value))}
                      className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                )}
              </div>

              {msg && (
                <p
                  className={`rounded-lg px-3 py-2 text-sm ${
                    msg.type === "ok"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {msg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add PDF Note"}
              </button>
            </form>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Uploaded Notes ({notes.length})
            </h2>
            {notes.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                No PDF notes added yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {n.title}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            n.is_premium
                              ? "bg-amber-100 text-amber-800"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {n.is_premium ? `₹${n.price_inr}` : "Free"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {n.exam_slug.toUpperCase()} • {n.subject}
                      </p>
                    </div>
                    <a
                      href={n.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      Open PDF ↗
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}