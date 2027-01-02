import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import classNames from "classnames/bind";
import {
  Breadcrumb,
  Button,
  Card,
  Empty,
  Grid,
  InputNumber,
  Popconfirm,
  Result,
  Table,
} from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faTruckFast } from "@fortawesome/free-solid-svg-icons";

import styles from "./Cart.module.scss";
import emptyCartImage from "../../assets/images/empty-cart.png";
import Loading from "../../components/Loading";
import { useCatalog } from "../../hooks/useCatalog";
import Price from "../../components/Price";
import { startCheckout } from "../../services/checkout";
import { formatPrice } from "../../utils/pricing";
import useCart from "./useCart";

const cx = classNames.bind(styles);

function Cart() {
  const navigate = useNavigate();
  const { md: isWide = true } = Grid.useBreakpoint();
  const cart = useCart();
  const catalog = useCatalog();
  const [selectedIds, setSelectedIds] = useState([]);
  const [removingIds, setRemovingIds] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const items = useMemo(
    () =>
      Object.entries(cart.quantities).map(([id, quantity]) => {
        const product = catalog.products.find((p) => p.id === id);
        return {
          id,
          quantity,
          isAvailable: !!product,
          name: product?.name || "Sản phẩm không còn bán",
          image: product?.urlImages?.[0] || "",
          price: product?.price || 0,
          percentDiscount: product?.percentDiscount || 0,
          salePrice: product?.salePrice || 0,
          stock: product?.stock || 0,
        };
      }),
    [cart.quantities, catalog.products],
  );

  const canBuy = (item) => item.isAvailable && item.quantity <= item.stock;
  const selected = items.filter(
    (item) => selectedIds.includes(item.id) && canBuy(item),
  );
  const subtotal = selected.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = selected.reduce((sum, i) => sum + i.salePrice * i.quantity, 0);

  const handleRemove = async (ids) => {
    setRemovingIds(ids);
    await cart.remove(ids);
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    setRemovingIds([]);
  };

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    // Số lượng vừa sửa phải lên tới server trước khi đặt hàng
    const saved = await cart.flush();
    setIsCheckingOut(false);
    if (!saved) return;

    startCheckout(
      "cart",
      selected.map((item) => ({
        id: item.id,
        name: item.name,
        image: item.image,
        price: item.price,
        percentDiscount: item.percentDiscount,
        salePrice: item.salePrice,
        quantity: item.quantity,
      })),
    );
    navigate("/payment");
  };

  if (cart.isLoading || (items.length > 0 && catalog.isLoading)) {
    return <Loading />;
  }

  if (cart.isError || (items.length > 0 && catalog.isError)) {
    return (
      <Result
        className={cx("message")}
        status="warning"
        title="Không tải được giỏ hàng"
        subTitle="Các sản phẩm trong giỏ của bạn vẫn được giữ."
        extra={
          <Button
            type="primary"
            onClick={() => {
              cart.refresh();
              if (catalog.isError) catalog.refetch();
            }}
          >
            Thử lại
          </Button>
        }
      />
    );
  }

  if (items.length === 0) {
    return (
      <Empty
        className={cx("message")}
        image={emptyCartImage}
        styles={{ image: { height: 180 } }}
        description="Giỏ hàng chưa có sản phẩm nào"
      >
        <Link to="/products">
          <Button type="primary" size="large">
            Khám phá sản phẩm
          </Button>
        </Link>
      </Empty>
    );
  }

  const renderQuantity = (item) => (
    <InputNumber
      mode="spinner"
      style={{ width: 116, flexShrink: 0 }}
      styles={{ input: { paddingInline: 0, textAlign: "center" } }}
      aria-label={`Số lượng ${item.name}`}
      min={1}
      max={Math.max(item.stock, 1)}
      precision={0}
      value={item.quantity}
      disabled={item.stock === 0 || removingIds.includes(item.id)}
      onChange={(value) => value && cart.setQuantity(item.id, value)}
    />
  );

  const columns = [
    {
      title: "Sản phẩm",
      key: "product",
      render: (_, item) => (
        <div className={cx("product")}>
          {item.image && (
            <img src={item.image} alt="" className={cx("product-img")} />
          )}
          <div className={cx("product-body")}>
            {item.isAvailable ? (
              <Link to={`/product/${item.id}`} className={cx("product-name")}>
                {item.name}
              </Link>
            ) : (
              <span className={cx("product-name")}>{item.name}</span>
            )}
            {item.isAvailable && !canBuy(item) && (
              <div className={cx("stock-warning")}>
                {item.stock === 0
                  ? "Hết hàng"
                  : `Chỉ còn ${item.stock} sản phẩm, vui lòng giảm số lượng`}
              </div>
            )}
            {/* Màn hình nhỏ: cột đơn giá và số lượng gộp vào dưới tên */}
            {!isWide && (
              <div className={cx("product-mobile")}>
                {item.isAvailable ? <Price item={item} /> : <span />}
                {renderQuantity(item)}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Đơn giá",
      key: "price",
      width: 140,
      responsive: ["md"],
      render: (_, item) => item.isAvailable && <Price item={item} />,
    },
    {
      title: "Số lượng",
      key: "quantity",
      width: 148,
      align: "center",
      responsive: ["md"],
      render: (_, item) => renderQuantity(item),
    },
    {
      title: "Thành tiền",
      key: "total",
      width: 130,
      align: "right",
      responsive: ["lg"],
      render: (_, item) => (
        <strong>
          {item.isAvailable ? formatPrice(item.salePrice * item.quantity) : "—"}
        </strong>
      ),
    },
    {
      key: "action",
      width: isWide ? 56 : 44,
      align: "center",
      render: (_, item) => (
        <Popconfirm
          title="Xóa sản phẩm này khỏi giỏ?"
          okText="Xóa"
          cancelText="Giữ lại"
          onConfirm={() => handleRemove([item.id])}
        >
          <Button
            type="text"
            danger
            aria-label={`Xóa ${item.name}`}
            icon={<FontAwesomeIcon icon={faTrash} />}
            loading={removingIds.includes(item.id)}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[{ title: <Link to="/">Trang chủ</Link> }, { title: "Giỏ hàng" }]}
      />

      <div className={cx("container")}>
        <div className={cx("items")}>
          <div className={cx("toolbar")}>
            <span className={cx("freeship")}>
              <FontAwesomeIcon icon={faTruckFast} /> Miễn phí vận chuyển cho mọi
              đơn hàng
            </span>
            {selected.length > 0 && (
              <Popconfirm
                title={`Xóa ${selected.length} sản phẩm đã chọn?`}
                okText="Xóa"
                cancelText="Giữ lại"
                onConfirm={() => handleRemove(selected.map((i) => i.id))}
              >
                <Button danger size="small" disabled={removingIds.length > 0}>
                  Xóa đã chọn ({selected.length})
                </Button>
              </Popconfirm>
            )}
          </div>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={items}
            pagination={false}
            rowSelection={{
              selectedRowKeys: selected.map((item) => item.id),
              onChange: setSelectedIds,
              getCheckboxProps: (item) => ({
                disabled: !canBuy(item),
                "aria-label": `Chọn ${item.name}`,
              }),
            }}
          />
        </div>

        <Card
          className={cx("summary")}
          title={`Chi tiết thanh toán (${selected.length})`}
        >
          <div className={cx("summary-detail")}>
            <div className={cx("summary-row")}>
              <span>Tổng tiền</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className={cx("summary-row", "discount")}>
              <span>Giảm giá</span>
              <span>-{formatPrice(subtotal - total)}</span>
            </div>
            <div className={cx("summary-row")}>
              <span>Phí vận chuyển</span>
              <span>Miễn phí</span>
            </div>
          </div>
          <div className={cx("summary-row", "total")}>
            <span>Thành tiền</span>
            <span className={cx("total-amount")}>{formatPrice(total)}</span>
          </div>
          <Button
            type="primary"
            size="large"
            block
            className={cx("checkout")}
            disabled={selected.length === 0 || removingIds.length > 0}
            loading={isCheckingOut}
            onClick={handleCheckout}
          >
            Thanh toán ({selected.length})
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default Cart;
