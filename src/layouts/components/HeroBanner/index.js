import { Link } from "react-router-dom";
import { Carousel } from "antd";

import styles from "./HeroBanner.module.scss";

function HeroBanner({ images }) {
  const hasMany = images.length > 1;
  return (
    <div className={styles.wrapper}>
      <Carousel
        key={images[0]}
        arrows={hasMany}
        dots={hasMany}
        draggable={hasMany}
        infinite={hasMany}
        autoplay={hasMany}
        autoplaySpeed={10000}
      >
        {images.map((src) => (
          <Link key={src} to="/products" aria-label="Xem tất cả sản phẩm">
            <img src={src} alt="Hệ thống nhà thuốc PharHealth" />
          </Link>
        ))}
      </Carousel>
    </div>
  );
}

export default HeroBanner;
