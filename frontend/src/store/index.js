import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import documentReducer from "../features/documentSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    document: documentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
