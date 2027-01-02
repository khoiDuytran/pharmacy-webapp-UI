import {
  completePayment,
  getCheckout,
  PAYMENT_METHOD,
  placeOrder,
  PriceChangedError,
  startCheckout,
} from "./checkout";
import { buyNow, confirmVnpay } from "./paymentService";
import { removeProductFromCart } from "./cartService";

jest.mock("./paymentService", () => ({ buyNow: jest.fn(), confirmVnpay: jest.fn() }));
jest.mock("./cartService", () => ({ removeProductFromCart: jest.fn() }));

const items = [
  { id: "a", quantity: 2 },
  { id: "b", quantity: 1 },
];
const cod = { shippingAddressId: "s", paymentMethod: PAYMENT_METHOD.COD, note: "" };
const signed = new URLSearchParams("vnp_TxnRef=bill&vnp_SecureHash=x");
const vnpay = { ...cod, paymentMethod: PAYMENT_METHOD.VNPAY };

beforeEach(() => {
  localStorage.clear();
  buyNow.mockReset().mockResolvedValue({ billId: "bill", paymentUrl: "https://vnpay" });
  confirmVnpay.mockReset().mockResolvedValue({ paymentStatus: 1 });
  removeProductFromCart.mockReset().mockResolvedValue({});
  jest.spyOn(console, "error").mockImplementation(() => {});
});

test("COD từ giỏ: chỉ gửi món đã chọn, rồi xoá chúng khỏi giỏ", async () => {
  startCheckout("cart", items);
  const { order } = await placeOrder(cod);
  expect(order.billId).toBe("bill");
  expect(buyNow.mock.calls[0][0].products).toEqual({ a: 2, b: 1 });
  expect(removeProductFromCart.mock.calls).toEqual([["a"], ["b"]]);
  expect(getCheckout()).toBeNull();
});

test("mua ngay không đụng tới giỏ, cả COD lẫn VNPay", async () => {
  startCheckout("buyNow", items);
  await placeOrder(cod);
  startCheckout("buyNow", items);
  await placeOrder(vnpay);
  await completePayment(signed);
  expect(removeProductFromCart).not.toHaveBeenCalled();
});

test("VNPay: giỏ chỉ được dọn sau khi thanh toán xong", async () => {
  startCheckout("cart", items);
  expect(await placeOrder(vnpay)).toEqual({ paymentUrl: "https://vnpay" });
  expect(removeProductFromCart).not.toHaveBeenCalled();
  expect(await completePayment(signed)).toBe("bill");
  expect(confirmVnpay).toHaveBeenCalledWith(signed);
  expect(removeProductFromCart).toHaveBeenCalledTimes(2);
});

test("hoàn tất hai lần cùng lúc chỉ chạy một lần; lần sau không làm gì", async () => {
  startCheckout("cart", items);
  await placeOrder(vnpay);
  await Promise.all([completePayment(signed), completePayment(signed)]);
  expect(await completePayment(signed)).toBeNull();
  expect(confirmVnpay).toHaveBeenCalledTimes(1);
});

test("ghi nhận thanh toán lỗi thì giữ lại để thử lại", async () => {
  startCheckout("cart", items);
  await placeOrder(vnpay);
  confirmVnpay.mockRejectedValueOnce(new Error("500"));
  await expect(completePayment(signed)).rejects.toThrow("500");
  expect(await completePayment(signed)).toBe("bill");
});

test("server không xác nhận đã trả tiền thì không coi là xong", async () => {
  startCheckout("cart", items);
  await placeOrder(vnpay);
  confirmVnpay.mockResolvedValueOnce({ paymentStatus: 2 });
  await expect(completePayment(signed)).rejects.toThrow("chưa ghi nhận");
  expect(removeProductFromCart).not.toHaveBeenCalled();
});

test("đặt hàng lỗi thì giữ nguyên lựa chọn", async () => {
  startCheckout("cart", items);
  buyNow.mockRejectedValueOnce(new Error("500"));
  await expect(placeOrder(cod)).rejects.toThrow("500");
  buyNow.mockResolvedValueOnce({ billId: "x" });
  await expect(placeOrder(vnpay)).rejects.toThrow("VNPay");
  expect(getCheckout().items).toEqual(items);
  expect(removeProductFromCart).not.toHaveBeenCalled();
});

test("dọn giỏ lỗi không làm đơn bị báo hỏng", async () => {
  startCheckout("cart", items);
  removeProductFromCart.mockRejectedValueOnce(new Error("500"));
  await expect(placeOrder(cod)).resolves.toHaveProperty("order");
  expect(removeProductFromCart).toHaveBeenCalledTimes(2);
});

test("không có gì để đặt", async () => {
  await expect(placeOrder(cod)).rejects.toThrow("Chưa chọn sản phẩm");
  localStorage.setItem("checkout", "{hỏng");
  expect(getCheckout()).toBeNull();
});

test("gửi tổng tiền khách đã thấy; giá đổi thì báo giá mới và giữ lựa chọn", async () => {
  startCheckout("cart", items);
  buyNow.mockRejectedValueOnce({
    response: { status: 409, data: { success: false, data: { totalAmount: 120000 } } },
  });
  const error = await placeOrder({ ...cod, expectedTotal: 90000 }).catch((e) => e);
  expect(error).toBeInstanceOf(PriceChangedError);
  expect(error.newTotal).toBe(120000);
  expect(buyNow.mock.calls[0][0].expectedTotal).toBe(90000);
  expect(getCheckout().items).toEqual(items);
  expect(removeProductFromCart).not.toHaveBeenCalled();
});
