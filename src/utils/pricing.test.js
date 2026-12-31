import { getSalePrice, pickFlashSale, priceProduct } from "./pricing";

const START = "2026-06-05T08:00:00";
const END = "2026-06-05T20:00:00";
const BEFORE = new Date("2026-06-05T07:00:00").getTime();
const DURING = new Date("2026-06-05T12:00:00").getTime();
const AFTER = new Date("2026-06-05T21:00:00").getTime();

const sale = (extra) => ({
  active: true,
  startDate: START,
  endDate: END,
  discountPercent: 35,
  productIds: ["p1"],
  ...extra,
});
const product = { id: "p1", price: 100000, percentDiscount: 10 };
const priceAt = (events, now, p = product) =>
  priceProduct(p, pickFlashSale(events, now));

test("chỉ giảm theo flash sale trong khung giờ chạy", () => {
  expect(priceAt([sale()], BEFORE).salePrice).toBe(90000);
  expect(priceAt([sale()], DURING).salePrice).toBe(65000);
  expect(priceAt([sale()], AFTER).salePrice).toBe(90000);
});

test("đúng mốc bắt đầu là chạy, đúng mốc kết thúc là hết", () => {
  expect(pickFlashSale([sale()], new Date(START).getTime()).phase).toBe("running");
  expect(pickFlashSale([sale()], new Date(END).getTime()).phase).toBe("ended");
});

test("thiếu ngày kết thúc thì chạy đến khi tắt", () => {
  const flashSale = pickFlashSale([sale({ endDate: null })], AFTER);
  expect(flashSale.phase).toBe("running");
  expect(flashSale.countdownTo).toBeNull();
  expect(flashSale.changesAt).toBeNull();
});

test("thiếu ngày bắt đầu thì đã chạy", () => {
  expect(pickFlashSale([sale({ startDate: null })], BEFORE).phase).toBe("running");
});

test("không làm mất ưu đãi riêng cao hơn flash sale", () => {
  const p = { ...product, percentDiscount: 50 };
  expect(priceAt([sale()], DURING, p).percentDiscount).toBe(50);
});

test("sản phẩm ngoài event giữ mức giảm riêng", () => {
  const priced = priceAt([sale()], DURING, { ...product, id: "khac" });
  expect(priced.percentDiscount).toBe(10);
  expect(priced.isInFlashSale).toBe(false);
});

test("đánh dấu sắp sale, bỏ đánh dấu khi đã hết", () => {
  expect(priceAt([sale()], BEFORE).isFlashSaleUpcoming).toBe(true);
  expect(priceAt([sale()], AFTER).isInFlashSale).toBe(false);
});

test("event đã hết hạn không che event đang chạy", () => {
  const expired = sale({ endDate: "2026-06-05T09:00:00", discountPercent: 90 });
  expect(priceAt([expired, sale()], DURING).percentDiscount).toBe(35);
});

test("chọn event sắp chạy gần nhất", () => {
  const later = sale({ startDate: "2026-06-05T10:00:00" });
  expect(pickFlashSale([later, sale()], BEFORE).countdownTo).toBe(START);
});

test("báo mốc đổi trạng thái kế tiếp", () => {
  expect(pickFlashSale([sale()], BEFORE).changesAt).toBe(new Date(START).getTime());
  expect(pickFlashSale([sale()], DURING).changesAt).toBe(new Date(END).getTime());
});

test("không có event nào được bật", () => {
  expect(pickFlashSale([], DURING)).toBeNull();
  expect(pickFlashSale(undefined, DURING)).toBeNull();
  expect(pickFlashSale([sale({ active: false })], DURING)).toBeNull();
  expect(priceProduct(product, null).salePrice).toBe(90000);
});

test("nhận _id và làm tròn đến đồng", () => {
  expect(priceAt([sale()], DURING, { _id: "p1", price: 100000 }).id).toBe("p1");
  expect(getSalePrice({ price: 99999, percentDiscount: 35 })).toBe(64999);
  expect(getSalePrice({ price: 100000 })).toBe(100000);
});

test("tồn kho trừ hàng đã bán, không bao giờ âm", () => {
  const stockOf = (over) => priceProduct({ ...product, ...over }, null).stock;
  expect(stockOf({ quantity: 10, purchaseCount: 3 })).toBe(7);
  expect(stockOf({ quantity: 3, purchaseCount: 5 })).toBe(0);
  expect(stockOf({ quantity: 4, purchaseCount: undefined })).toBe(4);
  expect(stockOf({ quantity: undefined })).toBe(0);
});
