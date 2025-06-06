import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { Borrow } from "../../models/Borrow";
import { RootState } from "../ReduxStore";

const API_URL = "http://localhost:2300/api/v1/book-lib/borrow";

interface BorrowState {
  borrowedBooks: Borrow[];
  userBorrows: Borrow[];
  currentBorrow: Borrow | null;
  isBorrowing: boolean;
  isReturning: boolean;
  isFetchingHistory: boolean;
  error: string | null;
}

const initialState: BorrowState = {
  borrowedBooks: [],
  userBorrows: [],
  currentBorrow: null,
  isBorrowing: false,
  isReturning: false,
  isFetchingHistory: false,
  error: null,
};

export const borrowBook = createAsyncThunk(
  "borrow/borrowBook",
  async (
    { user, book, dueDate }: { book: string; user: string; dueDate?: string },
    thunkAPI
  ) => {
    const state = thunkAPI.getState() as RootState;
    const user1 = state.authentication.loggedInUser;

    if (!user1) {
      return thunkAPI.rejectWithValue("Not authenticated");
    }
    if (user1.role === "admin") {
      return thunkAPI.rejectWithValue("Admins cannot borrow books");
    }

    if (!user1.isVerified) {
      return thunkAPI.rejectWithValue("Email not verified");
    }

    try {
      const res = await axios.post(`${API_URL}`, { user, book, dueDate });
      return res.data.borrow;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to borrow book"
      );
    }
  }
);

export const returnBook = createAsyncThunk(
  "borrow/returnBook",
  async (borrowId: string, thunkAPI) => {
    const state = thunkAPI.getState() as RootState;
    const user = state.authentication.loggedInUser;
    if (!user) {
      return thunkAPI.rejectWithValue("Not authenticated");
    }

    if (!user.isVerified) {
      return thunkAPI.rejectWithValue("Email not verified");
    }

    try {
      const res = await axios.patch(`${API_URL}/return/${borrowId}`, {});
      return res.data.message;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to return book"
      );
    }
  }
);

export const getUserHistory = createAsyncThunk(
  "borrow/getUserHistory",
  async (userId: string, thunkAPI) => {
    try {
      const response = await axios.get(`${API_URL}/user?user=${userId}`);
      console.log("Full API response:", response);
      console.log("Response data:", response.data);
      return response.data.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data || "Unknown error");
    }
  }
);

const BorrowSlice = createSlice({
  name: "borrow",
  initialState,
  reducers: {
    clearCurrentBorrow: (state) => {
      state.currentBorrow = null;
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(borrowBook.pending, (state) => {
        state.isBorrowing = true;
        state.error = null;
      })
      .addCase(borrowBook.fulfilled, (state, action: PayloadAction<Borrow>) => {
        state.isBorrowing = false;
        if (!state.userBorrows) {
          state.userBorrows = [];
        }
        state.userBorrows.push(action.payload);
      })
      .addCase(borrowBook.rejected, (state, action: PayloadAction<any>) => {
        state.isBorrowing = false;
        state.error = action.payload;
      })

      .addCase(returnBook.pending, (state) => {
        state.isReturning = true;
        state.error = null;
      })
      .addCase(returnBook.fulfilled, (state) => {
        state.isReturning = false;
      })
      .addCase(returnBook.rejected, (state, action: PayloadAction<any>) => {
        state.isReturning = false;
        state.error = action.payload;
      })

      .addCase(getUserHistory.pending, (state) => {
        state.isFetchingHistory = true;
        state.error = null;
      })
      .addCase(getUserHistory.fulfilled, (state, action) => {
        state.isFetchingHistory = false;

        // Handle different response structures
        const payloadData = action.payload?.data || action.payload;

        if (Array.isArray(payloadData)) {
          state.userBorrows = payloadData.map((borrow) => ({
            ...borrow,
            // Normalize the user and book fields
            // user: borrow.user?._id || borrow.user,
            // book: borrow.book?._id || borrow.book,
          }));
        } else {
          console.error("Unexpected payload format:", action.payload);
          state.userBorrows = [];
        }
      })
      .addCase(getUserHistory.rejected, (state, action) => {
        state.isFetchingHistory = false;
        state.error = action.payload as string;
      });
  },
});
export const { clearCurrentBorrow } = BorrowSlice.actions;
export default BorrowSlice.reducer;
