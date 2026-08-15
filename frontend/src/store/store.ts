import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  accessToken: string | null;
  userId: string | null;
  role: "user" | "admin" | null;
}

const initialState: AuthState = {
  accessToken: localStorage.getItem("reai_access_token"),
  userId: localStorage.getItem("reai_user_id"),
  role: (localStorage.getItem("reai_role") as "user" | "admin" | null) ?? null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ accessToken: string; userId: string; role: "user" | "admin" }>
    ) {
      state.accessToken = action.payload.accessToken;
      state.userId = action.payload.userId;
      state.role = action.payload.role;
      localStorage.setItem("reai_access_token", action.payload.accessToken);
      localStorage.setItem("reai_user_id", action.payload.userId);
      localStorage.setItem("reai_role", action.payload.role);
    },
    clearCredentials(state) {
      state.accessToken = null;
      state.userId = null;
      state.role = null;
      localStorage.removeItem("reai_access_token");
      localStorage.removeItem("reai_user_id");
      localStorage.removeItem("reai_role");
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
