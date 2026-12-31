import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getProduct, getProductById } from "../services/productService";
import { getAllEvent } from "../services/eventService";
import { getAllCategories } from "../services/categoryService";
import { getAllSections } from "../services/sectionService";
import { getAllTags } from "../services/tagService";
import search from "../services/searchService";
import { pickFlashSale, priceProduct } from "../utils/pricing";
import { CATALOG } from "../utils/queryClient";

const EMPTY = [];
const MAX_TIMEOUT = 2 ** 31 - 1;

const listOf = (value) => (Array.isArray(value) ? value : EMPTY);

const unwrap = (load) => async () => {
  const res = await load();
  if (!res?.success) throw new Error(res?.message || "Không tải được dữ liệu");
  return listOf(res.data);
};

const productsQuery = {
  queryKey: [CATALOG, "products"],
  queryFn: unwrap(getProduct),
};

/**
 * Flash sale đang áp dụng, tự cập nhật khi tới giờ bắt đầu/kết thúc.
 * API event lỗi thì coi như không có flash sale, không chặn việc xem hàng.
 */
export const useFlashSale = () => {
  const { data: events, isPending } = useQuery({
    queryKey: [CATALOG, "events"],
    queryFn: async () => listOf(await getAllEvent()),
  });
  const [now, setNow] = useState(Date.now);
  const flashSale = useMemo(() => pickFlashSale(events, now), [events, now]);
  const changesAt = flashSale?.changesAt;

  useEffect(() => {
    if (!changesAt) return undefined;
    const delay = Math.min(Math.max(changesAt - Date.now(), 0), MAX_TIMEOUT);
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [changesAt, now]);

  return { flashSale, isLoading: isPending };
};

/** Toàn bộ sản phẩm đã áp giá, theo thứ tự API trả về. */
export const useCatalog = () => {
  const { flashSale, isLoading: isLoadingEvents } = useFlashSale();
  const { data, isPending, isError, refetch } = useQuery(productsQuery);

  const products = useMemo(
    () => listOf(data).map((p) => priceProduct(p, flashSale)),
    [data, flashSale],
  );

  return {
    products,
    flashSale,
    isLoading: isPending || isLoadingEvents,
    isError: isError && !data,
    refetch,
  };
};

/**
 * Một sản phẩm đã áp giá. Dùng tạm bản trong danh sách đã cache khi đang tải
 * hoặc tải lỗi. product là null mà không isError nghĩa là không còn bán.
 */
export const useProduct = (id) => {
  const { flashSale, isLoading: isLoadingEvents } = useFlashSale();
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
    return raw ? priceProduct(raw, flashSale) : null;
  }, [data, list, id, flashSale]);

  return {
    product,
    flashSale,
    isLoading: (isPending && !product) || isLoadingEvents,
    isError: isError && !product,
    refetch,
  };
};

/** Kết quả tìm kiếm đã áp giá. */
export const useProductSearch = (name) => {
  const keyword = (name || "").trim();
  const { flashSale } = useFlashSale();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["search", keyword],
    queryFn: async () => listOf(await search(keyword)),
    enabled: keyword !== "",
  });

  const products = useMemo(
    () => listOf(data).map((p) => priceProduct(p, flashSale)),
    [data, flashSale],
  );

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
