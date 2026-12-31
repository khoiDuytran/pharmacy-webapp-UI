import { QueryClient } from "@tanstack/react-query";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// Dữ liệu công khai của cửa hàng. Chỉ nhóm key này được lưu xuống localStorage;
// dữ liệu riêng của khách (giỏ, đơn, địa chỉ) không được dùng tiền tố này.
export const CATALOG = "catalog";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * MINUTE,
      gcTime: DAY, // phải >= maxAge thì cache khôi phục mới không bị dọn sớm
      retry: 1,
    },
  },
});

export const persistOptions = {
  persister: createSyncStoragePersister({
    storage: window.localStorage,
    key: "pharmacy_catalog_cache",
  }),
  maxAge: DAY,
  buster: "1", // tăng số này khi đổi cấu trúc dữ liệu được cache
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.queryKey[0] === CATALOG && query.state.status === "success",
  },
};
