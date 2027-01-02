import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import classNames from "classnames/bind";
import { Button, InputNumber } from "antd";

import styles from "./ProductDetail.module.scss";
import { ToastContext } from "../../contexts/ToastProvider";
import { addProductToCart } from "../../services/cartService";
import { startCheckout } from "../../services/checkout";
import { authPath } from "../../utils/returnPath";
import { isLoggedIn } from "../../utils/session";

const cx = classNames.bind(styles);

/** Chọn số lượng rồi thêm vào giỏ hoặc mua ngay. */
function PurchaseBox({ product }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useContext(ToastContext);
  const [wanted, setWanted] = useState(1); // null khi khách đang xoá để gõ lại
  const [isAdding, setIsAdding] = useState(false);

  if (product.stock === 0) {
    return (
      <Button size="large" disabled className={cx("sold-out")}>
        Hết hàng
      </Button>
    );
  }

  // Tồn kho có thể giảm sau khi khách đã chọn
  const quantity = Math.min(wanted || 1, product.stock);

  const handleAddToCart = async () => {
    if (!isLoggedIn()) {
      toast.info("Vui lòng đăng nhập để thêm vào giỏ hàng");
      navigate(authPath(location));
      return;
    }
    setIsAdding(true);
    try {
      const res = await addProductToCart(product.id, quantity);
      if (!res?.success) throw new Error(res?.message);
      toast.success("Đã thêm vào giỏ hàng");
      window.dispatchEvent(new Event("cart-updated"));
    } catch (error) {
      console.error("Thêm vào giỏ thất bại", error);
      toast.error(
        error.response?.data?.message ||
          "Không thêm được vào giỏ hàng, vui lòng thử lại.",
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = () => {
    const { id, name, price, percentDiscount, salePrice, urlImages } = product;
    startCheckout("buyNow", [
      {
        id,
        name,
        image: urlImages?.[0] || "",
        price,
        percentDiscount,
        salePrice,
        quantity,
      },
    ]);
    navigate("/payment");
  };

  return (
    <>
      <InputNumber
        mode="spinner"
        size="large"
        style={{ width: 140, alignSelf: "flex-start" }}
        styles={{ input: { paddingInline: 0, textAlign: "center" } }}
        aria-label="Số lượng"
        min={1}
        max={product.stock}
        precision={0}
        value={wanted === null ? null : quantity}
        onChange={setWanted}
        onBlur={() => setWanted(quantity)}
      />
      <div className={cx("actions")}>
        <Button size="large" loading={isAdding} onClick={handleAddToCart}>
          Thêm vào giỏ hàng
        </Button>
        <Button type="primary" size="large" onClick={handleBuyNow}>
          Mua ngay
        </Button>
      </div>
    </>
  );
}

export default PurchaseBox;
