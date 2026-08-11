const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export const API_ORIGIN = rawApiUrl.replace(/\/api\/?$/, "");

export const API_PREFIX = "/api";
