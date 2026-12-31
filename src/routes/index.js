import { lazy } from "react";

import config from "../configs";
import Profile from "../pages/Profile";

// Trang dùng antd được tải riêng để không làm nặng lần mở web đầu tiên
const Home = lazy(() => import("../pages/Home"));
const SuperHotDeal = lazy(() => import("../pages/SuperHotDeal"));
const Location = lazy(() => import("../pages/Location"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Cart = lazy(() => import("../pages/Cart"));
const ProductsList = lazy(() => import("../pages/ProductsList"));
const ProductDetail = lazy(() => import("../pages/ProductDetail"));
const Payment = lazy(() => import("../pages/Payment"));
const PaymentResult = lazy(() => import("../pages/Payment/PaymentResult"));
const Account = lazy(() => import("../pages/Profile/Account"));
const Address = lazy(() => import("../pages/Profile/Address"));
const Order = lazy(() => import("../pages/Profile/Order"));

const publicRoutes = [
  { path: config.routes.home, component: Home },
  { path: config.routes.login, component: Login },
  { path: config.routes.register, component: Register },
  { path: config.routes.cart, component: Cart },
  {
    path: config.routes.profile,
    component: Profile,
    children: [
      {
        path: "thong-tin-ca-nhan",
        component: Account,
      },
      {
        path: "dia-chi",
        component: Address,
      },
      {
        path: "don-hang",
        component: Order,
      },
    ],
  },
  { path: config.routes.productsList, component: ProductsList },
  { path: config.routes.productDetail, component: ProductDetail },
  { path: config.routes.payment, component: Payment },
  { path: config.routes.paymentResult, component: PaymentResult },
  { path: config.routes.location, component: Location },
  { path: config.routes.superhotdeal, component: SuperHotDeal },
];

const privateRoutes = [];

export { publicRoutes, privateRoutes };
