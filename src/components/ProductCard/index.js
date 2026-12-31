import classNames from "classnames/bind";
import styles from "./ProductCard.module.scss";
import React from "react";
import { Link } from "react-router-dom";
import { getSalePrice } from "../../utils/pricing";

const cx = classNames.bind(styles);

// data: sản phẩm đã qua priceProduct
function ProductCard({ data }) {
  const { isFlashSaleUpcoming } = data;
  const hasDiscount = data.percentDiscount > 0;

  return (
    <div className={cx("wrapper")}>
      {hasDiscount && (
        <div className={cx("discount-tag")}>
          Giảm {isFlashSaleUpcoming ? "?" : data.percentDiscount}%
        </div>
      )}

      <Link
        to={`/product/${data.id}`}
        className={cx("overlay")}
      >
        <span className={cx("overlay-btn")}>Xem chi tiết</span>
      </Link>

      <Link to={`/product/${data.id}`} className={cx("link")}>
        <img className={cx("image")} alt="Hinh mo ta" src={data.urlImages?.[0]} />
      </Link>

      <div className={cx("context")}>
        <Link to={`/product/${data.id}`} className={cx("link")}>
          <p className={cx("name")}>{data.name}</p>
        </Link>
        <p className={cx("manufacture")}>
          Thương hiệu: {data.manufacturer?.name ?? "undefined"}
        </p>
      </div>

      <div className={cx("detail")}>
        <div className={cx("price-group")}>
          <div
            className={cx("old-price")}
            style={{ visibility: (hasDiscount || isFlashSaleUpcoming) ? "visible" : "hidden" }}
          >
            {data.price.toLocaleString("vi-VN")} ₫
          </div>
          <div className={cx("price")}>
            {isFlashSaleUpcoming ? "?" : getSalePrice(data).toLocaleString("vi-VN")} ₫
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
