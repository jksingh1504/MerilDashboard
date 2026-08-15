import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  FetchFinancialYearStatsArgs,
  FetchManagerSalesStatsArgs,
  FinancialYearStats,
  ManagerSalesStats,
  SalesTargetResponse,
  SalesTargetsResponse,
  UpsertSalesTargetArgs,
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

export async function fetchSalesTargetsApi() {
  return apiRequest<SalesTargetsResponse>(API_ROUTES.surgery.salesTargets, {
    method: "GET",
  });
}

export async function fetchSalesTargetApi(financialYear: string) {
  return apiRequest<SalesTargetResponse>(
    API_ROUTES.surgery.salesTarget(financialYear),
    {
      method: "GET",
    },
  );
}

export async function upsertSalesTargetApi({
  financialYear,
  target,
}: UpsertSalesTargetArgs) {
  return apiRequest<SalesTargetResponse>(
    API_ROUTES.surgery.salesTarget(financialYear),
    {
      method: "PUT",
      body: JSON.stringify({ target }),
    },
  );
}

export async function deleteSalesTargetApi(financialYear: string) {
  return apiRequest<{ success: boolean; financialYear: string }>(
    API_ROUTES.surgery.salesTarget(financialYear),
    {
      method: "DELETE",
    },
  );
}
