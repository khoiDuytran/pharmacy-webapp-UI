import classNames from "classnames/bind";

import styles from "./BlogContent.module.scss";
import BlogCard from "../../../components/BlogCard";
import Scroller from "../../../components/Scroller";

const cx = classNames.bind(styles);

function BlogContent({ title, blogs }) {
  return (
    <section className={cx("blog")}>
      <div className={cx("blog-content")}>
        <h2 className={cx("blog-title")}>{title}</h2>
        <Scroller label={title}>
          {blogs.map((blog) => (
            <BlogCard key={blog.title} data={blog} />
          ))}
        </Scroller>
      </div>
    </section>
  );
}

export default BlogContent;
