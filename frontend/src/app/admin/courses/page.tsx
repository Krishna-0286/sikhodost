"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

type Msg = { type: "ok" | "err"; text: string } | null;

const ADMIN_EMAIL = "krishna@gmail.com";

export default function AdminCoursesPage() {
  const router = useRouter();
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [title, setTitle] = useState("");
  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [subject, setSubject] = useState("Maths");
  const [description, setDescription] = useState("");
  const [courseMsg, setCourseMsg] = useState<Msg>(null);

  // Add lesson form state
  const [selectedCourseId, setSelectedCourseId] = useState<number | "">("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [orderIndex, setOrderIndex] = useState(1);
  const [lessonMsg, setLessonMsg] = useState<Msg>(null);

  // Bulk CSV upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvMsg, setCsvMsg] = useState<Msg>(null);
  const [uploading, setUploading] = useState(false);

  async function fetchCourses(keepSelectedId?: number) {
    try {
      const res = await fetch(`${apiUrl}/api/courses`);
      if (!res.ok) return;
      const data: Course[] = await res.json();
      setCourses(data);

      const targetId =
        keepSelectedId ??
        (selectedCourseId !== "" ? selectedCourseId : data[0]?.id);
      if (targetId) {
        const matched = data.find((c) => c.id === targetId);
        if (matched) {
          setSelectedCourseId(matched.id);
          setOrderIndex((matched.lessons?.length || 0) + 1);
        }
      }
    } catch (err) {
      console.error("Failed to fetch courses:", err);
    }
  }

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
        return;
      }
    } catch {
      router.push("/login");
      return;
    }
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    setCourseMsg(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          exam_slug: examSlug,
          subject,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCourseMsg({
          type: "err",
          text: data.detail || "Failed to create course.",
        });
        return;
      }
      setCourseMsg({ type: "ok", text: `Created course: "${data.title}"!` });
      setTitle("");
      setDescription("");
      fetchCourses(data.id);
    } catch {
      setCourseMsg({
        type: "err",
        text: "Network error while creating course.",
      });
    }
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourseId) return;
    setLessonMsg(null);
    try {
      const res = await fetch(
        `${apiUrl}/api/admin/courses/${selectedCourseId}/lessons`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: lessonTitle,
            youtube_url: youtubeUrl,
            order_index: Number(orderIndex),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setLessonMsg({
          type: "err",
          text: data.detail || "Failed to add lesson.",
        });
        return;
      }
      setLessonMsg({
        type: "ok",
        text: `Added Lesson #${data.order_index}: "${data.title}"!`,
      });
      setLessonTitle("");
      setYoutubeUrl("");
      fetchCourses(Number(selectedCourseId));
    } catch {
      setLessonMsg({
        type: "err",
        text: "Network error while adding lesson.",
      });
    }
  }

  async function handleCsvUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourseId || !csvFile) return;
    setUploading(true);
    setCsvMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", csvFile);
      const res = await fetch(
        `${apiUrl}/api/admin/courses/${selectedCourseId}/upload-csv`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CSV upload failed.");
      setCsvMsg({ type: "ok", text: data.message });
      setCsvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchCourses(Number(selectedCourseId));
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm font-semibold text-indigo-700 hover:underline"
            >
              ← Back to Admin Panel
            </Link>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Manage YouTube Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Create structured courses and add YouTube videos in exact sequence.
            </p>
          </div>
          <Link
            href="/courses"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            View Student Courses →
          </Link>
        </div>

        {/* 1. Create Course Card */}
        <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
          <h2 className="text-lg font-bold text-slate-900">
            1. Create a Course
          </h2>
          <form onSubmit={handleCreateCourse} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Course Name (e.g., SSC CGL Maths)"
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
                <option value="General">General</option>
              </select>
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of this course (optional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {courseMsg && (
              <p
                className={`rounded-lg px-3 py-2 text-sm ${
                  courseMsg.type === "ok"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {courseMsg.text}
              </p>
            )}
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Course
            </button>
          </form>
        </div>

        {/* 2. Add Single Lesson Card */}
        <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
          <h2 className="text-lg font-bold text-slate-900">
            2. Add YouTube Lesson to a Course
          </h2>
          {courses.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              Create your first course above to start adding YouTube lessons.
            </p>
          ) : (
            <form onSubmit={handleAddLesson} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <select
                  value={selectedCourseId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setSelectedCourseId(id);
                    const c = courses.find((x) => x.id === id);
                    setOrderIndex((c?.lessons.length || 0) + 1);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.exam_slug.toUpperCase()} •{" "}
                      {c.lessons.length} lessons)
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  required
                  value={orderIndex}
                  onChange={(e) => setOrderIndex(Number(e.target.value))}
                  placeholder="Sequence #"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Lesson Title (e.g., Percentage Basics - Part 1)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <input
                type="url"
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              {lessonMsg && (
                <p
                  className={`rounded-lg px-3 py-2 text-sm ${
                    lessonMsg.type === "ok"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {lessonMsg.text}
                </p>
              )}

              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add Lesson
              </button>
            </form>
          )}
        </div>

        {/* 3. Bulk Upload Lessons CSV Card */}
        <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
          <h2 className="text-lg font-bold text-slate-900">
            3. Bulk Upload Lessons CSV
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Required columns:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
              title, youtube_url
            </code>{" "}
            (optional:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
              order_index
            </code>
            ). Uploads to the course selected in Step 2 above.
          </p>

          <form
            onSubmit={handleCsvUpload}
            className="mt-4 flex flex-wrap items-center gap-3"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
            />
            <button
              type="submit"
              disabled={!csvFile || !selectedCourseId || uploading}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Lessons CSV"}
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

        {/* 4. Existing Courses & Lessons Preview */}
        {courses.length > 0 && (
          <div className="mt-8 rounded-2xl border border-white/90 bg-white/90 p-6 shadow-md backdrop-blur-md">
            <h2 className="text-lg font-bold text-slate-900">
              Existing Courses ({courses.length})
            </h2>
            <div className="mt-4 space-y-4">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">{c.title}</h3>
                      <p className="text-xs text-slate-500">
                        {c.exam_slug.toUpperCase()} • {c.subject} •{" "}
                        {c.lessons.length} lessons
                      </p>
                    </div>
                  </div>
                  {c.lessons.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      {c.lessons.map((l) => (
                        <li
                          key={l.id}
                          className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5"
                        >
                          <span className="truncate">
                            {l.order_index}. {l.title}
                          </span>
                          <a
                            href={l.youtube_url}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 font-semibold text-indigo-600 hover:underline"
                          >
                            Open ↗
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}