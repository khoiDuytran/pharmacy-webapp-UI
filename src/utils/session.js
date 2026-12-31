// Nơi duy nhất sở hữu dữ liệu phiên đăng nhập ở phía trình duyệt.
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./tokenStorage";

const USERNAME_KEY = "username";
const CHAT_KEY = "chat_session_id";

// Access token mất khi đóng trình duyệt, nhưng còn refresh token
// thì request kế tiếp sẽ tự xin lại, nên vẫn là đang đăng nhập.
export const isLoggedIn = () => !!(getAccessToken() || getRefreshToken());

export const getUsername = () => localStorage.getItem(USERNAME_KEY) || "";

export const getChatSessionId = () => localStorage.getItem(CHAT_KEY);

export const setChatSessionId = (id) => localStorage.setItem(CHAT_KEY, id);

export const startSession = ({ token, refreshToken, username }) => {
  setTokens({ token, refreshToken });
  localStorage.setItem(USERNAME_KEY, username);
};

/** Xoá mọi dữ liệu phiên ở máy. Muốn đăng xuất thì dùng signOut. */
export const clearSession = () => {
  clearTokens();
  localStorage.removeItem(USERNAME_KEY);
  localStorage.removeItem(CHAT_KEY);
};
