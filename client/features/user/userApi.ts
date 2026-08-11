import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type { ApiUserResponse } from "@/lib/user.types";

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
