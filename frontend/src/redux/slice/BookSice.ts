import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { Book } from "../../models/Book";
import { PageInfo } from "../../models/Page";

interface BookSliceState {
  loading: boolean;
  error: boolean;
  books: Book[];
  pagingInformation: PageInfo | null;
}

const initialState: BookSliceState = {
  loading: true,
  error: false,
  books: [],
  pagingInformation: null,
};

export const fetchAllBooks = createAsyncThunk(
  "book/all",
  async (payload, thunkAPI) => {
    try {
      const req = await axios.get(
        "http://localhost:2300/api/v1/book-lib/books/"
      );
      return req.data.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e);
    }
  }
);

export const queryBooks = createAsyncThunk(
  "book/query",
  async (payload: string, thunkAPI) => {
    try {
      const req = await axios.get(
        `http://localhost:2300/api/v1/book-lib/books/search${payload}`
      );
      return req.data.page;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const BookSlice = createSlice({
  name: "book",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllBooks.pending, (state) => {
        state.loading = true;
        state.error = false;
        state.books = [];
      })
      .addCase(fetchAllBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload;
      })
      .addCase(fetchAllBooks.rejected, (state) => {
        state.loading = false;
        state.error = true;
      });
    builder
      .addCase(queryBooks.pending, (state) => {
        state.loading = true;
        state.error = false;
        state.books = [];
      })
      .addCase(queryBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload;
        state.pagingInformation = {
          totalItems: action.payload,
          currentPage: action.payload,
          totalPages: action.payload,
          limit: action.payload,
          count: action.payload,
        };
      })
      .addCase(queryBooks.rejected, (state) => {
        state.loading = false;
        state.error = true;
      });
  },
});

export const {} = BookSlice.actions;
export default BookSlice.reducer;
