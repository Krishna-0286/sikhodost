import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div>
          <span className="text-lg font-bold text-white">
            Sikho<span className="text-blue-400">Dost</span>
          </span>
          <p className="mt-1 text-xs text-slate-400">
            Your AI-powered teacher and study buddy for SSC exams.
          </p>
        </div>

        <div className="flex gap-6 text-xs font-medium">
          <Link href="#exams" className="hover:text-white">
            Exams
          </Link>
          <Link href="#features" className="hover:text-white">
            AI Features
          </Link>
          <Link href="/login" className="hover:text-white">
            Log in
          </Link>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} SikhoDost. All rights reserved.
        </p>
      </div>
    </footer>
  );
}