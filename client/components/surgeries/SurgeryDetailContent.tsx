"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { Toast } from "@/components/layout/Toast";
import { SurgeryRecordEditModal } from "@/components/surgeries/SurgeryRecordEditModal";
import { setCopiedSalesEntry } from "@/features/sales/salesEntrySlice";
import { fetchSurgeryRecordByIdApi } from "@/features/surgery/surgeryRecordsApi";
import { isAdminUser } from "@/lib/auth.utils";
import type { SurgeryRecordListItem } from "@/lib/surgery-records.types";
import {
  formatDisplayValue,
  formatSurgeryRecordDate,
} from "@/lib/surgery-records.utils";
import { fromSurgeryRecordToFormValues } from "@/lib/validations/sales-entry.schema";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type SurgeryDetailContentProps = {
  recordId: string;
};

type LoadState = "loading" | "succeeded" | "failed";

function DetailField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: keyof typeof import("@/config/icons.json");
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <AppIcon name={icon} width={20} height={20} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function SurgeryTypeHeroBadge({ value }: { value: "TKR" | "THR" }) {
  const isTkr = value === "TKR";

  return (
    <span
      className={
        isTkr
          ? "inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-bold text-white backdrop-blur-sm"
          : "inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-bold text-white backdrop-blur-sm"
      }
    >
      <AppIcon name={isTkr ? "statTkr" : "statThr"} width={18} height={18} />
      {value} Surgery
    </span>
  );
}

function ProductsSection({ products }: { products: SurgeryRecordListItem["products"] }) {
  const filledSlots = products.filter((slot) => slot.entries.length > 0);

  if (filledSlots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
        <AppIcon name="tableRecords" width={28} height={28} className="mx-auto text-slate-300" />
        <p className="mt-3 text-sm font-medium text-slate-600">No products recorded</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {filledSlots.map((slot) => (
        <article
          key={slot.slot}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">{slot.slot}</h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {slot.entries.length} {slot.entries.length === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {slot.entries.map((entry) => (
              <li
                key={entry.value}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {entry.value}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function SurgeryDetailContent({ recordId }: SurgeryDetailContentProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const masterData = useAppSelector((state) => state.masterData.record);
  const isAdmin = isAdminUser(profile);

  const [record, setRecord] = useState<SurgeryRecordListItem | null>(null);
  const [canUpdate, setCanUpdate] = useState(false);
  const [status, setStatus] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const loadRecord = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setStatus("loading");
    }
    setError(null);

    try {
      const response = await fetchSurgeryRecordByIdApi(recordId);
      setRecord(response.record);
      setCanUpdate(response.permissions.canUpdate && isAdmin);
      setStatus("succeeded");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load surgery record",
      );
      setStatus("failed");
    }
  }, [recordId, isAdmin]);

  useEffect(() => {
    void loadRecord();
  }, [loadRecord]);

  const handleRecordUpdated = (message: string) => {
    setSuccessMessage(message);
    void loadRecord({ silent: true });
  };

  const handleCopyRecord = () => {
    if (!record) {
      return;
    }

    dispatch(setCopiedSalesEntry(fromSurgeryRecordToFormValues(record)));
    router.push("/admin/sales-entry");
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Loading surgery record...</p>
        </div>
      </div>
    );
  }

  if (status === "failed" || !record) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <AppIcon name="toastError" width={32} height={32} className="mx-auto text-rose-500" />
        <h2 className="mt-4 text-lg font-bold text-rose-900">
          Unable to load record
        </h2>
        <p className="mt-2 text-sm text-rose-700">{error ?? "Record not found."}</p>
        <Link
          href="/surgeries"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          <AppIcon name="actionBack" width={16} height={16} />
          Back to surgeries
        </Link>
      </div>
    );
  }

  const surgeonLabel = formatDisplayValue(record.surgeon);
  const hospitalLabel = formatDisplayValue(record.hospital);
  const formattedDate = formatSurgeryRecordDate(record.surgeryDate);

  return (
    <div className="space-y-6">
      <Toast
        message={successMessage}
        variant="success"
        title="Success"
        onDismiss={() => setSuccessMessage(null)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/surgeries"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
        >
          <AppIcon name="actionBack" width={16} height={16} />
          Back to surgeries
        </Link>
        {canUpdate ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRecord}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
            >
              <AppIcon name="actionCopy" width={16} height={16} />
              Copy to sales entry
            </button>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
            >
              <AppIcon name="navReports" width={16} height={16} />
              Edit this entry
            </button>
          </div>
        ) : null}
      </div>

      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <SurgeryTypeHeroBadge value={record.surgeryType} />
            <h2 className="mt-4 text-3xl font-bold tracking-tight">{formattedDate}</h2>
            <p className="mt-2 text-sm text-indigo-100">
              {surgeonLabel !== "—" ? surgeonLabel : "Surgeon not specified"}
              {hospitalLabel !== "—" ? ` · ${hospitalLabel}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {record.financialYear ? (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                {record.financialYear}
              </span>
            ) : null}
            {record.quarter ? (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                {record.quarter}
              </span>
            ) : null}
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {formatDisplayValue(record.area)}
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Clinical details
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailField label="Surgeon" value={surgeonLabel} icon="navDoctors" />
            <DetailField label="Hospital" value={hospitalLabel} icon="navSurgeries" />
            <DetailField label="Assisted by" value={formatDisplayValue(record.assistedBy)} icon="userProfile" />
            <DetailField label="Surgery type" value={record.surgeryType} icon={record.surgeryType === "TKR" ? "statTkr" : "statThr"} />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Commercial details
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailField label="Area" value={formatDisplayValue(record.area)} icon="navHeatmap" />
            <DetailField label="Manager" value={formatDisplayValue(record.manager)} icon="userRole" />
            <DetailField label="Distributor" value={formatDisplayValue(record.distributor)} icon="actionExport" />
            <DetailField label="Brand" value={formatDisplayValue(record.brand)} icon="badgeTkr" />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <AppIcon name="tableRecords" width={18} height={18} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Products used</h3>
            <p className="text-sm text-slate-500">
              All product slots filled for this surgery
            </p>
          </div>
        </div>
        <ProductsSection products={record.products} />
      </section>

      {masterData && record ? (
        <SurgeryRecordEditModal
          open={editOpen}
          record={record}
          masterData={masterData}
          onClose={() => setEditOpen(false)}
          onUpdated={handleRecordUpdated}
        />
      ) : null}
    </div>
  );
}
