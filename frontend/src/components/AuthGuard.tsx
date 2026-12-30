"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface AuthGuardProps {
  children: React.ReactNode;
  message?: string;
}

export default function AuthGuard({
  children,
  message = "Please log in or sign up to access this feature.",
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("sikhodost_token");
    if (!token) {
      const encodedMsg = encodeURIComponent(message);
      const encodedNext = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?msg=${encodedMsg}&next=${encodedNext}`);
      return;
    }
    setAllowed(true);
  }, [router, pathname, message]);

  if (!allowed) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">
            Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}