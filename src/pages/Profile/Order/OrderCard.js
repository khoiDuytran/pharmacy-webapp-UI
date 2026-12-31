import { useState } from "react";
import { Link } from "react-router-dom";
import classNames from "classnames/bind";
import { Button, Card, Popconfirm, Tag } from "antd";

import styles from "./Order.module.scss";
import { formatPrice } from "../../../utils/pricing";

const cx = classNames.bind(styles);

const PREVIEW_COUNT = 2; // số sản phẩm hiển thị mặc định

const ACTIONS = {
  cancel: { label: "Hủy đơn", confirm: "Hủy đơn hàng này?" },
  return: { label: "Trả hàng", confirm: "Trả lại đơn hàng này?" },
};

function OrderItem({ item }) {
  const { product, quantity } = item;
  const content = (
    <>
      {product?.image ? (
        <img src={product.image} alt="" className={cx("product-img")} />
      ) : (
        <div className={cx("product-img")} />
      )}
      <div className={cx("product-info")}>
        <div className={cx("product-name")}>{product?.name || item.fallback}</div>
        <div className={cx("muted")}>Số lượng: {quantity}</div>
      </div>
    </>
  );
  return product ? (
    <Link to={`/product/${item.id}`} className={cx("product")}>
      {content}
    </Link>
  ) : (
    <div className={cx("product")}>{content}</div>
  );
}

/** items của đơn đã được gắn product (null nếu không có trong danh mục). */
function OrderCard({ order, items, onAction }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { address } = order;
  const action = ACTIONS[order.action];
  const hidden = items.length - PREVIEW_COUNT;

  return (
    <Card
      size="small"
      title={`Mã đơn: #${order.id?.slice(-8)}`}
      extra={<Tag color={order.statusInfo.color}>{order.statusInfo.label}</Tag>}
    >
      {(isExpanded ? items : items.slice(0, PREVIEW_COUNT)).map((item) => (
        <OrderItem key={item.id} item={item} />
      ))}
      {hidden > 0 && (
        <Button
          type="link"
          size="small"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Thu gọn" : `Xem thêm ${hidden} sản phẩm`}
        </Button>
      )}

      <dl className={cx("details")}>
        {address && (
          <>
            <dt>Giao tới</dt>
            <dd>
              {[
                address.recipientName,
                address.numPhone,
                address.addressLine,
                address.district,
                address.city,
              ]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </>
        )}
        <dt>Thanh toán</dt>
        <dd>
          {[order.paymentMethod, order.paymentStatus]
            .filter(Boolean)
            .join(" · ")}
        </dd>
        <dt>Ngày đặt</dt>
        <dd>
          {order.createdAt
            ? new Date(order.createdAt).toLocaleString("vi-VN", {
                dateStyle: "short",
                timeStyle: "short",
              })
            : "—"}
        </dd>
        {order.note && (
          <>
            <dt>Ghi chú</dt>
            <dd>{order.note}</dd>
          </>
        )}
      </dl>

      <div className={cx("footer")}>
        <span>
          Tổng tiền:{" "}
          <strong className={cx("total")}>
            {order.total == null ? "—" : formatPrice(order.total)}
          </strong>
        </span>
        {action && (
          <Popconfirm
            title={action.confirm}
            description={
              order.isPaid &&
              "Đơn đã thanh toán, vui lòng liên hệ nhà thuốc về việc hoàn tiền."
            }
            okText={action.label}
            cancelText="Giữ lại"
            okButtonProps={{ danger: true }}
            styles={{ root: { maxWidth: 320 } }}
            onConfirm={() => onAction(order.id, order.action)}
          >
            <Button danger>{action.label}</Button>
          </Popconfirm>
        )}
      </div>
    </Card>
  );
}

export default OrderCard;
