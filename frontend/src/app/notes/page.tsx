"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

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

type User = {
  id: number;
  full_name: string;
  email: string;
};

const SUBJECTS = ["All", "Maths", "Reasoning", "English", "General Awareness"];

export default function NotesPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const [subject, setSubject] = useState("All");
  const [notes, setNotes] = useState<Note[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Payment modal state
  const [payNote, setPayNote] = useState<Note | null>(null);
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [payMsg, setPayMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const rawUser = localStorage.getItem("sikhodost_user");
    if (rawUser) {
      const parsed: User = JSON.parse(rawUser);
      setUser(parsed);
      fetch(`${apiUrl}/api/payments/my-unlocked/${parsed.id}`)
        .then((res) => (res.ok ? res.json() : []))
        .then((ids) => setUnlockedIds(Array.isArray(ids) ? ids : []))
        .catch(() => {});
    }
  }, [apiUrl]);

  useEffect(() => {
    setLoading(true);
    const url =
      subject === "All"
        ? `${apiUrl}/api/notes`
        : `${apiUrl}/api/notes?subject=${encodeURIComponent(subject)}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => setNotes(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [apiUrl, subject]);

  async function handleSubmitUtr(e: React.FormEvent) {
    e.preventDefault();
    if (!payNote || !user) return;
    setSubmitting(true);
    setPayMsg(null);
    try {
      const res = await fetch(`${apiUrl}/api/payments/submit-utr`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          user_email: user.email,
          note_id: payNote.id,
          amount_inr: payNote.price_inr,
          utr_number: utr,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not submit payment.");
      setPayMsg({
        type: "ok",
        text: "Payment submitted! Admin will verify your UTR and unlock this PDF shortly.",
      });
      setUtr("");
    } catch (err) {
      setPayMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit UTR.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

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
              Short Notes & PDFs
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Download free revision notes or unlock premium formula sheets via UPI QR.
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

        {loading ? (
          <p className="mt-10 text-center text-sm text-slate-500">Loading notes...</p>
        ) : notes.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No PDF notes found for this subject yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {notes.map((note) => {
              const isUnlocked = !note.is_premium || unlockedIds.includes(note.id);
              return (
                <div
                  key={note.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
                        {note.exam_slug.toUpperCase()} • {note.subject}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          !note.is_premium
                            ? "bg-green-100 text-green-700"
                            : isUnlocked
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {!note.is_premium
                          ? "Free"
                          : isUnlocked
                          ? "Unlocked ✓"
                          : `₹${note.price_inr}`}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-bold text-slate-900">
                      {note.title}
                    </h2>
                    {note.description && (
                      <p className="mt-1 text-sm text-slate-600">
                        {note.description}
                      </p>
                    )}
                  </div>

                  {isUnlocked ? (
                    <a
                      href={note.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-fit items-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Open / Download PDF ↗
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPayMsg(null);
                        setUtr("");
                        setPayNote(note);
                      }}
                      className="mt-5 inline-flex w-fit items-center rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                    >
                      Unlock for ₹{note.price_inr} (Scan QR)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* UPI QR Payment Modal */}
      {payNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Unlock {payNote.title}
                </h2>
                <p className="text-sm text-slate-600">
                  Scan the QR code below and pay{" "}
                  <span className="font-bold text-slate-900">
                    ₹{payNote.price_inr}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayNote(null)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
              <img
                src="/upi-qr.png"
                alt="UPI QR Code"
                className="h-52 w-52 rounded-lg object-contain"
              />
            </div>

            {!user ? (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-800">
                Please{" "}
                <Link href="/login" className="font-bold underline">
                  Log in
                </Link>{" "}
                first so we can unlock this PDF on your account.
              </p>
            ) : (
              <form onSubmit={handleSubmitUtr} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Enter 12-digit UTR / Transaction ID after payment
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g., 423198765432"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                {payMsg && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      payMsg.type === "ok"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {payMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Payment Proof"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}