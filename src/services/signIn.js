import { login, register } from "./authService";
import { createCart, getCart } from "./cartService";
import { startSession } from "../utils/session";

// Backend trả lời bằng tiếng Anh
const TRANSLATIONS = [
  [
    /invalid (username|password)|n[o']t (exist|found)/i,
    "Tên đăng nhập hoặc mật khẩu không đúng",
  ],
  [/exist|already|taken/i, "Tên đăng nhập này đã có người dùng"],
];

const translate = (message, fallback) =>
  TRANSLATIONS.find(([pattern]) => pattern.test(message))?.[1] ||
  message ||
  fallback;

// Mọi lỗi ném ra đều có message hiện thẳng cho khách được
const call = async (send, fallback) => {
  let res;
  try {
    res = await send();
  } catch (error) {
    if (!error.response) {
      throw new Error("Không kết nối được máy chủ, vui lòng thử lại.");
    }
    throw new Error(translate(error.response.data?.message, fallback));
  }
  if (!res?.success) throw new Error(translate(res?.message, fallback));
  return res.data;
};

// Tài khoản mới chưa có giỏ. Lỗi ở đây không được chặn việc đăng nhập.
const ensureCart = async () => {
  try {
    const hasCart = await getCart().then(
      (res) => !!res?.data,
      (error) => {
        if (error.response?.status === 404) return false;
        throw error;
      },
    );
    if (!hasCart) await createCart();
  } catch (error) {
    console.error("Không chuẩn bị được giỏ hàng", error);
  }
};

/** Đăng nhập và mở phiên. */
export const signIn = async ({ username, password }) => {
  const fallback = "Đăng nhập thất bại, vui lòng thử lại.";
  const data = await call(() => login(username, password), fallback);
  if (!data?.token) throw new Error(fallback);
  startSession({
    token: data.token,
    refreshToken: data.refreshToken,
    username,
  });
  await ensureCart();
};

/** Tạo tài khoản; khách vẫn phải đăng nhập sau đó. */
export const signUp = ({ username, password }) =>
  call(
    () => register(username, password),
    "Đăng ký thất bại, vui lòng thử lại.",
  );
