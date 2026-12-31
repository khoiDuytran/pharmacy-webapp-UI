import classNames from "classnames/bind";
import { useEffect, useRef, useState } from "react";
import HeadlessTippy from "@tippyjs/react/headless";
import "tippy.js/dist/tippy.css";
import {
  faCircleXmark,
  faMagnifyingGlass,
  faCircleNotch,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import styles from "./Search.module.scss";
import { Wrapper as PopperWrapper } from "../../../components/Popper";
import ProductItem from "../../../components/ProductItem";
import { useDebounce } from "../../../hooks";
import { useProductSearch } from "../../../hooks/useCatalog";
import { useLocation, useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

function Search() {
  const searchRef = useRef();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [showResult, setShowResult] = useState(false);
  const debounceValue = useDebounce(searchValue, 700);
  const { products: searchResult, isLoading: loading } =
    useProductSearch(debounceValue);
  const location = useLocation();

  // Clear search khi navigate sang trang mới
  useEffect(() => {
    setShowResult(false);
  }, [location.pathname]);

  const handleHideResult = () => {
    setShowResult(false);
  };

  const handleClear = () => {
    setSearchValue("");
    searchRef.current.focus();
  };

  const handleOnChangeValue = (e) => {
    setSearchValue(e.target.value.trimStart());
  };

  const handleFindMore = (e) => {
    e.preventDefault();
    if (!searchValue.trim()) return;
    navigate(`/products?search=${encodeURIComponent(searchValue.trim())}`);
    setShowResult(false);
  };

  return (
    <div>
      <HeadlessTippy
        interactive
        visible={showResult && searchResult.length > 0}
        render={(attrs) => (
          <div className={cx("search-result")} tabIndex="-1" {...attrs}>
            <PopperWrapper>
              <div className={cx("search-result-body")}>
                {searchResult.map((result) => {
                  return <ProductItem key={result.id} data={result} />;
                })}
              </div>
              <button className={cx("find-more")} onClick={handleFindMore}>
                <span>Xem kết quả cho "{searchValue}"</span>
              </button>
            </PopperWrapper>
          </div>
        )}
        onClickOutside={handleHideResult}
      >
        <form className={cx("search")} role="search" onSubmit={handleFindMore}>
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className={cx("search-btn")}
            onMouseDown={(e) => e.preventDefault()}
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
          <input
            ref={searchRef}
            value={searchValue}
            placeholder="Tìm theo tên thuốc, bệnh,..."
            spellCheck={false}
            onChange={(e) => handleOnChangeValue(e)}
            onFocus={() => setShowResult(true)}
          />
          {!!searchValue && !loading && (
            <button
              type="button"
              aria-label="Xóa từ khóa"
              className={cx("clear")}
              onClick={handleClear}
            >
              <FontAwesomeIcon icon={faCircleXmark} />
            </button>
          )}

          {loading && (
            <FontAwesomeIcon className={cx("loading")} icon={faCircleNotch} />
          )}
        </form>
      </HeadlessTippy>
    </div>
  );
}

export default Search;
