import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  FetchFinancialYearStatsArgs,
  FinancialYearStats,
} from "@/features/surgery/surgery.types";

export async function fetchFinancialYearStatsApi({
  financialYear,
}: FetchFinancialYearStatsArgs) {
  return apiRequest<FinancialYearStats>(
    API_ROUTES.surgery.financialYear(financialYear),
    {
      method: "GET",
    },
  );
}
