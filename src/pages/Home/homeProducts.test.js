import { splitProducts } from "./homeProducts";

const make = (id, over) => ({
  id,
  stock: 5,
  percentDiscount: 0,
  purchaseCount: 0,
  isInFlashSale: false,
  ...over,
});
const ids = (list) => list.map((p) => p.id);

test("mục ưu đãi chỉ gồm hàng có giảm, giảm nhiều trước", () => {
  const { discount } = splitProducts([
    make("a", { percentDiscount: 5 }),
    make("b"),
    make("c", { percentDiscount: 20 }),
  ]);
  expect(ids(discount)).toEqual(["c", "a"]);
});

test("sản phẩm nào còn hàng cũng có mặt ở một mục", () => {
  const products = Array.from({ length: 30 }, (_, i) =>
    make(`p${i}`, { percentDiscount: i % 3 ? i : 0, purchaseCount: i * 5 }),
  );
  const { discount, bestSellers, other } = splitProducts(products);
  expect(new Set(ids([...discount, ...bestSellers, ...other])).size).toBe(30);
  expect(ids(bestSellers)).toEqual(["p29", "p28", "p27", "p26"]);
});

test("bỏ hàng đã hết ở mọi mục", () => {
  const flashSale = { phase: "running", productIds: ["a"] };
  const result = splitProducts(
    [make("a", { stock: 0, isInFlashSale: true }), make("b", { stock: 0 })],
    flashSale,
  );
  Object.values(result).forEach((list) => expect(list).toEqual([]));
});

test("flash sale đang hoặc sắp chạy có mục riêng, đã hết thì không", () => {
  const products = [make("b"), make("a", { isInFlashSale: true })];
  const at = (phase) =>
    splitProducts(products, { phase, productIds: ["a", "đã xoá"] });
  expect(ids(at("running").event)).toEqual(["a"]);
  expect(ids(at("upcoming").event)).toEqual(["a"]);
  expect(ids(at("running").newest)).toEqual(["b"]);
  expect(at("ended").event).toEqual([]);
  expect(splitProducts(products, null).event).toEqual([]);
});

test("hai flash sale cùng lúc: sản phẩm của đợt không hiện ở event vẫn có chỗ", () => {
  const products = [
    make("a", { isInFlashSale: true }),
    make("b", { isInFlashSale: true }),
  ];
  const result = splitProducts(products, { phase: "running", productIds: ["a"] });
  expect(ids(result.event)).toEqual(["a"]);
  expect(ids(result.bestSellers)).toEqual(["b"]);
});
