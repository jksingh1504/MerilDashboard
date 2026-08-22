"use client";

import {
  PRODUCT_FIELD_NAMES,
  type SalesEntryFormValues,
} from "@/lib/validations/sales-entry.schema";

type SalesEntryReviewPanelProps = {
  values: SalesEntryFormValues;
  error?: string | null;
  isSubmitting?: boolean;
  backLabel?: string;
  confirmLabel?: string;
  onBack: () => void;
  onConfirm: () => void;
};

function formatDisplayValue(value: string | undefined) {
  const text = value?.trim();
  return text ? text : "—";
}

function formatSaleDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return value;
  }

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-slate-100 py-2.5 text-sm last:border-b-0">
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}

export function SalesEntryReviewPanel({
  values,
  error = null,
  isSubmitting = false,
  backLabel = "Back to edit",
  confirmLabel = "Confirm & submit",
  onBack,
  onConfirm,
}: SalesEntryReviewPanelProps) {
  const selectedProducts = PRODUCT_FIELD_NAMES.map((fieldName, index) => ({
    label: `Product ${index + 1}`,
    values: (values[fieldName] ?? []).map((value) => value.trim()).filter(Boolean),
  })).filter((product) => product.values.length > 0);

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-1">
          <dl>
            <ReviewRow label="Sale date" value={formatSaleDate(values.surgeryDate)} />
            <ReviewRow label="Sale type" value={values.surgeryType} />
            <ReviewRow label="Area" value={formatDisplayValue(values.area)} />
            <ReviewRow label="Surgeon" value={formatDisplayValue(values.surgeon)} />
            <ReviewRow label="Hospital" value={formatDisplayValue(values.hospital)} />
            <ReviewRow label="Assisted by" value={formatDisplayValue(values.assistedBy)} />
            <ReviewRow label="Distributor" value={formatDisplayValue(values.distributor)} />
            <ReviewRow label="Manager" value={formatDisplayValue(values.manager)} />
            <ReviewRow label="Brand" value={formatDisplayValue(values.brand)} />
          </dl>
        </div>

        <div className="mt-4">
          <h4 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Products
          </h4>
          {selectedProducts.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No products selected.</p>
          ) : (
            <div className="mt-2 space-y-3">
              {selectedProducts.map((product) => (
                <div
                  key={product.label}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <p className="text-sm font-semibold text-slate-800">
                    {product.label}
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      ({product.values.length}{" "}
                      {product.values.length === 1 ? "item" : "items"})
                    </span>
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {product.values.map((value) => (
                      <li key={value}>{value}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {error ? (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {backLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : confirmLabel}
        </button>
      </div>
    </>
  );
}
