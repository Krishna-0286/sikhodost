import Link from "next/link";

type Exam = {
  id: string;
  name: string;
  fullName: string;
  description: string;
  tag: string;
  available: boolean;
};

const EXAMS: Exam[] = [
  {
    id: "ssc-cgl",
    name: "SSC CGL",
    fullName: "Combined Graduate Level",
    description:
      "Tier 1 & Tier 2 mock tests, quant shortcuts, and full PYQ archives.",
    tag: "Most Popular",
    available: true,
  },
  {
    id: "ssc-chsl",
    name: "SSC CHSL",
    fullName: "Combined Higher Secondary Level",
    description:
      "Targeted practice for LDC, JSA, and DEO posts with instant explanations.",
    tag: "12th Pass",
    available: true,
  },
  {
    id: "ssc-mts",
    name: "SSC MTS",
    fullName: "Multi-Tasking Staff",
    description:
      "Focused English, GK, and reasoning drills built for the latest pattern.",
    tag: "10th Pass",
    available: true,
  },
  {
    id: "ssc-gd",
    name: "SSC GD",
    fullName: "General Duty Constable",
    description:
      "Topic-wise quizzes and Hindi/English bilingual mock tests.",
    tag: "Constable",
    available: true,
  },
  {
    id: "ssc-cpo",
    name: "SSC CPO",
    fullName: "Central Police Organisation",
    description:
      "High-accuracy mocks for Delhi Police & CAPF Sub-Inspector aspirants.",
    tag: "Sub-Inspector",
    available: true,
  },
  {
    id: "coming-soon",
    name: "Railways & Banking",
    fullName: "RRB NTPC, Group D, IBPS & SBI",
    description:
      "SikhoDost is expanding soon to cover more central government exams.",
    tag: "Coming Soon",
    available: false,
  },
];

export default function ExamCategories() {
  return (
    <section id="exams" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Choose Your Target Exam
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
            Structured courses, previous year papers, and smart mock tests
            tailored for every SSC track.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMS.map((exam) => (
            <div
              key={exam.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                exam.available
                  ? "border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                  : "border-dashed border-slate-300 bg-slate-100/70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      exam.available
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {exam.tag}
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  {exam.name}
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {exam.fullName}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {exam.description}
                </p>
              </div>

              <div className="mt-6">
                {exam.available ? (
                  <Link
                    href={`/exams/${exam.id}`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Explore {exam.name} →
                  </Link>
                ) : (
                  <span className="inline-flex w-full items-center justify-center rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500">
                    Expanding Soon
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}