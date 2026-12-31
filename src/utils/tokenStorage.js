import Cookies from "js-cookie";

const ACCESS_KEY = "token";
const REFRESH_KEY = "refresh_token";

export const getAccessToken = () => Cookies.get(ACCESS_KEY);
export const getRefreshToken = () => Cookies.get(REFRESH_KEY);

export const setTokens = ({ token, refreshToken }) => {
  if (token) Cookies.set(ACCESS_KEY, token);
  if (refreshToken) Cookies.set(REFRESH_KEY, refreshToken, { expires: 7 });
};

export const clearTokens = () => {
  Cookies.remove(ACCESS_KEY);
  Cookies.remove(REFRESH_KEY);
};
