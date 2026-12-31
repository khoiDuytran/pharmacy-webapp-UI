import classNames from "classnames/bind";

import styles from "./BlogCard.module.scss";

const cx = classNames.bind(styles);

function BlogCard({ data }) {
  return (
    <div className={cx("wrapper")}>
      <img src={data.image} alt={data.title} className={cx("image")} />
      <div className={cx("container")}>
        <div className={cx("content")}>
          <h3 className={cx("title")}>{data.title}</h3>
          <p className={cx("description")}>{data.description}</p>
        </div>
      </div>
    </div>
  );
}
export default BlogCard;
