// Luật của đơn hàng phía khách: đơn nào được hiện, đang ở đâu, được làm gì.
import { PAYMENT_METHOD } from "../../../services/checkout";

const STATUS = {
  PENDING: 0,
  CONFIRMED: 1,
  SHIPPING: 2,
  DELIVERED: 3,
  CANCELLED: 4,
  RETURNED: 5,
};

const PAYMENT_STATUS = { UNPAID: 0, PAID: 1, FAILED: 2 };

// Theo thứ tự hiện trên các tab
const STATUSES = [
  { value: STATUS.PENDING, label: "Chờ xác nhận", color: "gold" },
  { value: STATUS.CONFIRMED, label: "Chờ giao", color: "blue" },
  { value: STATUS.SHIPPING, label: "Đang giao", color: "cyan" },
  { value: STATUS.DELIVERED, label: "Đã giao", color: "green" },
  { value: STATUS.RETURNED, label: "Trả hàng", color: "purple" },
  { value: STATUS.CANCELLED, label: "Đã hủy", color: "red" },
];

// Cùng mã với trang quản trị
const PAYMENT_STATUS_LABEL = {
  0: "Chưa thanh toán",
  1: "Đã thanh toán",
  2: "Thanh toán thất bại",
  3: "Đã hoàn tiền",
  4: "Đã hủy thanh toán",
};

const PAYMENT_METHOD_LABEL = {
  [PAYMENT_METHOD.COD]: "Thanh toán khi nhận hàng",
  [PAYMENT_METHOD.VNPAY]: "VNPay",
};

// Khách bỏ dở ở VNPay vẫn để lại đơn trên server
const isAbandoned = ({ paymentMethod, paymentStatus }) =>
  paymentMethod === PAYMENT_METHOD.VNPAY &&
  (paymentStatus === PAYMENT_STATUS.UNPAID ||
    paymentStatus === PAYMENT_STATUS.FAILED);

const timeOf = ({ createdAt }) => Date.parse(createdAt) || 0;

const actionOf = (status) => {
  if (status === STATUS.PENDING || status === STATUS.CONFIRMED) return "cancel";
  if (status === STATUS.DELIVERED) return "return";
  return null;
};

/**
 * Đơn từ API → đơn để hiển thị, mới nhất trước.
 * action: "cancel" | "return" | null, việc khách được làm với đơn.
 */
export const toOrders = (bills) =>
  bills
    .filter((bill) => !isAbandoned(bill))
    .sort((a, b) => timeOf(b) - timeOf(a))
    .map((bill) => ({
      id: bill.id,
      status: bill.oderStatus, // API viết sai chính tả
      statusInfo: STATUSES.find((s) => s.value === bill.oderStatus) || {
        label: "Không rõ",
      },
      action: actionOf(bill.oderStatus),
      isPaid: bill.paymentStatus === PAYMENT_STATUS.PAID,
      paymentMethod: PAYMENT_METHOD_LABEL[bill.paymentMethod] || "—",
      paymentStatus: PAYMENT_STATUS_LABEL[bill.paymentStatus],
      items: Object.entries(bill.products || {}).map(([id, quantity]) => ({
        id,
        quantity,
      })),
      address: bill.shippingAddress,
      note: bill.note,
      total: bill.totalAmount,
      createdAt: timeOf(bill) || null,
    }));

/** Các tab lọc kèm danh sách đơn của từng tab. */
export const groupOrders = (orders) => [
  { key: "all", label: "Tất cả", orders },
  ...STATUSES.map(({ value, label }) => ({
    key: String(value),
    label,
    orders: orders.filter((order) => order.status === value),
  })),
];

/** Trạng thái của đơn sau khi khách hủy hoặc trả hàng. */
export const STATUS_AFTER = {
  cancel: STATUS.CANCELLED,
  return: STATUS.RETURNED,
};
