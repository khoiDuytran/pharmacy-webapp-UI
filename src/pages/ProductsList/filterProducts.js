// Mọi so sánh giá đều dùng salePrice, tức đúng giá khách nhìn thấy.
const PRICE_BANDS = {
  lt100: (price) => price < 100000,
  "100-300": (price) => price >= 100000 && price <= 300000,
  "300-500": (price) => price >= 300000 && price <= 500000,
  gt500: (price) => price > 500000,
};

const SORTERS = {
  "price-desc": (a, b) => b.salePrice - a.salePrice,
  "price-asc": (a, b) => a.salePrice - b.salePrice,
  bestseller: (a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0),
};

/** Lọc và sắp xếp danh sách sản phẩm đã qua priceProduct. */
const filterProducts = (
  products,
  { categorySlug, brands = [], price, sortType } = {},
) => {
  const inBand = PRICE_BANDS[price?.option] || (() => true);
  const min = parseInt(price?.min, 10);
  const max = parseInt(price?.max, 10);

  const result = products.filter(
    (p) =>
      (!categorySlug || p.categories?.slug === categorySlug) &&
      (brands.length === 0 || brands.includes(p.manufacturer?.name)) &&
      inBand(p.salePrice) &&
      (isNaN(min) || p.salePrice >= min) &&
      (isNaN(max) || p.salePrice <= max),
  );

  // API trả sản phẩm cũ trước
  if (sortType === "newest") return result.reverse();
  return SORTERS[sortType] ? result.sort(SORTERS[sortType]) : result;
};

export default filterProducts;
