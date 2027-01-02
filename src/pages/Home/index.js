import { useMemo } from "react";
import classNames from "classnames/bind";
import { Button, Grid, Result } from "antd";

import styles from "./Home.module.scss";
import TopSellers from "./TopSellers";
import { splitProducts } from "./homeProducts";
import webBanner from "../../assets/images/web-banner.webp";
import webBanner2 from "../../assets/images/web-banner2.webp";
import mobileBanner from "../../assets/images/mobile-banner.webp";
import Loading from "../../components/Loading";
import ProductCard from "../../components/ProductCard";
import ProductGrid from "../../components/ProductGrid";
import Scroller from "../../components/Scroller";
import { useCatalog, useFlashSale, useSections } from "../../hooks/useCatalog";
import BannerGrid from "../../layouts/components/BannerGrid";
import BlogContent from "../../layouts/components/BlogContent";
import Event from "../../layouts/components/Event";
import HeroBanner from "../../layouts/components/HeroBanner";
import TagsContent from "../../layouts/components/TagsContent";

const cx = classNames.bind(styles);

const DESKTOP_BANNERS = [webBanner, webBanner2];
const MOBILE_BANNERS = [mobileBanner];
const PRODUCT_SECTIONS = ["event", "discount", "topSeller", "other"];

const BLOGS = [
  {
    image:
      "https://cdn.hstatic.net/files/200000851307/article/web_8__945f33fbaebb46fc97a466d5f0fecce9_master.jpg",
    title: "Bổ thận, giảm tiểu đêm",
    description:
      "Bổ thận, giảm tiểu đêm là một trong những vấn đề phổ biến mà nhiều người gặp phải, đặc biệt là khi tuổi tác tăng lên.",
  },
  {
    image:
      "https://cdn.hstatic.net/files/200000851307/article/web_9__10f03e8dd2d4493f933899fdaba5f9ec_master.jpg",
    title: "Niềm vui trọn vẹn khi tiêu hóa khỏe mạnh",
    description:
      "Tiêu hóa khỏe mạnh không chỉ giúp cơ thể hấp thụ dinh dưỡng tốt hơn mà còn mang lại niềm vui trọn vẹn trong cuộc sống hàng ngày.",
  },
  {
    image:
      "https://cdn.hstatic.net/files/200000851307/article/web_7__84049a62481c49f780f115cdf25845e4_master.jpg",
    title: "GIẢM CÂN, THANH LỌC, CHĂM SÓC CƠ THỂ ĐÚNG CÁCH",
    description:
      "Giảm cân, thanh lọc và chăm sóc cơ thể đúng cách là một trong những mục tiêu quan trọng mà nhiều người hướng tới.",
  },
  {
    image:
      "https://cdn.hstatic.net/files/200000851307/article/pcc_bao_ve_la_phoi_2_web_ea648eea12ab4c23838130a2fd5d75f9_master.jpg",
    title: "Bảo vệ lá phổi, nâng cao sức khỏe hô hấp",
    description:
      "Bảo vệ lá phổi và nâng cao sức khỏe hô hấp là một trong những yếu tố quan trọng để duy trì một cuộc sống khỏe mạnh và năng động.",
  },
];

function Section({ title, children }) {
  return (
    <section className={cx("section")}>
      <h2 className={cx("title")}>{title}</h2>
      {children}
    </section>
  );
}

function Home() {
  const { md: isWide = true } = Grid.useBreakpoint();
  const { products, isLoading: isLoadingProducts, isError, refetch } = useCatalog();
  const { flashSale, isLoading: isLoadingFlashSale } = useFlashSale();
  const isLoading = isLoadingProducts || isLoadingFlashSale;
  const sections = useSections();
  const lists = useMemo(
    () => splitProducts(products, flashSale),
    [products, flashSale],
  );

  const renderProducts = ({ type, title }) => {
    switch (type) {
      case "event":
        return (
          lists.event.length > 0 && (
            <section className={cx("section")}>
              <Event flashSale={flashSale} products={lists.event} />
            </section>
          )
        );
      case "discount":
        return (
          lists.discount.length > 0 && (
            <Section title={title}>
              <ProductGrid products={lists.discount} />
            </Section>
          )
        );
      case "topSeller":
        return (
          lists.bestSellers.length > 0 && (
            <Section title={title}>
              <TopSellers
                bestSellers={lists.bestSellers}
                newest={lists.newest}
              />
            </Section>
          )
        );
      default:
        return (
          lists.other.length > 0 && (
            <Section title={title}>
              <Scroller label={title}>
                {lists.other.map((product) => (
                  <ProductCard key={product.id} data={product} />
                ))}
              </Scroller>
            </Section>
          )
        );
    }
  };

  // Đang tải hoặc lỗi thì chỉ báo một lần, ở chỗ của mục sản phẩm đầu tiên
  const firstProductSection = sections.find((s) =>
    PRODUCT_SECTIONS.includes(s.type),
  );

  const renderSection = (section) => {
    if (section.type === "tags") return <TagsContent />;
    if (section.type === "bannerGrid") return <BannerGrid />;
    if (!PRODUCT_SECTIONS.includes(section.type)) return null;

    if (!isLoading && !isError) return renderProducts(section);
    if (section !== firstProductSection) return null;
    if (isLoading) return <Loading />;
    return (
      <Result
        status="warning"
        title="Không tải được sản phẩm"
        extra={<Button onClick={() => refetch()}>Thử lại</Button>}
      />
    );
  };

  return (
    <div className={cx("wrapper")}>
      <div className={cx("content")}>
        <HeroBanner images={isWide ? DESKTOP_BANNERS : MOBILE_BANNERS} />
        {sections.map((section) => (
          <div key={section.id || section.type}>{renderSection(section)}</div>
        ))}
      </div>
      <BlogContent title="Bài viết nổi bật" blogs={BLOGS} />
    </div>
  );
}

export default Home;
