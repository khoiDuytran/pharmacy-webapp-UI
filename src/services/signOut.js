import { logout } from "./authService";
import { deleteChatbotSession } from "./chatbotService";
import { clearSession, getChatSessionId } from "../utils/session";

const MAX_WAIT = 2000;

const goHome = () => {
  window.location.href = "/";
};

/**
 * Đăng xuất: báo server trước (request cần token còn hiệu lực), rồi mới xoá
 * phiên ở máy. Server lỗi hay chậm thì vẫn đăng xuất ở máy sau MAX_WAIT.
 */
const signOut = async (redirect = goHome) => {
  const chatSessionId = getChatSessionId();
  const requests = [logout()];
  if (chatSessionId) requests.push(deleteChatbotSession(chatSessionId));

  await Promise.race([
    Promise.allSettled(requests),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
  ]);

  clearSession();
  redirect();
};

export default signOut;
