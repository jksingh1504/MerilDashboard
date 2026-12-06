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
    forgotPassword: `${API_PREFIX}/user/password/forgot`,
    resendPasswordOtp: `${API_PREFIX}/user/password/resend-otp`,
    resetPassword: `${API_PREFIX}/user/password/reset`,
    byId: (userId: string) =>
      `${API_PREFIX}/user/${encodeURIComponent(userId)}`,
  },
  surgery: {
    financialYear: (financialYear: string) =>
      `${API_PREFIX}/surgery/financial-year/${encodeURIComponent(financialYear)}`,
    managerSales: (financialYear: string) =>
      `${API_PREFIX}/surgery/manager-sales/${encodeURIComponent(financialYear)}`,
    distributorSales: (financialYear: string) =>
      `${API_PREFIX}/surgery/distributor-sales/${encodeURIComponent(financialYear)}`,
    assistantSales: (financialYear: string) =>
      `${API_PREFIX}/surgery/assistant-sales/${encodeURIComponent(financialYear)}`,
    salesTargets: `${API_PREFIX}/surgery/sales-targets`,
    salesTarget: (financialYear: string) =>
      `${API_PREFIX}/surgery/sales-target/${encodeURIComponent(financialYear)}`,
    managerSalesTargets: (financialYear: string) =>
      `${API_PREFIX}/surgery/manager-sales-targets/${encodeURIComponent(financialYear)}`,
    managerSalesTarget: (financialYear: string) =>
      `${API_PREFIX}/surgery/manager-sales-target/${encodeURIComponent(financialYear)}`,
    sales: `${API_PREFIX}/surgery/sales`,
    records: `${API_PREFIX}/surgery/records`,
    recordsExport: `${API_PREFIX}/surgery/records/export`,
    record: (recordId: string) =>
      `${API_PREFIX}/surgery/records/${encodeURIComponent(recordId)}`,
  },
  masterData: {
    root: `${API_PREFIX}/master-data`,
    changeRequestOtp: `${API_PREFIX}/master-data/change/request-otp`,
    changeResendOtp: `${API_PREFIX}/master-data/change/resend-otp`,
    changeVerifyOtp: `${API_PREFIX}/master-data/change/verify-otp`,
  },
} as const;
