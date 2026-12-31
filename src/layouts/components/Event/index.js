import classNames from "classnames/bind";

import styles from "./Event.module.scss";
import banner from "../../../assets/images/flash-sale.webp";
import CountDown from "../../../components/CountDown";
import ProductCard from "../../../components/ProductCard";
import Scroller from "../../../components/Scroller";

const cx = classNames.bind(styles);

/** Mục flash sale đang hoặc sắp chạy. */
function Event({ flashSale, products }) {
  const { phase, countdownTo } = flashSale;

  return (
    <>
      <div className={cx("banner")}>
        <img src={banner} alt="Flash sale" />
        {countdownTo && (
          <div className={cx("countdown")}>
            <span className={cx("label")}>
              {phase === "upcoming" ? "Bắt đầu sau:" : "Kết thúc sau:"}
            </span>
            {/* key: đổi mốc thì đếm lại ngay */}
            <CountDown key={countdownTo} endDate={countdownTo} />
          </div>
        )}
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
