import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useFlashSale } from "./useCatalog";
import { CATALOG } from "../utils/queryClient";

const MAX_TIMEOUT = 2 ** 31 - 1;
// Đợi thêm chút để server chắc chắn đã qua mốc
const MARGIN = 1000;
// Đồng hồ máy khách chạy nhanh hơn server thì mốc cũ vẫn còn, nên hỏi lại sau
const RETRY = 30 * 1000;

/** Tải lại giá khi flash sale bắt đầu hoặc kết thúc. Chỉ gắn một lần, ở App. */
const useFlashSaleRefresh = () => {
  const queryClient = useQueryClient();
  const { flashSale, updatedAt } = useFlashSale();
  const changesAt = flashSale?.changesAt;
  const refreshedFor = useRef(null);

  useEffect(() => {
    if (!changesAt) return undefined;
    const wait = new Date(changesAt).getTime() - Date.now();
    const delay =
      refreshedFor.current === changesAt ? RETRY : Math.max(wait, 0) + MARGIN;
    if (delay > MAX_TIMEOUT) return undefined; // còn hơn 24 ngày

    const timer = setTimeout(() => {
      refreshedFor.current = changesAt;
      queryClient.invalidateQueries({ queryKey: [CATALOG, "flash-sale"] });
      queryClient.invalidateQueries({ queryKey: [CATALOG, "products"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      queryClient.invalidateQueries({ queryKey: ["search"] });
    }, delay);
    return () => clearTimeout(timer);
  }, [changesAt, updatedAt, queryClient]);
};

export default useFlashSaleRefresh;
