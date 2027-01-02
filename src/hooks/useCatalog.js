import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getProduct, getProductById } from "../services/productService";
import { getFlashSale } from "../services/eventService";
import { getAllCategories } from "../services/categoryService";
import { getAllSections } from "../services/sectionService";
import { getAllTags } from "../services/tagService";
import search from "../services/searchService";
import { toProduct } from "../utils/pricing";
import { CATALOG } from "../utils/queryClient";

const EMPTY = [];

const listOf = (value) => (Array.isArray(value) ? value : EMPTY);

const unwrap = (load) => async () => {
  const res = await load();
  if (!res?.success) throw new Error(res?.message || "Không tải được dữ liệu");
  return listOf(res.data);
};

/** Giá và tồn kho vừa đổi: tải lại ở mọi nơi đang hiện sản phẩm. */
export const refreshProducts = (queryClient) =>
  Promise.all(
    [[CATALOG, "products"], ["product"], ["search"]].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );

/** Flash sale vừa bắt đầu hoặc kết thúc. */
export const refreshFlashSale = (queryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: [CATALOG, "flash-sale"] }),
    refreshProducts(queryClient),
  ]);

const productsQuery = {
  queryKey: [CATALOG, "products"],
  queryFn: unwrap(getProduct),
};

/**
 * Flash sale để hiển thị, null nếu không có.
 * Tải lỗi cũng coi như không có, không chặn việc xem hàng.
 */
export const useFlashSale = () => {
  const { data, isPending, dataUpdatedAt, errorUpdatedAt } = useQuery({
    queryKey: [CATALOG, "flash-sale"],
    queryFn: async () => (await getFlashSale()) ?? null,
  });
  return {
    flashSale: data ?? null,
    isLoading: isPending,
    /** Lần hỏi server gần nhất, kể cả khi lỗi. */
    checkedAt: Math.max(dataUpdatedAt, errorUpdatedAt),
  };
};

/** Toàn bộ sản phẩm, theo thứ tự API trả về. */
export const useCatalog = () => {
  const { data, isPending, isError, refetch } = useQuery(productsQuery);
  const products = useMemo(() => listOf(data).map(toProduct), [data]);

  return {
    products,
    isLoading: isPending,
    isError: isError && !data,
    refetch,
  };
};

/**
 * Một sản phẩm. Dùng tạm bản trong danh sách đã cache khi đang tải
 * hoặc tải lỗi. product là null mà không isError nghĩa là không còn bán.
 */
export const useProduct = (id) => {
  const { data: list } = useQuery({ ...productsQuery, enabled: false });
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      try {
        return (await getProductById(id)) ?? null;
      } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
      }
    },
  });

  const product = useMemo(() => {
    const raw =
      data === undefined
        ? listOf(list).find((p) => (p._id || p.id) === id)
        : data;
    return raw ? toProduct(raw) : null;
  }, [data, list, id]);

  return {
    product,
    isLoading: isPending && !product,
    isError: isError && !product,
    refetch,
  };
};

/** Kết quả tìm kiếm. */
export const useProductSearch = (name) => {
  const keyword = (name || "").trim();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["search", keyword],
    queryFn: async () => listOf(await search(keyword)),
    enabled: keyword !== "",
  });

  const products = useMemo(() => listOf(data).map(toProduct), [data]);

  return {
    products,
    isLoading: keyword !== "" && isPending,
    isError: isError && !data,
    refetch,
  };
};

const usePublicList = (name, queryFn, fallback = EMPTY) => {
  const { data, isError } = useQuery({ queryKey: [CATALOG, name], queryFn });
  return data || (isError ? fallback : EMPTY);
};

// Bố cục trang chủ do admin cấu hình. Không tải được thì dùng bố cục này để
// khách vẫn mua hàng được.
const DEFAULT_SECTIONS = [
  { type: "tags" },
  { type: "event" },
  { type: "discount", title: "Sản phẩm ưu đãi" },
  { type: "bannerGrid" },
  { type: "topSeller", title: "Sản phẩm phổ biến" },
  { type: "other", title: "Sản phẩm khác" },
].map((section, order) => ({ ...section, order, enabled: true }));

const useEnabled = (items) =>
  useMemo(
    () =>
      items.filter((i) => i.enabled).sort((a, b) => a.order - b.order),
    [items],
  );

const fetchCategories = async () => listOf(await getAllCategories());
const fetchSections = unwrap(getAllSections);
const fetchTags = unwrap(getAllTags);

export const useCategories = () => usePublicList("categories", fetchCategories);
/** Các mục đang bật của trang chủ, đúng thứ tự. */
export const useSections = () =>
  useEnabled(usePublicList("sections", fetchSections, DEFAULT_SECTIONS));
/** Các thẻ lối tắt đang bật, đúng thứ tự. */
export const useTags = () => useEnabled(usePublicList("tags", fetchTags));
