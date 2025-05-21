import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import type {
  User,
  // LoginUserPayload,
  RegisterUserPayload,
  FetchUserPayload,
  ForgotPasswordPayload,
} from "../../models/User";

export const loginUser = createAsyncThunk(
  "users/login",
  async (credentials: { email: string; password: string }, thunkAPI) => {
    try {
      const req = await axios.post(
        "http://localhost:2300/api/v1/book-lib/users/login",
        credentials
      );
      const userData = req.data.user;

      localStorage.setItem("userId", userData._id);
      localStorage.setItem("user", JSON.stringify(userData));
      return userData;
    } catch (error: any) {
      if (error.response?.data?.needsVerification) {
        return thunkAPI.rejectWithValue({
          needsVerification: true,
          email: credentials.email,
          message: error.response.data.message || "Email not verified",
        });
      }
      return thunkAPI.rejectWithValue({
        message: error.response?.data?.message || "Login failed",
      });
    }
  }
);

export const registerUser = createAsyncThunk(
  "users/register",
  async (user: RegisterUserPayload, thunkAPI) => {
    try {
      const req = await axios.post(
        "http://localhost:2300/api/v1/book-lib/users/register",
        user
      );
      return req.data.user;
    } catch (error: any) {
      const message =
        error.response?.data?.message === "User already exists"
          ? "User with the given email already exists"
          : error.response?.data?.message || "Registration failed";

      return thunkAPI.rejectWithValue({ message });
    }
  }
);

export const fetchUser = createAsyncThunk(
  "users/fetch",
  async (payload: FetchUserPayload, thunkAPI) => {
    try {
      const req = await axios.get(
        `http://localhost:2300/api/v1/book-lib/users/${payload.userId}`
      );
      const user: User = req.data; // ✅ FIXED: req.data is the user
      console.log("Fetching user with ID:", payload.userId);
      console.log("Response:", req.data);
      return { user, property: payload.property };
    } catch (error: any) {
      const axiosError = error as import("axios").AxiosError;
      console.error(
        "Error fetching user:",
        axiosError?.response?.data || axiosError.message
      );
      return thunkAPI.rejectWithValue({
        message: error.response?.data?.message || "Could not get user",
      });
    }
  }
);

export const verifyEmail = createAsyncThunk(
  "users/verifyEmail",
  async (token: string, thunkAPI) => {
    try {
      const res = await axios.patch(
        `http://localhost:2300/api/v1/book-lib/users/verify-email/${token}`
      );
      return res.data.message;
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || "Verification failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const resendVerificationEmail = createAsyncThunk(
  "users/resend-verification",
  async ({ email }: { email: string }, thunkAPI) => {
    try {
      const res = await axios.post(
        "http://localhost:2300/api/v1/book-lib/users/resend-verification",
        { email }
      );
      return res.data.message;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Could not resend verification link";
      return thunkAPI.rejectWithValue(message);
    }
  }
);
export const forgotPassword = createAsyncThunk(
  "users/forgot",
  async (user: ForgotPasswordPayload, thunkAPI) => {
    try {
      const req = await axios.post(
        "http://localhost:2300/api/v1/book-lib/users/forgot-password",
        user
      );
      // return req.data.user;
      return req.data;
    } catch (error: any) {
      const message =
        error.req?.data?.message || error.message || "An error occurred";
      return thunkAPI.rejectWithValue(message);
      // return thunkAPI.rejectWithValue(error);
    }
  }
);
