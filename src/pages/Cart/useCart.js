import { useCallback, useContext, useEffect, useRef, useState } from "react";

import {
  addProductToCart,
  decreaseProductFormCart,
  getCart,
  removeProductFromCart,
} from "../../services/cartService";
import { ToastContext } from "../../contexts/ToastProvider";
import createCartSync from "./cartSync";

/** Giỏ hàng của khách: { productId: quantity } cùng các thao tác trên nó. */
const useCart = () => {
  const { toast } = useContext(ToastContext);
  const [quantities, setQuantities] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const syncRef = useRef(null);
  if (!syncRef.current) {
    syncRef.current = createCartSync({
      increase: addProductToCart,
      decrease: decreaseProductFormCart,
      onError: () => {
        toast.error("Cập nhật số lượng thất bại");
        refresh();
      },
    });
  }
  const sync = syncRef.current;

  const refresh = useCallback(async () => {
    try {
      const res = await getCart();
      setQuantities(
        syncRef.current.load((res?.success && res.data?.items) || {}),
      );
      setIsError(false);
    } catch (error) {
      // 401 = chưa đăng nhập, xem như giỏ trống
      setIsError(error.response?.status !== 401);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const remove = async (ids) => {
    try {
      for (const id of ids) {
        await sync.forget(id);
        const res = await removeProductFromCart(id);
        if (!res?.success) throw new Error(res?.message);
      }
      toast.success("Đã xóa khỏi giỏ hàng");
    } catch (error) {
      toast.error("Có lỗi xảy ra, xóa sản phẩm thất bại");
    }
    // Lỗi giữa chừng thì một phần đã xoá, nên luôn lấy lại giỏ từ server
    await refresh();
    window.dispatchEvent(new Event("cart-updated"));
  };

  return {
    quantities,
    isLoading,
    isError,
    refresh,
    remove,
    setQuantity: (id, quantity) => setQuantities(sync.set(id, quantity)),
    flush: sync.flush,
  };
};

export default useCart;
