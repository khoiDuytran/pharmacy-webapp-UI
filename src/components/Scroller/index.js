import { useCallback, useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import { Button } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";

import styles from "./Scroller.module.scss";

const cx = classNames.bind(styles);

/** Hàng ngang cuộn được, có nút hai bên khi nội dung dài hơn khung. */
function Scroller({ label, children }) {
  const listRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const { scrollLeft, clientWidth, scrollWidth } = listRef.current;
    const left = scrollLeft > 1;
    const right = scrollLeft + clientWidth < scrollWidth - 1;
    setCanScroll((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    );
  }, []);

  // Sau mỗi lần render vì số phần tử có thể đã đổi
  useEffect(update);
  useEffect(() => {
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scroll = (direction) =>
    listRef.current.scrollBy({
      left: direction * listRef.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  return (
    <div className={cx("wrapper")}>
      <div
        ref={listRef}
        className={cx("list")}
        role="group"
        aria-label={label}
        onScroll={update}
      >
        {children}
      </div>
      {canScroll.left && (
        <Button
          shape="circle"
          className={cx("arrow", "left")}
          aria-label="Lùi lại"
          icon={<FontAwesomeIcon icon={faAngleLeft} />}
          onClick={() => scroll(-1)}
        />
      )}
      {canScroll.right && (
        <Button
          shape="circle"
          className={cx("arrow", "right")}
          aria-label="Xem tiếp"
          icon={<FontAwesomeIcon icon={faAngleRight} />}
          onClick={() => scroll(1)}
        />
      )}
    </div>
  );
}

export default Scroller;
