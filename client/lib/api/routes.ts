import { API_PREFIX } from "@/lib/api/config";

export const API_ROUTES = {
  user: {
    me: `${API_PREFIX}/user/me`,
    login: `${API_PREFIX}/user/login`,
    logout: `${API_PREFIX}/user/logout`,
    create: `${API_PREFIX}/user`,
    signupRequestOtp: `${API_PREFIX}/user/signup/request-otp`,
    signupResendOtp: `${API_PREFIX}/user/signup/resend-otp`,
    signupVerifyOtp: `${API_PREFIX}/user/signup/verify-otp`,
    byId: (userId: string) =>
      `${API_PREFIX}/user/${encodeURIComponent(userId)}`,
  },
  surgery: {
    financialYear: (financialYear: string) =>
      `${API_PREFIX}/surgery/financial-year/${encodeURIComponent(financialYear)}`,
    managerSales: (financialYear: string) =>
      `${API_PREFIX}/surgery/manager-sales/${encodeURIComponent(financialYear)}`,
    salesTargets: `${API_PREFIX}/surgery/sales-targets`,
    salesTarget: (financialYear: string) =>
      `${API_PREFIX}/surgery/sales-target/${encodeURIComponent(financialYear)}`,
  },
} as const;
