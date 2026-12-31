import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import classNames from "classnames/bind";
import {
  Breadcrumb,
  Button,
  Card,
  Drawer,
  Empty,
  Grid,
  Pagination,
  Result,
  Segmented,
  Select,
} from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

import styles from "./ProductsList.module.scss";
import ProductFilters from "./ProductFilters";
import filterProducts, { countBrands } from "./filterProducts";
import { readParams, withoutFilters, withParams } from "./listParams";
import Loading from "../../components/Loading";
import ProductCard from "../../components/ProductCard";
import { useCatalog, useProductSearch } from "../../hooks/useCatalog";

const cx = classNames.bind(styles);

const PAGE_SIZE = 12; // chia hết cho 2, 3, 4 cột

const SORT_OPTIONS = [
  { value: "bestseller", label: "Bán chạy" },
  { value: "newest", label: "Mới nhất" },
  { value: "price-asc", label: "Giá thấp đến cao" },
  { value: "price-desc", label: "Giá cao đến thấp" },
];

function ProductsList() {
  const [params, setParams] = useSearchParams();
  const { lg: isWide = true } = Grid.useBreakpoint();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filters = useMemo(() => readParams(params), [params]);
  const { categorySlug, search, brands: selectedBrands, price } = filters;

  const catalog = useCatalog();
  const searched = useProductSearch(search);
  const {
    products: source,
    isLoading,
    isError,
    refetch,
  } = search ? searched : catalog;

  const products = useMemo(
    () => filterProducts(source, filters),
    [source, filters],
  );
  const brands = useMemo(() => countBrands(source, filters), [source, filters]);

  const lastPage = Math.max(Math.ceil(products.length / PAGE_SIZE), 1);
  const page = Math.min(filters.page, lastPage);
  const visible = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categoryName = catalog.products.find(
    (p) => p.categories?.slug === categorySlug,
  )?.categories.name;
  const title = search
    ? `Kết quả tìm kiếm: "${search}"`
    : categoryName || "Tất cả sản phẩm";
  const filterCount =
    selectedBrands.length + (price.option || price.min || price.max ? 1 : 0);

  // replace: Back đưa khách rời trang danh sách, không lùi từng lần bấm lọc
  const change = (changes) =>
    setParams(withParams(params, changes), { replace: true });
  const clearFilters = () =>
    setParams(withoutFilters(params), { replace: true });

  const goToPage = (next) => {
    setParams(withParams(params, { page: next }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearButton = filterCount > 0 && (
    <Button type="link" size="small" onClick={clearFilters}>
      Xóa lọc
    </Button>
  );
  const filterPanel = (
    <ProductFilters
      price={price}
      brands={brands}
      selectedBrands={selectedBrands}
      onChange={change}
    />
  );

  const renderProducts = () => {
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
    if (products.length === 0) {
      return (
        <Empty className={cx("empty")} description="Không tìm thấy sản phẩm nào">
          {filterCount > 0 ? (
            <Button type="primary" onClick={clearFilters}>
              Xóa bộ lọc
            </Button>
          ) : (
            <Link to="/products">
              <Button type="primary">Xem tất cả sản phẩm</Button>
            </Link>
          )}
        </Empty>
      );
    }
    return (
      <>
        <div className={cx("grid")}>
          {visible.map((product) => (
            <ProductCard key={product.id} data={product} fluid />
          ))}
        </div>
        <Pagination
          className={cx("pagination")}
          align="center"
          current={page}
          pageSize={PAGE_SIZE}
          total={products.length}
          showSizeChanger={false}
          hideOnSinglePage
          onChange={goToPage}
        />
      </>
    );
  };

  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[{ title: <Link to="/">Trang chủ</Link> }, { title }]}
      />

      <div className={cx("container")}>
        {isWide && (
          <Card className={cx("sidebar")} title="Bộ lọc" extra={clearButton}>
            {filterPanel}
          </Card>
        )}

        <Card className={cx("main")}>
          <div className={cx("header")}>
            <h1 className={cx("title")}>
              {title}
              {!isLoading && !isError && (
                <span className={cx("count")}>{products.length} sản phẩm</span>
              )}
            </h1>
            {isWide ? (
              <Segmented
                options={SORT_OPTIONS}
                value={filters.sortType}
                onChange={(sort) => change({ sort })}
              />
            ) : (
              <div className={cx("toolbar")}>
                <Button
                  icon={<FontAwesomeIcon icon={faFilter} />}
                  onClick={() => setIsFilterOpen(true)}
                >
                  Bộ lọc{filterCount > 0 && ` (${filterCount})`}
                </Button>
                <Select
                  aria-label="Sắp xếp"
                  options={SORT_OPTIONS}
                  value={filters.sortType}
                  onChange={(sort) => change({ sort })}
                  style={{ flex: 1, maxWidth: 200 }}
                />
              </div>
            )}
          </div>
          {renderProducts()}
        </Card>
      </div>

      <Drawer
        title="Bộ lọc"
        extra={clearButton}
        open={isFilterOpen && !isWide}
        onClose={() => setIsFilterOpen(false)}
        size={320}
        footer={
          <Button type="primary" block onClick={() => setIsFilterOpen(false)}>
            Xem {products.length} sản phẩm
          </Button>
        }
      >
        {filterPanel}
      </Drawer>
    </div>
  );
}

export default ProductsList;
