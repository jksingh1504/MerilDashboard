import type { SurgeryProductSlot } from "@/lib/sales-entry.types";

export type SurgeryRecordListItem = {
  id: string;
  surgeryDate: string;
  month?: string;
  quarter?: string;
  financialYear?: string;
  surgeon: string;
  hospital: string;
  surgeryType: "TKR" | "THR";
  area: string;
  assistedBy?: string;
  distributor?: string;
  manager: string;
  brand?: string;
  products: SurgeryProductSlot[];
};

export type SurgeryRecordsPermissions = {
  canUpdate: boolean;
};

export type SurgeryRecordsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type FetchSurgeryRecordsArgs = {
  financialYear: string;
  page?: number;
  limit?: number;
  search?: string;
  surgeryType?: "TKR" | "THR" | "";
  area?: string;
  month?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type FetchSurgeryRecordsExportArgs = Pick<
  FetchSurgeryRecordsArgs,
  "financialYear" | "search" | "surgeryType" | "area" | "month"
>;

export type SurgeryRecordsResponse = {
  success: boolean;
  permissions: SurgeryRecordsPermissions;
  financialYear: string;
  records: SurgeryRecordListItem[];
  pagination: SurgeryRecordsPagination;
};

export type SurgeryRecordResponse = {
  success: boolean;
  permissions: SurgeryRecordsPermissions;
  record: SurgeryRecordListItem;
  message?: string;
};
