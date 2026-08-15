"use client";

import { useEffect } from "react";
import { fetchMasterData } from "@/features/master-data/masterDataSlice";
import { setSelectedFinancialYear } from "@/features/surgery/surgerySlice";
import {
  getDefaultFinancialYearValue,
  isFinancialYearInMasterData,
} from "@/lib/master-data.utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function MasterDataLoader() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const userStatus = useAppSelector((state) => state.user.status);
  const { record, status } = useAppSelector((state) => state.masterData);
  const selectedFinancialYear = useAppSelector(
    (state) => state.surgery.selectedFinancialYear,
  );

  useEffect(() => {
    if (profile && status === "idle") {
      dispatch(fetchMasterData());
    }
  }, [dispatch, profile, status]);

  useEffect(() => {
    if (!record || !selectedFinancialYear) {
      return;
    }

    if (isFinancialYearInMasterData(record, selectedFinancialYear)) {
      return;
    }

    dispatch(setSelectedFinancialYear(getDefaultFinancialYearValue(record)));
  }, [dispatch, record]);

  if (userStatus === "loading" || userStatus === "idle") {
    return null;
  }

  return null;
}
