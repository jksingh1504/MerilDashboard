import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createUserApi,
  fetchCurrentUserApi,
  loginUserApi,
  logoutUserApi,
} from "@/features/user/userApi";
import { setAccessToken, clearAccessToken } from "@/lib/auth/token.storage";
import type { ApiUser } from "@/lib/user.types";

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

type UserState = {
  profile: ApiUser | null;
  status: RequestStatus;
  error: string | null;
};

const initialState: UserState = {
  profile: null,
  status: "idle",
  error: null,
};

export const fetchCurrentUser = createAsyncThunk(
  "user/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchCurrentUserApi();
      return response.user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch user";
      return rejectWithValue(message);
    }
  },
);

export const loginUser = createAsyncThunk(
  "user/loginUser",
  async (
    credentials: { email: string; password: string; rememberMe?: boolean },
    { rejectWithValue },
  ) => {
    try {
      const response = await loginUserApi(credentials);

      if (response.token) {
        setAccessToken(response.token, {
          persistent: Boolean(response.rememberMe ?? credentials.rememberMe),
        });
      }

      return response.user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to login";
      return rejectWithValue(message);
    }
  },
);

export const logoutUser = createAsyncThunk(
  "user/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await logoutUserApi();
      clearAccessToken();
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to logout";
      return rejectWithValue(message);
    }
  },
);

export const createUser = createAsyncThunk(
  "user/createUser",
  async (
    payload: {
      username: string;
      email: string;
      password: string;
      userType?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await createUserApi(payload);
      return response.user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create user";
      return rejectWithValue(message);
    }
  },
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearUser(state) {
      state.profile = null;
      state.status = "idle";
      state.error = null;
    },
    setUser(state, action: { payload: ApiUser }) {
      state.profile = action.payload;
      state.status = "succeeded";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = "failed";
        state.profile = null;
        state.error = action.payload as string;
      })
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.profile = null;
        state.status = "idle";
        state.error = null;
      })
      .addCase(createUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      });
  },
});

export const { clearUser, setUser } = userSlice.actions;
export default userSlice.reducer;
