import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type { SalesEntryPayload } from "@/lib/sales-entry.types";
import type {
  FetchSurgeryRecordsArgs,
  SurgeryRecordResponse,
  SurgeryRecordsResponse,
} from "@/lib/surgery-records.types";

function buildSurgeryRecordsQuery({
  financialYear,
  page,
  limit,
  search,
  surgeryType,
  area,
  month,
  sortBy,
  sortOrder,
}: FetchSurgeryRecordsArgs) {
  const params = new URLSearchParams({
    financialYear,
  });

  if (page) {
    params.set("page", String(page));
  }

  if (limit) {
    params.set("limit", String(limit));
  }

  const normalizedSearch = search?.trim();
  if (normalizedSearch) {
    params.set("search", normalizedSearch);
  }

  if (surgeryType) {
    params.set("surgeryType", surgeryType);
  }

  const normalizedArea = area?.trim();
  if (normalizedArea) {
    params.set("area", normalizedArea);
  }

  const normalizedMonth = month?.trim();
  if (normalizedMonth) {
    params.set("month", normalizedMonth);
  }

  if (sortBy) {
    params.set("sortBy", sortBy);
  }

  if (sortOrder) {
    params.set("sortOrder", sortOrder);
  }

  return params.toString();
}

export async function fetchSurgeryRecordsApi(args: FetchSurgeryRecordsArgs) {
  const query = buildSurgeryRecordsQuery(args);

  return apiRequest<SurgeryRecordsResponse>(
    `${API_ROUTES.surgery.records}?${query}`,
    {
      method: "GET",
    },
  );
}

export async function fetchSurgeryRecordByIdApi(recordId: string) {
  return apiRequest<SurgeryRecordResponse>(
    API_ROUTES.surgery.record(recordId),
    {
      method: "GET",
    },
  );
}

export async function updateSurgeryRecordApi(
  recordId: string,
  payload: SalesEntryPayload,
) {
  return apiRequest<SurgeryRecordResponse>(
    API_ROUTES.surgery.record(recordId),
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}
