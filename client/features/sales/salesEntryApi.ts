import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  SalesEntryPayload,
  SalesEntryResponse,
} from "@/lib/sales-entry.types";

export async function createSalesEntryApi(payload: SalesEntryPayload) {
  return apiRequest<SalesEntryResponse>(API_ROUTES.surgery.sales, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
