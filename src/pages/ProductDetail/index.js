import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import classNames from "classnames/bind";
import { Breadcrumb, Button, Card, Result, Tag } from "antd";

import styles from "./ProductDetail.module.scss";
import Gallery from "./Gallery";
import PurchaseBox from "./PurchaseBox";
import hotIcon from "../../assets/images/hot-sale-icon.png";
import CountDown from "../../components/CountDown";
import Loading from "../../components/Loading";
import Price from "../../components/Price";
import ProductCard from "../../components/ProductCard";
import Scroller from "../../components/Scroller";
import { useCatalog, useProduct } from "../../hooks/useCatalog";

const cx = classNames.bind(styles);

const OTHER_COUNT = 5;

function FlashSaleBar({ flashSale }) {
  const label =
    flashSale.phase === "upcoming" ? "Bắt đầu sau" : "Kết thúc sau";
  return (
    <div className={cx("flash-sale")}>
      <img src={hotIcon} alt="" />
      <strong>FLASH SALE</strong>
      {flashSale.countdownTo && (
        <div className={cx("countdown")}>
          <span>{label}</span>
          {/* key: đổi mốc thì đếm lại ngay, không đợi nhịp giây kế tiếp */}
          <CountDown
            key={flashSale.countdownTo}
            small
            endDate={flashSale.countdownTo}
          />
        </div>
      )}
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const { product, isLoading, isError, refetch } = useProduct(id);
  const { products } = useCatalog();
  const categorySlug = product?.categories?.slug;

  // Cùng danh mục trước, sau đó mới tới sản phẩm khác
  const otherProducts = useMemo(() => {
    const others = products.filter(
      (p) => p.id !== id && !p.isInFlashSale && p.stock > 0,
    );
    const isRelated = (p) => !!categorySlug && p.categories?.slug === categorySlug;
    return [
      ...others.filter(isRelated),
      ...others.filter((p) => !isRelated(p)),
    ].slice(0, OTHER_COUNT);
  }, [products, id, categorySlug]);

  if (isLoading) return <Loading />;

  if (!product) {
    return (
      <Result
        className={cx("message")}
        status={isError ? "warning" : "info"}
        title={
          isError ? "Không tải được sản phẩm" : "Sản phẩm này không còn bán"
        }
        extra={
          isError ? (
            <Button type="primary" onClick={() => refetch()}>
              Thử lại
            </Button>
          ) : (
            <Link to="/products">
              <Button type="primary">Xem sản phẩm khác</Button>
            </Link>
          )
        }
      />
    );
  }

  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          ...(categorySlug
            ? [
                {
                  title: (
                    <Link to={`/products?category=${categorySlug}`}>
                      {product.categories.name}
                    </Link>
                  ),
                },
              ]
            : []),
          { title: product.name },
        ]}
      />

      {/* key: sang sản phẩm khác thì chọn lại ảnh và số lượng từ đầu */}
      <Card key={product.id}>
        <div className={cx("product")}>
          <Gallery images={product.urlImages || []} name={product.name} />
          <div className={cx("info")}>
            <h1 className={cx("name")}>{product.name}</h1>
            {product.manufacturer?.name && (
              <div className={cx("muted")}>
                Thương hiệu: {product.manufacturer.name}
              </div>
            )}
            <div className={cx("availability")}>
              {product.stock > 0 ? (
                <>
                  <Tag color="success">Còn hàng</Tag>
                  <span className={cx("muted")}>
                    {product.stock} sản phẩm có sẵn
                  </span>
                </>
              ) : (
                <Tag color="error">Hết hàng</Tag>
              )}
            </div>
            {product.isInFlashSale && (
              <FlashSaleBar flashSale={product.flashSale} />
            )}
            <div className={cx("price")}>
              <Price item={product} />
            </div>
            <PurchaseBox product={product} />
          </div>
        </div>
      </Card>

      <Card title="Thông tin mô tả">
        <div className={cx("description")}>
          {product.description?.trim() || "Thông tin đang được cập nhật."}
        </div>
      </Card>

      {otherProducts.length > 0 && (
        <Card title="Sản phẩm khác">
          <Scroller label="Sản phẩm khác">
            {otherProducts.map((item) => (
              <ProductCard key={item.id} data={item} />
            ))}
          </Scroller>
        </Card>
      )}
    </div>
  );
}

export default ProductDetail;
