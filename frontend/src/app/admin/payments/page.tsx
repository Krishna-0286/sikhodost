"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

type Payment = {
  id: number;
  user_id: number;
  user_email: string;
  note_id: number;
  amount_inr: number;
  utr_number: string;
  status: string;
};

export default function AdminPaymentsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchPayments() {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/admin/payments`);
      if (res.ok) {
        const data = await res.json();
        setPayments(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPayments();
  }, []);

  async function handleAction(paymentId: number, action: "approve" | "reject") {
    const res = await fetch(
      `${apiUrl}/api/admin/payments/${paymentId}/${action}`,
      { method: "POST" }
    );
    if (res.ok) {
      fetchPayments();
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/notes"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              ← Back to Admin Notes
            </Link>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Payment Approvals (UPI QR)
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verify the student&apos;s UTR in your UPI app and click Approve to unlock their PDF.
            </p>
          </div>
          <button
            onClick={fetchPayments}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-8 space-y-4">
          {loading ? (
            <p className="text-sm text-slate-500">Loading payment requests...</p>
          ) : payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              No payment requests yet.
            </div>
          ) : (
            payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {p.user_email}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : p.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Note ID: #{p.note_id} • Amount:{" "}
                    <span className="font-semibold">₹{p.amount_inr}</span> • UTR:{" "}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-900">
                      {p.utr_number}
                    </code>
                  </p>
                </div>

                {p.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(p.id, "approve")}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Approve & Unlock
                    </button>
                    <button
                      onClick={() => handleAction(p.id, "reject")}
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}