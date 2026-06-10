import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Role } from "@/types/role";

/**
 * A lightweight, client-side MIRROR of the NextAuth session, used purely for
 * rendering (e.g. the navbar). This is NOT a security boundary — all real
 * authorization happens server-side in src/lib/permissions.ts.
 */
export type AuthUserState = {
  id: string;
  name: string;
  email: string;
  role: Role;
} | null;

type AuthState = {
  user: AuthUserState;
};

const initialState: AuthState = {
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<NonNullable<AuthUserState>>) {
      state.user = action.payload;
    },
    clearUser(state) {
      state.user = null;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;

export default authSlice.reducer;
