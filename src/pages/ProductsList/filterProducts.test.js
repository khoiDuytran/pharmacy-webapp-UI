import filterProducts, { countBrands } from "./filterProducts";

const make = (id, price, salePrice, extra) => ({ id, price, salePrice, ...extra });
const ids = (list) => list.map((p) => p.id);

// b: giá gốc 400k nhưng đang bán 280k
const products = [
  make("a", 90000, 90000, { purchaseCount: 1, categories: { slug: "x" }, manufacturer: { name: "M" } }),
  make("b", 400000, 280000, { purchaseCount: 9, categories: { slug: "y" }, manufacturer: { name: "N" } }),
  make("c", 300000, 300000, { purchaseCount: 5, categories: { slug: "x" }, manufacturer: null }),
];

test("khoảng giá dùng giá đang bán ở cả hai cận", () => {
  expect(ids(filterProducts(products, { price: { option: "100-300" } }))).toEqual(["b", "c"]);
  expect(ids(filterProducts(products, { price: { option: "300-500" } }))).toEqual(["c"]);
  expect(ids(filterProducts(products, { price: { option: "lt100" } }))).toEqual(["a"]);
  expect(ids(filterProducts(products, { price: { min: "100000", max: "290000" } }))).toEqual(["b"]);
});

test("sắp xếp theo giá đang bán", () => {
  expect(ids(filterProducts(products, { sortType: "price-asc" }))).toEqual(["a", "b", "c"]);
  expect(ids(filterProducts(products, { sortType: "price-desc" }))).toEqual(["c", "b", "a"]);
});

test("bán chạy, mới nhất, danh mục và thương hiệu", () => {
  expect(ids(filterProducts(products, { sortType: "bestseller" }))).toEqual(["b", "c", "a"]);
  expect(ids(filterProducts(products, { sortType: "newest" }))).toEqual(["c", "b", "a"]);
  expect(ids(filterProducts(products, { categorySlug: "x" }))).toEqual(["a", "c"]);
  expect(ids(filterProducts(products, { brands: ["N"] }))).toEqual(["b"]);
});

test("không sửa mảng đầu vào", () => {
  filterProducts(products, { sortType: "newest" });
  expect(ids(products)).toEqual(["a", "b", "c"]);
});

test("đếm thương hiệu theo danh mục, giữ hãng đang chọn", () => {
  expect(countBrands(products)).toEqual([
    { name: "M", count: 1 },
    { name: "N", count: 1 },
  ]);
  expect(countBrands(products, { categorySlug: "x", brands: ["N"] })).toEqual([
    { name: "M", count: 1 },
    { name: "N", count: 0 },
  ]);
});
