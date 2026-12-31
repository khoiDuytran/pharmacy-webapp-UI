import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./tokenStorage";
import { authPath } from "./returnPath";
import { clearSession, isLoggedIn } from "./session";

const BASE_URL = "https://pharmacy-webapp-backend-nh7b.onrender.com/api";
// const BASE_URL = "http://localhost:8080/api";

const REFRESH_PATH = "/auth/refresh-token";
// Các endpoint không được tự refresh khi gặp 401 (sai mật khẩu, v.v.)
const AUTH_PATHS = ["/auth/login", "/auth/register", REFRESH_PATH];

const HttpRequest = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Gắn access token vào mọi request
HttpRequest.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ---- Refresh token: chỉ gọi 1 lần, các request 401 khác chờ chung kết quả ----
let refreshPromise = null;

const forceLogout = () => {
  clearSession();
  if (window.location.pathname !== "/login") {
    window.location.href = authPath(window.location);
  }
};

const refreshAccessToken = () => {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return Promise.reject(new Error("No refresh token"));

    // Dùng axios thuần để không bị interceptor của HttpRequest lặp vô hạn
    refreshPromise = axios
      .post(`${BASE_URL}${REFRESH_PATH}`, { refreshToken })
      .then((res) => {
        const data = res.data?.data;
        if (!data?.token) throw new Error("Invalid refresh response");
        setTokens({
          token: data.token,
          // Backend có thể xoay (rotate) refresh token; nếu không trả thì giữ cái cũ
          refreshToken: data.refreshToken || refreshToken,
        });
        return data.token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

HttpRequest.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isAuthCall = AUTH_PATHS.some((p) => original?.url?.includes(p));

    if (status !== 401 || !original || original._retry || isAuthCall) {
      return Promise.reject(error);
    }
    // Chưa đăng nhập (không có token nào) → để component tự xử lý
    if (!isLoggedIn()) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      const newToken = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${newToken}`;
      return HttpRequest(original);
    } catch (refreshError) {
      forceLogout();
      return Promise.reject(refreshError);
    }
  },
);

export const get = async (path, options = {}) => {
  const response = await HttpRequest.get(path, options);
  return response.data;
};

export const post = async (path, data = {}, options = {}) => {
  const response = await HttpRequest.post(path, data, options);
  return response.data;
};

export const put = async (path, data = {}, options = {}) => {
  const response = await HttpRequest.put(path, data, options);
  return response.data;
};

export default HttpRequest;
