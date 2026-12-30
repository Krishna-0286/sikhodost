"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

type User = {
  id: number;
  full_name: string;
  email: string;
  target_exam: string;
};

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
    setUser(JSON.parse(rawUser));
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("sikhodost_token");
    localStorage.removeItem("sikhodost_user");
    router.push("/");
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <p className="p-8 text-center text-sm text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-600">Student Dashboard</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Welcome, {user.full_name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Target Exam:{" "}
              <span className="font-semibold uppercase">{user.target_exam}</span>
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <Link
            href={`/exams/${user.target_exam}`}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Continue {user.target_exam.toUpperCase()}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump straight to subjects, syllabus, and PYQs for your target exam.
            </p>
          </Link>

          <Link
            href="/mock-tests"
            className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-sm transition hover:border-emerald-400"
          >
            <h2 className="text-lg font-bold text-emerald-700">
              Take Mock Test →
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Practice SSC CGL questions with instant scoring and explanations.
            </p>
          </Link>

          <Link
            href="/ai-tutor"
            className="rounded-2xl border border-blue-200 bg-blue-50/60 p-6 shadow-sm transition hover:border-blue-400"
          >
            <h2 className="text-lg font-bold text-blue-700">
              Ask AI Doubt Solver →
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Get instant, step-by-step explanations for Maths, Reasoning, English, and GK.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}