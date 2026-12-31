import createCartSync from "./cartSync";

const ok = { success: true };
const setup = (overrides) => {
  const deps = {
    increase: jest.fn().mockResolvedValue(ok),
    decrease: jest.fn().mockResolvedValue(ok),
    onError: jest.fn(),
    ...overrides,
  };
  const sync = createCartSync(deps);
  sync.load({ a: 2, b: 1 });
  return { sync, ...deps };
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("bấm + nhiều lần chỉ gửi một request với tổng chênh lệch", async () => {
  const { sync, increase } = setup();
  sync.set("a", 3);
  sync.set("a", 4);
  expect(sync.set("a", 5)).toEqual({ a: 5, b: 1 });
  jest.advanceTimersByTime(400);
  await sync.flush();
  expect(increase.mock.calls).toEqual([["a", 3]]);
});

test("giảm số lượng gọi decrease; quay về số cũ thì không gọi gì", async () => {
  const { sync, increase, decrease } = setup();
  sync.set("a", 1);
  await sync.flush();
  expect(decrease.mock.calls).toEqual([["a", 1]]);
  sync.set("b", 2);
  sync.set("b", 1);
  await sync.flush();
  expect(increase).not.toHaveBeenCalled();
});

test("đổi tiếp khi request đang chạy thì gửi phần còn lại sau đó", async () => {
  let finish;
  const increase = jest
    .fn()
    .mockImplementationOnce(() => new Promise((r) => (finish = () => r(ok))))
    .mockResolvedValue(ok);
  const { sync } = setup({ increase });
  sync.set("a", 3);
  const first = sync.flush();
  sync.set("a", 6);
  expect(increase).toHaveBeenCalledTimes(1);
  finish();
  await first;
  expect(increase.mock.calls).toEqual([["a", 1], ["a", 3]]);
});

test("lỗi thì trả về số cũ và flush báo false", async () => {
  const { sync, onError } = setup({
    increase: jest.fn().mockResolvedValue({ success: false }),
  });
  sync.set("a", 9);
  expect(await sync.flush()).toBe(false);
  expect(onError).toHaveBeenCalledTimes(1);
  expect(sync.load({ a: 2, b: 1 })).toEqual({ a: 2, b: 1 });
});

test("xoá sản phẩm thì không gửi thay đổi đang chờ", async () => {
  const { sync, increase } = setup();
  sync.set("a", 5);
  await sync.forget("a");
  jest.advanceTimersByTime(1000);
  expect(await sync.flush()).toBe(true);
  expect(increase).not.toHaveBeenCalled();
});

test("tải lại giỏ không làm mất thay đổi chưa gửi", () => {
  const { sync } = setup();
  sync.set("a", 7);
  expect(sync.load({ a: 2, b: 3 })).toEqual({ a: 7, b: 3 });
});
