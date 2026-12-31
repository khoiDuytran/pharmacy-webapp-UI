import { useState } from "react";
import classNames from "classnames/bind";
import { Image } from "antd";

import styles from "./ProductDetail.module.scss";

const cx = classNames.bind(styles);

// Đổi thẳng style thay vì state để không render lại theo từng cử động chuột
const followMouse = (e) => {
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - left) / width) * 100;
  const y = ((e.clientY - top) / height) * 100;
  e.currentTarget.style.setProperty("--zoom-origin", `${x}% ${y}%`);
};

/** Ảnh sản phẩm: rê chuột để phóng to tại chỗ, bấm để xem toàn màn hình. */
function Gallery({ images, name }) {
  const [current, setCurrent] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  if (images.length === 0) return <div className={cx("main-image")} />;

  return (
    <div className={cx("gallery")}>
      <button
        type="button"
        className={cx("main-image")}
        aria-label="Xem ảnh lớn"
        onMouseMove={followMouse}
        onClick={() => setIsOpen(true)}
      >
        <img src={images[current]} alt={name} />
      </button>
      {images.length > 1 && (
        <div className={cx("thumbnails")}>
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              className={cx("thumbnail", { active: index === current })}
              aria-label={`Ảnh ${index + 1}`}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
      <Image.PreviewGroup
        items={images}
        preview={{
          open: isOpen,
          current,
          onOpenChange: setIsOpen,
          onChange: setCurrent,
        }}
      />
    </div>
  );
}

export default Gallery;
