import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchCurrentUser, loginUser, logoutUser } from "@/features/user/userSlice";
import { clearClientSessionFlags } from "@/lib/auth/session";
import { hasAccessToken } from "@/lib/auth/token.storage";

type AuthState = {
  isAuthenticated: boolean;
  isInitialized: boolean;
};

const initialState: AuthState = {
  isAuthenticated: false,
  isInitialized: false,
};

export const verifySession = createAsyncThunk(
  "auth/verifySession",
  async (_, { dispatch, rejectWithValue }) => {
    if (!hasAccessToken()) {
      return rejectWithValue("No access token");
    }

    try {
      await dispatch(fetchCurrentUser()).unwrap();
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Session verification failed";
      return rejectWithValue(message);
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    markUnauthenticated(state) {
      clearClientSessionFlags();
      state.isAuthenticated = false;
      state.isInitialized = true;
    },
    markAuthenticated(state) {
      state.isAuthenticated = true;
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifySession.pending, (state) => {
        state.isInitialized = false;
      })
      .addCase(verifySession.fulfilled, (state) => {
        state.isAuthenticated = true;
        state.isInitialized = true;
      })
      .addCase(verifySession.rejected, (state) => {
        state.isAuthenticated = false;
        state.isInitialized = true;
      })
      .addCase(loginUser.fulfilled, (state) => {
        state.isAuthenticated = true;
        state.isInitialized = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state) => {
        state.isAuthenticated = true;
        state.isInitialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        clearClientSessionFlags();
        state.isAuthenticated = false;
        state.isInitialized = true;
      });
  },
});

export const { markUnauthenticated, markAuthenticated } = authSlice.actions;
export default authSlice.reducer;
