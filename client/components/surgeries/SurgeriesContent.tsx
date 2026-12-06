"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { Toast } from "@/components/layout/Toast";
import { SurgeryRecordEditModal } from "@/components/surgeries/SurgeryRecordEditModal";
import { SurgeryRecordsTable } from "@/components/surgeries/SurgeryRecordsTable";
import { setCopiedSalesEntry } from "@/features/sales/salesEntrySlice";
import { fetchSurgeryRecordsApi } from "@/features/surgery/surgeryRecordsApi";
import { downloadSurgeryRecordsExportApi } from "@/features/surgery/surgeryRecordsExportApi";
import { isAdminUser } from "@/lib/auth.utils";
import type {
  SurgeryRecordListItem,
  SurgeryRecordsPagination,
  SurgeryRecordsPermissions,
} from "@/lib/surgery-records.types";
import { fromSurgeryRecordToFormValues } from "@/lib/validations/sales-entry.schema";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getFinancialYearMonthOptions } from "@/lib/financial-year";

const PAGE_SIZE = 25;

type LoadState = "idle" | "loading" | "succeeded" | "failed";
type PaginationItem = number | "ellipsis";

function buildPaginationItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, 2, totalPages - 1, totalPages]);

  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page >= 1 && page <= totalPages) {
      pages.add(page);
    }
  }

  if (currentPage <= 4) {
    pages.add(3);
    pages.add(4);
    pages.add(5);
  }

  if (currentPage >= totalPages - 3) {
    pages.add(totalPages - 4);
    pages.add(totalPages - 3);
    pages.add(totalPages - 2);
  }

  const sorted = [...pages].sort((left, right) => left - right);
  const items: PaginationItem[] = [];

  for (let index = 0; index < sorted.length; index += 1) {
    const page = sorted[index];
    if (index > 0 && page - sorted[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  }

  return items;
}

export function SurgeriesContent() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const selectedFinancialYear = useAppSelector(
    (state) => state.surgery.selectedFinancialYear,
  );
  const profile = useAppSelector((state) => state.user.profile);
  const masterData = useAppSelector((state) => state.masterData.record);
  const isAdmin = isAdminUser(profile);

  const [records, setRecords] = useState<SurgeryRecordListItem[]>([]);
  const [permissions, setPermissions] = useState<SurgeryRecordsPermissions>({
    canUpdate: false,
  });
  const [pagination, setPagination] = useState<SurgeryRecordsPagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [status, setStatus] = useState<LoadState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<SurgeryRecordListItem | null>(
    null,
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [surgeryType, setSurgeryType] = useState<"" | "TKR" | "THR">("");
  const [area, setArea] = useState("");
  const [month, setMonth] = useState("");

  const areaOptions = useMemo(
    () => masterData?.areas.map((entry) => entry.name) ?? [],
    [masterData?.areas],
  );
  const monthOptions = useMemo(
    () => getFinancialYearMonthOptions(selectedFinancialYear),
    [selectedFinancialYear],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [selectedFinancialYear, surgeryType, area, month]);

  useEffect(() => {
    setMonth("");
  }, [selectedFinancialYear]);

  const loadRecords = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const response = await fetchSurgeryRecordsApi({
        financialYear: selectedFinancialYear,
        page,
        limit: PAGE_SIZE,
        search: searchQuery,
        surgeryType,
        area,
        month,
        sortBy: "surgeryDate",
        sortOrder: "desc",
      });

      setRecords(response.records);
      setPermissions(response.permissions);
      setPagination(response.pagination);
      setStatus("succeeded");
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Failed to load surgery records";
      setError(message);
      setStatus("failed");
    }
  }, [area, month, page, searchQuery, selectedFinancialYear, surgeryType]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const canUpdate = permissions.canUpdate && isAdmin;
  const showingFrom =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const showingTo = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );
  const paginationItems = buildPaginationItems(
    pagination.page,
    pagination.totalPages,
  );

  const handleRecordUpdated = (message: string) => {
    setSuccessMessage(message);
    void loadRecords();
  };

  const handleCopyRecord = (record: SurgeryRecordListItem) => {
    dispatch(setCopiedSalesEntry(fromSurgeryRecordToFormValues(record)));
    router.push("/admin/sales-entry");
  };

  const handleDownloadExport = async () => {
    setExportError(null);
    setIsExporting(true);

    try {
      await downloadSurgeryRecordsExportApi({
        financialYear: selectedFinancialYear,
        search: searchQuery,
        surgeryType,
        area,
        month,
      });
    } catch (downloadError) {
      setExportError(
        downloadError instanceof Error
          ? downloadError.message
          : "Failed to download surgery records",
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toast
        message={successMessage}
        variant="success"
        title="Success"
        onDismiss={() => setSuccessMessage(null)}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            {pagination.total.toLocaleString("en-IN")} records for{" "}
            {selectedFinancialYear}
            {month
              ? ` · ${monthOptions.find((option) => option.value === month)?.label ?? month}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadExport()}
            disabled={isExporting || status === "loading"}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-600" />
            ) : (
              <AppIcon name="actionExport" width={16} height={16} />
            )}
            {isExporting ? "Preparing Excel..." : "Download Excel"}
          </button>
          {!canUpdate ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
              <AppIcon name="navReports" width={16} height={16} />
              Read-only view
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
              <AppIcon name="navSurgeries" width={16} height={16} />
              Admin — click Edit on a row to update
            </div>
          )}
        </div>
      </div>

      {exportError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {exportError}
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.7fr))]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Search
            </span>
            <div className="relative">
              <AppIcon
                name="navReports"
                width={16}
                height={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Surgeon, hospital, area, manager..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Month
            </span>
            <select
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All months</option>
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Surgery type
            </span>
            <select
              value={surgeryType}
              onChange={(event) =>
                setSurgeryType(event.target.value as "" | "TKR" | "THR")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All types</option>
              <option value="TKR">TKR</option>
              <option value="THR">THR</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Area
            </span>
            <select
              value={area}
              onChange={(event) => setArea(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All areas</option>
              {areaOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {status === "failed" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-700">
            Failed to load surgery records
          </p>
          <p className="mt-1 text-sm text-rose-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadRecords()}
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {status === "loading" && records.length > 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600" />
              Updating records...
            </div>
          ) : null}

          <SurgeryRecordsTable
            records={records}
            canUpdate={canUpdate}
            isLoading={status === "loading"}
            onEditRecord={canUpdate ? setEditingRecord : undefined}
            onCopyRecord={canUpdate ? handleCopyRecord : undefined}
          />

          {pagination.totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-sm text-slate-500">
                Showing {showingFrom.toLocaleString("en-IN")}–
                {showingTo.toLocaleString("en-IN")} of{" "}
                {pagination.total.toLocaleString("en-IN")}
              </p>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || status === "loading"}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                {paginationItems.map((item, index) => {
                  if (item === "ellipsis") {
                    return (
                      <span
                        key={`ellipsis-${index}`}
                        className="px-1 text-xs text-slate-400"
                        aria-hidden
                      >
                        …
                      </span>
                    );
                  }

                  const isActive = item === pagination.page;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      disabled={status === "loading" || isActive}
                      aria-current={isActive ? "page" : undefined}
                      className={
                        isActive
                          ? "min-w-7 rounded-lg bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white"
                          : "min-w-7 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      }
                    >
                      {item}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(pagination.totalPages, current + 1),
                    )
                  }
                  disabled={
                    page >= pagination.totalPages || status === "loading"
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {masterData && editingRecord ? (
        <SurgeryRecordEditModal
          open={Boolean(editingRecord)}
          record={editingRecord}
          masterData={masterData}
          onClose={() => setEditingRecord(null)}
          onUpdated={handleRecordUpdated}
        />
      ) : null}
    </div>
  );
}
