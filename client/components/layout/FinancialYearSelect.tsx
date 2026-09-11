"use client";

import { useEffect, useMemo } from "react";
import { AppIcon } from "@/components/AppIcon";
import {
  fetchFinancialYearStats,
  fetchManagerSalesStats,
  fetchDistributorSalesStats,
  fetchAssistantSalesStats,
  fetchSalesTargets,
  setSelectedFinancialYear,
} from "@/features/surgery/surgerySlice";
import { getFinancialYearOptionsFromMasterData } from "@/lib/master-data.utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function FinancialYearSelect() {
  const dispatch = useAppDispatch();
  const masterDataRecord = useAppSelector((state) => state.masterData.record);
  const masterDataStatus = useAppSelector((state) => state.masterData.status);
  const { selectedFinancialYear, status } = useAppSelector(
    (state) => state.surgery,
  );

  const options = useMemo(
    () => getFinancialYearOptionsFromMasterData(masterDataRecord),
    [masterDataRecord],
  );

  useEffect(() => {
    dispatch(fetchSalesTargets());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedFinancialYear) {
      return;
    }

    dispatch(
      fetchFinancialYearStats({ financialYear: selectedFinancialYear }),
    );
    dispatch(
      fetchManagerSalesStats({ financialYear: selectedFinancialYear }),
    );
    dispatch(
      fetchDistributorSalesStats({ financialYear: selectedFinancialYear }),
    );
    dispatch(
      fetchAssistantSalesStats({ financialYear: selectedFinancialYear }),
    );
  }, [dispatch, selectedFinancialYear]);

  const handleChange = (financialYear: string) => {
    dispatch(setSelectedFinancialYear(financialYear));
  };

  const isLoading =
    status === "loading" ||
    (masterDataStatus === "loading" && options.length === 0);

  return (
    <div className="relative">
      <label htmlFor="financial-year" className="sr-only">
        Financial Year
      </label>
      <AppIcon
        name="fyDropdown"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500"
        width={18}
        height={18}
      />
      <select
        id="financial-year"
        value={selectedFinancialYear}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isLoading}
        className="h-10 min-w-[132px] appearance-none rounded-full border border-indigo-200 bg-indigo-50 py-2 pl-10 pr-10 text-sm font-medium text-indigo-700 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <AppIcon
        name="fyChevron"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500"
        width={18}
        height={18}
      />
    </div>
  );
}
