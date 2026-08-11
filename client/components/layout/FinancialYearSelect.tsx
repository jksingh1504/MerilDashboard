"use client";

import { useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import {
  getCurrentFinancialYear,
  getFinancialYearOptions,
} from "@/lib/financial-year";

export function FinancialYearSelect() {
  const options = getFinancialYearOptions();
  const [selectedFy, setSelectedFy] = useState(
    getCurrentFinancialYear().value,
  );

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
        value={selectedFy}
        onChange={(event) => setSelectedFy(event.target.value)}
        className="h-10 min-w-[132px] appearance-none rounded-full border border-indigo-200 bg-indigo-50 py-2 pl-10 pr-10 text-sm font-medium text-indigo-700 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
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
