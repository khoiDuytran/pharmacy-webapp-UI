import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Button, Descriptions, Result, Spin } from "antd";

import { completePayment } from "../../../services/checkout";
import { formatPrice } from "../../../utils/pricing";

const shortId = (id) => id?.slice(-8) || "—";

const homeButton = (
  <Link key="home" to="/">
    <Button>Về trang chủ</Button>
  </Link>
);
const ordersButton = (
  <Link key="orders" to="/profile/don-hang">
    <Button type="primary">Xem đơn hàng</Button>
  </Link>
);

function Success({ rows }) {
  return (
    <Result
      status="success"
      title="Đặt hàng thành công!"
      subTitle="Cảm ơn bạn đã mua hàng. Đơn hàng đang được xử lý."
      extra={[homeButton, ordersButton]}
    >
      <Descriptions
        column={1}
        items={rows.map(([label, children]) => ({
          key: label,
          label,
          children,
        }))}
      />
    </Result>
  );
}

// VNPay đưa khách về đây kèm các tham số vnp_*
function VnpayResult({ params }) {
  const isPaid = params.get("vnp_ResponseCode") === "00";
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [billId, setBillId] = useState(null);

  const complete = useCallback(async () => {
    setStatus("loading");
    try {
      const id = await completePayment(params);
      if (id) setBillId(id);
      setStatus("done");
    } catch (error) {
      console.error("Không ghi nhận được thanh toán", error);
      setStatus("error");
    }
  }, [params]);

  useEffect(() => {
    if (isPaid) complete();
  }, [isPaid, complete]);

  if (!isPaid) {
    return (
      <Result
        status="error"
        title="Thanh toán chưa thành công"
        subTitle="Các sản phẩm bạn chọn vẫn được giữ, bạn có thể đặt lại."
        extra={[
          homeButton,
          <Link key="retry" to="/payment">
            <Button type="primary">Thử lại</Button>
          </Link>,
        ]}
      />
    );
  }

  if (status === "loading") {
    return <Result icon={<Spin size="large" />} title="Đang ghi nhận thanh toán" />;
  }

  if (status === "error") {
    return (
      <Result
        status="warning"
        title="Chưa ghi nhận được thanh toán"
        subTitle="VNPay đã báo giao dịch thành công, bạn không cần trả tiền lại. Hãy thử ghi nhận lại, nếu vẫn lỗi vui lòng liên hệ nhà thuốc."
        extra={[
          homeButton,
          <Button key="retry" type="primary" onClick={complete}>
            Thử lại
          </Button>,
        ]}
      />
    );
  }

  return (
    <Success
      rows={[
        ["Mã đơn hàng", shortId(billId)],
        ["Mã giao dịch", params.get("vnp_TransactionNo") || "—"],
        ["Ngân hàng", params.get("vnp_BankCode") || "—"],
        // VNPay trả số tiền nhân 100
        ["Tổng tiền", formatPrice(Number(params.get("vnp_Amount")) / 100)],
        ["Trạng thái", "Đã thanh toán"],
      ]}
    />
  );
}

function PaymentResult() {
  const order = useLocation().state?.order;
  const [params] = useSearchParams();

  const renderResult = () => {
    if (params.has("vnp_ResponseCode")) return <VnpayResult params={params} />;
    if (!order) {
      return (
        <Result
          status="info"
          title="Không có đơn hàng nào để hiển thị"
          extra={[homeButton, ordersButton]}
        />
      );
    }
    return (
      <Success
        rows={[
          ["Mã đơn hàng", shortId(order.billId)],
          [
            "Tổng tiền",
            order.totalAmount == null ? "—" : formatPrice(order.totalAmount),
          ],
          ["Trạng thái", "Chờ xác nhận"],
        ]}
      />
    );
  };

  return (
    <div style={{ width: "100%", maxWidth: 640, margin: "20px auto" }}>
      {renderResult()}
    </div>
  );
}

export default PaymentResult;
