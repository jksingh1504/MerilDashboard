"use client";

import Link from "next/link";
import { useAppSelector } from "@/store/hooks";

type AdminGuardProps = {
  children: React.ReactNode;
};

export function AdminGuard({ children }: AdminGuardProps) {
  const profile = useAppSelector((state) => state.user.profile);
  const userStatus = useAppSelector((state) => state.user.status);

  if (userStatus === "loading" || userStatus === "idle") {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Loading admin access...</p>
        </div>
      </div>
    );
  }

  if (profile?.userType !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <h2 className="text-lg font-bold text-amber-900">Admin access required</h2>
        <p className="mt-2 text-sm text-amber-800">
          Master data editing is restricted to administrators.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-xl bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  return children;
}
