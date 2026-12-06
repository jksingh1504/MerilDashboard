import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import masterDataReducer from "@/features/master-data/masterDataSlice";
import salesEntryReducer from "@/features/sales/salesEntrySlice";
import userReducer from "@/features/user/userSlice";
import surgeryReducer from "@/features/surgery/surgerySlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  masterData: masterDataReducer,
  salesEntry: salesEntryReducer,
  surgery: surgeryReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
