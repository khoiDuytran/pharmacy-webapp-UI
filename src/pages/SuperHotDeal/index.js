import classNames from "classnames/bind";
import { useMemo } from "react";

import styles from "./SuperHotDeal.module.scss";
import { useCatalog } from "../../hooks/useCatalog";
import Loading from "../../components/Loading";
import CardContent from "../../layouts/components/CardContent";
import headerImage from "../../assets/images/san-pham-doc-quyen.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleRight } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

const cx = classNames.bind(styles);

function SuperHotDeal() {
  const { products: allProducts, isLoading: loading } = useCatalog();
  const products = useMemo(
    () =>
      allProducts
        .filter((p) => p.percentDiscount > 0)
        .sort((a, b) => b.percentDiscount - a.percentDiscount),
    [allProducts],
  );

  return (
    <div className={cx("wrapper")}>
      <div className={cx("header")}>
        <Link to={"/"}>TRANG CHỦ</Link>

        <FontAwesomeIcon icon={faAngleRight} />
        {"DEAL SIÊU HOT"}
      </div>
      <div className={cx("content")}>
        {loading ? (
          <Loading />
        ) : (
          <>
            <div className={cx("products-header")}>
              <img
                src={headerImage}
                alt="Super Hot Deal"
                className={cx("products-header-image")}
              />
            </div>
            <div className={cx("products-grids")}>
              <div className={cx("products-grid")}>
                <CardContent column products={products} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SuperHotDeal;
