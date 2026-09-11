import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  deleteManagerSalesTargetApi,
  deleteSalesTargetApi,
  fetchAssistantSalesStatsApi,
  fetchDistributorSalesStatsApi,
  fetchFinancialYearStatsApi,
  fetchManagerSalesStatsApi,
  fetchSalesTargetsApi,
  upsertManagerSalesTargetApi,
  upsertSalesTargetApi,
} from "@/features/surgery/surgeryApi";
import type {
  FetchAssistantSalesStatsArgs,
  FetchDistributorSalesStatsArgs,
  FetchFinancialYearStatsArgs,
  FetchManagerSalesStatsArgs,
  AssistantSalesStats,
  DistributorSalesStats,
  FinancialYearStats,
  ManagerSalesStats,
  SalesAchievementTargets,
} from "@/features/surgery/surgery.types";
import { getCurrentFinancialYear } from "@/lib/financial-year";
import type { RequestStatus } from "@/features/user/userSlice";

type SurgeryState = {
  selectedFinancialYear: string;
  stats: FinancialYearStats | null;
  managerStats: ManagerSalesStats | null;
  distributorStats: DistributorSalesStats | null;
  assistantStats: AssistantSalesStats | null;
  status: RequestStatus;
  managerStatsStatus: RequestStatus;
  distributorStatsStatus: RequestStatus;
  assistantStatsStatus: RequestStatus;
  error: string | null;
  managerStatsError: string | null;
  distributorStatsError: string | null;
  assistantStatsError: string | null;
  salesAchievementTargets: SalesAchievementTargets;
  salesTargetsStatus: RequestStatus;
  salesTargetsError: string | null;
  salesTargetMutationStatus: RequestStatus;
  salesTargetMutationError: string | null;
  managerTargetMutationStatus: RequestStatus;
  managerTargetMutationError: string | null;
};

const initialState: SurgeryState = {
  selectedFinancialYear: getCurrentFinancialYear().value,
  stats: null,
  managerStats: null,
  distributorStats: null,
  assistantStats: null,
  status: "idle",
  managerStatsStatus: "idle",
  distributorStatsStatus: "idle",
  assistantStatsStatus: "idle",
  error: null,
  managerStatsError: null,
  distributorStatsError: null,
  assistantStatsError: null,
  salesAchievementTargets: {},
  salesTargetsStatus: "idle",
  salesTargetsError: null,
  salesTargetMutationStatus: "idle",
  salesTargetMutationError: null,
  managerTargetMutationStatus: "idle",
  managerTargetMutationError: null,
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

export const fetchDistributorSalesStats = createAsyncThunk(
  "surgery/fetchDistributorSalesStats",
  async (args: FetchDistributorSalesStatsArgs, { rejectWithValue }) => {
    try {
      return await fetchDistributorSalesStatsApi(args);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch distributor sales stats";
      return rejectWithValue(message);
    }
  },
);

export const fetchAssistantSalesStats = createAsyncThunk(
  "surgery/fetchAssistantSalesStats",
  async (args: FetchAssistantSalesStatsArgs, { rejectWithValue }) => {
    try {
      return await fetchAssistantSalesStatsApi(args);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch assistant sales stats";
      return rejectWithValue(message);
    }
  },
);

export const fetchSalesTargets = createAsyncThunk(
  "surgery/fetchSalesTargets",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchSalesTargetsApi();
      return response.targets;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch sales targets";
      return rejectWithValue(message);
    }
  },
);

export const saveSalesAchievementTarget = createAsyncThunk(
  "surgery/saveSalesAchievementTarget",
  async (
    payload: { financialYear: string; target: number },
    { rejectWithValue },
  ) => {
    try {
      const response = await upsertSalesTargetApi(payload);
      if (response.target === null) {
        return rejectWithValue("Failed to save sales target");
      }

      return {
        financialYear: response.financialYear,
        target: response.target,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save sales target";
      return rejectWithValue(message);
    }
  },
);

export const clearSalesAchievementTarget = createAsyncThunk(
  "surgery/clearSalesAchievementTarget",
  async (financialYear: string, { rejectWithValue }) => {
    try {
      await deleteSalesTargetApi(financialYear);
      return financialYear;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to reset sales target";
      return rejectWithValue(message);
    }
  },
);

function applyManagerTargetUpdate(
  managerStats: ManagerSalesStats | null,
  managerName: string,
  target: number | null,
) {
  if (!managerStats) {
    return managerStats;
  }

  return {
    ...managerStats,
    managerStats: managerStats.managerStats.map((manager) => {
      if (manager.managerName !== managerName) {
        return manager;
      }

      const achievementPercent =
        target && target > 0
          ? Math.round((manager.totalSales / target) * 100)
          : null;

      return {
        ...manager,
        target,
        achievementPercent,
      };
    }),
  };
}

export const saveManagerSalesTarget = createAsyncThunk(
  "surgery/saveManagerSalesTarget",
  async (
    payload: { financialYear: string; managerName: string; target: number },
    { rejectWithValue },
  ) => {
    try {
      const response = await upsertManagerSalesTargetApi(payload);
      return response;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to save manager sales target";
      return rejectWithValue(message);
    }
  },
);

export const clearManagerSalesTarget = createAsyncThunk(
  "surgery/clearManagerSalesTarget",
  async (
    payload: { financialYear: string; managerName: string },
    { rejectWithValue },
  ) => {
    try {
      await deleteManagerSalesTargetApi(payload);
      return payload;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to reset manager sales target";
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
      state.distributorStats = null;
      state.assistantStats = null;
      state.status = "idle";
      state.managerStatsStatus = "idle";
      state.distributorStatsStatus = "idle";
      state.assistantStatsStatus = "idle";
      state.error = null;
      state.managerStatsError = null;
      state.distributorStatsError = null;
      state.assistantStatsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFinancialYearStats.pending, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchFinancialYearStats.fulfilled, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.status = "succeeded";
        state.stats = action.payload;
      })
      .addCase(fetchFinancialYearStats.rejected, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(fetchManagerSalesStats.pending, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.managerStatsStatus = "loading";
        state.managerStatsError = null;
      })
      .addCase(fetchManagerSalesStats.fulfilled, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.managerStatsStatus = "succeeded";
        state.managerStats = action.payload;
      })
      .addCase(fetchManagerSalesStats.rejected, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.managerStatsStatus = "failed";
        state.managerStatsError = action.payload as string;
      })
      .addCase(fetchDistributorSalesStats.pending, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.distributorStatsStatus = "loading";
        state.distributorStatsError = null;
      })
      .addCase(fetchDistributorSalesStats.fulfilled, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.distributorStatsStatus = "succeeded";
        state.distributorStats = action.payload;
      })
      .addCase(fetchDistributorSalesStats.rejected, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.distributorStatsStatus = "failed";
        state.distributorStatsError = action.payload as string;
      })
      .addCase(fetchAssistantSalesStats.pending, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.assistantStatsStatus = "loading";
        state.assistantStatsError = null;
      })
      .addCase(fetchAssistantSalesStats.fulfilled, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.assistantStatsStatus = "succeeded";
        state.assistantStats = action.payload;
      })
      .addCase(fetchAssistantSalesStats.rejected, (state, action) => {
        if (action.meta.arg.financialYear !== state.selectedFinancialYear) {
          return;
        }

        state.assistantStatsStatus = "failed";
        state.assistantStatsError = action.payload as string;
      })
      .addCase(fetchSalesTargets.pending, (state) => {
        state.salesTargetsStatus = "loading";
        state.salesTargetsError = null;
      })
      .addCase(fetchSalesTargets.fulfilled, (state, action) => {
        state.salesTargetsStatus = "succeeded";
        state.salesAchievementTargets = action.payload;
      })
      .addCase(fetchSalesTargets.rejected, (state, action) => {
        state.salesTargetsStatus = "failed";
        state.salesTargetsError = action.payload as string;
      })
      .addCase(saveSalesAchievementTarget.pending, (state) => {
        state.salesTargetMutationStatus = "loading";
        state.salesTargetMutationError = null;
      })
      .addCase(saveSalesAchievementTarget.fulfilled, (state, action) => {
        state.salesTargetMutationStatus = "succeeded";
        state.salesAchievementTargets[action.payload.financialYear] =
          action.payload.target;
      })
      .addCase(saveSalesAchievementTarget.rejected, (state, action) => {
        state.salesTargetMutationStatus = "failed";
        state.salesTargetMutationError = action.payload as string;
      })
      .addCase(clearSalesAchievementTarget.pending, (state) => {
        state.salesTargetMutationStatus = "loading";
        state.salesTargetMutationError = null;
      })
      .addCase(clearSalesAchievementTarget.fulfilled, (state, action) => {
        state.salesTargetMutationStatus = "succeeded";
        delete state.salesAchievementTargets[action.payload];
      })
      .addCase(clearSalesAchievementTarget.rejected, (state, action) => {
        state.salesTargetMutationStatus = "failed";
        state.salesTargetMutationError = action.payload as string;
      })
      .addCase(saveManagerSalesTarget.pending, (state) => {
        state.managerTargetMutationStatus = "loading";
        state.managerTargetMutationError = null;
      })
      .addCase(saveManagerSalesTarget.fulfilled, (state, action) => {
        state.managerTargetMutationStatus = "succeeded";
        state.managerStats = applyManagerTargetUpdate(
          state.managerStats,
          action.payload.managerName,
          action.payload.target,
        );
      })
      .addCase(saveManagerSalesTarget.rejected, (state, action) => {
        state.managerTargetMutationStatus = "failed";
        state.managerTargetMutationError = action.payload as string;
      })
      .addCase(clearManagerSalesTarget.pending, (state) => {
        state.managerTargetMutationStatus = "loading";
        state.managerTargetMutationError = null;
      })
      .addCase(clearManagerSalesTarget.fulfilled, (state, action) => {
        state.managerTargetMutationStatus = "succeeded";
        state.managerStats = applyManagerTargetUpdate(
          state.managerStats,
          action.payload.managerName,
          null,
        );
      })
      .addCase(clearManagerSalesTarget.rejected, (state, action) => {
        state.managerTargetMutationStatus = "failed";
        state.managerTargetMutationError = action.payload as string;
      });
  },
});

export const { setSelectedFinancialYear, clearSurgeryStats } =
  surgerySlice.actions;
export default surgerySlice.reducer;
