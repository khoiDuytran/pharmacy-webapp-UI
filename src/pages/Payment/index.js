import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames/bind";
import {
  Breadcrumb,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Radio,
  Skeleton,
  Tag,
} from "antd";

import styles from "./Payment.module.scss";
import cash from "../../assets/images/paymentMethod/cash.png";
import vnpay from "../../assets/images/paymentMethod/vnpay.jpg";
import AddressFormModal from "../../components/AddressFormModal";
import LoginRequired from "../../components/LoginRequired";
import Price from "../../components/Price";
import { ToastContext } from "../../contexts/ToastProvider";
import useAddresses from "../../hooks/useAddresses";
import { useCatalog } from "../../hooks/useCatalog";
import {
  getCheckout,
  PAYMENT_METHOD,
  placeOrder,
  PriceChangedError,
} from "../../services/checkout";
import { formatPrice } from "../../utils/pricing";
import { CATALOG } from "../../utils/queryClient";
import { isLoggedIn } from "../../utils/session";

const cx = classNames.bind(styles);

const METHODS = [
  {
    value: PAYMENT_METHOD.COD,
    icon: cash,
    label: "Thanh toán khi nhận hàng",
  },
  { value: PAYMENT_METHOD.VNPAY, icon: vnpay, label: "VNPay QR" },
];

function AddressText({ address }) {
  return (
    <div>
      <div className={cx("address-name")}>
        <strong>{address.recipientName}</strong>
        <span>{address.numPhone}</span>
        {address.isDefault && <Tag color="success">Mặc định</Tag>}
      </div>
      <div className={cx("address-line")}>
        {address.addressLine}, {address.district}, {address.city}
      </div>
    </div>
  );
}

function Payment() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useContext(ToastContext);
  const { products: catalog, refetch: refetchCatalog } = useCatalog();
  const book = useAddresses();

  const [checkout] = useState(getCheckout);
  const [chosenId, setChosenId] = useState(null);
  const [modal, setModal] = useState(null); // null | "pick" | "add"
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHOD.COD);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [priceChange, setPriceChange] = useState(null); // { from, to }

  // Giá có thể đã đổi từ lúc chọn (hết/bắt đầu flash sale) nên lấy lại giá mới
  const items = (checkout?.items || []).map((item) => {
    const latest = catalog.find((p) => p.id === item.id);
    if (!latest) return item;
    const { price, percentDiscount, salePrice } = latest;
    return { ...item, price, percentDiscount, salePrice };
  });
  const total = items.reduce((sum, i) => sum + i.salePrice * i.quantity, 0);

  const address =
    book.addresses.find((a) => a.id === chosenId) ||
    book.addresses.find((a) => a.isDefault);

  const handleSaveAddress = async (values) => {
    const id = await book.save(values);
    if (id) setChosenId(id);
  };

  /** agreedTotal: tổng tiền khách vừa nhìn thấy khi bấm nút. */
  const handleOrder = async (agreedTotal) => {
    setPriceChange(null);
    setIsSubmitting(true);
    try {
      const { paymentUrl, order } = await placeOrder({
        shippingAddressId: address.id,
        paymentMethod,
        note: note.trim(),
        expectedTotal: agreedTotal,
      });
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return; // giữ nút ở trạng thái chờ tới khi rời trang
      }
      // Tồn kho trong cache không còn đúng
      queryClient.invalidateQueries({ queryKey: [CATALOG, "products"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      navigate("/payment/result", { state: { order }, replace: true });
    } catch (error) {
      if (error instanceof PriceChangedError) {
        // Lấy giá mới trước để từng món cũng hiện đúng sau hộp thoại
        await refetchCatalog();
        setPriceChange({ from: agreedTotal, to: error.newTotal });
        setIsSubmitting(false);
        return;
      }
      console.error("Đặt hàng thất bại", error);
      toast.error(
        error.response?.data?.message ||
          "Đặt hàng thất bại, vui lòng thử lại.",
      );
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Empty
        className={cx("message")}
        description="Chưa có sản phẩm nào để thanh toán"
      >
        <Link to="/cart">
          <Button type="primary">Về giỏ hàng</Button>
        </Link>
      </Empty>
    );
  }

  if (!isLoggedIn()) {
    return (
      <LoginRequired className={cx("message")} title="Đăng nhập để đặt hàng" />
    );
  }

  const renderAddress = () => {
    if (book.isLoading) return <Skeleton active title={false} />;
    if (book.isError) {
      return (
        <div className={cx("address")}>
          <span>Không tải được sổ địa chỉ.</span>
          <Button onClick={() => book.refetch()}>Thử lại</Button>
        </div>
      );
    }
    if (!address) {
      return (
        <div className={cx("address")}>
          <span>Bạn chưa có địa chỉ giao hàng.</span>
          <Button type="primary" onClick={() => setModal("add")}>
            Thêm địa chỉ
          </Button>
        </div>
      );
    }
    return (
      <div className={cx("address")}>
        <AddressText address={address} />
        <Button onClick={() => setModal("pick")}>Thay đổi</Button>
      </div>
    );
  };

  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/cart">Giỏ hàng</Link> },
          { title: "Thanh toán" },
        ]}
      />

      <div className={cx("container")}>
        <div className={cx("main")}>
          <Card title="Địa chỉ nhận hàng">{renderAddress()}</Card>

          <Card title={`Sản phẩm (${items.length})`}>
            {items.map((item) => (
              <div key={item.id} className={cx("product")}>
                <img src={item.image} alt="" className={cx("product-img")} />
                <div className={cx("product-body")}>
                  <div className={cx("product-name")}>{item.name}</div>
                  <Price item={item} />
                </div>
                <div className={cx("product-total")}>
                  <span>x{item.quantity}</span>
                  <strong>{formatPrice(item.salePrice * item.quantity)}</strong>
                </div>
              </div>
            ))}
            <Input.TextArea
              aria-label="Ghi chú cho đơn hàng"
              placeholder="Ghi chú cho đơn hàng (không bắt buộc)"
              autoSize={{ minRows: 2, maxRows: 5 }}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Card>
        </div>

        <div className={cx("side")}>
          <Card title="Phương thức thanh toán">
            <Radio.Group
              className={cx("methods")}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {METHODS.map((method) => (
                <Radio key={method.value} value={method.value}>
                  <span className={cx("method")}>
                    <img src={method.icon} alt="" />
                    {method.label}
                  </span>
                </Radio>
              ))}
            </Radio.Group>
          </Card>

          <Card title="Tổng đơn hàng">
            <div className={cx("summary-row")}>
              <span>Tiền hàng</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className={cx("summary-row")}>
              <span>Phí vận chuyển</span>
              <span>Miễn phí</span>
            </div>
            <div className={cx("summary-row", "total")}>
              <span>Tổng thanh toán</span>
              <span className={cx("total-amount")}>{formatPrice(total)}</span>
            </div>
            <Button
              type="primary"
              size="large"
              block
              disabled={!address}
              loading={isSubmitting}
              onClick={() => handleOrder(total)}
            >
              Đặt hàng
            </Button>
          </Card>
        </div>
      </div>

      <Modal
        open={modal === "pick"}
        title="Chọn địa chỉ nhận hàng"
        onCancel={() => setModal(null)}
        footer={[
          <Button key="add" onClick={() => setModal("add")}>
            Thêm địa chỉ mới
          </Button>,
          <Button key="ok" type="primary" onClick={() => setModal(null)}>
            Xác nhận
          </Button>,
        ]}
      >
        <Radio.Group
          className={cx("address-options")}
          value={address?.id}
          onChange={(e) => setChosenId(e.target.value)}
        >
          {book.addresses.map((a) => (
            <Radio key={a.id} value={a.id}>
              <AddressText address={a} />
            </Radio>
          ))}
        </Radio.Group>
      </Modal>

      <Modal
        open={!!priceChange}
        title="Giá vừa thay đổi"
        okText={priceChange && `Đặt hàng với ${formatPrice(priceChange.to)}`}
        cancelText="Xem lại đơn"
        onOk={() => handleOrder(priceChange.to)}
        onCancel={() => setPriceChange(null)}
      >
        {priceChange && (
          <p>
            Tổng tiền đổi từ <del>{formatPrice(priceChange.from)}</del> thành{" "}
            <strong>{formatPrice(priceChange.to)}</strong>. Đơn hàng chưa được
            đặt.
          </p>
        )}
      </Modal>

      <AddressFormModal
        open={modal === "add"}
        onSave={handleSaveAddress}
        onClose={() => setModal(null)}
      />
    </div>
  );
}

export default Payment;
