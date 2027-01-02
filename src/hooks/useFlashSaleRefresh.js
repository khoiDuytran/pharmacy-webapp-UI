import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { refreshFlashSale, useFlashSale } from "./useCatalog";

const MAX_TIMEOUT = 2 ** 31 - 1;
// Đợi thêm chút để server chắc chắn đã qua mốc
const MARGIN = 1000;
// Mốc cũ vẫn còn khi lần hỏi trước bị lỗi hoặc đồng hồ máy khách chạy nhanh
const RETRY = 30 * 1000;

/** Tải lại giá khi flash sale bắt đầu hoặc kết thúc. Chỉ gắn một lần, ở App. */
const useFlashSaleRefresh = () => {
  const queryClient = useQueryClient();
  const { flashSale, checkedAt } = useFlashSale();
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
      refreshFlashSale(queryClient);
    }, delay);
    return () => clearTimeout(timer);
  }, [changesAt, checkedAt, queryClient]);
};

export default useFlashSaleRefresh;
