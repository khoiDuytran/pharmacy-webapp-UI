import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { refreshProducts } from "../../../hooks/useCatalog";
import {
  cancelOrder,
  getMyOrders,
  returnOrder,
} from "../../../services/orderService";
import { STATUS_AFTER, toOrders } from "./orders";

const QUERY_KEY = ["orders"];
const SEND = { cancel: cancelOrder, return: returnOrder };

/** Đơn hàng của khách và việc hủy/trả đơn. */
const useOrders = () => {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => (await getMyOrders()) || [],
    staleTime: 0, // nhà thuốc đổi trạng thái bất cứ lúc nào
  });

  const orders = useMemo(() => toOrders(data || []), [data]);

  /** action: "cancel" | "return". Ném lỗi nếu server từ chối. */
  const act = async (id, action) => {
    try {
      await SEND[action](id);
      queryClient.setQueryData(QUERY_KEY, (bills) =>
        bills?.map((bill) =>
          bill.id === id ? { ...bill, oderStatus: STATUS_AFTER[action] } : bill,
        ),
      );
      // Hàng trở lại kho
      refreshProducts(queryClient);
    } finally {
      // Bị từ chối thường là do trạng thái vừa đổi, nên cũng cần tải lại
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    }
  };

  return {
    orders,
    isLoading: isPending,
    isError: isError && !data,
    refetch,
    act,
  };
};

export default useOrders;
