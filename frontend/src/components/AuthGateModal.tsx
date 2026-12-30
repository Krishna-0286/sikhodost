"use client";

import Link from "next/link";

interface AuthGateModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
}

export default function AuthGateModal({
  open,
  onClose,
  title = "this content",
}: AuthGateModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top gradient header */}
        <div className="bg-gradient-to-r from-indigo-700 via-blue-600 to-sky-600 px-6 py-7 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur-sm">
            🔐
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight">
            Unlock Full Access!
          </h2>
          <p className="mt-1.5 text-sm text-blue-100">
            Log in or create a free account to access{" "}
            <span className="font-semibold text-white">{title}</span>.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 text-center">
          <p className="text-sm text-slate-600">
            Join SSC aspirants preparing smarter with structured video courses,
            PDF notes, live mock tests, and 24/7 AI doubt solving.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/signup"
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
            >
              Create Free Account →
            </Link>
            <Link
              href="/login"
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
            >
              Already have an account? Log in
            </Link>
          </div>

          <button
            onClick={onClose}
            className="mt-4 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}