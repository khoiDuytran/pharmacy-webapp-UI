import signOut from "./signOut";
import { logout } from "./authService";
import { deleteChatbotSession } from "./chatbotService";
import { getAccessToken } from "../utils/tokenStorage";
import {
  clearSession,
  getUsername,
  isLoggedIn,
  setChatSessionId,
  startSession,
} from "../utils/session";
import Cookies from "js-cookie";

jest.mock("./authService", () => ({ logout: jest.fn() }));
jest.mock("./chatbotService", () => ({ deleteChatbotSession: jest.fn() }));

beforeEach(() => {
  clearSession();
  startSession({ token: "a", refreshToken: "r", username: "lan" });
  logout.mockResolvedValue({});
  deleteChatbotSession.mockResolvedValue(true);
});
afterEach(() => jest.useRealTimers());

test("token vẫn còn khi gọi server, và bị xoá sau đó", async () => {
  let tokenAtCall;
  logout.mockImplementation(async () => {
    await Promise.resolve(); // interceptor của axios đọc token ở microtask sau
    tokenAtCall = getAccessToken();
  });
  const redirect = jest.fn();
  await signOut(redirect);
  expect(tokenAtCall).toBe("a");
  expect(isLoggedIn()).toBe(false);
  expect(getUsername()).toBe("");
  expect(redirect).toHaveBeenCalledTimes(1);
});

test("xoá phiên chat trên server nếu có", async () => {
  setChatSessionId("chat-1");
  await signOut(jest.fn());
  expect(deleteChatbotSession).toHaveBeenCalledWith("chat-1");
});

test("server lỗi vẫn đăng xuất ở máy", async () => {
  logout.mockRejectedValue(new Error("500"));
  await signOut(jest.fn());
  expect(isLoggedIn()).toBe(false);
});

test("server treo thì không chờ mãi", async () => {
  jest.useFakeTimers();
  logout.mockReturnValue(new Promise(() => {}));
  const redirect = jest.fn();
  const done = signOut(redirect);
  jest.advanceTimersByTime(2000);
  await done;
  expect(redirect).toHaveBeenCalled();
});

test("chỉ còn refresh token vẫn là đang đăng nhập", () => {
  Cookies.remove("token");
  expect(isLoggedIn()).toBe(true);
});
