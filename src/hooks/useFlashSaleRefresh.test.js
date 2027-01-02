import { act, render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { useCatalog } from "./useCatalog";
import useFlashSaleRefresh from "./useFlashSaleRefresh";
import { getFlashSale } from "../services/eventService";
import { getProduct } from "../services/productService";

jest.mock("../services/eventService", () => ({ getFlashSale: jest.fn() }));
jest.mock("../services/productService", () => ({
  getProduct: jest.fn(),
  getProductById: jest.fn(),
}));
jest.mock("../services/categoryService", () => ({ getAllCategories: jest.fn() }));
jest.mock("../services/sectionService", () => ({ getAllSections: jest.fn() }));
jest.mock("../services/tagService", () => ({ getAllTags: jest.fn() }));
jest.mock("../services/searchService", () => ({ __esModule: true, default: jest.fn() }));

const MINUTE = 60 * 1000;
const inMs = (ms) => new Date(Date.now() + ms).toISOString();
const product = (salePrice) => ({ id: "p", price: 100, salePrice, stock: 1 });

let shown;
const Probe = () => {
  useFlashSaleRefresh();
  shown = useCatalog().products[0]?.salePrice;
  return null;
};
const open = async () => {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Probe />
    </QueryClientProvider>,
  );
  await pass(0);
};
// Tua từng nhịp nhỏ để promise giữa các nhịp kịp chạy
const pass = (ms) =>
  act(async () => {
    for (let left = ms; left >= 0; left -= 500) {
      for (let i = 0; i < 10; i += 1) await Promise.resolve();
      if (left > 0) jest.advanceTimersByTime(Math.min(left, 500));
    }
  });

beforeEach(() => {
  jest.useFakeTimers();
  getFlashSale.mockReset();
  getProduct.mockReset();
});
afterEach(() => jest.useRealTimers());

test("tới giờ flash sale thì lấy lại giá từ server", async () => {
  getFlashSale
    .mockResolvedValueOnce({ phase: "upcoming", changesAt: inMs(MINUTE) })
    .mockResolvedValue({ phase: "running", changesAt: null });
  getProduct
    .mockResolvedValueOnce({ success: true, data: [product(100)] })
    .mockResolvedValue({ success: true, data: [product(65)] });

  await open();
  await pass(MINUTE - 1000);
  expect(shown).toBe(100);
  expect(getProduct).toHaveBeenCalledTimes(1);

  await pass(3000);
  expect(shown).toBe(65);
  await pass(10 * MINUTE);
  expect(getProduct).toHaveBeenCalledTimes(2);
});

test("đồng hồ máy khách chạy nhanh thì hỏi lại thưa, không gọi dồn dập", async () => {
  const past = inMs(-MINUTE);
  getFlashSale.mockImplementation(async () => ({ phase: "upcoming", changesAt: past }));
  getProduct.mockResolvedValue({ success: true, data: [product(100)] });

  await open();
  await pass(MINUTE);
  const calls = getFlashSale.mock.calls.length;
  expect(calls).toBeGreaterThanOrEqual(2);
  expect(calls).toBeLessThanOrEqual(4);
});

test("tới giờ mà mạng lỗi thì thử lại cho tới khi có giá mới", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  getFlashSale
    .mockResolvedValueOnce({ phase: "upcoming", changesAt: inMs(MINUTE) })
    .mockRejectedValueOnce(new Error("mất mạng"))
    .mockResolvedValue({ phase: "running", changesAt: null });
  getProduct
    .mockResolvedValueOnce({ success: true, data: [product(100)] })
    .mockRejectedValueOnce(new Error("mất mạng"))
    .mockResolvedValue({ success: true, data: [product(65)] });

  await open();
  await pass(MINUTE + 2000);
  expect(shown).toBe(100);
  await pass(MINUTE);
  expect(shown).toBe(65);
});
