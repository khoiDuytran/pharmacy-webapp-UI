import { useMemo } from "react";
import { Link } from "react-router-dom";
import classNames from "classnames/bind";
import { Breadcrumb, Button, Empty, Result } from "antd";

import styles from "./SuperHotDeal.module.scss";
import headerImage from "../../assets/images/san-pham-doc-quyen.webp";
import Loading from "../../components/Loading";
import ProductGrid from "../../components/ProductGrid";
import { useCatalog } from "../../hooks/useCatalog";

const cx = classNames.bind(styles);

function SuperHotDeal() {
  const { products, isLoading, isError, refetch } = useCatalog();
  const deals = useMemo(
    () =>
      products
        .filter((p) => p.percentDiscount > 0 && p.stock > 0)
        .sort((a, b) => b.percentDiscount - a.percentDiscount),
    [products],
  );

  const renderDeals = () => {
    if (isLoading) return <Loading />;
    if (isError) {
      return (
        <Result
          status="warning"
          title="Không tải được sản phẩm"
          extra={<Button onClick={() => refetch()}>Thử lại</Button>}
        />
      );
    }
    if (deals.length === 0) {
      return (
        <Empty className={cx("empty")} description="Hiện chưa có ưu đãi nào">
          <Link to="/products">
            <Button type="primary">Xem tất cả sản phẩm</Button>
          </Link>
        </Empty>
      );
    }
    return (
      <>
        <img src={headerImage} alt="" className={cx("banner")} />
        <div className={cx("deals")}>
          <ProductGrid products={deals} />
        </div>
      </>
    );
  };

  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: "Deal siêu hot" },
        ]}
      />
      {renderDeals()}
    </div>
  );
}

export default SuperHotDeal;
