"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";
import { AppIcon } from "@/components/AppIcon";
import { logoutUser, clearUser } from "@/features/user/userSlice";
import { cn } from "@/lib/utils";
import type { ApiUser, UserType } from "@/lib/user.types";
import {
  getUserInitials,
  getUserTypeBadgeClass,
  getUserTypeLabel,
  getEmailVerifiedBadgeClass,
  getEmailVerifiedLabel,
} from "@/lib/user.types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markUnauthenticated } from "@/features/auth/authSlice";

export function UserProfileMenu() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { profile, status, error } = useAppSelector((state) => state.user);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(markUnauthenticated());
    dispatch(clearUser());
    router.replace("/login");
  };

  if (status === "loading" || status === "idle") {
    return <ProfileBadgeSkeleton />;
  }

  if (status === "failed" || !profile) {
    return <ProfileBadgeError message={error ?? "User profile unavailable"} />;
  }

  return <ProfileMenuContent user={profile} onLogout={handleLogout} />;
}

function ProfileBadgeSkeleton() {
  return (
    <div className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm">
      <span className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
      <span className="hidden h-4 w-20 animate-pulse rounded bg-slate-200 sm:block" />
    </div>
  );
}

function ProfileBadgeError({ message }: { message: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-1 pl-1 pr-3 text-left shadow-sm"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">
            !
          </span>
          <span className="hidden text-sm font-medium text-rose-700 sm:block">
            Profile
          </span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-72 rounded-2xl border border-rose-200 bg-white p-4 shadow-xl"
        >
          <p className="text-sm font-medium text-rose-700">
            Failed to load profile
          </p>
          <p className="mt-1 text-xs text-slate-500">{message}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function ProfileMenuContent({
  user,
  onLogout,
}: {
  user: ApiUser;
  onLogout: () => void;
}) {
  const initials = getUserInitials(user.username);
  const userType = user.userType as UserType;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-left shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/40 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
            {initials}
          </span>
          <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-800 sm:block">
            {user.username}
          </span>
          <AppIcon
            name="userChevron"
            className="text-slate-400"
            width={16}
            height={16}
          />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-80 rounded-2xl border border-slate-200 bg-white p-0 shadow-xl outline-none"
        >
          <div className="rounded-t-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/30 bg-white/20 text-sm font-bold text-white backdrop-blur-sm">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-white">
                  {user.username}
                </p>
                <p className="truncate text-xs text-indigo-100">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <AppIcon name="userRole" width={18} height={18} />
                Role
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                  getUserTypeBadgeClass(userType),
                )}
              >
                {getUserTypeLabel(userType)}
              </span>
            </div>

            <div className="space-y-2">
              <ProfileDetailRow
                icon="userEmail"
                label="Email"
                value={user.email}
              />
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <AppIcon name="userEmail" width={18} height={18} />
                  Email Verified
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold",
                    getEmailVerifiedBadgeClass(user.emailVerified),
                  )}
                >
                  {getEmailVerifiedLabel(user.emailVerified)}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2">
              <MenuAction icon="userSettings" label="Account Settings" />
              <MenuAction
                icon="userLogout"
                label="Sign Out"
                danger
                onClick={onLogout}
              />
            </div>
          </div>

          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

type ProfileDetailRowProps = {
  icon: "userEmail" | "userProfile";
  label: string;
  value: string;
  mono?: boolean;
};

function ProfileDetailRow({
  icon,
  label,
  value,
  mono = false,
}: ProfileDetailRowProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl px-2 py-1.5">
      <div className="mt-0.5 text-indigo-500">
        <AppIcon name={icon} width={18} height={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p
          className={cn(
            "truncate text-sm text-slate-700",
            mono && "font-mono text-xs",
          )}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

type MenuActionProps = {
  icon: "userSettings" | "userLogout";
  label: string;
  danger?: boolean;
  onClick?: () => void;
};

function MenuAction({
  icon,
  label,
  danger = false,
  onClick,
}: MenuActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
        danger
          ? "text-rose-600 hover:bg-rose-50"
          : "text-slate-700 hover:bg-slate-50",
      )}
    >
      <AppIcon name={icon} width={18} height={18} />
      {label}
    </button>
  );
}
