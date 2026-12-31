import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getUserProfile,
  updateUserProfile,
} from "../../../services/userService";

const QUERY_KEY = ["profile"];
const FIELDS = ["fullName", "email", "phoneNumber", "gender", "birthDate"];

const toProfile = (data) =>
  Object.fromEntries(FIELDS.map((field) => [field, data[field] || ""]));

/** Hồ sơ của khách; profile là null khi chưa tải được, không phải hồ sơ trống. */
const useProfile = () => {
  const queryClient = useQueryClient();
  const { data, isError, refetch } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const profile = await getUserProfile();
      // API ghi đè cả hồ sơ, nên không được coi phản hồi rỗng là hồ sơ trống
      if (!profile) throw new Error("Máy chủ không trả về hồ sơ");
      return toProfile(profile);
    },
  });

  /** Lưu cả hồ sơ. Ném lỗi nếu server từ chối. */
  const save = async (values) => {
    const profile = toProfile(values);
    const res = await updateUserProfile(profile);
    if (res?.success === false) throw new Error(res.message);
    await queryClient.cancelQueries({ queryKey: QUERY_KEY });
    queryClient.setQueryData(QUERY_KEY, profile);
  };

  return { profile: data || null, isError: isError && !data, refetch, save };
};

export default useProfile;
