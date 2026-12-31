import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addShippingAddress,
  deleteShippingAddress,
  getAllShippingAddresses,
  updateShippingAddress,
} from "../services/userService";
import { isLoggedIn } from "../utils/session";

const QUERY_KEY = ["addresses"];
// API không có trường "mặc định" nên lựa chọn này chỉ nhớ trên máy của khách
const DEFAULT_KEY = "default_address_id";

/** Sổ địa chỉ của khách; đúng một địa chỉ có isDefault khi sổ không trống. */
const useAddresses = () => {
  const queryClient = useQueryClient();
  const [defaultId, setDefaultId] = useState(() =>
    localStorage.getItem(DEFAULT_KEY),
  );
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => (await getAllShippingAddresses()) || [],
    enabled: isLoggedIn(),
  });

  const addresses = useMemo(() => {
    const list = data || [];
    const current = list.some((a) => a.id === defaultId)
      ? defaultId
      : list[0]?.id;
    return list.map((a) => ({ ...a, isDefault: a.id === current }));
  }, [data, defaultId]);

  const setDefault = (id) => {
    localStorage.setItem(DEFAULT_KEY, id);
    setDefaultId(id);
  };

  const reload = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  /** Thêm mới, hoặc sửa nếu có id. Trả về id của địa chỉ (nếu API trả về). */
  const save = async ({ isDefault, ...values }, id) => {
    const saved = id
      ? await updateShippingAddress(id, values)
      : (await addShippingAddress(values))?.data;
    const savedId = id || saved?.id;
    if (isDefault && savedId) setDefault(savedId);
    await reload();
    return savedId;
  };

  const remove = async (id) => {
    await deleteShippingAddress(id);
    await reload();
  };

  return {
    addresses,
    isLoading: isLoggedIn() && isPending,
    isError: isError && !data,
    refetch,
    save,
    remove,
    setDefault,
  };
};

export default useAddresses;
