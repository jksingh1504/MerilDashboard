"use client";

import { useEffect } from "react";
import { AppIcon } from "@/components/AppIcon";
import {
  fetchFinancialYearStats,
  fetchManagerSalesStats,
  fetchSalesTargets,
  setSelectedFinancialYear,
} from "@/features/surgery/surgerySlice";
import { getFinancialYearOptions } from "@/lib/financial-year";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function FinancialYearSelect() {
  const dispatch = useAppDispatch();
  const options = getFinancialYearOptions();
  const { selectedFinancialYear, status } = useAppSelector(
    (state) => state.surgery,
  );

  useEffect(() => {
    dispatch(fetchSalesTargets());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchFinancialYearStats({ financialYear: selectedFinancialYear }),
    );
    dispatch(
      fetchManagerSalesStats({ financialYear: selectedFinancialYear }),
    );
  }, [dispatch, selectedFinancialYear]);

  const handleChange = (financialYear: string) => {
    dispatch(setSelectedFinancialYear(financialYear));
  };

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
        disabled={status === "loading"}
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
