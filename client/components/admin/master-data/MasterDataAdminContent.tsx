"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  MasterDataCategoryId,
  MasterDataDocument,
  MasterDataEntryValue,
  MasterDataFinancialYear,
  MasterDataPendingChange,
  MasterDataProductSlot,
  MasterDataWizardStep,
} from "@/lib/master-data.types";
import {
  requestMasterDataChangeOtpApi,
} from "@/features/master-data/masterDataApi";
import {
  fetchMasterData,
  setMasterDataRecord,
} from "@/features/master-data/masterDataSlice";
import {
  MASTER_DATA_CATEGORIES,
  formatEntryValue,
  getCategoryById,
  getCategoryEntries,
} from "@/components/admin/master-data/masterData.constants";
import { MasterDataEditModal } from "@/components/admin/master-data/MasterDataEditModal";
import { MasterDataEntryValueDisplay } from "@/components/admin/master-data/MasterDataEntryValueDisplay";
import { MasterDataProductViewModal } from "@/components/admin/master-data/MasterDataProductViewModal";
import { MasterDataReviewPanel } from "@/components/admin/master-data/MasterDataReviewPanel";
import { MasterDataOtpStep } from "@/components/admin/master-data/MasterDataOtpStep";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { isFutureFinancialYear } from "@/lib/financial-year";
import {
  isMasterDataFinancialYear,
  isMasterDataProductSlot,
} from "@/lib/master-data.types";

export function MasterDataAdminContent() {
  const dispatch = useAppDispatch();
  const masterData = useAppSelector((state) => state.masterData.record);
  const loadStatus = useAppSelector((state) => state.masterData.status);
  const loadError = useAppSelector((state) => state.masterData.error);
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<MasterDataCategoryId>("surgeons");
  const [searchQuery, setSearchQuery] = useState("");
  const [wizardStep, setWizardStep] = useState<MasterDataWizardStep>("browse");
  const [pendingChange, setPendingChange] = useState<MasterDataPendingChange | null>(
    null,
  );
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [viewProductSlot, setViewProductSlot] = useState<MasterDataProductSlot | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedCategory = getCategoryById(selectedCategoryId);
  const isProductCategory = selectedCategory?.kind === "productSlot";
  const isFinancialYearCategory = selectedCategoryId === "financialYears";
  const showActionsColumn = isProductCategory || isFinancialYearCategory;
  const categoryEntries = useMemo(() => {
    if (!masterData) {
      return [];
    }

    return getCategoryEntries(masterData, selectedCategoryId);
  }, [masterData, selectedCategoryId]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return categoryEntries;
    }

    return categoryEntries.filter((entry) =>
      formatEntryValue(entry).toLowerCase().includes(query),
    );
  }, [categoryEntries, searchQuery]);

  useEffect(() => {
    if (loadStatus === "idle") {
      dispatch(fetchMasterData());
    }
  }, [dispatch, loadStatus]);

  const openAddModal = () => {
    setAddModalOpen(true);
  };

  const handleAddSubmit = (value: MasterDataEntryValue) => {
    setPendingChange({
      categoryId: selectedCategoryId,
      mode: "create",
      next: value,
    });
    setAddModalOpen(false);
    setWizardStep("review");
  };

  const handleDeleteFinancialYear = (value: MasterDataFinancialYear) => {
    setPendingChange({
      categoryId: "financialYears",
      mode: "delete",
      next: value,
    });
    setWizardStep("review");
  };

  const handleConfirmReview = async () => {
    if (!pendingChange) {
      return;
    }

    setIsRequestingOtp(true);

    try {
      const response = await requestMasterDataChangeOtpApi({
        categoryId: pendingChange.categoryId,
        mode: pendingChange.mode,
        next: pendingChange.next,
      });

      setOtpExpiresAt(Date.now() + response.expiresInSeconds * 1000);
      setWizardStep("otp");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code",
      );
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleOtpVerified = (record: MasterDataDocument) => {
    dispatch(setMasterDataRecord(record));
    setWizardStep("success");
    setOtpExpiresAt(null);
  };

  const resetWizard = () => {
    setPendingChange(null);
    setWizardStep("browse");
    setAddModalOpen(false);
    setOtpExpiresAt(null);
  };

  useEffect(() => {
    setSearchQuery("");
    setViewProductSlot(null);
  }, [selectedCategoryId]);

  if (loadStatus === "loading" && !masterData) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Loading master data...</p>
        </div>
      </div>
    );
  }

  if (loadStatus === "failed" || (!masterData && loadStatus !== "loading" && loadStatus !== "idle")) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <h2 className="text-lg font-bold text-rose-900">Failed to load master data</h2>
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

  if (wizardStep === "review" && pendingChange && selectedCategory) {
    return (
      <MasterDataReviewPanel
        category={selectedCategory}
        change={pendingChange}
        isSubmitting={isRequestingOtp}
        error={actionError}
        onBack={() => {
          setWizardStep("browse");
          setActionError(null);
        }}
        onConfirm={handleConfirmReview}
      />
    );
  }

  if (wizardStep === "otp" && pendingChange && selectedCategory && otpExpiresAt) {
    return (
      <MasterDataOtpStep
        category={selectedCategory}
        change={pendingChange}
        expiresAt={otpExpiresAt}
        onBack={() => setWizardStep("review")}
        onVerified={handleOtpVerified}
        onExpiresAtChange={setOtpExpiresAt}
      />
    );
  }

  if (wizardStep === "success" && pendingChange && selectedCategory) {
    const isDelete = pendingChange.mode === "delete";

    return (
      <div
        className={
          isDelete
            ? "rounded-2xl border border-rose-200 bg-rose-50 p-8"
            : "rounded-2xl border border-emerald-200 bg-emerald-50 p-8"
        }
      >
        <h2
          className={
            isDelete
              ? "text-xl font-bold text-rose-900"
              : "text-xl font-bold text-emerald-900"
          }
        >
          {isDelete ? "Entry deleted" : "Entry added"}
        </h2>
        <p
          className={
            isDelete
              ? "mt-2 text-sm text-rose-800"
              : "mt-2 text-sm text-emerald-800"
          }
        >
          {isDelete ? (
            <>
              <span className="font-semibold">{selectedCategory.label}</span> entry
              has been removed from the database.
            </>
          ) : (
            <>
              New <span className="font-semibold">{selectedCategory.label}</span>{" "}
              entry has been saved to the database.
            </>
          )}
        </p>
        <div
          className={
            isDelete
              ? "mt-4 rounded-xl border border-rose-200 bg-white p-4 text-sm text-slate-700"
              : "mt-4 rounded-xl border border-emerald-200 bg-white p-4 text-sm text-slate-700"
          }
        >
          <MasterDataEntryValueDisplay value={pendingChange.next} />
        </div>
        <button
          type="button"
          onClick={resetWizard}
          className={
            isDelete
              ? "mt-6 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
              : "mt-6 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          }
        >
          Back to master data
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Data category
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Choose what you want to add
          </p>
          <div className="mt-4 space-y-1">
            {MASTER_DATA_CATEGORIES.map((category) => {
              const isActive = category.id === selectedCategoryId;
              const count = getCategoryEntries(masterData, category.id).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(category.id)}
                  className={
                    isActive
                      ? "flex w-full items-center justify-between rounded-xl bg-indigo-50 px-3 py-2.5 text-left text-sm font-medium text-indigo-700"
                      : "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  }
                >
                  <span>{category.label}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {selectedCategory?.label}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {selectedCategory?.description}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              disabled={selectedCategory?.allowCreate === false}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add{" "}
              {selectedCategory?.kind === "productSlot"
                ? "entries"
                : selectedCategory?.label.slice(0, -1) || "entry"}
            </button>
          </div>

          <div className="mt-5">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search ${selectedCategory?.label.toLowerCase()}...`}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="mt-5 max-h-[460px] overflow-y-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    #
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Value
                  </th>
                  {showActionsColumn ? (
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">
                      Actions
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredEntries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={showActionsColumn ? 3 : 2}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      No entries found.
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry, index) => (
                    <tr key={`${selectedCategoryId}-${index}`}>
                      <td className="px-4 py-3 text-slate-400">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        <MasterDataEntryValueDisplay value={entry} />
                      </td>
                      {isProductCategory && isMasterDataProductSlot(entry) ? (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setViewProductSlot(entry)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            View
                          </button>
                        </td>
                      ) : null}
                      {isFinancialYearCategory && isMasterDataFinancialYear(entry) ? (
                        <td className="px-4 py-3 text-right">
                          {isFutureFinancialYear(entry.code) ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteFinancialYear(entry)}
                              className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                            >
                              Delete
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {selectedCategory ? (
        <MasterDataEditModal
          open={addModalOpen}
          category={selectedCategory}
          onClose={() => setAddModalOpen(false)}
          onSubmit={handleAddSubmit}
        />
      ) : null}

      <MasterDataProductViewModal
        open={viewProductSlot !== null}
        slot={viewProductSlot}
        onClose={() => setViewProductSlot(null)}
      />
    </>
  );
}
