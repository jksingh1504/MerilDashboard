import type { ApiUser } from "@/lib/user.types";

export function isAdminUser(profile: ApiUser | null | undefined) {
  return profile?.userType === "admin";
}
