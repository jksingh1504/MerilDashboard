import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { fetchFinancialYearStatsApi } from "@/features/surgery/surgeryApi";
import type {
  FetchFinancialYearStatsArgs,
  FinancialYearStats,
} from "@/features/surgery/surgery.types";
import { getCurrentFinancialYear } from "@/lib/financial-year";
import type { RequestStatus } from "@/features/user/userSlice";

type SurgeryState = {
  selectedFinancialYear: string;
  stats: FinancialYearStats | null;
  status: RequestStatus;
  error: string | null;
};

const initialState: SurgeryState = {
  selectedFinancialYear: getCurrentFinancialYear().value,
  stats: null,
  status: "idle",
  error: null,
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

const surgerySlice = createSlice({
  name: "surgery",
  initialState,
  reducers: {
    setSelectedFinancialYear(state, action: PayloadAction<string>) {
      state.selectedFinancialYear = action.payload;
    },
    clearSurgeryStats(state) {
      state.stats = null;
      state.status = "idle";
      state.error = null;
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
      });
  },
});

export const { setSelectedFinancialYear, clearSurgeryStats } =
  surgerySlice.actions;
export default surgerySlice.reducer;
