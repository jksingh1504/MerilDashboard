"use client";

import { useEffect, useMemo, useState } from "react";
import { SalesEntryForm } from "@/components/sales/SalesEntryForm";
import { SalesEntryReviewPanel } from "@/components/sales/SalesEntryReviewPanel";
import { updateSurgeryRecordApi } from "@/features/surgery/surgeryRecordsApi";
import type { MasterDataDocument } from "@/lib/master-data.types";
import type { SurgeryRecordListItem } from "@/lib/surgery-records.types";
import {
  fromSurgeryRecordToFormValues,
  toSalesEntryPayload,
  type SalesEntryFormValues,
} from "@/lib/validations/sales-entry.schema";

type EditStep = "form" | "review";

type SurgeryRecordEditModalProps = {
  open: boolean;
  record: SurgeryRecordListItem | null;
  masterData: MasterDataDocument;
  onClose: () => void;
  onUpdated: (message: string) => void;
};

export function SurgeryRecordEditModal({
  open,
  record,
  masterData,
  onClose,
  onUpdated,
}: SurgeryRecordEditModalProps) {
  const [step, setStep] = useState<EditStep>("form");
  const [pendingValues, setPendingValues] = useState<SalesEntryFormValues | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const initialValues = useMemo(
    () => (record ? fromSurgeryRecordToFormValues(record) : null),
    [record],
  );

  useEffect(() => {
    if (open) {
      setStep("form");
      setPendingValues(null);
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [open, record?.id]);

  if (!open || !record || !initialValues) {
    return null;
  }

  const handleReview = (values: SalesEntryFormValues) => {
    setSubmitError(null);
    setPendingValues(values);
    setStep("review");
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }

    onClose();
  };

  const handleBackToForm = () => {
    if (isSubmitting) {
      return;
    }

    setSubmitError(null);
    setStep("form");
  };

  const handleConfirmSubmit = async () => {
    if (!pendingValues) {
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await updateSurgeryRecordApi(
        record.id,
        toSalesEntryPayload(pendingValues),
      );
      onUpdated(
        response.message ?? "Surgery record updated successfully.",
      );
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to update surgery record",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="surgery-record-edit-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl"
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
            {step === "form" ? "Edit record" : "Review changes"}
          </p>
          <h3
            id="surgery-record-edit-title"
            className="mt-1 text-xl font-bold text-slate-900"
          >
            {step === "form" ? "Update surgery record" : "Confirm updated record"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {step === "form"
              ? "Update the fields below, then review before saving."
              : "Check the updated details before saving to the database."}
          </p>
        </div>

        {step === "form" ? (
          <SalesEntryForm
            key={record.id}
            masterData={masterData}
            defaultValues={initialValues}
            variant="embedded"
            isSubmitting={isSubmitting}
            submitLabel="Review changes"
            resetLabel="Reset changes"
            showReset
            onCancel={handleClose}
            onReview={handleReview}
          />
        ) : pendingValues ? (
          <SalesEntryReviewPanel
            values={pendingValues}
            error={submitError}
            isSubmitting={isSubmitting}
            backLabel="Back to edit"
            confirmLabel="Confirm & save"
            onBack={handleBackToForm}
            onConfirm={handleConfirmSubmit}
          />
        ) : null}
      </div>
    </div>
  );
}
