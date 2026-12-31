import { groupOrders, toOrders } from "./orders";

jest.mock("../../../services/checkout", () => ({
  PAYMENT_METHOD: { COD: 1, VNPAY: 2 },
}));

const bill = (over) => ({
  id: "a",
  oderStatus: 0,
  paymentMethod: 1,
  paymentStatus: 0,
  products: { p1: 2 },
  createdAt: "2026-01-01T00:00:00Z",
  ...over,
});
const ids = (orders) => orders.map((o) => o.id);

test("ẩn đơn VNPay chưa trả tiền hoặc trả hỏng, giữ đơn COD chưa trả", () => {
  const orders = toOrders([
    bill({ id: "cod" }),
    bill({ id: "dở", paymentMethod: 2 }),
    bill({ id: "hỏng", paymentMethod: 2, paymentStatus: 2 }),
    bill({ id: "xong", paymentMethod: 2, paymentStatus: 1 }),
  ]);
  expect(ids(orders).sort()).toEqual(["cod", "xong"]);
});

test("đơn mới nhất trước, không phụ thuộc thứ tự API và không sửa dữ liệu gốc", () => {
  const bills = [
    bill({ id: "giữa", createdAt: "2026-02-01T00:00:00Z" }),
    bill({ id: "mới", createdAt: "2026-03-01T00:00:00Z" }),
    bill({ id: "không ngày", createdAt: null }),
    bill({ id: "cũ" }),
  ];
  expect(ids(toOrders(bills))).toEqual(["mới", "giữa", "cũ", "không ngày"]);
  expect(bills[0].id).toBe("giữa");
});

test.each([
  [0, "cancel"],
  [1, "cancel"],
  [2, null],
  [3, "return"],
  [4, null],
  [5, null],
  [99, null],
])("trạng thái %s cho phép %s", (oderStatus, action) => {
  expect(toOrders([bill({ oderStatus })])[0].action).toBe(action);
});

test("đơn thiếu dữ liệu không làm hỏng trang", () => {
  const [order] = toOrders([{ id: "x", oderStatus: 99 }]);
  expect(order).toMatchObject({ items: [], createdAt: null });
  expect(order.statusInfo.label).toBe("Không rõ");
});

test("chia đơn theo tab", () => {
  const groups = groupOrders(
    toOrders([bill({ id: "a" }), bill({ id: "b", oderStatus: 4 })]),
  );
  const count = Object.fromEntries(
    groups.map((g) => [g.label, g.orders.length]),
  );
  expect(count).toEqual({
    "Tất cả": 2,
    "Chờ xác nhận": 1,
    "Chờ giao": 0,
    "Đang giao": 0,
    "Đã giao": 0,
    "Trả hàng": 0,
    "Đã hủy": 1,
  });
});
