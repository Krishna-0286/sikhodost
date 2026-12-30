"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type StudentRow = {
  id: number;
  full_name: string;
  email: string;
  target_exam: string;
  created_at?: string;
};

const ADMIN_EMAIL = "krishna@gmail.com";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://sikhodost.onrender.com";

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const rawUser = localStorage.getItem("sikhodost_user");
    const token = localStorage.getItem("sikhodost_token");
    if (!rawUser || !token) {
      router.push("/login");
      return;
    }

    const currentUser = JSON.parse(rawUser);
    if (currentUser.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      router.push("/dashboard");
      return;
    }

    fetch(`${API_URL}/api/admin/users`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-admin-email": currentUser.email,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load users.");
        return res.json();
      })
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setError(err.message || "Failed to fetch students.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filtered = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.target_exam?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="min-h-[calc(100vh-4rem)]"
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
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin"
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              ← Back to Admin Panel
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Registered Students ({users.length})
            </h1>
            <p className="text-sm text-slate-600">
              View everyone who signed up and their target exam.
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or exam..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none sm:w-72"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/90 bg-white/90 shadow-lg backdrop-blur-md">
          {loading ? (
            <p className="p-10 text-center text-sm font-medium text-slate-500">
              Loading students...
            </p>
          ) : error ? (
            <p className="p-10 text-center text-sm font-medium text-rose-600">
              {error}
            </p>
          ) : filtered.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-500">
              No students found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-6 py-4">#</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Target Exam</th>
                    <th className="px-6 py-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((student) => (
                    <tr
                      key={student.id}
                      className="transition hover:bg-indigo-50/40"
                    >
                      <td className="px-6 py-4 font-medium text-slate-500">
                        {student.id}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {student.full_name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {student.email}
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold uppercase text-indigo-700">
                          {student.target_exam}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {student.created_at || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}