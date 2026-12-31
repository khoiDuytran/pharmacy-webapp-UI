import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import classNames from "classnames/bind";
import { Button, Empty, Result, Tabs } from "antd";

import styles from "./Order.module.scss";
import OrderCard from "./OrderCard";
import useOrders from "./useOrders";
import { groupOrders } from "./orders";
import Loading from "../../../components/Loading";
import { ToastContext } from "../../../contexts/ToastProvider";
import { useCatalog } from "../../../hooks/useCatalog";
import { isLoggedIn } from "../../../utils/session";

const cx = classNames.bind(styles);

const MESSAGES = {
  cancel: { done: "Đã hủy đơn hàng", failed: "Không hủy được đơn" },
  return: { done: "Đã gửi yêu cầu trả hàng", failed: "Không trả được hàng" },
};

function Order() {
  const { toast } = useContext(ToastContext);
  const { orders, isLoading, isError, refetch, act } = useOrders();
  const catalog = useCatalog();
  const [activeTab, setActiveTab] = useState("all");

  const groups = useMemo(() => groupOrders(orders), [orders]);
  const productById = useMemo(
    () => new Map(catalog.products.map((p) => [p._id || p.id, p])),
    [catalog.products],
  );

  // Đơn hiện ngay, tên và ảnh sản phẩm điền vào khi danh mục tải xong
  let fallback = "Sản phẩm không còn bán";
  if (catalog.isLoading) fallback = "Đang tải tên sản phẩm…";
  if (catalog.isError) fallback = "Không tải được tên sản phẩm";

  const withProducts = (items) =>
    items.map((item) => {
      const product = productById.get(item.id);
      return {
        ...item,
        fallback,
        product: product && {
          name: product.name,
          image: product.urlImages?.[0] || product.image,
        },
      };
    });

  const handleAction = async (id, action) => {
    const { done, failed } = MESSAGES[action];
    try {
      await act(id, action);
      toast.success(done);
    } catch (error) {
      toast.error(
        error.response?.data?.message || `${failed}, vui lòng thử lại.`,
      );
    }
  };

  if (!isLoggedIn()) {
    return (
      <Result
        status="info"
        title="Đăng nhập để xem đơn hàng"
        extra={
          <Link to="/login">
            <Button type="primary">Đăng nhập</Button>
          </Link>
        }
      />
    );
  }
  if (isLoading) return <Loading />;
  if (isError) {
    return (
      <Result
        status="warning"
        title="Không tải được đơn hàng"
        extra={<Button onClick={() => refetch()}>Thử lại</Button>}
      />
    );
  }
  if (orders.length === 0) {
    return (
      <Empty className={cx("empty")} description="Bạn chưa có đơn hàng nào">
        <Link to="/">
          <Button type="primary">Tiếp tục mua sắm</Button>
        </Link>
      </Empty>
    );
  }

  const shown = groups.find((group) => group.key === activeTab).orders;

  return (
    <>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={groups.map(({ key, label, orders: list }) => ({
          key,
          label: list.length > 0 ? `${label} (${list.length})` : label,
        }))}
      />
      {shown.length === 0 ? (
        <Empty
          className={cx("empty")}
          description="Không có đơn hàng nào ở trạng thái này"
        />
      ) : (
        <div className={cx("list")}>
          {shown.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              items={withProducts(order.items)}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default Order;
