import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  ApiUserResponse,
  PasswordResetOtpResponse,
  ResetPasswordResponse,
  SignupOtpResponse,
} from "@/lib/user.types";

export async function fetchCurrentUserApi() {
  return apiRequest<ApiUserResponse>(API_ROUTES.user.me, {
    method: "GET",
    skipAuthRedirect: true,
  });
}

export async function fetchUserApi(userId: string) {
  return apiRequest<ApiUserResponse>(API_ROUTES.user.byId(userId), {
    method: "GET",
  });
}

export async function createUserApi(payload: {
  username: string;
  email: string;
  password: string;
  userType?: string;
}) {
  return apiRequest<ApiUserResponse>(API_ROUTES.user.create, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUserApi(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
}) {
  return apiRequest<ApiUserResponse>(API_ROUTES.user.login, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}

export async function logoutUserApi() {
  return apiRequest<{ success: boolean; message: string }>(
    API_ROUTES.user.logout,
    {
      method: "POST",
    },
  );
}

export async function requestSignupOtpApi(payload: {
  username: string;
  email: string;
  password: string;
}) {
  return apiRequest<SignupOtpResponse>(API_ROUTES.user.signupRequestOtp, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}

export async function resendSignupOtpApi(payload: { email: string }) {
  return apiRequest<SignupOtpResponse>(API_ROUTES.user.signupResendOtp, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}

export async function verifySignupOtpApi(payload: {
  email: string;
  otp: string;
}) {
  return apiRequest<ApiUserResponse>(API_ROUTES.user.signupVerifyOtp, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}

export async function requestPasswordResetApi(payload: { email: string }) {
  return apiRequest<PasswordResetOtpResponse>(
    API_ROUTES.user.forgotPassword,
    {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    },
  );
}

export async function resendPasswordResetOtpApi(payload: { email: string }) {
  return apiRequest<PasswordResetOtpResponse>(
    API_ROUTES.user.resendPasswordOtp,
    {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    },
  );
}

export async function resetPasswordApi(payload: {
  email: string;
  otp: string;
  password: string;
}) {
  return apiRequest<ResetPasswordResponse>(API_ROUTES.user.resetPassword, {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRedirect: true,
  });
}
