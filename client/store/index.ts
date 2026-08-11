import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "@/store/rootReducer";

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    devTools: process.env.NODE_ENV !== "production",
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
        immutableCheck: { warnAfter: 128 },
      }),
  });
}

export const store = makeStore();

export type { RootState } from "@/store/rootReducer";
export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
