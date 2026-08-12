import { API_ORIGIN } from "@/lib/api/config";
import { getAccessToken } from "@/lib/auth/token.storage";

type ApiRequestOptions = RequestInit & {
  params?: Record<string, string>;
  skipAuthRedirect?: boolean;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let unauthorizedHandler: ((message?: string) => void) | null = null;

export function setUnauthorizedHandler(
  handler: ((message?: string) => void) | null,
) {
  unauthorizedHandler = handler;
}

function buildUrl(path: string, params?: Record<string, string>) {
  const normalizedPath = path.startsWith("/api")
    ? path
    : `/api${path.startsWith("/") ? path : `/${path}`}`;

  const url = new URL(normalizedPath, API_ORIGIN);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return url.toString();
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { params, headers, skipAuthRedirect = false, ...rest } = options;
  const accessToken = getAccessToken();

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    let message = "Request failed";

    try {
      const errorBody = (await response.json()) as { message?: string };
      message = errorBody.message ?? message;
    } catch {
      message = response.statusText || message;
    }

    if (response.status === 401 && !skipAuthRedirect) {
      unauthorizedHandler?.(message);
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}
