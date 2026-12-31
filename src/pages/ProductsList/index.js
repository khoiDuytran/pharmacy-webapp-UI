import { useEffect, useState, useCallback, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFire,
  faClock,
  faArrowDown,
  faArrowUp,
  faAngleRight,
  faFilter,
  faClose,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useLocation } from "react-router-dom";
import classNames from "classnames/bind";

import styles from "./ProductsList.module.scss";
import ProductCard from "../../components/ProductCard";
import SidebarProducts from "../../layouts/components/Sidebar/SidebarProducts";
import { useCatalog, useProductSearch } from "../../hooks/useCatalog";
import filterProducts from "./filterProducts";
import Loading from "../../components/Loading";
// import { ToastContext } from "../../contexts/ToastProvider";

const cx = classNames.bind(styles);

function ProductsList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortType, setSortType] = useState("bestseller");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceFilter, setPriceFilter] = useState(null);
  const [showFilter, setShowFilter] = useState(false);

  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const categorySlug = params.get("category");
  const searchQuery = params.get("search");

  const catalog = useCatalog();
  const searched = useProductSearch(searchQuery);
  const {
    products: source,
    isLoading: loading,
    isError,
  } = searchQuery ? searched : catalog;

  const products = useMemo(
    () =>
      filterProducts(source, {
        categorySlug,
        brands: selectedBrands,
        price: priceFilter,
        sortType,
      }),
    [source, categorySlug, selectedBrands, priceFilter, sortType],
  );
  const categoryTitle =
    catalog.products.find((p) => p.categories?.slug === categorySlug)
      ?.categories?.name || "";

  // Tính toán pagination
  const itemsPerPage = 9;
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = products.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [categorySlug, searchQuery, sortType, selectedBrands, priceFilter]);

  const handleSort = (type) => {
    setSortType(type);
  };

  const handleBrandChange = useCallback((brands) => {
    setSelectedBrands(brands);
  }, []);

  const handlePriceChange = useCallback((priceData) => {
    setPriceFilter(priceData);
  }, []);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={cx("container")}>
      <div className={cx("header")}>
        <Link to={"/"}>TRANG CHỦ</Link>

        <FontAwesomeIcon icon={faAngleRight} />
        {searchQuery ? (
          <span>Kết quả tìm kiếm: "{searchQuery}"</span>
        ) : (
          <span>{categoryTitle || "Tất cả sản phẩm"}</span>
        )}
      </div>

      <div className={cx("wrapper")}>
        <div className={cx("sidebar")}>
          <SidebarProducts
            onBrandChange={handleBrandChange}
            onPriceChange={handlePriceChange}
          />
        </div>

        <div className={cx("main-content")}>
          <div className={cx("content-header")}>
            <h1 className={cx("title")}>
              {searchQuery
                ? `Kết quả tìm kiếm: "${searchQuery}"`
                : categoryTitle && !loading
                  ? `Danh sách sản phẩm: ${categoryTitle}`
                  : "Danh sách sản phẩm"}
            </h1>

            <div className={cx("advanced-filter")}>
              <button
                className={cx("advanced-filter-btn")}
                onClick={() => setShowFilter(true)}
              >
                <FontAwesomeIcon icon={faFilter} /> Bộ lọc nâng cao
              </button>
              {showFilter && (
                <div
                  className={cx("mobile-sidebar")}
                  onClick={() => setShowFilter(false)}
                >
                  <div
                    className={cx("sidebar-content")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className={cx("close-sidebar")}
                      onClick={() => setShowFilter(false)}
                    >
                      <FontAwesomeIcon icon={faClose} /> Đóng bộ lọc
                    </button>
                    <SidebarProducts
                      onBrandChange={handleBrandChange}
                      onPriceChange={handlePriceChange}
                      onApply={() => setShowFilter(false)}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className={cx("filter-buttons")}>
              <button
                className={cx("filter-btn", {
                  active: sortType === "bestseller",
                })}
                onClick={() => handleSort("bestseller")}
              >
                <FontAwesomeIcon icon={faFire} /> Bán chạy
              </button>
              <button
                className={cx("filter-btn", { active: sortType === "newest" })}
                onClick={() => handleSort("newest")}
              >
                <FontAwesomeIcon icon={faClock} /> Mới nhất
              </button>
              <button
                className={cx("filter-btn", {
                  active: sortType === "price-desc",
                })}
                onClick={() => handleSort("price-desc")}
              >
                <FontAwesomeIcon icon={faArrowDown} /> Giá giảm dần
              </button>
              <button
                className={cx("filter-btn", {
                  active: sortType === "price-asc",
                })}
                onClick={() => handleSort("price-asc")}
              >
                <FontAwesomeIcon icon={faArrowUp} /> Giá tăng dần
              </button>
            </div>
          </div>

          <div className={cx("products-container")}>
            {loading ? (
              <div className={cx("loading-overlay")}>
                <Loading />
              </div>
            ) : isError ? (
              <p className={cx("empty")}>
                Không tải được sản phẩm. Vui lòng thử lại sau.
              </p>
            ) : currentProducts.length === 0 ? (
              <p className={cx("empty")}>Không tìm thấy sản phẩm nào.</p>
            ) : (
              <>
                <div className={cx("products-grid")}>
                  {currentProducts.map((product) => (
                    <ProductCard key={product.id} data={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className={cx("pagination")}>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (pageNum) => (
                        <button
                          key={pageNum}
                          className={cx("page-button", {
                            active: currentPage === pageNum,
                          })}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductsList;
