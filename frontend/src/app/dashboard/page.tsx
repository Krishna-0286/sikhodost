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
      <div
        className="flex min-h-[calc(100vh-4rem)] items-center justify-center"
        style={{
          backgroundColor: "#eef2ff",
          backgroundImage: `
            radial-gradient(at 15% 15%, rgba(99, 102, 241, 0.24) 0px, transparent 45%),
            radial-gradient(at 85% 10%, rgba(14, 165, 233, 0.24) 0px, transparent 42%)
          `,
        }}
      >
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-8 py-6 shadow-lg backdrop-blur-md">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-700">Loading your dashboard...</p>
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
    <div
      className="relative min-h-[calc(100vh-4rem)] overflow-hidden"
      style={{
        backgroundColor: "#eef2ff",
        backgroundImage: `
          radial-gradient(at 10% 8%, rgba(99, 102, 241, 0.28) 0px, transparent 42%),
          radial-gradient(at 90% 6%, rgba(14, 165, 233, 0.26) 0px, transparent 40%),
          radial-gradient(at 48% 96%, rgba(168, 85, 247, 0.20) 0px, transparent 45%),
          radial-gradient(at 80% 72%, rgba(56, 189, 248, 0.16) 0px, transparent 40%),
          radial-gradient(rgba(79, 70, 229, 0.16) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 100% 100%, 100% 100%, 100% 100%, 24px 24px",
      }}
    >
      {/* Smooth ambient depth veil */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-indigo-100/45" />

      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-600 to-sky-600 p-7 text-white shadow-2xl shadow-indigo-900/15 ring-1 ring-white/20 sm:p-9">
          <div className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                  {examLabel} Aspirant
                </span>
                {isAdmin && (
                  <span className="inline-flex items-center rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900 shadow-sm">
                    Admin Mode
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {getGreeting()}, {user.full_name} 👋
              </h1>
              <p className="mt-2 max-w-xl text-sm text-blue-50/95 sm:text-base">
                Your preparation command center is ready. Pick a mock test, revise short notes, or solve doubts instantly with your AI Tutor.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/mock-tests"
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg shadow-indigo-900/15 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Start Mock Test →
              </Link>
              <Link
                href="/ai-tutor"
                className="rounded-xl border border-white/30 bg-white/15 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/25"
              >
                Ask AI Tutor
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-900 shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Quick Overview Strip */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-md shadow-indigo-900/5 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Target Exam
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{examLabel}</p>
            <p className="mt-0.5 text-xs font-semibold text-indigo-600">Active track</p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-md shadow-indigo-900/5 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Today&apos;s Progress
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">{progressPct}%</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-md shadow-indigo-900/5 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              AI Doubt Solver
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-indigo-700">24/7 Live</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Maths · Reasoning · English · GK
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-md shadow-indigo-900/5 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Account Role
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
              {isAdmin ? "Admin" : "Student"}
            </p>
            <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
              {user.email}
            </p>
          </div>
        </section>

        {/* Main Content Grid: 6-Card Hub + Daily Study Plan */}
        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Left: 6-Card Preparation Hub */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Your Preparation Hub
              </h2>
              <span className="rounded-full border border-indigo-200/80 bg-white/70 px-3 py-1 text-xs font-semibold text-indigo-700 backdrop-blur">
                Everything in one place
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/courses"
                className="group relative rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md shadow-indigo-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-2xl shadow-inner">
                    🎥
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-100">
                    Structured
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  Video Courses
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Chapter-wise playlists and guided lectures built for {examLabel}.
                </p>
                <p className="mt-4 text-xs font-bold text-blue-600 transition group-hover:translate-x-1">
                  Browse lectures →
                </p>
              </Link>

              <Link
                href="/notes"
                className="group relative rounded-2xl border border-amber-200/80 bg-white/90 p-6 shadow-md shadow-amber-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 text-2xl shadow-inner">
                    📚
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                    Free & Paid
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-amber-800">
                  PDF Short Notes
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Download free revision PDFs or unlock premium notes via UPI QR.
                </p>
                <p className="mt-4 text-xs font-bold text-amber-700 transition group-hover:translate-x-1">
                  Open notes library →
                </p>
              </Link>

              <Link
                href="/mock-tests"
                className="group relative rounded-2xl border border-emerald-200/80 bg-white/90 p-6 shadow-md shadow-emerald-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-900/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-2xl shadow-inner">
                    📝
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                    Instant Score
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  Live Mock Tests
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Practice exam-level MCQs with instant scoring and solutions.
                </p>
                <p className="mt-4 text-xs font-bold text-emerald-700 transition group-hover:translate-x-1">
                  Take a test →
                </p>
              </Link>

              <Link
                href="/ai-tutor"
                className="group relative rounded-2xl border border-indigo-200/80 bg-white/90 p-6 shadow-md shadow-indigo-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-900/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-2xl shadow-inner">
                    🤖
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800 ring-1 ring-indigo-200">
                    24/7 AI
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-800">
                  AI Doubt Solver
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Stuck on a question? Get step-by-step explanations in seconds.
                </p>
                <p className="mt-4 text-xs font-bold text-indigo-700 transition group-hover:translate-x-1">
                  Ask a doubt →
                </p>
              </Link>

              <Link
                href={`/exams/${user.target_exam}`}
                className="group relative rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md shadow-indigo-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-sky-400 hover:shadow-xl hover:shadow-sky-900/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-slate-100 text-2xl shadow-inner">
                    🎯
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-800 ring-1 ring-sky-200">
                    Roadmap
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-sky-800">
                  {examLabel} Syllabus & PYQs
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Explore subjects, topic weightage, and previous year questions.
                </p>
                <p className="mt-4 text-xs font-bold text-sky-700 transition group-hover:translate-x-1">
                  View roadmap →
                </p>
              </Link>

              {isAdmin ? (
                <Link
                  href="/admin/payments"
                  className="group relative rounded-2xl border border-rose-200/80 bg-white/90 p-6 shadow-md shadow-rose-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-rose-400 hover:shadow-xl hover:shadow-rose-900/10"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 text-2xl shadow-inner">
                      💳
                    </div>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 ring-1 ring-rose-200">
                      Admin
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-rose-800">
                    Payments & Approvals
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Verify student UTR submissions and unlock paid PDF notes.
                  </p>
                  <p className="mt-4 text-xs font-bold text-rose-700 transition group-hover:translate-x-1">
                    Manage payments →
                  </p>
                </Link>
              ) : (
                <Link
                  href="/notes"
                  className="group relative rounded-2xl border border-purple-200/80 bg-white/90 p-6 shadow-md shadow-purple-900/5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-purple-400 hover:shadow-xl hover:shadow-purple-900/10"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-100 to-fuchsia-100 text-2xl shadow-inner">
                      🔓
                    </div>
                    <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-800 ring-1 ring-purple-200">
                      Access
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-purple-800">
                    My Unlocks & Payments
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Check your approved PDF notes and pending UPI verification.
                  </p>
                  <p className="mt-4 text-xs font-bold text-purple-700 transition group-hover:translate-x-1">
                    View unlocks →
                  </p>
                </Link>
              )}
            </div>
          </div>

          {/* Right: Interactive Today's Study Plan */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Today&apos;s Study Plan
              </h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                {completedCount}/{tasks.length} Done
              </span>
            </div>

            <div className="rounded-2xl border border-white/90 bg-white/90 p-5 shadow-md shadow-indigo-900/5 backdrop-blur-md">
              <p className="text-xs font-medium text-slate-500">
                Tick off your daily targets to build real exam momentum.
              </p>

              <ul className="mt-4 space-y-3">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                      task.done
                        ? "border-emerald-200 bg-emerald-50/80"
                        : "border-slate-200/70 bg-slate-50/80 hover:border-indigo-200 hover:bg-indigo-50/40"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span
                        className={
                          task.done
                            ? "font-semibold text-emerald-800 line-through"
                            : "font-semibold text-slate-800"
                        }
                      >
                        {task.label}
                      </span>
                    </label>
                    <Link
                      href={task.href}
                      className="shrink-0 text-xs font-bold text-indigo-600 hover:underline"
                    >
                      Go →
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-sky-50 p-4">
                <p className="text-xs font-bold text-indigo-900">💡 Pro Tip</p>
                <p className="mt-1 text-xs leading-relaxed text-indigo-800">
                  Taking 1 timed mock test daily and reviewing mistakes with the AI Tutor boosts accuracy far faster than reading notes alone.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}