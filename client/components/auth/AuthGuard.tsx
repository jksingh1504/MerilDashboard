"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { markUnauthenticated, verifySession } from "@/features/auth/authSlice";
import { clearUser } from "@/features/user/userSlice";
import { setUnauthorizedHandler } from "@/lib/api/client";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type AuthGuardProps = {
  children: React.ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(verifySession());
  }, [dispatch]);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      dispatch(markUnauthenticated());
      dispatch(clearUser());
      router.replace(
        `/login?toast=${encodeURIComponent(message || "Please login first")}`,
      );
    });

    return () => setUnauthorizedHandler(null);
  }, [dispatch, router]);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace("/login?toast=Please login first");
    }
  }, [isAuthenticated, isInitialized, router]);

  if (!isInitialized) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
}

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="flex flex-col items-center gap-3">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <p className="text-sm text-slate-500">Checking session...</p>
      </div>
    </div>
  );
}
