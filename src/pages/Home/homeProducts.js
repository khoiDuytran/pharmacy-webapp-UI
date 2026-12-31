// Chia sản phẩm vào các mục của trang chủ.
const DISCOUNT_COUNT = 8;
const TOP_COUNT = 4;

const bySold = (a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0);
const byDiscount = (a, b) => b.percentDiscount - a.percentDiscount;

/**
 * Chỉ gồm hàng còn bán được. Sản phẩm đang hoặc sắp flash sale chỉ nằm ở mục
 * event. Mọi sản phẩm còn lại có mặt ở ít nhất một mục.
 */
export const splitProducts = (products, flashSale) => {
  const available = products.filter((p) => p.stock > 0);
  const regular = available.filter((p) => !p.isInFlashSale);
  const isLive = flashSale && flashSale.phase !== "ended";

  const discount = regular
    .filter((p) => p.percentDiscount > 0)
    .sort(byDiscount)
    .slice(0, DISCOUNT_COUNT);
  const bestSellers = [...regular].sort(bySold).slice(0, TOP_COUNT);
  const newest = [...regular].reverse().slice(0, TOP_COUNT); // API trả cũ trước
  const shown = new Set([...discount, ...bestSellers]);

  return {
    event: isLive
      ? flashSale.productIds
          .map((id) => available.find((p) => p.id === id))
          .filter(Boolean)
      : [],
    discount,
    bestSellers,
    newest,
    other: regular.filter((p) => !shown.has(p)).sort(byDiscount),
  };
};
