import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  fetchFinancialYearStatsApi,
  fetchManagerSalesStatsApi,
} from "@/features/surgery/surgeryApi";
import {
  readSalesAchievementTargets,
  writeSalesAchievementTarget,
  removeSalesAchievementTarget,
  type SalesAchievementTargets,
} from "@/features/surgery/salesAchievement.storage";
import type {
  FetchFinancialYearStatsArgs,
  FetchManagerSalesStatsArgs,
  FinancialYearStats,
  ManagerSalesStats,
} from "@/features/surgery/surgery.types";
import { getCurrentFinancialYear } from "@/lib/financial-year";
import type { RequestStatus } from "@/features/user/userSlice";

type SurgeryState = {
  selectedFinancialYear: string;
  stats: FinancialYearStats | null;
  managerStats: ManagerSalesStats | null;
  status: RequestStatus;
  managerStatsStatus: RequestStatus;
  error: string | null;
  managerStatsError: string | null;
  salesAchievementTargets: SalesAchievementTargets;
};

const initialState: SurgeryState = {
  selectedFinancialYear: getCurrentFinancialYear().value,
  stats: null,
  managerStats: null,
  status: "idle",
  managerStatsStatus: "idle",
  error: null,
  managerStatsError: null,
  salesAchievementTargets: {},
};

export const fetchFinancialYearStats = createAsyncThunk(
  "surgery/fetchFinancialYearStats",
  async (args: FetchFinancialYearStatsArgs, { rejectWithValue }) => {
    try {
      return await fetchFinancialYearStatsApi(args);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch financial year stats";
      return rejectWithValue(message);
    }
  },
);

export const fetchManagerSalesStats = createAsyncThunk(
  "surgery/fetchManagerSalesStats",
  async (args: FetchManagerSalesStatsArgs, { rejectWithValue }) => {
    try {
      return await fetchManagerSalesStatsApi(args);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch manager sales stats";
      return rejectWithValue(message);
    }
  },
);

const surgerySlice = createSlice({
  name: "surgery",
  initialState,
  reducers: {
    setSelectedFinancialYear(state, action: PayloadAction<string>) {
      state.selectedFinancialYear = action.payload;
    },
    clearSurgeryStats(state) {
      state.stats = null;
      state.managerStats = null;
      state.status = "idle";
      state.managerStatsStatus = "idle";
      state.error = null;
      state.managerStatsError = null;
    },
    hydrateSalesAchievementTargets(
      state,
      action: PayloadAction<SalesAchievementTargets>,
    ) {
      state.salesAchievementTargets = action.payload;
    },
    setSalesAchievementTarget(
      state,
      action: PayloadAction<{ financialYear: string; target: number }>,
    ) {
      const { financialYear, target } = action.payload;
      state.salesAchievementTargets = writeSalesAchievementTarget(
        financialYear,
        target,
      );
    },
    clearSalesAchievementTarget(state, action: PayloadAction<string>) {
      state.salesAchievementTargets = removeSalesAchievementTarget(
        action.payload,
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFinancialYearStats.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchFinancialYearStats.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.stats = action.payload;
        state.selectedFinancialYear = action.payload.financialYear;
      })
      .addCase(fetchFinancialYearStats.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(fetchManagerSalesStats.pending, (state) => {
        state.managerStatsStatus = "loading";
        state.managerStatsError = null;
      })
      .addCase(fetchManagerSalesStats.fulfilled, (state, action) => {
        state.managerStatsStatus = "succeeded";
        state.managerStats = action.payload;
      })
      .addCase(fetchManagerSalesStats.rejected, (state, action) => {
        state.managerStatsStatus = "failed";
        state.managerStatsError = action.payload as string;
      });
  },
});

export const {
  setSelectedFinancialYear,
  clearSurgeryStats,
  hydrateSalesAchievementTargets,
  setSalesAchievementTarget,
  clearSalesAchievementTarget,
} = surgerySlice.actions;
export default surgerySlice.reducer;
