"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = {
  id: number;
  full_name: string;
  email: string;
  target_exam: string;
  role?: string;
  is_admin?: boolean;
};

const ADMIN_EMAIL = "krishna@gmail.com";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const rawUser = localStorage.getItem("sikhodost_user");
    const token = localStorage.getItem("sikhodost_token");
    if (!rawUser || !token) {
      router.push("/login");
      return;
    }
    try {
      setUser(JSON.parse(rawUser));
    } catch {
      router.push("/login");
    }
  }, [router]);

  if (!user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-500">
        Loading your dashboard...
      </div>
    );
  }

  const isAdmin =
    user.is_admin ||
    user.role === "admin" ||
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            Student Dashboard
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Welcome back, {user.full_name}
          </h1>
          <p className="mt-1 text-sm text-blue-100">
            Target Exam:{" "}
            <span className="font-semibold uppercase text-white">
              {user.target_exam}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-amber-300"
            >
              Open Admin Panel →
            </Link>
          )}
          <Link
            href="/mock-tests"
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            Start Mock Test
          </Link>
        </div>
      </div>

      {/* 6-Card Testbook-Style Action Grid */}
      <h2 className="mt-10 text-lg font-bold text-slate-900">
        Your Preparation Hub
      </h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/courses"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg">
            🎥
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
            Video Courses →
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Structured lectures and chapter-wise playlists for Maths, Reasoning, English & GK.
          </p>
        </Link>

        <Link
          href="/notes"
          className="group rounded-2xl border border-amber-200 bg-amber-50/60 p-6 shadow-sm transition hover:border-amber-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-lg">
            📚
          </div>
          <h3 className="mt-4 text-lg font-bold text-amber-800">
            PDF Notes (Free & Paid) →
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Download short notes or unlock premium PDFs via UPI QR payment.
          </p>
        </Link>

        <Link
          href="/mock-tests"
          className="group rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-lg">
            📝
          </div>
          <h3 className="mt-4 text-lg font-bold text-emerald-800">
            Live Mock Tests →
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Practice exam-level questions with instant scoring and detailed explanations.
          </p>
        </Link>

        <Link
          href="/ai-tutor"
          className="group rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 shadow-sm transition hover:border-indigo-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-lg">
            🤖
          </div>
          <h3 className="mt-4 text-lg font-bold text-indigo-800">
            Ask AI Doubt Solver →
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Get instant, step-by-step explanations for any SSC question 24/7.
          </p>
        </Link>

        <Link
          href={`/exams/${user.target_exam}`}
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg">
            🎯
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
            Continue {user.target_exam.toUpperCase()} →
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Jump straight to subjects, syllabus, and PYQs for your target exam.
          </p>
        </Link>

        {isAdmin ? (
          <Link
            href="/admin/payments"
            className="group rounded-2xl border border-rose-200 bg-rose-50/60 p-6 shadow-sm transition hover:border-rose-400 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-lg">
              💳
            </div>
            <h3 className="mt-4 text-lg font-bold text-rose-800">
              Admin Payments & Approvals →
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Verify student UTR submissions and unlock paid PDF notes.
            </p>
          </Link>
        ) : (
          <Link
            href="/notes"
            className="group rounded-2xl border border-purple-200 bg-purple-50/60 p-6 shadow-sm transition hover:border-purple-400 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-lg">
              🔓
            </div>
            <h3 className="mt-4 text-lg font-bold text-purple-800">
              My Unlocks & Payments →
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Check your approved PDF notes and pending UPI payment status.
            </p>
          </Link>
        )}
      </div>
    </main>
  );
}