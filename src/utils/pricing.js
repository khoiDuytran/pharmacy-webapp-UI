// Giá bán, mức giảm và tồn kho do server quyết định. Shop chỉ đọc và hiển thị,
// không tự tính lại.

export const formatPrice = (value) => `${value.toLocaleString("vi-VN")} ₫`;

/**
 * Sản phẩm từ API → sản phẩm để hiển thị. `percentDiscount` là mức giảm đang áp
 * dụng. Flash sale sắp tới chỉ được báo trước, không cho biết sẽ giảm bao nhiêu.
 */
export const toProduct = (raw) => {
  const phase = raw.flashSale?.phase;
  return {
    ...raw,
    id: raw.id || raw._id,
    percentDiscount: raw.appliedDiscount,
    isInFlashSale: phase === "running" || phase === "upcoming",
    isFlashSaleUpcoming: phase === "upcoming",
  };
};
