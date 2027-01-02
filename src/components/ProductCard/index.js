import classNames from "classnames/bind";
import styles from "./ProductCard.module.scss";
import React from "react";
import { Link } from "react-router-dom";

const cx = classNames.bind(styles);

// data: sản phẩm đã qua toProduct. fluid: rộng theo ô lưới chứa nó.
function ProductCard({ data, fluid = false }) {
  const { isFlashSaleUpcoming } = data;
  const hasDiscount = data.percentDiscount > 0;

  return (
    <div className={cx("wrapper", { fluid })}>
      {(isFlashSaleUpcoming || hasDiscount) && (
        <div className={cx("discount-tag")}>
          {isFlashSaleUpcoming
            ? "Sắp flash sale"
            : `Giảm ${data.percentDiscount}%`}
        </div>
      )}

      <Link
        to={`/product/${data.id}`}
        className={cx("overlay")}
      >
        <span className={cx("overlay-btn")}>Xem chi tiết</span>
      </Link>

      <Link to={`/product/${data.id}`} className={cx("link")}>
        <img className={cx("image")} alt={data.name} src={data.urlImages?.[0]} />
      </Link>

      <div className={cx("context")}>
        <Link to={`/product/${data.id}`} className={cx("link")}>
          <p className={cx("name")}>{data.name}</p>
        </Link>
        <p className={cx("manufacture")}>
          {data.manufacturer?.name && `Thương hiệu: ${data.manufacturer.name}`}
        </p>
      </div>

      <div className={cx("detail")}>
        <div className={cx("price-group")}>
          <div
            className={cx("old-price")}
            style={{ visibility: hasDiscount ? "visible" : "hidden" }}
          >
            {data.price.toLocaleString("vi-VN")} ₫
          </div>
          <div className={cx("price")}>
            {data.salePrice.toLocaleString("vi-VN")} ₫
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
