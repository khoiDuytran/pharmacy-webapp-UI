import classNames from "classnames/bind";
import styles from "./Event.module.scss";
import CardContent from "../CardContent";
import logo from "../../../assets/images/flash-sale.png";
import Countdown from "../../../components/CountDown";

const cx = classNames.bind(styles);

function Event({ flashSale, products = [] }) {
  const isUpcoming = flashSale.phase === "upcoming";
  const isEnded = flashSale.phase === "ended";

  return (
    <div className={cx("wrapper")}>
      <div className={cx("logo")}>
        <img src={logo} alt="FS Logo" />
        <div className={cx("header-right")}>
          {flashSale.countdownTo && (
            <>
              <span className={cx("end-label")}>
                {isUpcoming ? "Bắt đầu sau:" : "Kết thúc sau:"}
              </span>
              <Countdown endDate={flashSale.countdownTo} />
            </>
          )}
          {/* <Link to="/products" className={cx("see-all")}>
            Xem tất cả
          </Link> */}
        </div>
      </div>
      <div className={cx("container")}>
        {isEnded && (
          <div className={cx("overlay")}>
            <div className={cx("message")}>Sự kiện đã kết thúc</div>
          </div>
        )}
        <div className={cx("header")}></div>

        <div className={cx("products-scroll")}>
          {products.length === 0 ? (
            <p className={cx("empty")}>Chưa có sản phẩm trong sự kiện này.</p>
          ) : (
            <CardContent flashsale products={products} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Event;
