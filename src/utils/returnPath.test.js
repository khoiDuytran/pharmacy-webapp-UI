import { authPath, getReturnPath } from "./returnPath";

const at = (path) => {
  const { pathname, search } = new URL(path, "http://x");
  return { pathname, search };
};
const returnFrom = (path) => getReturnPath(at(path).search);

test("quay lại đúng trang, giữ cả tham số", () => {
  const from = "/products?category=tu-thuoc&sort=a&b=1";
  expect(returnFrom(authPath(at(from)))).toBe(from);
});

test("trang chủ thì không cần tham số", () => {
  expect(authPath(at("/"))).toBe("/login");
  expect(returnFrom("/login")).toBe("/");
});

test("chuyển qua lại đăng nhập/đăng ký không mất trang cần về", () => {
  const login = authPath(at("/product/1"));
  const register = authPath(at(login), "/register");
  expect(register).toMatch(/^\/register\?/);
  expect(returnFrom(authPath(at(register)))).toBe("/product/1");
});

test.each([
  "//evil.com",
  "/\\evil.com",
  "/\t/evil.com",
  "https://evil.com",
  "data:text/html,x",
  "evil",
  "/login?next=/cart",
])("từ chối %j", (next) => {
  expect(getReturnPath(`?${new URLSearchParams({ next })}`)).toBe("/");
});
