"use client";

import type { SalesEntryFormValues } from "@/lib/validations/sales-entry.schema";
import { SalesEntryReviewPanel } from "@/components/sales/SalesEntryReviewPanel";

type SalesEntryReviewModalProps = {
  open: boolean;
  values: SalesEntryFormValues | null;
  isSubmitting?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function SalesEntryReviewModal({
  open,
  values,
  isSubmitting = false,
  error = null,
  onClose,
  onConfirm,
}: SalesEntryReviewModalProps) {
  if (!open || !values) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sales-entry-review-title"
        className="flex max-h-[min(90vh,720px)] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
            Review entry
          </p>
          <h3 id="sales-entry-review-title" className="mt-1 text-xl font-bold text-slate-900">
            Confirm sales entry
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Check the details below before saving to the database.
          </p>
        </div>

        <SalesEntryReviewPanel
          values={values}
          error={error}
          isSubmitting={isSubmitting}
          onBack={onClose}
          onConfirm={onConfirm}
        />
      </div>
    </div>
  );
}
