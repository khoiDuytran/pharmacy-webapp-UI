import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import classNames from "classnames/bind";

import { getSalePrice } from "../../utils/pricing";
import styles from "./ProductItem.module.scss";

const cx = classNames.bind(styles);
function ProductItem({ data }) {
  const hasDiscount = data.percentDiscount > 0;
  return (
    <div className={cx("wrapper")}>
      <Link to={`/product/${data.id}`} className={cx("overlay")}>
        <span className={cx("overlay-btn")}>Xem chi tiết</span>
      </Link>
      <img
        className={cx("product-image")}
        src={data.urlImages?.[0] || data.image}
        alt={data.id}
      />
      <div className={cx("product-info")}>
        <p className={cx("product-name")}>{data.name}</p>
        <div className={cx("price-group")}>
          <div className={cx("price-discount-tag")}>
            <div
              className={cx("old-price")}
              style={{
                visibility: hasDiscount ? "visible" : "hidden",
              }}
            >
              {data.price.toLocaleString("vi-VN")} ₫
            </div>
            {hasDiscount && (
              <div className={cx("discount-tag")}>-{data.percentDiscount}%</div>
            )}
          </div>
          <div className={cx("price")}>
            {getSalePrice(data).toLocaleString("vi-VN")} ₫
          </div>
        </div>
      </div>
    </div>
  );
}

ProductItem.propTypes = {
  data: PropTypes.object.isRequired,
};

export default ProductItem;
