import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  DeleteManagerSalesTargetArgs,
  FetchAssistantSalesStatsArgs,
  FetchDistributorSalesStatsArgs,
  FetchFinancialYearStatsArgs,
  FetchManagerSalesStatsArgs,
  AssistantSalesStats,
  DistributorSalesStats,
  FinancialYearStats,
  ManagerSalesStats,
  ManagerSalesTargetResponse,
  ManagerSalesTargetsResponse,
  SalesTargetResponse,
  SalesTargetsResponse,
  UpsertManagerSalesTargetArgs,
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

export async function fetchDistributorSalesStatsApi({
  financialYear,
}: FetchDistributorSalesStatsArgs) {
  return apiRequest<DistributorSalesStats>(
    API_ROUTES.surgery.distributorSales(financialYear),
    {
      method: "GET",
    },
  );
}

export async function fetchAssistantSalesStatsApi({
  financialYear,
}: FetchAssistantSalesStatsArgs) {
  return apiRequest<AssistantSalesStats>(
    API_ROUTES.surgery.assistantSales(financialYear),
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

export async function fetchManagerSalesTargetsApi(financialYear: string) {
  return apiRequest<ManagerSalesTargetsResponse>(
    API_ROUTES.surgery.managerSalesTargets(financialYear),
    {
      method: "GET",
    },
  );
}

export async function upsertManagerSalesTargetApi({
  financialYear,
  managerName,
  target,
}: UpsertManagerSalesTargetArgs) {
  return apiRequest<ManagerSalesTargetResponse>(
    API_ROUTES.surgery.managerSalesTarget(financialYear),
    {
      method: "PUT",
      body: JSON.stringify({ managerName, target }),
    },
  );
}

export async function deleteManagerSalesTargetApi({
  financialYear,
  managerName,
}: DeleteManagerSalesTargetArgs) {
  return apiRequest<{
    success: boolean;
    financialYear: string;
    managerName: string;
  }>(API_ROUTES.surgery.managerSalesTarget(financialYear), {
    method: "DELETE",
    body: JSON.stringify({ managerName }),
  });
}
