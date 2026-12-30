import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-sm">
            S
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Sikho<span className="text-blue-600">Dost</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="#exams" className="transition hover:text-blue-600">
            Exams
          </Link>
          <Link href="#features" className="transition hover:text-blue-600">
            AI Features
          </Link>
          <Link href="#mock-tests" className="transition hover:text-blue-600">
            Mock Tests
          </Link>
          <Link href="#pyqs" className="transition hover:text-blue-600">
            PYQs
          </Link>
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Start Free
          </Link>
        </div>
      </div>
    </header>
  );
}