 "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

type Lesson = {
  id: number;
  course_id: number;
  title: string;
  youtube_url: string;
  order_index: number;
};

type Course = {
  id: number;
  title: string;
  exam_slug: string;
  subject: string;
  description: string;
  lessons: Lesson[];
};

export default function CoursesPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const [courses, setCourses] = useState<Course[]>([]);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("sikhodost_completed_lessons");
    if (saved) {
      setCompletedIds(JSON.parse(saved));
    }

    fetch(`${apiUrl}/api/courses`)
      .then((res) => res.json())
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [apiUrl]);

  function toggleComplete(lessonId: number) {
    setCompletedIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      localStorage.setItem("sikhodost_completed_lessons", JSON.stringify(next));
      return next;
    });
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
              Structured YouTube Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Follow curated SSC playlists step-by-step and track your completed lessons.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="mt-10 text-center text-sm text-slate-500">
            Loading courses...
          </p>
        ) : courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No courses yet. Add your first YouTube course in{" "}
              <Link href="/admin/courses" className="font-semibold text-blue-600 underline">
                /admin/courses
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {courses.map((course) => {
              const doneCount = course.lessons.filter((l) =>
                completedIds.includes(l.id)
              ).length;
              const totalCount = course.lessons.length;

              return (
                <div
                  key={course.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
                        {course.exam_slug.toUpperCase()} • {course.subject}
                      </span>
                      <h2 className="mt-2 text-xl font-bold text-slate-900">
                        {course.title}
                      </h2>
                      {course.description && (
                        <p className="mt-1 text-sm text-slate-600">
                          {course.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {doneCount} / {totalCount} Completed
                    </span>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {course.lessons.map((lesson) => {
                      const isDone = completedIds.includes(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                            isDone
                              ? "border-green-200 bg-green-50/50"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                              {lesson.order_index}
                            </span>
                            <span
                              className={`text-sm font-medium ${
                                isDone ? "text-slate-500 line-through" : "text-slate-900"
                              }`}
                            >
                              {lesson.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={lesson.youtube_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Watch on YouTube ↗
                            </a>
                            <button
                              type="button"
                              onClick={() => toggleComplete(lesson.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                isDone
                                  ? "bg-green-600 text-white"
                                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {isDone ? "Completed ✓" : "Mark Done"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}