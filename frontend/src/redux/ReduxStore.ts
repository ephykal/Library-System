import { configureStore } from "@reduxjs/toolkit";
import authenticationReducer from "./slice/AuthtenticationSlice";
import modalReducer from "./slice/ModalSlice";
import bookReducer from "./slice/BookSice";

export const store = configureStore({
  reducer: {
    authentication: authenticationReducer,
    modal: modalReducer,
    book: bookReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
