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
};

const SUBJECTS = ["All", "Maths", "Reasoning", "English", "General Awareness"];

export default function NotesPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const [subject, setSubject] = useState("All");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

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
              Download crisp revision notes, formula sheets, and topic-wise PDFs.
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
          <p className="mt-10 text-center text-sm text-slate-500">
            Loading notes...
          </p>
        ) : notes.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No PDF notes found for this subject yet. Add your first note in{" "}
              <Link
                href="/admin/notes"
                className="font-semibold text-blue-600 underline"
              >
                /admin/notes
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {notes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
                    {note.exam_slug.toUpperCase()} • {note.subject}
                  </span>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    {note.title}
                  </h2>
                  {note.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {note.description}
                    </p>
                  )}
                </div>

                <a
                  href={note.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-fit items-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Open / Download PDF ↗
                </a>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}