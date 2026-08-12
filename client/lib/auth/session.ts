import { clearAccessToken } from "@/lib/auth/token.storage";

export function clearClientSessionFlags() {
  clearAccessToken();
}
