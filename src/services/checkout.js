// Một lượt đặt hàng, từ lúc chọn sản phẩm đến khi hoàn tất.
// Các trang không tự đọc/ghi storage mà chỉ đi qua các hàm ở đây.
import { buyNow, confirmVnpay } from "./paymentService";
import { removeProductFromCart } from "./cartService";

const KEY = "checkout";

const PAID = 1;

export const PAYMENT_METHOD = { COD: 1, VNPAY: 2 };

const save = (checkout) => localStorage.setItem(KEY, JSON.stringify(checkout));

/** Lượt đặt hàng đang dở: { source, items, billId? } hoặc null. */
export const getCheckout = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

/**
 * source: "cart" (đặt xong sẽ xoá khỏi giỏ) hoặc "buyNow" (không đụng tới giỏ).
 * items: [{ id, name, image, price, percentDiscount, salePrice, quantity }]
 */
export const startCheckout = (source, items) => save({ source, items });

// Đơn đã đặt thành công nên lỗi dọn giỏ không được làm khách tưởng đặt hỏng
const finish = async ({ source, items }) => {
  localStorage.removeItem(KEY);
  if (source !== "cart") return;
  for (const { id } of items) {
    try {
      await removeProductFromCart(id);
    } catch (error) {
      console.error("Không xoá được sản phẩm đã đặt khỏi giỏ:", id, error);
    }
  }
  window.dispatchEvent(new Event("cart-updated"));
};

/** Giá đã đổi so với tổng tiền khách thấy; server chưa tạo đơn. */
export class PriceChangedError extends Error {
  constructor(newTotal) {
    super("Giá sản phẩm vừa thay đổi");
    this.newTotal = newTotal;
  }
}

const send = async (data) => {
  try {
    return await buyNow(data);
  } catch (error) {
    const newTotal = error.response?.data?.data?.totalAmount;
    if (error.response?.status === 409 && newTotal != null) {
      throw new PriceChangedError(newTotal);
    }
    throw error;
  }
};

/**
 * Gửi đơn. expectedTotal: tổng tiền khách đã thấy và đồng ý; ném
 * PriceChangedError nếu không còn đúng. Trả về { paymentUrl } nếu cần chuyển sang VNPay, { order } nếu xong.
 * Luôn dùng buy-now vì API check-out không nhận danh sách sản phẩm: nó đặt cả
 * giỏ, kể cả những món khách không chọn.
 */
export const placeOrder = async ({
  shippingAddressId,
  paymentMethod,
  note,
  expectedTotal,
}) => {
  const checkout = getCheckout();
  if (!checkout?.items?.length) throw new Error("Chưa chọn sản phẩm");

  const order = await send({
    products: Object.fromEntries(
      checkout.items.map(({ id, quantity }) => [id, quantity]),
    ),
    shippingAddressId,
    paymentMethod,
    note,
    expectedTotal,
  });
  if (!order) throw new Error("Máy chủ không trả về đơn hàng");

  if (paymentMethod === PAYMENT_METHOD.VNPAY) {
    if (!order.paymentUrl) throw new Error("Không nhận được link VNPay");
    save({ ...checkout, billId: order.billId });
    return { paymentUrl: order.paymentUrl };
  }

  await finish(checkout);
  return { order };
};

let completing = null;

/**
 * VNPay báo thành công: nhờ server xác nhận rồi dọn giỏ. params: các tham số
 * vnp_* VNPay gắn vào đường dẫn. Trả về billId, hoặc
 * null nếu không còn đơn nào chờ (ví dụ tải lại trang kết quả).
 * Gọi trùng khi đang chạy thì dùng chung kết quả. Lỗi thì giữ lại để thử lại.
 */
export const completePayment = (params) => {
  if (!completing) {
    completing = (async () => {
      const checkout = getCheckout();
      if (!checkout?.billId) return null;
      const { paymentStatus } = await confirmVnpay(params);
      if (paymentStatus !== PAID) throw new Error("Máy chủ chưa ghi nhận thanh toán");
      await finish(checkout);
      return checkout.billId;
    })().finally(() => {
      completing = null;
    });
  }
  return completing;
};
