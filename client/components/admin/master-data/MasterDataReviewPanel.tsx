"use client";

import type {
  MasterDataCategory,
  MasterDataEntryValue,
  MasterDataPendingChange,
} from "@/lib/master-data.types";
import { isMasterDataProductSlot } from "@/lib/master-data.types";
import { MasterDataEntryValueDisplay } from "@/components/admin/master-data/MasterDataEntryValueDisplay";

type MasterDataReviewPanelProps = {
  category: MasterDataCategory;
  change: MasterDataPendingChange;
  isSubmitting?: boolean;
  error?: string | null;
  onBack: () => void;
  onConfirm: () => void;
};

function ProductEntriesList({ entries }: { entries: { value: string }[] }) {
  if (entries.length === 0) {
    return <p className="text-sm text-slate-500">—</p>;
  }

  return (
    <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white/70 px-4 py-3">
      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-800 marker:font-medium marker:text-slate-500">
        {entries.map((entry, index) => (
          <li key={`${entry.value}-${index}`} className="pl-1">
            {entry.value}
          </li>
        ))}
      </ol>
    </div>
  );
}

function renderValueDetails(value: MasterDataEntryValue) {
  if (typeof value === "string") {
    return [{ label: "Value", value }];
  }

  if ("code" in value) {
    return [
      { label: "FY code", value: value.code },
      { label: "Label", value: value.label },
    ];
  }

  if ("slot" in value) {
    return [{ label: "Slot", value: value.slot }];
  }

  return [
    { label: "Area", value: value.name },
    { label: "Location", value: value.location || "—" },
  ];
}

export function MasterDataReviewPanel({
  category,
  change,
  isSubmitting = false,
  error = null,
  onBack,
  onConfirm,
}: MasterDataReviewPanelProps) {
  const isDelete = change.mode === "delete";
  const details = renderValueDetails(change.next);
  const productSlotChange = isMasterDataProductSlot(change.next)
    ? change.next
    : null;
  const isProductSlot =
    category.kind === "productSlot" && productSlotChange !== null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
            Step 2 · Review {isDelete ? "deletion" : "new entry"}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            {isDelete ? "Confirm deletion" : "Confirm new entry"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isDelete
              ? `Review the financial year to remove before email verification.`
              : `Review the new ${category.label.toLowerCase()} entry before email verification.`}
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {category.label}
        </span>
      </div>

      <div
        className={
          isDelete
            ? "mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5"
            : "mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        }
      >
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          {isDelete ? "Entry to delete" : "New entry"}
        </h3>
        <p className="mt-2 text-lg font-semibold text-slate-900">
          <MasterDataEntryValueDisplay value={change.next} />
        </p>
        <dl className="mt-4 space-y-2">
          {details.map((detail) => (
            <div key={detail.label} className="grid grid-cols-[120px_1fr] gap-2 text-sm">
              <dt className="font-medium text-slate-500">{detail.label}</dt>
              <dd className="text-slate-800">{detail.value}</dd>
            </div>
          ))}
        </dl>
        {productSlotChange ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-500">New entries</p>
            <ProductEntriesList entries={productSlotChange.entries} />
          </div>
        ) : null}
      </div>

      <p
        className={
          isDelete
            ? "mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            : "mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
        }
      >
        {isDelete
          ? "This future financial year will be removed from master data. Current and past FY entries cannot be deleted."
          : isProductSlot
            ? "Existing product values will not be changed. These new entries will be appended to the selected slot."
            : `Existing entries cannot be edited. This will add a new ${
                category.label.slice(0, -1).toLowerCase() || "entry"
              } to master data.`}
      </p>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          className={
            isDelete
              ? "rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              : "rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          }
        >
          {isSubmitting
            ? "Sending code..."
            : isDelete
              ? "Confirm delete & continue to 2FA"
              : "Confirm & continue to 2FA"}
        </button>
      </div>
    </div>
  );
}
