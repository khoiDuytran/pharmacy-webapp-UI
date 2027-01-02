import classNames from "classnames/bind";

import styles from "./Event.module.scss";
import banner from "../../../assets/images/flash-sale.webp";
import FlashSaleCountDown from "../../../components/FlashSaleCountDown";
import ProductCard from "../../../components/ProductCard";
import Scroller from "../../../components/Scroller";

const cx = classNames.bind(styles);

/** Mục flash sale đang hoặc sắp chạy. */
function Event({ flashSale, products }) {
  return (
    <>
      <div className={cx("banner")}>
        <img src={banner} alt="Flash sale" />
        <FlashSaleCountDown
          flashSale={flashSale}
          className={cx("countdown")}
          labelClassName={cx("label")}
        />
      </div>
      <div className={cx("products")}>
        <Scroller label="Sản phẩm flash sale">
          {products.map((product) => (
            <ProductCard key={product.id} data={product} />
          ))}
        </Scroller>
      </div>
    </>
  );
}

export default Event;
