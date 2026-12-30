const FEATURES = [
  {
    title: "24/7 AI Doubt Solver",
    description:
      "Stuck on a tricky trigonometry or reasoning question? Ask SikhoDost and get step-by-step explanations in simple language.",
    badge: "AI Powered",
  },
  {
    title: "Real Exam Mock Tests",
    description:
      "Timed Tier 1 & Tier 2 mocks with negative marking, accuracy tracking, and topic-wise weak area analysis.",
    badge: "Smart Analytics",
  },
  {
    title: "Verified PYQ Archive",
    description:
      "Practice actual SSC previous year papers organized by exam, year, and subject so you always study what matters.",
    badge: "Exam Focused",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Why Students Choose SikhoDost
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
            Everything you need to go from confused beginner to confident
            ranker—without jumping between five different apps.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-8"
            >
              <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                {feature.badge}
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}