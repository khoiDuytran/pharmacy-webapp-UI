// Nhớ trang khách đang xem khi đi đăng nhập, qua tham số ?next= trên URL.
const PARAM = "next";
const AUTH_PATHS = ["/login", "/register"];

// Chỉ nhận đường dẫn trong web, để link đăng nhập không bị lợi dụng đưa khách
// sang trang giả mạo (ví dụ ?next=//trang-xau.com)
const isInternal = (path) =>
  /^\/(?![/\\])/.test(path) &&
  new URL(path, window.location.origin).origin === window.location.origin &&
  !AUTH_PATHS.includes(path.split(/[?#]/)[0]);

/** Trang cần về sau khi đăng nhập, "/" nếu không có. */
export const getReturnPath = (search) => {
  const next = new URLSearchParams(search).get(PARAM) || "";
  return isInternal(next) ? next : "/";
};

/**
 * Link tới trang đăng nhập (hoặc đăng ký) từ `location`, xong sẽ quay lại đó.
 * Đang ở trang đăng nhập/đăng ký thì giữ nguyên trang cần về.
 */
export const authPath = ({ pathname, search }, target = "/login") => {
  const next = AUTH_PATHS.includes(pathname)
    ? getReturnPath(search)
    : pathname + search;
  return next === "/"
    ? target
    : `${target}?${new URLSearchParams({ [PARAM]: next })}`;
};
