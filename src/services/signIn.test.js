import { signIn, signUp } from "./signIn";
import { login, register } from "./authService";
import { createCart, getCart } from "./cartService";
import { clearSession, getUsername, isLoggedIn } from "../utils/session";

jest.mock("./authService", () => ({ login: jest.fn(), register: jest.fn() }));
jest.mock("./cartService", () => ({ getCart: jest.fn(), createCart: jest.fn() }));

const lan = { username: "lan", password: "p" };
const httpError = (status, message) =>
  Object.assign(new Error("http"), { response: { status, data: { message } } });

beforeEach(() => {
  clearSession();
  jest.resetAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
  login.mockResolvedValue({ success: true, data: { token: "t" } });
  getCart.mockResolvedValue({ data: {} });
  createCart.mockResolvedValue({ success: true });
});

test("mở phiên, không tạo lại giỏ đã có", async () => {
  await signIn(lan);
  expect(isLoggedIn()).toBe(true);
  expect(getUsername()).toBe("lan");
  expect(createCart).not.toHaveBeenCalled();
});

test("tạo giỏ khi API trả về rỗng hoặc 404", async () => {
  getCart.mockResolvedValue({ data: null });
  await signIn(lan);
  getCart.mockRejectedValue(httpError(404));
  await signIn(lan);
  expect(createCart).toHaveBeenCalledTimes(2);
});

test("lỗi giỏ hàng không chặn đăng nhập", async () => {
  getCart.mockRejectedValue(httpError(500));
  await signIn(lan);
  expect(isLoggedIn()).toBe(true);
  expect(createCart).not.toHaveBeenCalled();
});

test("sai mật khẩu báo tiếng Việt, mất mạng không báo sai mật khẩu", async () => {
  login.mockRejectedValue(httpError(400, "Invalid username or password"));
  await expect(signIn(lan)).rejects.toThrow("mật khẩu không đúng");
  login.mockRejectedValue(new Error("Network Error"));
  await expect(signIn(lan)).rejects.toThrow("Không kết nối được");
  expect(isLoggedIn()).toBe(false);
});

test("thành công mà thiếu token thì không coi là đã đăng nhập", async () => {
  login.mockResolvedValue({ success: true, data: null });
  await expect(signIn(lan)).rejects.toThrow("Đăng nhập thất bại");
});

test("đăng ký: báo lỗi cả khi API trả 200 kèm success false", async () => {
  register.mockResolvedValue({ success: false, message: "Username already exists" });
  await expect(signUp(lan)).rejects.toThrow("đã có người dùng");
  register.mockResolvedValue({ success: true });
  await expect(signUp(lan)).resolves.not.toThrow();
});
