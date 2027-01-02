import { get, post } from "../utils/HttpRequests";

export const buyNow = async (data) => {
  try {
    const response = await post("/bill/buy-now", data);
    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

/**
 * Gửi kết quả VNPay về server. Server kiểm tra chữ ký rồi mới ghi nhận, nên phải
 * gửi nguyên các tham số vnp_* và không thêm tham số nào khác.
 */
export const confirmVnpay = async (params) => {
  const signed = new URLSearchParams(
    [...params].filter(([name]) => name.startsWith("vnp_")),
  );
  const res = await get(`/payment/vnpay-return?${signed}`);
  return res.data;
};
