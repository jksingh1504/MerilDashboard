import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import userReducer from "@/features/user/userSlice";
import surgeryReducer from "@/features/surgery/surgerySlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  surgery: surgeryReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
