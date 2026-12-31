import classNames from "classnames/bind";
import { Tag } from "antd";

import styles from "./Price.module.scss";
import { formatPrice, getSalePrice } from "../../utils/pricing";

const cx = classNames.bind(styles);

/** Giá đang bán, kèm giá gốc gạch ngang và mức giảm nếu có. */
function Price({ item }) {
  return (
    <div>
      {item.percentDiscount > 0 && (
        <div className={cx("old-price")}>
          <del>{formatPrice(item.price)}</del>
          <Tag color="error">-{item.percentDiscount}%</Tag>
        </div>
      )}
      <span className={cx("sale-price")}>{formatPrice(getSalePrice(item))}</span>
    </div>
  );
}

export default Price;
