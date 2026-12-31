// Bộ lọc của trang danh sách nằm trên URL, nên xem sản phẩm rồi quay lại, tải
// lại trang hay gửi link đều giữ nguyên.
export const DEFAULT_SORT = "bestseller";

const FILTER_KEYS = ["brand", "price", "min", "max"];

/** URLSearchParams → điều kiện lọc. */
export const readParams = (params) => ({
  categorySlug: params.get("category") || "",
  search: params.get("search")?.trim() || "",
  brands: params.getAll("brand"),
  price: {
    option: params.get("price") || "",
    min: params.get("min") || "",
    max: params.get("max") || "",
  },
  sortType: params.get("sort") || DEFAULT_SORT,
  page: Math.max(parseInt(params.get("page"), 10) || 1, 1),
});

/**
 * Bản sao của params với các thay đổi; giá trị rỗng thì bỏ khỏi URL.
 * Đổi bất cứ gì ngoài page đều quay về trang 1.
 */
export const withParams = (params, changes) => {
  const next = new URLSearchParams(params);
  if (!("page" in changes)) next.delete("page");
  Object.entries(changes).forEach(([key, value]) => {
    next.delete(key);
    [].concat(value ?? []).forEach((v) => {
      if (v !== "") next.append(key, v);
    });
  });
  return next;
};

/** Bỏ mọi bộ lọc, giữ danh mục, từ khoá và cách sắp xếp. */
export const withoutFilters = (params) =>
  withParams(params, Object.fromEntries(FILTER_KEYS.map((key) => [key, null])));

/** Khoảng giá tự nhập; nhập ngược thì đổi chỗ. Thay cho mức giá có sẵn. */
export const customPrice = (min, max) => {
  const isReversed = min != null && max != null && min > max;
  return {
    price: null,
    min: isReversed ? max : min,
    max: isReversed ? min : max,
  };
};
