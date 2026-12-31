import styles from "./ProductGrid.module.scss";
import ProductCard from "../ProductCard";

/** Lưới sản phẩm tự chia cột; cardWidth là bề rộng nhỏ nhất của một thẻ. */
function ProductGrid({ products, cardWidth = 240 }) {
  return (
    <div className={styles.grid} style={{ "--card-width": `${cardWidth}px` }}>
      {products.map((product) => (
        <ProductCard key={product.id} data={product} fluid />
      ))}
    </div>
  );
}

export default ProductGrid;
