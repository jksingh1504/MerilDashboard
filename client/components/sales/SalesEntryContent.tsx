"use client";

import { useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { fetchMasterData } from "@/features/master-data/masterDataSlice";
import { createSalesEntryApi } from "@/features/sales/salesEntryApi";
import { clearCopiedSalesEntry } from "@/features/sales/salesEntrySlice";
import type { SalesEntryFormValues } from "@/lib/validations/sales-entry.schema";
import { toSalesEntryPayload } from "@/lib/validations/sales-entry.schema";
import { SalesEntryForm } from "@/components/sales/SalesEntryForm";
import { SalesEntryReviewModal } from "@/components/sales/SalesEntryReviewModal";
import { Toast } from "@/components/layout/Toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function SalesEntryContent() {
  const dispatch = useAppDispatch();
  const masterData = useAppSelector((state) => state.masterData.record);
  const loadStatus = useAppSelector((state) => state.masterData.status);
  const loadError = useAppSelector((state) => state.masterData.error);
  const copiedEntry = useAppSelector((state) => state.salesEntry.copiedEntry);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<SalesEntryFormValues | null>(
    null,
  );

  const handleReview = (values: SalesEntryFormValues) => {
    setSubmitError(null);
    setSuccessMessage(null);
    setPendingValues(values);
    setReviewOpen(true);
  };

  const handleCloseReview = () => {
    if (isSubmitting) {
      return;
    }

    setReviewOpen(false);
    setPendingValues(null);
    setSubmitError(null);
  };

  const handleConfirmSubmit = async () => {
    if (!pendingValues) {
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await createSalesEntryApi(toSalesEntryPayload(pendingValues));
      dispatch(clearCopiedSalesEntry());
      setSuccessMessage(response.message || "Sales entry saved successfully.");
      setReviewOpen(false);
      setPendingValues(null);
      setFormKey((current) => current + 1);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to save sales entry",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearCopied = () => {
    dispatch(clearCopiedSalesEntry());
    setPendingValues(null);
    setSubmitError(null);
    setFormKey((current) => current + 1);
  };

  if (loadStatus === "loading" && !masterData) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Loading form options...</p>
        </div>
      </div>
    );
  }

  if (loadStatus === "failed" || (!masterData && loadStatus !== "loading" && loadStatus !== "idle")) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <h2 className="text-lg font-bold text-rose-900">Failed to load form data</h2>
        <p className="mt-2 text-sm text-rose-700">
          {loadError ?? "Master data is unavailable."}
        </p>
        <button
          type="button"
          onClick={() => dispatch(fetchMasterData())}
          className="mt-5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!masterData) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Toast
        message={successMessage}
        variant="success"
        title="Success"
        onDismiss={() => setSuccessMessage(null)}
      />

      {submitError && !reviewOpen ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {submitError}
        </div>
      ) : null}

      {copiedEntry ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
          <div className="flex items-center gap-2">
            <AppIcon name="actionCopy" width={16} height={16} />
            <span>
              Prefilled from a copied surgery record. Review the sale date and
              details before submitting.
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearCopied}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
          >
            Clear copied data
          </button>
        </div>
      ) : null}

      <SalesEntryForm
        key={`${formKey}-${copiedEntry ? "copied" : "blank"}`}
        masterData={masterData}
        defaultValues={copiedEntry ?? undefined}
        isSubmitting={isSubmitting}
        onReview={handleReview}
      />

      <SalesEntryReviewModal
        open={reviewOpen}
        values={pendingValues}
        isSubmitting={isSubmitting}
        error={reviewOpen ? submitError : null}
        onClose={handleCloseReview}
        onConfirm={handleConfirmSubmit}
      />
    </div>
  );
}
