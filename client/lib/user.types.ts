/**
 * Matches the `/api/user` response shape from the server user model.
 * Password is omitted — never expose it in the UI.
 */
export type UserType = "client" | "admin" | "manager";

export type ApiUser = {
  id: string;
  username: string;
  email: string;
  userType: UserType;
  emailVerified?: boolean;
};

export type ApiUserResponse = {
  success: boolean;
  user: ApiUser;
  token?: string;
  rememberMe?: boolean;
  message?: string;
};

export type SignupOtpResponse = {
  success: boolean;
  email: string;
  expiresInSeconds: number;
  message: string;
};

export type PasswordResetOtpResponse = {
  success: boolean;
  email: string;
  expiresInSeconds: number;
  message: string;
};

export type ResetPasswordResponse = {
  success: boolean;
  email: string;
  message: string;
};

const userTypeLabels: Record<UserType, string> = {
  client: "Client",
  admin: "Administrator",
  manager: "Manager",
};

const userTypeStyles: Record<UserType, string> = {
  client: "bg-sky-100 text-sky-700",
  admin: "bg-violet-100 text-violet-700",
  manager: "bg-amber-100 text-amber-700",
};

export function getUserTypeLabel(userType: UserType) {
  return userTypeLabels[userType] ?? userType;
}

export function getUserTypeBadgeClass(userType: UserType) {
  return userTypeStyles[userType] ?? "bg-slate-100 text-slate-700";
}

export function getUserInitials(username: string) {
  const parts = username.trim().split(/\s+/);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return username.slice(0, 2).toUpperCase();
}

export function getEmailVerifiedLabel(emailVerified?: boolean) {
  return emailVerified ? "Verified" : "Not Verified";
}

export function getEmailVerifiedBadgeClass(emailVerified?: boolean) {
  return emailVerified
    ? "bg-emerald-100 text-emerald-700"
    : "bg-amber-100 text-amber-700";
}
