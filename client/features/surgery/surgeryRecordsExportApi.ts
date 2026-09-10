import { API_ORIGIN } from "@/lib/api/config";
import { getAccessToken } from "@/lib/auth/token.storage";
import { ApiError } from "@/lib/api/client";
import type { FetchSurgeryRecordsExportArgs } from "@/lib/surgery-records.types";

function buildSurgeryRecordsExportQuery({
  financialYear,
  search,
  surgeryType,
  area,
  month,
}: FetchSurgeryRecordsExportArgs) {
  const params = new URLSearchParams({
    financialYear,
  });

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

  return params.toString();
}

function getFilenameFromDisposition(header: string | null, fallback: string) {
  if (!header) {
    return fallback;
  }

  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const match = header.match(/filename="?([^";]+)"?/i);
  return match?.[1] ?? fallback;
}

function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadSurgeryRecordsExportApi(
  args: FetchSurgeryRecordsExportArgs,
) {
  const query = buildSurgeryRecordsExportQuery(args);
  const accessToken = getAccessToken();
  const normalizedPath = `/api/surgery/records/export?${query}`;
  const url = new URL(normalizedPath, API_ORIGIN).toString();

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  if (!response.ok) {
    let message = "Failed to download surgery records";

    try {
      const errorBody = (await response.json()) as { message?: string };
      message = errorBody.message ?? message;
    } catch {
      message = response.statusText || message;
    }

    throw new ApiError(message, response.status);
  }

  const blob = await response.blob();
  const fallbackName = `meril-surgery-records-${args.financialYear}.xlsx`;
  const filename = getFilenameFromDisposition(
    response.headers.get("Content-Disposition"),
    fallbackName,
  );

  triggerBrowserDownload(blob, filename);

  return { filename };
}
