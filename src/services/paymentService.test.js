import { confirmVnpay } from "./paymentService";
import { get } from "../utils/HttpRequests";

jest.mock("../utils/HttpRequests", () => ({ get: jest.fn(), post: jest.fn() }));

test("gửi nguyên các tham số VNPay đã ký, bỏ tham số lạ làm sai chữ ký", async () => {
  get.mockResolvedValue({ data: { paymentStatus: 1 } });
  const params = new URLSearchParams(
    "vnp_OrderInfo=Pay+for+%231&utm_source=x&vnp_SecureHash=abc",
  );
  expect(await confirmVnpay(params)).toEqual({ paymentStatus: 1 });
  expect(get).toHaveBeenCalledWith(
    "/payment/vnpay-return?vnp_OrderInfo=Pay+for+%231&vnp_SecureHash=abc",
  );
});
