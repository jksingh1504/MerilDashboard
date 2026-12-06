import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { logoutUser } from "@/features/user/userSlice";
import type { SalesEntryFormValues } from "@/lib/validations/sales-entry.schema";

type SalesEntryState = {
  copiedEntry: SalesEntryFormValues | null;
};

const initialState: SalesEntryState = {
  copiedEntry: null,
};

const salesEntrySlice = createSlice({
  name: "salesEntry",
  initialState,
  reducers: {
    setCopiedSalesEntry(state, action: PayloadAction<SalesEntryFormValues>) {
      state.copiedEntry = action.payload;
    },
    clearCopiedSalesEntry(state) {
      state.copiedEntry = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.copiedEntry = null;
    });
  },
});

export const { setCopiedSalesEntry, clearCopiedSalesEntry } =
  salesEntrySlice.actions;
export default salesEntrySlice.reducer;
