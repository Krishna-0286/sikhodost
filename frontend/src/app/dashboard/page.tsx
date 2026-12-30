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

type DailyTask = {
  id: string;
  label: string;
  href: string;
  done: boolean;
};

const ADMIN_EMAIL = "krishna@gmail.com";

const DEFAULT_TASKS: DailyTask[] = [
  { id: "mock", label: "Attempt 1 Live Mock Test", href: "/mock-tests", done: false },
  { id: "notes", label: "Revise 1 Chapter PDF Note", href: "/notes", done: false },
  { id: "course", label: "Watch 1 Video Lecture", href: "/courses", done: false },
  { id: "ai", label: "Solve 2 Doubts with AI Tutor", href: "/ai-tutor", done: false },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<DailyTask[]>(DEFAULT_TASKS);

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

    // Load saved daily checklist
    const savedTasks = localStorage.getItem("sikhodost_daily_tasks");
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch {
        setTasks(DEFAULT_TASKS);
      }
    }
  }, [router]);

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      localStorage.setItem("sikhodost_daily_tasks", JSON.stringify(updated));
      return updated;
    });
  };

  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const isAdmin =
    user.is_admin ||
    user.role === "admin" ||
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);
  const examLabel = user.target_exam.toUpperCase();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-100/70">
      {/* Decorative soft ambient background blobs */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute top-40 right-10 h-72 w-72 rounded-full bg-indigo-200/25 blur-3xl" />

      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-cyan-300/15 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {examLabel} Aspirant
                </span>
                {isAdmin && (
                  <span className="inline-flex items-center rounded-full bg-amber-400/90 px-3 py-1 text-xs font-bold text-slate-900">
                    Admin Mode
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {getGreeting()}, {user.full_name} 👋
              </h1>
              <p className="mt-2 max-w-xl text-sm text-blue-100 sm:text-base">
                Stay consistent today. Pick a mock test, revise short notes, or ask your AI Tutor for instant step-by-step help.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/mock-tests"
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Start Mock Test →
              </Link>
              <Link
                href="/ai-tutor"
                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                Ask AI Tutor
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Quick Overview Strip */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Target Exam
            </p>
            <p className="mt-1.5 text-xl font-bold text-slate-900">{examLabel}</p>
            <p className="mt-0.5 text-xs text-blue-600 font-medium">Active syllabus track</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Today&apos;s Progress
            </p>
            <p className="mt-1.5 text-xl font-bold text-emerald-700">{progressPct}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              AI Doubt Solver
            </p>
            <p className="mt-1.5 text-xl font-bold text-indigo-700">24/7 Live</p>
            <p className="mt-0.5 text-xs text-slate-500">Maths, Reasoning, English, GK</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Account Role
            </p>
            <p className="mt-1.5 text-xl font-bold text-slate-900">
              {isAdmin ? "Administrator" : "Student"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        </section>

        {/* Main Content Grid: 6-Card Hub + Daily Study Plan */}
        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Left: 6-Card Preparation Hub (spans 2 columns on desktop) */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Your Preparation Hub</h2>
              <span className="text-xs font-medium text-slate-500">Everything in one place</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/courses"
                className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
                    🎥
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    Structured
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  Video Courses
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Chapter-wise playlists and guided lectures built for {examLabel}.
                </p>
                <p className="mt-4 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition">
                  Browse lectures →
                </p>
              </Link>

              <Link
                href="/notes"
                className="group relative rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white to-amber-50/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-xl">
                    📚
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    Free & Paid
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-amber-800">
                  PDF Short Notes
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Download free revision PDFs or unlock premium notes via UPI QR.
                </p>
                <p className="mt-4 text-xs font-semibold text-amber-700 group-hover:translate-x-0.5 transition">
                  Open notes library →
                </p>
              </Link>

              <Link
                href="/mock-tests"
                className="group relative rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-xl">
                    📝
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    Instant Score
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  Live Mock Tests
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Practice exam-level MCQs with instant scoring and solutions.
                </p>
                <p className="mt-4 text-xs font-semibold text-emerald-700 group-hover:translate-x-0.5 transition">
                  Take a test →
                </p>
              </Link>

              <Link
                href="/ai-tutor"
                className="group relative rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-xl">
                    🤖
                  </div>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                    24/7 AI
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-800">
                  AI Doubt Solver
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Stuck on a question? Get step-by-step explanations in seconds.
                </p>
                <p className="mt-4 text-xs font-semibold text-indigo-700 group-hover:translate-x-0.5 transition">
                  Ask a doubt →
                </p>
              </Link>

              <Link
                href={`/exams/${user.target_exam}`}
                className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">
                    🎯
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    Roadmap
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  {examLabel} Syllabus & PYQs
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Explore subjects, topic weightage, and previous year questions.
                </p>
                <p className="mt-4 text-xs font-semibold text-slate-700 group-hover:text-blue-600 group-hover:translate-x-0.5 transition">
                  View roadmap →
                </p>
              </Link>

              {isAdmin ? (
                <Link
                  href="/admin/payments"
                  className="group relative rounded-2xl border border-rose-200/80 bg-gradient-to-br from-white to-rose-50/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-xl">
                      💳
                    </div>
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                      Admin
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-rose-800">
                    Payments & Approvals
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Verify student UTR submissions and unlock paid PDF notes.
                  </p>
                  <p className="mt-4 text-xs font-semibold text-rose-700 group-hover:translate-x-0.5 transition">
                    Manage payments →
                  </p>
                </Link>
              ) : (
                <Link
                  href="/notes"
                  className="group relative rounded-2xl border border-purple-200/80 bg-gradient-to-br from-white to-purple-50/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-xl">
                      🔓
                    </div>
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
                      Access
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-purple-800">
                    My Unlocks & Payments
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Check your approved PDF notes and pending UPI verification.
                  </p>
                  <p className="mt-4 text-xs font-semibold text-purple-700 group-hover:translate-x-0.5 transition">
                    View unlocks →
                  </p>
                </Link>
              )}
            </div>
          </div>

          {/* Right: Interactive Today's Study Plan */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Today&apos;s Study Plan</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                {completedCount}/{tasks.length} Done
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">
                Tick off your daily targets to stay ahead of the competition.
              </p>

              <ul className="mt-4 space-y-3">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      task.done
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-100 bg-slate-50/70 hover:border-slate-200"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span
                        className={
                          task.done
                            ? "font-medium text-emerald-800 line-through"
                            : "font-medium text-slate-800"
                        }
                      >
                        {task.label}
                      </span>
                    </label>
                    <Link
                      href={task.href}
                      className="shrink-0 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Go →
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border border-blue-100">
                <p className="text-xs font-bold text-blue-900">Pro Tip</p>
                <p className="mt-1 text-xs text-blue-800 leading-relaxed">
                  Students who take 1 timed mock test daily improve accuracy noticeably faster than reading notes alone.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}