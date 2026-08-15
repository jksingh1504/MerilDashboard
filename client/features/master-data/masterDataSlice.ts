import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { logoutUser } from "@/features/user/userSlice";
import {
  fetchMasterDataApi,
  normalizeMasterDataRecord,
} from "@/features/master-data/masterDataApi";
import type { MasterDataDocument } from "@/lib/master-data.types";
import type { RequestStatus } from "@/features/user/userSlice";

type MasterDataState = {
  record: MasterDataDocument | null;
  status: RequestStatus;
  error: string | null;
};

const initialState: MasterDataState = {
  record: null,
  status: "idle",
  error: null,
};

export const fetchMasterData = createAsyncThunk(
  "masterData/fetchMasterData",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchMasterDataApi();
      return response.record;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch master data";
      return rejectWithValue(message);
    }
  },
);

const masterDataSlice = createSlice({
  name: "masterData",
  initialState,
  reducers: {
    setMasterDataRecord(state, action: PayloadAction<MasterDataDocument>) {
      state.record = normalizeMasterDataRecord(action.payload);
      state.status = "succeeded";
      state.error = null;
    },
    clearMasterData(state) {
      state.record = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMasterData.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchMasterData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.record = action.payload;
      })
      .addCase(fetchMasterData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.record = null;
        state.status = "idle";
        state.error = null;
      });
  },
});

export const { setMasterDataRecord, clearMasterData } = masterDataSlice.actions;
export default masterDataSlice.reducer;
