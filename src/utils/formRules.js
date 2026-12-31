// Luật nhập liệu dùng chung cho các Form của antd. Ô bỏ trống được coi là hợp
// lệ; ô bắt buộc thì thêm luật required ở form.
export const NAME_RULE = {
  pattern: /^[a-zA-ZÀ-ỹ\s]*$/,
  message: "Tên chỉ gồm chữ cái và khoảng trắng",
};

export const PHONE_RULE = {
  pattern: /^\d{10}$/,
  message: "Số điện thoại gồm 10 chữ số",
};
