# pharmacy-ui — Tài liệu Frontend (Cửa hàng / Khách hàng)

Website bán thuốc dành cho **khách hàng**. Gọi chung 1 backend REST (`/api/...`) với dự án quản trị `pharmacy-hub-main`.

## 1. Tech stack & thư viện

| Nhóm | Thư viện | Dùng để |
|---|---|---|
| Framework | `react` 19, `react-dom` | UI, function component + hooks |
| Build | `react-scripts` 5 (Create React App) | `npm start / build / test`, Webpack + Babel + ESLint (`react-app`) |
| Routing | `react-router-dom` 7 | `BrowserRouter`, `Routes`, nested route, `useNavigate`, `useLocation`, `useSearchParams` |
| HTTP | `axios` | Instance `HttpRequest` + interceptor gắn Bearer token |
| Cookie | `js-cookie` | Lưu JWT (`token`) |
| Style | `sass` + `sass-loader`, `classnames` (`classnames/bind`), `normalize.css` | CSS Modules SCSS (`*.module.scss`) + `cx()` |
| Icon | `@fortawesome/*` (solid, regular), `react-icons` | Icon (chủ yếu FontAwesome) |
| Tooltip/Popper | `@tippyjs/react` (+ `/headless`), `tippy.js` | Tooltip, dropdown tài khoản, popup kết quả tìm kiếm |
| Toast | `react-toastify` | Thông báo, bọc qua Context |
| Kiểm tra props | `prop-types` | Validate props |
| Test | `@testing-library/react`, `jest-dom`, `user-event` | Test (hiện chỉ có `App.test.js` mặc định) |
| Đo hiệu năng | `web-vitals` | `reportWebVitals` |

Deploy: Netlify (`netlify.toml`: `npm run build`, publish `build`).

## 2. Cấu trúc thư mục (`src/`)

```
index.js              # Entry: StrictMode > GlobalStyle > App
App.js                # Router + ToastProvider + render routes động
routes/index.js       # publicRoutes (+ privateRoutes rỗng)
configs/routes.js     # Hằng số đường dẫn (config.routes.home...)
contexts/ToastProvider.js
hooks/                # useDebounce, useAuthLocation (useLocation.js)
utils/HttpRequests.js # axios instance + get/post/put
services/*Service.js  # 1 file / nhóm API
layouts/
  DefautLayout/       # Header + Navbar + <main> + Footer + ChatBot  (tên thư mục viết sai chính tả "Defaut")
  components/         # Header, Navbar, Search, Footer, ChatBot, Sidebar, HeroBanner, BannerSlider/Grid, TagsContent, Event, CardContent, BlogContent
components/           # Component dùng lại: Button, ProductCard, ProductItem, ItemPreview, CountDown, Loading, Logo, Popper, ScrollToTop, GlobalStyle, BlogCard
pages/                # Home, Login, Register, Cart, Payment (+PaymentResult), ProductsList, ProductDetail, SuperHotDeal, Location, Profile (Account/Address/Order)
assets/images/        # Ảnh banner, sản phẩm, manufacturer, logo, payment
```

Mỗi component/page: `index.js` + `X.module.scss`.

## 3. Routing

`configs/routes.js` → `routes/index.js` → `App.js` lặp qua mảng, bọc mỗi page trong `<DefaultLayout>`.

| Path | Page | Ghi chú |
|---|---|---|
| `/` | Home | Render các section theo cấu hình từ API |
| `/login`, `/register` | Login, Register | |
| `/cart` | Cart | |
| `/products` | ProductsList | Query: `?category=<slug>`, `?search=<từ khoá>` |
| `/product/:id` | ProductDetail | Có "Mua ngay" |
| `/payment` | Payment | `location.state.isBuyNow` |
| `/payment/result` | PaymentResult | COD (state) hoặc VNPay (query `vnp_*`) |
| `/super-hot-deal` | SuperHotDeal | Flash sale |
| `/location` | Location | Tìm nhà thuốc |
| `/profile` + `thong-tin-ca-nhan` / `dia-chi` / `don-hang` | Profile (nested) | `children` render qua `<Outlet/>` |

- `ScrollToTop`: cuộn lên đầu mỗi khi đổi route.
- `useAuthLocation`: cho biết đang ở trang auth (`/login`, `/register`, `/cart`).
- Hiện **không có route guard**; `privateRoutes` để trống. Trang cần đăng nhập tự dựa vào API trả lỗi 401.

## 4. Tầng gọi API

`utils/HttpRequests.js`
- `baseURL = https://pharmacy-webapp-backend-nh7b.onrender.com/api` (có dòng comment cho `http://localhost:8080/api`).
- Interceptor request: đọc `Cookies.get("token")` → `Authorization: Bearer <token>`.
- Helper `get/post/put` trả về `response.data` (tức body `{ success, message, data }`). `delete` gọi qua `HttpRequest.delete` (trả `AxiosResponse`).
- Component truy cập dữ liệu bằng `res.data` / `res.success`.

Services:

| File | Endpoint chính |
|---|---|
| authService | `POST /auth/login`, `/auth/register`, `/auth/logout` |
| userService | `GET /user/profile`, `PUT /user/update-profile`, CRUD `/shipping-address/...` |
| productService / categoryService / manufactorsService / searchService | Sản phẩm, danh mục, nhà sản xuất, tìm kiếm |
| cartService | `/shopping-cart/{create,add-product-to,decrease-product-from,remove-product-from,clear,get}-shopping-cart` (dùng query `productId`, `quantity`); `getCartCount` = số key trong `items`, lỗi → 0 |
| orderService | `GET /bill/my-orders`, `GET /bill/:id`, `PUT /bill/:id/cancel`, `PUT /bill/:id/update-order-status?orderStatus=5` (trả hàng), `update-payment-status?paymentStatus=1` |
| paymentService | `POST /bill/check-out` (từ giỏ), `POST /bill/buy-now` |
| eventService / sectionService / tagService | Flash sale, cấu hình section & tag trang chủ |
| chatbotService | `POST /chat?message=...` + header `X-Session-Id`; `POST /chat/delete-session` |

Mẫu service: `try { ... } catch (e) { console.error(e); throw e; }` — lỗi được ném lại cho component xử lý bằng toast.

## 5. Xác thực & lưu trữ phía client

| Key | Nơi | Nội dung / vòng đời |
|---|---|---|
| `token` | Cookie | JWT, set khi login (Login page), xoá khi logout |
| `username` | localStorage | Hiển thị tên ở Header/Navbar |
| `chat_session_id` | localStorage | UUID phiên chatbot (`crypto.randomUUID()`), xoá khi logout (kèm gọi `deleteChatbotSession`) |
| `selectedProducts` | localStorage | Sản phẩm được chọn ở Cart / "Mua ngay" → đọc ở Payment & PaymentResult; xoá khi đặt hàng xong |
| `billId` | sessionStorage | Id đơn trước khi redirect sang VNPay, đọc lại ở PaymentResult |

Trạng thái đăng nhập = `!!Cookies.get("token")` (Header/Navbar tự đọc, không có AuthContext).
Logout xuất hiện ở Header, Navbar, Sidebar (lặp logic: xoá cookie + 2 key localStorage).

## 6. State management & kỹ thuật xử lý

Không dùng Redux/React Query. Chỉ `useState/useEffect/useCallback/useMemo/useRef` + 1 Context.

- **ToastContext** (`contexts/ToastProvider.js`): cung cấp `{ toast }` của react-toastify + `<ToastContainer/>`. Dùng: `const { toast } = useContext(ToastContext); toast.success(...)`.
- **Event bus qua `window`** (CustomEvent) để giao tiếp giữa component xa nhau:
  - `open-chatbot` — TagsContent (tag "Tư vấn ngay") → ChatBot mở cửa sổ.
  - `cart-updated` — sau khi đổi giỏ / thanh toán VNPay → Header tải lại số lượng giỏ (`loadCartCount`).
- **Debounce**: `useDebounce(value, delay)`; Search 700 ms, validate form địa chỉ 100 ms.
- **Search** (`layouts/components/Search`): input → debounce → `searchService` → popup `HeadlessTippy` (`interactive`, `onClickOutside`); nút "Xem kết quả" `navigate('/products?search=..', { state: { searchResult, searchValue } })`. `ProductsList` đọc kết quả từ `location.state`, nên **vào thẳng URL `?search=` mà không qua popup sẽ thiếu dữ liệu** (`[...passedSearchResult]` lỗi).
- **Lọc/sắp xếp/phân trang phía client** (`ProductsList`): lấy toàn bộ sản phẩm một lần, lọc theo `category` slug, brand (`selectedBrands`), khoảng giá (`lt100`, `100-300`, ...), sắp xếp (`bestseller`, giá tăng/giảm, mới), cắt trang `itemsPerPage = 9`.
- **Flash sale** (dùng ở Home, ProductsList, Cart, SuperHotDeal): `Promise.all([getProduct(), getAllEvent()])` → lấy event `active` đầu tiên → so `startDate/endDate` với `now` → `isFlashSaleUpcoming` / `isFlashSaleActive` → giảm giá hiệu lực = `max(percentDiscount, event.discountPercent)` nếu sản phẩm nằm trong `event.productIds`. Logic này đang **copy ở nhiều trang** (nên tách hook/util).
- **CountDown**: `setInterval` 1 s tính `h:m:s` còn lại tới `endDate`, dọn timer ở cleanup.
- **Giá**: `price * (1 - percentDiscount/100)`; định dạng `toLocaleString("vi-VN")` + `₫`.
- **Cart**: chọn nhiều item bằng `Set`, trạng thái loading theo từng dòng (`loadingItemId`, `loadingAction`), sửa số lượng trực tiếp (`editingId`, `editQty`); khi "Mua hàng" lưu `selectedProducts` rồi sang `/payment`.
- **Payment**: nạp địa chỉ (`getAllShippingAddresses`, mặc định `isDefault`), thêm địa chỉ ngay trong trang, `paymentMethod` 1 = COD / 2 = VNPay, `note`. Validate tên (chỉ chữ) & SĐT (chỉ số) bằng regex + debounce; `isSubmitting` khoá nút. Mua ngay → `buyNow`, còn lại → `checkOut`. COD → `navigate('/payment/result', { state })`; VNPay → lưu `billId` rồi redirect sang URL thanh toán backend trả về.
- **PaymentResult**: VNPay redirect về kèm `vnp_ResponseCode` (`"00"` = thành công), `vnp_Amount` (÷100), `vnp_BankCode`, `vnp_TransactionNo`. Khi thành công: `updatePaymentStatus(billId)` → `removeProductFromCart` từng sản phẩm đã chọn → dọn storage → phát `cart-updated`.
- **ChatBot**: lưu `messages`, `loading`; Enter gửi, Shift+Enter xuống dòng; tự cuộn xuống cuối bằng `scrollIntoView`; `sessionId` giữ trong `useRef`.
- **ProductDetail**: gallery ảnh + kính lúp zoom dùng `useRef` + `requestAnimationFrame` để mượt (`magnifierImgRef`, `rafIdRef`).
- **HeroBanner**: slider tự chạy bằng `setInterval`, `useCallback` cho `next/prev/goTo/resetTimer`.
- **Home**: lấy cấu hình section/tag từ API (`sectionService`, `tagService`, trường `type`, `enabled`, `order`) rồi render động; `TagsContent` map `type` → icon + hành động (`TAG_CONFIG`: `openProductList`, `openChatbot`, `openMyOrders`, `openSuperDeal`, `openLocation`).

## 7. Styling

- CSS Modules SCSS cho từng component: `import styles from './X.module.scss'; const cx = classNames.bind(styles); cx('a', { b: cond })`.
- `GlobalStyle.scss` (import qua component `GlobalStyle`) + `normalize.css` + `index.css`.
- Responsive: Navbar có mobile menu (`mobileMenuOpen` trong `DefaultLayout`), bộ lọc `showFilter` trên mobile ở ProductsList.

## 8. Lệnh chạy

```bash
cd pharmacy-ui
npm install
npm start        # http://localhost:3000
npm run build    # → build/
npm test
```

Đổi backend: sửa `baseURL` trong `src/utils/HttpRequests.js`.

## 9. Điểm cần lưu ý / nợ kỹ thuật

- Logic flash sale + tính giá lặp ở 4 trang → nên tách `useFlashSale()` / `utils/price.js`.
- Logout lặp ở 3 nơi → nên tách `useAuth`/AuthContext.
- Chưa có route guard; token nằm trong cookie không `secure`/`sameSite`.
- `ProductsList` phụ thuộc `location.state` cho kết quả tìm kiếm (mất khi reload).
- Chưa có xử lý 401 toàn cục (interceptor response) → token hết hạn không tự đăng xuất.
- Hằng `CITIES`/`DISTRICTS` trong Payment hardcode; có hook `useLocation.js` tên dễ nhầm với hook của router (export là `useAuthLocation`).
- `HeaderTest` và `contexts/index.js`, `pages/index.js` đang trống.
