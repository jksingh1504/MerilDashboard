"use client";

import { AppIcon } from "@/components/AppIcon";
import { TopDoctorsBarChart } from "@/components/doctors/TopDoctorsBarChart";
import { fetchFinancialYearStats } from "@/features/surgery/surgerySlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function DoctorsContent() {
  const dispatch = useAppDispatch();
  const { stats, status, error, selectedFinancialYear } = useAppSelector(
    (state) => state.surgery,
  );

  if (status === "loading" && !stats) {
    return <DoctorsSkeleton />;
  }

  if (status === "failed" && !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">
          Failed to load doctor data
        </p>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() =>
            dispatch(
              fetchFinancialYearStats({ financialYear: selectedFinancialYear }),
            )
          }
          className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return <DoctorsSkeleton />;
  }

  const periodLabel =
    stats.period.from && stats.period.to
      ? `${stats.period.from} to ${stats.period.to}`
      : selectedFinancialYear;

  return (
    <div className="space-y-6">
      {status === "loading" ? (
        <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600" />
          Updating {selectedFinancialYear} data...
        </div>
      ) : null}

      <TopDoctorsBarChart
        doctors={stats.doctorStats}
        financialYear={stats.financialYear}
        periodLabel={periodLabel}
      />
    </div>
  );
}

function DoctorsSkeleton() {
  return (
    <div className="flex h-[620px] animate-pulse items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 text-slate-400">
        <AppIcon name="navDoctors" width={24} height={24} />
        <span className="text-sm">Loading doctor chart...</span>
      </div>
    </div>
  );
}
