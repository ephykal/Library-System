import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type {
  User,
  // LoginUserPayload,
  // RegisterUserPayload,
  // FetchUserPayload,
  // ForgotPasswordPayload,
} from "../../models/User";
// import axios from "axios";

import {
  forgotPassword,
  fetchUser,
  loginUser,
  // logoutUser,
  registerUser,
  resendVerificationEmail,
  // updateUser,
  verifyEmail,
} from "../actions/AuthtenticationActions";

interface AuthenticationSliceState {
  loggedInUser: User | undefined;
  profileUser: User | undefined;
  loading: boolean;
  error: boolean;
  registerSuccess: boolean;
  message: string | null;
  verifySuccess?: boolean;
  resendSuccess?: boolean;
  needsVerification: boolean;
  unverifiedEmail: string | null;
  errorMessage: string | null;
}

const initialState: AuthenticationSliceState = {
  loggedInUser: undefined,
  profileUser: undefined,
  loading: false,
  error: false,
  registerSuccess: false,
  message: "",
  verifySuccess: false,
  resendSuccess: false,
  needsVerification: false,
  unverifiedEmail: "",
  errorMessage: null,
};

export const AuthenticationSlice = createSlice({
  name: "authentication",
  initialState,
  reducers: {
    resetRegisterSuccess(state) {
      state.registerSuccess = false;
    },
    resetUser(state, action: PayloadAction<string>) {
      const prop = action.payload as keyof AuthenticationSliceState;
      state[prop] = undefined as any;
    },
    resetVerificationState(state) {
      state.verifySuccess = false;
      state.resendSuccess = false;
      state.message = null;
      state.error = false;
    },
    resetErrorState(state) {
      state.error = false;
      state.errorMessage = null;
    },
    hydrateUser(state, action: PayloadAction<User>) {
      state.loggedInUser = action.payload;
    },

    clearMessage(state) {
      state.message = null;
    },
    clearRegisterSuccess(state) {
      state.registerSuccess = false;
    },
    clearVerificationSuccess(state) {
      state.verifySuccess = false;
    },
    clearResendSuccess(state) {
      state.resendSuccess = false;
    },
    clearUnverifiedEmail(state) {
      state.unverifiedEmail = "";
    },
    clearNeedsVerification(state) {
      state.needsVerification = false;
    },
    logoutUser: (state) => {
      state.loggedInUser = undefined;
      // state.token = undefined;
      localStorage.removeItem("user");
      localStorage.removeItem("userId");
      localStorage.removeItem("token");
    },
  },

  extraReducers: (builder) => {
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.message = null;
      state.errorMessage = null;
    });

    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loggedInUser = action.payload;
      state.loading = false;
      state.message = null;
      state.error = false;
      state.errorMessage = null;
    });

    builder.addCase(loginUser.rejected, (state, action: PayloadAction<any>) => {
      state.loading = false;
      if (action.payload?.needsVerification) {
        state.needsVerification = true;
        state.unverifiedEmail = action.payload.email || null;
        state.message = action.payload.message || "Email not verified";
        state.errorMessage = action.payload.message || "Email not verified";
      } else {
        state.error = true;
        state.message = action.payload?.message || "Login failed";
        state.errorMessage = action.payload?.message || "Login failed";
      }
    });

    builder.addCase(registerUser.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.message = null;
    });

    builder.addCase(registerUser.fulfilled, (state) => {
      state.registerSuccess = true;
      state.loading = false;
      state.message = "Registration successful. Please verify your email.";
      state.error = false;
      state.errorMessage = null;
    });

    builder.addCase(
      registerUser.rejected,
      (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = true;
        state.errorMessage = action.payload?.message || "Registration failed";
        state.message =
          action.payload?.response?.data?.message || "Registration failed";
      }
    );

    builder.addCase(fetchUser.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.message = null;
    });

    builder.addCase(fetchUser.fulfilled, (state, action) => {
      state[action.payload.property as keyof AuthenticationSliceState] =
        action.payload.user;
      state.loading = false;
      state.message = null;
    });

    builder.addCase(fetchUser.rejected, (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.error = true;

      const errorData = action.payload?.response;
      const status = errorData?.status;
      const errorMsg =
        errorData?.data?.message ||
        action.payload?.message ||
        "Failed to fetch user";

      state.message = errorMsg;
      state.errorMessage = errorMsg;

      // ✅ If user not found or unauthorized, force logout
      if (
        status === 404 ||
        status === 401 ||
        errorMsg.toLowerCase().includes("not found") ||
        errorMsg.toLowerCase().includes("unauthorized")
      ) {
        state.loggedInUser = undefined;
        // state.token = undefined;
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("token");
      }
    });

    builder.addCase(forgotPassword.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.message = null;
    });

    builder.addCase(forgotPassword.fulfilled, (state) => {
      state.loading = false;
      state.message = "Reset link sent. Please check your email.";
    });

    builder.addCase(
      forgotPassword.rejected,
      (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = true;
        state.message =
          action.payload?.response?.data?.message ||
          action.payload ||
          "An error occurred while sending reset link";
        state.errorMessage =
          action.payload || "An error occurred while sending reset link";
      }
    );

    builder.addCase(verifyEmail.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.verifySuccess = false;
      state.message = null;
    });

    builder.addCase(verifyEmail.fulfilled, (state, action) => {
      state.loading = false;
      state.verifySuccess = true;
      state.message = action.payload;
    });

    builder.addCase(
      verifyEmail.rejected,
      (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = true;
        state.verifySuccess = false;
        state.message = action.payload || "Email verification failed";
        state.errorMessage = action.payload || "Email verification failed";
      }
    );

    builder.addCase(resendVerificationEmail.pending, (state) => {
      state.loading = true;
      state.error = false;
      state.resendSuccess = false;
      state.message = null;
    });

    builder.addCase(resendVerificationEmail.fulfilled, (state, action) => {
      state.loading = false;
      state.resendSuccess = true;
      state.message = action.payload;
    });

    builder.addCase(
      resendVerificationEmail.rejected,
      (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = true;
        state.resendSuccess = false;
        state.message = action.payload || "Failed to resend verification email";
        state.errorMessage =
          action.payload || "Failed to resent verification email";
      }
    );
  },
});

export const {
  resetRegisterSuccess,
  resetUser,
  hydrateUser,
  resetVerificationState,
  clearMessage,
  clearRegisterSuccess,
  clearVerificationSuccess,
  clearResendSuccess,
  clearUnverifiedEmail,
  clearNeedsVerification,
  resetErrorState,
} = AuthenticationSlice.actions;

export default AuthenticationSlice.reducer;
