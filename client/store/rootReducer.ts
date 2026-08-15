import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import masterDataReducer from "@/features/master-data/masterDataSlice";
import userReducer from "@/features/user/userSlice";
import surgeryReducer from "@/features/surgery/surgerySlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  masterData: masterDataReducer,
  surgery: surgeryReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
