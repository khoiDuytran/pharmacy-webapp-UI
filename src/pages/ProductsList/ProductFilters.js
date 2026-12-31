import { useState } from "react";
import classNames from "classnames/bind";
import { Button, Checkbox, Empty, InputNumber, Radio } from "antd";

import styles from "./ProductsList.module.scss";
import { customPrice } from "./listParams";

const cx = classNames.bind(styles);

const PRICE_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "lt100", label: "Dưới 100.000 ₫" },
  { value: "100-300", label: "100.000 – 300.000 ₫" },
  { value: "300-500", label: "300.000 – 500.000 ₫" },
  { value: "gt500", label: "Trên 500.000 ₫" },
];

const toNumber = (text) => (text ? Number(text) || null : null);
const groupDigits = (value) =>
  `${value ?? ""}`.replace(/\B(?=(\d{3})+$)/g, ".");
const stripDots = (text) => text.replace(/\D/g, "");

function PriceRange({ price, onChange }) {
  const [min, setMin] = useState(toNumber(price.min));
  const [max, setMax] = useState(toNumber(price.max));

  const field = (label, value, setValue) => (
    <InputNumber
      aria-label={label}
      placeholder={label}
      controls={false}
      min={0}
      precision={0}
      inputMode="numeric"
      style={{ flex: 1, minWidth: 0 }}
      value={value}
      formatter={groupDigits}
      parser={stripDots}
      onChange={setValue}
    />
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onChange(customPrice(min, max));
      }}
    >
      <div className={cx("price-range")}>
        {field("Từ", min, setMin)}
        <span>–</span>
        {field("Đến", max, setMax)}
      </div>
      <Button htmlType="submit" block>
        Áp dụng khoảng giá
      </Button>
    </form>
  );
}

/** Bộ lọc giá và thương hiệu. onChange nhận thay đổi cho withParams. */
function ProductFilters({ price, brands, selectedBrands, onChange }) {
  const isCustom = !!(price.min || price.max);

  return (
    <div className={cx("filters")}>
      <h2 className={cx("filter-title")}>Khoảng giá</h2>
      <Radio.Group
        className={cx("options")}
        value={isCustom ? null : price.option}
        onChange={(e) =>
          onChange({ price: e.target.value, min: null, max: null })
        }
        options={PRICE_OPTIONS}
      />
      {/* key: bộ lọc đổi từ nơi khác (nút xóa lọc, Back) thì ô nhập đổi theo */}
      <PriceRange
        key={`${price.min}-${price.max}`}
        price={price}
        onChange={onChange}
      />

      <h2 className={cx("filter-title")}>Thương hiệu</h2>
      {brands.length === 0 ? (
        <Empty image={null} description="Không có thương hiệu nào" />
      ) : (
        <Checkbox.Group
          className={cx("options")}
          value={selectedBrands}
          onChange={(names) => onChange({ brand: names })}
          options={brands.map(({ name, count }) => ({
            value: name,
            label: `${name} (${count})`,
          }))}
        />
      )}
    </div>
  );
}

export default ProductFilters;
