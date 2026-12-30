"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface UserInfo {
  full_name?: string;
  name?: string;
  email?: string;
  role?: string;
  is_admin?: boolean;
}

// Replace with your exact admin email
const ADMIN_EMAIL = "krishna@gmail.com";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [mounted, setMounted] = useState(false);

  const loadUser = () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const rawUser = localStorage.getItem("user");

      if (!token) {
        setUser(null);
        return;
      }

      if (rawUser) {
        setUser(JSON.parse(rawUser));
      } else {
        // Fallback if only token is stored
        setUser({ full_name: "Student" });
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadUser();

    // Sync login/logout across tabs and after login/signup redirects
    const onStorage = () => loadUser();
    window.addEventListener("storage", onStorage);
    window.addEventListener("auth-change", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth-change", onStorage);
    };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    setUser(null);
    router.push("/login");
  };

  const isAdmin =
    user?.is_admin ||
    user?.role === "admin" ||
    (user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());

  const displayName = user?.full_name || user?.name || "Student";

  const loggedInLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/courses", label: "Courses" },
    { href: "/notes", label: "PDF Notes" },
    { href: "/mock-tests", label: "Mock Tests" },
    { href: "/ai-tutor", label: "AI Tutor" },
  ];

  const publicLinks = [
    { href: "/exams/ssc-cgl", label: "Exams" },
    { href: "/ai-tutor", label: "AI Features" },
    { href: "/mock-tests", label: "Mock Tests" },
    { href: "/notes", label: "Notes" },
  ];

  const navLinks = user ? loggedInLinks : publicLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-sm">
            S
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Sikho<span className="text-blue-600">Dost</span>
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side Auth Controls */}
        <div className="flex items-center gap-3">
          {!mounted ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  Admin Panel
                </Link>
              )}
              <Link
                href="/dashboard"
                className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800 sm:flex"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{displayName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-gray-700 transition hover:text-gray-900"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Start Free
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile quick nav when logged in */}
      {mounted && user && (
        <div className="flex gap-2 overflow-x-auto border-t border-gray-100 px-4 py-2 md:hidden">
          {loggedInLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                  active ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}