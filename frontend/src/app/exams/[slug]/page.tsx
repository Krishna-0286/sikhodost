import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type ExamDetail = {
  name: string;
  fullName: string;
  description: string;
  subjects: string[];
  tiers: string;
  totalQuestions: string;
};

const EXAM_DATA: Record<string, ExamDetail> = {
  "ssc-cgl": {
    name: "SSC CGL",
    fullName: "Combined Graduate Level",
    description:
      "Prepare for Group B and Group C posts across Central Government ministries with targeted Tier 1 & Tier 2 mock tests.",
    subjects: [
      "Quantitative Aptitude",
      "General Intelligence & Reasoning",
      "English Comprehension",
      "General Awareness",
    ],
    tiers: "Tier 1 & Tier 2",
    totalQuestions: "100 Questions (Tier 1)",
  },
  "ssc-chsl": {
    name: "SSC CHSL",
    fullName: "Combined Higher Secondary Level",
    description:
      "Structured practice for LDC, JSA, and DEO posts with speed drills and instant AI explanations.",
    subjects: [
      "Quantitative Aptitude",
      "General Intelligence",
      "English Language",
      "General Awareness",
    ],
    tiers: "Tier 1 & Tier 2",
    totalQuestions: "100 Questions (Tier 1)",
  },
  "ssc-mts": {
    name: "SSC MTS",
    fullName: "Multi-Tasking Staff",
    description:
      "Focused practice on the latest Session 1 and Session 2 pattern with strong emphasis on English and GK.",
    subjects: [
      "Numerical & Mathematical Ability",
      "Reasoning Ability",
      "English Language & Comprehension",
      "General Awareness",
    ],
    tiers: "Session 1 & Session 2",
    totalQuestions: "90 Questions Total",
  },
  "ssc-gd": {
    name: "SSC GD",
    fullName: "General Duty Constable",
    description:
      "High-speed bilingual quizzes and full-length mock tests built for CAPFs, SSF, and Assam Rifles aspirants.",
    subjects: [
      "Elementary Mathematics",
      "General Intelligence & Reasoning",
      "English / Hindi",
      "General Knowledge & Awareness",
    ],
    tiers: "Computer Based Exam",
    totalQuestions: "80 Questions",
  },
  "ssc-cpo": {
    name: "SSC CPO",
    fullName: "Central Police Organisation",
    description:
      "High-accuracy mock tests and English comprehension drills for Delhi Police & CAPF Sub-Inspector posts.",
    subjects: [
      "Quantitative Aptitude",
      "General Intelligence & Reasoning",
      "English Comprehension",
      "General Knowledge",
    ],
    tiers: "Paper 1 & Paper 2",
    totalQuestions: "200 Questions (Paper 1)",
  },
};

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exam = EXAM_DATA[slug];

  if (!exam) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/#exams"
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to all exams
        </Link>

        {/* Header Card */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {exam.tiers} • {exam.totalQuestions}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {exam.name}
          </h1>
          <p className="text-sm font-medium text-slate-500">{exam.fullName}</p>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {exam.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Start Free Mock Test
            </button>
            <button className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Ask AI Tutor
            </button>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">
            Subjects Covered
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {exam.subjects.map((subject) => (
              <div
                key={subject}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="font-semibold text-slate-800">{subject}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  Coming Soon
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}