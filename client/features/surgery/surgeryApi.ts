import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  FetchFinancialYearStatsArgs,
  FetchManagerSalesStatsArgs,
  FinancialYearStats,
  ManagerSalesStats,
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

export async function fetchManagerSalesStatsApi({
  financialYear,
}: FetchManagerSalesStatsArgs) {
  return apiRequest<ManagerSalesStats>(
    API_ROUTES.surgery.managerSales(financialYear),
    {
      method: "GET",
    },
  );
}
