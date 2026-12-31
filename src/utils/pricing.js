// Nơi duy nhất quyết định flash sale, giá bán và số hàng còn lại. Các hàm ở đây thuần:
// thời điểm hiện tại luôn được truyền vào để test được.

const toTime = (value) => (value ? new Date(value).getTime() : null);

// Thiếu startDate = đã bắt đầu; thiếu endDate = chạy đến khi admin tắt.
const getPhase = (event, now) => {
  const start = toTime(event.startDate);
  const end = toTime(event.endDate);
  if (end !== null && now >= end) return "ended";
  if (start !== null && now < start) return "upcoming";
  return "running";
};

const PHASE_PRIORITY = { running: 0, upcoming: 1, ended: 2 };

/**
 * Chọn flash sale để áp dụng: đang chạy > sắp chạy (gần nhất) > đã kết thúc.
 * Trả về null nếu không có event nào được bật.
 * `changesAt` là mốc (ms) mà kết quả này hết đúng, null nếu không có.
 */
export const pickFlashSale = (events, now = Date.now()) => {
  const candidates = (events || [])
    .filter((event) => event.active)
    .map((event) => ({ event, phase: getPhase(event, now) }))
    .sort(
      (a, b) =>
        PHASE_PRIORITY[a.phase] - PHASE_PRIORITY[b.phase] ||
        (a.phase === "upcoming"
          ? toTime(a.event.startDate) - toTime(b.event.startDate)
          : 0),
    );
  if (candidates.length === 0) return null;

  const { event, phase } = candidates[0];
  const boundaries = candidates
    .flatMap((c) => [toTime(c.event.startDate), toTime(c.event.endDate)])
    .filter((time) => time !== null && time > now);

  return {
    phase,
    productIds: event.productIds || [],
    discountPercent: event.discountPercent || 0,
    countdownTo: phase === "upcoming" ? event.startDate : event.endDate || null,
    changesAt: boundaries.length > 0 ? Math.min(...boundaries) : null,
  };
};

/** Giá sau giảm, làm tròn đến đồng. */
export const getSalePrice = ({ price, percentDiscount }) =>
  Math.round((price || 0) * (1 - (percentDiscount || 0) / 100));

export const formatPrice = (value) => `${value.toLocaleString("vi-VN")} ₫`;

/**
 * Trả về bản sao sản phẩm với `percentDiscount` là mức giảm đang áp dụng và
 * `stock` là số còn bán được (`quantity` của API gồm cả hàng đã bán).
 * Flash sale không bao giờ làm giảm ưu đãi sẵn có của sản phẩm.
 */
export const priceProduct = (product, flashSale) => {
  const id = product._id || product.id;
  const phase = flashSale?.productIds.includes(id) ? flashSale.phase : null;
  const ownDiscount = product.percentDiscount || 0;
  const priced = {
    ...product,
    id,
    percentDiscount:
      phase === "running"
        ? Math.max(ownDiscount, flashSale.discountPercent)
        : ownDiscount,
    stock: Math.max(
      (product.quantity || 0) - (product.purchaseCount || 0),
      0,
    ),
    isInFlashSale: phase === "running" || phase === "upcoming",
    isFlashSaleUpcoming: phase === "upcoming",
  };
  return { ...priced, salePrice: getSalePrice(priced) };
};
