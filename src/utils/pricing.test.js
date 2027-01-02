import { formatPrice, toProduct } from "./pricing";

const raw = {
  id: "p1",
  price: 100000,
  percentDiscount: 10,
  quantity: 292,
  purchaseCount: 60,
  salePrice: 65000,
  appliedDiscount: 35,
  stock: 292,
  flashSale: { phase: "running", countdownTo: "2027-01-02T14:00:00+07:00" },
};

test("dùng nguyên giá, mức giảm và tồn kho của server", () => {
  expect(toProduct(raw)).toMatchObject({
    salePrice: 65000,
    percentDiscount: 35,
    stock: 292, // không trừ thêm số đã bán
    isInFlashSale: true,
    isFlashSaleUpcoming: false,
  });
});

test("sắp flash sale: báo trước nhưng vẫn là giá hiện tại", () => {
  const product = toProduct({
    ...raw,
    salePrice: 90000,
    appliedDiscount: 10,
    flashSale: { phase: "upcoming", countdownTo: "2027-01-02T14:00:00+07:00" },
  });
  expect(product).toMatchObject({
    salePrice: 90000,
    percentDiscount: 10,
    isInFlashSale: true,
    isFlashSaleUpcoming: true,
  });
});

test("không có flash sale", () => {
  expect(toProduct({ ...raw, flashSale: null }).isInFlashSale).toBe(false);
});

test("định dạng tiền", () => {
  expect(formatPrice(65000)).toBe("65.000 ₫");
});
