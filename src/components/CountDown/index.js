import { useEffect, useState } from "react";
import classNames from "classnames/bind";

import styles from "./CountDown.module.scss";

const cx = classNames.bind(styles);

const SECOND = 1000;
const pad = (n) => String(n).padStart(2, "0");

/** Giờ : phút : giây còn lại tới `endDate`, dừng ở 00:00:00. */
function CountDown({ endDate, small }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), SECOND);
    return () => clearInterval(timer);
  }, []);

  const left = Math.max(
    Math.floor((new Date(endDate).getTime() - now) / SECOND),
    0,
  );

  return (
    <div className={cx("wrapper", { small })}>
      <span className={cx("time-block")}>{pad(Math.floor(left / 3600))}</span>
      <span className={cx("colon")}>:</span>
      <span className={cx("time-block")}>{pad(Math.floor(left / 60) % 60)}</span>
      <span className={cx("colon")}>:</span>
      <span className={cx("time-block")}>{pad(left % 60)}</span>
    </div>
  );
}

export default CountDown;
