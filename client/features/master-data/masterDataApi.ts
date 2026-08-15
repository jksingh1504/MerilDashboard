import { apiRequest } from "@/lib/api/client";
import { API_ROUTES } from "@/lib/api/routes";
import type {
  MasterDataChangePayload,
  MasterDataDocument,
  MasterDataOtpResponse,
  MasterDataResponse,
  MasterDataVerifyResponse,
} from "@/lib/master-data.types";

export function normalizeMasterDataRecord(
  record: MasterDataDocument & { id?: string },
): MasterDataDocument {
  return {
    key: record.key,
    financialYears: record.financialYears ?? [],
    quarters: record.quarters ?? [],
    surgeryTypes: record.surgeryTypes ?? [],
    areas: record.areas ?? [],
    surgeons: record.surgeons ?? [],
    hospitals: record.hospitals ?? [],
    distributors: record.distributors ?? [],
    managers: record.managers ?? [],
    assistedBy: record.assistedBy ?? [],
    brands: record.brands ?? [],
    products: record.products ?? [],
  };
}

export async function fetchMasterDataApi() {
  const response = await apiRequest<MasterDataResponse>(API_ROUTES.masterData.root, {
    method: "GET",
  });

  return {
    ...response,
    record: normalizeMasterDataRecord(response.record),
  };
}

export async function requestMasterDataChangeOtpApi(
  payload: MasterDataChangePayload,
) {
  return apiRequest<MasterDataOtpResponse>(
    API_ROUTES.masterData.changeRequestOtp,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function resendMasterDataChangeOtpApi() {
  return apiRequest<MasterDataOtpResponse>(
    API_ROUTES.masterData.changeResendOtp,
    {
      method: "POST",
    },
  );
}

export async function verifyMasterDataChangeOtpApi(otp: string) {
  const response = await apiRequest<MasterDataVerifyResponse>(
    API_ROUTES.masterData.changeVerifyOtp,
    {
      method: "POST",
      body: JSON.stringify({ otp }),
    },
  );

  return {
    ...response,
    record: normalizeMasterDataRecord(response.record),
  };
}
