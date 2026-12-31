import { useState } from "react";
import classNames from "classnames/bind";
import { Segmented } from "antd";

import styles from "./Home.module.scss";
import ProductGrid from "../../components/ProductGrid";

const cx = classNames.bind(styles);

const TABS = [
  { value: "bestSellers", label: "Mua nhiều nhất" },
  { value: "newest", label: "Mới nhất" },
];

function TopSellers({ bestSellers, newest }) {
  const [tab, setTab] = useState("bestSellers");
  const lists = { bestSellers, newest };

  return (
    <>
      <Segmented
        className={cx("tabs")}
        options={TABS}
        value={tab}
        onChange={setTab}
      />
      <div className={cx("top-sellers")}>
        <ProductGrid products={lists[tab]} />
      </div>
    </>
  );
}

export default TopSellers;
