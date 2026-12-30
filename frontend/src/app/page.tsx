"use client";

import { useEffect, useState } from "react";

type HealthResponse = {
  status: string;
  service: string;
  version: string;
};

export default function Home() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

    fetch(`${apiUrl}/api/health`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return res.json();
      })
      .then((data: HealthResponse) => setHealth(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-blue-600">
          SikhoDost
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your AI-powered teacher and study buddy for SSC exams.
        </p>

        <div className="mt-6 rounded-xl bg-slate-100 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Backend Connection Status
          </p>

          {health && (
            <div className="mt-2 text-sm">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 mr-2" />
              <span className="font-semibold text-emerald-700">Connected</span>
              <p className="mt-1 text-slate-600">
                Service: <code>{health.service}</code> (v{health.version})
              </p>
            </div>
          )}

          {error && (
            <p className="mt-2 text-sm font-medium text-red-600">
              Error: {error}
            </p>
          )}

          {!health && !error && (
            <p className="mt-2 text-sm text-slate-500">Checking backend...</p>
          )}
        </div>
      </div>
    </main>
  );
}