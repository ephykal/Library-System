import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { Book } from "../../models/Book";
import { PageInfo } from "../../models/Page";

const API_URL = "http://localhost:2300/api/v1/book-lib/books";

interface BookSliceState {
  loading: boolean;
  error: boolean;
  books: Book[];
  pagingInformation: PageInfo | null;
  selectedBook: Book | null;
}

interface QueryBooksResponse {
  data: Book[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  count: number;
}

const initialState: BookSliceState = {
  loading: true,
  error: false,
  books: [],
  pagingInformation: null,
  selectedBook: null,
};

export const fetchAllBooks = createAsyncThunk(
  "book/all",
  async (payload, thunkAPI) => {
    try {
      const req = await axios.get(`${API_URL}`);
      return req.data.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(e);
    }
  }
);

export const queryBooks = createAsyncThunk<QueryBooksResponse, string>(
  "book/query",
  async (payload: string, thunkAPI) => {
    try {
      const queryParams = new URLSearchParams(payload).toString();
      const req = await axios.get(`${API_URL}/search?${queryParams}`);
      return req.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const fetchBookById = createAsyncThunk(
  "book/fetchBookById",
  async (id: string, thunkAPI) => {
    try {
      const res = await axios.get(`${API_URL}/${id}`);
      return res.data.data;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Fetch failed"
      );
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
        state.books = action.payload.data;
        state.pagingInformation = {
          totalItems: action.payload.totalItems,
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
          limit: action.payload.limit,
          count: action.payload.count,
        };
      })
      .addCase(queryBooks.rejected, (state) => {
        state.loading = false;
        state.error = true;
      });
    builder
      .addCase(fetchBookById.pending, (state) => {
        state.loading = true;
        state.error = false;
        state.selectedBook = null;
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.selectedBook = action.payload;
        state.loading = false;
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = true;
      });
  },
});

export const {} = BookSlice.actions;
export default BookSlice.reducer;
