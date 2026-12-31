import {
  customPrice,
  readParams,
  withoutFilters,
  withParams,
} from "./listParams";

const at = (query) => new URLSearchParams(query);

test("đọc mặc định khi URL trống hoặc page sai", () => {
  expect(readParams(at(""))).toEqual({
    categorySlug: "",
    search: "",
    brands: [],
    price: { option: "", min: "", max: "" },
    sortType: "bestseller",
    page: 1,
  });
  expect(readParams(at("page=-3")).page).toBe(1);
  expect(readParams(at("page=abc")).page).toBe(1);
});

test("nhiều thương hiệu, tên có khoảng trắng và dấu &", () => {
  const params = withParams(at("category=x"), { brand: ["PEARLIE WHITE", "A&B"] });
  expect(readParams(at(params.toString()))).toMatchObject({
    categorySlug: "x",
    brands: ["PEARLIE WHITE", "A&B"],
  });
});

test("đổi bộ lọc thì về trang 1, đổi trang thì giữ bộ lọc", () => {
  expect(withParams(at("page=3&brand=A"), { sort: "newest" }).toString()).toBe(
    "brand=A&sort=newest",
  );
  expect(withParams(at("brand=A"), { page: 2 }).toString()).toBe("brand=A&page=2");
});

test("bỏ bộ lọc vẫn giữ danh mục, từ khoá, sắp xếp", () => {
  const params = at("category=x&search=y&sort=newest&brand=A&price=lt100&min=1&max=2&page=2");
  expect(withoutFilters(params).toString()).toBe("category=x&search=y&sort=newest");
});

test("khoảng giá tự nhập thay mức có sẵn và tự đổi chỗ khi ngược", () => {
  expect(withParams(at("price=lt100"), customPrice(500, 100)).toString()).toBe(
    "min=100&max=500",
  );
  expect(withParams(at("min=1&max=2"), customPrice(null, 300)).toString()).toBe("max=300");
});
