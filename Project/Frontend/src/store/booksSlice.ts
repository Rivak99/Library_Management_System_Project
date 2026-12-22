import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AdminBookItem } from "../pages/AdminDashboard";

const booksSlice = createSlice({
  name: "books",
  initialState: { lastAddedBook: null as AdminBookItem | null },
  reducers: {
    bookAdded(state, action: PayloadAction<AdminBookItem>) {
      state.lastAddedBook = action.payload;
    },
  },
});

export const { bookAdded } = booksSlice.actions;
export default booksSlice.reducer;
